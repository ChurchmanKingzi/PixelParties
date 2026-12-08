<script>/* 99z-ladder-call.js */
// Herausforderung an Rowan in der freien Zeit (Logik und Szenen: 50c-ladder-life.js). Steht als LETZTES Ereignis in der Liste, damit
// jedes Ereignis der Geschichte, das zur selben Zeit fällig ist, vorgeht.
(function (world, scene) {
STORY.world.events.push({ id: "lad_call", scene: "lad_call", once: false, from: "15:10", to: "21:00",
  when: (s) => !!(STORY.ladderLife && STORY.ladderLife.due(s)) });
})(defineWorld, defineScene);
</script>
