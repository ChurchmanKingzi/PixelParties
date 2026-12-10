// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// DER HOOK-UP HAUNTING (geschlossenes Modul; erstes Rätsel, Slow Burn). Story-Autoren müssen diese Datei NICHT lesen.
// Bibel: plot.ENTITIES.hookup_haunting (start, rules, victims), TIMELINE t_pink_light (Tag 2, Night, commons_room), MYSTERIES
//   („The light behind the bungalows“). Spielgestalter 8.12.2026: „Sollte nicht in der Nacht von Tag 2 auf 3 die erste
//   Haunting-Szene spielen? Die kam bei mir nicht.“ — Sie war geplant, aber nie geschrieben; hier ist sie.
//
// SCHNITTSTELLE
//   STORY.haunting.due(s)   Spielt heute Nacht das rosa Licht? (die Nacht von Tag 2 auf 3; schlief Rowan da nicht in Bungalow 7,
//                           ersatzweise die nächste Nacht dort). sleep (45-days.js) ruft danach die Szene "haunt_light" zwischen
//                           „You sleep“ und dem Morgen; die Szene setzt die Uhr auf 02:50 des Aufwach-Tags (vars.sleep_wake,
//                           siehe sleep).
//   STORY.haunting.morning(s)  Am Morgen danach eine Zeile (Szene "haunt_morning", sleep ruft sie nach dem Tageswechsel).
// ABLAUF (Bibel, start): Rowan schläft schlecht, wacht von einem fernen Kichern auf (klingt nach einem Mädchen), sieht am Fenster
//   ein schwaches, zärtliches Rosa hinter einem der anderen Bungalows (nicht in direkter Sicht). Wieder schlafen oder hinaus: Er folgt
//   dem Licht über den Campus bis zur Rare Hall und verliert es dort (es verschwindet hinter der Halle; nur „in Eberharts Nähe“, nicht sichtbar sein Zimmer — Spielgestalter 8.12.2026). Verwirrt zurück ins Bett.
//   Slow Burn: nichts, was bei Tag nicht auch eine gewöhnliche Erklärung haben könnte. Opfer dieser Nacht (nur Eberhart, ab Tag 3
//   verliebt in Hedda) zeigt diese Szene NICHT; das ist der nächste Baustein (noch offen).
// FLAGS (gesetzt): haunt_light_done, haunt_light_seen, haunt_followed, haunt_morning_done. VARS: haunt_night (Abend-Tag der Nacht).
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
    { text: "Then, from somewhere outside: a giggle." },
    { sfx: "pull_sparkle" },
    { text: "Light, delighted, a girl's, and far enough off that you can't tell from where. It doesn't sound like somebody being funny. It sounds like somebody being pleased." },
    { text: "You get up on one elbow, then all the way, and go to the shutters." },
    { text: "The row is dark from end to end. But behind one of the other bungalows, further along, where you can't quite see, the dark has a color in it: a faint, tender pink, like a small lamp being carried with great care." },
    { think: "Ten to three. Who's up at this hour? And who giggles like that, on their own, at ten to three?" },
    { choice: [
      { text: "Go out and see.", steps: [
        { flag: "haunt_followed" },
        { text: "You pull on yesterday's shirt and ease the door so it doesn't stick. It sticks anyway, and then gives." },
        { bg: "commons_beach" },
        { sfx: "footstep" },
        { text: "The boards of the row are cold under your bare feet. The pink is further along than you thought, low down, between the last bungalow and the dunes. By the time you reach the corner it has gone around the next one, as if it had only been waiting to see that you were coming." },
        { text: "Another giggle, ahead of you and higher, up the path toward campus." },
        { bg: "campus_south_walk" },
        { sfx: "footstep" },
        { text: "Up the path in bare feet, past the lamp posts, which are all out. Twice you lose it. Twice it is there again, a soft pink smudge at the next bend, never any nearer and never any further." },
        { bg: "quad" },
        { text: "Across the Quad. The fountain is off, and the clock tower is telling a time of its own. The light goes along the far side, unhurried, over the gravel and away up toward Rare Hall." },
        { bg: "rare_hall_green" },
        { sfx: "footstep" },
        { text: "On the Rare Hall green you stop, out of breath, with the grass wet to your ankles." },
        { sfx: "pull_sparkle" },
        { text: "The pink is ahead of you, low over the lawn. It slides along the front of the hall without touching it, past the dark windows, and slips away around the far corner of the building." },
        { text: "You go after it. Behind Rare Hall there is only a strip of wet grass, the bins, a hedge and the hill going up into the dark. No light. Nothing moving." },
        { text: "Somewhere close by, very faintly, the giggle: satisfied, this time, the way somebody laughs when a thing they have been arranging has finally come off." },
        { think: "Somebody's torch. Somebody walking home the long way. Somebody up late, being happy about something." },
        { think: "Except that there was nobody holding it." },
        { text: "Nothing else happens. A gull complains from the roof. You are standing on a lawn in the middle of the night without any shoes on, and you feel exactly as foolish as that." },
        { bg: "commons_room" },
        { sfx: "footstep" },
        { text: "The long walk back down. Bungalow 7's door sticks, and then gives." },
        { text: "From the bunk under the window Baylee says, quite clearly, without waking up: \"Not you, Daisy. Back in the barn.\"" },
        LEARN("baylee_8", "baylee_x_cow_daisy"),
        { text: "You lie awake for a long time, watching the dark between the shutters for any color at all. There isn't any." }
      ] },
      { text: "Go back to bed.", steps: [
        { text: "You watch it a while longer. It doesn't come closer and it doesn't go out. It simply stays, warm and patient, somewhere you can't see." },
        { think: "Somebody's lamp. Somebody's business. Not mine." },
        { text: "You go back to bed and pull the sheet up to your ears. The giggle doesn't come again. Or if it does, you are asleep." }
      ] }
    ] },
    { fx: "fadeout", ms: 700 }
  ]
});

scene("haunt_morning", {
  steps: [
    { flag: "haunt_morning_done" },
    { when: F("haunt_followed"), think: "There's grit from the Quad still stuck to the soles of my feet. So that part happened, at least." },
    { when: (s) => !(s.flags || {}).haunt_followed, think: "A pink light behind the bungalows, and somebody giggling at ten to three. In daylight it sounds like a dream. It probably was one. Probably." }
  ]
});

})(defineWorld, defineScene);
