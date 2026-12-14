// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: BAYLEE — „Before the Storm“ (QUESTS.md › Baylee; Rahmen 70-quests.js; Hof, Sperren und Kalb: 71-q-baylee-herd.js,
// STORY.herd; Wetter: STORY.weather.book)
// Bauweise wie 71-q-ashton.js / 71-q-sunny.js: Szenen q_baylee_…, Flags/Vars q_baylee_…, nur die Schnittstellen STORY.quest / QUEST.* /
// STORY.herd / STORY.weather / STORY.jobs (über STORY.jobsQ). KEIN Questlog, keine Toasts: Termine nur im Kalender (die drei Morgen
// um halb fünf, der Morgen danach), sonst erinnern Baylee, Hattie, Ansel und Edda im Gespräch. Der Sturmabend steht NICHT im Kalender:
// ein Kalendertermin macht in weather.js das Wetter um ihn herum trocken (dryWindows).
//
// ZEITFENSTER (OPEN O-166): Start an Tag 8–60 morgens auf der Veranda von Bungalow 7 (06:30–08:00, danach steht Baylee im
//   Gewächshaus, 91-ambient.js; nur bei klarem oder bewölktem Himmel: die Federwolken), nie an Tag 12, 19, 20, 26, 27, 47
//   und nicht am Morgen von baylee_dawn. Baylee ist weder Wirt noch Opfer eines Wirts (70-quests.js): keine Visitor-Fassung. Nathan
//   kommt nicht vor.
// DER STURMTAG T (OPEN O-167): frühester Tag ab Start+3 (bis Start+9), an dem T−2, T−1, T Schichttage sein dürfen (nicht 12, 19, 20, 26,
//   27, 47, nicht der Morgen von baylee_dawn) und T selbst kein Abend mit festem Programm ist (nicht 12, 13, 18–20, 23–27, 47; T+1 nicht
//   19, 20, 27, 47). Gebucht über STORY.weather.book: T 10–17 Uhr bewölkt, 17–23 Gewitter, 23–24 Regen; geprüft, dass um 18–21 Uhr
//   wirklich Gewitter im Plan steht (ein Termin mit festem Tag würde trocknen), sonst nächster Tag. Baylee sagt den Wochentag an.
//
// FRÜH AUFSTEHEN: STORY.earlyWake (vorn eingereiht) weckt an T−2, T−1, T um 04:30 (270) und am Morgen danach (T+1, bei „Five more
//   minutes“ noch bis T+4). Früher als 05:30 geht nur mit eigener Szene im Schlaf (pp_late_sleep): wie baylee_dawn (55d) hängt sich
//   diese Datei hinter die Tagesüberblendung von sleep (45-days.js) und spielt q_baylee_dawn bzw. q_baylee_steps statt der Morgenzeilen.
//   Beide bleiben in Bungalow 7 (Weckruf, Wahl, Weg) und enden um 05:30 (330) oder, bei „Five more minutes“, um 07:00. Den Ortswechsel
//   auf den Hof macht erst das Ereignis ev_q_baylee_arrive (vorn eingereiht, 05:30–06:00, vars.q_baylee_going == heute) NACH sleep:
//   so setzt die Engine Rowan zuerst wie immer nach Bungalow 7 (W.dayEnd.location bleibt unberührt) und die Szene q_baylee_arrive
//   bringt ihn dann auf den Hof (am Morgen danach gleich weiter in q_baylee_steps_farm).
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_baylee_start (Veranda, morgens): „Mares' tails.“ – „Storm. <Wochentag>.“ Hatties Heu liegt gemäht auf der Wiese östlich des
//      Grabens; drei Morgen, halb fünf. Sturmtag buchen, Heu auf der Karte (STORY.herd.HAY(1)).
//      SCHICHTEN (Job q_baylee_hay über STORY.jobsQ, nicht am Brett; Stelle auf der Wiese 05:00–08:00 an den Schichttagen):
//      q_baylee_dawn weckt, Weg zum Hof (bis 05:30), q_baylee_shift (zwei Stunden): 1 Schwaden wenden (Hattie, Lyta im Pferch,
//      „Gold side up.“), 2 Heuhaufen setzen (Ansel am Zaun: „Wind's backing.“, die Läden; Eddas Bienen kamen früh heim), 3 einfahren am
//      Sturmmorgen („Supper's at six. Then we fight the sky.“). Wer die Stelle nicht anklickt, den ruft Hattie (06:15–07:59). Verpasst
//      („Five more minutes.“ oder nicht da): Baylee macht die Reihe allein, Hattie sagt es; jede verpasste Schicht kostet in der
//      Sturmnacht zehn Minuten mehr beim Heu, und der Lohn ist kleiner.
//   2  STURMNACHT (Tag T). Baylee holt Rowan um 17:00–17:50 an den Commons ab (q_baylee_fetch) oder Rowan kommt selbst auf den Hof
//      (17:30–22:00). q_baylee_storm: Hattie zählt fünf Aufgaben auf. PHASE 1 (Entscheidungsraum, Stellen auf der Karte, je Spielzeit):
//      Heu einfahren 40 Min. (+10 je verpasste Schicht; Wiese), Mühlenläden festbinden 30 (Mühlentür), Hühner einsperren 20 (Stall),
//      Trog leeren 10 (Hof; die Flut kommt dann 20 Minuten später), Eddas Stöcke beschweren 45 mit Weg (Honey Hollow). Baylee an der
//      Scheune sagt ehrlich, aber nicht immer richtig, was zuerst kommt (Heu, dann Hühner; die Läden und die Bienen unterschätzt er, an den
//      Trog denkt er nie). WACHSENDE SPERREN (Ereignis q_baylee_tick, mit Ton im Modul): 19:10 der Ast über dem Weg nach Honey Hollow
//      (zurück nur über die Stelle am Ostrand, 10 Min.), 19:50 (mit Trog 20:10) läuft der Graben über, die Wiese ist unter Wasser (Heu weg,
//      wenn nicht drin), 20:20 bricht der Pferch. PHASE 2 (q_baylee_calf, nur auf dem Hof): Rowan weist Baylee ein Gatter zu (Baylee rät
//      „Bridge.“), dann das Treiben (STORY.herd.play). Ist Rowan um 20:20 nicht auf dem Hof (oder kommt erst danach), hat Baylee das Kalb
//      allein aus dem Graben geholt (q_baylee_calf_late). q_baylee_wrap: Hatties Küche, Heimweg, Schlaf. Stufe 3.
//   3  q_baylee_steps (T+1, 04:30) / q_baylee_steps_farm: Die Stufen vor der Scheunentür hat das Wasser gehoben. Beim Nageln rutscht Rowan; Baylee: „Plant your
//      feet first. Then let the weather come.“ (der Rat, neun Wörter). Frühstück, Folgen: Hattie (Heu, Hühner, Lyta; ernste Zeile, wenn
//      Baylee allein im Graben war), Ansel (Läden), Edda (Stöcke), Lohn (Job erledigt, SC, Karte). STORY.herd.AFTER. Stufe 4.
//   4  q_baylee_read (abends an den Commons, T+1 … T+8): Rowan liest mit Baylee geduldig den langen Text von Gigantisaur Chimera,
//      Satz für Satz. QUEST.finish (Skill „Plant Your Feet“, Form: der Rat an der Treppe).
//   KEIN DUELL (QUESTS.md).
// VERFALL UND NACHHOLEN: verpasste Schichten → nur Folgen; verpasste Nacht → Stufe 3 mit Folgen (alles liegen geblieben, Baylee allein im
//   Graben); verpasster Morgen danach → noch bis T+4, danach endet die Quest still (QUEST.fail, q_baylee_lapsed = 3); keine Leseszene bis
//   T+8 → still abgeschlossen (q_baylee_read_lapsed, der Skill kommt trotzdem). Sicherung: 25 Tage nach dem Start endet alles still.
//
// GELESEN: met_*, baylee_dawn (Var), baylee_gave_chimera, STORY.herd.*, STORY.weather.plan/is.
// NEUE FLAGS: q_baylee_promised, q_baylee_refused, q_baylee_later, q_baylee_lapsed, q_baylee_lapsed_told, q_baylee_read_lapsed,
//   q_baylee_lyta_asked; Vars q_baylee_d0, q_baylee_T, q_baylee_sh (Bits erledigter Schichten), q_baylee_no (Bits abgelehnter Weckrufe),
//   q_baylee_woke, q_baylee_calf (1 gewonnen · 2 Baylee allein · 3 nicht da), q_baylee_ditch, q_baylee_wrap, q_baylee_after,
//   q_baylee_after_no, q_baylee_ask, q_baylee_going (Tag, an dem Rowan um halb fünf mitging); (Modul) hd.
// NEUE FAKTEN: data/knowledge/k77-q-baylee.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, H = STORY.herd;
const ID = "baylee";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
// alias erst beim Abspielen lesen: Hattie, Ansel und Edda bekommen ihre Beschreibung erst in 96-food.js / 96-outer.js (laden später);
// sonst stünde vor der Vorstellung schon ihr Name über der Rede
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const BA = (t, o) => SAY("baylee", t, o), HA = (t, o) => SAY("hattie", t, o), AN = (t, o) => SAY("ansel", t, o), ED = (t, o) => SAY("edda", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                                  // 0 = Montag (Tag 1 ist ein Montag)
const DAYNAME = (d) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][DOWOF(d)];
// Sturmtag eine Woche oder mehr voraus (Start an Tag 21–23 → T 30): der Wochentag allein meinte den nächsten, darum der Zusatz
const FAR = (s) => T_(s) - s.day >= 7;
const STORMDAY = (s) => "\"" + DAYNAME(T_(s)) + ".\"" + (FAR(s) ? " A pause. \"Not this one.\"" : "");
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const bits = (n) => { let c = 0; n = n || 0; while (n) { c += n & 1; n >>= 1; } return c; };
const HERD = (k, ...a) => (H && H[k]) ? H[k](...a) : { run: () => {} };   // Modul-Schritt (ohne Modul: nichts)
const HQ = (k, s, ...a) => { try { return H && typeof H[k] === "function" ? H[k](s, ...a) : null; } catch (e) { return null; } };

