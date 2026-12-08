<script>/* 99z-ladder-event.js */
// Teil des Ladder-Moduls (50l-ladder.js): die Herausforderung an Rowan in der freien Zeit. Steht als LETZTES Ereignis in der Liste, damit
// jedes Ereignis der Geschichte, das zur selben Zeit fällig ist, vorgeht. Story-Autoren brauchen diese Datei nicht.
(function (world, scene) {
STORY.world.events.push({ id: "lad_call", scene: "lad_call", once: false, from: "18:05", to: "21:00",
  when: (s) => !!(STORY.ladder && STORY.ladder.due(s)) });
})(defineWorld, defineScene);
</script>
