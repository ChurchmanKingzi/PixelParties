<script>/* 99z-ladder-event.js */
// Teil des Ladder-Moduls (50l-ladder.js): die Herausforderung an Rowan in der freien Zeit. Steht als LETZTES Ereignis in der Liste, damit
// jedes Ereignis der Geschichte, das zur selben Zeit fällig ist, vorgeht. Story-Autoren brauchen diese Datei nicht.
// Außerdem: die Schiedsrichter im Dienst (Rotation, 50l-ladder.js) als Zeilen des Bevölkerungsplans (91-ambient.js, vorn eingereiht,
// damit der Dienst vor ihren übrigen Plätzen gilt; im Dienst sind sie laut Dienstplan sonst nirgends) und als Figuren am Stempeltisch.
(function (world, scene) {
STORY.world.events.push({ id: "lad_call", scene: "lad_call", once: false, from: "15:10", to: "21:00",
  when: (s) => !!(STORY.ladder && STORY.ladder.due(s)) });

const A = STORY.ambient, L = STORY.world.locations, TABLE = ["campus_west", 54, 46];
if (A && A.PLAN && L.duel_terraces) {
  const objs = (L.duel_terraces.objects = L.duel_terraces.objects || []);
  for (const id of Object.keys(STORY.ladderRefs || {})) {
    if (id === "zeynep") continue;                                   // Zeynep steht über ihre eigene Zeile (91-ambient.js) am Tisch
    const row = [id, "ref", "duel_terraces", TABLE, (s) => !!(STORY.ladder && STORY.ladder.onDuty(s, id)), "15:00", "22:00"];
    A.PLAN.unshift(row);
    const name = (STORY.world.cast[id] && STORY.world.cast[id].name) || id;
    const alias = (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || "Referee";
    const base = { sprite: id, scene: "ladref_talk_" + id, spot: TABLE, free: true, _amb: true };
    objs.push(Object.assign({}, base, { id: "ladref_" + id, label: alias, when: (s) => !s.flags["met_" + id] && A.active(row, s) }));
    objs.push(Object.assign({}, base, { id: "ladref_" + id + "_m", label: name, when: (s) => !!s.flags["met_" + id] && A.active(row, s) }));
  }
}
})(defineWorld, defineScene);
</script>
