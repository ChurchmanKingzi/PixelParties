<script>/* 93-talk-g2.js */
// GESPRÄCHSSTUFEN, Gruppe 2 (Rahmen: 06-talk.js, 99-talk-route.js): Nathan, Baylee, Ed, Tomi, Viktor, Sammy, Tobias, Dmitri, Freddie.
//   Szenen talk_<id>_<stufe> für post_placement, evening1, day2, classes, club_fair, bonfire, town, beach, week2 und tod (alle neun:
//   die Stufe tod gilt für jede Figur, sobald Rowan bei Fionas Truth or Dare war; ohne eigene Szene fiele sie auf week2 zurück).
//   Im Kreis von Truth or Dare saßen aus dieser Gruppe nur Sammy und Tobias (42-truth-or-dare.js); Baylee brachte Branden zum Tower.
//   Erneutes Ansprechen in derselben Stufe: Flag talk_<id>_<stufe>_seen, dann nur eine kurze andere Zeile (Tag 1) bzw. ab Tag 2
//   eine Zeile aus dem Pool der Figur (POOL unten: 4–8 Smalltalk-/Tipp-Zeilen, nach Zustand gefiltert und reihum gewählt).
// ZWEI MODI (Wunsch des Autors, Runde 9; gleiche Regeln wie 93-talk-g1.js):
//   · Tag 1 (post_placement, evening1): längere Gespräche mit Inhalt (Placements, Fähre, Hausverteilung, Abendessen, Mitbewohner);
//     hier darf noch Neues über die Figur herauskommen (LEARN). Herausforderungen fügt die Hülle (99-talk-route.js) an.
//   · Ab Tag 2 vor allem situativ: Lage, dezente Tipps (UP = STORY.talkUp aus 93-talk-g1.js: das Nächste aus calendar.EVENTS;
//     Aufenthaltsorte nach 91-ambient.js PLAN, immer mit „usually“) und Smalltalk. Persönliche Inhalte dürfen weiter vorkommen
//     (die vorhandenen mit LEARN im Hauptteil oder als eigene Option); für neue bevorzugt offene Fakten der Master-Liste
//     (python3 tools/knowledge_report.py --open --char <id>), statt neue zu erfinden. Was eine Zeile voraussetzt: KNOWS-/Flag-Bedingung.
// Placement-Ergebnisse (fest, passend zu 47-placement-afternoon.js und 14-14-day1-commons.js):
//   (Schweizer System über alle Wohnheime, vollständige Tabelle im Kopf von 47-placement-afternoon.js / PL_TABLE in 05-helpers.js)
//   Nathan 2–1 (Runde 3 gegen Bell verloren; gegen Rowan: 2–1 bzw. 3–0) · Baylee 2–1 (Runde 3 gegen „a girl with a book“: Helical,
//   oder Nordlicht, wenn Leona gegen Rowan spielt; gegen Rowan 2–1 bzw. 3–0) · Ed 1–2 · Tomi 0–3 (geliehenes Deck, spielt sonst nie) · Tobias 2–1 · Dmitri 1–2 (Runde 1 gegen Helical; gegen Rowan in Runde 3: 1–2
//   bzw. 2–1) · Viktor zählt nicht mit · Sammy: Runde 1 gegen Fiona verloren (sonst nicht beziffert) · Freddie (Tower) 1–2.
// Plätze (SPOTS unten, über STORY.talkAt): Tag 1 nach den Placements und abends neue Plätze (Nathan und Baylee bleiben bis 18:00 in
//   Bungalow 7, dort stehen sie schon über 00-world.js); ab Tag 2 Lücken im Tagesplan von 91-ambient.js gefüllt und Ereignisse:
//   Club Fair (Tag 3, 14:30–17:00, Quad), Bonfire Mixer (Tag 5, 19:00–22:15, Bonfire Pit), Stadtsamstag (Tag 6, 10:00–18:00 Port
//   Mulligan, 18:30–21:30 Night Market), Beach Day (Tag 7, 14:00–17:00, Driftwood Cove). Je Figur gilt die erste passende Zeile.
//   Jeder Platz weicht, solange dieselbe Figur anderswo als Figur einer Geschichtsszene steht (Stränge 41–44, 90-people.js),
//   wenn sie Rowan folgt (follow_<id>) und am Truth-or-Dare-Abend ab 21:30.
// Neue Flags: talk_<id>_<stufe>_seen; talk_ed_buddy (Rowan geht mit Ed, „daylight only“), talk_ed_expedition_yes (kommt mit zur
//   Blowhole, Tag 10), talk_tomi_haggle (Tomi handelt künftig für Rowan), talk_dmitri_astronomy (Astronomie-Club unterschrieben),
//   talk_dmitri_playtest (nachts um drei Karten testen), talk_freddie_swim_deal (Insel-Umrundung, „two days and sandwiches“);
//   Viktors erfundene Fälle: viktor_case_ashbeck (Club Fair), viktor_case_glasshollow (Bonfire), viktor_case_quillan (Night Market),
//   viktor_case_brackwater (Beach Day). Gesetzt wird außerdem tobias_said_saltgate (wie in 38-rows.js), wenn er Saltgate nennt, und
//   chat_nathan_3 (wie 31-deck-a.js), wenn Nathan am ersten Abend sein Beweis-Notizbuch zeigt.
// VERTRAUTHEIT UND WIEDERHOLUNGEN (Autor): An Tag 1 kennen sich die Figuren erst seit dem Morgen (Ausnahmen nur laut Bibel, bonds
//   mit from: 0, z. B. Inya und Georgie). Urteile über Gewohnheiten oder Charakter anderer daher nur als erster Eindruck, Vermutung
//   oder Beobachtung von heute. Was Rowan schon gehört haben kann (KNOWS, Flag, scenesDone, z. B. Fähre, Inselszenen, die Zeilen
//   gleich nach einem Placement-Spiel in 47-placement-afternoon.js: pl2_<id>, pl3_opp, AFTER-Szenen), wird nicht noch einmal
//   erzählt: dann steht eine Rückbezug-Fassung daneben (Fundstellen: data/knowledge/k36.json).
(function(world,scene){
const W = STORY.world, L = W.locations, EPOCH = STORY.epoch, DAYS = STORY.days || { todTonight: () => false };

// ── Kurzformen ──
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const NAR = (t, o) => Object.assign({ text: t }, o || {});
// OPT(text, [steps]) oder OPT(text, { when, steps, … }); eine gesprochene Option (in Anführungszeichen) wiederholt Rowan
const OPT = (t, a, o) => { const x = (a && !Array.isArray(a)) ? a : Object.assign({}, o || {}, { steps: a });
  return Object.assign({}, x, { text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(x.steps || []) }); };
const F = (k) => (s) => !!s.flags[k], NF = (k) => (s) => !s.flags[k];
const UN = (id) => (s) => !s.flags["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const D = (...d) => (s) => d.indexOf(s.day) >= 0, FROM = (d) => (s) => s.day >= d;
const T = (a, b) => (s) => s.minutes >= a && s.minutes < b;          // Minuten seit Mitternacht
const EP = (...e) => (s) => e.indexOf(EPOCH(s)) >= 0;
const WON = (k) => (s) => (s.duels || {})[k] === "won";
const R2 = (id) => (s) => s.vars["placement_r2"] === id, R3 = (id) => (s) => s.vars["placement_r3"] === id;
const WINS = (s) => PLACEMENT(s).wins;
const SUPPED = F("supper_done");
// Szenen, die Rowan schon gesehen hat (s.scenesDone); R3SEEN: Rowans Gegner der dritten Runde hat seinen Satz gleich nach dem Spiel
//   schon gesagt (pl3_opp, 47-placement-afternoon.js), dann im Gespräch danach nur ein Rückbezug
const SC = (id) => (s) => !!(s.scenesDone || {})[id];
const R3SEEN = SC("pl3_opp");
const COINS_OK = (n) => (s) => (s.coins || 0) >= n;
// Bezeichnungen, solange Rowan den Namen nicht kennt (wie DATA.alias bzw. 47-placement-afternoon.js)
const AL = Object.assign({ nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", tomi: "Boy in a yellow bandana",
  freddie: "Girl with goggles on her head", viktor: "Man with a compass", sammy: "Boy in a long black coat", tobias: "Boy with a broken nose",
  dmitri: "Boy under a blanket" }, {});
for (const k of Object.keys(AL)) if (typeof DATA !== "undefined" && DATA.alias && DATA.alias[k]) AL[k] = DATA.alias[k];
const SAYA = (id, text) => ({ say: id, text, alias: AL[id], when: UN(id) });   // Vorstellung, nur solange unbekannt
// Phasen innerhalb einer Stufe
const FAIR_ON = AND(D(3), T(870, 1020));                     // Club Fair läuft (Tag 3, 14:30–17:00)
const BONF_ON = AND(D(5), T(1140, 1335));                    // Bonfire Mixer läuft (Tag 5, 19:00–22:15)
const PLANK_ON = AND(D(5), T(1215, 1335));                   // die Planken liegen erst ab 20:15 (bf_duels, 52-bonfire.js)
const MARKET_ON = AND(D(6), T(1110, 1290));                  // Night Market (Tag 6, 18:30–21:30)
const BEACH_ON = AND(D(7), T(840, 1020));                    // Beach Day (Tag 7, 14:00–17:00)
// Volleyball am Beach Day (entschieden in talk_inya_beach, 93-talk-g1.js): gewonnen nur mit beach_vb_won; vor 15:00 ohne Ergebnis läuft es noch
const VB_WON2 = (s) => !!s.flags.beach_vb_won, VB_PENDING = (s) => s.day === 7 && s.minutes < 900 && !s.flags.beach_vb_won && !s.flags.beach_vb_lost;
const EXPED_DONE = (s) => s.day > 10 || (s.day === 10 && s.minutes >= 1005) || !!(s.scenesDone || {}).ed_exped1;   // Eds Blowhole-Expedition (Tag 10, 15:00–16:45; ed_exped1 in 55d-week2-events.js)

// Was als Nächstes ansteht (93-talk-g1.js, STORY.talkUp) und Kurzformen für Tipps und Smalltalk
const UP = (s) => (STORY.talkUp ? STORY.talkUp(s) : null);
const UPK = (...k) => (s) => { const u = UP(s); return !!u && (!k.length || k.indexOf(u.k) >= 0); };
const CAP = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ON_ = (s, d, eve) => d === s.day ? (eve ? "tonight" : "today") : d === s.day + 1 ? (eve ? "tomorrow night" : "tomorrow") : "on " + WDAY[(d - 1) % 7];
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, WEEKDAY = (s) => s.day >= 2 && DOW(s) <= 4;
const MORN = (s) => s.minutes < 660, AFTN = (s) => s.minutes >= 660 && s.minutes < 1080, EVEN = (s) => s.minutes >= 1080;
const LADDER = (s) => (s.vars || {}).ladder || 0;
// Wetter (weather.js, STORY.weather): sonnig · nass · kommt heute bis zehn Uhr abends noch Regen?
const WX = () => STORY.weather || null;
const SUNNY_ = (s) => !WX() || WX().is(s, "clear"), WET_ = (s) => !!WX() && WX().wet(s);
const RAIN_LATER = (s) => { const w = WX(); if (!w || w.wet(s)) return false;
  for (let m = s.minutes; m < 1320; m += 30) if (["rain", "storm"].indexOf(w.at(s.day, m)) >= 0) return true; return false; };
const KN = (k) => (s) => KNOWS(s, k), MT = (id) => (s) => !!(s.flags || {})["met_" + id], DK = (id) => (s) => !!(s.flags || {})["deck_known_" + id];
const PRE3 = AND(D(3), T(0, 540)), PRE7 = AND(D(7), T(0, 840)), PRE8 = AND(D(8), T(0, 465)), PRE2 = AND(D(2), T(0, 465));
// Wiederholte Besuche ab Tag 2: Pool aus Zeilen (Text, Funktion oder { when, t }), nach Zustand gefiltert und reihum gewählt
const POOL = (id, lines) => [
  { run: (s) => { s.vars = s.vars || {}; s.vars["talk_pool_" + id] = (s.vars["talk_pool_" + id] || 0) + 1; } },
  SAY(id, (s) => {
    const a = lines.filter(l => typeof l === "string" || typeof l === "function" || !l.when || l.when(s));
    if (!a.length) return "\"Mm.\"";
    const x = a[(s.day * 7 + Math.floor(s.minutes / 90) + ((s.vars || {})["talk_pool_" + id] || 0)) % a.length];
    const t = (x && typeof x === "object") ? x.t : x;
    return typeof t === "function" ? t(s) : t;
  })
];
// Kurzer Vorspann, solange ein Ereignis der Stufe noch nicht begonnen hat (setzt KEIN _seen-Flag: das Gespräch kommt danach)
const PREB = (cond, steps) => [{ when: cond, jump: "pre" }];
const PRET = (steps) => [{ end: true }, { label: "pre" }, ...steps, { talk: true, time: 2 }];
// Eine Gesprächsszene je Figur und Stufe: beim zweiten Mal nur die kurzen Zeilen aus again (ab Tag 2: POOL);
// pre (optional): Schritte für die Zeit vor dem Ereignis der Stufe, über PREB(cond) am Anfang von main angesprungen
function TALK(id, ep, main, again, pre) {
  const seen = "talk_" + id + "_" + ep + "_seen";
  scene("talk_" + id + "_" + ep, { steps: [
    { when: F(seen), jump: "again" },
    ...main,
    { flag: seen }, { talk: true, time: 4 }, { end: true },
    { label: "again" }, ...again, { talk: true, time: 1 },
    ...(pre ? PRET(pre) : [])
  ] });
}
// Einmalige Nachklänge (OPEN O-045/O-051/O-052): beim Wiedersehen ab Tag 2 vor der Pool-Zeile genau einmal je Eintrag eine Zeile zu
//   einer früheren Entscheidung (Geschenk, Arc-1-Ausgang, Expedition, Brant). Eintrag [Merker-Flag, Bedingung, Schritte]; der erste
//   passende, noch nicht gespielte Eintrag ersetzt die Pool-Zeile, danach wieder der Pool. FW(id) = FOLLOW(FWL[id], POOL(id, …)).
const FOLLOW = (items, pool) => [
  ...items.map(([k, c]) => ({ when: (s) => s.day >= 2 && !s.flags[k] && c(s), jump: "fw_" + k })),
  ...pool, { time: 1 }, { end: true },
  ...items.flatMap(([k, c, st]) => [{ label: "fw_" + k }, { flag: k }, ...st, { time: 1 }, { end: true }])
];
const FWL = {}, FWP = {};
// Nachklänge zum Freshman Cup (Tag 20, 55h-freshman-cup.js) und zu Rowans Route (42b-romance-route.js), nur bis zum Ende von Akt 1
const CUP_AFTER = (s) => s.day >= 21 && s.day <= 26, CUP_WON = AND(CUP_AFTER, F("freshman_cup_won"));
const CUP_IN = AND(CUP_AFTER, F("cup_registered"), NF("freshman_cup_won")), CUP_TOP8 = AND(CUP_IN, (s) => ((s.vars || {}).cup_seed || 0) > 0);
const CUP_OUT = AND(CUP_IN, (s) => !((s.vars || {}).cup_seed || 0));
const ROUTE_NM = (s) => { const R = STORY.romance, id = R && R.route ? R.route(s) : null; return id ? (id === "sunny" ? "Sunny" : (R.NAME || {})[id] || "") : ""; };
const ROUTE_ON = (s) => s.day >= 6 && s.day <= 26 && !!ROUTE_NM(s);
const FW = (id) => FOLLOW(FWL[id] || [], POOL(id, FWP[id]));


// ORTSFASSUNGEN TAG 2 (99-talk-route.js; Autor: „an jedem neuen Ort ein eigener Dialog“): talk_<id>_day2@<lid> spielt an jedem weiteren
//   Ort des Tages statt der Grundfassung; deren Heimatort steht je Figur in STORY.talkHome (vor ihren Ortsfassungen). Gerüst wie die
//   Grundfassung: TALK(id, "day2@<lid>", Hauptteil, Wiedersehenszeile), also eigenes _seen-Flag je Ort. Zeiten nach tools/talkplaces.js;
//   in der Tour (11–15 Uhr) stehen die Commons nur in den Pausen: Quad am Brunnen (bis 12:05, Treffpunkt Arena), Mess nach dem Mittag
//   (Treffpunkt Design Lab 13:40), im Schatten vor dem Gym nach Krankenstation und Plank bei Coach Delgado (Treffpunkt Gewächshaus 14:40).
// HERE(id, text, o): Einleitung; {n} = Name, solange Rowan die Figur nicht kennt die Beschreibung (wie AL, mit Artikel).
const NM2 = { nathan: "Nathan", baylee: "Baylee", ed: "Ed", tomi: "Tomi", viktor: "Viktor", sammy: "Sammy", tobias: "Tobias", dmitri: "Dmitri", freddie: "Freddie" };
const AL2 = { nathan: "a spiky-haired boy", baylee: "a very tall boy in a straw hat", ed: "a boy in a battered hat", tomi: "a boy in a yellow bandana",
  viktor: "a man with a compass", sammy: "a boy in a long black coat", tobias: "a boy with a broken nose", dmitri: "a boy under a blanket", freddie: "a girl with goggles on her head" };
const HERE = (id, t, o) => NAR((s) => CAP(t.split("{n}").join(MT(id)(s) ? NM2[id] : AL2[id])), o);

// ══════════ Nathan (Bungalow 7) ══════════
// Bilanz: 2–1 (Runde 3 gegen Bell), gegen Rowan in Runde 3: 2–1 bzw. 3–0. Rang laut Kalender „about 120“.
// Das Notizbuch-Gespräch am Abend setzt chat_nathan_3 (wie die Fähren-Fragerunde, 31-deck-a.js), damit sie es nicht noch einmal fragt.
const N_DERBY = R3("nathan"), N_LOST_ROWAN = AND(R3("nathan"), WON("placement_r3")), N_BEAT_ROWAN = AND(R3("nathan"), NOT(WON("placement_r3")));
const N_RANK = (s) => N_BEAT_ROWAN(s) ? 110 : ((STORY.orBoard && STORY.orBoard.rank(s, "nathan")) || (s.vars["ladder"] === 120 ? 121 : 120));   // Tafel von Tag 2 (50-orientation.js)
const CASE_BACK = (s) => !!(STORY.casebook && STORY.casebook.isReturned && STORY.casebook.isReturned(s));   // Quest „The Evidence“: Brant hat alles zurückgegeben
const P_NATHAN = [
  // Commodore (Quest „Under the Bunk“, 71-q-inya.js): Nathan hat donnerstags
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "inya")), t: `"Thursday's MY Commodore day! I'm teaching him a trick. So far the trick is sitting. He's AMAZING at sitting, Rowan!"` },
  { when: UPK(), t: (s) => `"ROWAN! ${CAP(UP(s).t)}! I'm telling EVERYONE! I've told four people already and one of them was a gull!"` },
  { when: (s) => MORN(s) && KNOWS(s, "baylee_1"), t: `"Baylee's been up since four-thirty. He fixed something. He won't say what." Suspicious. "I think it was me."` },
  { when: LADDER, t: (s) => `"You're at ${LADDER(s)}! Ranked counts! Every game! I played four yesterday and lost three, but the fourth was AMAZING!"` },
  { when: NF("lilia_recruited"), t: `"Still no sighting of Lilia Mann. Her chair's still empty. The plot THICKENS, Rowan. It's practically soup."` },
  // nach der Anwerbung (55e-captains-choice.js, lilia_recruit): er hat sie gesehen, und sie kannte seinen Namen
  { when: F("lilia_recruited"), t: `"Lilia Mann is REAL. She knew my NAME." He shows you the notebook. "Page twelve. I've crossed out the question mark. In PEN."` },
  { when: (s) => s.minutes >= 1050 && s.minutes < 1170, t: `"Supper! Mama's doing the thing with the beans! You know the thing! Nobody knows the thing! It's a SECRET thing!"` },
  { when: (s) => s.minutes >= 600 && s.minutes < 840, t: `"I'm going up to the Terraces after this! Come and watch me lose! No — WIN! Come and watch me win! Same thing, different face!"` },
  { when: AND(AFTN, SUNNY_), t: `"It's SO HOT. Baylee says it's 'fine'. Baylee says everything's fine. He'd say a volcano was fine. He'd fix the volcano."` },
  { when: (s) => s.minutes >= 1260, t: `"Bed! Not yet! In a minute! Tell me one thing first! Anything! I'll tell the spoon!"` },
  // Arc 1 „Keep Off“: Gerücht r04 (ab Tag 2, halb wahr) und das Echo der Geisterwache (S26, Tag 22) für alle, die nicht dabei waren
  { when: (s) => s.day >= 3 && s.day <= 21, t: `"Tomi says a whole class VANISHED up at Umbra House." Hushed, which for Nathan is a normal voice. "He charged me for the second half. I didn't buy it. I'm SCARED of the second half."` },
  { when: (s) => s.day === 23 && !s.flags["umb_ghost_seen"] && !s.flags["umb_ghost_was_us"], t: `"You MISSED it! Ghost watch, last night, on the Quad! A light in Umbra House, window to window! Tavita came with a flask and said ghosts don't need matches." A pause. "I brought a pan. I didn't need the pan. TOTAL success."` },
  // Verschwundene Karten in den Commons, bevor Nathans Fall beginnt (Quest „The Evidence“, 71-q-nathan.js)
  { when: (s) => s.day >= 11 && s.day <= 25 && !(STORY.quest && STORY.quest.started(s, "nathan")), t: `"Ed's got a green neck. Trixie's lost a Moth. Tomi's binder's got a HOLE in it." He counts on his fingers. "That's three things. Three things is a PATTERN, Rowan."` },
  // Brant (55d-week2-events.js, w2_brant)
  { when: AND(F("nathan_brant_backed"), NOT(CASE_BACK)), t: `"Brant looked at me in the Mess today. I looked BACK." A pause. "Then I looked at my soup. But first I looked BACK."` },
  { when: CASE_BACK, t: `"I nodded at Brant in the Mess. He ALMOST nodded." He holds a finger and thumb a very small distance apart. "That much nod. I wrote it down, but on a normal page. Not an evidence page."` }
];
FWP.nathan = P_NATHAN;
FWL.nathan = [
  ["fw_nathan_boost", F("nathan_gave_booster"), [SAY("nathan", `"Did you open Mom's booster yet? Don't tell me! No, tell me! Mom's going to ask. She asks in CAPITALS."`)]],
  ["fw_nathan_boostno", F("nathan_gift_refused"), [SAY("nathan", `"Mom's booster's still in my duffel. I've decided it's a LUCKY booster now." Very serious. "You can't open a lucky booster, Rowan. That's how luck WORKS."`)]],
  ["fw_nathan_brant", AND(F("nathan_brant_backed"), NOT(CASE_BACK)), [SAY("nathan", `"I'm still handling it. Brant, I mean. I've got a whole page on him in the notebook now." He shows you. "It's mostly arrows. The arrows are MAD."`)]],
  ["fw_nathan_brant2", AND(OR(F("nathan_brant_alone"), F("nathan_brant_warned"), F("nathan_brant_shrugged")), NOT(CASE_BACK)), [SAY("nathan", `"Two Rares, gone, to Brant." Cheerful, nearly. "Mikoto got his card back, though. That's the bit I'm keeping."`)]],
  ["fw_nathan_route", ROUTE_ON, [SAY("nathan", (s) => `"You and ${ROUTE_NM(s)}. ROWAN. You and ${ROUTE_NM(s)}!" He lowers his voice, which brings it down to normal. "I'm being very calm about it. I gave it a page in the notebook. It's the only page with a heart on it."`)]],
  ["fw_nathan_cupwon", CUP_WON, [SAY("nathan", `"You WON it! The CUP! I've told it so many times that I'm in it now. In my version I carry your bag. In the GOOD version I carry you."`)]],
  ["fw_nathan_cup8", CUP_TOP8, [SAY("nathan", `"Top EIGHT, Rowan! 'My roommate was in the top eight!' I've said it to Nurse Moreau, and to a gull, and then to the gull again, because it wasn't LISTENING."`)]],
  ["fw_nathan_cupout", CUP_OUT, [SAY("nathan", `"We're Wooden Spoon people now, you and me. It's a better club." Very sure about it. "No entry fee, and everybody in it lost to somebody GOOD."`)]]
];

TALK("nathan", "post_placement", [
  NAR(`Nathan has taken the base apart and rebuilt it as a scoreboard: rows of socks across the floor of bungalow 7, one sock per name, in an order nobody else could follow.`),
  SAY("nathan", `"YOU BEAT ME! In the derby! I'm two and one and the one is YOU, so it doesn't count, it's a family loss!"`, { when: AND(N_LOST_ROWAN, NOT(R3SEEN)) }),
  SAY("nathan", `"Still a family loss! I've decided. I've told Baylee. He said 'yup', so it's official."`, { when: AND(N_LOST_ROWAN, R3SEEN) }),
  Object.assign(LEARN("nathan_x_placement"), { when: N_LOST_ROWAN }),
  SAY("nathan", `"THREE AND OH! Me! I beat my own ROOMMATE! I've already written to my mom! I haven't, I can't find a stamp, but in my HEAD!"`, { when: AND(N_BEAT_ROWAN, NOT(R3SEEN)) }),
  SAY("nathan", `"Still three and oh! I checked! It didn't wear off! I've written to my mom in my HEAD! Twice!"`, { when: AND(N_BEAT_ROWAN, R3SEEN) }),
  Object.assign(LEARN("nathan_x_placement"), { when: N_BEAT_ROWAN }),
  SAY("nathan", `"Two and one! Bell got me in the last one. She played like she was mad at the cards personally. I've never been so scared of a bunny clip."`, { when: AND(NOT(N_DERBY), NOT(SC("pl3_nathan"))) }),
  SAY("nathan", `"Still two and one! I've been saying it all afternoon. I've never been so scared of a bunny clip as I was of Bell's."`, { when: AND(NOT(N_DERBY), SC("pl3_nathan")) }),
  Object.assign(LEARN("nathan_x_placement"), { when: NOT(N_DERBY) }),
  SAY("nathan", (s) => [
    `"And you went oh and three, but you got a RARE out of it! I got a pack. A pack's just paper till you open it. A rare's a rare!"`,
    `"And you got one! One's not none! My brother went none at his first tournament and he still tells people he 'competed'."`,
    `"And you're two and one too! We're the same! We're TWINS! Except you're good at it on purpose."`,
    `"And YOU went three and oh! My roommate! I'm going to be unbearable about it. More than usual. Baylee's already said 'yup' about it twice."`][WINS(s)]),
    TELL("nathan", "rowan_x_placement_record"),
  SAY("nathan", `"And this is BUNGALOW SEVEN. You, me, Baylee. The best bungalow. It's got a step that wobbles and a window that doesn't shut. CHARACTER, Rowan."`),
  LEARN("nathan_x_dorm"),
  { choice: [
    OPT(`"Which sock is me?"`, [
      SAY("nathan", `"That one. The clean one. Baylee said that was 'about right'. I don't know what he meant. I think it was nice?"`),
      SAY("nathan", `"And that one's Gideon. I put him under the bed." A beat. "No offense to Gideon."`),
      LEARN("nathan_habit"),
      { choice: [
        OPT(`"He'd take offense."`, [
          SAY("nathan", `"GOOD. Then he'll come and tell me, and I'll tell him to his FACE." He beams. "That's the only way I know how to do it, honestly. Everybody always knows where they are with me."`),
          LEARN("nathan_like_3") ]),
        OPT(`"Put him back on the floor. Fair's fair."`, [
          SAY("nathan", `"…Fine." He fishes the sock out with great dignity. "You're right. You're annoying, but you're right. ARGUE with me more, it's great."`),
          LEARN("nathan_like_1"),
          AFF("nathan", 1, "Argued with me") ])
      ] } ]),
    OPT(`"Well played today, Nathan."`, [
      SAY("nathan", `"…Yeah?" For a second he is very quiet. Then, all at once: "Say it again at supper. Loudly. So the whole row hears."`),
      AFF("nathan", 1, "Said well played"),
      SAY("nathan", `"Four brothers, at home. In Brinehaven, right on the harbor. You had to shout to get the salt. Nobody ever said 'well played'. They said 'pass the salt' and 'you're in my chair'."`, { when: NOT(KN("nathan_3")) }),
      SAY("nathan", `"At home nobody says it. You've heard about the dinner table. Nobody ever said 'well played'. They said 'pass the salt' and 'you're in my chair'."`, { when: KN("nathan_3") }),
      LEARN("nathan_3"),
      NOTE("nathan", "One of four brothers from Brinehaven, a harbor town; learned to shout to be heard at dinner.") ]),
    OPT(`"A sock scoreboard? Bit childish, isn't it?"`, [
      SAY("nathan", `"…It's not childish. It's a SYSTEM."`),
      NAR(`For a second the volume goes right out of him, and he straightens one of the socks with great care.`),
      SAY("nathan", `"My brothers used to say that. 'Childish.' Then they'd kick the socks."`),
      AFF("nathan", -1, "Called my scoreboard childish") ]),
    OPT(`"Supper's at six, right?"`, [
      SAY("nathan", `"Six! I've been ready since FOUR. Mama says there's plantain and I don't know what that is and I'm going to eat all of it."`), LEARN("nathan_like_2"),
      SAY("nathan", `"And there's going to be EIGHTEEN of us at one table. Eighteen! At home there were six of us and we needed a referee."`) ])
  ] },
  SAY("nathan", `"Don't be late! If you're late I'm saving you a seat with my ELBOW, and my elbow is very loud."`)
], [
  SAY("nathan", `"Don't step on the ladder! That's Rana! …That's a sock. But it's Rana!"`)
]);

TALK("nathan", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("nathan", `"Rowan! Smell that? That's MAMA. That's supper. Come on, come on, before Ed eats the table!"`),
  { jump: "end" },
  { label: "after" },
  NAR(`Nathan is sitting on the top step of bungalow 7 with his knees under his chin, which for Nathan counts as being still.`),
  SAY("nathan", (s) => s.flags["row_knows_handle"]
    ? `"Best_Tarleinn. BEST_TARLEINN. I've been sleeping next to a FAMOUS for half a day and nobody told me. Well. You told me. At supper. In front of everyone."`
    : s.flags["told_row_laundromat"]
      ? `"'I fold sheets.' That was the best one! Mama nearly cried! I said I SNORE, Rowan. That's what I had. That was my one true thing."`
      : `"'Happy to be here.' That's a good one. I said I snore. That was my one TRUE thing, and Hedda wrote it down."`),
      Object.assign(TELL("nathan", "rowan_x_online_handle"), { when: (s) => !!s.flags["row_knows_handle"] }),
      Object.assign(TELL("nathan", "rowan_x_aunt_dee"), { when: (s) => !!s.flags["told_row_laundromat"] }),
      Object.assign(LEARN("nathan_2"), { when: (s) => !s.flags["row_knows_handle"] }),
  SAY("nathan", `"And you sat with US!" He nudges your knee with his. "Unit. I said unit. Baylee passed the rice. I THINK that's Baylee for 'I love you'. I'm still learning Baylee. It's a hard language."`, { when: F("supper_with_roommates") }),
  SAY("nathan", `"Tell the spoon. Who tells a SPOON? …I'm going to tell the spoon. I'm going to tell it everything."`),
  NAR(`There is a battered notebook on his knees, held shut with a rubber band and a great deal of hope.`),
  { choice: [
    OPT(`"What would you tell it?"`, [
      SAY("nathan", `"That my roommate's all right." He says it to the sea, at about half his usual volume. "Don't tell the spoon I told you first."`),
      AFF("nathan", 1, "Asked what he'd tell the spoon"),
        { choice: [
          OPT(`"I won't. Promise."`, [
            SAY("nathan", `"PINKY promise." He holds one out, very seriously, and shakes on it like it's a contract.`) ]),
          OPT(`Lean in and whisper: "Your secret's safe with me."`, [
            SAY("nathan", `"Why are we WHISPERING?" He tries to whisper back and doesn't manage. "I don't like whispering. It makes me think something's wrong."`),
            LEARN("nathan_dislike_2"),
            AFF("nathan", -1, "Whispered at me") ])
        ] } ]),
    OPT(`"Oh, yes. Tell the spoon. Very normal."`, [
      SAY("nathan", `"Is that — was that sarcasm?" He peers at you, honestly lost. "I can't tell with you. Your face doesn't move."`),
      SAY("nathan", `"Say it straight, Rowan. I always say it straight. It's the only way I know how."`),
      LEARN("nathan_dislike_2"),
      AFF("nathan", -1, "Used sarcasm on me") ]),
    OPT(`"Viktor really did smell of mountain."`, [
      SAY("nathan", `"He SMELLED OF MOUNTAIN! Mama said it and she was RIGHT! Wet dog and pencils. That's a mountain. I know that now. Forever."`) ]),
    OPT(`"What's in the notebook?"`, { when: AND(NOT(KN("nathan_6")), NF("chat_nathan_3")), steps: [
      { flag: "chat_nathan_3" },
      SAY("nathan", `"EVIDENCE." He opens it to a page with a drawing of a hat. "Page one: the ferry captain's hat. Nobody's hat is that clean, Rowan. Nobody's."`),
      SAY("nathan", `"Aliens. Bigfoot. And a secret fourth major they don't put in the leaflet. I'm going to find all three by Christmas."`),
      LEARN("nathan_6"),
      NOTE("nathan", "Keeps a notebook of evidence: aliens, bigfoot, and a secret fourth major."),
      { choice: [
        OPT(`"I'll help you look."`, [
          SAY("nathan", `"YOU WILL?" Much too loud; a light goes on in bungalow six. "Partners. Evidence partners. Don't tell anyone. Tell EVERYONE."`),
          AFF("nathan", 2, "Joined the evidence") ]),
        OPT(`"A fourth major?"`, [
          SAY("nathan", `"Think about it. Three jackets. THREE. Who decided three? Nobody. That's who." He taps his nose. "Exactly."`) ])
      ] } ] })
  ] },
  SAY("nathan", `"Board goes up at quarter to eight. I'm setting an alarm. I'm setting TWO. Baylee says he doesn't need one. Baylee IS one."`),
  { label: "end" }
], [
  SAY("nathan", `"Bed soon! I'm not tired! I'm VERY tired!"`)
]);

TALK("nathan", "day2", [
  ...PREB(PRE2),
  SAY("nathan", (s) => `"I'm on the BOARD! Number ${N_RANK(s)}! There are people BELOW me, Rowan! Real people, with real jackets!"`),
  SAY("nathan", (s) => { const v = s.vars["ladder"] || 0, n = N_RANK(s);
    if (!v) return `"Go and look at yours! No, don't, I'll look for you. I'll tell you with my face."`;
    return v < n ? `"And you're above me, at ${v}, which is GREAT, because now I know exactly who to beat."`
      : `"And you're down at ${v}, which makes me technically your senior. I won't make it weird. I'll make it a bit weird."`; }),
  SAY("nathan", `"And Lilia Mann's at number one with a GAP under her. Like nobody's allowed to stand next to her. Has anybody actually SEEN her?"`, { when: (s) => s.minutes < 600 }),
  Object.assign(TELL("nathan", "rowan_x_placement_record"), { when: (s) => !!s.vars["ladder"] }),
  SAY("nathan", `"And there's a CHAIR in the Lecture Hall with her name on it. Lilia Mann's chair. 'The captain apologizes. She is training.' A CHAIR, Rowan."`, { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"She's real, Nathan."`, [
      SAY("nathan", `"That's what they WANT you to think." He writes it down anyway. "Evidence, page twelve. 'Rowan says real.' I'll allow it."`, { when: KN("nathan_6") }),
      SAY("nathan", `"Is she, though? IS she?" He narrows his eyes at the Quad, then writes it down in a battered notebook. "Evidence, page twelve. 'Rowan says real.' I'll allow it. I'm keeping an open mind. You could drive a cart through it."`, { when: NOT(KN("nathan_6")) }),
      LEARN("nathan_6"),
      NOTE("nathan", "Has started a page in his evidence notebook on whether Lilia Mann, the ladder's number one, actually exists.") ]),
    OPT(`"Maybe she's just very good at being somewhere else."`, [
      SAY("nathan", `"…That's a superpower. That's a REAL superpower. Write that down. No. I'll write it down."`) ]),
    OPT(`"Nobody's hiding anything, Nathan. Don't be stupid."`, [
      NAR(`The volume goes out of him all at once, like air out of a tire.`),
      SAY("nathan", `"…Not stupid." Quite quietly, for Nathan. "I'm loud. That's different. People mix them up."`),
      LEARN("nathan_dislike_1"),
      AFF("nathan", -2, "Called me stupid") ]),
    OPT(`"What's on today?"`, [
      SAY("nathan", (s) => UP(s) ? `"${CAP(UP(s).t)}! Then ranked! Then supper! Then MORE ranked!"` : `"Ranked! Supper! More ranked! It's the best timetable I've ever had!"`) ])
  ] }
], FW("nathan"), [
  SAY("nathan", `"Quarter to eight! The BOARD! Get up! You're up. Good. Get MORE up!"`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben spielt am Board auf dem Quad (morgens und in der ersten Tour-Pause)
STORY.talkHome.nathan_day2 = ["quad"];
TALK("nathan", "day2@commons_room", [
  HERE("nathan", `{n} is in your room, sitting cross-legged on his bed with one shoe on, staring at the window that doesn't shut as if it had said something.`, { when: MORN }),
  HERE("nathan", `{n} has come back to your room for something, forgotten what, and is standing in the middle of it, turning slowly, waiting for it to come back to him.`, { when: AFTN }),
  HERE("nathan", `{n} is in your room, flat on his back on his bed with his feet up the wall, telling the ceiling about the day.`, { when: EVEN }),
  SAY("nathan", `"ROWAN! You LIVE here! I keep forgetting, and then I remember, and it's great EVERY time!"`),
  SAY("nathan", `"Look at Baylee's bed. Corners like a LETTER. I made mine too. Mine's more of a… nest."`),
  SAY("nathan", `"And the window still doesn't shut. So I put a sock in it. It's holding. It's a GOOD sock."`),
  { choice: [
    OPT(`"Where's your other shoe?"`, { when: MORN, steps: [
      SAY("nathan", `He looks down at his feet. He looks up at you. "…THAT'S what I came back for! Rowan, you're a GENIUS. It's under Baylee's bed. Everything ends up under Baylee's bed."`) ] }),
    OPT(`"What did you come back for?"`, { when: AFTN, steps: [
      SAY("nathan", `"I don't KNOW. It was important. It's gone." He pats his pockets. "If it comes back I'll shout. You'll hear."`) ] }),
    OPT(`"What are you telling the ceiling?"`, { when: EVEN, steps: [
      SAY("nathan", `"EVERYTHING. The board, the free lunch, the plank, Coach Delgado's whistle." He waves a foot at it. "It's a great listener. It's never ONCE interrupted."`) ] }),
    OPT(`"I'll mention the window to the proctor. They'll send somebody to fix it."`, [
      SAY("nathan", `"FIX it?" He sits up. "Then it's just a WINDOW, Rowan. Every room's got a window. Ours has got a window that doesn't shut."`),
      NAR(`He looks at the sock, a little protectively.`),
      AFF("nathan", -1, "Wanted the window fixed") ]),
    OPT(`"It's a good room."`, [
      SAY("nathan", `"It's the BEST room." He bounces once on the nest to prove it. "Window with a sock, a roommate who's FAMOUS on a phone and a roommate who's a mountain. I'd pick it again. I'd pick it a HUNDRED times."`, { when: F("row_knows_handle") }),
      SAY("nathan", `"It's the BEST room." He bounces once on the nest to prove it. "Window with a sock, and the two of you. I'd pick it again. I'd pick it a HUNDRED times."`, { when: NF("row_knows_handle") }),
      SAY("nathan", `"And the step has FIXED ITSELF, so now we've got a mystery as well."`, { when: F("talk_nathan_day2@commons_beach_seen") }),
      AFF("nathan", 1, "Liked our room"),
      NOTE("nathan", "Thinks bungalow 7 is the best room on the row, and says so; has stuffed a sock into the window that won't shut.") ])
  ] }
], [
  SAY("nathan", `"The sock's still holding! I checked! Twice!"`)
]);
TALK("nathan", "day2@cafeteria", [
  HERE("nathan", `In the Mess the lunch trays have been pushed to one end of the gray table, and {n} is building a tower out of empty pudding cups while everybody waits for twenty to two.`),
  SAY("nathan", `"FREE LUNCH, Rowan! The council paid! I had two puddings! I'd have had three, but Tavita LOOKED at me."`),
  SAY("nathan", `"And Tavita ate FOUR rolls. I counted. He saw me counting. So he gave me one. He's a door with BREAD."`),
  { choice: [
    OPT(`Take his tower down for him before Tavita sees it.`, [
      SAY("nathan", `"…Oh. Right. Yes." He helps, slowly, one cup at a time, as if putting something to bed. "It was going to be the Great Arena. It had a ROOF."`),
      AFF("nathan", -1, "Took my tower down") ]),
    OPT(`"What's a Design Lab?"`, [
      SAY("nathan", `"I don't KNOW! That's the best bit! A lab, Rowan, where they DESIGN. Design WHAT? Nobody's said! I've got a theory." He doesn't have a theory. "I'll have one by twenty to two."`) ]),
    OPT(`Balance one more cup on the top.`, [
      NAR(`The tower sways. It holds. Nathan stops breathing for a second and a half, which is a personal record.`),
      SAY("nathan", `"ARCHITECTURE." Much too loud; the Rare Hall table looks round. "We're a team. We're a building team. Leave it there. Leave it there FOREVER."`),
      AFF("nathan", 1, "Built the pudding tower with me") ])
  ] }
], [
  SAY("nathan", `"Twenty to two, the Design Lab! I'm telling everybody! I've told the tower!"`)
]);
TALK("nathan", "day2@gym", [
  HERE("nathan", `In the shade of the gym wall, {n} is lying flat on the warm concrete with his arms out like a starfish, still getting over twenty seconds of plank.`),
  SAY("nathan", `"Twenty SECONDS, she said. It was a HUNDRED. I counted in my head and my head was SCREAMING."`),
  SAY("nathan", `"But she's the Battle Team coach, Rowan! Three o'clock, the arena, and the stands are OPEN! Real players! Doing DRILLS! We can just go in and WATCH!"`),
  { choice: [
    OPT(`"You talked all the way through the plank."`, [
      SAY("nathan", `"It HELPS. If you stop talking you notice your arms." A pause, from the concrete. "I noticed my arms at the end. I didn't like them."`) ]),
    OPT(`"I'll come and watch with you."`, [
      SAY("nathan", `"YES! Front row! No, second row. Front row's for people who know what they're looking at." He sits up, red and delighted. "We'll know by the END, though."`),
      AFF("nathan", 1, "Said he'd watch the Battle Team with me"),
      NOTE("nathan", "Means to watch the Battle Team's first practice from the arena stands, and wanted company for it.") ]),
    OPT(`"You're very red. Maybe go and sit in with Nurse Moreau for a bit?"`, [
      SAY("nathan", `"I'm FINE! I'm just RED! I go red after things! I went red at my own BIRTHDAY!" He sits up very fast to prove it, and sees stars, and pretends he didn't.`),
      AFF("nathan", -1, "Fussed over me") ])
  ] }
], [
  SAY("nathan", `"Three o'clock! Battle Team! My arms are BACK, by the way. I'm using them to point."`)
]);
TALK("nathan", "day2@commons_beach", [
  HERE("nathan", `On bungalow row, {n} is sitting on the bottom step of number 7, bouncing on it now and then, suspiciously.`, { when: (s) => s.minutes < 1110 }),
  HERE("nathan", `The lamps are coming on along bungalow row. {n} is on the bottom step of number 7, bouncing on it now and then, suspiciously.`, { when: (s) => s.minutes >= 1110 }),
  SAY("nathan", `"Rowan. The step's stopped wobbling." He bounces. Nothing. "It wobbled YESTERDAY. I've got it on record. I fell off it."`),
  SAY("nathan", `"Something's HAPPENED to it, Rowan. Overnight. While we were ASLEEP."`),
  { choice: [
    OPT(`"Probably just the wood settling. Old steps do that."`, [
      SAY("nathan", `"…Oh." He stops bouncing. "Settling." He says it as if it were the saddest word he knows. "Yeah. Probably."`),
      AFF("nathan", -1, "Explained the step away") ]),
    OPT(`"Maybe it just likes you."`, [
      SAY("nathan", `"…Steps can't LIKE people." A pause. He looks down at it. "Can they?" He pats it, twice, just in case. "Good step. GOOD step."`),
      AFF("nathan", 1, "Played along about the step") ]),
    OPT(`"Does it matter? It's a better step now."`, [
      SAY("nathan", `"It's a DIFFERENT step. That's how they get you, Rowan. One day it's your step. Next day it's a better step, and you never find out whose."`) ])
  ] }
], [
  SAY("nathan", `"Still not wobbling!" Bounce. "I'm keeping an EYE on it."`)
]);
TALK("nathan", "day2@commons_kitchen", [
  HERE("nathan", `At Mama's long table, {n} has a plate of rice and beans and is eating it like somebody might take it away, talking between forkfuls without losing a single grain.`),
  SAY("nathan", `"Rowan! Sit! There's room! There's ALWAYS room, Mama says, and then she MAKES room!"`),
  SAY("nathan", `"It's the bean thing! The SECRET thing! I asked her what's in it. She said 'love and cumin'. I don't know what cumin is. I think THAT'S the secret."`),
  { choice: [
    OPT(`"Cumin's just a spice."`, [
      SAY("nathan", `"…That's EXACTLY what a spy would say." He narrows his eyes at you over the beans. Then he eats them anyway, because they are very good beans.`) ]),
    OPT(`Call down the table: "Mama, best supper of the week!"`, [
      SAY("nathan", `"IT'S TUESDAY!" he shouts, thrilled, and then, louder, toward the range: "ROWAN SAYS BEST OF THE WEEK!"`),
      NAR(`From the range, without turning round, a wooden spoon goes up in salute.`),
      AFF("nathan", 1, "Cheered Mama's supper with me") ]),
    OPT(`"Slow down a bit. You'll give yourself hiccups."`, [
      SAY("nathan", `"Slow?" He tries it. It costs him visibly. "Slow is how you lose your potatoes, Rowan. Everybody knows that."`),
      NAR(`He eats the next three forkfuls at an ordinary speed, looking miserable, and then forgets and goes back to normal.`),
      AFF("nathan", -1, "Told me to slow down") ])
  ] }
], [
  SAY("nathan", `"Thirds! Mama does THIRDS! Nobody told me about thirds!"`)
]);
TALK("nathan", "day2@bonfire_pit", [
  HERE("nathan", `Down at the bonfire pit the ash is cold and gray. {n} sits on one of the logs with a stick, drawing in the sand what looks like a ladder with far too many rungs.`),
  SAY("nathan", `"It's the LADDER." He stabs one rung with the stick. "That's me. Right there. Climbing."`),
  SAY("nathan", `"Somebody said they light this on Fridays. A real fire, Rowan, with music and people round it, and the sea right THERE." He points at it with the stick, in case you hadn't noticed the sea.`),
  { choice: [
    OPT(`Take the stick and draw yourself a rung right at the very top, as a joke.`, [
      SAY("nathan", `"…Ha." It comes a beat late. "Yeah. You'd be up there."`),
      NAR(`Without quite meaning to, he rubs his own rung out with his heel, and draws it again, a bit higher, and then not.`),
      AFF("nathan", -1, "Drew himself at the top") ]),
    OPT(`"How many rungs did you draw?"`, [
      SAY("nathan", `"Forty. I ran out of BEACH." He looks at it with some regret. "The other hundred and four are implied."`) ]),
    OPT(`Take the stick and draw your rung right next to his.`, [
      SAY("nathan", `"SIDE BY SIDE." He stares at it. "That's not how ladders WORK, Rowan." A pause. "I don't CARE. Leave it. The tide can have it. The tide can have it TOMORROW."`),
      AFF("nathan", 1, "Drew my rung next to his"),
      NOTE("nathan", "Drew the ladder in the sand at the bonfire pit on the first evening, with his rung and Rowan's side by side.") ])
  ] }
], [
  SAY("nathan", `"Friday, Rowan. FIRE. I'm counting. Three more sleeps."`)
]);

TALK("nathan", "classes", [
  ...PREB(PRE3),
  SAY("nathan", `"Lore and History! Professor Ashdown said 'the island keeps its own counsel.' I wrote it down. I don't know what it means. I wrote it down twice."`, { when: D(3) }),
  SAY("nathan", `"Last class of the week! I've survived a WEEK, Rowan. Nearly. Practically. Friday counts as the weekend if you squint."`, { when: NOT(D(3)) }),
  SAY("nathan", `"And Coach Delgado made us line up by HEIGHT. Baylee was the end of the line. Baylee's the end of every line. He's the end of the HORIZON."`),
  { choice: [
    OPT(`"Want to go over the notes together?"`, [
      SAY("nathan", `"…Yeah?" Quick, and then louder, as if he had been caught at something: "I mean, YOUR notes. Mine are mostly a crab. It's a good crab."`),
      LEARN("nathan_x_crab_notes"),
      AFF("nathan", 2, "Offered to study together"),
      NOTE("nathan", "His class notes are mostly drawings. Lit up when you offered to go over the notes together.") ]),
    OPT(`"What did Ashdown mean, do you think?"`, { when: D(3), steps: [
      SAY("nathan", `"No idea! That's why I wrote it down twice." A pause, and his eyes go wide. "No. Wait. ALIENS. Obviously. Or bigfoot. She was looking right at the jungle when she said it."`),
      LEARN("nathan_6") ] }),
    OPT(`"A crab? Did you write anything down at all?"`, [
      SAY("nathan", `"I drew it so I'd REMEMBER." Too loud, and then not. "Don't laugh at the crab, okay? It's a good crab."`),
      AFF("nathan", -1, "Laughed at my notes") ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("nathan", `"HALF PAST TWO. I'm signing EVERYTHING. I'm going to be in so many clubs. I'm going to be a club."`) ] }),
    OPT(`"Bonfire tonight!"`, { when: D(5), steps: [
      SAY("nathan", `"FIRE! Firelight duels at quarter past eight! I'm going to win the plank! Or lose it loudly! Either way, the PLANK!"`) ] })
  ] }
], FW("nathan"), [
  SAY("nathan", `"First REAL class! Twenty to nine! I've packed my bag! I packed it last night! I've checked it nine times! There's a sock in it, I don't know why!"`)
]);

TALK("nathan", "club_fair", [
  SAY("nathan", `"There's no TABLE for the Battle Team! I walked round the whole Quad TWICE! I asked the guy with the eyebrow scar and he said she's 'at work'! How do you join a thing with no table? You can't even sign it wrong!"`, { when: FAIR_ON }),
  SAY("nathan", `"So I signed astronomy. They've got a telescope. You know what you see through a telescope, Rowan? EVIDENCE."`, { when: FAIR_ON }),
  Object.assign(LEARN("nathan_x_clubs"), { when: FAIR_ON }),
  SAY("nathan", `"I joined the astronomy club! Clear Wednesdays, at night! You know what you see through a telescope? EVIDENCE."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("nathan_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("nathan", `"The Battle Team hasn't got a sheet. Willas says the captain picks people herself. So I'm going to be very, VERY visible."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("lilia_x_no_tryouts"), { when: NOT(FAIR_ON) }),
  { choice: [
    OPT(`"What else did you sign?"`, [
      SAY("nathan", `"The swim squad, by accident. I was signing everything to practice my signature. The lifeguard says I'm 'in'. I can't swim. I'm in."`), LEARN("nathan_x_clubs"),
        { choice: [
          OPT(`"Ha! Only you, Nathan."`, [
            SAY("nathan", `"Only me what?" He laughs too, a beat late. "People say that a lot. I never know which bit they mean."`),
            AFF("nathan", -1, "Laughed at me") ]),
          OPT(`"Tell the lifeguard. She'll sort it."`, [
            SAY("nathan", `"I DID! She said 'good, then you'll learn.' That's not sorting it! That's the opposite of sorting it!"`) ])
        ] } ]),
    OPT(`"Evidence of what?"`, [
      SAY("nathan", `"Of what's UP there, Rowan." He points straight up, at a perfectly ordinary gull. "That, for a start."`),
      LEARN("nathan_6"),
      NOTE("nathan", "Believes in aliens, and has joined the astronomy club to collect evidence.") ]),
    OPT(`"Bonfire on Friday?"`, { when: (s) => s.day <= 4, steps: [
      SAY("nathan", `"FRIDAY! Wood at six! I'm carrying the BIG logs! Baylee's carrying the bigger logs! Mama's carrying the shell!"`) ] })
  ] }
], FW("nathan"));

TALK("nathan", "bonfire", [
  SAY("nathan", `"ROWAN! FIRE! Actual fire! And at quarter past eight they put down the PLANKS, and I've challenged four people already! One of them was Baylee! He said 'yup'!"`, { when: AND(BONF_ON, NOT(PLANK_ON)) }),
  SAY("nathan", `"ROWAN! FIRE! Actual fire! I lost on the plank twice and I'm demanding a third rematch, which is a re-rematch-match!"`, { when: PLANK_ON }),
  SAY("nathan", `"And Mama's got a shell, and whoever holds it tells a true story and NOBODY interrupts. Nobody. Not even me. I don't know if I'll survive it."`, { when: AND(BONF_ON, T(0, 1260)) }),
  SAY("nathan", `"My voice is gone. I'm whispering. THIS is me whispering."`, { when: NOT(BONF_ON) }),
  NAR(`It is not.`, { when: NOT(BONF_ON) }),
  // bf_stayed_away (bf_wall, 52-bonfire.js): Rowan blieb dem Feuer fern (erledigt O-031)
  SAY("nathan", `"You weren't THERE. Mama counted heads at the fire and you weren't one. You stayed IN? On FIRE night?" A pause. "That's allowed. I'm just saying I counted too."`, { when: AND(NOT(BONF_ON), F("bf_stayed_away")) }),
  SAY("nathan", `"Did you hear my shell story? About my brothers and the canoe? It went on a bit. Mama had to take the shell off me."`, { when: AND(NOT(BONF_ON), NF("bf_stayed_away"), NF("bf_nathan_heard")) }),
  // bf_nathan_heard (bf_shell, 52-bonfire.js): Rowan ist die ganze Geschichte über sitzen geblieben
  SAY("nathan", `"You heard ALL of it! The canoe AND the goat! Mama had to take the shell off me, and you were STILL sitting there!"`, { when: AND(NOT(BONF_ON), NF("bf_stayed_away"), F("bf_nathan_heard")) }),
  SAY("nathan", `"So you missed my shell story. About my brothers and the canoe. It went on a bit. Mama had to take the shell off me."`, { when: AND(NOT(BONF_ON), F("bf_stayed_away")) }),
  Object.assign(LEARN("nathan_x_shell_story", "nathan_3"), { when: NOT(BONF_ON) }),
  { choice: [
    // erst nach dem Feuer (vorher ist von einem Kanu noch nirgends die Rede), und nur, wenn Rowan sie nicht schon ganz gehört hat
    OPT(`"Tell me the canoe story."`, { when: AND(NOT(BONF_ON), NF("bf_nathan_heard")), steps: [
      SAY("nathan", `"Okay, so there's four of us and one canoe and a lake, and — no. NO. It's a shell story. You need a shell. I'll find you a shell."`),
      LEARN("nathan_3"),
      AFF("nathan", 1, "Wanted the canoe story") ] }),
    OPT(`"How much do you owe Tomi now?"`, [
      SAY("nathan", `"Owe is a strong word! Tomi says six. I say a rematch. We've agreed to disagree, loudly, which is how I agree with everybody."`),
      LEARN("nathan_4"),
      NOTE("nathan", "Owes Tomi's betting pool and keeps betting on himself.") ]),
    OPT(`"Your shell story was a bit much, honestly."`, { when: AND(NOT(BONF_ON), NF("bf_stayed_away")), steps: [
      SAY("nathan", `"…Was it?" Instantly anxious. "Everybody laughed. I thought they were laughing WITH." A pause. "They were laughing with, right?"`),
      AFF("nathan", -1, "Said my story was too much") ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("nathan", `"PORT MULLIGAN! Carts from nine! There's a rope shop and a pier and a man who sells, I quote, 'curiosities'! I'm going to be SO curious!"`) ] }),
    OPT(`"Who's winning the plank?"`, { when: PLANK_ON, steps: [
      SAY("nathan", (s) => `"Inya! ${s.minutes >= 1275 ? "Inya's been winning for an HOUR!" : "Inya's won EVERY ONE so far!"} Tomi's taking bets! I've bet on me! Against Inya! I'm going to lose my skewer!"`) ] })
  ] }
], FW("nathan"));

TALK("nathan", "town", [
  SAY("nathan", `"PORT MULLIGAN! A real town! With a rope shop, and a man who sold me a genuine alien tooth for three SC!"`, { when: D(6) }),
  Object.assign(LEARN("nathan_x_alien_tooth"), { when: D(6) }),
  SAY("nathan", `"Also you skipped the FIRE. I noticed. Mama noticed. The shell noticed." Then, quickly: "The town makes up for it. The town's got a TOOTH."`, { when: AND(D(6), F("bf_stayed_away"), NF("talk_nathan_bonfire_seen")) }),
  SAY("nathan", `"I bought a genuine alien tooth in town yesterday. Three SC. Tomi says it's a shark's. Tomi's never even SEEN a shark."`, { when: NOT(D(6)) }),
  Object.assign(LEARN("nathan_x_alien_tooth"), { when: NOT(D(6)) }),
  NAR(`He holds up a small, gray, very obviously fish-related tooth.`),
  SAY("nathan", `"Look at it. LOOK at it. Does that look like it came from this planet? …Don't answer. Your face answered."`),
  { choice: [
    OPT(`"It's a shark's tooth, Nathan."`, [
      SAY("nathan", `"That's exactly what a shark would say."`) ]),
    OPT(`"Put it in the evidence notebook."`, { when: KN("nathan_6"), steps: [
      SAY("nathan", `"Page FOURTEEN!" He tapes it in and draws an arrow to it with a pencil the size of his thumb. "There. Science."`),
      AFF("nathan", 1, "Took the tooth seriously") ] }),
    OPT(`"Night Market tonight?"`, { when: AND(D(6), T(0, 1290)), steps: [
      SAY("nathan", `"LANTERNS! On the old customs yard, from six! Last cart's half past nine! Don't let me miss it! I WILL miss it! Hold my sleeve!"`) ] }),
    OPT(`"Beach Day this afternoon!"`, { when: D(7), steps: [
      SAY("nathan", `"CANNONBALLS! Volleyball at two-thirty! Inya says I count as half a player because of the cannonballs. I'm going to be the BEST half."`) ] })
  ] }
], FW("nathan"));

TALK("nathan", "beach", [
  ...PREB(PRE7),
  SAY("nathan", `"Volleyball! I've done a cannonball between every point! I landed one on somebody's playmat! It was a Rare Hall playmat, so it's fine!"`, { when: BEACH_ON }),
  Object.assign(LEARN("nathan_x_cannonball"), { when: BEACH_ON }),
  SAY("nathan", `"And Baylee's going red. Like, minute by minute. You can WATCH it. I've been timing it."`, { when: BEACH_ON }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: BEACH_ON }),
  SAY("nathan", `"Best day! Except Baylee. Baylee's the color of a fire truck. Don't say anything. I said something. He said 'yup'."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: NOT(BEACH_ON) }),
  SAY("nathan", `"Mama's going to see him at supper and there's going to be a NOISE, Rowan. I want a front-row seat."`, { when: AND(NOT(BEACH_ON), T(0, 1080)) }),
  SAY("nathan", `"And Mama SAW him! There was a NOISE! She used a word I've never heard, Rowan, and I've got three brothers!"`, { when: AND(NOT(BEACH_ON), T(1080, 1440)) }),
  { choice: [
    OPT(`"Somebody should get him some sunscreen."`, [
      SAY("nathan", `"I TRIED! He said he 'doesn't burn, he goes pink and then he's done.' He's not DONE, Rowan. He's still going."`),
        { choice: [
          OPT(`"I'll have a word with him."`, [
            SAY("nathan", `"Good luck. He'll say 'yup.' He says 'yup' to EVERYTHING. I asked if he was dying and he said 'yup.'"`) ]),
          OPT(`"Well, he's hard to miss. Biggest, reddest thing on the beach."`, [
            SAY("nathan", `"He can't help being big." He doesn't shout it. That's how you know. "Don't. He hears it all the time."`),
            AFF("nathan", -1, "Joked about Baylee's size") ])
        ] } ]),
    OPT(`"Did you win the volleyball?"`, [
      SAY("nathan", `"It's not OVER! Inya says it's not over until she says it's over! She hasn't said!"`, { when: VB_PENDING }),
      SAY("nathan", `"We WON! Inya plays like it's for money! It's not for money! I checked with Tomi. It's very much not for money, and he's furious about it."`, { when: AND(NOT(VB_PENDING), VB_WON2) }),
      SAY("nathan", `"We LOST! Inya plays like it's for money! It's not for money! I checked with Tomi. It's very much not for money, and he's furious about it."`, { when: AND(NOT(VB_PENDING), NOT(VB_WON2)) }),
      Object.assign(LEARN("inya_x_volleyball"), { when: NOT(VB_PENDING) }) ]),
    OPT(`"First weekly sheet tomorrow."`, [
      SAY("nathan", `"PRINTED! In INK! Quarter to eight! I'm going to get there first and draw myself an arrow! Up! Obviously up!"`) ])
  ] }
], FW("nathan"), [
  SAY("nathan", `"BEACH DAY! Two o'clock! I've got my trunks on already! Under my uniform! Don't tell Mama!"`)
]);

TALK("nathan", "week2", [
  ...PREB(PRE8),
  SAY("nathan", `"The SHEET! A real printed one! With my name on it, in INK! Somebody penciled an arrow next to me. It was me. But it's an arrow!"`),
  LEARN("nathan_x_week1"),
  SAY("nathan", `"Also: Baylee fixed the porch chair. Again. It wasn't broken. AGAIN. I think he breaks things at night so he can fix them in the morning."`),
  SAY("nathan", `"And Baylee talks in his sleep. Did you know? Full sentences. To COWS. By name. I've started writing them down."`),
  LEARN("baylee_8"),
  { choice: [
    OPT(`"Which cow does he talk to most?"`, [
      SAY("nathan", `"There's a Marigold, and a Big Ruth, and one called Professor. Professor comes up a LOT. I think Professor's in trouble."`),
      NOTE("baylee", "Talks to cows in his sleep, in full sentences, according to Nathan.") ]),
    OPT(`"How's the ladder going, honestly?"`, [
      SAY("nathan", `"Honestly? I've won three and lost five. But the three were BIG. And the five were — also big. It's been a big week."`), LEARN("nathan_x_week1") ]),
    OPT(`"What's on this week?"`, [
      SAY("nathan", (s) => UP(s) ? `"${CAP(UP(s).t)}! I've got it on my HAND! In pen! Mama's going to see it and say a word!"` : `"Ranked! Supper! Ranked! And looking for Lilia Mann, which is a full-time job, Rowan!"`) ]),
    OPT(`"Any sign of Lilia Mann?"`, [
      SAY("nathan", `"NO. Her chair's still empty, her name's still at the top, and Willas just says 'she's at work'." Darkly. "At WHAT, Rowan?"`) ])
  ] }
], FW("nathan"), [
  SAY("nathan", `"Quarter to eight! The PRINTED sheet! In INK! Come ON!"`)
]);

TALK("nathan", "tod", [
  SAY("nathan", `"SO? SO?! Truth or dare! What happened? Nobody tells me ANYTHING. Baylee walked a ten-year-old to the Tower and came back and went straight to SLEEP!"`),
  LEARN("baylee_x_walked_branden"),
  TELL("nathan", "rowan_x_at_truth_or_dare"),
  SAY("nathan", `"I wasn't invited. Fine. FINE. Fiona said 'not your kind of evening, Nathan.' She was right. I'd have told everybody everything by breakfast."`),
  LEARN("nathan_x_not_invited_tod"),
  { choice: [
    OPT(`"What happens at the fire stays at the fire."`, [
      SAY("nathan", `"That's so COOL. That's so cool and so annoying." He mimes zipping his mouth shut, then immediately unzips it. "Blink twice if there was kissing."`) ]),
    OPT(`"Fiona was right, though. Not your kind of evening."`, [
      SAY("nathan", `"Yeah." Quieter than you have ever heard him. "Yeah, I know. I'd have told everybody."`),
      NAR(`He picks at the edge of the step for a while, and then, a beat too late, the grin comes back.`),
      AFF("nathan", -1, "Agreed I should be left out") ]),
    OPT(`"Sammy fell over a log."`, [
      SAY("nathan", `"HA! Was it on purpose? He'll say it was on purpose."`),
      TELL("nathan", "sammy_x_fell_over_log"),
      SAY("nathan", `"…Don't tell him I laughed. He's all right, Sammy. He holds the door for me and I'm not even near the door."`),
      LEARN("nathan_x_likes_sammy") ])
  ] },
  SAY("nathan", (s) => `"ANYWAY. ${CAP(UP(s).t)}! Life goes ON, Rowan!"`, { when: UPK() })
], FW("nathan"));

// ══════════ Baylee (Bungalow 7) ══════════
// Bilanz: 2–1 (Runde 3 gegen Freya, „girl with a book“), gegen Rowan in Runde 3: 2–1 bzw. 3–0.
const B_DERBY = R3("baylee"), B_LOST_ROWAN = AND(R3("baylee"), WON("placement_r3")), B_BEAT_ROWAN = AND(R3("baylee"), NOT(WON("placement_r3")));
const P_BAYLEE = [
  // Das Dach über Commodores Auslauf (Quest „Under the Bunk“, 71-q-inya.js)
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "inya")), t: `"Roof's dry." He holds a hand out, palm up, to check. "Rabbit's dry."` },
  { when: UPK(), t: (s) => `"${CAP(UP(s).t)}. Nathan's told everybody already. Thought I'd say it quieter."` },
  { when: (s) => s.minutes >= 480 && s.minutes < 840, t: `"Greenhouse, mornings. Seedlings want pricking out. Trixie talks to 'em. I don't. They grow either way."` },
  { when: AND(AFTN, SUNNY_, NOT(RAIN_LATER)), t: `"Hot." A long look at the sky. "Rain'd be nice. Won't, though. Sky's wrong for it."` },
  { when: WET_, t: `"Good rain, this." He has taken his hat off for it. "Soft. Gets all the way down to the roots."` },
  `"Ladder's like a hill. Walk up slow. Don't look back much."`,
  { when: (s) => s.minutes >= 660 && s.minutes < 840, t: `"Nathan's up the Terraces, probably." He tips his head and listens. "Yup."` },
  { when: (s) => s.minutes >= 1020 && s.minutes < 1140, t: `"Supper's at six." He is already facing the right way.` },
  { when: KN("baylee_4"), t: `"Saw a Trex on the Terraces." He seems quietly pleased. "Arms still wrong. Always wrong."` },
  { when: (s) => s.minutes >= 1260, t: `"Late." He goes by the stars, not a clock. "Four-thirty comes round quick."` },
  // Halb fünf (55d-week2-events.js, baylee_dawn)
  { when: F("baylee_dawn_fixed"), t: `"Step's holding. Good board."` },
  { when: F("baylee_dawn_sat"), t: `"Sun was on time again this morning." A pause. "Thought you'd want to know."` }
];
// Weckruf für baylee_dawn (Bibel baylee_e1, Tag 8–13): Rowan sagt zu, dann weckt sleep am nächsten Morgen um halb fünf
const BAY_WAKE = (s) => { s.vars = s.vars || {}; s.vars.baylee_dawn = s.minutes < 300 ? s.day : s.day + 1; };
FWP.baylee = P_BAYLEE;
FWL.baylee = [
  ["fw_bay_chim", F("baylee_gave_chimera"), [SAY("baylee", `"That Chimera." He waits till you look up. "Let him out yet?"`)]],
  ["fw_bay_chimno", F("baylee_gift_refused"), [SAY("baylee", `"Still got five. Deck still takes four." He seems to have settled it with himself.`)]],
  ["fw_bay_dawn", AND(FROM(8), (s) => s.day <= 13, NF("baylee_dawn_done"), (s) => !(STORY.quest && STORY.quest.running && STORY.quest.running(s, "baylee"))), [   // nicht während „Before the Storm“ (71-q-baylee.js weckt dann selbst)
    SAY("baylee", `"Porch step's loose. Fixing it in the morning. Half past four."`),
    SAY("baylee", `He turns his hat round once by the brim. "Don't have to come."`),
    { choice: [
      OPT(`"Wake me."`, [SAY("baylee", `"Yup."`), { run: BAY_WAKE }]),
      OPT(`"Half past four? I'll pass."`, [SAY("baylee", `"Yup."`), NAR(`He doesn't seem to mind. Half past four, you suspect, has never needed anybody.`)])
    ] }]],
  ["fw_bay_cupwon", CUP_WON, [SAY("baylee", `"Cut a notch in the porch rail. For the Cup." He shows you with his thumbnail how deep. A pause. "Nathan wanted a statue."`)]],
  ["fw_bay_cup", CUP_IN, [SAY("baylee", `"Cup's done." He doesn't say it as if it were sad. "Good field, that. You stood up in it."`)]]
];

TALK("baylee", "post_placement", [
  NAR(`Baylee is sitting on the edge of the deep-blue bed, unlacing his boots with great care, as if they had done a hard day's work and deserved it.`),
  SAY("baylee", `"Good game." A long pause. "You saw the Trex coming. Most don't."`, { when: B_LOST_ROWAN }),
  SAY("baylee", `"Three and oh." He looks at his hands as if they had done it without him. "…Sorry. Good game."`, { when: AND(B_BEAT_ROWAN, NOT(R3SEEN)) }),
  SAY("baylee", `"Said sorry already." He looks at his hands as if they had done it without him. "Still am. Bit."`, { when: AND(B_BEAT_ROWAN, R3SEEN) }),
  Object.assign(LEARN("baylee_x_placement"), { when: B_BEAT_ROWAN }),
  SAY("baylee", `"Two and one. Last one was a girl with a book. Never looked up from it. Beat me anyway."`, { when: NOT(B_DERBY) }),
  Object.assign(LEARN("baylee_x_placement"), { when: NOT(B_DERBY) }),
  SAY("baylee", (s) => [`"You'll come up. Calves don't stand first go either."`, `"One's a start." A pause. "Most things start with one."`, `"Two's good." A nod. "Good."`, `"Three." He nods slowly. "Nathan's told the whole row."`][WINS(s)], { when: NOT(B_DERBY) }),
  TELL("baylee", "rowan_x_placement_record"),
  { choice: [
    OPT(`"How did the dinosaurs do?"`, [
      SAY("baylee", `"King Trex came down on turn nine." He thinks about it. "Real ones were slower. Card's got the arms wrong, too."`),
      LEARN("baylee_4"),
      SAY("baylee", `"Little arms. Strong, though. People laugh. Shouldn't."`),
      NOTE("baylee", "Knows the real dinosaur behind every Gigantisaur card, and what the card gets wrong (the Trex's arms, for one).") ]),
    OPT(`"Tired?"`, [
      SAY("baylee", `"Been up since half past four. Always am."`, { when: NOT(KN("baylee_1")) }),
      SAY("baylee", `"Four-thirty. Same as always. You know."`, { when: KN("baylee_1") }),
      LEARN("baylee_1"),
      NOTE("baylee", "Gets up at half past four every morning."),
      SAY("baylee", `"Dairy farm, back home. North of everything." A long pause. "Cows don't wait."`, { when: NOT(KN("baylee_x_dairy_farm")) }),
      SAY("baylee", `"Cows back home are up by now. Tomorrow, I mean." He works it out again on his fingers. "Body doesn't know I've left."`, { when: KN("baylee_x_dairy_farm") }),
      LEARN("baylee_x_dairy_farm") ]),
    OPT(`"Still glad somebody left that starter deck?"`, { when: KN("baylee_3"), steps: [
      SAY("baylee", `"Yup." A long pause, while he sets one boot beside the other. "Late start. Still a start."`),
      AFF("baylee", 1, "Remembered how he started") ] }),
    OPT(`"Where did you learn to play?"`, { when: NOT(KN("baylee_3")), steps: [
      SAY("baylee", `"Feed store." A long pause, while he sets one boot beside the other. "Starter deck on the counter. Nobody came back for it."`),
      SAY("baylee", `"Year ago. Bit more." He looks at his hands. "Late start. Still a start."`),
      LEARN("baylee_3"),
      NOTE("baylee", "Found the game at nineteen, from a starter deck left on a feed-store counter."),
      AFF("baylee", 1, "Asked how he started") ] }),
    OPT(`"Come on, say more than three words. What's your story?"`, [
      NAR(`A long pause. A longer one.`),
      SAY("baylee", `"…Tired." He goes back to the second boot. "That's one more."`),
      LEARN("baylee_dislike_5"),
      AFF("baylee", -1, "Pushed me to talk") ]),
    OPT("Leave him to his boots.")
  ] },
  SAY("baylee", `"Supper at six. Nathan's told me. Four times."`)
], [
  SAY("baylee", `"Supper at six." He sets the boots side by side, toes level.`)
]);

TALK("baylee", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("baylee", `"Supper." He nods at the kitchen. "You go first. I duck."`),
  { jump: "end" },
  { label: "after" },
  NAR(`Baylee is leaning on the porch rail of bungalow 7, looking at the sea. He has been looking at it, as far as you can tell, for some time.`),
  SAY("baylee", `"Mama gave me thirds. Didn't ask. Cleaned the plate. Don't like waste."`),
  LEARN("baylee_dislike_3"),
  SAY("baylee", `"Water's still there." A pause. "Thought it might go somewhere. Nathan says it does. Twice a day."`),
  { choice: [
    OPT(`"First time seeing the ocean?"`, { when: AND(NF("baylee_cant_swim"), NOT(KN("baylee_5"))), steps: [
      SAY("baylee", `"Yup. From the boat, this morning. Bigger than they say."`),
      LEARN("baylee_5"),
      NOTE("baylee", "Had never seen the ocean before the ferry."),
      SAY("baylee", `"Can't swim." He says it to the water, plainly. "Never needed to. Nearest water was a stock tank."`) ] }),
    OPT(`"Still bigger than they say?"`, { when: OR(F("baylee_cant_swim"), KN("baylee_5")), steps: [
      SAY("baylee", `"Bigger. Gets bigger at night." He nods at where the edge ought to be. "Can't see it stop."`) ] }),
    OPT(`"That's the tide."`, [
      SAY("baylee", `"Tide." He tries the word out. "Moon does it, Nathan says. Didn't believe him. Still don't, quite."`),
        { choice: [
          OPT(`"Go on, tell me about home. What's it like out there?"`, [
            SAY("baylee", `"Flat." A long pause, longer than the others. "…That's it, mostly."`),
            NAR(`He goes back to looking at the sea, and you get the sense a door has been closed very politely.`),
            LEARN("baylee_dislike_5"),
            AFF("baylee", -1, "Pushed me to talk") ]),
          OPT(`"Nathan's right about that one."`, [
            SAY("baylee", `"Mm." He glances back at the door of number 7. "Don't tell him."`) ])
        ] } ]),
    OPT("Lean on the rail beside him.", [
      NAR(`You lean on the rail. The surf comes in and goes out. Neither of you says a word, and after a while he shifts his elbow along the rail to make room for yours.`),
      LEARN("baylee_like_1"),
      AFF("baylee", 1, "Kept me company") ])
  ] },
  SAY("baylee", `"Board's quarter to eight. I'll wake you."`),
  { label: "end" }
], [
  SAY("baylee", `"Night."`)
]);

TALK("baylee", "day2", [
  ...PREB(PRE2),
  SAY("baylee", `"Up at half past four." A pause. "Third step's stopped wobbling."`),
  LEARN("baylee_1"),
  SAY("baylee", `"Board's got me on a hundred and something." He shrugs, which on Baylee is a large event. "Fine. Room to climb."`),
  { choice: [
    OPT(`"Thanks for fixing the step."`, [
      SAY("baylee", `"Wasn't me." He looks at the step. He looks away. "Somebody, though."`),
      LEARN("baylee_2"),
      NOTE("baylee", "Fixes things around the Commons without being asked, and won't own up to it."),
      AFF("baylee", 1, "Noticed the step") ]),
    OPT(`Call along the row: "Everybody! Baylee fixed the step!"`, { when: (s) => STORY.talkHelp.at_("baylee", "commons_beach")(s), steps: [
      ME(`"Everybody! Baylee fixed the step!"`),
      NAR(`Two porches turn to look. Baylee looks at the step, then at the sea, then nowhere at all. The back of his neck goes red.`),
      SAY("baylee", `"…Don't." Barely audible. "Rather not."`),
      LEARN("baylee_2", "baylee_dislike_1"),
      AFF("baylee", -1, "Made me the center of attention") ] }),
    OPT(`"Where are you off to?"`, [
      SAY("baylee", `"Greenhouse, after the talking. There's seedlings. Somebody should."`) ]),
    OPT(`"Did you sleep at all?"`, [
      SAY("baylee", `"Some. Nathan snores like a tractor in a barn." A pause. "Nice tractor."`), LEARN("nathan_2") ]),
    OPT(`"What's on today?"`, [
      SAY("baylee", (s) => UP(s) ? `"${CAP(UP(s).t)}. Then ranked. Slow, for me."` : `"Ranked. Slow, for me."`) ])
  ] }
], FW("baylee"), [
  SAY("baylee", `"Board's soon." He is already dressed, and has been for some time. "Nathan's been up since seven. Feels like longer."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (die reparierte Stufe) spielt auf der Bungalow-Reihe
STORY.talkHome.baylee_day2 = ["commons_beach"];
TALK("baylee", "day2@greenhouse", [
  HERE("baylee", `In the greenhouse, early, the glass is still running with the night's damp. {n} is bent nearly double over the seedling trays with a watering can far too small for his hand.`),
  SAY("baylee", `"Door was open. Nobody about."`),
  SAY("baylee", `He tips the can along a row, slow and even. "They were dry. Can't leave 'em dry."`),
  { choice: [
    OPT(`"I'll tell the gardener it was you. He'd want to know."`, [
      SAY("baylee", `The can stops. "…Rather you didn't." He looks at the trays, not at you. "They're watered. That's the thing."`),
      AFF("baylee", -1, "Wanted to tell on my watering") ]),
    OPT(`Hold the trays steady while he waters the back row.`, [
      NAR(`You hold; he waters. Neither of you says anything for the length of three trays, and it is a good silence, the kind that does a job.`),
      SAY("baylee", `"Thanks." A nod, small and final. "Good hands."`),
      AFF("baylee", 1, "Watered the seedlings with me"),
      NOTE("baylee", "Waters the greenhouse seedlings first thing in the morning, before anybody is about, and doesn't want it known.") ]),
    OPT(`"Whose are they?"`, [
      SAY("baylee", `"Gardener's. Old fellow." He nods at the wicker chair by the stove. "That's his." A pause. "Didn't sit in it."`) ])
  ] }
], [
  SAY("baylee", `"Last row. Then the talking."`)
]);
TALK("baylee", "day2@quad", [
  HERE("baylee", `By the fountain on the Quad, {n} has found the one patch of shade and stands in it as if it had been put there for him, hat brim down, while the gray collars scatter for the break.`),
  SAY("baylee", `"Break. Good."`),
  SAY("baylee", `He looks up at the clock tower for some time. "Clock's fast. Two minutes." And then, as if it were a confession: "Somebody should."`),
  { choice: [
    OPT(`"How can you tell?"`, [
      SAY("baylee", `"Bell went." He nods at the paving. "Shadow didn't agree. Shadow's never wrong."`) ]),
    OPT(`"Two minutes fast just means nobody's ever late. That's a feature."`, [
      SAY("baylee", `He considers the clock for a while, politely. "Still wrong, though." He says it quietly, as if it were a pity you couldn't see it.`),
      AFF("baylee", -1, "Said a wrong clock was fine") ]),
    OPT(`"Somebody should. Not today, though."`, [
      SAY("baylee", `The corner of his mouth moves. "Not today." A long pause. "Soon, maybe."`),
      AFF("baylee", 1, "Understood about the clock"),
      NOTE("baylee", "Noticed the clock tower on the Quad runs two minutes fast, and itches to put it right.") ])
  ] }
], [
  SAY("baylee", `"Still two minutes." He doesn't look up at it. He doesn't need to.`)
]);
TALK("baylee", "day2@cafeteria", [
  HERE("baylee", `At the gray end of the Mess, {n} has finished his plate, and possibly somebody else's, and sits with his big hands folded on the table like a man in church.`),
  SAY("baylee", `"Free." He nods at the empty tray. "Didn't feel right, taking two." A pause. "Took two."`),
  SAY("baylee", `"Mama's is better." He checks who's listening. "Don't tell 'em."`),
  { choice: [
    OPT(`Sit down beside him and say nothing for a while.`, [
      NAR(`The Mess roars around you both. Baylee watches the light move across the end of the table. After a while he nods, once, as if something had been agreed.`),
      SAY("baylee", `"Nice, that."`),
      AFF("baylee", 1, "Sat with me without talking") ]),
    OPT(`"You've been quiet all morning. Everything all right?"`, [
      SAY("baylee", `"…Fine." He looks at the door. "Just quiet." The back of his neck goes faintly red. "Am, usually."`),
      AFF("baylee", -1, "Pushed me to talk") ]),
    OPT(`"Do you know where the Design Lab is?"`, [
      SAY("baylee", `"East. Long building. Big windows. Tavita said." He shrugs. "Or follow Nathan. You'll hear where he is."`) ])
  ] }
], [
  SAY("baylee", `"Twenty to two. Lab."`)
]);
TALK("baylee", "day2@gym", [
  HERE("baylee", `In the shade along the gym wall the gray collars are drinking from the tap in turns. {n} waits until everybody else has had theirs, then drinks for a long time.`),
  SAY("baylee", `"Plank." He wipes his mouth with the back of his hand. "Like lying on a barn floor." A pause. "With opinions."`),
  SAY("baylee", `"Coach is all right. Loud. All right, though."`),
  { choice: [
    OPT(`"Going to watch the Battle Team at three?"`, [
      SAY("baylee", `"Might." He thinks about it. "Stands'll be shady."`) ]),
    OPT(`"You held that plank like a gate post."`, [
      SAY("baylee", `"Practice." He doesn't say of what. Then, after a moment, almost pleased: "Gate posts don't talk, though." He glances along the wall to where Nathan is lying on his back, still talking.`),
      AFF("baylee", 1, "Said I held the plank well") ]),
    OPT(`"You should try out for the Battle Team. You're built for it."`, [
      SAY("baylee", `"…Nah." He pulls his hat brim down a little. "Not one for a crowd watching."`),
      AFF("baylee", -1, "Pushed me at the team") ])
  ] }
], [
  SAY("baylee", `"Greenhouse next." Something in his face settles. "Good."`)
]);
TALK("baylee", "day2@commons_kitchen", [
  HERE("baylee", `At Mama's long table, {n} sits at the end of the bench with a heaped plate, eating steadily while the row talks over his head in every direction.`),
  SAY("baylee", `"Seconds." He nods at the plate. "Then thirds. Mama said."`),
  SAY("baylee", `He tips his head at the sink, where the tap is dripping in time with the radio. "Washer's gone." A pause. "Not for long."`),
  { choice: [
    OPT(`"What's in the beans?"`, [
      SAY("baylee", `"Beans." A long pause, while he takes another mouthful and thinks about it properly. "And something good."`) ]),
    OPT(`"Mama should give you a bigger plate. You're twice the size of anyone here."`, [
      NAR(`Two people along the bench look round at him. He goes slowly red, from the collar up.`),
      SAY("baylee", `"…Plate's fine." He makes himself a little smaller on the bench, which on Baylee doesn't work.`),
      AFF("baylee", -1, "Made a thing of my size") ]),
    OPT(`Pass him the bread before he has to ask for it.`, [
      SAY("baylee", `"…Thanks." He takes it. A short nod, which from Baylee is very nearly a speech.`),
      AFF("baylee", 1, "Passed the bread without asking") ])
  ] }
], [
  SAY("baylee", `"Thirds." He looks at the plate with quiet satisfaction. "Told you."`)
]);
TALK("baylee", "day2@commons_room", [
  HERE("baylee", `Your room, late: the lamp low, the fan ticking. {n} sits on the edge of his bed in his socks, looking at the window that doesn't shut.`),
  SAY("baylee", `"Window. Frame's swelled. Damp." A long pause. "Somebody's put a sock in it."`),
  SAY("baylee", `"Works." He sounds almost approving. "For now."`),
  { choice: [
    OPT(`"Fix it tomorrow? I'll hold the lamp."`, [
      SAY("baylee", `He looks at you for a while. "Early. Before Nathan."`),
      AFF("baylee", 1, "Offered to help with the window") ]),
    OPT(`"I'll ask the proctor to send somebody to fix it properly."`, [
      SAY("baylee", `He looks at the window, and then at his own hands. "…Could." He lies back on the bed and says nothing else.`),
      AFF("baylee", -1, "Wanted somebody else to fix it") ]),
    OPT(`"Leave the sock. It's Nathan's."`, [
      SAY("baylee", `"Yup. Good sock."`) ])
  ] }
], [
  SAY("baylee", `"Night. Board'll still be there."`)
]);

TALK("baylee", "classes", [
  ...PREB(PRE3),
  SAY("baylee", `"Coach put us in a line by height." A pause. "Short line, from my end."`, { when: D(3) }),
  SAY("baylee", `"Friday." He counts something on his fingers. "Thought school'd be more sitting down."`, { when: NOT(D(3)) }),
  SAY("baylee", `"Card text's small." He holds a card at arm's length, then close. "Read it twice. Every word. Slow. Coach says that's how you don't lose to it."`),
  { choice: [
    OPT(`"Want to read through the Practicum sheet together?"`, [
      NAR(`You go through it with him, line by line. He doesn't hurry, and he doesn't need help, exactly; he just likes having somebody else's finger under the words.`),
      LEARN("baylee_like_2"),
      SAY("baylee", `"…Thanks."`),
      AFF("baylee", 2, "Read it with me"),
      NOTE("baylee", "Reads card text slowly and carefully, every word. Slow, not dim.") ]),
    OPT(`"Can we hurry up a bit? It's only a Practicum sheet."`, [
      SAY("baylee", `"Go on ahead." No offense in it, quite.`),
      NAR(`He puts his finger back at the top of the card and starts again, from the first word.`),
      AFF("baylee", -1, "Hurried me") ]),
    OPT(`"You're right to read it twice."`, [
      SAY("baylee", `"Dad says measure twice, cut once. Same thing."`) ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("baylee", `"Greenhouse lady's got a stall. Might sign."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("baylee", `"Wood at six. I'll carry."`) ] })
  ] }
], FW("baylee"), [
  SAY("baylee", `"First bell's twenty to nine." He has been ready since six. "Nathan's lost his other shoe."`)
]);

TALK("baylee", "club_fair", [
  SAY("baylee", `"Greenhouse lady's got a stall." He nods at the seedling trays. "Signed. Thursdays."`, { when: FAIR_ON }),
  Object.assign(LEARN("baylee_x_clubs"), { when: FAIR_ON }),
  SAY("baylee", `"Signed the gardening. Thursdays."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("baylee_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("baylee", `"Lifeguard asked if I swim. Said no. She wrote me down anyway."`),
  { choice: [
    OPT(`"You can't swim?"`, { when: NOT(KN("baylee_5")), steps: [
      SAY("baylee", `"Never needed to. Nearest water was a stock tank." He considers the sea, which is very large. "Might need to now."`),
      LEARN("baylee_5"),
      NOTE("baylee", "Can't swim; the lifeguard put him on the swim squad's list anyway.") ] }),
    OPT(`"Still can't swim?"`, { when: KN("baylee_5"), steps: [
      SAY("baylee", `"Nope." He considers the sea, which is very large. "Might need to now."`) ] }),
    OPT(`"A man your size? You'd float like a barn door."`, [
      SAY("baylee", `"Yup." A long pause. "Heard that one."`),
      NAR(`He looks back at the sea, and the quiet beside him is not quite as comfortable as it was.`),
      LEARN("baylee_dislike_2"),
      AFF("baylee", -1, "Joked about my size") ]),
    OPT(`"Sunny will teach you."`, [
      SAY("baylee", `"Said she would. Didn't laugh. That's something."`), LEARN("sunny_x_swim_lessons"), FEEL("baylee", "sunny", 1, "Offered to teach him to swim and didn't laugh"),
        { choice: [
          OPT(`"She's patient. You'll be fine."`, [
            SAY("baylee", `"Hope so. Calves learn. I can learn."`) ]),
          OPT(`"I'll come and cheer you on. Get the whole bungalow down there."`, [
            SAY("baylee", `"Rather you didn't." A long pause. "Rather nobody did."`),
            LEARN("baylee_dislike_1"),
            AFF("baylee", -1, "Wanted to bring a crowd to my lesson") ])
        ] } ]),
    OPT(`"Bonfire on Friday?"`, { when: (s) => s.day <= 4, steps: [
      SAY("baylee", `"Wood at six. Willas said bring a lot. I'll bring a lot."`) ] })
  ] }
], FW("baylee"));

TALK("baylee", "bonfire", [
  SAY("baylee", `"Carried wood." He nods at the fire, which is enormous. "Too much. Willas said more."`, { when: BONF_ON }),
  SAY("baylee", `"Mama's got a shell going round. You tell a true thing. I told one. About a calf."`, { when: AND(BONF_ON, T(1260, 1440)) }),
  Object.assign(LEARN("baylee_x_shell_story"), { when: AND(BONF_ON, T(1260, 1440)) }),
  SAY("baylee", `"Fire's out. Raked the stones back into the ring."`, { when: NOT(BONF_ON) }),
  SAY("baylee", `"Told the shell about a calf." A pause. "Born backwards. Nathan cried."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("baylee_x_shell_story"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Tell me about the calf."`, { when: OR(NOT(BONF_ON), T(1260, 1440)), steps: [
      SAY("baylee", `"Came out backwards in a snowstorm. Dad and me turned her round." A very long pause. "She's fine. Big now."`),
      AFF("baylee", 2, "Asked for my story"),
        { choice: [
          OPT(`"You should tell that one at supper. Everyone would love it."`, [
            SAY("baylee", `"Told it once. Once was for the shell."`),
            AFF("baylee", -1, "Wanted me to tell it at supper") ]),
          OPT(`"Glad she made it."`, [
            SAY("baylee", `"Yup. Me too."`) ])
        ] } ] }),
    OPT(`"Nathan cried?"`, { when: OR(NOT(BONF_ON), T(1260, 1440)), steps: [
      SAY("baylee", `"Like a faucet." Something crosses his face that, on a smaller face, would be a grin. "Good heart. Leaks."`) ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("baylee", `"Harbor. Want to see the boats."`) ] }),
    OPT(`"Need a hand with the wood?"`, { when: AND(BONF_ON, T(0, 1260)), steps: [
      NAR(`You carry an armful each from the woodpile to the fire. He takes the heavier ones without seeming to choose them.`),
      SAY("baylee", `"Thanks. Work's lighter shared."`),
      AFF("baylee", 1, "Carried wood with me"),
        { choice: [
          OPT(`"Where does this load go?"`, [
            SAY("baylee", `"Back of the pile. Dry side." He shows you which side is the dry side, which is apparently obvious.`) ]),
          OPT(`"There's way too much. Let's just chuck the rest on and burn it off."`, [
            SAY("baylee", `"Keep it for next time." Firmer than usual. "Good wood. Took somebody a day."`),
            LEARN("baylee_dislike_3"),
            AFF("baylee", -1, "Wanted to burn the spare wood") ])
        ] } ] })
  ] }
], FW("baylee"));

TALK("baylee", "town", [
  SAY("baylee", `"Boats." He is watching the harbor with the face of a man watching a cow do sums. "They float. All of them."`, { when: AND(D(6), T(0, 840)) }),
  SAY("baylee", `"Went to town. Lot of boats. They float."`, { when: NOT(AND(D(6), T(0, 840))) }),
  NAR(`There is a row of figures in blue ballpoint on the palm of his left hand.`),
  { choice: [
    OPT(`"What's the number on your hand?"`, [
      SAY("baylee", `"So I don't spend it." He closes the hand. "Works."`),
      LEARN("baylee_6"),
      NOTE("baylee", "Writes the money from his job on the palm of his hand, so that he won't spend it.") ]),
    OPT(`"Did you buy anything?"`, [
      SAY("baylee", `"Rope. Four SC." He looks quietly pleased. "Ed yelled the price up the whole street. Tomi stood behind him, nodding."`), LEARN("tomi_1"),
        { choice: [
          OPT(`"Good deal."`, [
            SAY("baylee", `"Yup." He checks the hand again, and seems satisfied with it.`) ]),
          OPT(`"Rope's cheap. Grab a few more lengths, you can always throw the extra out."`, [
            SAY("baylee", `"Don't throw rope out." Plainly, like a rule. "Rope's rope."`),
            AFF("baylee", -1, "Talked about throwing rope out") ])
        ] } ]),
    OPT(`"Night Market tonight?"`, { when: AND(D(6), T(0, 1290)), steps: [
      SAY("baylee", `"Maybe. Last cart's half past nine. Somebody should count Nathan."`) ] }),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("baylee", `"Cove." A long pause. "I'll sit."`) ] })
  ] }
], FW("baylee"));

TALK("baylee", "beach", [
  ...PREB(PRE7),
  NAR(`Baylee has taken his shirt off for the first time in living memory and is sitting on a towel well up the sand, turning slowly and evenly pink.`, { when: BEACH_ON }),
  SAY("baylee", `"Water to my knees." He nods at the sea. "That's my line."`, { when: BEACH_ON }),
  Object.assign(LEARN("baylee_5"), { when: BEACH_ON }),
  NAR(`From the neck up and the waist up, Baylee is the color of a boiled lobster, and he is standing very still, as if moving might make it worse.`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("baylee_x_sunburn"), { when: NOT(BEACH_ON) }),
  SAY("baylee", `"Mama hasn't seen yet." He considers the path up to the kitchen for some time. "Might eat late."`, { when: AND(NOT(BEACH_ON), T(0, 1080)) }),
  SAY("baylee", `"Mama saw." A long pause. "Said a word I didn't know. Then she got the aloe."`, { when: AND(NOT(BEACH_ON), T(1080, 1440)) }),
  { choice: [
    OPT(`"That's quite a sunburn, Baylee."`, [
      SAY("baylee", `"Don't burn. Go pink. Then I'm done."`),
      LEARN("baylee_x_sunburn"),
      NAR(`He is very clearly not done.`) ]),
    OPT("Get him into the shade.", { when: BEACH_ON, steps: [
      { show: "freddie" },
      NAR(`You drag his towel into the shade of the leaning palm, and he lets you. For a while you both watch Freddie swim out to the rock and back, out and back, like a needle sewing.`),
      LEARN("freddie_x_swims_everywhere"),
      AFF("baylee", 1, "Got me into the shade") ] }),
    OPT(`Shout down the beach: "Nathan! Come and look at Baylee!"`, { when: BEACH_ON, steps: [
      ME(`"Nathan! Come and look at Baylee! He's gone lobster!"`),
      NAR(`Heads turn all along the cove. Baylee says nothing at all. He pulls his shirt back on, over the burn, slowly, which must hurt.`),
      LEARN("baylee_dislike_1"),
      AFF("baylee", -2, "Made a show of my sunburn") ] }),
    OPT(`"First weekly sheet tomorrow."`, [
      SAY("baylee", `"Yup. Nathan's set three alarms."`) ])
  ] }
], FW("baylee"), [
  SAY("baylee", `"Cove at two. Nathan's got his trunks on under his clothes. Since breakfast."`)
]);

TALK("baylee", "week2", [
  ...PREB(PRE8),
  SAY("baylee", `"Sheet's up. Moved four." He holds up four fingers, in case.`),
  LEARN("baylee_x_week1_rise"),
  SAY("baylee", `"Nathan says I talk in my sleep." A long pause. "To who?"`),
  { choice: [
    OPT(`"Cows, apparently."`, [
      SAY("baylee", `"…Huh." He thinks about that for a long time. "Which ones?"`),
      LEARN("baylee_8"),
      NOTE("baylee", "Talks to cows in his sleep, in full sentences, according to Nathan.") ]),
    OPT(`"Don't worry about it."`, [
      SAY("baylee", `"Not worried. Nathan snores. Fair's fair."`), LEARN("nathan_2") ]),
    OPT(`"What's on this week?"`, [
      SAY("baylee", (s) => UP(s) ? `"${CAP(UP(s).t)}. And greenhouse. Thursdays."` : `"Greenhouse. Thursdays. Rest of it, Nathan'll tell you."`) ]),
    OPT(`"Four's good going."`, [
      SAY("baylee", `"Slow." A nod. "Slow gets there."`),
        { choice: [
          OPT(`"Four places! We should throw you a party. Cake, banner, the lot."`, [
            SAY("baylee", `"No." Quite fast, for him. "…Thanks. No."`),
            AFF("baylee", -1, "Wanted to throw me a party") ]),
          OPT(`"It does."`, [
            NAR(`He nods. You nod. It seems to settle something.`) ])
        ] } ])
  ] }
], FW("baylee"), [
  SAY("baylee", `"Sheet's at quarter to eight." He is dressed. He has been dressed for three hours. "Nathan's gone already. Ran."`)
]);

TALK("baylee", "tod", [
  SAY("baylee", `"Walked the kid up to the Tower. Played him cards till half past nine. Says he won four." A longer pause. "Two."`),
  LEARN("baylee_x_walked_branden"),
  FEEL("baylee", "branden", 1, "Spent the evening playing cards with him"),
  SAY("baylee", `"Didn't let him." He thinks about it. "He just did."`),
  SAY("baylee", `"Heard you all laughing, from the path. Sounded like a good one."`),
  TELL("baylee", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"Thanks for looking after Branden."`, [
      SAY("baylee", `"Somebody had to." A shrug. "Good kid. Loud. Like Nathan, only shorter."`),
      AFF("baylee", 1, "Thanked me"),
        { choice: [
          OPT(`"Next time, bring him along. He'd have loved Truth or Dare."`, [
            SAY("baylee", `"He's a kid. Some games can wait."`),
            AFF("baylee", -1, "Wanted to bring Branden along") ]),
          OPT(`"Did he really beat you fair?"`, [
            SAY("baylee", `"Twice. Fair and square. Didn't like it either."`) ])
        ] } ]),
    OPT("Nod.", [ NAR(`He nods back. That, it seems, covers it.`) ])
  ] },
  SAY("baylee", (s) => `"${CAP(UP(s).t)}. Day goes on."`, { when: UPK() })
], FW("baylee"));

// ══════════ Ed (Bungalow 5) ══════════
// Bilanz: 1–2 (Runde 1 gegen Tobias verloren, „watching the bird“). Kennt die Gefahrenorte der Insel, fragt, ob etwas gefährlich ist.
const ED_EXP = (s) => s.day >= 8 && (s.day < 10 || (s.day === 10 && s.minutes < 900));
const P_ED = [
  { when: UPK(), t: (s) => `"Did you hear? ${CAP(UP(s).t)}! Is it dangerous? It's probably not dangerous. I'm going anyway!"` },
  { when: (s) => s.minutes >= 420 && s.minutes < 660, t: `"Morning! I'm working on my list! It's onto the back of the page! I'm going to need a second page!"` },
  { when: (s) => s.minutes >= 720 && s.minutes < 840, t: `"I'm going to the arcade in town at lunch. There's a claw machine I think is rigged. I'm going to find out HOW rigged."` },
  { when: AND(AFTN, SUNNY_), t: `"There's a WINDOW for the rocks past the cove! After they stop being too hot and before they start being underwater! It's about nine minutes! I've hit it once!"` },
  `"I played a second-year with spiders on the Terraces! I lost! It was GREAT! He had a spider that ate my monkey!"`,
  { when: (s) => !!s.flags["met_viktor"] && s.minutes >= 420 && s.minutes < 840, t: `"Viktor's usually up at the lighthouse in the mornings. He says he's mapping. I think he's just looking at the sea really hard."` },
  // Arc 1, S04: wer die erste Lore-Stunde (Tag 3) verpasst hat, hört es von Ed
  { when: (s) => s.day === 3 && s.minutes >= 630 && !!s.flags["met_viktor"] && !(s.scenesDone || {})["umb_rollcall"], t: `"Lore was WEIRD. Professor Ashdown read the roll and said Viktor's name like it was HOT. Like a pan handle!" He thinks. "He sat at the very back, and then he was gone before the next class. He does that."` },
  { when: ED_EXP, t: (s) => `"Expedition Number One! Tide pools, three o'clock ${ON_(s, 10)}, low water! Bring nothing you mind losing! That's the whole rule!"` },
  { when: (s) => s.minutes >= 1080, t: `"The rope man on Main Street says if I can tie a monkey's fist with my eyes shut, I get a whole yard for free!" He shuts his eyes and moves his fingers. "I'm practicing! This is it! This is practicing!"` }
];
FWP.ed = P_ED;
FWL.ed = [
  ["fw_ed_coin", F("ed_gave_smug_coin"), [SAY("ed", `"You still got the Smug Coin? The CARD. Is it somewhere safer than a hat?" He thinks about it. "There isn't anywhere safer than a hat. I've checked."`)]],
  ["fw_ed_coinno", F("ed_gift_refused"), [SAY("ed", `"Smug Coin's still in the hat!" He taps the band twice. "You were right. I've needed it three times already. Once was a monkey."`)]],
  ["fw_ed_fence", F("umb_ed_kept_out"), [SAY("ed", `"You kept me OUT of that fence." He has clearly thought about it. "I've decided it was a rescue. Thanks for rescuing me from a fence, buddy."`)]],
  ["fw_ed_exp1", F("ed_exp1_safe"), [SAY("ed", `"You got me back from the blowhole in ONE PIECE." He counts himself, to check. "One! Next time I'm taking you somewhere steeper. As a thank-you."`)]],
  ["fw_ed_exp1g", F("ed_exp1_graze"), [SAY("ed", `"Look, it scabbed!" He shows you the knee, proudly. Then, after a pause, which is rare for Ed: "Next time, hold on to something, though? Not me. Just something."`)]],
  ["fw_ed_two_no", F("umb_ed_two_no"), [SAY("ed", `"You said no to Expedition Number Two." Cheerfully, for the record. "That's fine! I've put you down for Number Three. In pen."`)]],
  ["fw_ed_belt", F("umb_ed_belt"), [SAY("ed", `"You pulled me out of that fence by the BELT. Like a cork!" Delighted all over again. "Tomi says halfway doesn't count. I say it counts HALF."`)]],
  ["fw_ed_silas", F("umb_ed_silas"), [SAY("ed", `"That old man at the fence called me 'lad'." Thrilled about it. "Nobody's called me lad since my granddad. I'm going to say sorry to him properly. With jerky."`)]],
  ["fw_ed_steer", F("umb_ed_steered"), [SAY("ed", `"A janitor hole." Still a little mournful about it. "You were probably right. That old man's got a lot of keys. He'd want a door."`)]],
  ["fw_ed_ledge", F("umb_ed_ledge"), [SAY("ed", `"The ledge over the waterfall! Best expedition so far!" He considers. "Viktor gave me a LOOK about it, though. A long one."`)]]
];

TALK("ed", "post_placement", [
  NAR(`In a little cove beyond the headland, Ed is standing under a leaning palm, holding the end of a rope swing like a man holding a horse. Somebody has carved DON'T into the trunk, quite deep.`),
  SAYA("ed", `"Hey! You're the Wildcard! Ed. Ed Venture, bungalow five. C'mere. Look at this."`),
  MET("ed", "Ed Venture"),
  SAY("ed", `"Won one, lost two, and saw a bird in a dome! Best day ever. And then I found THIS." He gives the rope a tug. "Is it dangerous? Like, properly?"`),
  LEARN("ed_x_placement", "ed_habit", "ed_x_dome_bird"),
  SAY("ed", (s) => [`"And you went oh and three? That's fine! That's FINE! Oh and three is where all the good stories start!"`,
    `"And you won one! Same as me! We're one-win buddies!"`, `"And you won two! That's ever so good! Is that how you say it? Trixie says it."`,
    `"And you won ALL of them! Nathan told me. Nathan told the whole row. Nathan told a dog."`][WINS(s)]),
  TELL("ed", "rowan_x_placement_record"),
  SAY("ed", `"I'm in bungalow five with Tomi and Viktor. Tomi's got three binders. Viktor's got a bed with a rope on it and nobody in it."`),
  LEARN("ed_x_dorm", "tomi_x_dorm", "viktor_x_dorm", "viktor_1"),
  { choice: [
    OPT(`"Don't."`, [
      SAY("ed", `"That's what the TREE says! Okay. Okay. Two votes against."`),
      NAR(`He swings anyway, out over the green water and back, and lands on both feet in the sand.`),
      LEARN("ed_4"),
      SAY("ed", `"Two against is still one for, technically. Mine."`),
        { choice: [
          OPT(`"Fair enough."`, [
            SAY("ed", `"Democracy!" He pats the trunk. "Sorry, tree. You lost."`) ]),
          OPT(`"Next time we ask Mama to put a fence round it. Then nobody gets hurt."`, [
            SAY("ed", `"A FENCE?" As if you'd suggested drowning it. "Fences are the worst bit of anywhere. Nobody ever told a story about a fence."`),
            LEARN("ed_dislike_2"),
            AFF("ed", -1, "Wanted to fence off the swing") ])
        ] } ]),
    OPT(`"Go on, then. I'll hold your hat."`, [
      SAY("ed", `"Nobody holds the hat." Quite serious, for about a second; then the grin is back. "But you can watch. Watching's nearly as good."`, { when: NOT(KN("ed_dislike_5")) }),
      SAY("ed", `"Rule one, remember? Nobody holds the hat." Quite serious, for about a second; then the grin is back. "But you can watch. Watching's nearly as good."`, { when: KN("ed_dislike_5") }),
      LEARN("ed_1", "ed_dislike_5"),
      NAR(`He swings out over the water, lets go at the top, and comes up laughing, with the hat still on.`),
      AFF("ed", 1, "Egged me on"),
      NOTE("ed", "Never takes off his cowboy hat, and won't let anybody hold it.") ]),
    OPT("Reach up and take his hat, so it doesn't get wet.", [
      NAR(`His hand is on the brim before yours gets there. Not rough; just very, very fast.`),
      SAY("ed", `"Not the hat." Quite serious, and for longer than a second. "Anything else. Not the hat."`),
      NAR(`Then he turns round to the rope, says something to the hat that you don't catch, and swings out with it jammed down to his ears.`),
      LEARN("ed_dislike_5"),
      AFF("ed", -2, "Touched the hat") ]),
    OPT("Test the rope first.", [
      NAR(`You give it three hard pulls. It holds. The branch above it creaks, thinks about it, and holds as well.`),
      SAY("ed", `"See? Now we KNOW. That's science. You're a scientist, Rowan."`),
      AFF("ed", 1, "Checked the rope for me"),
      SAY("ed", `"Back home on the ranch we test everything twice. Fences, gates, horses." He grins. "I broke my first bone at four. The horse was fine. The horse is always fine."`),
      LEARN("ed_5"),
      NOTE("ed", "Grew up on a ranch up on the high plains, and broke his first bone falling off a horse at four.") ])
  ] },
  SAY("ed", `"Supper's at six! I'm going to ask Mama which bits of the island are forbidden. She'll know. Mamas always know."`)
], [
  SAY("ed", `"You want a go? No? Okay. Next time. There's always a next time!"`)
]);

TALK("ed", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("ed", `"Supper's soon! Is the food here dangerous? Like, spicy-dangerous? I hope so."`, { alias: AL.ed }),
  { jump: "end" },
  { label: "after" },
  NAR(`Ed is sitting on the steps of bungalow 5 with his eyes shut, tying a bowline, untying it, and tying it again.`),
  LEARN("ed_like_4"),
  SAY("ed", `"Mama won't tell me which bits of the island are forbidden." He beams. "You know what that means? There's a LIST."`),
  LEARN("ed_x_forbidden_list"),
  { choice: [
    OPT(`"Or there's no list and she just doesn't want you dead."`, [
      SAY("ed", `"Same thing! A list of where she doesn't want me dead!" He pats his pocket. "I'm making my own. It's got eleven things on it already."`),
      SAY("ed", `"I'm going to draw it big and put it over my bunk. Red crosses for DANGER. Ticks for done."`),
      LEARN("ed_2"),
      NOTE("ed", "Asked Mama Odalys at supper which parts of the island are forbidden, and took her refusal as a list to work through.") ]),
    OPT(`"Teach me the knot."`, [
      SAY("ed", `"Bowline. Rabbit comes out of the hole, round the tree, back down the hole." He does it slowly for you, twice. "My dad ties it behind his back."`),
      AFF("ed", 1, "Wanted to learn the knot"),
        { choice: [
          OPT(`"Let's sit here and practice till we've both got it perfect. An hour or two, tops."`, [
            SAY("ed", `"An HOUR?" He looks at the knot as if it had let him down. "I'm good for ten minutes sitting. Then my legs start making plans."`),
            LEARN("ed_dislike_6"),
            AFF("ed", -1, "Wanted me to sit for an hour") ]),
          OPT(`"Rabbit, tree, hole. Got it."`, [
            SAY("ed", `"First go! You're a natural!" A critical look. "Your rabbit's a bit loose. Rabbits get loose. It happens."`) ])
        ] } ]),
    OPT(`"Promise me you'll be careful out there, Ed."`, [
      SAY("ed", `"Aw." The grin goes a little crooked. "Everybody says that when they're going. My mom says it on the phone. Every time."`),
      NAR(`He pulls the bowline very tight.`),
      SAY("ed", `"Say 'have fun'. Say 'see you after'. Those are better."`),
      LEARN("ed_dislike_4"),
      AFF("ed", -1, "Told me to be careful") ]),
    OPT(`"Hungry still?"`, [
      SAY("ed", `"Always!" He produces a paper bag from inside the hat, somehow. "Jerky. I've got nine bags. You can't go anywhere without jerky. You can't come BACK without jerky."`),
      LEARN("ed_like_7"),
      AFF("ed", 1, "Shared the jerky") ])
  ] },
  SAY("ed", `"Board's at quarter to eight tomorrow! Then a speech about the rules! I'm sitting right at the FRONT."`),
  { label: "end" }
], [
  SAY("ed", `"Rabbit, tree, hole. Rabbit, tree, hole."`)
]);

TALK("ed", "day2", [
  ...PREB(PRE2),
  SAY("ed", `"The board's up! I'm on it! Somewhere near the bottom, where the view's best."`, { when: (s) => s.minutes < 600 }),
  SAY("ed", `"And there's a whole speech at nine about the rules! I'm sitting right at the front. I'm writing down every place they say not to go."`, { when: (s) => s.minutes < 540 && !s.flags["talk_ed_evening1_seen"] }),
  SAY("ed", `"Front row at nine, like I said! I've sharpened two pencils. Every place they say not to go, I'm writing down."`, { when: (s) => s.minutes < 540 && !!s.flags["talk_ed_evening1_seen"] }),
  Object.assign(LEARN("ed_x_forbidden_list"), { when: (s) => s.minutes < 540 }),
  SAY("ed", `"'The wild island only in daylight, and never alone.'" He has it word for word. "Never ALONE, Rowan. So all I need is a buddy."`, { when: (s) => s.minutes >= 600 }),
  SAY("ed", `"And Umbra House is CLOSED. Keep off. That's the best sign I've ever heard of, and I haven't even seen it yet."`, { when: (s) => s.minutes >= 600 }),
  Object.assign(LEARN("ed_4"), { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"Not Umbra House, Ed."`, { when: (s) => s.minutes >= 600, steps: [
      SAY("ed", `"Not YET Umbra House." He considers you. "Okay. Not Umbra House. For you." He makes a mark in his notebook. It looks a lot like a tick.`),
      NOTE("ed", "Can't hear a warning without wanting to go and look.") ] }),
    OPT(`"I'll be your buddy. Daylight only."`, { when: (s) => s.minutes >= 600, steps: [
      SAY("ed", `"DEAL!" He shakes your hand like a pump handle. "Daylight only. Mostly daylight. Daylight-ish."`),
      AFF("ed", 2, "Said he'd be my buddy"),
      { flag: "talk_ed_buddy" } ] }),
    OPT(`"Count me out. Find somebody else to babysit you."`, { when: (s) => s.minutes >= 600, steps: [
      SAY("ed", `"Oh." For once the grin takes a second to arrive. "No, okay. Okay! Somebody'll come."`),
      NAR(`He looks around, as if counting who.`),
      AFF("ed", -1, "Wouldn't be my buddy") ] }),
    OPT(`"Save me a seat at the front."`, { when: (s) => s.minutes < 540, steps: [
      SAY("ed", `"Front ROW! Right under the Chancellor! If she says 'don't', I want to hear it first."`) ] }),
    OPT(`"What's next today?"`, [
      SAY("ed", (s) => UP(s) ? `"${CAP(UP(s).t)}! Then ranked! Then I'm going to look at the rope bridge. Just LOOK."` : `"Ranked! Then I'm going to look at the rope bridge. Just LOOK."`) ])
  ] }
], FW("ed"), [
  SAY("ed", `"Board's at quarter to eight! I've been up since six! I climbed the clock tower stairs! Not the clock tower. The stairs. They're very good stairs."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (Board, Hausordnung, Umbra House) spielt auf dem Quad
STORY.talkHome.ed_day2 = ["quad"];
TALK("ed", "day2@commons_beach", [
  HERE("ed", `On the steps of bungalow 5, {n} sits with a pencil behind each ear and a notebook on his knees, adding to a list that already runs onto a second page.`, { when: MORN }),
  HERE("ed", `On the steps of bungalow 5, {n} sits with his hat pushed back and a notebook on his knees, freshly sunburned across the nose, adding to a list that runs onto a second page.`, { when: NOT(MORN) }),
  SAY("ed", `"Rowan! Look! Things to climb on this island!" He turns the notebook round. "Number one's the lighthouse. But Viktor won't take me. So I've moved it down to two, out of respect."`),
  SAY("ed", `"One of the ticks is a palm tree I didn't mean to climb." A thoughtful pause. "I was looking for a coconut. Then I was looking DOWN."`),
  { choice: [
    OPT(`"Put the rope swing at Driftwood Cove on it."`, [
      SAY("ed", `"The ROPE SWING." He writes it down so hard the pencil goes through. "How did I MISS that? Number twenty. No — number three. It's a swing AND a climb."`),
      AFF("ed", 1, "Gave me something for the list"),
      NOTE("ed", "Keeps a notebook list of things on the island to climb; Rowan added the rope swing at Driftwood Cove.") ]),
    OPT(`"Write 'and come down again' after every one."`, [
      SAY("ed", `"…That's IMPLIED, Rowan." He doesn't write it. He looks at the list as if you'd put a fence round it.`),
      AFF("ed", -1, "Told me to be careful") ]),
    OPT(`"Is any of it actually dangerous?"`, [
      SAY("ed", `"I HOPE so." Then, more honestly: "Mostly it's just high. High's not dangerous. Coming down fast is dangerous. I'm going to come down SLOW."`) ])
  ] }
], [
  SAY("ed", `"Another one for the list! I added the steps. These steps. They don't count. They're very low."`)
]);
TALK("ed", "day2@cafeteria", [
  HERE("ed", `In the Mess, {n} is still at the gray end of the table, eating the last of somebody's pudding and looking at the vaulted ceiling with professional interest.`),
  SAY("ed", `"Did you SEE me on the arena? You could see the SEA, Rowan. Then Tavita lifted me down by my belt. Very politely. Like a parcel he respected."`, { when: KN("ed_x_arena_ledge") }),
  SAY("ed", `"I got up a ledge on the arena. Only a bit. You could see the SEA. Then Tavita lifted me down by my belt, very politely."`, { when: NOT(KN("ed_x_arena_ledge")) }),
  SAY("ed", `He points his spoon at the beams. "Those, though. There's a way along. Beam, chain, lamp, banner." A pause. "I'm not GOING to. I'm just saying there's a way."`),
  { choice: [
    OPT(`"Show me the way along. With the spoon."`, [
      SAY("ed", `He traces it, delighted: beam, chain, lamp, along the gray banner and down the Rare Hall one like a fireman's pole. "And NOBODY looks up in a Mess. Nobody. I checked."`),
      AFF("ed", 1, "Let me show him the route") ]),
    OPT(`"Whose pudding is that?"`, [
      SAY("ed", `"Tobias's. He said 'go on'." He licks the spoon. "Other people's pudding is always better. That's science."`) ]),
    OPT(`"Promise me you won't actually do it."`, [
      SAY("ed", `"I SAID I'm not going to." For a second he looks properly stung. "I'm not an IDIOT, Rowan. I'm just a bit of one."`),
      AFF("ed", -1, "Thought I'd do it anyway") ])
  ] }
], [
  SAY("ed", `"Beam, chain, lamp, banner." He says it under his breath, like a prayer. "Just saying."`)
]);
TALK("ed", "day2@gym", [
  HERE("ed", `In the shade by the gym wall, {n} stands with his hands in his pockets, very deliberately not looking at the drainpipe.`),
  SAY("ed", `"They HAVE a rope, Rowan. Two ropes! And a whole wall with handholds shaped like coins and card symbols. I saw it through the door."`),
  SAY("ed", `"And Nurse Moreau looked at me like she was already writing my name on a bed." Proud. "I've never got on a list that fast."`),
  { choice: [
    OPT(`"Gym's open seven till ten, she said. We'll try the wall."`, [
      SAY("ed", `"WE?" He takes his hands out of his pockets. "Seven till TEN. That's fifteen hours of wall a day, Rowan. Fifteen!"`),
      AFF("ed", 1, "Invited me to the climbing wall"),
      NOTE("ed", "Can't wait to get on the climbing wall in the gym.") ]),
    OPT(`"What did you want the crutches for?"`, [
      SAY("ed", `"Planning." He nods, very serious. "You always want to know where the crutches are BEFORE. After, you're not in a state to look."`) ]),
    OPT(`"We've got ten minutes. Let's just sit in the shade and rest."`, [
      SAY("ed", `"Sit." The way a dog hears 'bath'. "Rowan, I've been sitting since NINE. My legs think I've died."`),
      NAR(`He sits, out of politeness, and his knee goes up and down the whole time.`),
      AFF("ed", -1, "Made me sit still") ])
  ] }
], [
  SAY("ed", `"I'm not looking at the drainpipe." He isn't. Very hard.`)
]);
TALK("ed", "day2@beach_cove", [
  HERE("ed", `At Driftwood Cove the sand is almost too bright to look at. {n} crouches at the foot of the black lava headland, laying the flat of his hand on the rock and snatching it back.`),
  SAY("ed", `"Too hot! STILL too hot! I'm checking every ten minutes." He shakes his hand out. "It's science."`),
  SAY("ed", `"And you CAME! Daylight, and now I'm not alone. That's both rules! My buddy!"`, { when: F("talk_ed_buddy") }),
  SAY("ed", `"And now you're here, so I'm not alone any more. That's the rule. Daylight AND not alone. I'm being VERY good."`, { when: NF("talk_ed_buddy") }),
  { choice: [
    OPT(`"What's on the other side of the headland?"`, [
      SAY("ed", `"Don't know!" Radiant. "That's the whole POINT of an other side."`) ]),
    OPT(`"Let's leave it till Viktor's here. He knows rocks."`, [
      SAY("ed", `"Viktor never TAKES me." It comes out faster than he meant. He looks at the rock instead of you. "I know rocks too. I'm getting to know this one RIGHT NOW."`),
      AFF("ed", -1, "Wanted to wait for Viktor") ]),
    OPT(`Lay your own hand flat on the rock beside his.`, [
      NAR(`It's like putting your hand on a stove. You both snatch back at the same moment.`),
      SAY("ed", `"SEE?" He is thrilled to have a witness. "Like a PAN. Ten more minutes. You time it. I'll do the touching."`),
      AFF("ed", 1, "Tested the rock with me"),
      NOTE("ed", "Spends hot afternoons at Driftwood Cove waiting for the headland rocks to cool enough to climb.") ])
  ] }
], [
  SAY("ed", `"Nine minutes!" He has no watch. He holds up his hand anyway, like a clock.`)
]);
TALK("ed", "day2@main_street", [
  HERE("ed", `Halfway up Main Street, outside a shop with coils of rope stacked in its window, {n} has a length of line in his hands and is tying a knot with his tongue between his teeth. An old bone-handled pocketknife lies open on the window ledge beside him, worn smooth as a creek stone.`),
  SAY("ed", `"Rowan! The man here lets you TRY them! Bowline, sheet bend, and one called a monkey's fist. I want a monkey's fist more than I've ever wanted anything."`),
  SAY("ed", `"I can't afford a whole yard. I can afford about a foot." He looks at the line. "What do you climb with a foot?"`),
  { choice: [
    OPT(`"What would you climb with a yard?"`, [
      SAY("ed", `"Nothing! Yet! You need about forty yards for anything GOOD." A sigh with real longing in it. "Saving."`) ]),
    OPT(`Get him to teach you the bowline.`, [
      NAR(`He shows you. "Rabbit comes up out of the hole, round the tree, back down the hole." Yours comes out as something no rabbit would recognize, and he fixes it with two quick tugs.`),
      SAY("ed", `"THERE. Now you can't fall off anything." He thinks. "Well. You can. But you stay ATTACHED."`),
      AFF("ed", 1, "Learned a knot from me") ]),
    OPT(`"Be careful walking back in the dark, all right?"`, [
      SAY("ed", `"…Yeah." The grin takes a moment to come back. "Everybody always says that. Right at the end, like a door shutting."`),
      NAR(`He goes back to the knot, a bit quieter than before.`),
      AFF("ed", -1, "Said be careful as a goodbye") ])
  ] }
], [
  SAY("ed", `"Sheet bend!" He holds it up. "That one's for joining two ropes. So you can have a LONGER rope."`)
]);

TALK("ed", "classes", [
  ...PREB(PRE3),
  SAY("ed", `"First real class! Professor Ashdown said the ruins are 'outside the syllabus.' OUTSIDE! That's where all the good stuff is!"`, { when: D(3) }),
  Object.assign(LEARN("ed_want"), { when: D(3) }),
  SAY("ed", `"Coach made me run a lap of the dome for being late. I was late because I found a crab. Big one. I put him back."`, { when: NOT(D(3)) }),
  SAY("ed", `"Also there's homework. Probability! For NEXT Tuesday! It hasn't even started! I read the first question nine times. Can I look at yours? Not copy. Look."`),
  { choice: [
    OPT(`"You can look. Not copy."`, [
      NAR(`He looks for a very long time, mouthing the numbers.`),
      SAY("ed", `"…Oh. OH. It's the same as dice! Why didn't they just SAY it was dice?"`),
      AFF("ed", 1, "Let me look") ]),
    OPT(`"Do your own homework, Ed."`, [
      SAY("ed", `"Fair!" Not a flicker of offense. "You're right. I'll do it on the roof. I think better higher up."`), LEARN("ed_x_roof_homework") ]),
    OPT(`"Nine times? It's not that hard, Ed."`, [
      SAY("ed", `"It is for me!" Cheerful, and then a little less. "Numbers sit still and I don't. That's the whole problem."`),
      AFF("ed", -1, "Said the homework was easy") ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("ed", `"There's an OUTDOOR CLUB! With ropes! I'm going to be first in line. I'm going to BE the line."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("ed", `"FIRE! On a BEACH! At NIGHT! It's three good things at once!"`) ] })
  ] }
], FW("ed"), [
  SAY("ed", `"First bell's twenty to nine! I've got my pencil! I've got my other pencil! I've got my hat! The hat's the important one!"`)
]);

TALK("ed", "club_fair", [
  SAY("ed", `"I signed the outdoor club! The guy was still doing the safety talk. I signed DURING the safety talk. I think that's a record."`, { when: FAIR_ON }),
  Object.assign(LEARN("ed_x_clubs"), { when: FAIR_ON }),
  SAY("ed", `"Outdoor club! I'm in! I signed during the safety talk, so I didn't hear the safety talk. I'll get it off Viktor."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("ed_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("ed", `"Viktor signed too! He said it was only to look at their maps. That's basically joining. That's basically best friends."`),
  LEARN("viktor_x_outdoor_club"),
  { choice: [
    OPT(`"Did you hear any of the safety talk?"`, [
      SAY("ed", `"I heard 'don't'. There was a lot of 'don't'." He thinks. "Viktor listens to everything and says none of it. I'll get it off him."`) ]),
    OPT(`"Does Viktor mind you following him?"`, [
      SAY("ed", `"He told me to stop following him. So now I go ahead of him!" Proud. "He's started carrying two water bottles. I think one's for me."`),
      LEARN("ed_x_ahead_of_viktor", "viktor_dislike_5"),
      FEEL("viktor", "ed", 1, "Carries a second water bottle for him"),
      NOTE("ed", "Viktor told him to stop following him; now Ed goes ahead of him instead."),
      NOTE("viktor", "Has started carrying a second water bottle. Ed thinks it is for him.") ]),
    OPT(`"Bonfire on Friday?"`, { when: (s) => s.day <= 4, steps: [
      SAY("ed", `"Wood at six! Fire at quarter to seven! Firelight duels! A ghost story! Is it dangerous? It's a little bit dangerous. It's FIRE."`) ] })
  ] }
], FW("ed"));

const ED_TOLD = AND(D(5), OR(F("bf_ghost_done"), T(1315, 1440)));
TALK("ed", "bonfire", [
  SAY("ed", `"Fiona's doing a ghost story later! A real one, from where she grew up! Is it far? Is it dangerous?"`, { when: AND(BONF_ON, T(0, 1300)) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: AND(BONF_ON, T(0, 1300)) }),
  SAY("ed", `"And I've eaten four hot dogs, and Rafa keeps giving me more. I think he thinks I'm the fire."`, { when: BONF_ON }),
  // Fiona erzählt an Tag 5 ab 21:40 (bf_ghost, 52-bonfire.js); geschlafen hat Ed erst am Morgen von Tag 6
  SAY("ed", `"Fiona's ghost story! With a PROPER ending! I'm not sleeping tonight. I'm keeping my boots ON."`, { when: ED_TOLD }),
  SAY("ed", `"Fiona's ghost story! With a PROPER ending! I slept great. In a scared way."`, { when: NOT(D(5)) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: OR(NOT(D(5)), ED_TOLD) }),
  SAY("ed", `"Then I fell asleep in the sand and woke up with a crab on my hat. Didn't take off the hat. Took off the crab. Priorities."`, { when: NOT(D(5)) }),
  Object.assign(LEARN("ed_1"), { when: NOT(D(5)) }),
  { choice: [
    OPT(`"Slow down on the hot dogs."`, { when: BONF_ON, steps: [
      SAY("ed", `"Can't. Rafa's watching. He looks so happy when I eat. It'd be cruel."`),
        { choice: [
          OPT(`"Seriously, Ed, do you know what's in those? Sit down, I'll tell you."`, [
            SAY("ed", `"Is it long?" Brightly, already edging away. "It sounds long. Tell me walking. Tell me running."`),
            AFF("ed", -1, "Tried to sit me down for a talk") ]),
          OPT(`"Fair. Pace yourself, then."`, [
            SAY("ed", `"I'm pacing! This IS the pace!"`) ])
        ] } ] }),
    OPT(`"Did the story scare you?"`, { when: NOT(D(5)), steps: [
      SAY("ed", `"Nah." A pause. "Bit. The bit with the door. I kept my boots on all night, in case I had to go and check."`),
      AFF("ed", 1, "Asked if I was scared"),
        { choice: [
          OPT(`"Did you have to go and check?"`, [
            SAY("ed", `"No." Very proud. "But I was READY."`) ]),
          OPT(`"Next time, just lock the door. Problem solved."`, [
            SAY("ed", `"LOCK it?" Genuinely shocked. "Then you'd never find out what was behind it!" A pause. "That's worse. That's way worse."`),
            AFF("ed", -1, "Said I should lock the door") ])
        ] } ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("ed", `"FIRST CART! Nine o'clock! There's a shop that sells rope, Tomi says, and a man who sells 'curiosities'. I'm a curiosity. We'll get on."`),
        { choice: [
          OPT(`"Save me a seat on the cart."`, [
            SAY("ed", `"Front seat! Wind in the face! Bugs in the teeth! The best seat!"`) ]),
          OPT(`"Might give it a miss. Town's a bit far for me today."`, [
            SAY("ed", `"Oh." Just for a second, his face does something. "That's fine! That's FINE. I'll tell you everything."`),
            NAR(`He tugs the hat down, and looks at the path to the carts a bit longer than he needs to.`),
            AFF("ed", -1, "Wasn't coming to town") ])
        ] } ] })
  ] }
], FW("ed"));

TALK("ed", "town", [
  SAY("ed", `"ROPE! In town it's FOUR SC! Tomi said, and it IS! At the store it's eleven! I'd have paid eleven like an idiot!"`, { when: D(6) }),
  Object.assign(LEARN("tomi_1"), { when: D(6) }),
  SAY("ed", `"And the Night Market's tonight! There's a lady in a tent who reads your deck. She's going to read mine and say 'danger'. I can feel it."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("ed", `"The lady in the tent read my deck! Three cards! She said, 'You'll go further than you should.'" He beams. "Best fortune EVER."`, { when: OR(NOT(D(6)), T(1110, 1440)) }),
  Object.assign(LEARN("ed_x_fortune"), { when: OR(NOT(D(6)), T(1110, 1440)) }),
  { choice: [
    OPT(`"What do you even need rope for?"`, [
      SAY("ed", `"Everything! You can't go up a thing without rope. Or down a thing. Down's the important one."`),
        { choice: [
          OPT(`"They rent climbing gear at the harbor office, you know. Proper harness, helmet, a safety talk first. Half an hour, tops."`, [
            SAY("ed", `"A safety TALK?" He sags, slightly. "Indoors? With chairs?" A pause. "I'll just do down very slowly."`),
            LEARN("ed_dislike_3"),
            AFF("ed", -1, "Suggested a safety talk") ]),
          OPT(`"Show me some knots later?"`, [
            SAY("ed", `"Every knot I KNOW! That's eleven! Twelve if you count the one I made up!"`) ])
        ] } ]),
    OPT(`"'Further than you should' isn't a good fortune, Ed."`, { when: OR(NOT(D(6)), T(1110, 1440)), steps: [
      SAY("ed", `"It's the BEST one! Everybody else got 'love' and 'money'. I got 'further'."`) ] }),
    OPT(`"Want company at the market?"`, { when: AND(D(6), T(0, 1110)), steps: [
      SAY("ed", `"YES! Bring coins! Bring snacks! Bring a sense of adventure! Last cart's half past nine, so bring a watch!"`),
      AFF("ed", 1, "Offered to come along") ] }),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("ed", `"There's a rope swing at the cove! Lifeguard from two! I'm going at one fifty-nine!"`) ] })
  ] }
], FW("ed"));

TALK("ed", "beach", [
  ...PREB(PRE7),
  SAY("ed", `"The lifeguard's whistled me off the rocks twice! The second time she used my whole name! She doesn't KNOW my whole name! She made one up!"`, { when: BEACH_ON }),
  Object.assign(LEARN("ed_x_beach_day"), { when: BEACH_ON }),
  SAY("ed", `"Best Beach Day! I did the rope swing nineteen times! Sunny says it was six, and the other thirteen were 'falling'."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("ed_x_beach_day"), { when: NOT(BEACH_ON) }),
  SAY("ed", `"Is the bit past the rocks dangerous? Saoirse said 'currents' like it was a bad word."`),
  { choice: [
    OPT(`"Yes, Ed. That bit is actually dangerous."`, [
      SAY("ed", `"…Okay." For once he really seems to hear it. "Okay. Not past the rocks. You said 'actually'. You don't say 'actually'."`),
      LEARN("ed_x_hears_actually"),
      AFF("ed", 1, "Told me straight"),
      NOTE("ed", "Listens, for once, when somebody tells him plainly that something is actually dangerous."),
        { choice: [
          OPT(`"I don't. So listen."`, [
            SAY("ed", `"Listening! Look." He points at his face. "This is my listening face. It doesn't come out much."`) ]),
          OPT(`"Just sit on the sand with me for the rest of the afternoon, then. Nice and safe."`, [
            SAY("ed", `"The REST of it?" He sits, for about four seconds.`),
            SAY("ed", `"…I'm going to look at the rocks from the safe side. Looking's allowed."`),
            AFF("ed", -1, "Wanted me to sit still all afternoon") ])
        ] } ]),
    OPT(`"Only one way to find out."`, [
      SAY("ed", `"THAT'S what I said!"`),
      { show: "sunny", when: BEACH_ON },
      NAR(`From her tall chair, Sunny points at him, then at you, then at the sand, and blows the whistle once. Ed sits.`, { when: BEACH_ON }),
      NAR(`He looks delighted, and then, for once, thoughtful.`, { when: NOT(BEACH_ON) }) ])
  ] }
], FW("ed"), [
  SAY("ed", `"BEACH DAY! Lifeguard from two! I've been waiting at the top of the path since half past twelve!"`)
]);

TALK("ed", "week2", [
  SAY("ed", `"Expedition Number One! The blowhole, past the tide pools! Wednesday, three o'clock, low water! Bring nothing you mind losing!"`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("ed", `"Viktor's coming. Tomi's coming to hold the receipts. Trixie's coming for the crabs. Are you coming?"`, { when: NOT(EXPED_DONE) }),
  SAY("ed", `"The blowhole went WHOOM and soaked Tomi's receipts! He's billing the sea!"`, { when: AND(EXPED_DONE, NOT(SC("ed_exped1"))) }),
  SAY("ed", `"You were THERE! WHOOM! Tomi's still billing the sea. He says it's on account now."`, { when: SC("ed_exped1") }),
  Object.assign(LEARN("ed_x_blowhole_expedition", "tomi_x_billed_the_sea"), { when: EXPED_DONE }),
  SAY("ed", `"Expedition Number Two's going to be bigger. I haven't decided what of yet. Bigger, though."`, { when: EXPED_DONE }),
  { choice: [
    OPT(`"I'll come."`, { when: NOT(EXPED_DONE), steps: [
      SAY("ed", `"YES! Rowan's in! Bring rope! No — I've got rope. Bring yourself!"`),
      AFF("ed", 2, "Signed up for the expedition"),
      { flag: "talk_ed_expedition_yes" } ] }),
    OPT(`"Who wants to get soaked by a hole in a rock?"`, { when: NOT(EXPED_DONE), steps: [
      SAY("ed", `"ME!" Then, cheerfully enough: "That's fine, though. More blowhole for the rest of us."`),
      NAR(`He doesn't write you on the napkin.`),
      AFF("ed", -1, "Sneered at the expedition") ] }),
    OPT(`"Is it dangerous?"`, { when: NOT(EXPED_DONE), steps: [
      SAY("ed", `"Properly?" He thinks about it honestly, which takes a while. "Yeah. Little bit. That's why it's Number One."`),
        { choice: [
          OPT(`"Then I'm bringing a first-aid kit."`, [
            SAY("ed", `"YES! Bring two! One for me and one for whoever I land on!"`) ]),
          OPT(`"I'll go down and scout it on my own first, so we know it's safe."`, [
            SAY("ed", `"Without me?" Quite small, for Ed. Then the grin comes back. "Scouting's the best bit. That's the bit with nobody's footprints."`),
            LEARN("ed_dislike_1"),
            AFF("ed", -1, "Wanted to scout without me") ])
        ] } ] }),
    OPT(`"Count me in for Number Two."`, { when: EXPED_DONE, steps: [
      SAY("ed", `"You're IN! You're on the list! The list's a napkin, but you're on it!"`),
      AFF("ed", 1, "Wants to come next time") ] }),
    OPT(`"Is Tomi really billing the sea?"`, { when: EXPED_DONE, steps: [
      SAY("ed", `"He wrote it an invoice! He threw it in at high tide! He says now it's on record."`) ] }),
    OPT(`"What else is on?"`, [
      SAY("ed", (s) => UP(s) ? `"${CAP(UP(s).t)}! Is THAT dangerous? Probably not. I'll check."` : `"Ranked! Rope! And looking for Expedition Number Two!"`) ])
  ] }
], FW("ed"));

TALK("ed", "tod", [
  SAY("ed", `"There was a FIRE and a GAME and nobody woke me up?" He isn't angry; he's never angry. He is wounded, in a sunny sort of way.`),
  LEARN("ed_x_slept_through_tod"),
  TELL("ed", "rowan_x_at_truth_or_dare"),
  SAY("ed", `"I was asleep at nine. NINE, Rowan. Like a baby. Like a baby with a hat."`),
  { choice: [
    OPT(`"You'd have dared somebody into the sea."`, [
      SAY("ed", `"I'd have dared MYSELF into the sea. That's allowed, right? Somebody said it's allowed."`) ]),
    OPT(`"We left you asleep on purpose. You'd have been too much."`, [
      SAY("ed", `"…Oh."`),
      NAR(`For a moment he looks a good deal younger than eighteen.`),
      SAY("ed", `"Okay. Yeah. Fair." Then the grin comes back, a size smaller than usual. "Too much is my best size."`),
      AFF("ed", -2, "Left me behind on purpose") ]),
    OPT(`"Next time I'll knock."`, [
      SAY("ed", `"Knock LOUD. I sleep like a rock. A rock with a hat."`),
      AFF("ed", 1, "Promised to knock") ])
  ] },
  SAY("ed", (s) => `"Anyway! ${CAP(UP(s).t)}! I'm NOT sleeping through that!"`, { when: UPK() })
], FW("ed"));

// ══════════ Tomi (Bungalow 5) ══════════
// Bilanz: 0–3 auf einem geliehenen Deck (Placements sind Pflicht); spielt sonst nicht, hält Wetten und den Trade-Binder.
const P_TOMI = [
  { when: UPK(), t: (s) => `"Inside information, Wildcard: ${UP(s).t}. Free of charge." A wink. "First one's always free."` },
  { when: (s) => s.minutes >= 660 && s.minutes < 840, t: `"Lounge, eleven till two. That's where the binder lives. Bring your spares and your patience."` },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: `"Afternoons I'm usually by the pool. Not in it. By it. People trade more when they're damp."` },
  { when: (s) => s.minutes >= 1080 && s.minutes < 1320, t: `"Evenings, the arcade in town. Best odds on the island are on the claw machine. Worst, too. Same machine."` },
  { when: LADDER, t: (s) => `"Book's got you at ${LADDER(s)}, give or take a bad Tuesday." He rubs a number out and writes in one very near it. "I'd take the give."` },
  { when: AFTN, t: `"Cold drinks go up a coin at two o'clock, Wildcard. Class lets out, everybody's thirsty, nobody's counting." A shrug. "Market forces. I didn't invent them. I just read them."` },
  { when: (s) => s.day >= 8 && s.day < 19, t: `"Freshman Cup's on the nineteenth. Four hundred to the winner and a line on the arena wall. The book's already open."` },
  // Arc 1: Gerüchte r07 (ab Tag 4) und r13 (ab Tag 8); Tomi verkauft sie, glaubt r13 selbst nicht und fragt nie nach dem Schlamm
  { when: (s) => s.day >= 4 && !!s.flags["met_livvie"], t: `"Livvie does my book on Sundays now. She's drawn a red ring round one word on page two." He turns the binder so you can see it. "The word is 'probably'. I built this business on 'probably'."` },
  { when: (s) => s.day >= 4, t: `"Free sample: a real Alpha common went on the mainland last year for more than a Commons kid's whole tuition." He lets that land. "The rest of the story costs extra."` },
  { when: (s) => s.day >= 8, t: `"Rumor of the week, half price: my quiet roommate's a treasure hunter. Mud to the knee, maps in the pack, gold in the ruins." A shrug. "I don't believe it. I'm still selling it."` },
  // Nach der Quest „Ordinary Light“ (71-q-maisie.js): Tomis Hälfte von Bex' Honorar
  { when: (s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie")), t: `"Twenty coins from Bex's fee, counted out on the desk edge, mine." He pats the binder. "Maisie never once asked if I'd earned it. That's how you know it's halves."` },
  `"Rule of the binder: nobody cheats a Commons kid." He squares a stack of sleeves until every edge lines up. "That's not policy. That's me."`,
  // Brant nimmt freitags eine Binderseite (Bibel brant.secret; Nathans Quest „The Evidence“, 71-q-nathan.js): vorher als Andeutung, danach zurück
  { when: (s) => s.day >= 8 && !s.flags["brant_hollowed"] && !(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "tomi")), t: `"Binder's a page lighter again. Fridays are expensive, Wildcard." He doesn't say why. He taps the back of the binder, where the rings are, and changes the subject.` },
  { when: (s) => !!(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "tomi")), t: `"The binder's got its pages back. All of them. I keep counting." He pats it. "It's a sickness. A nice one."` }
];
FWP.tomi = P_TOMI;
FWL.tomi = [
  ["fw_tomi_route", ROUTE_ON, [SAY("tomi", (s) => `"You and ${ROUTE_NM(s)}." He squares the binder on his knee. "Three people have asked me for odds on that. I told all three the book was closed. It was never open, Wildcard. Some things I don't price."`)]],
  ["fw_tomi_cupwon", CUP_WON, [SAY("tomi", `"You, for the whole Cup. I had that at six to one." He shuts his eyes for a moment. "People TOOK it, Wildcard. I've never been so happy to be so poor."`)]],
  ["fw_tomi_cup8", CUP_TOP8, [SAY("tomi", `"You in the top eight was two to one, and half the row had a coin on it." He shakes the cash tin. It barely answers. "Loyalty's ruinous. Keep it up."`)]],
  ["fw_tomi_cupout", CUP_OUT, [SAY("tomi", `"The Cup book's closed and paid, to the coin." He looks you over like a price he still believes in. "I'll quote you the same odds next year, Wildcard. They'll take it again. That's not arithmetic. That's the row."`)]]
];

TALK("tomi", "post_placement", [
  NAR(`Tomi is sitting on the steps of bungalow 5 with three binders open around him like a small paper fort, paying out.`),
  LEARN("tomi_1", "tomi_2"),
  SAYA("tomi", `"Tomi. Tomás Reyes, bungalow five, the book, the binder, the whole operation."`),
  MET("tomi", "Tomás Reyes"),
  SAY("tomi", `"Book's closed, Wildcard. Everybody's paid. Biggest winner on the day: me, by a margin I'm not telling you."`),
  NAR(`One step below him [[livvie|a thin girl with a clipboard]] is running a pencil down his payout page, line by line, faster than he can pay.`),
  SAY("tomi", `"Trial run. A coin a page." He jerks his head at her, very pleased. "She's found two coins I've been losing since the harbor. Charged me one of them."`),
  SAY("livvie", `"Line nine's out as well." She does not look up. "That's another coin. Or I can tell you for free and you owe me."`, { alias: "Girl with a clipboard" }),
  SAY("tomi", `"I'll owe you." To you, behind his hand: "Never let her tell you anything for free. It's the most expensive thing she sells."`),
  LEARN("livvie_x_checks_tomi"),
  SAY("tomi", (s) => [
    `"You, oh and three. Same as me. Welcome to the floor, Wildcard. The floor's got very good company."`,
    `"You, one and two. One more than the book had you down for at lunch, so the book apologizes."`,
    `"You, two and one. Respectable. Nobody likes a respectable bet. Nobody loses on one, either."`,
    `"You, three and oh. I had you at nine to one this morning. I've had a very good lunch on that, in my head."`][WINS(s)]),
    TELL("tomi", "rowan_x_placement_record"),
  SAY("tomi", `"And I've got bungalow five with Ed and Viktor. Ed's already asked me the odds on him breaking something by Friday." A pause. "I didn't open that book. Too obvious."`),
  LEARN("tomi_x_dorm", "ed_x_dorm", "viktor_x_dorm"),
  { choice: [
    OPT(`"How did yours go?"`, [
      SAY("tomi", `"Oh and three. Borrowed deck. Gave it back with a thank-you note and a fresh sleeve on every card."`, { when: NOT(KN("tomi_x_placement")) }),
      SAY("tomi", `"Same as I told you by the board. Oh and three, deck back with a thank-you note." A beat. "A fresh sleeve on every card. I didn't mention the sleeves."`, { when: KN("tomi_x_placement") }),
      LEARN("tomi_x_placement", "tomi_deck"),
      SAY("tomi", `"Placements are compulsory. Playing isn't my line." A shrug. "I'm retired."`),
      NOTE("tomi", "Played the placements on a borrowed deck because they are compulsory; doesn't keep a deck of his own."),
      { choice: [
        OPT(`"Retired from what?"`, [
          SAY("tomi", `"From being the kid at the table." He riffles a binder. "My uncle had a stall at a flea market in the big city. I was dealing for him at eight. You see a lot of hands from behind a stall."`),
          LEARN("tomi_4"),
          SAY("tomi", `"After that, playing feels like being on the wrong side of the table. I like my side."`),
            { choice: [
              OPT(`"Your side's got the snacks, too."`, [
                SAY("tomi", `"And the pencil." He holds it up. "Never underestimate the side with the pencil."`) ]),
              OPT(`"You should come back to the table, though. Bet you'd clean up."`, [
                SAY("tomi", `"I would." No grin at all. "That's why I don't."`),
                AFF("tomi", -1, "Pushed me back to the table") ])
            ] } ]),
        OPT(`"Fresh sleeves on a borrowed deck?"`, [
          SAY("tomi", `"You give a thing back better than you got it." Quick and flat. "Otherwise nobody lends you anything twice."`),
          AFF("tomi", 1, "Noticed the sleeves") ])
      ] } ]),
    OPT(`"Who lost the most?"`, [
      SAY("tomi", `"Nobody lost much. Commons kids bet small or I don't take it." He taps a binder. "The Tower kids lost plenty. That's different. That's tourism."`), LEARN("tomi_3") ]),
    OPT(`"What's the book on tomorrow?"`, [
      SAY("tomi", `"First-years on the board at quarter to eight. Who climbs, who drops, who cries." He licks the pencil. "Cries is a very popular market."`),
      SAY("tomi", `"Ask me again after the board's gone. I never quote odds on a man to his face before supper."`),
        { choice: [
          OPT(`"Put a bit on me with the Tower crowd, then. They'll pay anything if you call it a sure thing."`, [
            SAY("tomi", `"I don't call anything a sure thing." Level. "Not even to the Tower. The day I start, I'm a crook with a binder."`),
            AFF("tomi", -1, "Wanted me to fix the odds") ]),
          OPT(`"After supper, then."`, [
            SAY("tomi", `"After supper." He licks the pencil again. "Bring your face. I'll need it for the odds."`) ])
        ] } ]),
    OPT(`"A book on first-years? Isn't that a bit crooked?"`, [
      NAR(`The patter stops dead.`),
      SAY("tomi", `"Crooked is when the house doesn't pay." Quiet and level, nothing friendly left in it. "My house pays. To the coin. Ask anybody on the row."`),
      NAR(`Then he goes back to counting coins, and does not quote you a price for anything.`),
      LEARN("tomi_dislike_1"),
      AFF("tomi", -2, "Called the book crooked") ]),
    OPT("Leave him to the payout.")
  ] },
  SAY("tomi", `"Supper at six, Wildcard. Bring an appetite and a price."`)
], [
  SAY("tomi", `"Busy, Wildcard. Supper at six. Bring an appetite and a price."`)
]);

TALK("tomi", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("tomi", `"Supper's in five. I've already traded two plantains I haven't been served yet. That's futures, Wildcard."`, { alias: AL.tomi }),
  { jump: "end" },
  { label: "after" },
  NAR(`Tomi is on the kitchen porch with a binder on his knees and a pencil behind one ear, catching people on their way out like a man fishing off a pier.`),
  SAY("tomi", (s) => s.flags["row_knows_handle"]
    ? `"Best_Tarleinn. At my table. Eating my beans. Do you know what a sleeve you'd signed would go for? Don't answer. I'd only feel bad."`
    : `"Good supper. House rules: nobody eats alone, nobody skips breakfast, nobody cheats a Commons kid. That last one's mine. I added it."`),
    Object.assign(TELL("tomi", "rowan_x_online_handle"), { when: (s) => !!s.flags["row_knows_handle"] }),
    Object.assign(LEARN("tomi_3"), { when: (s) => !s.flags["row_knows_handle"] }),
  { choice: [
    OPT(`"What's in the binder?"`, [
      SAY("tomi", `"The Commons trade binder. Everybody's spares, everybody's wants. Fair prices." A beat. "And your first bad trade, you get back. Free. Once."`),
      LEARN("tomi_1", "tomi_3"),
      NOTE("tomi", "Runs the unofficial Commons trade binder. Never cheats a Commons kid, and gives first-timers one bad trade back for free.") ]),
    OPT(`"So who takes your cut, Tomi?"`, [
      SAY("tomi", `"Nobody." Fast. Then the binder closes, gently, on his thumb. "That's the second question people ask, Wildcard, and the only one I don't answer."`),
      LEARN("tomi_dislike_5"),
      AFF("tomi", -1, "Asked who takes my cut") ]),
    OPT(`"Do you ever stop working?"`, [
      SAY("tomi", `"This IS stopping. Working's louder."`),
      SAY("tomi", `"If you've got a cookie, though, I'll stop for that." He holds out a hand without looking up. "Snacks are the only thing I don't negotiate."`),
      LEARN("tomi_like_7"),
        { choice: [
          OPT(`Hand him a cookie.`, [
            NAR(`He takes it without looking, breaks it exactly in half, and gives you back the bigger half.`),
            SAY("tomi", `"House rules."`) ]),
          OPT(`"If anybody tries to stiff you, tell me. I'll sort them out."`, [
            SAY("tomi", `"Nobody stiffs me twice." A beat, cooler. "And nobody sorts things on my row with fists, Wildcard. That's just a tax with extra steps."`),
            LEARN("tomi_dislike_3"),
            AFF("tomi", -1, "Offered to rough somebody up for me") ])
        ] } ])
  ] },
  { label: "end" }
], [
  SAY("tomi", `"Tomorrow, Wildcard. The board goes up at quarter to eight, and I've got a book on it."`)
]);

TALK("tomi", "day2", [
  ...PREB(PRE2),
  SAY("tomi", `"First-years on the board, Wildcard. Which means I've got a book on the first week. Climbs, drops, and who cries."`),
  SAY("tomi", `"I've got Nathan to climb ten by Friday, at evens. Don't tell him. He'll bet on himself, and he already owes me six."`),
  LEARN("tomi_2", "nathan_4"),
  { choice: [
    OPT(`"What are my odds?"`, [
      SAY("tomi", (s) => (s.vars["ladder"] || 999) <= 116
        ? `"You? Top of the first-years by Friday, two to one." He holds the pencil like a cigar. "I'd take it, if I were allowed to bet on my own book. I'm not. I checked."`
        : `"You? Climb fifteen by Monday, three to one." He holds the pencil like a cigar. "I'd take it, if I were allowed to bet on my own book. I'm not. I checked."`) ]),
    OPT(`"Nathan owes you six?"`, [
      SAY("tomi", `"Six and climbing. He bets on himself, every time." A shrug, with something softer under it. "I let it ride. A guy believes in himself that hard, somebody should."`),
      LEARN("tomi_x_lets_nathan_ride"),
      NOTE("nathan", "Owes Tomi's betting pool and keeps betting on himself.") ]),
    OPT(`"What's on today?"`, [
      SAY("tomi", (s) => UP(s) ? `"${CAP(UP(s).t)}. Then the lounge from eleven, if you've got spares."` : `"Ranked from now on, Wildcard. Every stamped result moves the board. Every move moves my book."`) ])
  ] }
], FW("tomi"), [
  SAY("tomi", `"Quarter to eight, Wildcard. Book's open till the first flap drops."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (die Wettbücher zur ersten Woche) spielt auf der Bungalow-Reihe
STORY.talkHome.tomi_day2 = ["commons_beach"];
TALK("tomi", "day2@quad", [
  HERE("tomi", `On the Quad, at the edge of the crowd around the board, {n} leans on a lamppost with a stub of pencil and a little notebook, writing down names as they rise and fall.`, { when: (s) => s.minutes < 600 }),
  HERE("tomi", `On the Quad, in the break, {n} sits on the rim of the fountain with his notebook open on his knee and the calm of a man doing his accounts.`, { when: (s) => s.minutes >= 600 }),
  SAY("tomi", `"Morning, Wildcard. Best seat on the island, this. Everybody who walks past that board tells me something with their face."`, { when: (s) => s.minutes < 600 }),
  SAY("tomi", `"Half an hour to the arena, Wildcard, and nobody's gone missing yet." He taps a column. "Except my quiet roommate, who technically was never present. The book's very clear on 'missing'. You have to have been there first."`, { when: (s) => s.minutes >= 600 }),
  SAY("tomi", `"Faces are information. Information is the only thing on this island that goes up in value when you share it." The notebook tilts a few degrees, out of your line of sight. "Carefully."`),
  { choice: [
    OPT(`"Is any of this actually allowed?"`, [
      SAY("tomi", `"Allowed." He closes the notebook on his finger. "It's a notebook, Wildcard. I write in it. People talk to me." He has stopped smiling. "I'm not a crook."`),
      AFF("tomi", -1, "Asked if the book was allowed") ]),
    OPT(`"So what's the order on that board really worth?"`, [
      SAY("tomi", `"Now THAT'S a question." He sits up, pleased. "Today? Nothing. Everybody's still reading. By Friday? Everything. That's when people start believing it."`),
      AFF("tomi", 1, "Asked what it's really worth"),
      NOTE("tomi", "Reckons the first-year board is worth nothing on day one and everything by Friday, \"when people start believing it\".") ]),
    OPT(`"Who's the favorite to climb?"`, [
      SAY("tomi", `"That's an answer I sell." A grin. "I've been known to take snacks for it. Come back with a cinnamon roll."`) ])
  ] }
], [
  SAY("tomi", `"Still writing, Wildcard. The board never sits still and neither do I."`)
]);
TALK("tomi", "day2@cafeteria", [
  HERE("tomi", `At the gray end of the Mess, {n} has three untouched pudding cups lined up in front of him like stock.`),
  SAY("tomi", `"Free lunch, Wildcard. A free pudding today is worth a coin and a half tomorrow, when it's four a tray again." He pats the cups. "Futures."`),
  SAY("tomi", `He tips his head at the raised end, where the white collars eat. "Somebody up there will want something sweet by two o'clock, and he won't stand in line for it."`),
  { choice: [
    OPT(`"Won't they go warm?"`, [
      SAY("tomi", `"Everything goes warm. The trick is selling it on the way."`) ]),
    OPT(`"Bit sharp, isn't it? Selling free food?"`, [
      SAY("tomi", `"Sharp." His face goes quite still. "It was free to the people who stood in line. Up there they pay not to stand." A beat. "Nobody gets cheated at my table, Wildcard. Not one Commons kid. Ever."`),
      AFF("tomi", -1, "Called my puddings sharp") ]),
    OPT(`"Sell me one. Friend price."`, [
      SAY("tomi", `"Friend price." He beams and slides a cup across. "Same as the price. Which today, for you, for the first one, is nothing. First one's always free."`),
      AFF("tomi", 1, "Bought into the friend price") ])
  ] }
], [
  SAY("tomi", `"Two cups left, Wildcard. The market's moving."`)
]);
TALK("tomi", "day2@gym", [
  HERE("tomi", `In the shade outside the gym, {n} sits on an upturned bucket with his notebook, taking bets in a low voice on how long Coach Delgado's planks will be next week.`),
  SAY("tomi", `"Twenty seconds today, Wildcard. Next week? The smart money's on forty-five. The brave money's on a full minute."`),
  SAY("tomi", `"And Nurse Moreau keeps a jar of barley sugar on her desk. Free." A thoughtful pause. "There's a lot of free on this island, if you know where the desks are."`),
  { choice: [
    OPT(`"Put me down for the full minute. I believe in us."`, [
      SAY("tomi", `"A BELIEVER." He writes it with a flourish. "I love a believer, Wildcard. Believers keep the whole book honest."`),
      AFF("tomi", 1, "Backed the brave money") ]),
    OPT(`"Careful, Coach Delgado's right behind that door."`, [
      SAY("tomi", `"Then she's welcome to bet." But he shuts the notebook, and doesn't open it again, and gives you a long sideways look, as if you'd moved his prices.`),
      AFF("tomi", -1, "Spooked my book") ]),
    OPT(`"What's the brave money paying?"`, [
      SAY("tomi", `"Four to one." He spins the stub of pencil on the bottom of the bucket. "Bravery's always underpriced. Ask anybody brave."`) ])
  ] }
], [
  SAY("tomi", `"Forty-five, Wildcard. I'm hearing forty-five."`)
]);
TALK("tomi", "day2@pool", [
  HERE("tomi", `By the pool, {n} has a white lounger in the shade of the changing-room awning, the trade binder open on his knees and a cold drink sweating beside it. He is very obviously not swimming.`),
  SAY("tomi", `"By it, Wildcard. Not in it. Damp people trade more. They want it over with so they can get back in."`),
  SAY("tomi", `"Tower boy just gave me a foil for two commons and a wet handshake." He turns a page. "He'll be back. They always come back once they've dried off and done the arithmetic."`),
  { choice: [
    OPT(`"Come on. One length. I'll race you."`, [
      SAY("tomi", `"In the binder?" He holds it up, appalled. "Wildcard. Some of us are at WORK."`),
      AFF("tomi", -1, "Tried to get me in the pool") ]),
    OPT(`Take the next lounger and watch the market with him.`, [
      SAY("tomi", `"Pull up, Wildcard. Watch and learn." Low, out of the side of his mouth. "Lesson one: never look keen. Lesson two: never look keen. There is no lesson three."`),
      AFF("tomi", 1, "Sat in on the market"),
      NOTE("tomi", "Spends afternoons on a lounger by the pool with the trade binder, never swimming.") ]),
    OPT(`"Was that a fair trade, for him?"`, [
      SAY("tomi", `"For a Tower boy?" He thinks about it honestly. "Fair enough. He wanted the commons more than the foil. That's what fair IS, Wildcard. Two people getting what they wanted more."`) ])
  ] }
], [
  SAY("tomi", `"Still not swimming, Wildcard. Still trading."`)
]);
TALK("tomi", "day2@arcade", [
  HERE("tomi", `In Coin-Op Cove, among the blinking cabinets and the smell of hot dust, {n} stands in front of the claw machine with his arms folded, watching other people lose to it.`),
  SAY("tomi", `"Best odds on the island, Wildcard. And the worst. Same machine."`),
  SAY("tomi", `"I don't play it. I take bets on the people who play it." A nod at a boy feeding in his third coin. "Much better business. The machine doesn't get a cut."`),
  { choice: [
    OPT(`"Who's winning tonight?"`, [
      SAY("tomi", `"The machine. Always the machine." He grins. "Second place: me."`) ]),
    OPT(`"Show me how to read it."`, [
      SAY("tomi", `"Watch the cable, not the claw." Low. "Left prong goes soft on the third shake. Every time. If the prize is on the left, don't bother. If it's on the right…" He shrugs. "Then you've got a small chance and a big story."`),
      AFF("tomi", 1, "Asked me to teach him the machine"),
      NOTE("tomi", "Has worked out the claw machine at Coin-Op Cove, and takes bets on the players instead of playing.") ]),
    OPT(`"Shouldn't somebody tell the owner it's rigged?"`, [
      SAY("tomi", `"Rigged?" He looks honestly offended on the machine's behalf. "It's not rigged, Wildcard. It's just honest about being hard." A beat. "And I don't tell on machines. Or on anybody."`),
      AFF("tomi", -1, "Wanted to report the machine") ])
  ] }
], [
  SAY("tomi", `"Third shake, Wildcard. Watch for it."`)
]);

TALK("tomi", "classes", [
  ...PREB(PRE3),
  SAY("tomi", `"Morning class, then trestles. Pilar wants forty tables and sixty sleeves for the Club Fair at two-thirty. I've got thirty tables and a guy."`, { when: D(3) }),
  SAY("tomi", `"Bonfire tonight, and I'm on ice. Who's got ice on an island? Me. By six."`, { when: NOT(D(3)) }),
  SAY("tomi", `"Ms. Laurent says event staff is 'the art of nobody noticing you.'" He grins. "I'm very good at nobody noticing me. Everybody notices the tables."`),
  LEARN("tomi_9"),
  { choice: [
    OPT(`"Where do you get forty tables by this afternoon?"`, { when: D(3), steps: [
      SAY("tomi", `"You ask the people who own forty tables. On this island that's three people, and one of them's the Founder." A wink. "I'm asking the other two."`) ] }),
    OPT(`"Where do you get ice on an island?"`, { when: NOT(D(3)), steps: [
      SAY("tomi", `"The fish market. They pack the catch in it." A beat. "If your drink tastes of mackerel tonight, that's called provenance."`), LEARN("tomi_habit") ] }),
    OPT(`"Do you like the event work?"`, [
      SAY("tomi", `"I'm good at it. When something's missing, Pilar sends me, and then it stops being missing."`),
      NOTE("tomi", "Already the first-year Pilar sends when an event is short of something.") ]),
    OPT(`"Need a hand later?"`, [
      SAY("tomi", (s) => s.day === 3 ? `"Two o'clock, the Quad, by the fountain. Bring your arms. I'll bring the trestles."` : `"Six o'clock, the pit. Bring your arms. I'll bring the ice."`) ])
  ] }
], FW("tomi"), [
  SAY("tomi", `"First bell's twenty to nine, Wildcard. I've been up since six counting trestles. Thirty. Still thirty."`)
]);

TALK("tomi", "club_fair", [
  SAY("tomi", `"Can't stop, Wildcard. Trestle nine's got a short leg and the theater kids are standing on it."`, { when: FAIR_ON }),
  SAY("tomi", `"Club Fair: forty tables, sixty sleeves, one megaphone taken off Hedda, twice. Pilar said 'good'. Pilar never says good."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("hedda_1"), { when: NOT(FAIR_ON) }),
  SAY("tomi", `"Signed nobody's sheet. I was holding the sheets. Best seat in the house: you know who joined what before they do."`),
  { choice: [
    OPT(`"So who joined what?"`, [
      SAY("tomi", `"Information's inventory, Wildcard." He taps his nose. "But for you: your roommate signed two clubs by accident, and Ed signed one during its safety talk."`), LEARN("tomi_like_2", "nathan_x_clubs", "ed_x_clubs"),
        { choice: [
          OPT(`"Sell that list to the Tower kids. They'd pay a fortune to know who's in what."`, [
            SAY("tomi", `"The Tower kids can come down and join something." Flat. "Not everything's for sale to them, Wildcard. Commons things especially."`),
            LEARN("tomi_dislike_4"),
            AFF("tomi", -1, "Wanted to sell Commons news to the Tower") ]),
          OPT(`"Ed signed during the safety talk?"`, [
            SAY("tomi", `"Signed it, then left it. Fastest membership in club history." A grin. "I'd have taken bets on that if I'd thought of it."`) ])
        ] } ]),
    OPT(`"Need a hand with the trestles?"`, { when: FAIR_ON, steps: [
      SAY("tomi", `"Do I need a — yes. Yes. Take that end."`),
      NAR(`You carry trestles round the fountain for a quarter of an hour. He doesn't pay you. He does, afterwards, write your name in a small book, on a page headed OWED.`),
      LEARN("tomi_5"),
      AFF("tomi", 2, "Carried the trestles"),
      { time: 15 } ] }),
    OPT(`"Pilar must like you."`, { when: NOT(FAIR_ON), steps: [
      SAY("tomi", `"Pilar likes things on time. I'm a thing on time."`) ] }),
    OPT(`"Book on the bonfire?"`, { when: (s) => s.day <= 4, steps: [
      SAY("tomi", `"Small bets on the firelight plank, Friday from quarter past eight. Nobody loses more than a skewer." A grin. "Except Nathan. Nathan loses socks."`) ] })
  ] }
], FW("tomi"));

TALK("tomi", "bonfire", [
  SAY("tomi", `"Planks go down at quarter past eight, Wildcard. Small bets, nobody loses more than a skewer." He is already writing. "I've put Nathan down for three skewers and a sock. He doesn't know about the sock."`, { when: AND(BONF_ON, NOT(PLANK_ON)) }),
  SAY("tomi", `"Small bets on the plank, Wildcard. Nobody loses more than a skewer. Nathan's lost three skewers and a sock."`, { when: PLANK_ON }),
  Object.assign(LEARN("tomi_2", "nathan_4"), { when: BONF_ON }),
  SAY("tomi", `"And the ice held. Ice, on an island. Put it on my headstone."`, { when: BONF_ON }),
  SAY("tomi", `"Livvie's refereeing the plank. A coin a dispute, from whoever loses the dispute." He watches her test a board with one foot. "Nobody's played yet, and she's already had two."`, { when: AND(BONF_ON, NOT(PLANK_ON)) }),
  SAY("tomi", `"Livvie's refereeing the plank. A coin a dispute, from whoever loses the dispute." He watches her rule on a skewer with one flat look. "She's made more tonight than the book. I've never been prouder of anybody I'm losing money to."`, { when: PLANK_ON }),
  Object.assign(LEARN("livvie_12", "livvie_x_tomi_partner"), { when: BONF_ON }),
  SAY("tomi", `"Carts to town at nine, Wildcard. Bring a list, and I'll tell you what not to buy."`, { when: NOT(BONF_ON) }),
  SAY("tomi", `"The book did fine last night. Nathan's sock is in escrow."`, { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Put me down for a skewer on Inya."`, { when: BONF_ON, steps: [
      SAY("tomi", `"Inya's evens. Everybody's on Inya." He writes it down anyway. "Your skewer's safe with me."`),
        { choice: [
          OPT(`"And if she loses?"`, [
            SAY("tomi", `"Then you learned something for a skewer. Cheapest lesson on the island."`) ]),
          OPT(`"Actually, cancel that. Can I have the skewer back? Changed my mind."`, [
            SAY("tomi", `"A bet's a bet once it's in the book, Wildcard." He doesn't rub it out. "I'll pretend I didn't hear that. Once."`),
            LEARN("tomi_dislike_2"),
            AFF("tomi", -1, "Tried to take back a bet") ])
        ] } ] }),
    OPT(`"What shouldn't I buy in town?"`, [
      SAY("tomi", `"Sleeves at the campus store. Rope anywhere but the harbor. Anything a man calls 'rare' while he's looking at your shoes."`),
      LEARN("tomi_1"),
      AFF("tomi", 1, "Asked for advice"),
      NOTE("tomi", "Knows what everything costs, on campus and in town."),
        { choice: [
          OPT(`"I'll ask Livvie. She'll do me a friend price."`, [
            SAY("tomi", `"She'll do you her price." A little sharp. "Livvie doesn't do friend prices. Nobody should ask her to."`),
            LEARN("tomi_dislike_6"),
            AFF("tomi", -1, "Wanted Livvie to sell cheap") ]),
          OPT(`"Shoes. Noted."`, [
            SAY("tomi", `"Wear the scruffy ones. Prices drop a coin a scuff."`) ])
        ] } ])
  ] }
], FW("tomi"));

TALK("tomi", "town", [
  SAY("tomi", `"Port Mulligan, Wildcard! Real prices! Skewers are two SC. I got mine for one-fifty and a compliment."`, { when: D(6) }),
  SAY("tomi", `"Back from town with an empty binder and a full binder. Same binder. Different day."`, { when: NOT(D(6)) }),
  SAY("tomi", `"The Sleeve & Binder keeps its singles behind glass. Don't look at the glass. The glass is where money goes to be admired."`),
  { choice: [
    OPT(`"Will you haggle for me?"`, { when: NF("talk_tomi_haggle"), steps: [
      SAY("tomi", `"Will I — Wildcard. It's what I'm FOR." He cracks his knuckles. "Next thing you want, you point, I talk, you look disappointed. That's the whole system."`),
      LEARN("tomi_like_1"),
      AFF("tomi", 1, "Asked me to haggle"),
      { flag: "talk_tomi_haggle" } ] }),
    OPT(`"Where's the good stuff?"`, [
      SAY("tomi", (s) => (s.day < 14 ? `"Harbor market, on the thirteenth.` : `"Harbor market, every month.`) + ` Tables of second-hand cards. People selling things they don't know about." A grin. "I know about them."`), LEARN("tomi_x_harbor_market"),
        { choice: [
          OPT(`"Take me along?"`, [
            SAY("tomi", `"If you bring the disappointed face." He demonstrates it. It is very good.`) ]),
          OPT(`"Let's get there early and grab it all before they work out what they've got."`, [
            SAY("tomi", `"No." The binder shuts. "I said I know about them. I tell them, Wildcard. Then I pay what it's worth."`),
            AFF("tomi", -1, "Thought I'd fleece the sellers") ])
        ] } ]),
    OPT(`"Night Market tonight?"`, { when: AND(D(6), T(0, 1290)), steps: [
      SAY("tomi", `"I've got a table at the ring toss. Running a book on Inya." A wink. "Last cart's half past nine. I'll be on it. My stock won't."`) ] })
  ] }
], FW("tomi"));

TALK("tomi", "beach", [
  ...PREB(PRE7),
  NAR(`Tomi has set up a cooler on the sand with a hand-lettered sign taped to the lid: ICED CORDIAL · 2 SC · CHEAPER THAN DROWNING.`, { when: BEACH_ON }),
  Object.assign(LEARN("tomi_x_beach_cooler"), { when: BEACH_ON }),
  SAY("tomi", `"Commons price for Commons kids, Wildcard. Everybody else pays full and thanks me."`, { when: BEACH_ON }),
  SAY("tomi", `"Sold out by four. Bought more ice, sold that out by five. Beach days are the best days. For the cooler."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("tomi_x_beach_cooler"), { when: NOT(BEACH_ON) }),
  SAY("tomi", `"Closed the book on Baylee burning. Too obvious. Nobody would take the other side."`),
  LEARN("baylee_x_sunburn"),
  { choice: [
    OPT("Buy a cordial.", { when: AND(BEACH_ON, COINS_OK(2)), steps: [
      { coins: -2, text: `You hand over two Smug Coins. The cordial is ice-cold and tastes faintly of lime.` },
      SAY("tomi", `"Pleasure doing business."`) ] }),
    OPT(`"Two coins for cordial? Mama gives it away for nothing."`, { when: BEACH_ON, steps: [
      SAY("tomi", `"Mama gives it away at Mama's. This is a beach. Ice costs."`),
      NAR(`He taps the sign, a little hurt under the patter.`),
      SAY("tomi", `"Commons price is cost, Wildcard. I make nothing on you guys. That's the whole point of a Commons price."`),
      AFF("tomi", -1, "Called my prices a rip-off") ] }),
    OPT(`"Do you ever swim?"`, { when: BEACH_ON, steps: [
      SAY("tomi", `"I watch the bags. Somebody's got to." He nods at Tobias, a little way down the sand. "Him and me. The bag committee."`), LEARN("tobias_x_watches_bags") ] }),
    OPT(`"Book on the weekly sheet?"`, [
      SAY("tomi", `"Quarter to eight tomorrow, first printed one. Biggest climber of the week." He grins. "Inya's odds-on. She knows it. She's furious about it."`) ])
  ] }
], FW("tomi"), [
  SAY("tomi", `"Beach Day, Wildcard. Two o'clock. I've got a cooler, a sign and forty pounds of ice. The cooler's the easy part."`)
]);

TALK("tomi", "week2", [
  ...PREB(PRE8),
  SAY("tomi", `"First printed sheet. I'm the floor. Somebody's got to be the floor, and I'm a very good floor."`),
  LEARN("tomi_x_week1_floor"),
  NAR(`Livvie sits one step below him with his third ledger on her knees, checking it. Neither of them mentions it.`),
  SAY("livvie", `"Column four's out by a coin."`),
  SAY("tomi", `"Column four's always out by a coin. It's Ed's column." A beat. "Write it down anyway. Partner price."`),
  SAY("livvie", `"Partner price is the same as the price."`),
  SAY("tomi", `"I know." He looks enormously happy about it. "That's why I keep asking."`),
  LEARN("livvie_x_tomi_partner"),
  SAY("tomi", `"Ed's expedition's Wednesday. I'm going. Somebody's got to hold the rope and the receipts."`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("tomi", `"Ed's blowhole soaked my receipts. I've billed the sea. The sea's not paying."`, { when: EXPED_DONE }),
  Object.assign(LEARN("tomi_x_billed_the_sea"), { when: EXPED_DONE }),
  { choice: [
    OPT(`"What's the book on this week?"`, [
      SAY("tomi", `"Who climbs most in week two. Georgie's odds-on. She says sorry after every game, Wildcard. The book can't price sorry."`), LEARN("georgie_habit") ]),
    OPT(`"Do you mind being the floor?"`, [
      SAY("tomi", `"Mind?" He thinks about it, honestly. "The floor holds everybody up and nobody looks at it. Suits me fine."`),
      AFF("tomi", 1, "Asked if I mind") ]),
    OPT(`"What's coming up?"`, [
      SAY("tomi", (s) => UP(s) ? `"${CAP(UP(s).t)}. And the harbor market${s.day < 14 ? " on the thirteenth" : ""}, which is where the real money is."` : `"Ranked, supper, ranked. And the harbor market every month, which is where the real money is."`) ])
  ] }
], FW("tomi"), [
  SAY("tomi", `"Quarter to eight, Wildcard. I'm going to stand by the bottom of the sheet. Best seat for the floor."`)
]);

TALK("tomi", "tod", [
  SAY("tomi", `"I hear things, Wildcard. I hear there was a bottle, and a fire, and Marit made an entrance."`),
  SAY("tomi", `"I don't make book on that kind of night." Flat and quick, no patter in it. "Bad business. What people say at a fire, they should get to keep."`),
  LEARN("tomi_x_no_book_on_secrets"),
  TELL("tomi", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"Good."`, [
      SAY("tomi", `"Good." He nods once, as if a deal had closed. "You can tell me who fell over a log, though. That's public."`),
      AFF("tomi", 1, "Agreed with me") ]),
    OPT(`"Well, since you ask, Marit and Freya were—"`, [
      SAY("tomi", `"Stop." He holds the pencil up between you like a gate. "I said I don't make book on that kind of night. Don't hand it to me for free, either."`),
      AFF("tomi", -1, "Started gossiping about the fire") ]),
    OPT(`"Sammy fell over a log."`, [
      SAY("tomi", `"Public information. Thank you." He writes nothing down. "Kid's all right. Tell him I said so and I'll deny it."`), TELL("tomi", "sammy_x_fell_over_log") ])
  ] },
  SAY("tomi", (s) => `"Business as usual, though. ${CAP(UP(s).t)}."`, { when: UPK() })
], FW("tomi"));

// ══════════ Viktor (Bungalow 5) ══════════
// Höchstens ein erfundener Fall je Szene (Autorennotiz VIKTOR in 05-helpers.js); keine Höhlen, keine verschwundenen Väter.
// Die Fälle sind seine Art, vor einem Ort zu warnen (Lage), keine Enthüllung über ihn; ab Tag 2 darum ohne LEARN.
// viktor_cut_off (Rowan hat Tavita von Umbra House erzählt, 59-arc1-door.js): keine Tipps und keine Fürsorge mehr, nur ein Blick und „Mm.“
const VK_OK = NF("viktor_cut_off"), VK_CUT = F("viktor_cut_off");
const P_VIKTOR = [
  { when: VK_CUT, t: `"Mm." He folds the map shut, with the pencil still inside it, and waits for you to be somewhere else.` },
  { when: VK_CUT, t: `He looks at you for about as long as it takes to read a signpost. Then he goes back to his compass. "Mm."` },
  { when: AND(VK_OK, UPK()), t: (s) => `"${CAP(UP(s).t)}." He checks the compass. "In case."` },
  { when: (s) => VK_OK(s) && s.minutes >= 420 && s.minutes < 840, t: `"Mornings I'm out at the lighthouse on the point. At low water you can see the reef from the rocks under it."` },
  { when: (s) => VK_OK(s) && s.minutes >= 1080, t: (s) => s.day >= 15 ? `"Evenings I'm usually in the boathouse, mending nets. The lamp there is good for drawing."` : `"Evenings I'm usually at the end of Mama's long table. The lamp there is good for drawing."` },
  { when: VK_OK, t: `"Wind's backed south. Means nothing. I just noticed."` },
  { when: VK_OK, t: `"Rope bridge sways more after noon. The wind comes up the gorge. Cross in the morning."` },
  { when: AND(VK_OK, MT("ed")), t: `"Ed wrote my ladder number on my hand. So I'd know it." He turns the hand over. A pause. "It washed off."` },
  { when: AND(VK_OK, MT("ed")), t: `"Ed's usually on the steps of five in the mornings, adding to his list. Don't encourage it."` },
  { when: AND(VK_OK, AFTN, SUNNY_, NOT(RAIN_LATER)), t: `He looks at the sky the way other people look at a clock. "It'll hold till dark."` },
  { when: AND(VK_OK, RAIN_LATER), t: `He looks at the sky the way other people look at a clock. "That won't hold." A nod at your shoes. "Boots."` },
  { when: AND(VK_OK, WET_), t: `"Steady rain's fine." He turns the map case so that the seam faces down. "It's when it stops and starts that paths move."` }
];
// Arc 1 „Keep Off“ (57-arc1-rope.js): Handgelenk, Seil, Vertrauen, Tagebuch je einmal; mit viktor_cut_off nur der Pool (VK_CUT oben)
const VK_WRIST = (s) => !!(STORY.umbra && STORY.umbra.wrist && STORY.umbra.wrist(s));
FWP.viktor = P_VIKTOR;
FWL.viktor = [
  ["fw_vik_wrist", AND(VK_OK, F("umb_wrist_seen"), VK_WRIST, (s) => s.day <= 16), [SAY("viktor", `"Fell out of bed." He turns the strapped wrist over, as if checking it against a map. "Left side."`)]],
  ["fw_vik_rope", AND(VK_OK, F("umb_rope_held")), [SAY("viktor", `"You held the rope." He doesn't look up from the map. "You don't talk about it." A pause. "Good."`)]],
  ["fw_vik_trust", AND(VK_OK, F("viktor_trust")), [NAR(`He moves the map over on the bench without being asked, so that there's room.`), SAY("viktor", `"Rowan." No pause before it, for once. "Tide's low at four. The reef's worth it."`)]],
  ["fw_vik_journal", AND(VK_OK, F("viktor_journal_seen")), [SAY("viktor", `"I read the last page again." He doesn't say which book. A long pause. "It still says the same thing."`)]]
];

TALK("viktor", "post_placement", [
  NAR(`Above the campus, where the stream comes down in white steps over black rock, Viktor is crouched on a ledge with his compass in one hand and a pencil in his teeth.`),
  SAYA("viktor", `"Viktor." He checks the compass, not you. "North is that way. In case."`),
  MET("viktor", "Viktor Hale"),
  SAY("viktor", `"The placements." A long pause, as if you had asked. "I lost to the girl with the book. After that I wasn't counting."`),
  LEARN("viktor_x_placement"),
  SAY("viktor", (s) => [`"You lost all three." Not unkindly. "Then you know where the floor is. Most people don't, for years."`, `"One. That's a bearing. You can walk from a bearing."`, `"Two." A nod at the slope. "Good ground."`, `"Three." He looks at you properly, briefly. "They'll watch you now. Watch them back."`][WINS(s)]),
  TELL("viktor", "rowan_x_placement_record"),
  SAY("viktor", `"There's a path past the falls. It isn't on the school map." He taps the paper on his knee. "Somebody took it off. You can see where the ink is newer."`),
  LEARN("viktor_2"),
  { choice: [
    OPT(`"Where does it go?"`, [
      SAY("viktor", `"Up." He considers the slope. "Then I don't know. That's why I'm here."`),
      NOTE("viktor", "Is drawing his own map of the island, and it is better than the official one."),
      SAY("viktor", `"Paths come off maps for a reason. Usually a dull one. A slide, a bridge that went. Usually."`) ]),
    OPT(`"Probably a landslide. They'd have said if it was anything."`, [
      SAY("viktor", `"They always say." He folds the map along an old crease. "That's how you know to look."`),
      LEARN("viktor_dislike_1"),
      AFF("viktor", -1, "Took the official version") ]),
    OPT(`"Supper's at six."`, [
      SAY("viktor", `"Mm."`),
      NAR(`He does not look at his watch. He looks at the sun, then at the path, and you understand that he is going to be late.`), LEARN("viktor_habit") ]),
    OPT(`"Can I come up here some time?"`, [
      SAY("viktor", `"Daylight. Two of you. Water." Three rules, said like one. "Then yes."`),
      NAR(`There is a tiny camp stove going on the ledge beside him, a dented pot balanced on it. He pours a second cup without asking, black and very strong.`),
      LEARN("viktor_like_9"),
      SAY("viktor", `"Drink it slowly. It's the only good coffee on the island."`),
      AFF("viktor", 1, "Asked to come along") ])
  ] }
], [
  SAY("viktor", `"Still here." He doesn't look up. "The path's still there too."`)
]);

TALK("viktor", "evening1", [
  NAR(`The table has been cleared, and Viktor has spread a sheet of tracing paper over the end of it, weighed down with a salt cellar and a mug. It is a map of the island, half drawn, in pencil.`),
  LEARN("viktor_2"),
  SAY("viktor", `"The official one has the falls three hundred meters too far east." He taps the place. "And no path. There's a path."`, { when: NF("talk_viktor_post_placement_seen") }),
  SAY("viktor", `"The official one has the falls three hundred meters too far east." He taps the place. "And still no path. You've seen where it starts."`, { when: F("talk_viktor_post_placement_seen") }),
  { choice: [
    OPT(`"Show me the path."`, [
      NAR(`He looks at you properly, which today he has hardly done. Then he takes the pencil and draws it for you: up past the falls, along the ridge, and stopping where the paper stops.`),
      SAY("viktor", `"That's as far as I've walked. The rest would be guessing. I don't draw guessing."`),
      LEARN("viktor_like_1"),
      AFF("viktor", 2, "Asked to be shown the route"),
        { choice: [
          OPT(`"You could ask the groundskeeper. They'll have the proper survey."`, [
            SAY("viktor", `"They'll have the official one." He doesn't look up. "That's the one with the falls in the wrong place."`),
            LEARN("viktor_dislike_1"),
            AFF("viktor", -1, "Sent me to the official map") ]),
          OPT(`"Where does the paper stop?"`, [
            NAR(`He taps the edge of the sheet, just past the ridge, where the pencil runs out and the table begins.`),
            SAY("viktor", `"There. For now."`) ])
        ] } ]),
    OPT(`"Leona seemed to know your case."`, { when: F("supper_leona_viktor"), steps: [
      SAY("viktor", `"She knew the rule it broke." He sharpens the pencil, slowly. "People usually only know the story."`), LEARN("viktor_like_11") ] }),
    OPT(`"Is it for a class?"`, [
      SAY("viktor", `"The Visual Language studio. I'm here to draw. The rest is the price of the ferry."`),
      LEARN("viktor_9"),
      SAY("viktor", `"When I draw a card background it's a real place. To the meter." He shades a ridge. "Otherwise it's a lie with nice colors."`),
      LEARN("viktor_10"),
      NOTE("viktor", "Studies to be an illustrator; every landscape he draws is a real place on the island, accurate to the meter."),
        { choice: [
          OPT(`"To the meter. Even the clouds?"`, [
            SAY("viktor", `"Clouds aren't places." Something in his face that might, in better light, be amusement. "I leave them out."`) ]),
          OPT(`"How are you doing in the studio? Grade-wise?"`, [
            SAY("viktor", `"Fine." The pencil keeps moving. "Everybody asks that second."`),
            LEARN("viktor_dislike_2"),
            AFF("viktor", -1, "Asked about my grades") ])
        ] } ]),
    OPT(`"Why do you care so much about a path? Looking for somebody?"`, [
      NAR(`The pencil stops. For a long moment he does not move at all.`),
      SAY("viktor", `"No."`),
      NAR(`He goes back to the ridge. The shading is heavier than it was before, and he does not look up again.`),
      AFF("viktor", -1, "Asked who I'm looking for") ]),
    OPT("Leave him to the map.")
  ] }
], [
  SAY("viktor", `"Mm."`)
]);

TALK("viktor", "day2", [
  SAY("viktor", `"Orientation. Class. Yes. I was going to go to that."`, { when: (s) => s.minutes >= 540 }),
  Object.assign(LEARN("viktor_x_skips_class"), { when: (s) => s.minutes >= 540 }),
  SAY("viktor", `"The board. I'm on it somewhere. It doesn't matter where yet."`, { when: (s) => s.minutes < 540 }),
  SAY("viktor", `"From the point you can see the whole south coast at low water. The official map stops at the reef. The reef doesn't."`),
  { choice: [
    OPT(`"You'll get in trouble for skipping."`, { when: (s) => s.minutes >= 540, steps: [
      SAY("viktor", `"Ed went. He'll tell me all of it." The corner of his mouth moves, very slightly. "Twice. Once in order."`),
      LEARN("viktor_x_skips_class"),
      NOTE("viktor", "Skips most classes; counts on Ed to tell him what was said.") ] }),
    OPT(`"They say the wild island's daylight only, and never alone."`, { when: (s) => s.minutes >= 600, steps: [
      SAY("viktor", `"Reasonable." He checks the compass. That is the whole of his answer, and he says it the way a man agrees with the weather.`) ] }),
    OPT(`"When's low water?"`, [
      SAY("viktor", `"Afternoons, this week. It moves a little every day. Go with somebody."`) ])
  ] }
], FW("viktor"));

// Ortsfassungen Tag 2: die Grundfassung oben (Blick von der Spitze, Orientation geschwänzt) spielt am Leuchtturm
STORY.talkHome.viktor_day2 = ["lighthouse"];
TALK("viktor", "day2@commons_kitchen", [
  HERE("viktor", `At the far end of Mama's long table, out of the way of the range, {n} has a sheet of tracing paper weighted down with the salt and a tin mug, and is drawing a coastline with a very hard pencil.`),
  SAY("viktor", `"Flat table. Dry. Coffee. Best desk on the island."`),
  SAY("viktor", `He taps the line he is drawing. "South coast at low water. They print it as one curve. It's four."`),
  { choice: [
    OPT(`"The Academy must have a proper map you could trace from."`, [
      SAY("viktor", `"Mm." He doesn't look up. "I've seen it. That's why I'm drawing this one."`),
      AFF("viktor", -1, "Offered me the official map") ]),
    OPT(`Sit down across from him and say nothing for a while.`, [
      NAR(`The radio plays boleros through the static. The pencil goes on, small and certain. After a long time, without looking up, he pushes the tin mug an inch toward you.`),
      SAY("viktor", `"Good." That is all. It seems to be a lot.`),
      AFF("viktor", 1, "Sat with me while I drew"),
      NOTE("viktor", "Draws at the end of Mama's long table in the afternoons, where it is flat and dry and there is coffee.") ]),
    OPT(`"Show me where the reef starts."`, [
      SAY("viktor", `He puts the pencil point down: there, and there, and a dotted line between. "Here. Not where they say."`) ])
  ] }
], [
  SAY("viktor", `"Mm." The pencil doesn't stop. "Still four curves."`)
]);
TALK("viktor", "day2@pool", [
  HERE("viktor", `At the south end of the pool, where the lamps come on first, {n} sits sideways on a lounger with a sketchbook on his knee, drawing the line of the terrace wall against the sea.`),
  SAY("viktor", `"Good lamps. Nobody else uses them for anything."`),
  SAY("viktor", `He looks past the lane ropes at the water going dark. "Pool shuts at night. Sensible."`),
  { choice: [
    OPT(`"Ever been tempted to swim after it shuts?"`, [
      SAY("viktor", `"The Callow Reach baths, sixty-eight. A night swimmer. The gate chained from the outside, and one towel too many on the rail in the morning." Flat as a forecast. "Nobody was ever charged. Swim in daylight."`) ]),
    OPT(`"You've been drawing all day. Come and get some supper."`, [
      SAY("viktor", `"Ate." He doesn't look up. "Light goes in an hour. Food doesn't."`),
      AFF("viktor", -1, "Wanted me to waste the light") ]),
    OPT(`Take the next lounger and watch the lamps come on with him.`, [
      NAR(`For a while neither of you says anything. Then he tilts the sketchbook so you can see: the wall, the rail, the sea, every block of the wall drawn where it is.`),
      SAY("viktor", `"Wall's two degrees off true. Builders."`),
      AFF("viktor", 1, "Kept quiet beside me") ])
  ] }
], [
  SAY("viktor", `"Mm." He sharpens the pencil with a knife, toward himself, very carefully.`)
]);
TALK("viktor", "day2@commons_beach", [
  HERE("viktor", `On bungalow row, at the dark end by number 5, {n} leans on the porch rail with his compass open in his palm, reading it by the lamp from the next porch along.`),
  SAY("viktor", `"Wind's gone round to the north. It said it would, this morning."`),
  SAY("viktor", `"Clear night. You can see the light from the point go round from here." He doesn't look at it. He doesn't need to. "Count it, if you can't sleep."`),
  { choice: [
    OPT(`"Do you ever sleep?"`, [
      SAY("viktor", `"Anywhere. Not much."`) ]),
    OPT(`Ask him which way north is, and actually look where he points.`, [
      NAR(`He turns the compass so the needle is toward you. Then he points, over the dark roofs, at nothing in particular, and you look, properly.`),
      SAY("viktor", `"There. Now you know one true thing about the island."`),
      AFF("viktor", 1, "Let me show him north") ]),
    OPT(`"Want company up to the lighthouse tomorrow? I'll come along."`, [
      SAY("viktor", `"No." Not unkindly. "I go alone." A long pause. "Thanks."`),
      AFF("viktor", -1, "Wanted to come along") ])
  ] }
], [
  SAY("viktor", `"North." He shuts the compass. "Still."`)
]);

TALK("viktor", "classes", [
  SAY("viktor", `"Wednesday. I went to one of them. I was going to go to the other."`, { when: AND(D(3), T(660, 1440)) }),
  Object.assign(LEARN("viktor_x_skips_class"), { when: AND(D(3), T(660, 1440)) }),
  SAY("viktor", `"First bell." He looks at the sky. "Twenty to nine. I'll be at the one that matters."`, { when: AND(D(3), T(0, 660)) }),
  SAY("viktor", `"On Fridays Chuck teaches card design. He told us a story about the falls. He had the falls in the wrong place."`, { when: NOT(D(3)) }),
  SAY("viktor", `"The one I don't miss is the Visual Language studio. I sit at the back. They draw the model. I draw what she's standing on."`),
  LEARN("viktor_9"),
  { choice: [
    OPT(`"Can I see what you drew?"`, [
      NAR(`He turns the sketchbook round. A model's feet, barely sketched, and under them a floor drawn plank by plank, every knot and nail, with the light from a window falling across it at exactly eleven in the morning.`),
      SAY("viktor", `"The model was fine. The floor was more interesting."`),
      AFF("viktor", 1, "Wanted to see the drawing"),
      NOTE("viktor", "Studies to be an illustrator; never misses the Visual Language studio, where he draws the ground under things rather than the things.") ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("viktor", `"The outdoor club has a map on its stall, they say. I'll look at the map."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("viktor", `"I'll be at the edge of it. Somebody should count heads at the end."`) ] }),
    OPT(`"Won't your grades suffer, missing all this?"`, [
      SAY("viktor", `"Mm."`),
      NAR(`A long pause, and then, about something else entirely:`),
      SAY("viktor", `"The stream's lower today. It rained in the hills on Monday."`),
      LEARN("viktor_dislike_2"),
      AFF("viktor", -1, "Asked about my grades") ]),
    OPT(`"Do you go to any of the others?"`, [
      SAY("viktor", `"The ones that are outdoors." A long pause. "None of them are."`) ])
  ] }
], FW("viktor"));

TALK("viktor", "club_fair", [
  SAY("viktor", `"The outdoor club has a map." He has his finger on it already. "Their rope bridge is in the wrong place. By about forty meters."`, { when: FAIR_ON }),
  Object.assign(LEARN("viktor_x_outdoor_club"), { when: FAIR_ON }),
  SAY("viktor", `"I signed the outdoor club. Only to see their map. Their rope bridge is forty meters out."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("viktor_x_outdoor_club"), { when: NOT(FAIR_ON) }),
  SAY("viktor", `"The Ashbeck footbridge, fifty-two. Four walkers went across. The mud on the far side had five sets of boots in it." Flat as a forecast. "Bridges should be where the map says."`),
  LEARN("viktor_12"),
  { flag: "viktor_case_ashbeck" },
  { choice: [
    OPT(`"Will you tell them their map's wrong?"`, [
      SAY("viktor", `"No." He folds the club's map along its old creases. "Then they'd fix it. I like knowing something they don't. They'll find out on the first walk. It's a short walk to find out on."`), LEARN("viktor_x_knows_better"),
        { choice: [
          OPT(`"Ashbeck, though. You should write that up for the school paper. People would love it."`, [
            SAY("viktor", `"Then it would be a story." Quietly. "Stories end. Ashbeck didn't."`),
            AFF("viktor", -1, "Wanted to make Ashbeck a story") ]),
          OPT(`"Remind me never to borrow your maps."`, [
            SAY("viktor", `"Borrow them. They're right."`) ])
        ] } ]),
    OPT(`"Ed says you're best friends now."`, [
      SAY("viktor", `"Ed says a lot. I told him to stop following me. Now he goes ahead of me. That's worse."`),
      LEARN("ed_x_ahead_of_viktor", "viktor_dislike_5"),
      NOTE("viktor", "Told Ed to stop following him; Ed now goes on ahead instead, which Viktor considers worse."),
        { choice: [
          OPT(`"He likes you."`, [
            SAY("viktor", `"He likes everybody." A long pause. "It's very tiring, being included."`) ]),
          OPT(`"I'll walk with you next time. Ed can't go ahead of both of us."`, [
            SAY("viktor", `"Then I'd have two. I walk on my own. It isn't personal."`),
            AFF("viktor", -1, "Offered to walk with me") ])
        ] } ]),
    OPT(`"Going to the bonfire?"`, { when: (s) => s.day <= 4, steps: [
      SAY("viktor", `"Friday. Fire on a beach, at night, with the tide coming in at ten." He checks the compass. "I'll be there."`) ] })
  ] }
], FW("viktor"));

TALK("viktor", "bonfire", [
  NAR(`Viktor is standing at the very edge of the firelight, where the sand turns cold, as if he had come to look at the fire rather than to be at it.`, { when: BONF_ON }),
  SAY("viktor", `"Fires make people say things. The Glasshollow beacon, eighty-two. Twelve round the fire at midnight. Eleven at the count at one. Nobody saw anyone leave the light."`, { when: BONF_ON }),
  Object.assign(LEARN("viktor_12"), { when: BONF_ON }),
  { when: BONF_ON, flag: "viktor_case_glasshollow" },
  NAR(`Viktor's boots are wet to the ankle and there is ash on his sleeve. He has, it seems, walked the whole tide line since the fire went down.`, { when: NOT(BONF_ON) }),
  SAY("viktor", `"The tide line runs differently past the bonfire pit. I wanted to see it in the dark."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("viktor_x_walks_at_night"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Why tell me that now?"`, { when: BONF_ON, steps: [
      SAY("viktor", `"So you count the people round you." He looks at the fire. "That's all. Count them. Then enjoy it."`) ] }),
    OPT(`"Do you have to bring a murder to every party?"`, { when: BONF_ON, steps: [
      SAY("viktor", `"Mm." A long pause. "Only to the ones by water."`),
      NAR(`He goes back to the very edge of the light, where the sand turns cold, a step further than before.`),
      AFF("viktor", -1, "Mocked the case") ] }),
    OPT(`"Sit down, Viktor. Just for one song."`, { when: BONF_ON, steps: [
      NAR(`He looks at the log, then at you, and sits on the very end of it. He says nothing else, but he stays for the whole of the next song, and the one after.`),
      AFF("viktor", 1, "Got me to sit down") ] }),
    OPT(`"What's different about it?"`, { when: NOT(BONF_ON), steps: [
      SAY("viktor", `"Sand's coarser past the pit. Something comes in there that doesn't come in anywhere else. Shells, probably. I'll find out."`) ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("viktor", `"The harbormaster sells old charts. I'll be at the harbor."`) ] }),
    OPT("Leave him to it.")
  ] }
], FW("viktor"));

TALK("viktor", "town", [
  SAY("viktor", `"The harbormaster sells old charts." He has one rolled under his arm. "The coastline's wrong on it in interesting places."`, { when: AND(D(6), T(0, 1110)) }),
  Object.assign(LEARN("viktor_like_5"), { when: AND(D(6), T(0, 1110)) }),
  SAY("viktor", `"The Quillan lantern market, ninety. A stallholder sat down under his own awning at nine and was found at midnight, still sitting. Every lantern on his stall was lit."`, { when: MARKET_ON }),
  Object.assign(LEARN("viktor_12"), { when: MARKET_ON }),
  SAY("viktor", `"Nobody had seen him light them." He looks along the lanterns overhead, one by one. "Stay where there's people."`, { when: MARKET_ON }),
  { when: MARKET_ON, flag: "viktor_case_quillan" },
  SAY("viktor", `"Bought an old chart in town. The coastline's wrong on it in interesting places."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  Object.assign(LEARN("viktor_like_5"), { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"Show me where it's wrong."`, { when: NOT(MARKET_ON), steps: [
      NAR(`He unrolls the chart on the nearest flat surface and puts his finger on a bay that, on the old paper, is a headland. Then on a reef that isn't there at all.`),
      SAY("viktor", `"Either they were bad at it, or the coast moved. Coasts don't move."`),
      AFF("viktor", 1, "Wanted to see the chart"),
        { choice: [
          OPT(`"Leave it till tomorrow. Come and sit in the café and do nothing for once."`, [
            SAY("viktor", `"It's a nice day to walk the bay with it." He rolls the chart up. "Nobody should spend daylight in a café."`),
            LEARN("viktor_dislike_6"),
            AFF("viktor", -1, "Wanted me to waste the daylight") ]),
          OPT(`"So which was it?"`, [
            SAY("viktor", `"I'll walk the bay and find out." As if it were obvious. "Paper can't tell you. Feet can."`) ])
        ] } ] }),
    OPT(`"Walk the market with me."`, { when: MARKET_ON, steps: [
      NAR(`He does, half a step behind and to the left, the way a man walks who is used to keeping an eye on a whole street. He buys nothing, and remembers every stall.`),
      AFF("viktor", 1, "Walked the market with me"),
        { choice: [
          OPT(`"You really remember every stall?"`, [
            SAY("viktor", `"Thirty-one. Thirty-two, if the man with the eels counts. He moved twice."`) ]),
          OPT(`"Don't worry. There's staff all over the place tonight. Nothing's going to happen."`, [
            SAY("viktor", `"There were staff at Quillan. There always are."`),
            AFF("viktor", -1, "Said the staff had it covered") ])
        ] } ] }),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("viktor", `"The tide comes in fast at the cove in the afternoon. After that, the rock past the swing is an island. Tell people."`) ] }),
    OPT("Leave him to it.")
  ] }
], FW("viktor"));

TALK("viktor", "beach", [
  NAR(`Viktor is up on the black rocks of the headland, well above the swimmers, watching the tide come in as if it owed him money.`, { when: BEACH_ON }),
  NAR(`Viktor is coiling his rope, very neatly, one loop at a time.`, { when: NOT(BEACH_ON) }),
  SAY("viktor", `"Tide comes in here faster than it looks. Forty minutes from the rope swing to that rock being an island."`, { when: BEACH_ON }),
  SAY("viktor", `"Tide comes in at the cove faster than it looks. Forty minutes from the rope swing to the rock past it being an island."`, { when: NOT(BEACH_ON) }),
  SAY("viktor", `"The Brackwater Sound swimmers, seventy-four. Six swam out to a rock at noon, five swam back. The sixth was found on the rock at dusk. The rock had been under water since one."`, { when: BEACH_ON }),
  Object.assign(LEARN("viktor_12"), { when: BEACH_ON }),
  { when: BEACH_ON, flag: "viktor_case_brackwater" },
  { choice: [
    OPT(`"Should we tell the lifeguard?"`, { when: BEACH_ON, steps: [
      SAY("viktor", `"She knows." He nods at the tall chair. "She looked at the rock before she looked at anyone. That's how you can tell."`) ] }),
    OPT(`"Come and swim."`, { when: BEACH_ON, steps: [
      SAY("viktor", `"I've swum in colder. There's an ice sheet up north I worked on for a winter. This is a bath."`),
      LEARN("viktor_4"),
      SAY("viktor", `"But somebody should watch the rock. Go on. I'll watch it for you."`),
      NOTE("viktor", "Has worked a winter on an ice sheet up north; can sleep, and swim, anywhere."),
        { choice: [
          OPT(`"Who took you up there? Family?"`, [
            SAY("viktor", `"Go and swim." Very level. "The tide won't wait for my family history."`),
            LEARN("viktor_dislike_3"),
            AFF("viktor", -1, "Asked about my family") ]),
          OPT(`"Don't let it go anywhere, then."`, [
            SAY("viktor", `"Rocks don't go anywhere." He sits down on one. "Water does."`) ])
        ] } ] }),
    OPT(`"That's a story, Viktor. The sixth one probably just got cramp."`, { when: BEACH_ON, steps: [
      SAY("viktor", `"Probably." He does not look away from the rock. "Everybody says probably. Then nobody swims out to check the rock."`),
      AFF("viktor", -1, "Waved the case away") ] }),
    OPT(`"Weekly sheet tomorrow."`, [
      SAY("viktor", `"It'll be wrong by Tuesday." He goes back to the tide. "Most lists are."`) ])
  ] }
], FW("viktor"));

TALK("viktor", "week2", [
  SAY("viktor", `"The Monday sheet." A long pause. "I went down. I didn't play. That's how it works."`, { when: NOT(PRE8) }),
  Object.assign(LEARN("viktor_x_week1_down"), { when: NOT(PRE8) }),
  SAY("viktor", `"The sheet goes up at quarter to eight. I'll have gone down. I didn't play."`, { when: PRE8 }),
  SAY("viktor", `"Ed's taking people to the blowhole on Wednesday. I'll be there. Somebody should know where the rocks are."`, { when: NOT(EXPED_DONE) }),
  Object.assign(LEARN("ed_x_blowhole_expedition"), { when: NOT(EXPED_DONE) }),
  SAY("viktor", `"The blowhole went off on time. Ed went closer than he said he would. He always does."`, { when: AND(EXPED_DONE, NOT(SC("ed_exped1"))) }),
  SAY("viktor", `"You had hold of Ed at the blowhole. That's the right place to have him."`, { when: AND(SC("ed_exped1"), F("ed_exp1_safe")) }),
  SAY("viktor", `"Ed's knee will heal. Next time somebody should be holding something."`, { when: AND(SC("ed_exped1"), F("ed_exp1_graze")) }),
  SAY("viktor", `"You kept Ed off the ledge. He'll find another one. They always do."`, { when: AND(SC("ed_exped1"), NF("ed_exp1_safe"), NF("ed_exp1_graze")) }),
  { choice: [
    OPT(`"You're looking out for him."`, [
      SAY("viktor", `"I'm looking at the rocks." He checks the compass. "He happens to be on them."`),
      LEARN("viktor_x_looks_out_for_ed"),
      AFF("viktor", 1, "Noticed"),
        { choice: [
          OPT(`"Ask Professor Ashdown to come along. Then it's official and you can stop worrying."`, [
            SAY("viktor", `"Ashdown would bring a form. Forms don't know where the rocks are."`),
            AFF("viktor", -1, "Wanted to make it official") ]),
          OPT(`"Same thing, really."`, [
            SAY("viktor", `"Not the same." He checks the compass. "Close."`) ])
        ] } ]),
    OPT(`"How's the map coming?"`, { when: KN("viktor_2"), steps: [
      SAY("viktor", `"Better than theirs." Not a boast; a measurement. "Not finished. Islands aren't."`), LEARN("viktor_2") ] }),
    OPT(`"What's coming up?"`, [
      SAY("viktor", (s) => UP(s) ? `"${CAP(UP(s).t)}. And the tide, which moves every day. Remember that."` : `"The tide. It moves every day. That's the only timetable I keep."`) ])
  ] }
], FW("viktor"));

TALK("viktor", "tod", [
  SAY("viktor", `"There was a fire at the east end after midnight." He says it to the horizon. "I saw it from the headland."`),
  SAY("viktor", `"You were at it." It isn't a question. "Nobody went in the sea. Good."`),
  TELL("viktor", "rowan_x_at_truth_or_dare"),
  { choice: [
    OPT(`"What were you doing on the headland at midnight?"`, [
      SAY("viktor", `"Walking. Daylight only is a rule for people who can't see in the dark. It was clear. You could see the reef."`), LEARN("viktor_x_walks_at_night"),
        { choice: [
          OPT(`"See anything on the reef?"`, [
            SAY("viktor", `"Water. Moving where it should. That's what you want to see."`) ]),
          OPT(`"You must be wiped out. Sleep in today. I'll tell them you're sick at lunch."`, [
            SAY("viktor", `"Sleep in." As if you'd suggested burning money. "It's clear till four. I'm not spending it in a bunk."`),
            AFF("viktor", -1, "Told me to sleep through the daylight") ])
        ] } ]),
    OPT(`"You were watching us from the headland? That's a bit creepy."`, [
      SAY("viktor", `"I was watching the tide." Flat. "You were in front of it."`),
      AFF("viktor", -1, "Called me creepy") ]),
    OPT(`"Fiona would have asked you along."`, [
      SAY("viktor", `"She did." He checks the compass. "I don't do questions in a circle."`),
      LEARN("viktor_x_skipped_tod"),
      NOTE("viktor", "Was asked to Fiona's Truth or Dare and stayed away: \"I don't do questions in a circle.\"") ])
  ] },
  SAY("viktor", (s) => `"${CAP(UP(s).t)}. In case."`, { when: UPK() })
], FW("viktor"));

// ══════════ Sammy (Bungalow 6) ══════════
// Placements: Runde 1 gegen Fiona verloren („how fitting“); gegen Rowan ggf. in Runde 2 oder 3. Strang 43 (sf_stage) wird gelesen.
const S_ROWAN_WON = OR(AND(R2("sammy"), WON("placement_r2")), AND(R3("sammy"), WON("placement_r3")));
const S_ROWAN_LOST = OR(AND(R2("sammy"), NOT(WON("placement_r2"))), AND(R3("sammy"), NOT(WON("placement_r3"))));
// Rowan hat Sammys Satz zum gemeinsamen Spiel gleich danach gehört (pl2_sammy nach Runde 2, pl3_opp nach Runde 3)
const S_SEEN = OR(AND(R2("sammy"), SC("pl2_sammy")), AND(R3("sammy"), SC("pl3_opp")));
const SFS = (s) => s.vars["sf_stage"] || 0;
const P_SAMMY = [
  { when: UPK(), t: (s) => `"${CAP(UP(s).t)}." Low and slow, like a prophecy. Then, ordinary: "It's on the noticeboard. I just wanted to say it like that."` },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: `"Afternoons I'm usually in the student lounge. The corner with the bad lamp." Low: "It's very atmospheric."` },
  { when: (s) => s.minutes >= 1080 && s.minutes < 1260, t: `"Evenings I'm at the theater. They let me move chairs." Ordinary voice, quickly: "Mysteriously."` },
  { when: (s) => MT("fiona")(s) && SFS(s) < 3 && s.minutes >= 1080 && s.minutes < 1260, t: `"Fiona's in the Library after six." A pause. Ordinary: "I'm not following her. I just happen to know."` },
  // sf_stage 3/4 (43-sammy-fiona.js): erklärte Freunde
  { when: (s) => MT("fiona")(s) && SFS(s) >= 3 && s.minutes >= 1080 && s.minutes < 1260, t: `"My friend is in the Library after six." Ordinary, all of it, start to finish. "I don't need to say it. I just like how it sounds."` },
  { when: AFTN, t: `"Two people have asked about the coat today." Low, like a rising count. Ordinary: "One of them was Ed. He wanted to know if it floats."` },
  `"Somebody asked where I am on the board. I said," low and slow, "'Look down.'" Ordinary: "They looked at the floor. For quite a long time. I didn't know how to stop it."`,
  { when: DK("sammy"), t: `"I stopped a game today. The whole game. With one card." Ordinary, delighted: "He was so annoyed."` },
  { when: (s) => s.minutes >= 1260, t: `"Sleep well." Low. He listens to it go. Ordinary: "No. That's just a thing people say. It needs a bat in it, or something."` }
];
FWP.sammy = P_SAMMY;
FWL.sammy = [
  // Tobias' eingelöster Gefallen (talk_tobias_classes, sammy_dinner_promised): das Abendessen findet wirklich statt, wo Sammy abends sitzt (Lounge, Theater)
  ["fw_sammy_dinner", (s) => !!s.flags["sammy_dinner_promised"] && s.minutes >= 1050 && s.minutes < 1230 && !/town|street|market|harbor|beach/.test(s.location || ""), [
    NAR(`Sammy is having his dinner by himself: half a roll, out of a coat pocket, looking at nobody on purpose. You go over to the Mess and come back with two trays, and sit down next to him.`),
    SAY("sammy", `"The night sends me a guest." Low and slow. Then he sees the second tray. Ordinary: "Is that one mine? Is that the pie?"`),
    NAR(`It is the pie. For twenty minutes he forgets the voice completely. He tells you there were seven of them round the table at home, and that you had to ask for the potatoes three times before anybody heard, and that he got quite good at doing without potatoes.`),
    SAY("sammy", `"Did somebody ask you to?" He says it to the crust. "It's all right if they did. It was still dinner."`),
    { choice: [
      OPT(`"Tobias did. I stayed for the pie."`, [
        SAY("sammy", `"Tobias?" He thinks about that for a while. "He told me he hadn't noticed I was in the room." And low, very pleased: "He notices."`) ]),
      OPT(`"Does it matter?"`, [
        SAY("sammy", `"No," he says, surprised. "No, I don't think it does."`) ])
    ] },
    AFF("sammy", 1, "Ate dinner with me"), FEEL("sammy", "rowan", 1, "Sat with me at dinner"),
    NOTE("tobias", "You sat with Sammy at dinner, as you'd said you would. Paid."), { time: 19 }]],
  ["fw_sammy_cupwon", CUP_WON, [SAY("sammy", `"You won the Cup." Low and slow, like a curtain going up. Ordinary, all in a rush: "I said 'and so it ends' out loud when the last card went down, and it was COMPLETELY quiet, and Tobias pretended he didn't know me."`)]],
  ["fw_sammy_cup", CUP_IN, [SAY("sammy", `"I wrote you a line. For after the Cup. Number thirty-four." Low: "'The bracket forgets. The table does not.'" Ordinary: "It's supposed to be comforting. I can't tell if it is."`)]]
];

TALK("sammy", "post_placement", [
  NAR(`Sammy is standing at the corner of bungalow 6 in his long black coat, in the only strip of shade on the row, practicing looking out to sea.`),
  LEARN("sammy_1"),
  SAYA("sammy", `"Sammy Counts." Low and slow. "Nobody knows my deck."`),
  MET("sammy", "Sammy Counts"),
  SAY("sammy", `"You beat me. Earlier." Low; then, in his ordinary voice: "No, it's fine. It was a good game. I've written it down."`, { when: AND(S_ROWAN_WON, NOT(S_SEEN)) }),
  SAY("sammy", `"I've written our game down." Low; then, in his ordinary voice: "The losing part. It reads better than it played."`, { when: AND(S_ROWAN_WON, S_SEEN) }),
  Object.assign(LEARN("sammy_habit"), { when: S_ROWAN_WON }),
  SAY("sammy", `"I beat you." Still astonished, in his ordinary voice. "I keep saying it to myself. Is that allowed? It feels like it shouldn't be allowed."`, { when: AND(S_ROWAN_LOST, NOT(S_SEEN)) }),
  SAY("sammy", `"I'm still saying it to myself. That I beat you." Ordinary, a little sheepish. "Is that allowed? It feels like it shouldn't be allowed."`, { when: AND(S_ROWAN_LOST, S_SEEN) }),
  SAY("sammy", `"Fiona Blackwood beat me in round one. She said 'how fitting'." A pause. "I'm going to think about that for the rest of my life."`, { when: AND(NOT(S_ROWAN_WON), NOT(S_ROWAN_LOST)) }),
  Object.assign(LEARN("sammy_x_placement", "fiona_x_placement"), { when: AND(NOT(S_ROWAN_WON), NOT(S_ROWAN_LOST)) }),
  SAY("sammy", (s) => [`"And you went…" Ordinary, kindly. "It doesn't matter. Nobody remembers the first day. I'm counting on it."`, `"One win, you. One is a very mysterious number." He tries it low. "One."`, `"Two wins, you. That's good. That's —" low — "ominously good."`, `"Three, you." Ordinary, impressed. "People will remember you. I'm a bit jealous. Sorry."`][WINS(s)], { when: AND(NOT(S_ROWAN_WON), NOT(S_ROWAN_LOST)) }),
  TELL("sammy", "rowan_x_placement_record"),
  SAY("sammy", `"I'm in bungalow six. With Tobias and Dmitri." Ordinary: "Tobias has been very nice to me all day and I don't know why. Dmitri says he's been up since three. In the morning. On purpose."`),
  LEARN("sammy_x_dorm", "tobias_x_dorm", "dmitri_x_dorm"),
  SAY("sammy", `"I had a line ready for the end. Number twelve. 'The domes remember.'" He looks hopeful and slightly ill. "I didn't get to use it."`),
  { choice: [
    OPT(`"Use it on me."`, [
      SAY("sammy", `"…The domes remember." Low, slow, with a long look at the horizon. Then, at once, in the other voice: "Was that — did that work? You can say."`),
      LEARN("sammy_4", "sammy_habit"),
      AFF("sammy", 2, "Let me use the line"),
      NOTE("sammy", "Keeps a small notebook of mysterious things to say, numbered."),
      { choice: [
        OPT(`"It worked."`, [
          SAY("sammy", `"It WORKED." Much too loud, in the ordinary voice. Then, low, recovering: "…It worked. Good. Good."`) ]),
        OPT(`"Try it slower."`, [
          NAR(`He tries it slower. Then slower still. On the third go a gull lands on the roof of bungalow six and looks at him, and he loses his nerve entirely.`),
          SAY("sammy", `"The gull knows." Ordinary. "The gull always knows."`) ])
      ] } ]),
    OPT(`"Number twelve?"`, [
      SAY("sammy", `"There's a — I keep a list." He pats the coat. "Not a list. A dossier. Of — things. Forget I said 'list'."`), LEARN("sammy_4"),
      SAY("sammy", `"The coat took four months. I chose it in February." Ordinary, earnest. "I've never stuck with anything for four months before. So I'm keeping it on."`, { when: NOT(KN("sammy_x_coat_planned")) }),
      SAY("sammy", `"The coat's in there too. Under 'commitments'." Ordinary, earnest. "It's still the only thing I've stuck with. So it stays on."`, { when: KN("sammy_x_coat_planned") }),
      LEARN("sammy_x_coat_planned") ]),
    OPT(`Laugh. "'The domes remember'? Seriously?"`, [
      ME(`"'The domes remember'? Seriously?"`),
      NAR(`You laugh before you can stop it. He hears exactly which kind of laugh it is.`),
      SAY("sammy", `"…No. Not seriously." The ordinary voice, very small. He puts the line away somewhere inside the coat. "I'll work on it."`),
      LEARN("sammy_dislike_1"),
      AFF("sammy", -2, "Laughed at my line") ]),
    OPT(`"Isn't it hot in that coat?"`, [
      SAY("sammy", `"Yes." Low and grave. Then, ordinary and honest: "So hot. I've brought talc. Please don't tell anyone about the talc."`, { when: NOT(KN("sammy_x_talc")) }),
      SAY("sammy", `"Yes." Low and grave. Then, ordinary and honest: "So hot. The talc is doing its best. You're still the only one who knows about the talc."`, { when: KN("sammy_x_talc") }),
      LEARN("sammy_x_talc"),
      AFF("sammy", 1, "Didn't laugh at the coat") ])
  ] },
  SAY("sammy", `"Supper at six." Low. "I'll be the last to arrive." Ordinary: "Or the first. Whichever's less awkward."`)
], [
  SAY("sammy", `"The domes remember." Low. Then, ordinary: "Sorry. Practicing."`)
]);

TALK("sammy", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("sammy", `"Supper." Low and ominous. "I'm going to go in last, so people look up." Ordinary: "Or first. Whichever's less awkward."`, { alias: AL.sammy }),
  { jump: "end" },
  { label: "after" },
  NAR(`Sammy is sitting very straight on the steps of bungalow 6. There is a damp patch of stew on his coat sleeve, and he has decided, visibly, not to mention it.`),
  SAY("sammy", (s) => s.flags["supper_quiet_end"]
    ? `"Thank you for sitting at our end. People don't, usually." A pause. "It's the coat. Or Tobias. Mostly the coat."`
    : `"'Did that sound deliberate?' I said that. Out loud. To nineteen people." He hides his face in his sleeve, then remembers the stew.`),
    Object.assign(LEARN("sammy_habit"), { when: (s) => !s.flags["supper_quiet_end"] }),
  { choice: [
    OPT(`"It sounded deliberate."`, [
      SAY("sammy", `"…Really?" The ordinary voice, quite high and quite pleased. Then, recovering, low: "Good. Good."`),
      AFF("sammy", 1, "Said it worked") ]),
    OPT(`"You're quite cute when you brood, you know."`, [
      SAY("sammy", `"I'm not —" Ordinary, appalled. Then low, with enormous effort: "Brooding is not cute. Brooding is a warning."`),
      NAR(`He turns his face to the sea so that you will not see it go red. It goes red anyway.`),
      LEARN("sammy_dislike_6"),
      AFF("sammy", -1, "Called my brooding cute") ]),
    OPT(`"Your coat's got stew on it."`, [
      SAY("sammy", `"I know." Very quietly. "It's part of the look now."`) ]),
    OPT(`"Walk up to the board with us tomorrow? Quarter to eight."`, [
      SAY("sammy", `"With — with you?" He looks honestly startled to be asked. "Without me having to ask? Yes. Yes, please."`),
      SAY("sammy", `"I'll walk slightly behind." Low. "For the look of it." Ordinary: "And so I can see where we're going."`),
      LEARN("sammy_like_3"),
      AFF("sammy", 2, "Asked me along"),
        { choice: [
          OPT(`"Ha! Slightly behind. You're hilarious, Sammy."`, [
            SAY("sammy", `"…Was it funny?" Ordinary, and quite small. "I wasn't doing a bit. I meant it."`),
            LEARN("sammy_dislike_1"),
            AFF("sammy", -1, "Laughed at me") ]),
          OPT(`"Slightly behind is fine."`, [
            SAY("sammy", `"Good." Low. A pause. Ordinary: "Thank you for not asking why."`) ])
        ] } ])
  ] },
  { label: "end" }
], [
  SAY("sammy", `"Goodnight." Low and slow. A pause. "…Goodnight's too ordinary. I'll think of something."`)
]);

TALK("sammy", "day2", [
  ...PREB(PRE2),
  SAY("sammy", `"I'm on the board. Near the bottom. In the dark part." A pause; then, ordinary: "It's not dark. It's just the bottom. But I've decided it's dark."`),
  SAY("sammy", (s) => `"${CAP(UP(s).t)}." Low, like an omen. Ordinary: "Sorry. It's just the timetable."`, { when: UPK() }),
  SAY("sammy", `"Do people talk about me at breakfast? You don't have to say. A rough number would be fine."`),
  LEARN("sammy_8"),
  { choice: [
    OPT(`"Three, at least."`, [
      SAY("sammy", `"Three." He says it very quietly, as if it might break. "Three's a lot. Three's a coven."`),
      AFF("sammy", 1, "Gave me a number") ]),
    OPT(`"Honestly? Not yet."`, [
      SAY("sammy", `"Not yet." He nods slowly. "'Not yet' is ominous. I'll take 'not yet'."`) ]),
    OPT(`"Why would anybody talk about you?"`, [
      SAY("sammy", `"…No. Right. Of course." The ordinary voice, quite flat.`),
      NAR(`He looks at the board as if it were a very long way off.`),
      AFF("sammy", -2, "Said nobody would talk about me") ]),
    OPT(`"Who are you going to challenge?"`, [
      SAY("sammy", `"Somebody who won't see it coming." Low. A pause. Ordinary: "Probably Ed. Ed never sees anything coming. He likes it."`),
        { choice: [
          OPT(`"Ed would love that."`, [
            SAY("sammy", `"He would." Low, with a slow nod. Ordinary: "That's what makes it hard to be mysterious at him."`) ]),
          OPT(`"Oh, Ed's perfect — no, wait, let me guess the rest. You open with something spooky, and then…"`, [
            NAR(`He waits, very politely, for you to finish.`),
            SAY("sammy", `"That wasn't what I was going to say." A pause. "It's fine. It was a long one anyway."`),
            LEARN("sammy_dislike_3"),
            AFF("sammy", -1, "Talked over me") ])
        ] } ]),
    OPT(`"How was orientation?"`, { when: (s) => s.minutes >= 600, steps: [
      SAY("sammy", `"Long." Low. "The lights went off for the slides, and for nine minutes nobody could see me." Ordinary: "It was the best part."`) ] }),
    OPT(`"You could just say hello to people."`, [
      SAY("sammy", `"Just — hello?" He looks honestly frightened. "Then they'd know me. That's the opposite of the plan."`) ])
  ] }
], FW("sammy"), [
  SAY("sammy", `"The board turns over at quarter to eight." Low and slow. "Names will rise." Ordinary: "And fall. Mostly fall, at the bottom."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (Board, „redet man beim Frühstück über mich?“) spielt auf dem Quad
STORY.talkHome.sammy_day2 = ["quad"];
TALK("sammy", "day2@cafeteria", [
  HERE("sammy", `In the Mess, after lunch, {n} sits at the very end of the gray table in his long black coat, in the one strip of shadow the hanging banners leave.`),
  SAY("sammy", `"I moved three times," low and slow, "until I found… the dark seat." Ordinary: "It's not dark. It's under the banner. But it counts."`),
  SAY("sammy", `"I had the Chef's Gamble." Low, like a man who has seen things. Ordinary: "It was fish. Apparently it's always fish. The gamble is whether you notice."`),
  { choice: [
    OPT(`"Aren't you boiling in that coat? You could leave it on the bench."`, [
      SAY("sammy", `"The coat stays." Low. Then, ordinary, and a little hurt: "Everybody asks that. It's part of it. That's the whole point of it."`),
      AFF("sammy", -1, "Asked me to take the coat off") ]),
    OPT(`"Is there room in the shadow for two?"`, [
      NAR(`He looks at you as if nobody had ever asked him that, which may be true. Then he moves along an inch, very solemnly.`),
      SAY("sammy", `"There is now." Low. A pause. Ordinary, quickly: "Sit. Please. Sorry. Sit."`),
      AFF("sammy", 1, "Asked to sit with me"),
      NOTE("sammy", "Always finds the one shadowy seat in a room, and lights up when somebody asks to share it.") ]),
    OPT(`"What do you make of Tavita?"`, [
      SAY("sammy", `"He counts us." Low. "Like a shepherd. Or a… ferryman." A pause. Ordinary: "A nice ferryman. Don't tell him I said ferryman."`) ])
  ] }
], [
  SAY("sammy", `"Twenty to two." Low and slow, like a bell. Ordinary: "It's on Tavita's list. I just wanted to say it like that."`)
]);
TALK("sammy", "day2@gym", [
  HERE("sammy", `In the shade by the gym wall, {n} stands very straight in his long black coat while everybody else lies flat on the concrete, as if the coat had decided it was above lying down.`),
  SAY("sammy", `"I did the plank." Low. "In the coat." Ordinary: "Coach Delgado looked at me for a really long time. I think it went well?"`),
  SAY("sammy", `"Nurse Moreau's eye chart is made of card symbols." Low and slow: "The bottom line… cannot be read." Ordinary: "It's just very small. But I'm going to say it the other way."`),
  { choice: [
    OPT(`"Did your arms shake?"`, [
      SAY("sammy", `"Inside the coat," low, "nobody can tell." Ordinary: "They shook SO much."`) ]),
    OPT(`"The bottom line's the best one. Nobody knows what it says."`, [
      SAY("sammy", `"Nobody." Low, delighted. Then, ordinary, as if you'd handed him something: "That's exactly it. You get it. You get the bottom line."`),
      AFF("sammy", 1, "Got the bottom line") ]),
    OPT(`"Want to do a practice plank now, so you're ready for next week?"`, [
      SAY("sammy", `"…Now?" He looks at the concrete as if it were a long way down. Ordinary: "I'd rather not, sorry. I've only just stopped. I'm still recovering in here."`),
      AFF("sammy", -1, "Wanted me to plank again") ])
  ] }
], [
  SAY("sammy", `"The greenhouse." Low. "Where things grow… in the steam." Ordinary: "It's just plants. I'm looking forward to it."`)
]);
TALK("sammy", "day2@student_lounge", [
  HERE("sammy", `In the student lounge, in the corner where the lamp flickers, {n} sits very upright on a sofa much too soft for sitting upright on, his coat spread round him like spilled ink.`),
  SAY("sammy", `"This is my corner." Low and slow. "The lamp… knows things." Ordinary: "It's got a loose wire. I asked them not to fix it."`),
  SAY("sammy", `"Somebody's been asleep under a jacket over there since I came in." Low: "I think he lives here." Ordinary: "I'm a bit jealous."`),
  { choice: [
    OPT(`"It suits you, this corner."`, [
      SAY("sammy", `"It does, doesn't it." Low, pleased all the way through. Ordinary: "I tried three corners. This was the only one that tried back."`),
      AFF("sammy", 1, "Said the corner suits me"),
      NOTE("sammy", "Has claimed the corner of the student lounge with the flickering lamp, and asked for the lamp not to be fixed.") ]),
    OPT(`Reach over and tighten the flickering bulb for him.`, [
      NAR(`The lamp steadies at once into an ordinary, even, yellow light. The corner becomes a corner.`),
      SAY("sammy", `"Oh." Ordinary, very small. "Thank you." He looks at it as if a friend had stopped speaking to him.`),
      AFF("sammy", -1, "Fixed my lamp") ]),
    OPT(`"Who's the one under the jacket?"`, [
      SAY("sammy", `"Nobody knows." Low. A pause. Ordinary, wistful: "Which is the dream, honestly."`) ])
  ] }
], [
  SAY("sammy", `The lamp flickers. "It agrees," says Sammy, low. Ordinary: "It's the wire."`)
]);
TALK("sammy", "day2@" + "theatre", [   // Ort zusammengesetzt: tools/us_spelling.py hielte "day2@theatre" für Text (Ort heißt theatre)
  HERE("sammy", `In the Little Theater the house lights are down and a single ghost light burns on its stand at center stage. {n} is in the wings, carrying a chair across the dark very slowly, as if it mattered enormously.`),
  SAY("sammy", `"They let me move chairs." Low and slow. "Mysteriously." Ordinary: "The lighting man said 'put it anywhere', so I'm choosing very carefully."`),
  SAY("sammy", `"The ghost light stays on all night, so the theater's never really dark." Low: "For the ghosts." Ordinary: "It's so nobody falls off the stage. But I prefer the ghosts."`),
  { choice: [
    OPT(`Take the other end of the chair and help him carry it.`, [
      NAR(`Between you, the chair crosses the stage like something in a procession. He sets it down, steps back, and moves it a hand's width to the left.`),
      SAY("sammy", `"Perfect." Low. Ordinary: "It's exactly where it was before. It FEELS different, though. That's what it's all about."`),
      AFF("sammy", 1, "Carried the chair with me"),
      NOTE("sammy", "Helps out in the Little Theater in the evenings, moving chairs, and takes great care over where each one goes.") ]),
    OPT(`"You look really cute, creeping about with that chair."`, [
      SAY("sammy", `"…Cute." He puts the chair down. Low, wounded: "I was going for… ominous." Ordinary: "It's fine. It's a lighting problem."`),
      AFF("sammy", -1, "Called me cute") ]),
    OPT(`"Would you ever want to be up there? On stage?"`, [
      SAY("sammy", `"No." Low. "Beside it. In the dark part." Ordinary: "Where you can see everybody. And everything goes exactly when you say."`) ])
  ] }
], [
  SAY("sammy", `"Another chair." Low and slow. "The night is long." Ordinary: "There are about three hundred of them."`)
]);
TALK("sammy", "day2@commons_beach", [
  HERE("sammy", `On the porch of bungalow 6, {n} leans on the rail in his long black coat, a silhouette against the last of the light, quite obviously hoping somebody on the row will notice.`),
  SAY("sammy", `"Good evening." Low and slow. A long pause. Ordinary: "Was that too much? I've been working on it since supper."`),
  SAY("sammy", `"Dmitri's on the step. He says the night is the part he recommends." Low: "We're… allies." Ordinary: "He hasn't agreed to that yet."`),
  { choice: [
    OPT(`"What were the other versions?"`, [
      SAY("sammy", `"'Evening falls.' 'The day is spent.'" Low, counting them off. Ordinary: "And 'hello'. 'Hello' was the backup."`) ]),
    OPT(`"Honestly? Just say 'hi'. People like 'hi'."`, [
      SAY("sammy", `"…'Hi.'" He tries it. It falls off the porch and lies there. Ordinary, deflated: "It doesn't DO anything. It just sits there."`),
      AFF("sammy", -1, "Told me to just say hi") ]),
    OPT(`Lean on the rail beside him and look mysterious too.`, [
      NAR(`You lean. You look out at the dark. For a while there are two silhouettes on the porch of bungalow 6 instead of one.`),
      SAY("sammy", `"Two silhouettes." Low, and moved. Ordinary: "That's so much better than one."`),
      AFF("sammy", 1, "Stood at the rail with me") ])
  ] }
], [
  SAY("sammy", `"Good evening." Low. A pause. Ordinary: "Second time's better, isn't it? Be honest."`)
]);

TALK("sammy", "classes", [
  ...PREB(PRE3),
  SAY("sammy", `"Crew work starts tomorrow. We're to bring a plan of a room for an event. I handed mine in this morning, a day early. One door and a candle." A pause. "She wrote 'fire code' in the margin. Twice."`, { when: D(3) }),
  SAY("sammy", `"Crew work today. Chair plans. Cable runs." Low: "It was very dark backstage." Ordinary voice, a little guilty: "It was a normal amount of dark, really. I liked it. Don't tell anyone. It's not mysterious."`, { when: NOT(D(3)) }),
  Object.assign(LEARN("sammy_10"), { when: NOT(D(3)) }),
  { choice: [
    OPT(`"What's in the other notebook?"`, { when: KN("sammy_4"), steps: [
      SAY("sammy", `"The — which other —" He gives up at once. "Events. Ones I want to stage. A final at midnight under the observatory dome. A ladder night lit only by the holograms."`),
      SAY("sammy", `"Every one timed to the second. Nobody's going to forget them. That's the idea."`),
      LEARN("sammy_9"),
      AFF("sammy", 2, "Asked about the events"),
      NOTE("sammy", "Keeps a second notebook of events he wants to stage: a final at midnight under the observatory dome, a ladder night lit only by the holograms.") ] }),
    OPT(`"You're good at that, I bet."`, { when: NOT(D(3)), steps: [
      SAY("sammy", `"Don't." Very quietly. "It's true, but don't tell anyone."`),
      LEARN("sammy_10"),
      NOTE("sammy", "Is good at the unglamorous side of crew work, chair plans and cable runs, and hides it because it isn't mysterious.") ] }),
    OPT(`"Fire code is a fair point."`, { when: D(3), steps: [
      SAY("sammy", `"Fire code ruins everything." Low and grave. Then, ordinary: "No, it's — it's a fair point. I'll add a second door. A secret one."`),
        { choice: [
          OPT(`"Read me the plan! Go on, out loud. The bit with the candle."`, [
            SAY("sammy", `"Out —" He closes the notebook over his thumb. "It's not for out loud. It's for later."`),
            LEARN("sammy_dislike_2"),
            AFF("sammy", -1, "Wanted the notebook read out") ]),
          OPT(`"Secret doors don't count for fire code."`, [
            SAY("sammy", `"They count for atmosphere." Low and certain. Ordinary: "I'll ask her which one counts more."`) ])
        ] } ] }),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("sammy", `"The theater club has a stall." Low. "I'm going to stand near it until somebody notices." Ordinary: "I might have to say something."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("sammy", `"Fire. Darkness. A ghost story at twenty to ten." He breathes in. "It's the most me evening there has ever been."`) ] })
  ] }
], FW("sammy"), [
  SAY("sammy", `"First lesson. Twenty to nine." Low. "I've been ready since seven." Ordinary: "I've been ready since six, really."`)
]);

TALK("sammy", "club_fair", [
  SAY("sammy", `"I walked behind Fiona round the whole fair. Ten steps behind. Exactly ten." A pause. "I counted them so she wouldn't have to."`, { when: (s) => SFS(s) >= 1 }),
  Object.assign(LEARN("sammy_x_follows_fiona"), { when: (s) => SFS(s) >= 1 }),
  SAY("sammy", `"The theater girl said I have 'a villain's silhouette'." He says it the way other people read a good review. "Nobody's ever said I had a silhouette."`, { when: (s) => SFS(s) < 1 }),
  SAY("sammy", `"I signed the theater club. And the stage crew. One of those is mysterious, and one of them is where they need people."`),
  LEARN("sammy_x_clubs"),
  { choice: [
    OPT(`"You'd make a good villain."`, [
      SAY("sammy", `"Do you think?" The ordinary voice. Then, low, with a slow turn of the head: "…I would make a very good villain."`),
      SAY("sammy", `"That one landed. I felt it land."`),
      AFF("sammy", 1, "Called me a good villain"),
        { choice: [
          OPT(`"I felt it too."`, [
            SAY("sammy", `"Good." Low. Then, ordinary, very pleased: "Good."`) ]),
          OPT(`"Fiona's the real villain round here, though. All that black and the churchyard talk."`, [
            SAY("sammy", `"She's not a villain." Ordinary, quick, and quite firm. "She's just Fiona. Don't."`),
            LEARN("sammy_dislike_5"),
            AFF("sammy", -1, "Joked about Fiona") ])
        ] } ]),
    OPT(`"You'd be good on the crew, too."`, [
      SAY("sammy", `"Don't —" Very quietly. "Don't tell anyone that. It's true, but don't."`),
      LEARN("sammy_10"),
      NOTE("sammy", "Is good at the unglamorous side of crew work, chair plans and cable runs, and hides it because it isn't mysterious.") ]),
    OPT(`"Going to the bonfire on Friday?"`, { when: (s) => s.day <= 4, steps: [
      SAY("sammy", `"I'm going to stand at the edge of the light." Low. "Where the figure at the edge of the light always stands." Ordinary: "Is that a cliché? It might be a cliché."`) ] })
  ] }
], FW("sammy"));

const S_IN = AND(BONF_ON, T(1300, 1440));
TALK("sammy", "bonfire", [
  NAR(`Sammy is standing at the exact edge of the firelight, in the coat, being mysterious at nobody. He looks enormously relieved to see you.`, { when: AND(BONF_ON, NOT(S_IN)) }),
  SAY("sammy", `"I came straight from the theater." Low. "Out of the dark." Ordinary: "There's a lamp on the path the whole way. But I kept my eyes shut for some of it."`, { when: AND(BONF_ON, T(0, 1200)) }),
  // ab 21:40 (bf_ghost) sitzt er bei Fiona, nicht mehr am Rand
  NAR(`Sammy has come in from the edge of the firelight. He is one log closer than the last time anybody looked, his hands on his knees and his eyes on Fiona.`, { when: S_IN }),
  SAY("sammy", `"I'm in the light." Barely a whisper, and entirely ordinary. "It's very bright in here. I keep forgetting to loom."`, { when: S_IN }),
  SAY("sammy", `"I've been standing here for an hour. Nobody's asked who the figure at the edge of the light is." Ordinary: "Should I move closer? About a foot?"`, { when: AND(BONF_ON, T(1200, 1300)) }),
  NAR(`Sammy's coat smells of woodsmoke, and he seems, on the whole, pleased about it.`, { when: NOT(BONF_ON) }),
  SAY("sammy", `"Fiona's ghost story had a proper ending. Ghost stories never have proper endings. I forgot to breathe. So did Tobias. I saw."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"That's a good seat."`, { when: S_IN, steps: [
      SAY("sammy", `"It's the best seat." Then, with hardly any voice at all: "It took me three moves. I told everybody it was the smoke."`),
      AFF("sammy", 1, "Noticed where I was sitting") ] }),
    OPT("Leave him to it.", { when: S_IN }),
    OPT(`"Come and sit by the fire."`, { when: AND(BONF_ON, NOT(S_IN)), steps: [
      SAY("sammy", `"In the light?" As if you had suggested he walk into the sea. Then: "…Okay. Just for one song."`),
      NAR(`He sits. He stays for four songs, and sings, very quietly, on the last one.`),
      AFF("sammy", 2, "Brought me into the light") ] }),
    OPT(`"Who's the figure at the edge of the light?"`, { when: AND(BONF_ON, NOT(S_IN)), steps: [
      SAY("sammy", `"Nobody knows." Low, slow and delighted. Then: "…Thank you for asking. That was the whole point."`),
      AFF("sammy", 1, "Asked") ] }),
    OPT(`"You'll tell a story like that one day."`, { when: NOT(BONF_ON), steps: [
      SAY("sammy", `"I've started one." He pats the coat. "It has a door in it. Doors are important."`) ] }),
    OPT(`"Tobias forgot to breathe?"`, { when: NOT(BONF_ON), steps: [
      SAY("sammy", `"Don't tell him I saw." Ordinary voice, very fast. "He's very nice to me. I'd like it to stay that way."`), LEARN("tobias_2") ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("sammy", `"For the Night Market." Low. "Lanterns. Smoke. Stalls that might be antiques." Ordinary: "I'm taking the eleven o'clock cart so I'm not too early for the dark."`) ] })
  ] }
], FW("sammy"));

TALK("sammy", "town", [
  SAY("sammy", `"The Night Market's tonight. Lanterns. Smoke. Stalls that might be antiques." Low and slow, as if reading it off a poster. "It's the most me place I've ever heard of."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("sammy", `"Paper lanterns. Smoke from a dozen grills. Cards in languages nobody can read." He breathes it in. "I could live here. In the dark bit by the tent."`, { when: MARKET_ON }),
  SAY("sammy", `"I keep my candle in a jam jar. From the kitchen. It's a coincidence."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  Object.assign(LEARN("sammy_x_fiona_jar"), { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"A coincidence with what?"`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))), steps: [
      SAY("sammy", `"With nothing." Much too fast. "They had a lot of jars."`),
        { choice: [
          OPT(`"With Fiona's candle, you mean? That's sweet, Sammy."`, [
            SAY("sammy", `"It's not sweet." Ordinary, and very red. Then, low: "It's a coincidence. I said."`),
            AFF("sammy", -1, "Called it sweet") ]),
          OPT(`"Of course they did."`, [
            SAY("sammy", `"Lots of jars." He nods, relieved. "Hundreds."`) ])
        ] } ] }),
    OPT(`"Want to walk the market together?"`, { when: OR(AND(D(6), T(0, 1110)), MARKET_ON), steps: [
      SAY("sammy", `"Together?" He seems honestly surprised to be asked. "Yes. Yes, please. I'll walk slightly behind you. For the look of it."`),
      AFF("sammy", 2, "Asked me along"),
        { choice: [
          OPT(`"Behind's fine. I'll do the talking."`, [
            SAY("sammy", `"Perfect." Low. "I'll do the looming."`) ]),
          OPT(`"No need to walk behind, Sammy. Nobody'll even notice you in this crowd."`, [
            SAY("sammy", `"No." Ordinary, very quietly. "I suppose they won't."`),
            NAR(`He walks beside you after all, and says very little for a while.`),
            AFF("sammy", -1, "Said nobody would notice me") ])
        ] } ] }),
    OPT(`"Did you buy anything else?"`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))), steps: [
      SAY("sammy", `"A candle. Black. For the jar. And some ordinary socks. Don't tell anyone about the socks."`) ] }),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("sammy", `"In the coat." Low and final. A pause. Ordinary: "I'll find a palm tree. Palm trees are very forgiving."`) ] })
  ] }
], FW("sammy"));

TALK("sammy", "beach", [
  ...PREB(PRE7),
  NAR(`Sammy is sitting in the shade of the leaning palm, in the coat, with his boots on, on a beach, at the height of the afternoon.`, { when: BEACH_ON }),
  NAR(`Sammy's coat is sandy to the knee, and for some reason he is carrying his boots.`, { when: NOT(BEACH_ON) }),
  SAY("sammy", `"I chose the coat before I knew about the weather here." A long pause. "I'm committed now."`),
  LEARN("sammy_1"),
  { choice: [
    OPT(`"It's a good coat, Sammy."`, [
      SAY("sammy", `"Is it?" The ordinary voice, quite high. "It's a great coat. I knew it was. Thank you."`),
      LEARN("sammy_like_4"),
      AFF("sammy", 1, "Liked the coat") ]),
    OPT(`"You could take it off for an hour."`, [
      SAY("sammy", `"Never." Low and grave. Then, rather faintly: "Maybe the boots."`),
      NAR(`He takes the boots off. It is clearly a very big step.`),
        { choice: [
          OPT(`"Want me to tell the lifeguard you're overheating? She'll find you a shady spot."`, [
            SAY("sammy", `"Don't." Low and fast. "I'm not overheating. I'm brooding. It looks similar."`),
            AFF("sammy", -1, "Wanted to tell the lifeguard about the heat") ]),
          OPT(`"That's a big step."`, [
            SAY("sammy", `"Giant." He wiggles his toes in the sand, then looks horrified at himself. "Don't tell anyone about the toes."`) ])
        ] } ]),
    OPT(`"You're sweating through it, Sammy. Just admit it's hot."`, [
      SAY("sammy", `"It's not hot." Low, and a drop of sweat runs off his chin as he says it. "It's… atmospheric."`),
      NAR(`He turns his collar up, which is exactly the wrong direction.`),
      LEARN("sammy_dislike_4"),
      AFF("sammy", -1, "Made me admit the heat") ]),
    OPT(`"Weekly sheet tomorrow."`, [
      SAY("sammy", `"Quarter to eight." Low. "I'll look for everyone else first." Ordinary: "Then me. If there's time."`) ])
  ] }
], FW("sammy"), [
  SAY("sammy", `"Beach Day." He is wearing the coat. "I've put talc in the pockets." Ordinary: "Please don't tell anyone about the talc."`)
]);

TALK("sammy", "week2", [
  ...PREB(PRE8),
  SAY("sammy", `"Fiona gave me a lesson on her porch. 'Look glad,' she said, at the end." A pause. "I've been practicing looking glad. It's harder than ominous."`, { when: (s) => SFS(s) >= 2 }),
  SAY("sammy", `"The Monday sheet's out. I went down two places, quietly. Nobody noticed." Ordinary: "That's — I mean, that's good. That's what I wanted."`, { when: (s) => SFS(s) < 2 }),
  Object.assign(LEARN("sammy_x_week1_down"), { when: (s) => SFS(s) < 2 }),
  SAY("sammy", `"I've got a new line. Number thirty-one. 'The second week is when they start to wonder.'" He looks at you, hopeful. "Are they wondering?"`),
  LEARN("sammy_4"),
  { choice: [
    OPT(`"They're wondering."`, [
      SAY("sammy", `"…Good." Low. Then, ordinary and very quiet: "Good. Thank you."`),
      AFF("sammy", 1, "Said they're wondering") ]),
    OPT(`"What's on this week?"`, [
      SAY("sammy", (s) => UP(s) ? `"${CAP(UP(s).t)}." Low. "Mark it." Ordinary: "I've marked it. In pencil, so I can be mysterious about it later."` : `"Theater most evenings. Ranked. Supper." Ordinary: "It's a very busy week for a figure in a coat."`) ]),
    OPT("Pull the line book out of his coat pocket and read number thirty-two aloud.", [
      NAR(`You get as far as "The" before he has it back, faster than you would have thought possible in that coat.`),
      SAY("sammy", `"Don't —" Ordinary, very fast. Then, not looking at you: "Please don't read it out. Ever. It isn't finished. It's never finished."`),
      LEARN("sammy_dislike_2"),
      AFF("sammy", -2, "Read my notebook aloud") ]),
    OPT(`"They'd like you without the act, too."`, [
      SAY("sammy", `"Without the —" He goes red to the ear cuff. "It's not an act. It's a — it's a work in progress."`) ])
  ] }
], FW("sammy"), [
  SAY("sammy", `"The sheet turns at quarter to eight." Low. "Some will rise." Ordinary: "I won't. That's fine."`)
]);

TALK("sammy", "tod", [
  SAY("sammy", `"About the log." Low and grave. "That was planned." Then, immediately, ordinary: "It wasn't planned. My ankle's purple."`),
  LEARN("sammy_x_fell_over_log"),
  { when: F("tod_pried_sammy"), jump: "cool" },
  SAY("sammy", `"You asked about the coat. And then you noticed. People don't usually get to the second part."`, { when: F("tod_asked_sammy") }),
  SAY("sammy", `"You dared me to be ordinary. In front of everyone." A pause. "I've never been so frightened. It was wonderful."`, { when: AND(F("tod_dared_sammy"), NOT(F("tod_asked_sammy"))) }),
  SAY("sammy", `"And you let me ask Fiona her question." Very quiet. "I've written it down. Not what she said. That I asked."`, { when: F("tod_sammy_asked_fiona") }),
  SAY("sammy", `"Fiona's secret. I'm not telling anyone. Ever. Not even the notebook."`, { when: AND(NOT(F("tod_sammy_asked_fiona")), NOT(F("tod_asked_sammy")), NOT(F("tod_dared_sammy"))) }),
  { choice: [
    OPT(`"You were good last night, Sammy."`, [
      SAY("sammy", `"…Was I?" The ordinary voice. Then, because he has decided to be brave: "Yes. I think I was. A bit."`),
      AFF("sammy", 1, "Said I was good") ]),
    OPT(`"The log thing was pretty funny, though."`, [
      SAY("sammy", `"…Funny." Ordinary and quiet. "Everyone laughed. I was hoping it was the good kind."`),
      AFF("sammy", -1, "Laughed about the log") ]),
    OPT(`"How's the ankle?"`, [
      SAY("sammy", `"Purple." Low and grave. "Like a bruise from beyond." He checks your face. "Too much?"`) ])
  ] },
  { jump: "done" },
  { label: "cool" },
  SAY("sammy", `"I'd rather not talk about last night." Quiet and ordinary, and not looking at you. "If that's all right."`),
  { label: "done" },
  SAY("sammy", (s) => `"${CAP(UP(s).t)}." Low. Ordinary: "Just so you know."`, { when: UPK() })
], FW("sammy"));

// ══════════ Tobias (Bungalow 6) ══════════
// Bilanz: 2–1 (Runde 1 gegen Ed gewonnen; Runde 2 gegen Rowan oder gegen Freya/Fiona; Runde 3 gewonnen bzw. nach 2–0 verloren).
const TB_R2_ROWAN = R2("tobias"), TB_BEAT_ROWAN = AND(R2("tobias"), NOT(WON("placement_r2")));
const TB_LOST_TO = (s) => (WON("placement_rana")(s) && s.vars["placement_r2"] === "freya") ? "the girl in lace" : "the girl with the book";
const P_TOBIAS = [
  { when: UPK(), t: (s) => `"${CAP(UP(s).t)}." A level look. "Thought you'd want it."` },
  { when: (s) => s.minutes >= 420 && s.minutes < 660, t: (s) => DOW(s) <= 4 && s.day >= 3 ? `"Laundry, before the bell. Them machines are free at this hour. Mostly."` : `"Laundry, mornings. Them machines are free before eleven. Mostly."` },
  { when: (s) => s.minutes >= 660 && s.minutes < 840, t: `"I'm at the gym, eleven till two, most days. Bag in the corner's mine till some bloke says different."` },
  { when: (s) => s.minutes >= 840 && s.minutes < 1080, t: `"Boathouse, afternoons. Saoirse lets you scrape them hulls. Pays in quiet."` },
  { when: (s) => s.minutes >= 1080, t: `"Quay, after dark. Boats coming in. Good place to think. Ain't nobody asks what about."` },
  { when: F("tobias_said_saltgate"), t: `"Warm." He squints at the sky. "Warmer than Saltgate. Ain't hard."` },
  `"Ladder's one long line, ain't it." Level. "Every mug thinks they're at the front."`,
  { when: (s) => MT("sammy")(s) && s.minutes >= 840 && s.minutes < 1080, t: `"Kid in the coat's in the lounge most afternoons. Ain't one for the sun. Keep an eye, if you're passing."` }
];

TALK("tobias", "post_placement", [
  NAR(`Down at the ferry dock, Tobias is sitting on a bollard with his hands in his pockets, watching two porters load the last of Rare Hall's trunks onto a cart.`),
  SAYA("tobias", `"Crowe. Tobias." A level look. "We ain't met. That's all right."`),
  MET("tobias", "Tobias Crowe"),
  SAY("tobias", `"Two and one. One of the one was you." A nod. "Fair game. You stop shaking once you've drawn. Ain't many do."`, { when: AND(TB_R2_ROWAN, WON("placement_r2"), NOT(SC("pl2_tobias"))) }),
  SAY("tobias", `"Two and one. One of the one was you." A nod. "Fair game. Said my bit by them bags."`, { when: AND(TB_R2_ROWAN, WON("placement_r2"), SC("pl2_tobias")) }),
  Object.assign(LEARN("tobias_x_placement"), { when: AND(TB_R2_ROWAN, WON("placement_r2")) }),
  Object.assign(TELL("tobias", "rowan_x_hands_shake"), { when: AND(TB_R2_ROWAN, WON("placement_r2")) }),
  SAY("tobias", `"Two and one. Beat the cowboy, beat you, never won the last." A shrug. "Should've quit while I was ahead. Never did."`, { when: TB_BEAT_ROWAN }),
  Object.assign(LEARN("tobias_x_placement"), { when: TB_BEAT_ROWAN }),
  SAY("tobias", (s) => `"Two and one. Beat the cowboy, never got past ${TB_LOST_TO(s)}, beat whoever was left." A shrug. "Middling. Suits me."`, { when: NOT(TB_R2_ROWAN) }),
  Object.assign(LEARN("tobias_x_placement"), { when: NOT(TB_R2_ROWAN) }),
  SAY("tobias", (s) => [`"You went none for three." No pity in it. "Then them lot have stopped watching you. Use it."`, `"You got one." A nod. "One ain't bad. Foot in the door."`, `"Two, you." A nod. "Fair."`, `"Three, you." A level look. "They'll be watching now. Mind them pockets."`][WINS(s)], { when: NOT(TB_R2_ROWAN) }),
  TELL("tobias", "rowan_x_placement_record"),
  SAY("tobias", `"That trunk." He nods at one with brass corners. "Eight hundred, easy. Lock's worth twelve. Posh, that. Not that I'm looking."`),
  LEARN("tobias_habit"),
  { choice: [
    OPT(`"You're definitely looking."`, [
      SAY("tobias", `"I'm always looking." Perfectly calm. "Ain't the same as shopping."`), LEARN("tobias_1"),
      SAY("tobias", `"Rare lot leave them trunks on a dock like nobody's ever taken one. Means nobody ever has. Must be dead nice."`),
        { choice: [
          OPT(`"Must be."`, [
            NAR(`He nods, once, as if you had agreed on a price.`) ]),
          OPT(`"Well, they've earned it, I suppose. Somebody in their family did."`, [
            SAY("tobias", `"Somebody did. Usually not them."`),
            LEARN("tobias_dislike_1"),
            AFF("tobias", -1, "Said the Rare lot earned it") ])
        ] } ]),
    OPT(`"Where are you from, Tobias?"`, { when: NF("tobias_said_saltgate"), steps: [
      SAY("tobias", `"Saltgate." A pause, while he decides what that costs. "Mill town. Greyer than this, and wetter. Ain't nobody leaves their trunks out."`),
      LEARN("tobias_x_saltgate"),
      { flag: "tobias_said_saltgate" } ] }),
    OPT(`"Like Saltgate?"`, { when: F("tobias_said_saltgate"), steps: [
      SAY("tobias", `"Greyer, Saltgate. And ain't nobody leaves their trunks out."`) ] }),
    OPT(`"How'd you break your nose?"`, { when: NOT(KN("tobias_x_boxing")), steps: [
      SAY("tobias", `"Boxing. Church club, back home." He touches the bent bridge of it, briefly. "Bloke called Dean. Good left. Better than mine."`),
      LEARN("tobias_x_boxing", "tobias_like_5"),
      NOTE("tobias", "Learned to box at a church club back home. The nose was a boy called Dean, who had a good left."),
      { choice: [
        OPT(`"Do you still box?"`, [
          SAY("tobias", `"Gym here's got a bag. Ain't seen it yet. Opens tomorrow."`),
            { choice: [
              OPT(`"Ask one of the staff to open it early for you. They'd do it for a student."`, [
                SAY("tobias", `"Rather not." Mild. "Staff are like the law. Open a door, they remember who asked."`),
                LEARN("tobias_dislike_3"),
                AFF("tobias", -1, "Wanted staff to let me in") ]),
              OPT(`"Show me a left sometime?"`, [
                SAY("tobias", `"Maybe." A level look at your hands. "Wrap them hands first. Knuckles don't grow back."`) ])
            ] } ]),
        OPT(`"Sounds like Dean earned it."`, [
          SAY("tobias", `"He did." Something that is nearly a smile. "Bought him a pie after, skint as I was. That's how you do it."`),
          AFF("tobias", 1, "Understood about Dean") ])
      ] } ] })
  ] },
  SAY("tobias", `"Bungalow six, me. Kid in the coat and the bloke in the blanket." He stands. "Supper. Six. Don't be last, yeah? Mama notices."`),
  LEARN("tobias_x_dorm", "sammy_x_dorm", "dmitri_x_dorm")
], [
  SAY("tobias", `"Still counting." He doesn't say what.`)
]);

TALK("tobias", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("tobias", `"Supper." He nods at the kitchen. "Smells right."`, { alias: AL.tobias }),
  { jump: "end" },
  { label: "after" },
  NAR(`Tobias is leaning on the post at the foot of bungalow 6's steps with a mug of tea in his fist, watching the row settle down for the night.`),
  SAY("tobias", `"Mama does tea dead right. Three sugars, no questions."`),
  LEARN("tobias_like_7"),
  SAY("tobias", `"Kid in the coat ain't a bad sort." Quietly. "Nobody's to mither him. I've said."`),
  LEARN("tobias_x_protects_sammy", "tobias_2"),
  // Gefallen aus der Partie auf der Veranda (chal_tobias, 46-isle-challenge.js) (O-035); eingelöst in der Stufe classes
  SAY("tobias", `"I owe you that favour." He drinks his tea. "Ain't forgot. Just ain't been asked yet."`, { when: F("tobias_owes_favor") }),
  SAY("tobias", `"And you owe me one." Level. "Ain't calling it in yet. When I do, it won't be nothing daft."`, { when: F("rowan_owes_tobias") }),
  { choice: [
    OPT(`"Said to whom?"`, [
      SAY("tobias", `"Whoever needed telling." He drinks his tea. "Ain't been nobody yet. Early days."`),
      NOTE("tobias", "Looks out for Sammy, quietly.") ]),
    OPT(`"Three sugars?"`, [
      SAY("tobias", `"Three." A level look. "Four's greedy. Two's for people who ain't never been cold."`),
      NOTE("tobias", "Takes his tea with three sugars."),
        { choice: [
          OPT(`"I'll pick you up a bag of sugar in town. Least I can do, you people don't get much."`, [
            SAY("tobias", `"I've got sugar." Level. "And now I've got 'you people' as well. Cheers."`),
            AFF("tobias", -1, "Made a speech of my sugar") ]),
          OPT(`"I've never been cold, then."`, [
            SAY("tobias", `"Lucky." He means it, and doesn't make anything of it. "Stay that way."`) ])
        ] } ]),
    OPT(`"If anyone bothers Sammy, I'll tell Ms. Kirishima."`, [
      SAY("tobias", `"Don't." Mild. "Staff fix things by writing them down. Then everybody knows who grassed, and the kid gets it twice."`),
      NAR(`He drinks his tea and looks at you a moment longer than he needs to.`),
      LEARN("tobias_dislike_4"),
      AFF("tobias", -1, "Wanted to tell staff") ]),
    OPT(`"What did you make of supper?"`, [
      SAY("tobias", `"Mama gave the girl with the bob a fourth helping. Never said a word about it." He nods slowly. "That's how you do it. No speech, no mithering."`),
      LEARN("tobias_dislike_5"),
      AFF("tobias", 1, "Noticed the same thing") ])
  ] },
  SAY("tobias", `"Night, Vance. Board's at quarter to eight. Don't run. Only mugs run to a board."`),
  { label: "end" }
], [
  SAY("tobias", `"Night, Vance."`)
]);

TALK("tobias", "day2", [
  ...PREB(PRE2),
  SAY("tobias", `"Bottom block on the board." He doesn't seem to mind. "Ain't nobody looks down. Handy."`),
  SAY("tobias", `"There's a speech at nine. Charter, they call it. Some bloke always reads the small print. Never me."`, { when: (s) => s.minutes < 540 }),
  SAY("tobias", `"Signed a paper this morning. Never looked at it, none of us. Except the rulebook girl. She read the lot, and signed last."`, { when: (s) => s.minutes >= 600 }),
  { choice: [
    OPT(`"What do you make of the place so far?"`, [
      SAY("tobias", `"Club for fat cats." Mild, not angry. "Said so to a bloke in a turtleneck. He said 'noted'." A pause. "Liked him for it."`),
      LEARN("tobias_4"),
      NOTE("tobias", "Calls the Academy 'a club for fat cats', and says so to the staff.") ]),
    OPT(`"The bottom's not so bad."`, [
      SAY("tobias", `"Bottom's where you start." He looks up the hill, toward the white tower. "Up's where they keep things. Posh things."`) ]),
    OPT(`"What's on today?"`, [
      SAY("tobias", (s) => UP(s) ? `"${CAP(UP(s).t)}. Then ranked. Then the gym, if it ain't shut."` : `"Ranked. Then the gym, if it ain't shut."`) ])
  ] }
], POOL("tobias", P_TOBIAS), [
  SAY("tobias", `"Board's at quarter to eight." He is already up, already dressed, already watching the path. "No rush. Ain't going anywhere."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (Board, Charta) spielt morgens in der Waschküche
STORY.talkHome.tobias_day2 = ["commons_laundry"];
TALK("tobias", "day2@quad", [
  HERE("tobias", `On the Quad, {n} sits on the rim of the fountain with his forearms on his knees, watching the gray collars scatter for the break as if he were keeping count for somebody.`),
  SAY("tobias", `"Break." A level look round. "Half of them lot's gone up to the Terraces. Other half's looking for shade."`),
  SAY("tobias", `"That job board. Green slips are town graft. Read a couple. Honest pay. Odd hours."`),
  { choice: [
    OPT(`"Thinking of taking one?"`, [
      SAY("tobias", `"Thinking." A pause. "Thinking's free."`) ]),
    OPT(`Sit down on the fountain rim beside him.`, [
      NAR(`He shifts over to make room, which he didn't need to. For a minute you both watch the Quad.`),
      SAY("tobias", `"Good spot, this." Level. "See every bloke who comes and goes."`),
      AFF("tobias", 1, "Sat with me at the fountain") ]),
    OPT(`"Cheer up. You look like somebody died."`, [
      SAY("tobias", `"Just my face." Level. A pause. "Had it a while. Ain't changing it."`),
      AFF("tobias", -1, "Told me to cheer up") ])
  ] }
], [
  SAY("tobias", `"Five past at the arena." He hasn't moved. "Plenty of time. Ain't nobody waiting."`)
]);
TALK("tobias", "day2@cafeteria", [
  HERE("tobias", `At the gray end of the Mess, {n} has finished his fish and laid the bones out along the rim of the plate, neat as the teeth of a comb.`),
  SAY("tobias", `"Free." He nods at the card by the till. "Council paid. Somebody always pays. Never the posh lot."`),
  SAY("tobias", `His eyes go to the raised end, where the white collars eat. "Their own salt, them lot." Level. "Down here we pass it."`),
  { choice: [
    OPT(`"You could go and sit up there today. Nobody's enforcing it."`, [
      SAY("tobias", `"Could." He doesn't move. "Rather eat with people who pass things. Posh lot don't."`),
      AFF("tobias", -1, "Said I could sit with the Tower") ]),
    OPT(`Pass him the salt before he asks for it.`, [
      NAR(`The corner of his mouth moves, about as far as it goes.`),
      SAY("tobias", `"There you are. Ain't no other way, down this end."`),
      AFF("tobias", 1, "Passed the salt"),
      NOTE("tobias", "Notices that the raised end of the Mess has its own salt; prefers the end where people pass things.") ]),
    OPT(`"Does it bother you? The raised end?"`, [
      SAY("tobias", `"No. Noticing it, that's all. Somebody should. Ain't nobody else bothers."`) ])
  ] }
], [
  SAY("tobias", `"Lab at twenty to two." He stacks his tray on Ed's. "Ed'll be late. Ain't never on time, that one."`)
]);
TALK("tobias", "day2@gym", [
  HERE("tobias", `In the shade outside the gym, {n} stands in the open doorway with his hands in his pockets, looking at the battered punch bags in the far corner the way other people look at a view.`),
  SAY("tobias", `"Found them." The bags. He prices them under his breath. "Leather. Forty, new. That one, twelve, dead cheap. Still does the job."`),
  SAY("tobias", `"Coach is all right." Level. "Never counted at us. Counted with us."`),
  { choice: [
    OPT(`"Go on, have a go. Nobody's in there."`, [
      SAY("tobias", `He shakes his head, once. "Ain't happening, with the nurse at the window. Not on a tour."`),
      AFF("tobias", -1, "Pushed me to have a go") ]),
    OPT(`Stand beside him and look at the bags too.`, [
      NAR(`You stand there. Nobody says anything. Somewhere behind you Nathan is explaining his arms to the whole wall.`),
      SAY("tobias", `"Good, that. Ain't everybody can just look."`),
      AFF("tobias", 1, "Stood and looked with me") ]),
    OPT(`"Open seven till ten, she said."`, [
      SAY("tobias", `"Seven." A pause. "I'll be early."`) ])
  ] }
], [
  SAY("tobias", `"Twelve, that one." He's still looking. "Worth more to the right bloke."`)
]);
TALK("tobias", "day2@boathouse", [
  HERE("tobias", `In the Boathouse, with the big doors open onto the slipway, {n} kneels beside an upturned dinghy, scraping old paint off its hull in long, even strokes.`),
  SAY("tobias", `"Saoirse said grab a scraper." He doesn't stop. "So I grabbed a scraper. Honest graft."`),
  SAY("tobias", `"Ain't nobody talks in here except the water." A long stroke. "Suits me."`),
  { choice: [
    OPT(`"Whose boat is it?"`, [
      SAY("tobias", `"Boathouse's. Name's half painted over." He nods at the bow. "Ain't readable yet. Will be, when it's done."`) ]),
    OPT(`"You should get paid for this. Ask her."`, [
      SAY("tobias", `The scraper stops. "Never asked for paying." A pause. "That ain't why."`),
      NAR(`He goes back to it, a shade harder than before.`),
      AFF("tobias", -1, "Wanted me to ask for money") ]),
    OPT(`Pick up the other scraper and take the other side of the hull.`, [
      NAR(`For a long while there is just the sound of two scrapers and the water slapping the slipway. Old blue paint comes away in curls.`),
      SAY("tobias", `"You've done this before."`), ME(`"No."`),
      SAY("tobias", `"Could've fooled me. Same time tomorrow, if you ain't busy."`),
      AFF("tobias", 1, "Scraped the hull with me"),
      NOTE("tobias", "Scrapes boat hulls at the Boathouse in the afternoons, unpaid, for the quiet.") ])
  ] }
], [
  SAY("tobias", `"Starboard side's yours." The scraper doesn't stop. "Dead easy. If you want it."`)
]);
TALK("tobias", "day2@harbor", [
  HERE("tobias", `On the harbor quay, where the fishing boats knock gently together, {n} sits on an upturned crate beside a game of old net-men, watching cards go down like dominoes.`),
  SAY("tobias", `"Old blokes play for coins. Watched three games. Learnt more than in them lectures."`),
  SAY("tobias", `He nods at a lobster pot by his boot. "New, sixty. That one, twelve. Still catches the same. Only a mug pays sixty."`),
  { choice: [
    OPT(`Take the next crate and watch a game with him.`, [
      NAR(`You watch. Nobody explains anything. After a while he tips his head at the old man in the flat cap.`),
      SAY("tobias", `"Him. Watch his left hand. Ain't bent. Just remembers everything."`),
      AFF("tobias", 1, "Watched the net-men with me"),
      NOTE("tobias", "Watches the old net-men's card games on the harbor quay in the evenings.") ]),
    OPT(`"Let me get you a tea from somewhere. You look like you could use looking after."`, [
      SAY("tobias", `"Don't need looking after." Level. Then, a shade gentler, because you meant it: "Cheers, though."`),
      AFF("tobias", -1, "Offered to look after me") ]),
    OPT(`"Does this remind you of anywhere?"`, [
      SAY("tobias", `"Saltgate. Smaller boats. Bigger gulls."`, { when: F("tobias_said_saltgate") }),
      SAY("tobias", `"Somewhere. Smaller boats. Bigger gulls."`, { when: NF("tobias_said_saltgate") }) ])
  ] }
], [
  SAY("tobias", `"Bloke with the cap's winning." A pause. "Again."`)
]);
TALK("tobias", "day2@commons_beach", [
  HERE("tobias", `Late on the row, {n} comes up the path from town with his hands in his pockets and stops at the foot of the steps of bungalow 6, looking the porch over before he climbs them.`),
  SAY("tobias", `"Late." A level look. "You too."`),
  SAY("tobias", `"Kid in the coat's on the porch. Blanket bloke's on the step." A pause. "Everybody's home, then. Good."`),
  { choice: [
    OPT(`"Long walk back from the harbor?"`, [
      SAY("tobias", `"Not long. Dark. Dark's fine. Ain't nobody about."`) ]),
    OPT(`"Sit on the bottom step a minute before you go in."`, [
      NAR(`He looks at the step, then at you, and sits. For a while there is nothing but the sea working at the sand.`),
      SAY("tobias", `"…Yeah." A pause. "Cheers."`),
      AFF("tobias", 1, "Sat out with me") ]),
    OPT(`"You shouldn't walk back from town alone at night, you know."`, [
      SAY("tobias", `"Shouldn't." Level. "Did, though." He climbs the steps without hurry, and doesn't look back.`),
      AFF("tobias", -1, "Told me off for walking home") ])
  ] }
], [
  SAY("tobias", `"Night." A level look along the row. "Everybody's in."`)
]);

TALK("tobias", "classes", [
  ...PREB(PRE3),
  SAY("tobias", `"Coach had us stand in a line before we was let near a card. She knows how to stand. Ain't hard to tell who's boxed."`, { when: D(3) }),
  SAY("tobias", `"Coach says I hold them cards like I'm going to hit someone." He flexes his scarred knuckles. "Fair."`, { when: NOT(D(3)) }),
  SAY("tobias", `"Rest of it's talking. Lot of talking, in a posh room, by people who've always had a posh room."`),
  // Rowans Schuld aus chal_tobias (rowan_owes_tobias): Tobias löst sie ein, etwas, das man für einen Kumpel sowieso täte (O-035)
  SAY("tobias", `"That favour you owe me." He doesn't look round. "Kid in the coat ain't got nobody to sit with at dinner. Sit with him. That's it paid."`, { when: F("rowan_owes_tobias") }),
  { choice: [
    OPT(`"Consider it paid."`, { when: F("rowan_owes_tobias"), steps: [
      SAY("tobias", `"Cheers." A nod, short. "He never asked. That's why I did."`),
      AFF("tobias", 1, "Paid the favor without fuss"),
      { flag: "sammy_dinner_promised" },
      NOTE("tobias", "Called in the favor you owed him from the porch game: sit with Sammy at dinner. You said you would.") ] }),
    // Tobias' Gefallen aus chal_tobias (tobias_owes_favor) einlösen (O-074)
    OPT(`"About that favor you owe me."`, { when: (s) => F("tobias_owes_favor")(s) && !F("tobias_favor_used")(s), steps: [
      SAY("tobias", `"Go on, then." He puts his cards face down. "Nothing daft, yeah? I ain't nicking nothing for you."`),
      { choice: [
        OPT(`"Teach me how you count a room."`, [
          SAY("tobias", `"Doors first. Then windows. Then the one that sticks." He nods at the classroom without looking. "Then who's sat nearest each, and who ain't paying attention."`),
          SAY("tobias", `"Takes a week before you stop doing it on purpose. I never stopped, me."`),
          LEARN("tobias_x_counts_exits"),
          { flag: "tobias_favor_used" },
          AFF("tobias", 1, "Asked me to teach him something real"),
          NOTE("tobias", "Called in the favor he owed you: he taught you how he counts a room. Doors, windows, the one that sticks.") ]),
        OPT(`"Teach me a left. Like Dean's."`, { when: KN("tobias_x_boxing"), steps: [
          SAY("tobias", `"Corner by the window, eleven. Feet first, yeah? Every mug forgets the feet." He shows you once slow, then once at speed, and you never see the second one at all.`),
          SAY("tobias", `"That's yours now. You ain't to use it on nobody what don't deserve it."`),
          { flag: "tobias_favor_used" },
          AFF("tobias", 1, "Wanted the left, not the gossip"),
          NOTE("tobias", "Called in the favor he owed you: a left hook in the gym corner. Feet first.") ] }),
        OPT(`"Keep it. You might need one off me more than I need one off you."`, [
          SAY("tobias", `"Suit yourself." A long look, and something in it lets go a notch. "It keeps. I ain't one for forgetting, me."`),
          AFF("tobias", 1, "Let me keep the favor in hand") ])
      ] } ] }),
    OPT(`"You box?"`, { when: NOT(KN("tobias_x_boxing")), steps: [
      SAY("tobias", `"Did. Church club, back home." He touches the bent bridge of his nose, briefly. "This was a bloke called Dean. Good left. Better than mine."`),
      LEARN("tobias_x_boxing", "tobias_like_5"),
      NOTE("tobias", "Learned to box at a church club back home. The nose was a boy called Dean, who had a good left.") ] }),
    OPT(`"Found the bag in the gym yet?"`, { when: KN("tobias_x_boxing"), steps: [
      SAY("tobias", `"Corner by the window. Eleven till two. Dead quiet. Ain't nobody else hits it. It's mine now."`) ] }),
    OPT(`"The talking's the point, though."`, [
      SAY("tobias", `"For them." Not unkindly. "For me the point's the table. Table ain't bothered who you are."`),
        { choice: [
          OPT(`"Fair."`, [
            SAY("tobias", `"Fair." He nods, as if that settled a bet.`) ]),
          OPT(`"Where'd you get your deck, anyway? Some of those cards aren't cheap."`, [
            SAY("tobias", `"Around." A level look, held a beat too long. "People ask that a lot about my things, yeah? Funny, that."`),
            LEARN("tobias_dislike_6"),
            AFF("tobias", -1, "Asked where my deck came from") ])
        ] } ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("tobias", `"Tables all over the Quad. Lot of mugs leaving their bags on them."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("tobias", `"I'll sit at the back." A level look. "Somebody should see who's coming, yeah?"`) ] })
  ] }
], POOL("tobias", P_TOBIAS), [
  SAY("tobias", `"Twenty to nine." He looks at the sky, not a watch. "Plenty of time. Walk, yeah?"`)
]);

TALK("tobias", "club_fair", [
  SAY("tobias", `"Lot of wallets on trestles." He is standing with his hands in his pockets. "Some bloke's got to keep an eye."`, { when: FAIR_ON }),
  SAY("tobias", `"Ain't no boxing club at the fair." A pause. "Watched the wallets instead. Rare lot leave them on the tables like nobody's ever been skint."`, { when: NOT(FAIR_ON) }),
  SAY("tobias", `"Signed nothing. Clubs are for people with spare evenings. Ain't got one."`),
  LEARN("tobias_x_no_clubs"),
  { choice: [
    OPT(`"Keep an eye for whom?"`, [
      SAY("tobias", `"For them." Level as ever. "They won't."`) ]),
    OPT(`"You should start a boxing club."`, [
      SAY("tobias", `"Who'd come?" He thinks. "Ed. Ed'd come, and get hit, and say thank you. Dead nice, Ed." A rare, crooked half-smile. "Might be worth it."`),
      AFF("tobias", 1, "Suggested a boxing club") ]),
    OPT(`"Going to the bonfire?"`, { when: (s) => s.day <= 4, steps: [
      SAY("tobias", `"Friday. Fires on a beach. Tower kids and us skint lot." A level look. "I'll be there."`) ] })
  ] }
], POOL("tobias", P_TOBIAS));

TALK("tobias", "bonfire", [
  NAR(`Tobias is sitting on a rock just outside the ring of logs, back to the dune, where he can see the whole fire and both ways along the beach.`, { when: BONF_ON }),
  SAY("tobias", `"Fiona's doing a story later." He does not look at you. "Heard she's dead good."`, { when: AND(BONF_ON, T(0, 1300)) }),
  NAR(`There is ash on Tobias's boots, and he smells faintly of woodsmoke.`, { when: NOT(BONF_ON) }),
  SAY("tobias", `"Fiona's story." A long pause. "Proper ending. Ain't often you get one of them."`, { when: OR(NOT(BONF_ON), T(1300, 1440)) }),
  Object.assign(LEARN("fiona_x_ghost_story"), { when: OR(NOT(BONF_ON), T(1300, 1440)) }),
  { choice: [
    OPT(`"Come and sit by the fire."`, { when: BONF_ON, steps: [
      SAY("tobias", `"Here's fine. I can see who's coming. Ain't moving."`),
      LEARN("tobias_x_back_to_wall"),
      NOTE("tobias", "Sits with his back to a wall, and counts the ways out of a place."),
        { choice: [
          OPT(`"Nobody's coming, Tobias. You're among friends. You can relax."`, [
            SAY("tobias", `"Somebody's always coming." Quiet. "Ain't saying trouble. Means you see them first."`),
            AFF("tobias", -1, "Told me to relax") ]),
          OPT(`"Fair. I'll bring you a hot dog."`, [
            SAY("tobias", `"Cheers." A pause. "Burnt, if they've got burnt."`) ])
        ] } ] }),
    OPT(`"Want a marshmallow?"`, { when: BONF_ON, steps: [
      SAY("tobias", `"Go on, then." He takes it and burns it, thoroughly and on purpose. "Cheers."`),
      AFF("tobias", 1, "Brought me a marshmallow") ] }),
    OPT(`"You liked it."`, { when: OR(NOT(BONF_ON), T(1300, 1440)), steps: [
      SAY("tobias", `"It had a proper ending."`),
      NAR(`He looks at the ash. That, it seems, is all that is going to be said on the subject.`) ] }),
    OPT(`"Thanks for clearing up."`, { when: NOT(BONF_ON), steps: [
      SAY("tobias", `"Fire left alone ain't fussy what it eats." A shrug. "Better it's sand."`) ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("tobias", `"Main Street. Pawnshop windows. You learn a lot about a town from them windows."`),
        { choice: [
          OPT(`"What do they say about this one?"`, [
            SAY("tobias", `"Too early. Ask me after."`) ]),
          OPT(`"Pawnshops? I'd steer clear. Half that stuff's probably stolen."`, [
            SAY("tobias", `"Half of it's somebody's grandad's watch, yeah?" Not friendly, not unfriendly. "Sold so somebody skint could eat. You'd be surprised which half."`),
            AFF("tobias", -1, "Sneered at the pawnshops") ])
        ] } ] })
  ] }
], POOL("tobias", P_TOBIAS));

TALK("tobias", "town", [
  NAR(`Tobias is standing in front of the pawnshop window with his hands in his pockets, reading the price tags like a menu.`, { when: AND(D(6), T(0, 1080)) }),
  SAY("tobias", `"Watch in the window. Forty. Worth ninety, dead easy. Somebody needed the forty."`, { when: AND(D(6), T(0, 1080)) }),
  Object.assign(LEARN("tobias_habit"), { when: AND(D(6), T(0, 1080)) }),
  SAY("tobias", `"Went into town. Pawnshop's got a watch in the window. Forty. Worth ninety, dead easy. Somebody needed the forty."`, { when: NOT(AND(D(6), T(0, 1080))) }),
  Object.assign(LEARN("tobias_habit"), { when: NOT(AND(D(6), T(0, 1080))) }),
  { choice: [
    OPT(`"Are you going to buy it?"`, [
      SAY("tobias", `"No." He looks at it a moment longer. "Ain't for buying. Whoever pawned it should get it back."`),
      LEARN("tobias_2"),
      AFF("tobias", 1, "Asked about the watch") ]),
    OPT(`"How do you know what it's worth?"`, [
      SAY("tobias", `"Grew up near a lot of them windows." Perfectly level. "You learn prices. Or you learn going without. Ain't much choice."`) ]),
    OPT(`"Where'd you learn prices like that? Did you sell things on?"`, [
      SAY("tobias", `"Learnt prices." Perfectly level, and the level is the warning. "That's the answer, Vance. You get it once, yeah?"`),
      LEARN("tobias_dislike_6"),
      AFF("tobias", -2, "Asked where I learned prices") ]),
    OPT(`"Night Market tonight?"`, { when: AND(D(6), T(0, 1290)), steps: [
      SAY("tobias", `"Harbour end of it. Last cart's half nine. I'll count the Commons on."`) ] }),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("tobias", `"Somebody'll have to sit with them bags." A level look. "Might as well be a bloke who knows how."`) ] })
  ] }
], POOL("tobias", P_TOBIAS));

TALK("tobias", "beach", [
  ...PREB(PRE7),
  NAR(`Tobias is sitting above the tide line in his hoodie, beside a heap of other people's bags and towels, watching the heap.`, { when: BEACH_ON }),
  SAY("tobias", `"Watching the bags." He doesn't look up. "Rare lot leave them anywhere. Same as they was at the domes."`, { when: BEACH_ON }),
  Object.assign(LEARN("tobias_x_watches_bags"), { when: BEACH_ON }),
  NAR(`Tobias is shaking the sand out of somebody else's towel, very thoroughly, and folding it into a square.`, { when: NOT(BEACH_ON) }),
  SAY("tobias", `"Every one of them bags went home with the right person." A pause. "Nothing missing. I checked."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("tobias_x_watches_bags"), { when: NOT(BEACH_ON) }),
  { choice: [
    OPT("Sit down and watch the bags with him.", { when: BEACH_ON, steps: [
      NAR(`You sit. He shifts over an inch, which from Tobias is a speech. For half an hour you watch the bags together, and nobody touches them.`),
      AFF("tobias", 2, "Watched the bags with me"),
        { choice: [
          OPT(`"You could make a fortune at this. Charge the Rare lot a coin a bag."`, [
            SAY("tobias", `"Ain't for sale." A pause. "Some graft you do so it gets done."`),
            AFF("tobias", -1, "Wanted me to charge for it") ]),
          OPT(`"Same time next week?"`, [
            SAY("tobias", `"If they leave them out." He considers the heap. "They will. Posh lot always do."`) ])
        ] },
      { time: 25 } ] }),
    OPT(`"Don't you want to swim?"`, [
      SAY("tobias", `"Can't. Can, actually. Don't. Somebody's got to sit with them bags."`),
        { choice: [
          OPT(`"Somebody should get you a proper pair of trunks. I'll ask around."`, [
            SAY("tobias", `"I've got trunks." Level. "Ain't short of bags neither."`),
            LEARN("tobias_dislike_5"),
            AFF("tobias", -1, "Thought I hadn't got trunks") ]),
          OPT(`"I'll watch them for a bit. Go on."`, [
            NAR(`He looks at you, then at the bags, then at you again, doing a sum.`),
            SAY("tobias", `"Ten minutes." He goes. He is back in nine.`) ])
        ] } ]),
    OPT(`"Weekly sheet tomorrow."`, [
      SAY("tobias", `"Took a game off a Spectral bloke on Friday." Something that is nearly a smile. "See if the sheet noticed."`) ])
  ] }
], POOL("tobias", P_TOBIAS), [
  SAY("tobias", `"Beach Day." A level look. "Two o'clock. Bring your own towel, and don't be a mug with it."`)
]);

TALK("tobias", "week2", [
  ...PREB(PRE8),
  SAY("tobias", `"Up six on the sheet. Took it off some posh Spectral kid. He'll miss it." Something that is nearly a smile. "Good."`),
  LEARN("tobias_x_week1_rise"),
  SAY("tobias", `"Laundry's full of bungalow five's shirts again. Some mug keeps folding them."`),
  { choice: [
    OPT(`"It's you, isn't it? Folding them."`, [
      SAY("tobias", `"Couldn't say." Perfectly calm. "Don't tell them, yeah? They'll leave more."`),
      LEARN("tobias_x_folds_laundry"),
      NOTE("tobias", "Folds other people's forgotten laundry and won't admit to it.") ]),
    OPT(`"I'll tell them it's you. They ought to thank you."`, [
      SAY("tobias", `"Do that and I'll stop." Calm. "Thanks ain't the point. Thanks are a speech."`),
      AFF("tobias", -1, "Wanted to tell on me") ]),
    OPT(`"Six places is good going."`, [
      SAY("tobias", `"Six is a start." He looks up the hill. "I'm patient. Dead patient."`) ]),
    OPT(`"What's coming up?"`, [
      SAY("tobias", (s) => UP(s) ? `"${CAP(UP(s).t)}. Don't be late. Them lot notice who's late."` : `"Ranked. Laundry. Supper." A level look. "Same as last week. Ain't complaining."`) ])
  ] }
], POOL("tobias", P_TOBIAS), [
  SAY("tobias", `"Sheet's at quarter to eight." He is already on the path. "Walk, Vance. Only mugs run to a sheet."`)
]);

TALK("tobias", "tod", [
  SAY("tobias", `"Whatever Freya says about last night, yeah?" A pause. "I was working."`),
  LEARN("tobias_x_working", "freya_x_tobias_tally"),
  SAY("tobias", `"You was asking one question too many, Vance." No heat in it. "I've forgotten it. Mostly."`, { when: F("tod_pried_tobias") }),
  SAY("tobias", `"You took my answer and left it where it was. Ain't many do that."`, { when: AND(F("tod_asked_tobias"), NF("tod_pried_tobias")) }),
  SAY("tobias", `"That dare." He shakes his head slowly. "Cost me dead dear. More than a truth would've."`, { when: AND(F("tod_dared_tobias"), NF("tod_pried_tobias")) }),
  SAY("tobias", `"Good fire. Good story at the end. Ain't nobody went too far."`, { when: AND(NF("tod_asked_tobias"), NF("tod_dared_tobias"), NF("tod_pried_tobias")) }),
  { choice: [
    OPT(`"Working at what, exactly?"`, [
      SAY("tobias", `"Sitting." Absolutely deadpan. "It's full-time graft, round Freya."`) ]),
    OPT(`"So you fancy Freya, then?"`, [
      SAY("tobias", `"Don't." No heat in it, and no give either. "Things said at a fire stay there. You was at it. You'd know."`),
      AFF("tobias", -1, "Pried about Freya") ]),
    OPT(`"Your ears went red."`, [
      SAY("tobias", `"Never." A long pause. "Grass on me and I'll deny it till I die."`),
      AFF("tobias", 1, "Teased me fair") ])
  ] },
  SAY("tobias", (s) => `"${CAP(UP(s).t)}." A level look. "Day ain't waiting."`, { when: UPK() })
], POOL("tobias", P_TOBIAS));

// ══════════ Dmitri (Bungalow 6) ══════════
// Bilanz: 1–2 (Runde 1 gegen Helical verloren, Runde 2 gegen Reyes gewonnen, „yawned on lethal“); gegen Rowan in Runde 3: 1–2 bzw. 2–1.
// Tagsüber langsam und karg, ab etwa 20 Uhr wach, warm und trocken (NIGHT).
const NIGHT = (s) => s.minutes >= 1200 || s.minutes < 330;
const P_DMITRI = [
  { when: UPK(), t: (s) => `"${CAP(UP(s).t)}." Every word paid for. "I mention it. Then I sleep."` },
  { when: (s) => s.minutes >= 660 && s.minutes < 900, t: `"Hammock. Behind the row. Eleven till three. Wake me if the island sinks."` },
  { when: (s) => s.minutes >= 1080 && s.minutes < 1320, t: `"Evenings I am usually in the lounge. The good chair." He is already more awake. "Then the porch, later."` },
  { when: (s) => s.minutes >= 1320 || s.minutes < 330, t: `"Ah. The good hour." He tips the thermos at you. "Everyone is home except the ones who are not. I count."` },
  { when: MORN, t: `"Morning." He says it like the name of an illness. "Go away. Come back after dark."` },
  { when: AFTN, t: `"Afternoon." He looks at it through the weave of the blanket. "There is so much of it. The night is the part I recommend."` },
  `"The ladder. I will climb it after dark, when nobody is looking."`,
  { when: (s) => s.day >= 3 && DOW(s) === 2 && s.minutes >= 1020, t: `"Wednesday. If it stays clear, astronomy on the roof of the lab. Bring a blanket. Not mine."` }
];

TALK("dmitri", "post_placement", [
  NAR(`Down on the sand behind the row, somebody has slung a hammock between two palms, and Dmitri is in it under his blanket, though the afternoon is hot enough to cook on.`),
  SAYA("dmitri", `"Dmitri." He doesn't open his eyes. "One word. Paid for."`),
  MET("dmitri", "Dmitri Volkov"),
  SAY("dmitri", `"You beat me in the last one." A long pause. "Fairly. I was awake for most of it."`, { when: AND(R3("dmitri"), WON("placement_r3"), NOT(R3SEEN)) }),
  SAY("dmitri", `"You beat me in the last one. I have blamed the moon." A long pause. "It has not objected."`, { when: AND(R3("dmitri"), WON("placement_r3"), R3SEEN) }),
  Object.assign(LEARN("dmitri_x_placement"), { when: AND(R3("dmitri"), WON("placement_r3")) }),
  SAY("dmitri", `"I beat you." A faint smile, without opening his eyes. "At ten past four. I have been up since three. It helps more than you would think."`, { when: AND(R3("dmitri"), NOT(WON("placement_r3")), NOT(SC("pl2_dmitri"))) }),
  SAY("dmitri", `"I beat you." A faint smile, without opening his eyes. "At ten past four. I said being up since three would help. It did."`, { when: AND(R3("dmitri"), NOT(WON("placement_r3")), SC("pl2_dmitri")) }),
  Object.assign(LEARN("dmitri_x_placement", "dmitri_habit"), { when: AND(R3("dmitri"), NOT(WON("placement_r3"))) }),
  SAY("dmitri", `"One and two." A long pause. "I yawned on lethal against Reyes. He apologized to his binder. It was very moving."`, { when: NOT(R3("dmitri")) }),
  Object.assign(LEARN("dmitri_x_placement"), { when: NOT(R3("dmitri")) }),
  SAY("dmitri", (s) => [`"You, none." One eye opens. "Good. Now nobody expects anything. You should try to stay there."`, `"You, one." The eye closes. "One is plenty. I had one."`, `"You, two. Respectable. Nathan has told me twice."`, `"You, three. Nathan has told the hammock."`][WINS(s)], { when: NOT(R3("dmitri")) }),
  TELL("dmitri", "rowan_x_placement_record"),
  SAY("dmitri", `"Before evening I am a rumor. Come back after dark. I will be a person."`, { when: NOT(KN("dmitri_x_night_person")) }),
  SAY("dmitri", `"Still a rumor." A pause. "You know when to come back."`, { when: KN("dmitri_x_night_person") }),
  LEARN("dmitri_x_night_person"),
  { choice: [
    OPT(`"Do you ever sleep?"`, [
      SAY("dmitri", `"Rumor." One eye opens, considers you, and closes again. "I have heard of it."`), LEARN("dmitri_8"),
      SAY("dmitri", `"Three hours at a time. Since I was sixteen." Quite matter-of-fact. "The rest I spend being very good company for the dark."`) ]),
    OPT(`"Where are you from?"`, { when: NOT(KN("dmitri_7")), steps: [
      SAY("dmitri", `"A port, far north." Every word is paid for. "In summer the sun does not set. In winter it does not rise."`),
      LEARN("dmitri_7"),
      SAY("dmitri", `"Here it does both every day. It is very showy."`),
      NOTE("dmitri", "Comes from a port city far in the north, where in summer the sun does not set and in winter does not rise.") ] }),
    OPT(`"Thanks for the tea on the boat."`, { when: F("dmitri_ferry_tea"), steps: [
      SAY("dmitri", `"The thermos remembers you." A faint smile. "Tonight there will be more. It is a very loyal thermos."`),
      AFF("dmitri", 1, "Remembered the tea") ] }),
    OPT(`"Lazy afternoon, then?"`, [
      NAR(`One eye opens.`),
      SAY("dmitri", `"Not lazy." Every word paid for. "I have been awake since three. Lazy people sleep at night. That is very lazy."`),
      LEARN("dmitri_dislike_2"),
      AFF("dmitri", -1, "Called me lazy") ]),
    OPT("Let him rest.", [
      NAR(`As you go, without opening his eyes, he lifts one hand about an inch off the blanket, which you understand to be a wave.`) ])
  ] }
], [
  SAY("dmitri", `"Still a rumor."`)
]);

TALK("dmitri", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("dmitri", `"Ah." He sits up in the blanket, as if somebody had switched him on. "Evening. Better. Go and eat. I will be here after."`, { alias: AL.dmitri }),
  { jump: "end" },
  { label: "after" },
  NAR(`On the porch of bungalow 6, Dmitri is sitting in a sagging chair with the blanket round his shoulders and a dented steel thermos on the boards. In the dark he looks ten years more awake.`),
  NAR(`Round his chair the boards are scattered with small hand-cut cards, each with a time penciled in one corner.`),
  LEARN("dmitri_10"),
  SAY("dmitri", `"Tea?" He is already pouring. "It is strong enough to stand a spoon in. I have tested this. The spoon stood."`),
  LEARN("dmitri_5", "dmitri_1"),
  { choice: [
    OPT("Take the tea.", [
      NAR(`It is very hot, very black and very strong, and it tastes faintly of smoke. You feel it arrive in your fingertips.`),
      SAY("dmitri", `"Good. Now you can stay up as long as I do. That is a joke. Nobody can."`),
      AFF("dmitri", 2, "Shared the tea"),
      NOTE("dmitri", "Sits up on the porch of bungalow 6 every night with a blanket and a thermos, and shares his tea with anyone awake."),
      { choice: [
        OPT(`"Challenge accepted."`, [
          SAY("dmitri", `"Ah." Delighted, in his dry way. "A man who returns a joke. There are not many of those after dark. I will put the kettle on again."`),
          LEARN("dmitri_like_8"),
          AFF("dmitri", 1, "Returned the joke") ]),
        OPT(`"I'll take my chances with sleep."`, [
          SAY("dmitri", `"Sensible." He raises the cup an inch. "Somebody on this porch should be."`) ])
      ] } ]),
    OPT(`"What do you do out here all night?"`, [
      SAY("dmitri", `"I watch the row. Everyone comes home sometime." A long, slow look along the lit porches. "I notice. I don't repeat."`),
      LEARN("dmitri_3"),
      AFF("dmitri", 1, "Asked about the nights") ]),
    OPT(`"Can we put the porch light on? I can't see a thing."`, [
      SAY("dmitri", `"Please don't." He winces at the very thought. "Your eyes will learn in ten minutes. Give them the ten minutes."`),
      LEARN("dmitri_dislike_4"),
      AFF("dmitri", -1, "Wanted the light on") ]),
    OPT(`"Don't you sleep?"`, [
      SAY("dmitri", `"Morning is a rumor." He hears himself. "I said that at supper. I will need new material."`) ])
  ] },
  SAY("dmitri", `"The board goes at quarter to eight. I will not be there. Tell me after dark where I am."`),
  { label: "end" }
], [
  SAY("dmitri", `"Still hot." He tips the thermos at you.`)
]);

TALK("dmitri", "day2", [
  ...PREB(PRE2),
  SAY("dmitri", `"The board. I am on it. Somewhere. I will look after dark, when it is interesting."`, { when: (s) => s.minutes < 600 }),
  SAY("dmitri", `"Orientation." Every word paid for. "I attended. My body did. My eyes were open the whole time. That is a skill."`, { when: (s) => s.minutes >= 600 && !NIGHT(s) }),
  Object.assign(LEARN("dmitri_2"), { when: (s) => s.minutes >= 600 && !NIGHT(s) }),
  SAY("dmitri", `"Ah. Evening." He sits up. "Orientation is over. The board has us. The day has gone. All good things. At Orientation I slept with my eyes open for forty minutes. The man next to me said I looked very engaged."`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_2"), { when: NIGHT }),
  SAY("dmitri", `"Sammy has covered our mirror with a black cloth. He lifts the corner to practice his face." A pause. "I pretend to be asleep. I am very good at it."`),
  LEARN("sammy_3"),
  { choice: [
    OPT(`"You sleep with your eyes open?"`, { when: (s) => s.minutes >= 600, steps: [
      SAY("dmitri", `"In lectures." Gravely. "It is a gift from the north. Where I am from, you learn to look awake in the dark."`),
      LEARN("dmitri_2", "dmitri_7"),
      NOTE("dmitri", "Sleeps through morning lectures with his eyes open."),
        { choice: [
          OPT(`"Teach me?"`, [
            SAY("dmitri", `"It takes years." Gravely. "And one very long winter. I can lend you neither."`) ]),
          OPT(`"Maybe try going to bed a bit earlier? Then you wouldn't need to."`, [
            SAY("dmitri", `"Earlier." He tries the word as if it were a foreign dish. "Everybody suggests it. Nobody suggests the dark come later."`),
            LEARN("dmitri_dislike_6"),
            AFF("dmitri", -1, "Told me to go to bed earlier") ])
        ] } ] }),
    OPT(`"What's the row like at night?"`, { when: NOT(KN("dmitri_3")), steps: [
      SAY("dmitri", `"Everyone comes home sometime." A long, slow look along the row. "I notice. I don't repeat."`),
      LEARN("dmitri_3"),
      AFF("dmitri", 1, "Asked about the nights") ] }),
    OPT(`"What's the row like at night?"`, { when: KN("dmitri_3"), steps: [
      SAY("dmitri", `"Quiet. Everyone came home." A sip. "One came home twice. I will not say who."`) ] }),
    OPT(`"What's on today?"`, [
      SAY("dmitri", (s) => UP(s) ? `"${CAP(UP(s).t)}. I will be present. In body."` : `"Nothing, after dark." Contentedly. "My favorite timetable."`) ]),
    OPT(`"See you tonight on the porch?"`, [
      SAY("dmitri", `"After ten." A faint smile. "The thermos will be full. Bring a question. The night is long."`),
      AFF("dmitri", 1, "Planned to come by") ])
  ] },
  NOTE("sammy", "Has covered the mirror in bungalow 6 with a black cloth, and lifts the corner to practice his expression.")
], POOL("dmitri", P_DMITRI), [
  SAY("dmitri", `"Quarter to eight." He has not opened his eyes. "Go and look at the board for me. Tell me tonight."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (Board, Orientation mit offenen Augen, Sammys Spiegel) spielt in der ersten Tour-Pause auf dem Quad
STORY.talkHome.dmitri_day2 = ["quad"];
// Uhrzeit auf die Minute in Worten (seine Gewohnheit, dmitri_habit), z. B. „nine minutes to ten“
const DM_NUM = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "a quarter",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two", "twenty-three", "twenty-four", "twenty-five", "twenty-six",
  "twenty-seven", "twenty-eight", "twenty-nine", "half"];
const DM_H = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
const DM_CLOCK = (m) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), k = m % 60;
  if (!k) return DM_H[h % 12] + " o'clock";
  const unit = (n) => (n === 15 || n === 30) ? "" : (n === 1 ? " minute" : " minutes");
  return k <= 30 ? DM_NUM[k] + unit(k) + " past " + DM_H[h % 12] : DM_NUM[60 - k] + unit(60 - k) + " to " + DM_H[(h + 1) % 12]; };
TALK("dmitri", "day2@cafeteria", [
  HERE("dmitri", `In the Mess, half the gray collars have stayed in their seats after lunch. {n} has his head down on his folded arms beside an empty tray, the blanket round his shoulders like a cape.`),
  SAY("dmitri", `"I am not asleep." He does not lift his head. "I am digesting with my eyes closed. It is different. It is a technique."`),
  SAY("dmitri", `"Free lunch." A long pause. "The best kind of lunch is the kind after which nothing is expected." He squints upward. "The lights in here are too bright. Somebody chose them. I would like a word."`),
  { choice: [
    OPT(`"Want me to wake you at twenty to two?"`, [
      SAY("dmitri", `"Yes. Gently. With words, not with hands."`) ]),
    OPT(`Fetch him a coffee from the counter to help him wake up.`, [
      NAR(`He lifts his head an inch and regards the cup the way a man regards a dog he has not been introduced to.`),
      SAY("dmitri", `"You mean it kindly. It is noon. Coffee at noon is a lie you tell your body." He does not drink it.`),
      AFF("dmitri", -1, "Tried to wake me up with coffee") ]),
    OPT(`Sit quietly beside him until it's time to go.`, [
      NAR(`The Mess roars on around you. He doesn't move. Some minutes later, without opening his eyes:`),
      SAY("dmitri", `"You are good at sitting." A pause. "Rare. Most people fidget at me."`),
      AFF("dmitri", 1, "Sat quietly with me"),
      NOTE("dmitri", "Naps on his folded arms in the Mess after lunch, and likes company that can sit without talking.") ])
  ] }
], [
  SAY("dmitri", `"Twenty to two." Into his sleeve. "I heard. I am coming. My body is coming."`)
]);
TALK("dmitri", "day2@gym", [
  HERE("dmitri", `In the shade along the gym wall, {n} sits with his back to the timber and his blanket pulled over his head, so that only his boots show.`),
  SAY("dmitri", `"The plank." From under the blanket. "I have done it. I was horizontal. It is my best position."`),
  SAY("dmitri", `"The coach says the gym opens at seven. In the morning. She said it as if it were good news."`),
  { choice: [
    OPT(`"Are you coming to watch the Battle Team at three?"`, [
      SAY("dmitri", `"In body. Perhaps under the seats. The seats make a shade."`) ]),
    OPT(`Lift the blanket off him. He'll cook under that in this heat.`, [
      NAR(`He blinks up at you in the daylight like something dug out of the ground.`),
      SAY("dmitri", `"…Thank you." He puts it back on, carefully, all of it. "It is not for warmth."`),
      AFF("dmitri", -1, "Took my blanket") ]),
    OPT(`Sit down beside him in the shade.`, [
      SAY("dmitri", `"Good." It comes from under the blanket. "The shade is the night's embassy. We are on diplomatic ground."`),
      AFF("dmitri", 1, "Sat in the shade with me") ])
  ] }
], [
  SAY("dmitri", `"Greenhouse." Under the blanket. "Warm and wet. My two least favorite things, together."`)
]);
// Nach der Tour (14:00–15:00, Platzplan 91-ambient.js): die Hängematte hinter der Reihe
TALK("dmitri", "day2@commons_shore", [
  HERE("dmitri", `Behind the row, where the sand turns to roots, a hammock hangs between two palms. {n} lies in it like a letter in an envelope, blanket and all, one boot trailing on the ground to keep it swinging.`),
  SAY("dmitri", `"The tour is over." He does not open his eyes. "I walked the whole island. Now the island can come to me."`),
  SAY("dmitri", `"Two hours till the town thing. I intend to spend them horizontal. It is the only position in which nobody explains anything to me."`),
  { choice: [
    OPT(`Give the hammock a gentle push and let it swing.`, [
      NAR(`It swings. The palms creak. Somewhere under the blanket a long, contented breath goes out.`),
      SAY("dmitri", `"Yes. Exactly that. You have a gift."`),
      AFF("dmitri", 1, "Rocked the hammock"),
      NOTE("dmitri", "Spent the free hours after the orientation tour in a hammock behind the Commons row.") ]),
    OPT(`"Coming to watch the Battle Team at three?"`, [
      SAY("dmitri", `"In spirit. My spirit is very good at sitting in stands. My body is staying here."`) ]),
    OPT(`"Up you get. Nobody naps through their first free afternoon."`, [
      NAR(`One eye opens and looks at you for a long time, the way the sea looks at a sandcastle.`),
      SAY("dmitri", `"Some people," he says, "have never been tired in their lives." The eye closes. The hammock goes on swinging, a little away from you.`),
      AFF("dmitri", -1, "Tried to get me out of the hammock") ])
  ] }
], [
  SAY("dmitri", `"Still here." From inside the blanket. "Still horizontal. Still winning."`)
]);
TALK("dmitri", "day2@student_lounge", [
  HERE("dmitri", `In the student lounge, in the big chair by the west window, {n} sits with his blanket round his shoulders and his eyes, for once, fully open, watching the light go orange over the Quad.`),
  SAY("dmitri", `"Ah. It begins." He means the evening. He sits up a little. "In an hour I will be a person. You may have the first sentence."`),
  SAY("dmitri", `He pats the arm of the chair. "The good chair. It faces west. All day somebody tries to take it. In the evening they give up. The evening is on my side."`),
  { choice: [
    OPT(`"I'll guard it for you tomorrow, if anybody tries."`, [
      SAY("dmitri", `"A guard for the chair." He considers this with great seriousness. "I accept. You will be paid in sentences. After dark I have many."`),
      AFF("dmitri", 1, "Offered to guard my chair"),
      NOTE("dmitri", "Has a favorite chair in the student lounge that faces west, and comes awake there as the light goes.") ]),
    OPT(`"What happens in an hour?"`, [
      SAY("dmitri", `"The sun goes." A faint smile. "Then I arrive."`) ]),
    OPT(`"There are boosters in the vending machine. Open one with me? That'll wake you up."`, [
      NAR(`He looks across the room at the vending machine: bright, humming, all foil and color.`),
      SAY("dmitri", `"Later, perhaps. When it is dark enough to forgive it." He settles back into the chair, a little further from you than before.`),
      AFF("dmitri", -1, "Hurried my evening") ])
  ] }
], [
  SAY("dmitri", (s) => s.minutes >= 1170 ? `"Nearly." He looks at the window. "The light is almost gone. I am almost here."` : `"Not yet." He looks at the window. "Come back when the orange goes."`)
]);
TALK("dmitri", "day2@commons_beach", [
  HERE("dmitri", `On the porch of bungalow 6 the lamp is off, on purpose. {n} sits on the top step with a blanket over his knees and a thermos beside him, wide awake, watching the row the way other people watch a fire.`),
  SAY("dmitri", `"Ah. Good evening." Warm, dry, unhurried; a different man from the one on the Quad. "Sit, if you like. This is the best seat on the row after dark."`),
  SAY("dmitri", (s) => s.minutes < 1350 ? `"Six is still one short." A sip. "He will come back. They all come back. I count. It is my one sport."` : `"Everybody is home." A sip. "I counted. It is my one sport."`),
  { choice: [
    OPT(`Sit down on the step and count with him.`, [
      NAR(`You sit. A light goes off in number 3. Somebody laughs, low, behind the shutters of number 2. A door bangs somewhere down by the kitchen.`),
      SAY("dmitri", (s) => `"${CAP(DM_CLOCK(s.minutes + 3))}." Precisely, as if writing it down. "You are good at this. Come again."`),
      AFF("dmitri", 1, "Sat up and counted with me"),
      NOTE("dmitri", "Sits on the dark porch of bungalow 6 at night with a blanket and a thermos, counting who comes home.") ]),
    OPT(`"Want me to put the porch lamp on? You're sitting in the dark."`, [
      SAY("dmitri", `"No." Quickly; then, more gently: "Thank you. The dark is the point. With the lamp I see the step. Without it I see the row."`),
      AFF("dmitri", -1, "Offered to put the lamp on") ]),
    OPT(`"What's in the thermos?"`, [
      SAY("dmitri", `"Something hot. At night, that is the whole recipe."`) ])
  ] }
], [
  SAY("dmitri", `"Still awake." A sip. "So are you. Interesting."`)
]);

TALK("dmitri", "classes", [
  ...PREB(OR(PRE3, AND(D(5), T(0, 630)))),   // Tag 5: Card Design 9:00–10:30, erst danach die Napkin-Zeile
  SAY("dmitri", `"First lecture at nine." A pause. "Nine. They do it on purpose."`, { when: D(3) }),
  SAY("dmitri", `"Card design on Fridays." Something wakes up in his face. "Chuck lost his notes and taught from a napkin. Best class of the week."`, { when: NOT(D(3)) }),
  SAY("dmitri", `"I sat next to Nathan. He drew a crab. I watched the crab. The crab was more awake than I was."`),
  LEARN("nathan_x_crab_notes"),
  { choice: [
    OPT(`"I'll nudge you if the professor looks over."`, [
      SAY("dmitri", `"…You would do that?" One eye opens. "Then I will make you tea at three in the morning for a week. That is the exchange rate."`),
      AFF("dmitri", 2, "Offered to cover for me") ]),
    OPT(`"Maybe try going to bed earlier?"`, [
      SAY("dmitri", `"Ah." A long, patient pause. "Everybody says this. Nobody has ever been right."`),
      LEARN("dmitri_dislike_6"),
      AFF("dmitri", -1, "Told me to go to bed earlier") ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("dmitri", `"There is an astronomy club, they say. It meets at night. I will be there, upright."`) ] })
  ] }
], POOL("dmitri", P_DMITRI), [
  SAY("dmitri", `"Twenty to nine." The words come out one at a time, like coins. "Somebody has made a terrible mistake."`)
]);

TALK("dmitri", "club_fair", [
  SAY("dmitri", `"Astronomy club." He has his blanket over his head like a hood. "They meet on clear Wednesdays. At night. Finally, a club with civilized hours."`, { when: FAIR_ON }),
  Object.assign(LEARN("dmitri_x_clubs"), { when: FAIR_ON }),
  SAY("dmitri", `"Nathan joined too. He wants evidence. I want the dark. We will get along."`, { when: FAIR_ON }),
  Object.assign(LEARN("nathan_x_clubs"), { when: FAIR_ON }),
  SAY("dmitri", `"I joined astronomy. Clear Wednesdays, at night. Nathan joined too. For the aliens. It will be a lively club."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("dmitri_x_clubs", "nathan_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("dmitri", `"The observatory is padlocked most of the year, they say. Most Wednesdays they meet on the roof of the lab. I have already looked at the roof."`, { when: NOT(FAIR_ON) }),
  { choice: [
    OPT(`"Put my name down too."`, { when: NF("talk_dmitri_astronomy"), steps: [
      SAY("dmitri", `"Clear Wednesdays." He writes your name on the sheet himself, in very small, very neat capitals. "Bring a blanket. Mine is not for sharing. Mostly."`),
      TELL("dmitri", "rowan_x_astronomy_club"),
      AFF("dmitri", 1, "Joined the astronomy club"),
      { flag: "talk_dmitri_astronomy" } ] }),
    OPT(`"Bonfire on Friday?"`, { when: (s) => s.day <= 4, steps: [
      SAY("dmitri", `"A fire at night on a beach. Yes. That is my kind of party. It starts at the right time."`) ] }),
    OPT(`"Will you be looking for anything in particular?"`, [
      SAY("dmitri", `"The moon." Simply. "It is the only thing on this island that keeps my hours. My deck waits for it. So do I. I am good at waiting. It is the only thing insomnia teaches."`),
      LEARN("dmitri_4"),
      NOTE("dmitri", "His deck waits for its full moon and then does everything; he says waiting is the one thing insomnia teaches.") ])
  ] }
], POOL("dmitri", P_DMITRI));

TALK("dmitri", "bonfire", [
  NAR(`Dmitri sits on a log at the back of the fire with his blanket and his thermos, wide awake: the only person on the beach who looks more alive as the sun goes down.`, { when: BONF_ON }),
  SAY("dmitri", `"I like a fire. It is a small, warm night inside the big one."`, { when: BONF_ON }),
  SAY("dmitri", `"Freya is conducting the singing with a bottle. She is very good." A sip of tea. "Somebody will see that she gets home."`, { when: AND(BONF_ON, T(1230, 1440)) }),
  Object.assign(LEARN("freya_x_bonfire_singing", "dmitri_6"), { when: AND(BONF_ON, T(1230, 1440)) }),
  SAY("dmitri", `"The fire went down at fourteen minutes past ten. The Tower people walked up the path at twenty past, in threes. Nobody walked alone. Good."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("dmitri_habit"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Will you tell a story, when the shell comes round?"`, { when: AND(BONF_ON, T(0, 1260)), steps: [
      SAY("dmitri", `"No. I listen. At night people tell the truth without a shell. I only have to be awake."`) ] }),
    OPT("Sit beside him a while.", { when: BONF_ON, steps: [
      NAR(`He shifts his thermos to make room. For a while the two of you just watch the fire, and he is, it turns out, very good company: he says one dry thing every four minutes, and every one of them lands.`),
      AFF("dmitri", 1, "Sat with me") ] }),
    OPT(`"Who walked whom home?"`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"Everybody got home." Mild, and final. "That is the only part that matters."`),
      LEARN("dmitri_3"),
      AFF("dmitri", 1, "Didn't push") ] }),
    OPT(`"Come on. You saw who walked Freya home."`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"I saw a great many things." A sip of tea, very slow. "I am famous for not saying them. Don't make me less famous."`),
      LEARN("dmitri_dislike_3"),
      AFF("dmitri", -1, "Pushed me for gossip") ] }),
    OPT(`"You were up all night again."`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"Somebody has to be." He offers you the thermos. "It might as well be someone with tea."`) ] }),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("dmitri", `"For the Night Market. It opens at dusk." A faint smile. "The only sensible kind of market."`) ] })
  ] }
], POOL("dmitri", P_DMITRI));

TALK("dmitri", "town", [
  SAY("dmitri", `"Town. In daylight. I will go when it is dark. The market opens at dusk; it is the only sensible kind of market."`, { when: AND(D(6), T(0, 1110)) }),
  SAY("dmitri", `"The Night Market." He looks around as if he had come home. "Lanterns, smoke, nobody in a hurry. This is my country."`, { when: MARKET_ON }),
  SAY("dmitri", `"The woman in the tent at the market told me I would sleep well one day. I asked her which day. She charged me again."`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))) }),
  { choice: [
    OPT(`"What would you buy, if you came?"`, { when: AND(D(6), T(0, 1110)), steps: [
      SAY("dmitri", `"Tea. Black, from the stall by the boats. Nothing else. I don't need much. I need it at night. The last cart is half past nine. I will be on it with a full thermos."`), LEARN("dmitri_like_2") ] }),
    OPT(`"Walk round with me?"`, { when: MARKET_ON, steps: [
      SAY("dmitri", `"Yes." No hesitation at all, which from Dmitri is a speech. "I will show you the stall with the foreign printings. Nobody can read them. That is why they are beautiful."`),
      AFF("dmitri", 1, "Walked the market with me") ] }),
    OPT(`"Did she say anything else?"`, { when: AND(NOT(MARKET_ON), OR(NOT(D(6)), T(1290, 1440))), steps: [
      SAY("dmitri", `"That I have a friend who talks in his sleep. A lucky guess. Half the row does."`) ] })
  ] }
], POOL("dmitri", P_DMITRI));

TALK("dmitri", "beach", [
  ...PREB(PRE7),
  NAR(`Dmitri is asleep in the deepest shade on the beach, under his blanket, with his thermos stuck upright in the sand like a flag. A small crab is investigating his foot.`, { when: BEACH_ON }),
  Object.assign(LEARN("dmitri_x_slept_beach_day"), { when: BEACH_ON }),
  SAY("dmitri", `"…Wake me at sunset."`, { when: BEACH_ON }),
  SAY("dmitri", `"I slept through Beach Day." Deeply content. "It was the best Beach Day of my life."`, { when: NOT(BEACH_ON) }),
  Object.assign(LEARN("dmitri_x_slept_beach_day"), { when: NOT(BEACH_ON) }),
  { choice: [
    OPT("Move the crab.", { when: BEACH_ON, steps: [
      NAR(`You lift the crab off his foot and set it down by the water, where it goes about its business, offended.`),
      SAY("dmitri", `"Thank you." He has not opened his eyes. "He had been there since half past two. We had an understanding."`),
      LEARN("dmitri_habit"),
      AFF("dmitri", 1, "Moved the crab") ] }),
    OPT("Shake him awake for the volleyball.", { when: BEACH_ON, steps: [
      NAR(`One eye opens, very slowly, and takes in the full afternoon sun.`),
      SAY("dmitri", `"…Why."`),
      NAR(`It is not a question. The eye closes again.`),
      AFF("dmitri", -1, "Woke me in daylight") ] }),
    OPT("Leave him be.", { when: BEACH_ON, steps: [
      { show: "nathan" },
      NAR(`You leave him to it. Somewhere behind you Nathan lands a cannonball, and the whole beach cheers. Dmitri does not stir.`) ] }),
    OPT(`"You missed the volleyball."`, { when: NOT(BEACH_ON), steps: [
      SAY("dmitri", `"I heard it. Nathan won loudly. Inya won quietly. It sounded correct."`, { when: VB_WON2 }),
      SAY("dmitri", `"I heard it. Nathan lost loudly. Inya lost very quietly. That one I worried about."`, { when: NOT(VB_WON2) }),
      LEARN("inya_x_volleyball"),
        { choice: [
          OPT(`"Sounded correct to me too."`, [
            SAY("dmitri", `"Good." A slow sip. "We agree on the sound of things."`) ]),
          OPT(`"Go on, then. Who else was there? You must've heard everything from your shade."`, [
            SAY("dmitri", `"I heard a beach." A slow sip. "That is all I will be telling anyone."`),
            LEARN("dmitri_dislike_3"),
            AFF("dmitri", -1, "Wanted me to gossip") ])
        ] } ] }),
    OPT("Leave him to the evening.", { when: NOT(BEACH_ON) })
  ] }
], POOL("dmitri", P_DMITRI), [
  SAY("dmitri", `"Beach Day." He has brought the blanket. "I have found the deepest shade on the cove. It is reserved."`)
]);

const DM_QUEST = (s) => { try { return !!(STORY.quest && STORY.quest.started(s, "dmitri")); } catch (e) { return false; } };
TALK("dmitri", "week2", [
  NAR(`Under the thermos there is a small stack of hand-cut index cards, each with a time penciled in one corner.`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_10"), { when: NIGHT }),
  SAY("dmitri", `"Sit. Look. This one, three-twelve: bad. This one, three-forty: better. I need someone to play against at three in the morning and tell me the truth."`, { when: NIGHT }),
  Object.assign(LEARN("dmitri_like_4"), { when: NIGHT }),
  SAY("dmitri", `"Daylight." He squints at it with distaste. "I designed three cards last night. In daylight they look like homework."`, { when: NOT(NIGHT) }),
  Object.assign(LEARN("dmitri_10"), { when: NOT(NIGHT) }),
  SAY("dmitri", `"Come back after ten. They look better by lamplight. Everything does."`, { when: NOT(NIGHT) }),
  SAY("dmitri", (s) => `"${CAP(UP(s).t)}." Every word paid for. "I will be there. Probably upright."`, { when: UPK() }),
  { choice: [
    // nach dem Start der Quest „The Card at Three O'Clock“ (71-q-dmitri.js) überholt: Rowan hat schon zugesagt
    OPT(`"I could be awake at three."`, { when: AND(NF("talk_dmitri_playtest"), NOT(DM_QUEST)), steps: [
      SAY("dmitri", `"…Could you." He looks at you for a long moment, as if checking for a joke. "Then I will put out a second cup."`),
      AFF("dmitri", 2, "Offered to playtest at night"),
      NOTE("dmitri", "Designs cards at night and numbers each hand-cut prototype with the minute he finished it."),
      { flag: "talk_dmitri_playtest" } ] }),
    OPT(`"Why the times in the corner?"`, [
      SAY("dmitri", `"So I know who I was when I made it. Three-twelve is a tired person. Three-forty has had tea."`), LEARN("dmitri_10"),
        { choice: [
          OPT(`"You could do them in the morning, though. Fresh head, good light, proper desk."`, [
            SAY("dmitri", `"In the morning." A faint shudder. "Under the big lights. They would all come out like homework."`),
            LEARN("dmitri_dislike_4"),
            AFF("dmitri", -1, "Wanted me to design in the morning") ]),
          OPT(`"And this one? Five past four?"`, [
            SAY("dmitri", `"A man who should have gone to bed." A pause. "He made the best card."`) ]),
          // Vorgriff auf die Quest „The Card at Three O'Clock“ (71-q-dmitri.js): die Karte ohne Minute, nur 3:00
          OPT(`"And the one at the bottom? It just says three o'clock."`, { when: AND(NIGHT, BONDV("dmitri", 1), NOT(DM_QUEST)), steps: [
            SAY("dmitri", `"The last one." He slides it back under the others. "Every week I make it again, and every week it is wrong. Ask me some other night."`),
            LEARN("dmitri_x_one_card") ] })
        ] } ]),
    OPT(`"How did the sheet treat you?"`, [
      SAY("dmitri", `"I went down two." Contentedly. "In my sleep. That is the most efficient way."`) ])
  ] }
], POOL("dmitri", P_DMITRI));

TALK("dmitri", "tod", [
  SAY("dmitri", `"The fire at the east end." He is looking along the row, not at you. "Lit at eight minutes to ten. The last of you came home at nineteen minutes to one."`),
  LEARN("dmitri_habit"),
  TELL("dmitri", "rowan_x_at_truth_or_dare"),
  SAY("dmitri", `"I saw nothing." A sip of tea. "That is what I will tell anyone who asks. It is what I always tell them."`),
  LEARN("dmitri_3"),
  { choice: [
    OPT(`"Thank you."`, [
      SAY("dmitri", `"For nothing." The faintest smile. "You are welcome. I am very good at nothing."`),
      AFF("dmitri", 1, "Thanked me for keeping quiet"),
        { choice: [
          OPT(`"Good at nothing. Put it on a badge."`, [
            SAY("dmitri", `"I would wear it." Gravely. "At night."`) ]),
          OPT(`"Must be nice, sitting up all night with nothing to do."`, [
            SAY("dmitri", `"Nothing to do. I counted everybody home. Somebody has to."`),
            AFF("dmitri", -1, "Said I had nothing to do all night") ])
        ] } ]),
    OPT(`"Did you want to come?"`, [
      SAY("dmitri", `"I was there. From the porch. It is the best seat. Nobody asks me anything."`),
        { choice: [
          OPT(`"Come along next time. We'll do a roll call, so nobody gets left out."`, [
            SAY("dmitri", `"A roll call." He looks pained. "Please. I came to this island to be counted only by myself."`),
            LEARN("dmitri_dislike_1"),
            AFF("dmitri", -1, "Wanted a roll call") ]),
          OPT(`"Best seat for watching."`, [
            SAY("dmitri", `"And for not being watched." The faintest smile. "That is the better half."`) ])
        ] } ])
  ] },
  SAY("dmitri", (s) => `"${CAP(UP(s).t)}. Daylight things. I will attend."`, { when: UPK() })
], POOL("dmitri", P_DMITRI));

// ══════════ Freddie (Spectral Tower, schwimmt hinter der Commons-Reihe) ══════════
// Nicht in der Bibel; Quelle sind die vorhandenen Szenen (Fähre, isle_freddie, welcome_supper, amb_freddie). Placements 1–2.
// Nennt Rowan „Jacketless“ bzw. „Jacket man“ (freddie_held_jacket). Der Strang Teobalt & Freddie (44) wird nicht berührt.
// Ihr Held Silent Water Mizune ist männlich (he/him).
const FR_NAME = (s) => s.flags["freddie_held_jacket"] ? "Jacket man" : "Rowan";
const P_FREDDIE = [
  { when: UPK(), t: (s) => `"Ooh! ${CAP(UP(s).t)}! Is there water involved? There should always be water involved."` },
  { when: (s) => s.minutes >= 420 && s.minutes < 540, t: `"Morning swim behind the Commons row, twenty to seven, out to the buoy and back! The water's warm and the fish are rude!"` },
  { when: (s) => s.minutes >= 660 && s.minutes < 1020, t: `"I'm at the tide pools till five, most days. There's a starfish called Gerald who's been ignoring me all week."` },
  { when: (s) => s.day >= 8 && DOW(s) !== 6 && s.minutes >= 1020 && s.minutes < 1200, t: `"I'm on the till at the campus store from five! Come and buy something! Not sleeves. Tomi says they're overpriced, and Tomi's always right about sleeves."` },
  { when: AND(AFTN, WET_), t: `"It's RAINING! Nobody's in! I've got the WHOLE sea! You're wet already in there, so it doesn't count!"` },
  { when: AND(AFTN, SUNNY_), t: `"Isn't it GORGEOUS? Thirty degrees and the sea's like soup! Lovely soup! Soup with fish in it!"` },
  `"I've made friends with the names either side of mine on the ladder! When one of us goes up, we all wave."`,
  { when: KN("freddie_x_mizune"), t: `"Mizune won me a game on the Terraces yesterday. I just held the cards. He's very modest about it."` },
  `"The concierge at the Tower has started leaving a towel by the side door. Just the one. Folded." A conspiratorial lean. "I think it's a truce."`,
  // Quest „Every Creature in the Sea“ (71-q-freddie.js): die drei leeren Seiten, bis sie gefüllt sind
  // nur vor dem Start (läuft die Quest, trägt Rowan das Buch; nach dem Verfall sagt sie es in der Option „Your sketchbook…“)
  { when: (s) => s.day >= 8 && !(STORY.quest && ((STORY.quest.done && STORY.quest.done(s, "freddie")) || (STORY.quest.running && STORY.quest.running(s, "freddie")))) && !(s.flags || {}).q_freddie_lapsed, t: `"Three pages at the back of my sketchbook are still blank. People keep telling me about things down there, and nobody ever says WHERE."` },
  { when: (s) => !!(STORY.quest && STORY.quest.done && STORY.quest.done(s, "freddie")), t: `"My sketchbook's full to the back cover. A pufferfish, an octopus and a field of eels. I need a new one. I need a bigger bay."` },
  // Sunny (Spielgestalter 9.12.2026, Bibel plot.HOSTS.sunny.victims; sunfred_count in 43c-freetime-duos.js; k68)
  { when: (s) => !!(s.scenesDone || {}).sunfred_count, t: `"Sunny counts me every day before supper! She rounds DOWN. It's the only thing wrong with her. Well. The main thing."` },
  { when: (s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 2, t: `"You're learning to dive! Sunny tells me every lesson. In order. With TIMES."` }
];

TALK("freddie", "post_placement", [
  NAR(`Out on the lava shelf beyond the cove, among a hundred pools like spilled mirrors, Freddie is lying flat on her stomach with her goggles on and her nose an inch from the water.`),
  LEARN("freddie_x_tide_pools"),
  SAYA("freddie", `"You! Wildcard! Vance! I'm Freddie — Winifred Camara, but I answer to anything but Winifred. Spectral Tower, Game Design, and I've found a starfish."`),
  LEARN("freddie_x_winifred"),
  MET("freddie", "Winifred Camara"),
  SAY("freddie", `"Placements! One win, two losses. In the one I won, Mizune did everything and I just watched, like a proud aunt."`),
  LEARN("freddie_x_placement", "freddie_x_mizune"),
  SAY("freddie", (s) => [`"And you lost all three? Oh, that's rotten. That's a jellyfish of a day. They sting and then they're gone."`, `"And you won one! Same as me! We're one-win friends!"`, `"And you won two! That's wonderful. That's two more than a starfish."`, `"And you won all three! Your roommate told the whole beach. He told a crab."`][WINS(s)]),
  TELL("freddie", "rowan_x_placement_record"),
  SAY("freddie", `"The girl who beat me last, I've drawn as an eel. It's a compliment. Eels are tremendous."`),
  LEARN("freddie_x_draws_creatures"),
  { choice: [
    OPT(`"What's in the pool?"`, [
      SAY("freddie", `"A blue starfish. BLUE. Holding perfectly still so I'll think it's a rock." She doesn't look up. "I'm not falling for it. I've got five brothers."`),
      LEARN("freddie_x_five_brothers"),
      AFF("freddie", 1, "Looked in the pool"),
        { choice: [
          OPT(`"Here, I'll flip it over so you can see it properly."`, [
            SAY("freddie", `"Don't!" Fast, with a hand flat over the pool. "It's his pool. You don't flip people over in their own house."`),
            AFF("freddie", -1, "Wanted to flip the starfish") ]),
          OPT(`"It's a very convincing rock."`, [
            SAY("freddie", `"That's what makes it a GOOD rock." She nods at it, approving. "Hold still, rock. Excellent work."`) ])
        ] } ]),
    OPT(`"Nice to meet you, Winifred."`, { when: (s) => /Winifred/.test(((s.names || {}).freddie) || ""), steps: [
      SAY("freddie", `"Freddie." Instantly, cheerfully, and with absolute firmness. "Anything but Winifred. Winifred is a great-aunt with a hat pin."`),
      AFF("freddie", -1, "Called me Winifred") ] }),
    OPT(`"Aren't you due at the Tower for dinner?"`, [
      SAY("freddie", `"There's a man up there who pours your water." A shudder. "I'm going to the Commons. Mama Odalys doesn't pour anything. She puts it down, very hard."`), LEARN("freddie_x_prefers_commons") ]),
    OPT(`"Mizune does everything?"`, [
      SAY("freddie", `"Silent Water Mizune! He's the best-looking boy in the whole game, and everything else follows him." She pats the deck box on her hip. "I just hold the cards. He doesn't mind. He's very gracious."`),
      AFF("freddie", 1, "Asked about Mizune") ])
  ] },
  SAY("freddie", `"Supper's at six at the Commons, isn't it? I'm going to swim round. The tide's going that way anyway, so it'd be rude not to."`)
], [
  SAY("freddie", `"Shh. It moved. It definitely moved. I'm calling it Gerald."`)
]);

TALK("freddie", "evening1", [
  { when: SUPPED, jump: "after" },
  SAY("freddie", (s) => `"${FR_NAME(s)}! Is this the way to the Commons supper? Don't answer, I can smell it. My nose has never let me down. Except once, with a whale."`, { alias: AL.freddie }),
  { jump: "end" },
  { label: "after" },
  NAR(`Freddie is sitting at the water's edge behind the row with her boots off and her hair still wet, in no hurry at all to go back up the hill to the Tower.`),
  SAY("freddie", `"Two helpings! And nobody poured anything. Mama just put it down and looked at me until I ate it."`),
  SAY("freddie", `"I explained the octopus to the bench. The bench didn't care. The bench was wrong."`),
  LEARN("freddie_x_octopus"),
  { choice: [
    OPT(`"Tell me about the octopus, then."`, { when: NF("chat_freddie_2"), steps: [
      SAY("freddie", `"Three hearts!" Instantly, delighted. "Blue blood! Brains in its arms! It tastes things with its ARMS!"`),
      SAY("freddie", `"I'm making it a card. It plays three things at once, and they all have opinions."`),
      AFF("freddie", 2, "Asked about the octopus") ] }),
    OPT(`"Did the bench hear about the jars?"`, { when: F("chat_freddie_2"), steps: [
      SAY("freddie", `"The bench heard about the jars." Grimly. "And the three hearts. I told it the new bit, too: it tastes things with its ARMS. Nothing."`),
      SAY("freddie", `"I'm making it a card. It plays three things at once, and they all have opinions."`),
      AFF("freddie", 2, "Asked about the octopus") ] }),
    OPT(`"Can we talk about something other than the octopus?"`, [
      SAY("freddie", `"Oh." She deflates for exactly one second. "Yes. Sorry. People say that." A pause. "The bench said it too, in a way."`),
      AFF("freddie", -1, "Didn't want the octopus") ]),
    OPT(`"Will you get back up to the Tower all right?"`, [
      SAY("freddie", `"I could swim it. I won't. There's a path and a lamp." She grins. "And a concierge who'll look at my feet. I'll wipe them. Probably."`), LEARN("freddie_x_swims_everywhere"),
        { choice: [
          OPT(`"Wipe them twice. Make his day."`, [
            SAY("freddie", `"TWICE! He'll faint. He'll have to be poured."`) ]),
          OPT(`"I'll walk you up. It's dark, and you've been in the water all evening."`, [
            SAY("freddie", `"Oh, I'm all right." Cheerfully, but she's already on her feet. "Five brothers walked me everywhere. The Tower path is the first one that's just mine."`),
            AFF("freddie", -1, "Offered to walk me home") ])
        ] } ]),
    OPT(`"Swim tomorrow morning?"`, [
      SAY("freddie", (s) => `"YES. Behind this row, after the board. The water's warmest at the far end, where the stream comes in." She points into the dark. "Standing invitation, ${FR_NAME(s)}. Every morning."`),
      LEARN("freddie_x_swims_everywhere"),
      AFF("freddie", 1, "Wanted to swim") ])
  ] },
  SAY("freddie", `"The board goes up at quarter to eight! I'm going to find myself and then find everybody I like. You're on the list."`),
  { label: "end" }
], [
  SAY("freddie", `"Three hearts. THREE."`)
]);

TALK("freddie", "day2", [
  ...PREB(PRE2),
  SAY("freddie", `"The board's got me in the hundred-and-thirties! I've never been in the hundred-and-thirties of anything. It's like being a very old lady."`, { when: (s) => s.minutes < 700 }),
  SAY("freddie", `"Our guide said 'by invitation' nine times. Seven before lunch. I counted. So I'm inviting you to the tide pools instead. Standing invitation."`, { when: (s) => s.minutes >= 700 }),
  Object.assign(LEARN("freddie_x_tide_pools"), { when: (s) => s.minutes >= 700 }),
  { choice: [
    OPT(`"I accept the invitation."`, [
      SAY("freddie", `"Yes! Bring something to hold. There's always something to hold."`),
      AFF("freddie", 1, "Accepted the invitation") ]),
    OPT(`"What's the Tower actually like?"`, [
      SAY("freddie", `"Quiet. Carpet everywhere, even where carpet shouldn't be. A pool on the terrace with corners. I go down to the Commons for the noise."`), LEARN("freddie_x_prefers_commons") ]),
    OPT(`"What's on today?"`, [
      SAY("freddie", (s) => UP(s) ? `"${CAP(UP(s).t)}! And then the tide pools, because the tide's out after lunch!"` : `"The tide pools! The tide's out after lunch, and nobody's told the crabs about the ladder."`) ])
  ] }
], POOL("freddie", P_FREDDIE), [
  SAY("freddie", (s) => `"${FR_NAME(s)}! Quarter to eight! The board! I've swum here from the Tower. Partly. Mostly the path."`)
]);

// Ortsfassungen Tag 2: die Grundfassung oben (Board, „hundred-and-thirties“) spielt beim Morgenschwimmen hinter der Commons-Reihe
STORY.talkHome.freddie_day2 = ["commons_shore"];
TALK("freddie", "day2@tide_pools", [
  HERE("freddie", `Out on the lava shelf past the cove, {n} lies on her stomach with her goggles down and her nose an inch above a tide pool, talking to it.`),
  SAY("freddie", `"Shh! Gerald's thinking." She points: a starfish, doing nothing whatsoever. "He's been thinking since yesterday. It must be a big one."`),
  SAY("freddie", `"Tour's done! I ran all the way down. Well. The path ran. I mostly fell along it."`, { when: (s) => s.minutes >= 840 }),
  SAY("freddie", (s) => `"When the tide turns it comes in round your feet like tearing silk, ${FR_NAME(s)}. You'll hear it before you feel it. Best noise on the island."`),
  { choice: [
    OPT(`"How do you know it's a he?"`, [
      SAY("freddie", `"Look at him." She does, fondly. "He's got a Gerald face. You can't argue with a face."`) ]),
    OPT(`Lie down beside her on the warm rock and look.`, [
      NAR(`The rock is sharp and warm. The pool is a small, perfect world: anemones, a hermit crab in a borrowed shell, and Gerald.`),
      SAY("freddie", `"THERE! He moved an arm!" A pause. "…No. That was the water." Completely delighted anyway. "Stay. He moves eventually. Everybody does."`),
      AFF("freddie", 1, "Watched Gerald with me"),
      NOTE("freddie", "Spends afternoons at the tide pools, watching a starfish she has named Gerald.") ]),
    OPT(`"Pick him up, so we can see him properly."`, [
      SAY("freddie", (s) => `"NO —" She puts a hand over the pool. "You don't LIFT people out of their houses, ${FR_NAME(s)}." Then, gentler, because you clearly didn't know: "He lives there. We're the visitors."`),
      AFF("freddie", -1, "Wanted to pick Gerald up") ])
  ] }
], [
  SAY("freddie", `"Still thinking." She doesn't look up from the pool. "He's very thorough."`)
]);
// Kassenjob im Campus Store: erst ab Woche 2, nach den Job-Aushängen (Spielgestalter 10.12.2026).
TALK("freddie", "week2@campus_store", [
  HERE("freddie", `Behind the till of the Campus Store, {n} has her goggles pushed up into her hair and is building a pyramid of sunscreen bottles on the counter, for no reason anybody has given her.`),
  SAY("freddie", (s) => `"Welcome to the store, ${FR_NAME(s)}! We have sleeves, noodles, and sunscreen in three strengths: pink, less pink, and lobster."`),
  SAY("freddie", `"I got the slip off the cork wall on Monday! First hand on it!" Happily: "The others on the rota are all upperclassmen. They look at me like I'm a weather event."`),
  SAY("freddie", `Lower: "I'm not supposed to say the sleeves are overpriced. Tomi told me the real number. I've memorized it so I can very carefully not say it."`),
  { choice: [
    OPT(`"Shouldn't those go back on the shelf before somebody sees?"`, [
      NAR(`She takes the pyramid down, bottle by bottle, a little crestfallen.`),
      SAY("freddie", `"The rota boy said 'do something useful'. I thought this was. It was very nearly a lighthouse."`),
      AFF("freddie", -1, "Made me take the pyramid down") ]),
    OPT(`Help her put the last bottle on top.`, [
      NAR(`It wobbles. It holds. The till goes DING for no reason at all, as if in applause.`),
      SAY("freddie", `"A LIGHTHOUSE!" She claps. "We've built a sunscreen lighthouse. Nobody buy anything from the top."`),
      AFF("freddie", 1, "Built the pyramid with me"),
      NOTE("freddie", "Works the till at the Campus Store in the early evenings, and builds things out of the stock when it's quiet.") ]),
    OPT(`"Do they pay you for this?"`, [
      SAY("freddie", `"Partly in noodles." She considers. "And partly in the till. It goes DING. Every time. I'm never going to get tired of it."`) ])
  ] }
], [
  SAY("freddie", `Ding. "Sorry. I just like it."`)
]);
TALK("freddie", "day2@spectral_terrace", [
  HERE("freddie", `Up on the Tower terrace the pool is lit from below, a slab of turquoise with the stars starting where it ends. {n} sits on its edge with her feet in the water, kicking slowly.`),
  SAY("freddie", (s) => `"It's got CORNERS, ${FR_NAME(s)}. You can't swim properly in a pool with corners. You just keep arriving."`),
  SAY("freddie", `"And the edge just stops. Two hundred feet of nothing, then the sea." Cheerfully. "I put my chin on it once. The man at the bar coughed."`),
  { choice: [
    OPT(`"Is it better than the sea?"`, [
      SAY("freddie", `"Nothing's better than the sea." She kicks a slow splash toward the stars. "This is just the sea's hotel room."`) ]),
    OPT(`"At least up here you can swim in peace, away from all the noise."`, [
      SAY("freddie", `"…Peace." She says it the way people say 'a cold'. "That's the trouble with up here. You can hear the pool filter thinking."`),
      AFF("freddie", -1, "Recommended the quiet") ]),
    OPT(`Take your shoes off and put your feet in beside hers.`, [
      NAR(`The water is warm as a bath. Far below, the surf goes on with its own business.`),
      SAY("freddie", `"Lovely!" She kicks once, in welcome. "Now it's a committee. A pool's always better with a committee."`),
      AFF("freddie", 1, "Put his feet in the pool with me") ])
  ] }
], [
  SAY("freddie", `"Corners." She kicks at one. "I still haven't forgiven them."`)
]);

TALK("freddie", "classes", [
  ...PREB(PRE3),
  SAY("freddie", `"First design class is FRIDAY and I've started already! Blank frame, one Creature. I drew a hermit crab. The girl with ink on her fingers said 'cost?' I said 'a shell'."`, { when: D(3) }),
  Object.assign(LEARN("freddie_x_crab_card"), { when: D(3) }),
  SAY("freddie", `"Card design with Chuck! He looked at my crab and said, 'Ah, a squatter.' That's EXACTLY it. Nobody else got that he's a squatter."`, { when: NOT(D(3)) }),
  Object.assign(LEARN("freddie_x_crab_card"), { when: NOT(D(3)) }),
  SAY("freddie", `"Cost is the hard part. Everything in the sea costs exactly what it costs. Nobody gets a discount."`),
  { choice: [
    OPT(`"What would the crab cost?"`, [
      SAY("freddie", `"One. Plus something you were going to throw away anyway." She nods slowly. "That's good. That might be a real card. Don't tell anyone, they'll steal it."`),
      AFF("freddie", 1, "Helped with the crab card"),
        { choice: [
          OPT(`"Make it cost more, though. A crab that cheap will never see play."`, [
            SAY("freddie", `"Oh." The pencil stops. "It's a crab. Crabs are cheap. That's the whole —" She looks at the drawing for a while. "Never mind. I'll think about it."`),
            AFF("freddie", -1, "Said my crab would never see play") ]),
          OPT(`"I won't tell a soul."`, [
            SAY("freddie", `"Good." Very seriously. "Souls talk."`) ])
        ] } ]),
    OPT(`"Draw me something."`, [
      NAR(`She has the rubber notebook out before you've finished asking. Six lines, and there you are: as a crab, rather well-meaning, with one claw raised as if to ask a question.`),
      SAY("freddie", `"There. That's you. Don't argue, it's science."`),
      LEARN("freddie_x_draws_creatures"),
      AFF("freddie", 1, "Asked for a drawing") ]),
    OPT(`"Club Fair this afternoon."`, { when: D(3), steps: [
      SAY("freddie", `"The swim squad's got a stall! Half past two! I'm going to be there at twenty past and wait very obviously."`) ] }),
    OPT(`"Bonfire tonight."`, { when: D(5), steps: [
      SAY("freddie", `"At the Commons pit! I'm coming down from the Tower by sea. It's quicker." A pause. "It isn't."`) ] })
  ] }
], POOL("freddie", P_FREDDIE), [
  SAY("freddie", `"First class at nine! I've got seven pencils, and one of them's waterproof. In case."`)
]);

TALK("freddie", "club_fair", [
  SAY("freddie", `"Swim squad! Sunny wrote my name down before I'd finished saying it. I think she's been waiting for me since the ferry."`, { when: FAIR_ON }),
  Object.assign(LEARN("freddie_x_clubs"), { when: FAIR_ON }),
  SAY("freddie", `"I'm on the swim squad! Sunny says I'm 'a liability with good lungs'. I'm having it embroidered. In my head."`, { when: NOT(FAIR_ON) }),
  Object.assign(LEARN("freddie_x_clubs"), { when: NOT(FAIR_ON) }),
  SAY("freddie", `"Also, I asked the outdoor club whether the sea counts as outdoors. They had a meeting about it. On the spot."`),
  { choice: [
    OPT(`"Does it count?"`, [
      SAY("freddie", `"They said 'technically'." She looks delighted. "I love 'technically'. 'Technically' is a door."`),
        { choice: [
          OPT(`"Walk through it, then."`, [
            SAY("freddie", `"I'm already through." She points at her wet hair. "I'm practically in the sea now."`) ]),
          OPT(`"Ask Sunny before you go out past the buoys, though. Just to be safe."`, [
            SAY("freddie", `"Ask?" As if you'd suggested writing a letter to the sea. "Best not to ask until afterwards. Then it's just a story."`),
            LEARN("freddie_x_asks_afterwards"),
            AFF("freddie", -1, "Told me to ask permission") ])
        ] } ]),
    OPT(`"Sunny's been keeping an eye on you, hasn't she?"`, [
      SAY("freddie", `"Since the ferry! She counts how long I stay under. So I stay down a bit longer each time, to keep her interested."`),
      LEARN("freddie_x_stays_under"),
      NOTE("freddie", "Stays under a little longer each time the lifeguard counts, 'to keep her interested'.") ]),
    OPT(`"When does the swim squad train?"`, [
      SAY("freddie", `"Mornings, early, at the pool. Sunny says six thirty. I said the sea's open all night. She wrote something down."`) ]),
    OPT(`"Coming to the bonfire?"`, { when: (s) => s.day <= 4, steps: [
      SAY("freddie", `"Friday at the Commons pit! Wouldn't miss it. If I get the talking shell I'm telling them about the octopus again."`) ] })
  ] }
], POOL("freddie", P_FREDDIE));

TALK("freddie", "bonfire", [
  SAY("freddie", `"I came down from the Tower by sea!" She is dripping on everybody's towels. "There were lights on the water the whole way. I had to stop and look at all of them."`, { when: BONF_ON }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: BONF_ON }),
  SAY("freddie", `"If I get the talking shell I'm telling them about the octopus again. They'll be nicer about it by firelight. Fire makes people kind."`, { when: AND(BONF_ON, T(0, 1290)) }),
  SAY("freddie", `"Best bonfire! I swam home afterwards. Not all the way. Partway. Then the path."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: NOT(BONF_ON) }),
  SAY("freddie", `"I got the talking shell and told them about the octopus again. They were much nicer about it. Fire makes people kind."`, { when: NOT(BONF_ON) }),
  Object.assign(LEARN("freddie_x_octopus"), { when: NOT(BONF_ON) }),
  { choice: [
    OPT(`"Want a towel?"`, { when: BONF_ON, steps: [
      SAY("freddie", `"Do I — yes. YES. You're a good man. Hold my goggles."`),
      NAR(`You hand her a towel off the nearest log. She wraps it round herself like a cape and sits down by the fire, steaming gently.`),
      AFF("freddie", 2, "Gave me a towel") ] }),
    OPT(`"Fire makes people kind?"`, [
      SAY("freddie", `"And sleepy. And honest. Three of the best things at once. Like an octopus."`),
        { choice: [
          OPT(`"Stay out of the water after dark, though. You can't see a thing out there."`, [
            SAY("freddie", `"I can see everything out there." Gently, and very sure. "It's the one place I always could."`),
            AFF("freddie", -1, "Told me to stay out of the sea") ]),
          OPT(`"Everything's like an octopus, with you."`, [
            SAY("freddie", `"Because everything IS." Beaming. "Eventually."`) ])
        ] } ]),
    OPT(`"Going to town?"`, { when: NOT(BONF_ON), steps: [
      SAY("freddie", `"The fish market! First thing! They'll have things in buckets I've only ever seen in books!"`) ] })
  ] }
], POOL("freddie", P_FREDDIE));

TALK("freddie", "town", [
  SAY("freddie", `"The fish market had an octopus the color of a bruise. I named him. Then they SOLD him." A pause. "I'm in mourning until lunch."`, { when: D(6) }),
  Object.assign(LEARN("freddie_x_octopus"), { when: D(6) }),
  SAY("freddie", `"Town was wonderful. They sold my octopus. I've forgiven them, but I'm drawing them all with very small eyes."`, { when: NOT(D(6)) }),
  SAY("freddie", `"And my sketchbooks came on the Saturday boat! Waterproof ones! Seven! I can draw UNDERWATER now."`),
  LEARN("freddie_x_waterproof_books"),
  { choice: [
    OPT(`"What will you draw first?"`, [
      SAY("freddie", `"The bottom of the cove. Nobody's ever drawn the bottom of the cove. It's been lying there for ages, being ignored."`),
      AFF("freddie", 1, "Asked what I'll draw"),
      NOTE("freddie", "Her waterproof sketchbooks came on the Saturday ferry; she means to draw underwater.") ]),
    OPT(`"It's a fish market, Freddie. What did you think they'd do with him?"`, [
      SAY("freddie", `"I KNOW what they do." A wobble, quickly mended. "I just hadn't finished drawing him yet."`),
      AFF("freddie", -1, "Brushed off the octopus") ]),
    OPT(`"Sorry about the octopus."`, [
      SAY("freddie", `"Thank you." Quite seriously. "He had a good face. I got him down before they wrapped him."`) ]),
    OPT(`"Beach Day this afternoon."`, { when: D(7), steps: [
      SAY("freddie", `"Driftwood Cove! There's a rock out past the swimmers. I'm going to swim to it and back until Sunny runs out of whistle."`) ] })
  ] }
], POOL("freddie", P_FREDDIE));

TALK("freddie", "beach", [
  ...PREB(PRE7),
  NAR(`Freddie is swimming out to the rock and back, out and back, like a needle sewing the cove together. She comes up beside you streaming, goggles pushed up.`, { when: BEACH_ON }),
  Object.assign(LEARN("freddie_x_swims_everywhere"), { when: BEACH_ON }),
  NAR(`Freddie is lying on the warm sand with her arms flung out, crusted with salt and perfectly happy.`, { when: NOT(BEACH_ON) }),
  SAY("freddie", `"Four times to the rock! Sunny whistled at me twice, and both times she was smiling, so it doesn't count."`),
  SAY("freddie", `"Swim round the island with me! Not today. Soon. Two days, and we take sandwiches."`),
  LEARN("freddie_x_swim_island"),
  { choice: [
    OPT(`"Two days and sandwiches. Deal."`, { when: NF("talk_freddie_swim_deal"), steps: [
      SAY("freddie", `"DEAL!" She shakes your hand with a wet one. "I'm holding you to it. I'll draw it up as a contract. With a crab on it."`),
      AFF("freddie", 2, "Agreed to the swim"),
      { flag: "talk_freddie_swim_deal" } ] }),
    OPT(`"Round the whole island? That's crazy. You'll drown."`, [
      SAY("freddie", `"Everybody says drown." A little flat, for Freddie. "Nobody ever says 'how far is it' first."`),
      AFF("freddie", -1, "Said I'd drown") ]),
    OPT(`"I'm not that strong a swimmer."`, [
      SAY("freddie", `"Nobody is, to start with. You start with the rock. Then the next rock." She points. "An island's just a lot of rocks in a row."`) ])
  ] }
], POOL("freddie", P_FREDDIE), [
  SAY("freddie", `"Beach Day! I've been in the sea since nine. I came out for lunch. I'm going back in at two, officially."`)
]);

TALK("freddie", "week2", [
  ...PREB(PRE8),
  SAY("freddie", `"First weekly sheet, and I've gone UP! I beat a second-year on the Terraces. Mizune did it again. I just held the cards."`),
  LEARN("freddie_x_week1_rise", "freddie_x_mizune"),
  SAY("freddie", `"And I've drawn eleven creatures from the cove now. All waterproof. Some are probably cards. Some are probably just friends."`),
  LEARN("freddie_x_waterproof_books"),
  { choice: [
    OPT(`"Show me the eleven."`, [
      NAR(`She flips through the rubbery pages: an eel with a grudge, a starfish pretending to be a rock, a hermit crab in a bottle cap worn at a rakish angle.`),
      SAY("freddie", `"That's the bottle-cap crab. He lives under bungalow four. He has an address."`),
      AFF("freddie", 1, "Looked at the drawings") ]),
    OPT(`"Which ones are cards?"`, [
      SAY("freddie", `"The ones that would cheat." Without hesitating. "Cards always cheat a little. That's what makes them cards."`),
        { choice: [
          OPT(`"What does the eel cheat at?"`, [
            SAY("freddie", `"Hide-and-seek." Gravely. "Badly. On purpose. He wants to be found."`) ]),
          OPT(`"Run them past Chuck before you finish. Saves you drawing duds."`, [
            SAY("freddie", `"They're not duds." Not cross; just certain. "Some of them are friends. You don't run friends past Chuck."`),
            AFF("freddie", -1, "Called my drawings duds") ])
        ] } ]),
    OPT(`"What's on this week?"`, [
      SAY("freddie", (s) => UP(s) ? `"${CAP(UP(s).t)}! And the tide pools every afternoon, which isn't on any poster, which is a scandal."` : `"The tide pools every afternoon! And the swim squad, and the sheet on Monday. It's a very wet timetable."`) ])
  ] }
], POOL("freddie", P_FREDDIE), [
  SAY("freddie", `"Quarter to eight! The printed sheet! I swam here! Partly!"`)
]);

TALK("freddie", "tod", [
  SAY("freddie", `"I heard singing from the cove at midnight! Was that all of you? I was in the Tower bath. It's like a rowboat. I could hear you through the window."`),
  SAY("freddie", `"Fiona didn't ask me. I'd have been terrible at it. I tell everybody everything anyway, so there's nothing left to dare. I'd have dared everybody into the sea."`),
  LEARN("freddie_x_no_secrets"),
  { choice: [
    OPT(`"You'd have been good at the dares."`, [
      SAY("freddie", `"I'd have swum somewhere! At night! Sunny would have had a fit." She looks thoughtful. "Next time."`) ]),
    OPT(`"Probably best she didn't. You'd have told everyone everything."`, [
      SAY("freddie", `"…Yes." Cheerful, nearly. "That's what I said. It sounds different when somebody else says it."`),
      AFF("freddie", -1, "Agreed I'd blab") ]),
    OPT(`"Nothing left at all?"`, [
      SAY("freddie", `"Five brothers. Nothing about me has been private since I was four." She grins. "It's very freeing."`),
      LEARN("freddie_x_five_brothers"),
      AFF("freddie", 1, "Asked") ])
  ] },
  SAY("freddie", (s) => `"Anyway! ${CAP(UP(s).t)}! I'll be there, probably damp."`, { when: UPK() })
], POOL("freddie", P_FREDDIE));
// ══════════ Plätze ══════════
// [Figur, Tag, Ort der Geschichte (lid), [Karte, x, y], Bedingung]. Je Figur gilt die ERSTE Zeile, deren Bedingung passt; darum
// stehen die Ereignisse (Club Fair, Bonfire, Stadt, Strand) vor den Tagesplätzen. Die Tagesplätze ab Tag 2 füllen die Lücken im
// Tagesplan von 91-ambient.js (dessen Zeilen weichen von selbst, sobald hier ein Platz derselben Figur gilt).
const POST = EP("post_placement");
const EVE = AND(EP("evening1"), T(1080, 1380));
const EVE_AFTER = AND(EVE, SUPPED);                                   // nach dem Welcome Supper (Viktor kommt erst dann zurück)
const FAIR = AND(D(3), T(870, 1020));                                 // Club Fair, Quad
const BONF = AND(D(5), T(1140, 1335));                                // Bonfire Mixer, Bonfire Pit
const TOWN = AND(D(6), T(600, 1080));                                 // Stadtsamstag, Port Mulligan
const MARKET = AND(D(6), T(1110, 1290));                              // Night Market, alter Zollhof am Hafen
const BEACH = AND(D(7), T(840, 1020));                                // Beach Day, Driftwood Cove
const DAY2 = (a, b) => AND(FROM(2), T(a, b));
const SPOTS = [
  // ── Nathan ── (bis 18:00 in Bungalow 7, 00-world.js; 07:00–07:40 und ab 21:00 im Zimmer, 91-ambient.js)
  ["nathan", "eve", "commons_beach", ["commons", 49, 23], EVE],
  ["nathan", "fair", "quad", ["campus_core", 30, 31], FAIR],
  ["nathan", "bonf", "bonfire_pit", ["commons", 48, 33], BONF],
  ["nathan", "town", "main_street", ["town_north", 34, 23], TOWN],
  ["nathan", "market", "night_market", ["harbour", 33, 17], MARKET],
  ["nathan", "beach", "beach_cove", ["tide", 46, 31], BEACH],
  ["nathan", "board", "quad", ["campus_core", 37, 32], DAY2(460, 500)],
  ["nathan", "terr", "duel_terraces", ["campus_west", 57, 48], DAY2(660, 840)],
  ["nathan", "row", "commons_beach", ["commons", 50, 24], DAY2(840, 1080)],
  ["nathan", "kitchen", "commons_kitchen", ["commons__0", 4, 6], DAY2(1080, 1170)],
  ["nathan", "pit", "bonfire_pit", ["commons", 48, 33], DAY2(1170, 1260)],
  // ── Baylee ── (bis 18:00 in Bungalow 7; 08:00–14:00 Gewächshaus, ab 21:30 im Zimmer)
  ["baylee", "eve", "commons_beach", ["commons", 50, 23], EVE],
  ["baylee", "fair", "quad", ["campus_core", 45, 23], FAIR],
  ["baylee", "bonf", "bonfire_pit", ["commons", 49, 35], BONF],
  ["baylee", "town", "harbor", ["harbour", 40, 37], AND(D(6), T(600, 840))],
  ["baylee", "beach", "beach_cove", ["tide", 42, 29], BEACH],
  ["baylee", "steps", "commons_beach", ["commons", 49, 25], DAY2(330, 480)],
  ["baylee", "shutters", "commons_beach", ["commons", 11, 22], DAY2(840, 1080)],
  ["baylee", "kitchen", "commons_kitchen", ["commons__0", 7, 4], DAY2(1080, 1170)],
  ["baylee", "porch", "commons_beach", ["commons", 50, 23], DAY2(1170, 1290)],
  // ── Ed ── (07–11 Reihe, 12–14 Arcade, ab 18:00 Main Street)
  ["ed", "post", "beach_cove", ["tide", 53, 26], POST],
  ["ed", "eve", "commons_beach", ["commons", 36, 22], EVE],
  ["ed", "fair", "quad", ["campus_core", 26, 31], FAIR],
  ["ed", "bonf", "bonfire_pit", ["commons", 46, 35], BONF],
  ["ed", "town", "main_street", ["town_north", 40, 24], TOWN],
  ["ed", "market", "night_market", ["harbour", 35, 16], MARKET],
  ["ed", "beach", "beach_cove", ["tide", 53, 26], BEACH],
  ["ed", "rocks", "beach_cove", ["tide", 53, 26], DAY2(840, 1080)],
  // ── Tomi ── (11–14 Lounge, 14–18 Pool, 18–22 Arcade)
  ["tomi", "post", "commons_beach", ["commons", 33, 22], POST],
  ["tomi", "eve", "commons_beach", ["commons", 11, 23], EVE],
  ["tomi", "fair", "quad", ["campus_core", 39, 36], FAIR],
  ["tomi", "bonf", "bonfire_pit", ["commons", 45, 32], BONF],
  ["tomi", "town", "main_street", ["town_north", 26, 31], TOWN],
  ["tomi", "market", "night_market", ["harbour", 31, 15], MARKET],
  ["tomi", "beach", "beach_cove", ["tide", 38, 27], BEACH],
  ["tomi", "steps", "commons_beach", ["commons", 33, 22], DAY2(420, 660)],
  // ── Viktor ── (07–14 Leuchtturm, ab 18:00 am Pool)
  ["viktor", "post", "waterfall", ["falls", 31, 25], POST],
  ["viktor", "eve", "commons_kitchen", ["commons__0", 3, 5], EVE_AFTER],
  ["viktor", "fair", "quad", ["campus_core", 25, 32], FAIR],
  ["viktor", "bonf", "bonfire_pit", ["commons", 53, 35], BONF],
  ["viktor", "town", "harbor", ["harbour", 19, 34], TOWN],
  ["viktor", "market", "night_market", ["harbour", 40, 15], MARKET],
  ["viktor", "beach", "beach_cove", ["tide", 58, 24], BEACH],
  ["viktor", "map", "commons_kitchen", ["commons__0", 3, 5], DAY2(840, 1020)],
  // ── Sammy ── (14–18 Lounge, 18–21 Theater; Strang 43 hat Vorrang)
  ["sammy", "post", "commons_beach", ["commons", 39, 23], POST],
  ["sammy", "eve", "commons_beach", ["commons", 39, 23], EVE],
  ["sammy", "fair", "quad", ["campus_core", 30, 27], FAIR],
  ["sammy", "bonf", "bonfire_pit", ["commons", 39, 32], BONF],
  ["sammy", "town", "main_street", ["town_north", 30, 22], TOWN],
  ["sammy", "market", "night_market", ["harbour", 29, 13], MARKET],
  ["sammy", "beach", "beach_cove", ["tide", 42, 25], BEACH],
  ["sammy", "quad", "quad", ["campus_core", 24, 35], DAY2(450, 540)],
  ["sammy", "porch", "commons_beach", ["commons", 40, 23], DAY2(1260, 1350)],
  // ── Tobias ── (07–11 Waschküche, 14–18 Bootshaus, ab 18:00 Hafen)
  ["tobias", "post", "ferry_dock", ["gate", 40, 30], POST],
  ["tobias", "eve", "commons_beach", ["commons", 41, 25], EVE],
  ["tobias", "fair", "quad", ["campus_core", 46, 31], FAIR],
  ["tobias", "bonf", "bonfire_pit", ["commons", 51, 33], BONF],
  ["tobias", "town", "main_street", ["town_north", 45, 30], TOWN],
  ["tobias", "beach", "beach_cove", ["tide", 45, 26], BEACH],
  ["tobias", "gym", "gym", ["campus_sw__3", 16, 9], DAY2(660, 840)],
  // ── Dmitri ── (11–15 Hängematte hinter der Reihe, ab 18:00 vor der Lounge; nachts auf der Veranda von Bungalow 6)
  ["dmitri", "post", "commons_shore", ["commons", 26, 38], POST],
  ["dmitri", "eve", "commons_beach", ["commons", 42, 23], EVE],
  ["dmitri", "fair", "quad", ["campus_core", 43, 24], FAIR],
  ["dmitri", "bonf", "bonfire_pit", ["commons", 43, 36], BONF],
  ["dmitri", "market", "night_market", ["harbour", 37, 13], MARKET],
  ["dmitri", "beach", "beach_cove", ["tide", 55, 30], BEACH],
  ["dmitri", "porch", "commons_beach", ["commons", 42, 23], DAY2(1320, 1440)],
  // ── Freddie ── (11–17 Gezeitentümpel, 17–20 Campus Store außer sonntags)
  ["freddie", "post", "tide_pools", ["tide", 21, 26], POST],
  ["freddie", "eve", "commons_shore", ["commons", 27, 39], EVE],
  ["freddie", "fair", "quad", ["campus_core", 41, 35], FAIR],
  ["freddie", "bonf", "bonfire_pit", ["commons", 46, 37], BONF],
  ["freddie", "town", "fish_market", ["harbour", 15, 24], AND(D(6), T(600, 780))],
  ["freddie", "beach", "beach_cove", ["tide", 50, 38], BEACH],
  ["freddie", "swim", "commons_shore", ["commons", 33, 42], DAY2(435, 540)],
  ["freddie", "terrace", "spectral_terrace", ["spectral", 31, 41], DAY2(1200, 1320)],
];

// Vorrang anderer Szenen derselben Figur (Stränge 41–44, Placement-Nachmittag, 90-people.js): nicht die Tagesplan-Zeilen
// (_amb, 91-ambient.js) und keine Gesprächsplätze (talk_…, 99-talk-route.js).
const OTHERS = {};
const othersOf = (id) => { if (!OTHERS[id]) { OTHERS[id] = [];
  for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite === id && !o._amb && !/^talk_/.test(String(o.id || ""))) OTHERS[id].push(o); }
  return OTHERS[id]; };
const shown = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (typeof cmpCond === "function" ? cmpCond(s, o.when) : o.when == null); } catch (e) { return false; } };
const busy = (id, s) => othersOf(id).some(o => shown(o, s));
const todLate = (s) => !!DAYS.todTonight(s) && (s.minutes >= 1290 || s.minutes < 330);   // am Truth-or-Dare-Abend sitzen alle am Feuer
const BY = {};
for (const r of SPOTS) (BY[r[0]] = BY[r[0]] || []).push(r);
for (const r of SPOTS) {
  const [id, tag, lid, spot, cond] = r, before = BY[id].slice(0, BY[id].indexOf(r));
  STORY.talkAt.push({ id, lid, spot, tag: "g2_" + id + "_" + tag, when: (s) => {
    try { return !!s && !!cond(s) && !before.some(q => q[4](s)) && !todLate(s) && !(s.flags || {})["follow_" + id] && !busy(id, s); }
    catch (e) { return false; } } });
}
})(defineWorld,defineScene);</script>