// ═══════════════ Tage ═══════════════
const NO_SHIFT = new Set([12, 19, 20, 26, 27, 47]);                       // Ladder-Morgen, Cup, die Nacht an der Tür, Zwischenprüfungen
const NO_STORM = new Set([12, 13, 18, 19, 20, 23, 24, 25, 26, 27, 47]);   // Abende mit festem Programm (und trockene Fenster in weather.js)
const NO_AFTER = new Set([19, 20, 27, 47]);
const SHIFT_OK = (s, d) => !NO_SHIFT.has(d) && V(s, "baylee_dawn") !== d;
const START_OK = (s) => s.day >= 8 && s.day <= 60 && SHIFT_OK(s, s.day) && !!pickT(s, true);
function pickT(s, dry) {
  const S0 = s.day, WX = STORY.weather, book = (d) => { WX.book(s, d, 10, 17, "cloudy"); WX.book(s, d, 17, 23, "storm"); WX.book(s, d, 23, 24, "rain"); };
  let first = null;
  for (let d = S0 + 3; d <= S0 + 9; d++) {
    if (NO_STORM.has(d) || NO_AFTER.has(d + 1) || ![d - 2, d - 1, d].every(x => SHIFT_OK(s, x))) continue;
    if (dry || !WX || typeof WX.book !== "function") return d;
    if (first == null) first = d;
    try {
      book(d); const p = WX.plan(d); if ([18, 19, 20].every(h => p[h] === "storm")) return d;   // ein Termin mit festem Tag trocknet sonst
      WX.unbook(s, d);
    } catch (e) { return d; }
  }
  if (first != null) { try { book(first); } catch (e) {} }
  return first;
}
const T_ = (s) => V(s, "q_baylee_T") || 0;
const KOF = (s, d) => (d == null ? s.day : d) - (T_(s) - 3);                 // Schicht 1, 2, 3 an T−2, T−1, T
const SHDONE = (s, k) => ((V(s, "q_baylee_sh") || 0) & (1 << k)) !== 0;
const SHNO = (s, k) => ((V(s, "q_baylee_no") || 0) & (1 << k)) !== 0;
const SHIFT_DAY = (s) => AT_STAGE(1)(s) && !!T_(s) && KOF(s) >= 1 && KOF(s) <= 3;
const SHIFT_OPEN = (s) => SHIFT_DAY(s) && !SHDONE(s, KOF(s)) && !SHNO(s, KOF(s));
const SHIFT_NOW = (s) => SHIFT_OPEN(s) && s.minutes >= MIN(5) && s.minutes < MIN(8);
const DONE_N = (s) => bits(V(s, "q_baylee_sh"));
// verpasst: Schichttage, die vorbei sind (oder heute nach acht), ohne Schicht
const MISSED = (s) => { let n = 0; for (let k = 1; k <= 3; k++) { const d = T_(s) - 3 + k; if (!SHDONE(s, k) && (s.day > d || (s.day === d && s.minutes >= MIN(8)))) n++; } return n; };
const MISS_PREV = (k) => (s) => k > 1 && !SHDONE(s, k - 1);
const WOKE = (s) => V(s, "q_baylee_woke") === s.day;
const AT_FARM = (s) => s.location === "w_windmill";
const AT_HOLLOW = (s) => s.location === "w_beekeeper";
const AT_COMMONS = (s) => ["commons_room", "commons_beach", "commons_kitchen"].indexOf(s.location) >= 0;
const SKY_OK = (s) => { try { return !STORY.weather || STORY.weather.is(s, "clear", "cloudy"); } catch (e) { return true; } };   // Federwolken sieht nur, wer Himmel hat
// Sturmnacht
const NIGHT = (s) => AT_STAGE(2)(s) && s.day === T_(s) && !!HQ("night", s);
const DONE = (k) => (s) => !!HQ("done", s, k);
const FELL = (k) => (s) => !!HQ("fell", s, k);
const FLOOD_AT = (s) => DONE("trough")(s) ? MIN(20, 10) : MIN(19, 50);
const WORK = (s) => NIGHT(s) && !FELL("fence")(s) && s.minutes < MIN(20, 20);
const RES = (s) => HQ("result", s) || {};
// Wetter im Text (die Nacht wird schlimmer)
const GALE = (s) => s.minutes >= MIN(19, 30) ? 2 : s.minutes >= MIN(18, 45) ? 1 : 0;

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Before the Storm",
  start: "q_baylee_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 9;
    while (!START_OK(s) && s.day < 60) s.day++;
    s.minutes = MIN(7, 5);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    for (const id of ["baylee", "hattie", "nathan"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ 1 · Die Veranda (morgens) ═══════════════
scene("q_baylee_start", {
  background: "commons_beach",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_baylee_d0", (s) => s.day), SET("q_baylee_sh", 0), SET("q_baylee_no", 0),
    SET("q_baylee_T", (s) => pickT(s, false) || s.day + 3),
    HERD("HAY", 1),
    { show: "baylee" },
    // Baylee sagt „about nine words a day“ (Bibel): hier höchstens 13 Wörter, der Rest ist Blick und Pause
    N("Out on the porch of seven, Baylee is standing at the rail with a mug of coffee he isn't drinking. He's looking past the reef, where the morning sky is combed with long white streaks, thin as hair."),
    BA("\"Mares' tails.\""),
    N("Around the sun, faint as breath on a window, there's a ring."),
    BA((s) => "\"Storm.\" A pause. " + STORMDAY(s)),
    { choice: [
      OPT("\"How can you tell?\"", [
        BA("\"Sky says.\""),
        N("He seems to feel that covers it. The streaks, the ring, the way the gulls are sitting on the water instead of over it: he reads them the way other people read a headline."),
        LEARN("baylee_x_storm_nose")]),
      OPT("\"It's perfect out. Not a rain cloud anywhere.\"", [
        BA("\"Today.\""),
        LEARN("baylee_x_storm_nose")]),
      OPT("Stand at the rail with him and look.", [
        N("You stand at the rail and look, the way he's looking. After a while you see what he sees: the streaks all lean the same way, as if something out past the horizon were breathing on them."),
        LEARN("baylee_x_storm_nose"),
        AFF("baylee", 1, "Looked at the sky with me")])
    ] },
    BA("\"Hattie's hay's down.\""),
    N("You wait. With Baylee there's usually more, if you wait. He tips his head up the island instead, past the roofs of the town, toward the fields where a windmill stands with its sails tied."),
    N("Hattie, you gather, is whoever farms up there.", { when: NF("met_hattie") }),
    BA("\"Three mornings.\" A pause. \"Half four.\""),
    N("He doesn't ask. He looks at you, and that's the asking."),
    { choice: [
      OPT("\"I'll be up.\"", [
        N("A nod. He drinks his coffee, finally, all of it at once."),
        AFF("baylee", 1, "Said yes to the hay without asking why")]),
      OPT("\"Half past FOUR?\"", [
        N("He looks at you as if half past four were simply what the morning is called."),
        N("It seems you're going. You'd have gone anyway; it's just nice to have complained.")])
    ] },
    NOTE("baylee", "Reads the sky like a newspaper. Asked you up to Hattie Tuttle's farm for three mornings at half past four, to get her hay in before the storm."),
    { time: 5 }
  ]
});

// ═══════════════ Die drei Morgen: halb fünf ═══════════════
scene("q_baylee_dawn", {
  background: "commons_room",
  steps: [
    { show: "baylee" },
    N("Half past four, and dark. Baylee is a shape at the foot of your bunk, already in his boots. He doesn't shake you. He waits until you've seen him.", { when: (s) => KOF(s) === 1 }),
    N("Half past four again. Your boots are already on the floor by the bunk, side by side, the laces loosened for you. Baylee is in the doorway against the gray.", { when: (s) => KOF(s) === 2 }),
    // am Sturmtag ist der Morgen noch klar (der Kalendertermin hält ihn trocken, weather.js); das Falsche ist die Luft
    N("Half past four. The stars are out, too many of them and too bright, and the air at the shutters is warm and thick, like breath. Baylee is looking at it instead of at you.", { when: (s) => KOF(s) === 3 }),
    { choice: [
      OPT("Get up.", [SET("q_baylee_going", (s) => s.day)]),
      OPT("\"Five more minutes.\"", [
        N("He nods, as if that were a reasonable thing to want, and goes. The door doesn't make a sound behind him."), { exit: "baylee" },
        { run: (s) => { s.vars.q_baylee_no = (s.vars.q_baylee_no || 0) | (1 << KOF(s)); } },
        { run: (s) => { s.minutes = MIN(7); } },
        { end: true }])
    ] },
    N("You go up through the sleeping town behind him: the harbor, Main Street with its shutters down, the toll bridge, the lane between the hedges. He walks the way he does everything, steadily, and never looks round to see if you're keeping up. It takes an hour.",
      { when: (s) => KOF(s) === 1 }),
    N("The same hour's walk, and it's shorter the second time. A milk cart passes you on the toll bridge going the other way, and the driver lifts two fingers off the reins to Baylee, as if he were a local.", { when: (s) => KOF(s) === 2 }),
    N("You walk up fast. The palms along the lane are restless in a wind you can't feel down on the road yet, and Baylee keeps looking up.", { when: (s) => KOF(s) === 3 }),
    // Weg bis halb sechs; auf den Hof bringt Rowan erst ev_q_baylee_arrive nach sleep (Kopf: FRÜH AUFSTEHEN)
    { run: (s) => { s.minutes = MIN(5, 30); } }
  ]
});

// Ankunft auf dem Hof (Ereignis nach sleep, 05:30): Schicht-Morgen auf die Karte, am Morgen danach gleich die Stufen
scene("q_baylee_arrive", {
  steps: [
    SET("q_baylee_arrived", (s) => s.day),
    { goto: "w_windmill", travel: 0 },
    { when: (s) => STG(s) === 3, scene: "q_baylee_steps_farm" },
    { when: (s) => STG(s) === 3, end: true },
    { mapTo: ["fields", 33, 23] },
    { think: "Hattie's meadow is over the plank bridge, east of the barn.", when: (s) => KOF(s) === 1 }
  ]
});

// ═══════════════ Die Schicht (Stelle auf der Wiese, zwei Stunden) ═══════════════
scene("q_baylee_shift", {
  background: "@view",
  steps: [
    { show: ["hattie", "baylee"] },
    HA((s) => "\"" + LNAME(s).toUpperCase() + "! Hay doesn't turn itself!\"", { when: (s) => s.minutes >= MIN(6, 15) && F("met_hattie")(s) }),
    HA("\"YOU! Baylee's one! Hay doesn't turn itself!\"", { when: (s) => s.minutes >= MIN(6, 15) && NF("met_hattie")(s) && KOF(s) !== 1 }),
    { when: (s) => KOF(s) !== 1, jump: "k23" },
    // ── 1: Schwaden wenden ──
    N("The meadow east of the ditch lies under long rows of cut grass, gray with dew. A woman in a wide straw hat and green rubber boots is already out in it, with three wooden rakes over her shoulder."),
    HA("\"There he is. And he's brought one. Good. Can you rake?\"", { when: NF("met_hattie") }),
    HA("\"Hattie Tuttle. My hay, my meadow, my crows. Rake.\"", { when: NF("met_hattie") }),
    HA("\"Vance! He's brought you! Good. Can you rake?\"", { when: F("met_hattie") }),
    MET("hattie", "Hattie Tuttle"),
    N("She shows you once: under the swath, lift, roll it over so the wet side comes up to the sky. Then she's away down her own row and doesn't look back."),
    N("Baylee takes the row beside yours. He doesn't show you anything. When your swath comes over in a lump, he reaches across without stopping, turns it the rest of the way, and goes on."),
    BA("\"Gold side up.\""),
    N("By six the sun is over the caldera and the meadow steams. The rows behind you have gone from gray to green-gold."),
    HA("\"He turned up at my gate at five in the morning, your first week, and asked did I want any help with the hay. I said, who's asking? He said, Baylee. That was the interview.\""),
    LEARN("hattie_x_baylee_gate"),
    N("On the way back over the plank bridge there's a bawl from the pen by the barn: a brown-and-white calf with her nose through the hurdles, furious about breakfast."),
    HA("\"That's Lyta. Maya's calf. My grandson named her after his best card: Little Lyta, the Amazon Princess.\" She sniffs. \"She isn't little and she isn't a princess.\"", { when: NF("q_baylee_lyta_asked") }),
    HA("\"Lyta's shouting for her breakfast. You've met Lyta.\"", { when: F("q_baylee_lyta_asked") }),
    LEARN("hattie_x_lyta"),
    N("Baylee scratches the calf between the ears. She shoves her whole head into his hand and leans."),
    HA((s) => "\"Baylee says " + DAYNAME(T_(s)) + " for the storm. The wireless says fine all week, and I'd still bet the farm on that boy's nose.\""),
    N("Breakfast is bread and a jug of cream on the barn step, eaten standing up. Hattie says same time tomorrow, same rakes."),
    HERD("HAY", 1),
    { jump: "paid" },
    { label: "k23" },
    { when: (s) => KOF(s) !== 2, jump: "k3" },
    // ── 2: Heuhaufen setzen ──
    N("A short, sun-browned woman in a wide straw hat and green rubber boots is waiting at the plank bridge with two pitchforks.", { when: NF("met_hattie") }),
    HA("\"Tuttle. Hattie. My hay, my meadow, my crows. You'll be Baylee's.\"", { when: NF("met_hattie") }),
    MET("hattie", "Hattie Tuttle"),
    HA("\"Baylee did your row yesterday as well as his own. Didn't say a word about it. I'm saying it.\"", { when: MISS_PREV(2) }),
    N("Today the hay is dry enough to stand. Hattie shows you how to build a haycock: fork it up round, tread the middle, pull the sides down smooth so the rain runs off the outside and the inside keeps dry."),
    N("Yours lean. Baylee's look as if they were turned on a lathe."),
    N("Halfway down the meadow, a tall, stooped man in a flat cap comes down the lane from the windmill, stops at the fence, licks a finger and holds it up."),
    AN("\"Wind's backing.\""),
    AN("\"Ansel. Pruitt. The mill.\" A long pause. \"You'll be the help.\"", { when: NF("met_ansel") }),
    MET("ansel", "Ansel Pruitt"),
    AN("\"Sails are lashed. The shutters on the cap window aren't.\" He looks at his knee, then up at the tower. \"Ladder's not my friend this year.\""),
    LEARN("ansel_x_shutters"),
    HA("\"Edda Vossberg says her bees came home at noon yesterday. Bees know.\""),
    BA((s) => "\"" + DAYNAME(T_(s)) + ".\""),
    N("By half past seven the meadow is standing in rows of haycocks, like a village of little huts."),
    HERD("HAY", 2),
    { jump: "paid" },
    { label: "k3" },
    // ── 3: einfahren am Sturmmorgen ──
    N("A short, sun-browned woman in a wide straw hat and green rubber boots is backing a hay cart up to the plank bridge, alone, and swearing at it.", { when: NF("met_hattie") }),
    HA("\"Tuttle. Hattie. You'll be Baylee's. Take a shaft.\"", { when: NF("met_hattie") }),
    MET("hattie", "Hattie Tuttle"),
    HA("\"No Vance yesterday, so he did yours. Don't do that to him twice.\"", { when: AND(MISS_PREV(3), F("met_hattie")) }),
    N("The sun comes up red over the caldera into a sky that is clear and much too still. The air is warm and wrong, and the crows sit in a row along the barn ridge, all facing the same way."),
    N("You and Baylee pull the hay cart between you, load after load, over the plank bridge and into the barn. Hattie stands on the bridge and shouts at the planks to hold."),
    N("By half past seven the barn is half full, and the far end of the meadow is still standing in haycocks."),
    HA("\"That's what we've got hands for. The rest comes in tonight, before the rain, or it comes in rotten.\""),
    HA("\"Back here for six. Then we fight the sky.\""),
    BA("\"Coming?\""),
    { choice: [
      OPT("\"I'll be here.\"", [{ flag: "q_baylee_promised" }, N("A nod. That's a contract, with Baylee.")]),
      OPT("\"I'll try.\"", [N("He looks at you a moment, then at the sky, as if he were asking it instead.")])
    ] },
    HERD("HAY", 3),
    { label: "paid" },
    { run: (s) => { s.vars.q_baylee_sh = (s.vars.q_baylee_sh || 0) | (1 << KOF(s)); } },
    AFF("baylee", 1, "Came up at half past four for Hattie's hay"),
    AFF("hattie", 1, "Worked a morning in the hay"),
    { run: (s) => { s.minutes = Math.max(s.minutes + 30, MIN(7, 30)); } }
  ]
});

// ═══════════════ 2 · Die Sturmnacht ═══════════════
scene("q_baylee_fetch", {
  background: "commons_beach",
  steps: [
    { show: "baylee" },
    N("Baylee comes up the porch steps with a coil of rope over his shoulder and two oilskins over his arm. He holds one of them out to you."),
    BA("\"Time.\""),
    { choice: [
      OPT("Take the oilskin.", [
        N("You walk up to the farm together with the wind behind you. By the toll bridge the palms are thrashing, and the first fat drops come down slantwise and warm as bathwater."),
        { goto: "w_windmill", travel: 0 },
        { run: (s) => { s.minutes = Math.max(s.minutes + 45, MIN(18)); } },
        { scene: "q_baylee_storm" },
        { end: true }]),
      OPT("\"Go on ahead. I'll come up after.\"", [
        N("A nod. He hangs the second oilskin on the porch rail for you and goes down the steps into the wind."), { exit: "baylee" },
        { flag: "q_baylee_later" }]),
      OPT("\"I'm not coming, Baylee.\"", [
        N("He looks at you for a moment, without any blame in it at all, which is somehow worse. Then he goes."), { exit: "baylee" },
        { flag: "q_baylee_refused" },
        AFF("baylee", -2, "Didn't come to Hattie's in the storm")])
    ] },
    { time: 2 }
  ]
});

scene("q_baylee_storm", {
  background: "@view",
  steps: [
    QUEST.stage(ID, 2), HERD("NIGHT", true),
    { when: (s) => s.minutes >= MIN(20, 20), jump: "late" },
    { show: ["hattie", "baylee"] },
    N("The storm is already over the farm. Rain comes across the yard in sheets, the barn doors bang on their chains, and [[hattie|a short woman in a wide straw hat]] stands in the middle of it all with a storm lantern, like a lighthouse in a hat."),
    HA("\"You'll be Baylee's! Tuttle! Hattie!\"", { when: NF("met_hattie") }),
    MET("hattie", "Hattie Tuttle"),
    HA("\"Right! Listen, because I'm saying it once and the wind's having half of it!\""),
    HA("\"The last of the hay is standing in the meadow. Into the barn before the ditch comes over, or it's gone.\""),
    HA("\"Ansel's shutters are banging off the cap of the mill, and he can't do the ladder. If the wind gets in under the cap, it'll lift it.\""),
    HA("\"My hens are out, and they're too stupid to go in. And pull the bung on the big trough: the barn roof drains into it, and once it's full, the whole roof goes straight into the ditch.\""),
    HA("\"And Edda Vossberg's got sixteen straw hives on the slope in Honey Hollow with nothing on their hats. Stones, she wants. That's a walk.\""),
    HA("\"The calf's pen is my worry. Five jobs, three of us. GO!\""),
    BA("\"Hay first.\""),
    N("He's already running for the cart."),
    { exit: "baylee" },
    { think: "Five jobs, and not enough evening for all of them." },
    { end: true },
    { label: "late" },
    HERD("FALL", "branch", true), HERD("FALL", "flood", true), HERD("FALL", "fence", true), HERD("LYTA", "barn"),
    SET("q_baylee_calf", 2),
    { scene: "q_baylee_calf_late" }
  ]
});

// ── Phase 1: die Aufgaben (Stellen auf der Karte) ──
const WORSE = [
  N("Lightning, close: for a heartbeat everything is white and flat as a photograph.", { when: (s) => GALE(s) === 1 }),
  N("The wind has changed its voice. It doesn't gust anymore; it leans, all of it, all the time.", { when: (s) => GALE(s) === 2 })
];
scene("q_baylee_t_hay", {
  background: "@view",
  steps: [
    { show: "baylee" },
    N("Baylee has the cart at the haycocks. You fork, he loads, then you both lean into the shafts and drag it over the plank bridge, with the ditch roaring brown underneath and the planks bucking."),
    ...WORSE,
    N("Load, drag, unload. Load, drag, unload. Your arms stop being arms somewhere around the third one."),
    N("The last haycock goes up into the barn on Baylee's fork, dry, with the rain an inch behind it."),
    BA("\"In.\""),
    HERD("DO", "hay"), HERD("HAY", 4),
    { time: 40 },
    { when: (s) => MISSED(s) >= 1, time: 10 },
    { when: (s) => MISSED(s) >= 2, time: 10 },
    { when: (s) => MISSED(s) >= 3, time: 10 }
  ]
});
scene("q_baylee_t_shut", {
  background: "@view",
  steps: [
    { show: "ansel" },
    N("At the foot of the mill, [[ansel|a tall, stooped man in a flat cap]] is holding a ladder against the tower with both hands, and the ladder is trying to leave."),
    AN("\"Ansel. The mill.\" He jerks his chin up at the cap.", { when: NF("met_ansel") }),
    MET("ansel", "Ansel Pruitt"),
    AN("\"Rope's in my pocket.\" A long pause, in a gale. \"Left one first. It's the angry one.\""),
    N("You go up. Halfway the wind finds you and pins you flat against the rungs. Up at the cap the shutters are slamming like two doors in an argument."),
    ...WORSE,
    N("You catch the left one on the backswing, bang your knuckles, catch it again, and tie it to its hook with a knot you hope is a knot. Then the right. Then both together, through the handles, twice round."),
    N("When you climb down, Ansel lets go of the ladder one finger at a time."),
    AN("\"Held.\""),
    HERD("DO", "shutters"),
    AFF("ansel", 1, "Tied my shutters in a gale"),
    { time: 30 }
  ]
});
scene("q_baylee_t_hens", {
  background: "@view",
  steps: [
    N("Hattie's hens are under the farm cart in a sulky heap, refusing to have anything to do with the weather or with you."),
    N("You carry them to the coop one at a time, clamped under your arm, while the other three escape back under the cart. Then the next. One of them pecks your wrist out of principle."),
    ...WORSE,
    N("Four hens in the coop. You bolt the little door and put a stone against it for luck."),
    HERD("DO", "hens"),
    { time: 20 }
  ]
});
scene("q_baylee_t_trough", {
  background: "@view",
  steps: [
    N("The big stone trough by the yard is brimming, with the barn's downpipe roaring into it. You reach down into the cold water to the shoulder, find the iron ring of the bung by feel, and pull."),
    N("It comes out with a sound like a cork from a very large bottle. The trough empties into the field drain, gulping."),
    HA("\"GOOD! That's twenty minutes the ditch hasn't got!\"", { when: (s) => !(s.minutes >= FLOOD_AT(s)) }),
    HERD("DO", "trough"),
    { time: 10 }
  ]
});
scene("q_baylee_t_hives", {
  background: "@view",
  steps: [
    N("The path to Honey Hollow is a stream in the dark. On the slope behind the thatched farmhouse a lantern is moving between the straw hives: a tall woman in an oilskin, stooping, straightening, stooping."),
    { show: "edda" },
    // edda_1: Fremden antwortet sie erst, wenn sie zweimal langsam um die Stöcke gegangen sind; heute Nacht mit Steinen im Arm
    N("She looks at you over the lantern for a long moment, the way she looks at strangers. Then she lifts a stone off the wall and puts it in your arms.", { when: NF("met_edda") }),
    ED("\"Walk round. Twice.\" A pause, in the wind. \"Carrying.\"", { when: NF("met_edda") }),
    ED("\"Stones. From the wall. Two on each.\" She doesn't ask why you're here. \"The wind lifts one.\"", { when: F("met_edda") }),
    N("You carry stones. The hives hum under your hands, low and furious, as you settle two on each straw hat. Sixteen hives. Thirty-two stones. Somewhere around the twentieth you stop counting and just carry."),
    N("Twice round the hives, and then some, slowly, because there's no other way to walk on that slope tonight.", { when: NF("met_edda") }),
    ...WORSE,
    ED("\"Good. That is twice round.\" She lifts the lantern to look at you properly. \"Edda Vossberg. Now go back to Hattie. Slowly. The path is not the path tonight.\"", { when: NF("met_edda") }),
    ED("\"Good.\" She lifts the lantern to look at you once. \"Now go back to Hattie. Slowly. The path is not the path tonight.\"", { when: F("met_edda") }),
    MET("edda", "Edda Vossberg"),
    HERD("DO", "hives"),
    AFF("edda", 1, "Weighted my hives in the storm"),
    { time: 45 }
  ]
});
scene("q_baylee_t_climb", {
  background: "@view",
  steps: [
    N("The branch fills the gap in the hedge between Honey Hollow and the farm: half an ash tree, leaves and all, thrashing as if it were still alive. You go through it on hands and knees, twigs in your collar, and come out the other side in the mud."),
    { time: 10 },
    { when: AT_HOLLOW, jump: "farm" },
    { goto: "w_beekeeper", travel: 0 }, { mapTo: ["honey_hollow", 65, 27] }, { end: true },
    { label: "farm" },
    { goto: "w_windmill", travel: 0 }, { mapTo: ["fields", 4, 27] }
  ]
});
scene("q_baylee_t_ask", {
  background: "@view",
  steps: [
    { show: "baylee" },
    SET("q_baylee_ask", (s) => (V(s, "q_baylee_ask") || 0) + 1),
    { when: (s) => !DONE("hay")(s) && !FELL("flood")(s), jump: "hay" },
    { when: (s) => !DONE("hens")(s), jump: "hens" },
    { when: (s) => !DONE("shutters")(s), jump: "shut" },
    { when: (s) => !DONE("hives")(s), jump: "hives" },
    { when: (s) => !DONE("trough")(s), jump: "trough" },
    BA("\"Done.\" A pause. \"Calf.\""),
    { end: true },
    { label: "hay" }, BA("\"Hay.\""), { end: true },
    { label: "hens" }, BA("\"Hens.\""), { end: true },
    { label: "shut" }, BA("\"Ansel's got rope.\" A pause. \"Hives?\""), { end: true },
    { label: "hives" }, BA("\"Bees'll keep.\""), { end: true },
    { label: "trough" }, BA("\"Trough?\"", { when: (s) => !FELL("flood")(s) }), BA("\"Calf.\"", { when: FELL("flood") })
  ]
});

// Hattie am Pferch (Figur auf der Karte): keine Reihenfolge, nur Lärm; sie hat ihre eigene Sorge
scene("q_baylee_t_hattie", {
  background: "@view",
  steps: [
    { show: "hattie" },
    N("Hattie is leaning on the calf pen with both arms, holding the hurdles together against the wind. Lyta bawls behind her.", { when: (s) => GALE(s) < 2 }),
    N("Hattie has her whole weight on the front hurdle of the calf pen now, hat jammed down, lantern hooked on a post.", { when: (s) => GALE(s) === 2 }),
    HA("\"Don't ask ME, Vance! I've got the calf! You've got the rest!\"", { when: (s) => GALE(s) === 0 }),
    HA("\"This pen's held together with my arms and my language! GO ON!\"", { when: (s) => GALE(s) === 1 }),
    HA("\"If this hurdle goes, you'll hear me! EVERYBODY will hear me!\"", { when: (s) => GALE(s) === 2 })
  ]
});

// ── Wachsende Sperren (zeitgesteuert, Ton im Modul) ──
const STALE = (m) => (s) => s.minutes >= m + 15;                          // die Sperre ist schon eine Weile her (Rowan war weg)
scene("q_baylee_tick", {
  steps: [
    { when: (s) => s.minutes < MIN(19, 10) || FELL("branch")(s), jump: "flood" },
    HERD("FALL", "branch"),
    N("Somewhere to the west there's a crack like a gunshot, then a long tearing roar. When the lightning comes again, a whole limb of the old ash is lying across the hedge gap on the path to Honey Hollow.", { when: (s) => AT_FARM(s) && !STALE(MIN(19, 10))(s) }),
    N("Behind you, toward the farm, something cracks like a gunshot and comes down with a long tearing roar. In the next flash you see it: half an ash tree lying across the hedge gap, between you and Hattie's yard.", { when: (s) => AT_HOLLOW(s) && !STALE(MIN(19, 10))(s) }),
    N("While you were gone, half the old ash has come down across the hedge gap on the path to Honey Hollow.", { when: STALE(MIN(19, 10)) }),
    { label: "flood" },
    { when: (s) => s.minutes < FLOOD_AT(s) || FELL("flood")(s), jump: "fence" },
    HERD("FALL", "flood"),
    N("The ditch comes over its banks with a sound like a breath going out. In a minute the whole meadow is under brown water, and the last haycocks go over one by one, slowly, like drunk men sitting down.", { when: (s) => AT_FARM(s) && !DONE("hay")(s) && !STALE(FLOOD_AT(s))(s) }),
    N("The ditch comes over its banks with a sound like a breath going out, and the meadow goes under. The barn is full, and the hay in it is dry.", { when: (s) => AT_FARM(s) && DONE("hay")(s) && !STALE(FLOOD_AT(s))(s) }),
    N("The ditch is over its banks, and Hattie's meadow is a brown lake with the tops of haycocks in it.", { when: (s) => AT_FARM(s) && !DONE("hay")(s) && STALE(FLOOD_AT(s))(s) }),
    { label: "fence" },
    { when: (s) => s.minutes < MIN(20, 20) || FELL("fence")(s), end: true },
    { when: (s) => AT_FARM(s) && s.minutes < MIN(20, 35), scene: "q_baylee_calf" },
    { when: (s) => AT_FARM(s) && s.minutes < MIN(20, 35), end: true },
    HERD("FALL", "fence", true), HERD("LYTA", "barn"), SET("q_baylee_calf", 2),
    N("From the farm, faint through the storm: Hattie shouting, a calf bawling, and then only rain.", { when: AT_HOLLOW }),
    { when: AT_FARM, scene: "q_baylee_calf_late" }
  ]
});

// ── Phase 2: das Kalb ──
scene("q_baylee_calf", {
  background: "@view",
  steps: [
    HERD("FALL", "fence"),
    { show: ["hattie", "baylee"] },
    N("A gust hits the yard like a shoulder. The front hurdle of the calf pen goes cartwheeling off into the dark, and a small brown-and-white shape goes out through the gap after it."),
    HA("\"LYTA! The calf's out! Vance! Baylee!\""),
    N("Lyta stops in the middle of the yard, splay-legged, bawling, white-eyed at the lightning. Behind her the barn door stands open on the dark, and inside it Maya is calling for her."),
    HA("\"I'll hold the door. You two get her in!\""),
    N("Lyta watches you with one white-rimmed eye. Come within a couple of steps of her and she edges away from you; come right up to her and she bolts, straight, at whatever is in the way."),
    N("Baylee is at your shoulder, waiting. Which gap he blocks is up to you: the gap by the well, the gap by the cart, or the plank bridge over the ditch."),
    BA("\"Bridge.\""),
    { choice: [
      OPT("\"Take the gap by the well.\"", [HERD("setGate", "well")]),
      OPT("\"Take the gap by the cart.\"", [HERD("setGate", "cart")]),
      OPT("\"Take the bridge.\"", [HERD("setGate", "bridge")])
    ] },
    N("He goes without a word and plants himself there with his arms out, as wide as a gate."),
    // das Treiben auf der Karte (71-q-baylee-herd.js); danach bleibt die Karte stehen, das Gespräch endet dort (cutLeave)
    { fx: async (C, S0) => { if (H && H.play) await H.play(C, S0); } },
    SET("q_baylee_calf", (s) => RES(s).late ? 2 : 1),
    SET("q_baylee_ditch", (s) => RES(s).ditch || 0),
    SET("q_baylee_herded", (s) => s.day),
    HERD("LYTA", "barn"),
    { when: (s) => V(s, "q_baylee_calf") === 2, jump: "late" },
    N("Inside, Lyta finds Maya in the dark by smell and is under her at once, butting for milk as if nothing had happened at all."),
    N("Baylee comes back from the ditch last, wet to the waist, and stands dripping in the light from the door.", { when: (s) => V(s, "q_baylee_ditch") > 0 }),
    BA("\"Good.\"", { when: (s) => !V(s, "q_baylee_ditch") }),
    BA("\"Got there.\"", { when: (s) => V(s, "q_baylee_ditch") > 0 }),
    IF((s) => !V(s, "q_baylee_ditch"), AFF("baylee", 3, "Got Lyta in round and slow")),
    IF((s) => V(s, "q_baylee_ditch") > 0, AFF("baylee", 2, "Got Lyta in, in the end")),
    { jump: "kitchen" },
    { label: "late" },
    N("Lyta goes in across Baylee's shoulders, her four legs held in his fists like the corners of a feed sack. He's wet to the chest. He was in the ditch after her before you'd even got round the pen."),
    LEARN("baylee_x_ditch"),
    AFF("baylee", 1, "Was out in the storm for Lyta"),
    { label: "kitchen" },
    HA("\"Kitchen! All of you! There's cocoa, and I'm not saying it twice!\""),
    N("She stumps off toward the farmhouse with the lantern swinging, and Baylee goes after her."), { exit: "hattie" }
  ]
});
scene("q_baylee_calf_late", {
  background: "@view",
  steps: [
    SET("q_baylee_calf", (s) => V(s, "q_baylee_calf") || 2), SET("q_baylee_herded", (s) => s.day),
    { show: ["hattie", "baylee"] },
    N("The calf pen by the barn is empty, its front hurdle lying flat in the mud. In the barn doorway Baylee is standing in the lantern light, wet to the chest, with Lyta's head tucked under his arm."),
    HA("\"She went in the ditch. He went in after her. On his own, in the dark, with the water running.\""),
    N("Baylee doesn't say anything. He looks at you once, and then at the calf, and goes on rubbing her dry with a sack."),
    LEARN("baylee_x_ditch"),
    { scene: "q_baylee_wrap" }
  ]
});
scene("q_baylee_wrap", {
  background: "@fields__1",
  steps: [
    SET("q_baylee_wrap", (s) => s.day),
    QUEST.stage(ID, 3),
    { show: ["hattie", "baylee"] },
    N("Hattie's kitchen is hot and bright and smells of wet dog, though there isn't a dog. She puts three mugs of cocoa on the table, sits down in her boots and doesn't take her hat off."),
    HA("\"Round and slow, Vance. That's how it's done. Where did you learn that?\"", { when: (s) => V(s, "q_baylee_calf") === 1 && !V(s, "q_baylee_ditch") }),
    HA("\"Well. We're alive, and the barn's standing.\""),
    N("Toward ten the thunder goes off east over the sea, grumbling, and the rain comes straight down instead of sideways."),
    HA("\"The water's been at the barn steps. Lifted them both, I shouldn't wonder. Morning's soon enough.\""),
    BA("\"Half four.\""),
    { run: (s) => { s.minutes = Math.max(s.minutes + 20, MIN(22)); } },
    N("You walk home with Baylee down the lane, through puddles up to the ankle, and neither of you says anything, and that's fine."),
    { goto: "commons_beach", travel: 0 },
    { time: 50 },
    { scene: "sleep" }
  ]
});

// ═══════════════ 3 · Der Morgen danach: die Stufen ═══════════════
scene("q_baylee_steps", {
  background: "commons_room",
  steps: [
    { show: "baylee" },
    N("Half past four. The storm has gone and left the world rinsed: the shutters drip, the cove is flat as a plate, and Baylee is sitting on the end of your bunk with a hammer across his knees.", { when: (s) => !V(s, "q_baylee_after_no") }),
    N("Half past four, and Baylee at the foot of your bunk again with the hammer. He doesn't mention yesterday.", { when: (s) => !!V(s, "q_baylee_after_no") }),
    { choice: [
      OPT("Get up.", [SET("q_baylee_going", (s) => s.day)]),
      OPT("\"Five more minutes.\"", [
        N("He nods and goes, and takes the hammer with him."), { exit: "baylee" },
        SET("q_baylee_after_no", (s) => s.day),
        { run: (s) => { s.minutes = MIN(7); } },
        { end: true }])
    ] },
    N("The lane up to the farm is a stream. Half the hedges are lying down, and by the toll bridge a whole palm is across the road. You climb over it behind Baylee in the gray light."),
    // Weg bis halb sechs; auf den Hof (und weiter in q_baylee_steps_farm) bringt Rowan ev_q_baylee_arrive nach sleep
    { run: (s) => { s.minutes = MIN(5, 30); } }
  ]
});
scene("q_baylee_steps_farm", {
  background: "@view",
  steps: [
    SET("q_baylee_hm", (s) => (s.flags || {}).met_hattie ? 1 : 0),
    { show: "baylee" },
    N("The water has been at the barn. The two wooden steps up to the door have lifted clean off their stringers and lie crooked in the mud, like teeth knocked loose."),
    N("Baylee sets the first step back, kneels on it, and holds the hammer out to you, handle first."),
    N("You swing. The nail goes in crooked, the step rocks, your boots skate in the mud, and the next blow goes wide."),
    // der Rat: Baylees neun Wörter an diesem Morgen (QUESTS.md: „in etwa neun Worten“); sonst sagt er nichts
    BA("\"Plant your feet first. Then let the weather come.\""),
    N("You set your boots square in the mud, wide apart, and wait until you're not moving. The next nail goes in straight in four strokes."),
    LEARN("baylee_x_plant_your_feet"),
    NOTE("baylee", "Fixed Hattie's barn steps with you the morning after the storm. \"Plant your feet first. Then let the weather come.\""),
    N("By the time both steps are down and solid, the sun is up over the caldera and the whole farm is shining wet."),
    { show: ["hattie", "baylee"] },
    HA("\"Tuttle. Hattie. You'll be Baylee's. You missed a night of it.\"", { when: NF("met_hattie") }),
    MET("hattie", "Hattie Tuttle"),
    HA("\"Breakfast! Then the damage.\""),
    // die Folgen
    HA("\"We missed you last night, Vance.\" Just that, and flat.", { when: (s) => V(s, "q_baylee_calf") === 3 && V(s, "q_baylee_hm") === 1 }),
    HA("\"Every stalk of hay in and dry. I counted.\"", { when: DONE("hay") }),
    HA("\"Lost the last of the hay to the ditch. The bottom of the meadow, gone brown. The barn's full enough; the cows won't starve.\"", { when: NOT(DONE("hay")) }),
    HA("\"Hens in, all four, and laying, the ungrateful things.\"", { when: DONE("hens") }),
    HA("\"Two hens gone. They'll be under somebody's hedge, sulking. They'll come home when they're hungry.\"", { when: NOT(DONE("hens")) }),
    HA("\"And Lyta's in with her mother, eating like a lord.\"", { when: (s) => V(s, "q_baylee_calf") === 1 }),
    // die ernstere Zeile (QUESTS.md: Baylee war allein im Graben); Baylee selbst schweigt dazu
    HA("\"That boy went in my ditch in the dark, on his own. Don't you let him do that again.\"", { when: (s) => V(s, "q_baylee_calf") >= 2 }),
    N("Baylee says nothing about the ditch. He looks at you once across the table, steadily, the way he looks at the sky, and you understand that next time you're to come sooner.", { when: (s) => V(s, "q_baylee_calf") >= 2 }),
    // Ansel
    { show: ["hattie", "ansel"] },
    N("[[ansel|A tall, stooped man in a flat cap]] comes down the lane from the mill, slowly, with a paper bag.", { when: DONE("shutters") }),
    AN("\"Cap held.\" A long pause. \"Fig rolls.\"", { when: DONE("shutters") }),
    IF(DONE("shutters"), AFF("ansel", 2, "Saved the cap of my mill")),
    N("[[ansel|A tall, stooped man in a flat cap]] comes down the lane from the mill and stands at the fence, looking back up at the tower. One of the cap shutters is gone. The other hangs by a single hinge.", { when: NOT(DONE("shutters")) }),
    AN("\"Wind got in a bit.\" A long pause. \"Cap held. Just.\"", { when: NOT(DONE("shutters")) }),
    HA("\"Ansel Pruitt, the mill. He'll have that cap fixed before he'll have the bearing.\"", { when: NF("met_ansel") }),
    MET("ansel", "Ansel Pruitt"),
    { exit: "ansel" },
    // Edda
    { show: ["hattie", "edda"] },
    N("[[edda|A tall woman in a white veiled hat]] comes over the stile from Honey Hollow with a jar in each hand."),
    ED("\"Every hive kept its hat. The bees are angry and alive.\" She puts a jar in front of you. \"Lime blossom. For the stones.\"", { when: DONE("hives") }),
    IF(DONE("hives"), AFF("edda", 2, "Saved my hives in the storm")),
    ED("\"Two of my hives lost their hats in the night. Bomblebee and Pyroblast.\" A long pause. \"They are alive. They are very angry. I shall be stung a great deal this week.\"", { when: NOT(DONE("hives")) }),
    N("She puts one jar down for Hattie and takes the other home again, without looking at you.", { when: AND(NOT(DONE("hives")), NF("met_edda")) }),
    HA("\"Edda Vossberg, Honey Hollow. She'll look at you when she's ready.\"", { when: AND(NOT(DONE("hives")), NF("met_edda")) }),
    MET("edda", "Edda Vossberg"),
    { exit: "edda" },
    // Lohn (OPEN O-172): 8 SC je Schicht, 12 SC für die Nacht, eine Karte, wenn Rowan überhaupt gearbeitet hat
    { show: ["hattie", "baylee"] },
    HA("\"And this is for your mornings and your night. Don't argue; I've had a long one.\"", { when: (s) => DONE_N(s) > 0 && V(s, "q_baylee_calf") !== 3 }),
    HA("\"And this is for your mornings. Don't argue.\"", { when: (s) => DONE_N(s) > 0 && V(s, "q_baylee_calf") === 3 }),
    HA("\"And this is for your night. Don't argue; I've had a long one.\"", { when: (s) => DONE_N(s) === 0 && V(s, "q_baylee_calf") !== 3 }),
    { run: (s) => { try { if (STORY.jobs && STORY.jobs.finish) STORY.jobs.finish(s, "q_baylee_hay"); } catch (e) {} } },
    { when: (s) => DONE_N(s) >= 1, coins: 8 }, { when: (s) => DONE_N(s) >= 2, coins: 8 }, { when: (s) => DONE_N(s) >= 3, coins: 8 },
    { when: (s) => V(s, "q_baylee_calf") !== 3, coins: 12 },
    // Karte wie am Brett (95-rewards.js lädt erst später: träge)
    { when: (s) => DONE_N(s) > 0 || V(s, "q_baylee_calf") !== 3, from: "hattie",
      cards: () => [[STORY.reward.one(["Sacred Cattle", "Gathering Storm", "Divine Gift of Rain", "Animal Training"]), 1, STORY.reward.roll("JOB")]] },
    HERD("AFTER"),
    SET("q_baylee_after", (s) => s.day),
    QUEST.stage(ID, 4),
    IF((s) => DONE_N(s) > 0 || V(s, "q_baylee_calf") !== 3, AFF("hattie", 2, "Came through the storm with us")),
    { run: (s) => { s.minutes = Math.max(s.minutes, MIN(7, 30)); } },
    { mapTo: ["fields", 27, 19] }
  ]
});

// ═══════════════ 4 · Der lange Kartentext ═══════════════
scene("q_baylee_read", {
  background: "commons_beach",
  steps: [
    { show: "baylee" },
    N("On the porch of seven, after supper, Baylee is sitting on the top step with one card held out at arm's length under the lamp. Three heads, a lot of teeth, and a great deal of small print: Gigantisaur Chimera."),
    N("The same card he gave you on the ferry. He kept its twin.", { when: F("baylee_gave_chimera") }),
    // Baylees Wörter an diesem Abend: höchstens zwölf; das Vorlesen ist Rowans
    BA("\"Long one.\""),
    N("He shifts over on the step to make room, and holds the card out between you, so that it's both of yours."),
    { choice: [
      OPT("Sit down beside him.", []),
      OPT("\"Want me to just tell you what it does?\"", [BA("\"No.\""), N("A pause. He taps the small print, once.")])
    ] },
    N("You read it out one sentence at a time, slowly, and he follows the words with his thumb."),
    N("\"A Hero can only have one Gigantisaur Creature in its Support Zones at a time.\""),
    BA("\"One at a time.\""),
    N("\"You can only summon this Creature by sending three Gigantisaur Creatures with different names from your hand to the discard pile.\""),
    N("A long pause. He counts them off on his fingers, three different ones, and you can see him picking which three, out of the deck in his head."),
    N("\"Summoning this Creature counts as an additional Action, but immediately ends your turn.\""),
    N("His lips move on the last four words, twice, like writing them down."),
    N("\"You may once per turn choose a target and deal damage equal to one hundred times the number of different Gigantisaur Creatures in your discard pile to it.\""),
    N("That one takes a while. You don't hurry it. Out on the cove a boat light goes by and is gone."),
    N("He holds up the three fingers from before, the three he'd send to the discard pile, and looks at them for a long time."),
    BA("\"Three hundred.\""),
    { choice: [
      OPT("\"At least.\"", [N("He looks at the card with real respect, as if it had done something clever on purpose.")]),
      OPT("Wait.", [N("He gets there on his own: three hundred, at least, and more every time another one goes on the pile. He nods at the card, slowly.")])
    ] },
    N("Then he reads it again from the top, by himself, out loud, with no help at all, and gets every word."),
    N("He puts it away in his shirt pocket and buttons the pocket."),
    BA("\"Good card.\""),
    LEARN("baylee_x_chimera_read"),
    AFF("baylee", 3, "Read the whole Chimera with me, slow"),
    NOTE("baylee", "Read the whole of Gigantisaur Chimera with him on the porch, one sentence at a time. He read it back to you without help."),
    QUEST.finish(ID),
    { time: 30 }
  ]
});

// ═══════════════ Wecken und Verfall ═══════════════
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, T = T_(s); if (!T) return null;
    if (s.day - (v.q_baylee_d0 || s.day) > 25) { v.q_baylee_lapsed = STG(s); s.flags.q_baylee_lapsed = true; QUEST.fail(ID).run(s); return null; }
    if (STG(s) === 1 && s.day > T) { v.q_baylee_calf = 3; QUEST.stage(ID, 3).run(s); }           // die Nacht verpasst: der Morgen danach trotzdem
    else if (STG(s) === 2 && s.day > T) { if (!v.q_baylee_calf) v.q_baylee_calf = 2; QUEST.stage(ID, 3).run(s); }   // nicht bis zur Küche geblieben
    if (STG(s) === 1 && SHIFT_OPEN(s)) { v.q_baylee_woke = s.day; return 270; }
    if (STG(s) === 3) {
      if (s.day > T + 4) { v.q_baylee_lapsed = 3; s.flags.q_baylee_lapsed = true; QUEST.fail(ID).run(s); return null; }
      if (s.day >= T + 1 && !NO_AFTER.has(s.day)) { v.q_baylee_woke = s.day; return 270; }
    }
    if (STG(s) === 4 && s.day > T + 8) { s.flags.q_baylee_read_lapsed = true; QUEST.finish(ID).run(s); }
  } catch (e) {}
  return null;
});
// sleep (45-days.js): nach der Tagesüberblendung statt der Morgenzeilen die Szene um halb fünf (wie baylee_dawn in 55d-week2-events.js)
(function () {
  const sl = STORY.scenes && STORY.scenes.sleep, st = sl && sl.steps; if (!Array.isArray(st) || sl._qbaylee) return; sl._qbaylee = true;
  const DUE = (s) => WOKE(s) && s.minutes < 330;
  const j = st.findIndex(x => x && x.fx === "daybreak");
  const k = st.findIndex(x => x && typeof x.run === "function" && /STORY\.post/.test(String(x.run)));
  if (j < 0 || k < 0 || k < j) return;
  // nach dem Würfeln der Post: wer mit Baylee los ist, hört weder den Post-Zettel unter der Tür noch den Wettersatz des Zimmers
  st.splice(k + 1, 0, { when: (s) => WOKE(s) && V(s, "q_baylee_going") === s.day, end: true });
  st.splice(k, 0, { label: "qbaylee_after" });
  st.splice(j + 1, 0,
    { when: (s) => DUE(s) && STG(s) === 1, scene: "q_baylee_dawn" },
    { when: (s) => DUE(s) && STG(s) === 3, scene: "q_baylee_steps" },
    { when: WOKE, jump: "qbaylee_after" });
})();

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
// Nach sleep (Rowan steht wieder in Bungalow 7, 05:30): mit Baylee auf den Hof. Vorn eingereiht, damit nichts anderes dazwischenkommt.
W.events.unshift({ id: "ev_q_baylee_arrive", scene: "q_baylee_arrive", once: false, from: "05:30", to: "06:00",
  when: (s) => RUN(s) && V(s, "q_baylee_going") === s.day && V(s, "q_baylee_arrived") !== s.day && s.location === "commons_room" });
