// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// Die Insel an Tag 1 (und die Commons-Orte, die ab Tag 2 gebraucht werden): Orte (Bungalow-Nummern, Küche in Nr. 1, Waschküche in Nr. 8) und wer wo steht.
const L = STORY.world.locations;
Object.assign(L.commons_kitchen, { name: "Bungalow 1 — Mama's Kitchen" });
// Strand hinter der Reihe und Bonfire Pit (ab Tag 2 Schauplätze der Nebenstränge): Musik und kurze Wege innerhalb der Commons
if (L.commons_shore) Object.assign(L.commons_shore, { music: "beach", travel: 3, travelFrom: { commons_beach: 2, commons_room: 2, commons_kitchen: 3, bonfire_pit: 2 } });
if (L.bonfire_pit) Object.assign(L.bonfire_pit, { music: "beach", travel: 4, travelFrom: { commons_beach: 3, commons_room: 3, commons_kitchen: 4, commons_shore: 2, commons_laundry: 3 } });
L.commons_laundry = {
  name: "Bungalow 8 — The Laundry", background: "commons_laundry", music: "dorm", travel: 1, travelFrom: { commons_beach: 1, commons_room: 1, commons_kitchen: 2 },
  onArrive: [ { scene: "laundry_first", once: true } ],
  actions: [ { id: "fold", label: "Fold somebody's washing", scene: "laundry_fold", time: 10, when: (s)=>(s.day===1&&!s.flags["laundry_folded"]) } ]
};

scene("laundry_first", {
  steps: [
    { text: "Bungalow 8 has no beds in it. It has four washing machines, three dryers, a folding table worn pale down the middle, and the warm, clean, slightly scorched smell that you have known all your life." },
    { text: "A rota is chalked on a slate by the door. BUNGALOW 2: MON. BUNGALOW 3: TUE. Somebody has added, in a different hand, BUNGALOW 5: WHENEVER TOMI SAYS, and somebody else has crossed that out twice." },
    LEARN("tomi_x_bungalow5"),
    { think: "Detergent, hot lint, a dryer thumping like a slow heart. Two weeks and an ocean away from Aunt Dee's, and here it is again." },
    { think: "…I know how every machine in this room works. That is more than I can say for the rest of the island." },
    { run: (s)=>{ if (s.known.indexOf("commons_laundry") < 0) s.known.push("commons_laundry"); } }
  ]
});

scene("laundry_fold", {
  steps: [
    { text: "A basket of somebody's dry washing has been left on the folding table with a note pinned to it: BACK IN FIVE. The ink is old enough to have faded." },
    { text: "Your hands are folding before you have decided anything. Shirts in thirds. Towels in halves and halves again. A fitted sheet, which defeats most people and has never once defeated you." },
    { think: "Nobody is watching my hands. They don't shake at all." },
    { text: "You leave the stack squared on the table, the note on top, and feel, for the first time since the harbor, entirely competent." },
    { flag: "laundry_folded" }
  ]
});

scene("isle_odalys", {
  steps: [
    { when: (s)=>!s.flags["had_lunch"] && s.minutes < 840, jump: "lunch" },
    { when: (s)=>!!s.flags["isle_odalys_asked"], jump: "busy" },
    { scene: "row_mama" },
    { flag: "isle_odalys_asked" },
    { end: true },
    { label: "lunch" },
    { scene: "row_lunch" },
    { end: true },
    { label: "busy" },
    { text: "Mama Odalys is tasting something off the end of the wooden spoon with her eyes shut. She points the spoon at you without opening them." },
    LEARN("odalys_3"),
    { say: "odalys", text: "\"Six o'clock, mijo. Not before. If you are hungry now there is bread under the cloth, and if you are only lonely, sit down and peel.\"" },
    LEARN("odalys_habit", "odalys_2"),
    { choice: [
      { text: "\"I'd love to help, but I thought I'd skip dinner tonight and go exploring.\"", when: (s)=>!s.flags["isle_odalys_rude"], steps: [
        { say: "rowan", text: "\"I'd love to help, but I thought I'd skip dinner tonight and go exploring.\"" },
        { text: "She opens her eyes, and looks at you over the spoon for a long, level moment." },
        { say: "odalys", text: "\"Skip dinner.\" As if trying the words out in a language she does not much like. \"Nobody skips my dinner, mijo. Not on the first night.\"" },
        { text: "She turns back to the pot. The bowl stays exactly where it is, at the far end of the table." },
        LEARN("odalys_dislike_1"),
        AFF("odalys", -1, "Wanted to skip dinner"),
        { flag: "isle_odalys_rude" },
        { time: 2 }
      ] },
      { text: "Sit down and peel.", steps: [
        { text: "You peel. She hums along with the radio, a half-beat behind it, and once, without comment, moves the bowl two inches nearer your hand." },
        LEARN("odalys_4"),
        { when: (s)=>!s.flags["isle_odalys_peeled"], add: { aff_odalys: 1 }, run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "odalys", n: 1, why: "Peeled without being asked twice" }); } },
        { flag: "isle_odalys_peeled" },
        { time: 15 }
      ] },
      CHALLENGE("odalys", "Ask whether she plays cards."),
      { text: "\"Six o'clock. I'll be there.\"", steps: [
        { say: "rowan", text: "\"Six o'clock. I'll be there.\"" },
        { say: "odalys", text: "\"I know you will. I have counted you.\"" },
        { time: 2 }
      ] }
    ] }
  ]
});
