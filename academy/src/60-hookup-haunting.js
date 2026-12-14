<script>/* 60-hookup-haunting.js */
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// DER HOOK-UP HAUNTING (geschlossenes Modul; erstes Rätsel, Slow Burn). Story-Autoren müssen diese Datei NICHT lesen.
// Bibel: plot.ENTITIES.hookup_haunting (start, rules, victims), TIMELINE t_pink_light (Tag 2, Night, commons_room), MYSTERIES
//   („The light behind the bungalows“). Spielgestalter 8.12.2026: „Sollte nicht in der Nacht von Tag 2 auf 3 die erste
//   Haunting-Szene spielen? Die kam bei mir nicht.“ — Sie war geplant, aber nie geschrieben; hier ist sie.
//   Spielgestalter 14.12.2026: DER GEIST IST NIE ZU SEHEN, nur sein Widerschein (rosa Farbe auf Wänden, Sand, Glas, Gras). Er kommt von Heddas
//   Bungalow 2 aus Westen, zieht im Bogen am Fenster von Bungalow 7 vorbei und verschwindet nach Nordosten (zum Hauptcampus), bevor Rowan am Fenster ist.
//
// SCHNITTSTELLE
//   STORY.haunting.due(s)   Spielt heute Nacht das rosa Licht? (die Nacht von Tag 2 auf 3; schlief Rowan da nicht in Bungalow 7,
//                           ersatzweise die nächste Nacht dort). sleep (45-days.js) ruft danach die Szene "haunt_light" zwischen
//                           „You sleep“ und dem Morgen; die Szene setzt die Uhr auf 02:50 des Aufwach-Tags (vars.sleep_wake,
//                           siehe sleep).
//   STORY.haunting.morning(s)  Am Morgen danach eine Zeile (Szene "haunt_morning", sleep ruft sie nach dem Tageswechsel).
// ABLAUF (Bibel, start): Rowan schläft schlecht, wacht von einem fernen Kichern auf (klingt nach einem Mädchen), sieht am Fenster
//   ein schwaches, zärtliches Rosa hinter einem der anderen Bungalows (nicht in direkter Sicht). Wieder schlafen oder hinaus: Er folgt
//   dem Licht (DREI Wahlen: zurück ins Bett / vorsichtig hinterher: Licht geht vor Verlassen der Commons verloren, nur die Richtung Hauptcampus ist sicher /
//   schnell hinterher: der Widerschein bleibt in Sicht, „sie rennt“, bis Rare Hall; dort Wahl Tür (verschlossen) / Umschauen (zu dunkel) / zurück) über den Campus bis zur Rare Hall und verliert es dort (es verschwindet hinter der Halle; nur „in Eberharts Nähe“, nicht sichtbar sein Zimmer — Spielgestalter 8.12.2026). Verwirrt zurück ins Bett.
//   Slow Burn: nichts, was bei Tag nicht auch eine gewöhnliche Erklärung haben könnte. Opfer dieser Nacht (nur Eberhart, ab Tag 3
//   verliebt in Hedda) zeigt diese Szene NICHT; das ist der nächste Baustein (noch offen).
// FLAGS (gesetzt): haunt_light_done, haunt_light_seen, haunt_followed (vorsichtig oder schnell), haunt_chased (schnell), haunt_door, haunt_look, haunt_morning_done. VARS: haunt_night (Abend-Tag der Nacht).
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k];
const NIGHT = (s) => s.minutes < 720 ? s.day - 1 : s.day;                 // der Abend, mit dem diese Nacht begann
const due = (s) => !(s.flags || {}).haunt_light_done && !!(s.flags || {}).pp_day2_note && (NIGHT(s) === 2 || NIGHT(s) === 3);
const morning = (s) => !!(s.flags || {}).haunt_light_done && !(s.flags || {}).haunt_morning_done && (V(s).haunt_night || 0) === s.day - 1;
STORY.haunting = { due, morning };

