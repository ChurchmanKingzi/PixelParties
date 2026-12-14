<script>/* 93-talk-sd2.js */
// TAGES-DIALOGE TAG 2, ABEND NACH DER RALLYE (Pläne: 91u-plans-d2.js). Pilot: Inya.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
SD.scene("inya", 2, "ev", [
  { text: "Inya comes round the end of the cove at a dead run, takes the turn at the rocks without slowing, and only drops to a walk when she sees you." },
  T("inya", (s) => "\"Don't say it.\" She is breathing hard and not pretending otherwise. \"" + ORD(SD.rank("inya", s)).replace(/^./, (c) => c.toUpperCase()) + ". In a field of twelve, with Anni reading the map and Eberhart reading the sky, and I did not need to be first, I needed to be ahead of Gideon.\""),
  { choice: [
    { text: "\"Gideon had no failed attempts.\"", steps: [
      ME("\"Gideon didn't have one failed attempt. Everybody else on that board has at least one.\""),
      T("inya", "\"That was meant to be comforting?\" A flat beat. \"It's accurate. It's also exactly the kind of accurate that goes straight into my notebook.\""),
    ] },
    { text: "\"Have you been running since the square?\"", steps: [
      ME("\"You've been running since the square?\""),
      T("inya", "\"Since the ferry stop.\" She points one finger at the sea. \"Two laps of this, then supper. Come on the third one if you want to be useful.\""),
    ] }
  ] },
  T("inya", "\"Class tomorrow, the fair after.\" She is already turning back to the water. \"Tonight I run it off.\"")
]);
})(defineWorld, defineScene);
</script>
