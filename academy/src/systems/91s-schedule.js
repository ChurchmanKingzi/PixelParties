<script>/* 91s-schedule.js */
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// TAGESPLÄNE DER FIGUREN (GESCHLOSSENES MODUL, Spielgestalter 14.12.2026: „frische Dialoge jeden Nachmittag, laufende NPCs und feste,
// über Tage verschiedene Pläne/Aufenthaltsorte je Charakter“). Story-Dateien müssen diese Datei NICHT lesen; sie tragen Pläne und Tages-Szenen
// über die Schnittstelle STORY.sched ein.
//
// Idee: Eine Figur hat für einen Tag eine Reihe von ABSCHNITTEN (Uhrzeit von–bis, Ort, Platz, optional ein Weg). Aus jedem Abschnitt wird ein
// Bühnenplatz (STORY.stageAt, 99-talk-route.js): er geht dem alten Tagesplan (91-ambient.js PLAN), den Gesprächsplätzen (STORY.talkAt) und den
// Wohnsitzen vor, solange er gilt; außerhalb der Abschnitte bleibt alles wie bisher. Zu jedem Abschnitt gehört eine EINMALIGE Tages-Szene
//     sd_<figur>_<tag>_<abschnitt>      (z. B. sd_inya_4_pm); sie spielt, solange sie nicht gespielt ist, danach (oder wenn es sie nicht gibt)
// die Stufen-Szene des Tages (talk_<figur>_<stufe>, 06-talk.js). Die Hülle mit Fragerunde, Deck, Geschenk und Duell kommt von selbst.
//
// SCHNITTSTELLE  STORY.sched
//   set(id, tag, [abschnitt…])   trägt den Tag einer Figur ein (nochmaliges Setzen ersetzt nichts: erst delete). Abschnitt:
//        { from: "14:30", to: "16:00", lid: "<Ort der Geschichte>", spot: [karte, tx, ty],  // wie STORY.talkAt
//          slot: "pm",                  // Name für die Szenen-Id (Standard: Beginn ohne Doppelpunkt, "1430")
//          walk: STORY.sched.loop(...), // optional: die Figur geht (siehe unten)
//          eve: true,                   // nach der Tages-Szene den Abend-Wiedersehensteil der Stufen-Szene (eve_<figur>_<stufe>) spielen; Standard: ab 18:00 ja
//          when: (s) => …,              // optional zusätzliche Bedingung (z. B. Rallye gespielt)
//          note: "joggt die Runde um den Quad" }   // Absichtsnotiz für Autoren (Prüfwerkzeug), nicht im Spiel
//   loop(punkte, o) / ping(punkte, o) / once(punkte, o)   Wege: Zellen [[tx, ty], …] auf der Karte des Platzes; Rundlauf, Hin und Her, einmal.
//        o: { speed (Pixel/s, Standard 30), jog: true (62), pause: [min, max] Sekunden an jedem Punkt }
//   at(id, s) → Abschnitt, der jetzt gilt, oder null · day(id, tag) → Abschnitte · sceneId(id, tag, abschnitt) → Szenen-Id der Tages-Szene
//   all() → { id: { tag: [abschnitt…] } }  (Prüfwerkzeug: node academy/tools/sched.js)
// Bewegung: engine.js (strollTick) lässt die Figur auf der Karte gehen, auf der Rowan steht; sie bleibt stehen, wenn er sie anspricht, eine Szene
// läuft oder er im Weg steht. Wechsel der Karte (Joggen zum Quad und zurück) = zwei Abschnitte mit anderem Platz.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1]); };
const PLANS = {};
STORY.stageAt = STORY.stageAt || [];

const route = (mode) => (to, o) => Object.assign({ to, mode }, o && o.jog ? { speed: 62, pause: [0, 0.3] } : {}, o && o.speed ? { speed: o.speed } : {}, o && o.pause ? { pause: o.pause } : {});
const loop = route("loop"), ping = route("ping"), once = route("once");

const slotName = (a) => a.slot || String(a.from).replace(":", "");
const sceneId = (id, tag, a) => "sd_" + id + "_" + tag + "_" + (typeof a === "string" ? a : slotName(a));

function set(id, tag, list) {
  if (!id || !tag || !Array.isArray(list)) throw new Error("sched.set(id, tag, [Abschnitt…])");
  PLANS[id] = PLANS[id] || {};
  if (PLANS[id][tag]) throw new Error("sched: " + id + " hat Tag " + tag + " schon");
  PLANS[id][tag] = list.map((a) => Object.assign({}, a));
  for (const a of PLANS[id][tag]) {
    const from = HM(a.from), to = HM(a.to), dscene = sceneId(id, tag, a);
    STORY.stageAt.push({ id, lid: a.lid, spot: a.spot, walk: a.walk || undefined, own: true, dscene, eve: a.eve != null ? !!a.eve : from >= 1080, tag: "sd" + tag + "_" + slotName(a),
      when: (s) => s.day === tag && s.minutes >= from && s.minutes < to && !(s.flags || {})["follow_" + id] && (!a.when || !!a.when(s)) });
  }
}
const day = (id, tag) => (PLANS[id] && PLANS[id][tag]) || [];
const at = (id, s) => { if (!s) return null; for (const a of day(id, s.day)) if (s.minutes >= HM(a.from) && s.minutes < HM(a.to)) return a; return null; };

STORY.sched = { set, loop, ping, once, at, day, sceneId, all: () => PLANS, HM };

})(defineWorld, defineScene);
</script>