scene("haunt_light", {
  background: "commons_room",
  steps: [
    { flag: "haunt_light_done" },
    { flag: "haunt_light_seen" },
    { run: (s) => { const v = V(s); v.haunt_night = NIGHT(s); s.day = v.sleep_wake || NIGHT(s) + 1; s.minutes = 170; } },
    { fx: "fadein", ms: 600 },
    { text: "You wake all at once, the way you do on a ferry when the engine changes its note. The room is black. The fan has stopped, or you have stopped hearing it." },
    { text: "Across the room Nathan breathes like a slow tide. Baylee, under the window, is a long dark shape that does not move." },
    { text: "Then, from somewhere outside, off to the west: a giggle." },
    { sfx: "pull_sparkle" },
    { text: "Light, delighted, a girl's, and moving. It doesn't sound like somebody being funny. It sounds like somebody being pleased." },
    { text: "On the ceiling above your bunk a faint wash of pink slides from the left-hand wall to the right, slow and soft, like the color off a pane of glass that something is passing behind." },
    { text: "You are at the shutters before you've decided to be. The pink has come round the back of the row from the west, from the direction of bungalow 2, Hedda's, in one long curve. By the time you have the slats open it has already gone by." },
    { text: "You see it only on things. The sand behind the row, flushed rose. The whitewashed side of the next bungalow, tinted like the inside of a shell. A glint in the rain barrel, and then not." },
    { text: "It slides away over the dunes to the northeast, toward the main campus. Whatever makes it is always a corner ahead: behind a hedge, behind a roof, behind the curve of the dune." },
    { text: "The giggle comes once more, thinner now, and the pink thins with it." },
    { think: "Five to three, near enough. Who is up at this hour? And who giggles like that, on their own, in the middle of the night?" },
    { choice: [
      { text: "Go back to bed.", steps: [
        { text: "You stay a while longer with your forehead against the slats. The last of the color fades off the dune grass. Nothing comes back." },
        { think: "Somebody's business. Somebody up late and pleased about it. Not mine." },
        { text: "You lie down and pull the sheet up to your ears. If the giggle comes again, you are asleep." }
      ] },
      { text: "Follow it, carefully.", steps: [
        { flag: "haunt_followed" },
        { text: "You pull on yesterday's shirt and ease the door so it doesn't stick. It sticks anyway, and then gives." },
        { bg: "commons_beach" },
        { sfx: "footstep" },
        { text: "You keep to the walls of the row, in their shadow, and go slowly, the way you would past a dog you don't know. The boards are cold under your bare feet." },
        { text: "The pink is a long way along the dunes by now. It shows as a stain on the dune grass, on the pale underside of a gull perched on a rail, on the wet roof of the last bungalow, and each time you look for it it is fainter." },
        { text: "At the end of the row you stop. The path to the main campus climbs away in front of you, black between its dark lamp posts. The last of the color is on the first of them, on the glass, and then it isn't." },
        { text: "You stand there until your feet go numb. No more giggling, no more pink. All you know for sure is the direction: up the path, toward the main campus." },
        { think: "Somebody walked through the Commons in the dark, and then out of it. That's all I've got." },
        { bg: "commons_room" },
        { sfx: "footstep" },
        { text: "The walk back is the longest part of the night. Bungalow 7's door sticks, and then gives." },
        { text: "From the bunk under the window Baylee says, quite clearly, without waking up: \"Not you, Daisy. Back in the barn.\"" },
        LEARN("baylee_8", "baylee_x_cow_daisy"),
        { text: "You lie awake for a long time, watching the dark between the slats for any color at all. There isn't any." }
      ] },
      { text: "Go after it, fast.", steps: [
        { flag: "haunt_followed" },
        { flag: "haunt_chased" },
        { text: "You are out of the bunk and through the door before the giggle has quite finished. It sticks, and you shoulder it, and it gives." },
        { bg: "commons_beach" },
        { sfx: "footstep" },
        { text: "Bare feet on the cold boards, then sand, then the hard path. The pink is in sight, and you hold onto that: a wash of rose on the dune grass ahead, on a rail, on the pale side of a shed, always one corner on." },
        { text: "It is going fast. You can tell by how it jumps: the color skips from wall to wall and bounces on the gravel, the way a light does when whoever it belongs to is running." },
        { think: "She's running. At three in the morning, giggling, flat out. Who runs for fun at this hour?" },
        { bg: "campus_south_walk" },
        { sfx: "footstep" },
        { text: "Up the path past the lamp posts, which are all out. Their glass catches the pink as it goes by and gives it back a moment late, one lamp after another, like something being passed down a line." },
        { bg: "quad" },
        { sfx: "footstep" },
        { text: "Across the Quad. The fountain is off, and the clock tower is telling a time of its own. The wash of color skims the far side, over the gravel and the dark windows, and away up toward Rare Hall. A giggle bounces back off the buildings, breathless this time." },
        { bg: "rare_hall_green" },
        { sfx: "footstep" },
        { text: "On the Rare Hall green you stop, out of breath, with the grass wet to your ankles." },
        { sfx: "pull_sparkle" },
        { text: "The pink runs along the front of the hall, over the dark windows and the pale stone, and is there in the corner of your eye, and is not. Pale, paler. Gone. No door opened. No sound but your own breathing." },
        { think: "She went inside. Or she's flat against a wall somewhere close, holding her breath, waiting for me to go away." },
        { scene: "haunt_rare" },
        { text: "Somewhere close by, so faint you could have made it up, a last giggle: satisfied, the way somebody laughs when a thing she has been arranging has finally come off." },
        { text: "Then a gull complains from the roof, and that's all. You are standing on a lawn in the middle of the night without any shoes on, and you feel exactly as foolish as that." },
        { bg: "commons_room" },
        { sfx: "footstep" },
        { text: "The long walk back down. Bungalow 7's door sticks, and then gives." },
        { text: "From the bunk under the window Baylee says, quite clearly, without waking up: \"Not you, Daisy. Back in the barn.\"" },
        LEARN("baylee_8", "baylee_x_cow_daisy"),
        { think: "Who was that? And why would anyone be running across the campus at this hour, laughing?" },
        { text: "You lie awake for a long time, watching the dark between the slats for any color at all. There isn't any." }
      ] }
    ] },
    { fx: "fadeout", ms: 700 }
  ]
});