W.events.push(
  // Einstieg: morgens auf der Veranda von Bungalow 7
  { id: "ev_q_baylee_start", scene: "q_baylee_start", from: "06:30", to: "08:00",
    when: (s) => START_OK(s) && AT_COMMONS(s) && s.location !== "commons_kitchen" && SKY_OK(s) && Q.ready(s, ID) },
  // Schicht: Hattie ruft, wenn Rowan auf dem Hof ist und die Stelle nicht angeklickt hat
  { id: "ev_q_baylee_shift_call", scene: "q_baylee_shift", once: false, from: "06:15", to: "07:59",
    when: (s) => SHIFT_NOW(s) && AT_FARM(s) },
  // Sturmabend: Baylee holt Rowan an den Commons ab, oder Rowan kommt selbst (KEIN Tag im Ereignis: sonst trocknet weather.js den Abend)
  { id: "ev_q_baylee_fetch", scene: "q_baylee_fetch", from: "17:00", to: "17:50",
    when: (s) => AT_STAGE(1)(s) && s.day === T_(s) && AT_COMMONS(s) },
  { id: "ev_q_baylee_storm", scene: "q_baylee_storm", once: false, from: "17:30", to: "22:00",
    when: (s) => AT_STAGE(1)(s) && s.day === T_(s) && AT_FARM(s) },
  // Sperren und Pferch (überall; Text nur auf dem Hof oder in Honey Hollow)
  { id: "ev_q_baylee_tick", scene: "q_baylee_tick", once: false, from: "18:00", to: "23:30",
    when: (s) => NIGHT(s) && (AT_FARM(s) || AT_HOLLOW(s)) && ((s.minutes >= MIN(19, 10) && !FELL("branch")(s)) || (s.minutes >= FLOOD_AT(s) && !FELL("flood")(s))
      || (s.minutes >= MIN(20, 20) && !FELL("fence")(s))) },
  // zurück auf dem Hof nach dem Pferch, ohne dabei gewesen zu sein
  { id: "ev_q_baylee_calf_late", scene: "q_baylee_calf_late", from: "20:20", to: "23:00",
    when: (s) => NIGHT(s) && FELL("fence")(s) && V(s, "q_baylee_calf") === 2 && V(s, "q_baylee_herded") !== s.day && AT_FARM(s) },
  // der lange Kartentext: abends an den Commons
  // bis halb zehn: dann geht Baylee schlafen (91-ambient.js, er steht um halb fünf auf)
  { id: "ev_q_baylee_read", scene: "q_baylee_read", once: false, from: "19:00", to: "21:30",
    when: (s) => AT_STAGE(4)(s) && s.day >= T_(s) + 1 && s.day <= T_(s) + 8 && AT_COMMONS(s) && s.location !== "commons_kitchen"
      && V(s, "q_baylee_after") !== undefined }
);

