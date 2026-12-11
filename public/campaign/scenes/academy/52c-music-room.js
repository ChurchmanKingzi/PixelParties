// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// DER MUSIKRAUM (Spielgestalter 7.12.2026): Übungsraum hinter der rechten Bühnengasse des Little Theater (Karte campus_east__4,
// Platz music_room bei 15,3; Ort music_room in 00-world.js, Bibel places.PLACES.music_room). Klavier, eine Wand voller Gitarren
// (weiß nummeriert), ein Cello, Geigen in Kästen, das Ausleihbuch (Ehrensystem). Ed leiht hier an Tag 5 Gitarre Nr. 6 für den
// Bonfire Mixer (52b-mixer-dance.js, ed_9); Jessica stimmt sie hinterher und schreibt es dazu. Später: Rowans Gitarre.
// Eigenes gemaltes Bild fehlt noch; bis dahin das Theaterbild.
// Stelle „The music room“ in der rechten Bühnengasse (immer da); Szene music_room_visit. Flags: music_room_seen.
(function(world, scene){
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];

scene("music_room_visit", {
  background: "theatre",
  steps: [
    { when: NF("music_room_seen"), text: "Behind the stage-right wing, past the costume rails, a door is marked PRACTICE ROOM — PLEASE KNOCK. Somebody has added underneath, in pencil: NOBODY WILL ANSWER." },
    { when: NF("music_room_seen"), text: "It opens on a long, low room that smells of rosin and old carpet. An upright piano with three sticky keys; a wall of guitars on pegs, numbered in white paint; a cello asleep in the corner; violin cases stacked on a shelf." },
    { when: F("music_room_seen"), text: "The music room behind the stage-right wing: rosin, old carpet, the upright piano, the wall of numbered guitars, and the cello still asleep in its corner." },
    { text: "On a lectern by the door lies the sign-out book. TAKE WHAT YOU NEED. WRITE YOUR NAME. BRING IT BACK TUNED. Underneath, in another hand: WE KNOW WHO YOU ARE." },
    { when: (s) => s.day === 5, text: "The newest line is in big round capitals: GUITAR NO. 6 — ED VENTURE — FOR THE BONFIRE!!! — WILL BRING IT BACK TUNED (PROBABLY)." },
    { when: (s) => s.day > 5, text: "Near the top of the page: GUITAR NO. 6 — ED VENTURE — FOR THE BONFIRE!!! Next to it, in a small, perfect copperplate: Returned. Retuned. J.M." },
    { flag: "music_room_seen" },
    { choice: [
      { text: "Sit at the piano for a minute.", steps: [
        { text: "You sit down and press a key, very quietly, as if the piano might mind. It doesn't. You press a few more, and the sticky one, and the room puts up with you kindly." },
        { time: 10 }] },
      { text: "Take a guitar down and try a chord.", steps: [
        { text: "Guitar No. 2 has all six strings and a sticker of a palm tree. You know, roughly, one chord. You play it. It sounds like a question nobody has asked yet." },
        { when: (s) => KNOWS(s, "ed_9"), think: "Ed knows three. Maybe I'll ask him." },
        { when: (s) => !KNOWS(s, "ed_9"), think: "One chord. Somebody on this island must know two." },
        { time: 10 }] },
      { text: "Leave the instruments in peace.", steps: [
        { text: "You close the door softly behind you. Somewhere in the wings a sandbag creaks on its rope." }] }
    ] }
  ]
});

if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null, out = [];
    if (!st) return out;
    out.push({ id: "music_room:visit", label: "The music room", map: "campus_east__4", tx: 15, ty: 3, lid: "music_room", action: { id: "music_room_visit", scene: "music_room_visit" } });
    return out;
  });
}

})(defineWorld, defineScene);