// Vor Rare Hall: Tür probieren, umschauen oder zurück; wer eines getan hat, bekommt die Wahl mit dem Rest (zuletzt nur noch „Go back“)
scene("haunt_rare", {
  steps: [
    { choice: [
      { text: "Try the door of Rare Hall.", when: (s) => !(s.flags || {}).haunt_door, steps: [
        { flag: "haunt_door" },
        { text: "You go up the steps and put your hand on the big front door. It doesn't move. You try the handle both ways, then lean on it. Locked, solidly, the way a door is locked at night when nobody is meant to be coming in or out." },
        { think: "Then she didn't go in through here." },
        { scene: "haunt_rare" }
      ] },
      { text: "Look around.", when: (s) => !(s.flags || {}).haunt_look, steps: [
        { flag: "haunt_look" },
        { text: "You go along the front of the hall with your hand on the wall, round the corner, along the hedge and as far as the bins. It's too dark to make out anything: shapes, a shine on wet grass, the hill going up black behind." },
        { text: "Nothing is out of place. Nothing moves. If somebody is standing very still in all of it, there is no telling." },
        { scene: "haunt_rare" }
      ] },
      { text: "Go back.", steps: [] }
    ] }
  ]
});

scene("haunt_morning", {
  steps: [
    { flag: "haunt_morning_done" },
    { when: F("haunt_chased"), think: "There's grit from the Quad still stuck to the soles of my feet. Whoever she was, she can run." },
    { when: (s) => !!(s.flags || {}).haunt_followed && !(s.flags || {}).haunt_chased, think: "My feet are still cold from the boards. Something went up the path toward the main campus, and I let it." },
    { when: (s) => !(s.flags || {}).haunt_followed, think: "A pink glow on the dune grass, and somebody giggling at ten to three. In daylight it sounds like a dream. It probably was one. Probably." }
  ]
});

})(defineWorld, defineScene);</script>