// ═══════════════ Job (Pockets › Jobs, nur während der Schicht; nie am Brett) ═══════════════
(STORY.jobsQ = STORY.jobsQ || []).push({
  id: "q_baylee_hay", color: "green", title: "HATTIE TUTTLE'S HAY", by: "hattie", pay: 0, place: "Tuttle's farm, Mulligan Fields",
  hours: "half past five in the morning", from: 999, up: () => false, noExpire: true,
  activeIf: SHIFT_NOW, doneIf: (s) => Q.done(s, ID) || AT_STAGE(4)(s),
  status: (s) => ["", "Turn the swaths in the meadow over the plank bridge.", "Build the haycocks.", "Get the hay in before the storm."][KOF(s)] || "",
  cards: ["Sacred Cattle", "Gathering Storm", "Divine Gift of Rain", "Animal Training"],
  site: [{ map: "fields", tx: 41, ty: 29, lid: "w_windmill", label: "Hattie's hay", when: SHIFT_NOW, scene: "q_baylee_shift" }]
});

// ═══════════════ Stellen der Sturmnacht ═══════════════
if (typeof window !== "undefined") (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = (typeof S !== "undefined" && S) || null; if (!s || !H || !H.SPOT || !NIGHT(s)) return [];
  const P = H.SPOT, out = [];
  const add = (k, label, sc) => { const p = P[k]; out.push({ id: p.lid + ":q_baylee_" + k, label, map: p.map, tx: p.tx, ty: p.ty, lid: p.lid, action: { id: sc, scene: sc } }); };
  if (WORK(s)) {
    if (!DONE("hay")(s) && !FELL("flood")(s)) add("hay", "The last of the hay", "q_baylee_t_hay");
    if (!DONE("shutters")(s)) add("shutters", "Ansel's shutters", "q_baylee_t_shut");
    if (!DONE("hens")(s)) add("hens", "Hattie's hens", "q_baylee_t_hens");
    if (!DONE("trough")(s) && !FELL("flood")(s)) add("trough", "The big trough", "q_baylee_t_trough");
    if (!DONE("hives")(s)) add("hives", "Edda's hives", "q_baylee_t_hives");
    // Baylee an der Scheune ist keine Stelle mehr, sondern er selbst (Figur unten)
  }
  if (FELL("branch")(s)) { add("edge", "Through the fallen branch", "q_baylee_t_climb"); add("edgeF", "Through the fallen branch", "q_baylee_t_climb"); }
  if (V(s, "q_baylee_herded") === s.day && V(s, "q_baylee_wrap") !== s.day) add("kitchen", "Hattie's kitchen", "q_baylee_wrap");
  return out;
});

