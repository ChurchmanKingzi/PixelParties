<script>/* 92-farewell.js */
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// ABSCHIED BEI ZEITSCHWELLE (geschlossenes Modul). Story-Autoren müssen diese Datei NICHT lesen.
// Spielgestalter 8.12.2026: „Wenn man mit einem NPC interagiert und durch diese Interaktion (inklusive durch ein Duell) ein
//   Time-Threshold überschritten wird, nach dem der NPC woanders sein sollte, soll er sich aktiv von einem verabschieden statt einfach
//   weg zu sein! Eine Nachricht (personalisiert, situationsabhängig, wahlweise mit oder ohne Erwähnung des Zielorts) und ein
//   physisches Weggehen bis aus dem Sichtfeld des Spielers, ehe die Figur verschwindet.“
//
// WIE ES GREIFT (Engine, _tail.html: farewellStart/farewellCheck/farewellWalk in conversation()):
//   · Beim Ansprechen einer Figur auf der Karte merkt sich die Engine ihren Platz (Objekt, Kachel) und die Uhrzeit.
//   · Am Ende des Gesprächs (nach allen Szenen und Ereignissen, auch nach einem Duell): Steht sie jetzt NICHT mehr dort, und hätte sie
//     mit derselben Spiellage zur Startzeit noch dort gestanden (also nur die Uhr ist schuld, kein Flag/keine Szene), verabschiedet
//     sie sich mit einer Zeile aus diesem Modul und geht auf der Karte sichtbar weg (zur Tür bzw. zum Kartenrand in Richtung ihres
//     neuen Platzes, sonst weg von Rowan), bis sie aus dem Bild ist; erst dann verschwindet sie. Klick oder Taste kürzt ab.
//   · Nicht bei einem harten Schnitt (Tagesende, Schwarzblende mit Ortswechsel), nicht bei Begleitern, nicht wenn sie schon in der
//     Szene gegangen ist (dann nur das Weggehen auf der Karte), nicht wenn Rowan den Ort gewechselt hat (dann nur die Zeile).
// ZEILEN: 92-farewell-lines.js (STORY.farewellLines[id] = { to: [3 mit {to}], plain: [2], duel: [1] } in der Stimme jeder Figur);
//   fehlt eine Figur, nimmt line() die allgemeinen Zeilen unten (DEF).
// SCHNITTSTELLE: STORY.farewell.line(id, s, { lid, duel }) → Text · STORY.farewell.to(s, id, lid) → „to the Library“ / „home“ / null.
//   Situation: nach einem Duell die duel-Zeile; sonst mit Ziel (2 von 3 Malen, wenn eins bekannt ist) oder ohne; reihum je Figur
//   (vars.fw_<id>), damit sich nichts sofort wiederholt.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const LATE = (s) => s.minutes >= 1260 || s.minutes < 300;
// Zielort als Wendung mit Präposition („home“, „to bed“, „to the Library“, „back to my room“); null = nicht nennen
const ROOMS = /^(commons_room|rare_room|spectral_suite|rare_common_room|spectral_lobby|rare_lobby)$/;
const SPECIAL = {
  cafeteria: () => "to the Mess",
  commons_kitchen: (s) => s.minutes >= 1080 && s.minutes < 1170 ? "to Mama's for supper" : "to Mama's kitchen",
  commons_beach: (s) => LATE(s) ? "back to the row" : "down to the Commons",
  bonfire_pit: () => "down to the fire",
  bar: () => "to the Mulligan",
  duel_terraces: () => "up to the Terraces",
  library: () => "to the Library",
  great_arena: () => "to the Arena"
};
function to(s, id, lid){
  if (!lid) return null;
  try { if (STORY.homes && STORY.homes.at && STORY.homes.at(id, s)) return LATE(s) ? "to bed" : "home"; } catch (e) {}
  if (ROOMS.test(lid)) return LATE(s) ? "to bed" : "back to my room";
  if (SPECIAL[lid]) return SPECIAL[lid](s);
  const loc = W.locations[lid]; if (!loc || !loc.name) return null;
  let n = String(loc.name).replace(/\s*\(.*?\)\s*/g, " ").split(" — ")[0].trim();
  if (!n || /^A /.test(n)) return null;
  if (/^The /.test(n)) n = "the " + n.slice(4);
  return "to " + n;
}
// Allgemeine Zeilen (Figuren ohne eigenen Eintrag)
const DEF = {
  to: ["\"Is that the time? Sorry, I have to get {to}. We'll finish this another day.\"",
    "\"Oh, no. I was meant to be heading {to} ten minutes ago.\" An apologetic wave, already moving.",
    "\"I'll have to run {to}, sorry. Good talking, Rowan.\""],
  plain: ["\"Sorry, I've lost track of the time completely. I have to go.\"",
    "\"That's me late. Another time, Rowan.\" And off, at a pace just short of running."],
  duel: ["\"Good game. Really. And now I'm late, so I have to run.\""]
};
const LINES = () => STORY.farewellLines || {};
function line(id, s, ctx){
  ctx = ctx || {};
  const L = LINES()[id] || DEF, dest = to(s, id, ctx.lid), v = V(s), k = "fw_" + id, n = v[k] || 0;
  v[k] = n + 1;
  const ok = (t) => t && (t.indexOf("{to}") < 0 || !!dest);
  let pool = [], i = n;   // i: Zähler innerhalb des Vorrats, sonst käme die dritte to-Zeile nie dran (n % 3 ist dort nie 2)
  if (ctx.duel) pool = (L.duel || DEF.duel).filter(ok);
  if (!pool.length && dest && n % 3 !== 2) { pool = (L.to || DEF.to).filter(ok); i = n - Math.floor(n / 3); }
  if (!pool.length) { pool = (L.plain || DEF.plain).filter(ok); i = dest ? Math.floor(n / 3) : n; }
  if (!pool.length) pool = DEF.plain;
  const t = pool[i % pool.length];
  return t.replace("{to}", dest || "");
}
STORY.farewell = { line, to, DEF };

})(defineWorld, defineScene);</script>