// ═══════════════ Baylee und Hattie auf der Karte ═══════════════
// Bühnenplätze über STORY.talkAt mit stage: true (06-talk.js, 99-talk-route.js; die Orte w_* entstehen erst in 95-places.js): Vor
// ihnen weichen Tagesplan (91-ambient.js), Gesprächsplätze (93-talk-*.js, 94-town-0.js), Wohnsitze (95-homes.js) und Abendregel;
// sie enden mit ihrer eigenen Bedingung. Die beiden stehen dort, wo die Szenen sie zeigen: an den Schichtmorgen in der Wiese, am
// Sturmabend Baylee an der Scheune (Ansprechen = sein Rat, q_baylee_t_ask) und Hattie am Pferch, nach dem Kalb beide in Hatties
// Küche, an den Leseabenden Baylee auf der Veranda von sieben.
{
  STORY.stageAt = STORY.stageAt || [];   // Bühnenplätze (06-talk.js), nicht direkt in STORY.talkAt (verschöbe dessen laufende Nummern)
  const fig = (lid, id, tag, spot, sc, open) => STORY.stageAt.push({ id, lid, spot, tag: "q_baylee_" + tag, own: true, scene: sc,
    when: (s) => { try { return !!s && !!open(s); } catch (e) { return false; } } });
  const SHIFT_FIG = (s) => SHIFT_OPEN(s) && s.minutes >= MIN(5, 30) && s.minutes < MIN(8);
  // Sturmabend: ab dem Abholen (oder ab fünf, wenn Rowan abgewinkt hat) bis zum Kalb; danach die Küche bis zum Heimweg
  const STORM_EVE = (s) => s.day === T_(s) && (AT_STAGE(1)(s) || AT_STAGE(2)(s)) && s.minutes < MIN(22) && V(s, "q_baylee_herded") !== s.day;
  const BARN = (s) => STORM_EVE(s) && (AT_STAGE(2)(s) ? !FELL("fence")(s)
    : s.minutes >= MIN(17, 50) || ((F("q_baylee_later")(s) || F("q_baylee_refused")(s)) && s.minutes >= MIN(17)));
  const PEN = (s) => STORM_EVE(s) && s.minutes >= MIN(17, 30);
  const KITCHEN = (s) => AT_STAGE(2)(s) && V(s, "q_baylee_herded") === s.day && V(s, "q_baylee_wrap") !== s.day && s.minutes < MIN(22, 30);
  const READ_EVE = (s) => AT_STAGE(4)(s) && s.day >= T_(s) + 1 && s.day <= T_(s) + 8 && s.minutes >= MIN(19) && s.minutes < MIN(21, 30)
    && V(s, "q_baylee_after") !== undefined;
  fig("w_windmill", "baylee", "shift", ["fields", 40, 30], "q_baylee_shift", SHIFT_FIG);
  fig("w_windmill", "hattie", "shift", ["fields", 41, 32], "q_baylee_shift", SHIFT_FIG);
  fig("w_windmill", "baylee", "night", ["fields", 28, 18], "q_baylee_t_ask", BARN);
  fig("w_windmill", "hattie", "night", ["fields", 32, 22], "q_baylee_t_hattie", PEN);
  fig("w_windmill", "baylee", "kitchen", ["fields__1", 11, 11], "q_baylee_wrap", KITCHEN);
  fig("w_windmill", "hattie", "kitchen", ["fields__1", 9, 11], "q_baylee_wrap", KITCHEN);
  fig("commons_beach", "baylee", "read", ["commons", 49, 25], "q_baylee_read", READ_EVE);
}

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
OPTS.baylee = [
  { text: "\"Is the storm still coming?\"", when: (s) => AT_STAGE(1)(s) && s.day < T_(s),
    steps: [ME("\"Is the storm still coming?\""),
      BA((s) => s.day === T_(s) - 1 ? "\"Tomorrow.\" A pause. \"Evening.\"" : STORMDAY(s)),
      BA("\"Half four.\"", { when: (s) => !!T_(s) && KOF(s, s.day + 1) >= 1 && KOF(s, s.day + 1) <= 3 }),
      { talk: true, time: 1 }] },
  { text: "\"Tonight, then?\"", when: (s) => AT_STAGE(1)(s) && s.day === T_(s) && s.minutes < MIN(17),
    steps: [ME("\"Tonight, then?\""), BA("\"Six.\" He looks at the sky. \"Bring your hands.\""), { talk: true, time: 1 }] },
  { text: "\"Need a hand with anything?\"", when: (s) => AT_STAGE(4)(s),
    steps: [ME("\"Need a hand with anything?\""), BA("\"Porch.\" A pause. \"After supper.\""), { talk: true, time: 1 }] },
  { text: "\"About Hattie's…\"", when: AND(F("q_baylee_lapsed"), NF("q_baylee_lapsed_told")),
    steps: [ME("\"About Hattie's…\""),
      BA("\"Steps are fixed.\" A pause, without blame in it. \"Hattie asked after you.\""),
      AFF("baylee", -1, "Didn't come back for the steps"),
      { flag: "q_baylee_lapsed_told" }, { talk: true, time: 1 }] }
];
OPTS.hattie = [
  // rückwirkend: das Kalb im Pferch (71-q-baylee-herd.js)
  { text: "\"Who's the calf in the pen?\"", when: AND(F("met_hattie"), NF("q_baylee_lyta_asked"), (s) => !(s.know && s.know.r && s.know.r.hattie_x_lyta != null)),
    steps: [ME("\"Who's the calf in the pen?\""),
      HA("\"That's Lyta. Maya's calf. My grandson named her after his best card: Little Lyta, the Amazon Princess.\" She sniffs. \"She isn't little and she isn't a princess.\""),
      LEARN("hattie_x_lyta"), { flag: "q_baylee_lyta_asked" }, { talk: true, time: 1 }] },
  { text: "\"How's the hay?\"", when: (s) => AT_STAGE(1)(s),
    steps: [ME("\"How's the hay?\""),
      HA((s) => "\"Lying in the meadow waiting for " + (FAR(s) ? "Baylee's storm" : DAYNAME(T_(s))) + ", like the rest of us. Half past five, Vance. Bring your arms.\""),
      { talk: true, time: 1 }] },
  { text: "\"How's Lyta?\"", when: (s) => Q.done(s, ID) && s.day <= (V(s, "q_baylee_after") || 0) + 7,
    steps: [ME("\"How's Lyta?\""),
      HA("\"Fat. Spoiled. Won't go near the ditch.\" She sniffs. \"Sensible girl.\""),
      HA("\"The hens came home, both of them, looking pleased with themselves.\"", { when: (s) => s.day % 2 === 0 && !!(s.vars.hd || {}).lost }),
      { talk: true, time: 1 }] }
];
OPTS.ansel = [
  // rückwirkend: die Läden am Fenster der Kappe (71-q-baylee-herd.js)
  { text: "\"What are the shutters up on the tower for?\"", when: (s) => F("met_ansel")(s) && !(s.know && s.know.r && s.know.r.ansel_x_shutters != null),
    steps: [ME("\"What are the shutters up on the tower for?\""),
      AN("\"Window into the cap. Where the gears are.\" A long pause. \"Hooked back for the air. Wind gets under them, they bang. Wind gets in, the cap goes.\""),
      LEARN("ansel_x_shutters"), { talk: true, time: 1 }] }
];
OPTS.edda = [
  { text: "\"What do the hives do in a storm?\"", when: (s) => F("met_edda")(s) && !(s.know && s.know.r && s.know.r.edda_x_hive_stones != null),
    steps: [ME("\"What do the hives do in a storm?\""),
      ED("\"They sit. They are good at it.\" A pause. \"The hats are the trouble. Straw lifts. One stone on each, two if it is a bad one.\""),
      LEARN("edda_x_hive_stones"), { talk: true, time: 1 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt; der Sturmabend bewusst nicht, siehe Kopf) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
const NEXT_SHIFT = (s) => { if (!AT_STAGE(1)(s) || !T_(s)) return null; for (let k = 1; k <= 3; k++) { const d = T_(s) - 3 + k;
  if (SHDONE(s, k) || SHNO(s, k)) continue; if (d > s.day || (d === s.day && s.minutes < MIN(8))) return d; } return null; };
DX.push(
  { day: NEXT_SHIFT, at: "04:30", short: "Hay at Tuttle's", title: "Up at half past four with Baylee: Hattie Tuttle's hay, Mulligan Fields", place: "w_windmill",
    known: (s) => !!NEXT_SHIFT(s) },
  { day: (s) => AT_STAGE(3)(s) && V(s, "q_baylee_wrap") ? Math.max(s.day + (s.minutes >= MIN(8) ? 1 : 0), T_(s) + 1) : null, at: "04:30", short: "Barn steps",
    title: "Half past four with Baylee: the barn steps at Tuttle's", place: "w_windmill", known: (s) => AT_STAGE(3)(s) && !!V(s, "q_baylee_wrap") }
);
})(defineWorld, defineScene);
