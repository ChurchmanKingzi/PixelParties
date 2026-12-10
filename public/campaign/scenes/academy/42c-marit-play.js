// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// MARITS STÜCK „THE SECOND STORM CLOUD“ (Spielgestalter 9.12.2026; erledigt O-016). Eine Fassung des Castings in Code, Bibel und Akte:
//   „The Second Storm Cloud“ ist Marits eigenes Stück, eine untergangsgeweihte Romanze des hohen Nordens in einem Akt und das erste
//   Stück ihrer Drama Society. Rowan ist darin der BROODING STRANGER, den das Dorf „the second storm cloud“ nennt (die erste bringt den
//   Winter, die zweite ihn): die Titelrolle. Marit besetzt ihn ungefragt auf der Fähre (chat_marit in 36-stern-b.js, Flag
//   marit_cast_rowan); Ablehnen geht dort („I'd rather watch“: nur chat_marit_3). Die Phoenix Revue ist ihr späteres großes Programm.
//   Das Dorf liegt hinter einem Pass, der Stranger geht mit der letzten Kutsche vor dem Schnee: kein Meer, keine Boote (Jonas bleibt in
//   Akt 1 unangetastet, s. characters/marit/profile.md).
// ROMANCE-ZWEIG (STORY.romance.route(s) === "marit", 42b-romance-route.js): Rowan spielt wirklich mit.
//   · marit_rehearsal (Ereignis pp_marit_reh, Tag 14–18, 15:00–17:30, nur auf dem Campus): Marit holt ihn zur Probe ins Little Theater
//     (Cas als Herold, Dorf, Wetter und Souffleur; Sammy als „Berater“ fürs Brüten). Auftritt, die gestellte Kartenpartie (Marits Zeile
//     hängt an Rowans Ladder-Zeile, GOOD), seine eine Zeile (vars.marit_storm_line 1–3), Kuss oder Verbeugung (vars.marit_storm_kiss:
//     1 Bühnenkuss, 2 Verbeugung; sie fragt ausdrücklich), danach Stühle und eine echte Frage (Bibel marit_e2). „Not today“ verschiebt
//     auf den nächsten Tag (vars.marit_reh_skip = Tag); ab Tag 19 keine Einladung mehr. Flag marit_reh_done.
//   · marit_matinee (Ereignis pp_marit_matinee, Tag 21 = Sonntag nach dem Freshman Cup, 11:15–12:00, nur auf dem Campus): Mittags-
//     vorstellung im Little Theater vor sieben Leuten (Nathan, Pippa, Eloise, Victoria, Noor, Sammy, Ms. Laurent); Cas spielt mit.
//     Ohne Probe liest Rowan vom Blatt und wählt seine Zeile auf der Bühne. Flag marit_matinee_done.
//   · marit_matinee_missed (Ereignis pp_marit_missed, Tag 21 ab 13:30 bis Tag 26): nicht da gewesen → Cas las den Stranger.
//     Flag marit_matinee_missed.
// Kalender: calendar-ui.js (Matinee, sobald Marit den Termin genannt hat). Freetime: zwei POOL-Zeilen in 93-talk-g3.js.
// OHNE ROUTE (erledigt O-071; Bibel marit_e1 „einmal zur Probe ins Theater“):
//   · marit_open_rehearsal (Ereignis pp_marit_open_reh, Tag 9–13, 15:00–17:30, nur auf dem Campus, nur ohne Marit-Route):
//     die erste Probe der Society. Besetzt (marit_cast_rowan): Auftritt als Stranger. Abgelehnt („I'd rather watch“) oder nie gefragt:
//     Rowan ist das Publikum (hintere Reihe, nie Reihe C: Sitz C-3 gehört Bibel marit_e4) und darf einmal den Auftritt stehen.
//     „Not today“ verschiebt auf den nächsten Tag (vars.marit_open_skip). Flag marit_open_reh_done (gelesen: POOL.marit in 93-talk-g3.js).
// Neue Fakten: data/knowledge/k65-marit-play.json.
(function(world, scene){
const W = STORY.world;
const HM = (h, m) => h * 60 + (m || 0);
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NOT = (f) => (s) => !f(s);
const V = (s) => s.vars || (s.vars = {});
const ME = (text) => ({ say: "rowan", text });
const AL = { cas: "Boy with a microphone", noor: "Girl in a blue hijab", victoria: "Girl with a parasol", eloise: "Girl in a red beret" };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
const RM = (s) => !!(STORY.romance && STORY.romance.route(s) === "marit");
// Wie Marit ihn besetzt hat (chat_marit auf der Fähre)
const CAST = F("marit_cast_rowan");
const TURNED_DOWN = (s) => !!(s.flags || {}).chat_marit_3 && !(s.flags || {}).marit_cast_rowan;
const NEVER_ASKED = NF("chat_marit_3");
const HANDS = F("marit_knows_stagefright");
const REH = F("marit_reh_done");
// Im Duell gut? Rowans Ladder-Zeile (STORY.ladder.my) gegen das obere Drittel der First-Years; Marit selbst steht ganz unten.
const LINE = (s) => { try { return STORY.ladder.my(s) || 143; } catch (e) { return 143; } };
const MLINE = (s) => { try { return STORY.ladder.rank(s, "marit") || 144; } catch (e) { return 144; } };
const GOOD = (s) => LINE(s) <= 118;
const NUM = (n) => n >= 100 ? (n === 100 ? "a hundred" : "a hundred and " + WORDS(n - 100)) : WORDS(n);
const SLINE = (n) => (s) => V(s).marit_storm_line === n;
const LINES = ["\"I'll be back when the road opens.\"", "\"I only came in out of the rain.\"", "\"Keep the light on.\""];
// Rowan auf dem Campus (nicht in der Stadt, nicht auf der wilden Insel): nur dort holt Marit ihn ab (wie 51c-bt-practice.js)
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };

// ═══════════ Die Probe (Tag 14–18, nachmittags) ═══════════
scene("marit_rehearsal", { steps: [
  { show: "marit" },
  { text: "Marit comes at you across the grass at a run, holding a script over her head in both hands. It is bound with garden string, and the string has a bow on it." },
  { say: "marit", text: "\"**REHEARSAL!** The Little Theater! The whole company! Well — most of the company. Some of the company is a sheet of tin.\"" },
  { text: "She turns the script round so that you can read the cover: THE SECOND STORM CLOUD. A doomed romance of the far north, in one act. By M. Solberg." },
  { when: CAST, say: "marit", text: "\"You've been the **BROODING STRANGER** since the ferry. Today you find out what he *does*.\" Ordinary: \"Mostly he stands there. You'll be wonderful.\"" },
  { when: TURNED_DOWN, say: "marit", text: "\"You turned the part down on the ferry. Very politely. I never recast, so it waited for you.\" Ordinary: \"I'm asking again, properly. It's a real play now.\"" },
  { when: NEVER_ASKED, say: "marit", text: "\"There's a part! A *lead!* The **BROODING STRANGER**, and it's had your face on it since the day I met you!\" Ordinary: \"I'm asking properly. It's a real play.\"" },
  LEARN("marit_x_storm_cloud_play", "marit_2"),
  { choice: [
    { text: "\"Lead the way, director.\"", steps: [
      ME("\"Lead the way, director.\""),
      { say: "marit", text: "\"**DIRECTOR!**\" She has to stop walking for a second to enjoy it. \"Say it again in the theater. The acoustics are better.\"" },
      AFF("marit", 1, "Called me director") ] },
    { text: "\"What does a brooding stranger actually do?\"", steps: [
      ME("\"What does a brooding stranger actually do?\""),
      { say: "marit", text: "\"He *arrives!* Out of the weather! Then he broods, and the whole village falls in love with him, and then he **LEAVES!**\" Ordinary: \"It's easier to show you.\"" } ] },
    { text: "\"Not today, Marit. Another afternoon?\"", steps: [
      ME("\"Not today, Marit. Another afternoon?\""),
      { when: (s) => s.day < 18, say: "marit", text: "\"Tomorrow, then! Three o'clock! The tin will wait!\" Ordinary: \"I'll come and find you. That's not a threat. It's a little bit a threat.\"" },
      { when: (s) => s.day >= 18, say: "marit", text: "\"Then the Stranger learns it on the day! Sunday the twenty-first, noon, the Little Theater!\" Ordinary: \"Bold. I'll bring you a script.\"" },
      { run: (s) => { V(s).marit_reh_skip = s.day; } },
      NOTE("marit", "Came to fetch Rowan for a rehearsal of her play, The Second Storm Cloud. He asked for another afternoon."),
      { time: 4 },
      { end: true } ] }
  ] },
  { goto: "theatre", travel: 15 },
  { text: "The Little Theater on a working afternoon: a gray northern sky drying on a flat against the back wall, a stepladder, and a row of chairs across the stage, standing in for a whole village." },
  { text: "[[cas|A boy with a microphone clipped to his collar]] sits at a card table in the wings with the prompt book open. Sammy sits in the back row in the long black coat, giving notes to nobody." },
  { when: F("date_marit_met"), say: "marit", text: "\"Our *second* rehearsal! The first one was a dune.\" Ordinary: \"Nobody comes to the second one. That's how you know it's a real society.\"" },
  { when: NF("date_marit_met"), say: "marit", text: "\"You *came!*\" Ordinary: \"Nobody comes to a rehearsal they were invited to on the grass. That's how you know it's a real society.\"" },
  LEARN("marit_like_5"),
  { say: "marit", text: "\"**THE COMPANY!** Cas is the Herald, the village, the weather and the prompt! Sammy is our Dark Stranger in the revue, so he's here as a *consultant!*\"" },
  { when: NF("met_cas"), ...MET("cas", "Caspian \"Cas\" Abernathy") },
  SAY("cas", "\"And the Stranger's in the building, folks. Hands in his pockets, eyes on the exits. Early signs are good.\""),
  { say: "sammy", text: "\"Two strangers in one society.\" Very low. Then, ordinary and a little worried: \"Is that allowed? Fiona says a room only holds one.\"" },
  { say: "marit", text: "\"The **PLOT!** A village at the top of the map, the last week before the dark. The first storm cloud brings the winter. The *second* brings — him.\"" },
  { say: "marit", text: "\"The village calls him the second storm cloud, because he came in behind the first. So you're the *title*.\" Ordinary: \"Don't let it go to your head. It's a small village.\"" },
  { say: "marit", text: "\"And the Lantern Girl keeps the light on the hill. That's me. Nobody has ever once looked at her properly. Then a stranger walks in out of the weather, and *looks*.\"" },
  SAY("cas", "\"Synopsis in under a minute. A personal best from Solberg. The Herald has nothing to add.\""),
  { say: "marit", text: "\"Your entrance! Cas shakes the tin, that's the thunder, and you come in upstage, out of the storm. **GO!**\"" },
  { text: "In the wings, a sheet of tin is shaken with real feeling." },
  { choice: [
    { text: "Brood. Chin down, collar up, a long look at the village.", steps: [
      { text: "You come on slowly, chin down, and give the row of chairs the longest look you can manage. One of the chairs, you feel, has done something it should not have." },
      { say: "sammy", text: "\"Good.\" Low, from the back row. A pause. \"Was that good? I meant it to sound like a verdict.\"" },
      LEARN("marit_like_1"),
      AFF("marit", 1, "Played along, fully") ] },
    { text: "Just walk on, as yourself.", steps: [
      { text: "You walk on as yourself, hands in your pockets, and stop where a cross of tape on the boards tells you to." },
      { say: "marit", text: "\"*Yes.* Don't act. Nobody believes a stranger who acts.\" Ordinary: \"It's annoying how good that was.\"" },
      AFF("marit", 1, "Didn't act") ] },
    { text: "\"Sammy. How do I brood?\"", steps: [
      ME("\"Sammy. How do I brood?\""),
      { say: "sammy", text: "\"Chin down. One eye. Think about something you'll never get back.\" Very low. Then, ordinary: \"Or about lunch. Fiona says it's the same face.\"" },
      { text: "You think about lunch. Marit claps once, very loudly, and writes something in the margin of her script." },
      FEEL("sammy", "rowan", 1, "Asked him how to brood") ] }
  ] },
  { say: "marit", text: "\"Now. Closer. No — *closer*. The back row can't see longing from over there.\"" },
  { text: "She moves you by the shoulders, a foot at a time, until you are standing at the lip of the stage with a prop lantern between you." },
  { say: "marit", text: "\"That's close enough for the back row.\" A beat. Ordinary: \"It isn't close enough for me. But I'm not the back row.\"" },
  { choice: [
    { text: "Take the last step yourself.", steps: [
      { text: "You take the last step. The lantern is suddenly in the way, and she has to hold it out to one side." },
      { say: "marit", text: "\"…Blocking,\" she says, faintly, to Cas. \"Write that down. That's blocking.\"" },
      AFF("marit", 2, "Took the last step") ] },
    { text: "\"Is the back row allowed to have notes?\"", steps: [
      ME("\"Is the back row allowed to have notes?\""),
      { say: "marit", text: "\"The back row may have **ONE** note. The back row is not paying.\" She is red to the clips. \"It's the lighting.\"" },
      AFF("marit", 1, "Flirted back") ] }
  ] },
  { say: "marit", text: "\"Scene three! A game of cards by lantern light!\" Two decks come out of her jacket. \"She challenges him to cards, because that's how the north says hello.\"" },
  { when: GOOD, say: "marit", text: (s) => "\"You're " + NUM(LINE(s)) + " on the sheet and I'm " + NUM(MLINE(s)) + ", so I've written it true: the Stranger wins. The back row would never believe anything else.\"" },
  { when: NOT(GOOD), say: "marit", text: "\"The script says the Stranger wins. I've seen the sheet, darling. So has everybody. So he wins by a gust of wind! Cas does the wind. My cards go into the snow.\"" },
  { say: "marit", text: "\"I've stacked both decks. It's theater; nobody has to actually win.\" Ordinary: \"The Lantern Girl loses everything she loves by turn six. That part I don't have to rehearse.\"" },
  { choice: [
    { text: "\"Stack them so she wins. It's her play.\"", steps: [
      ME("\"Stack them so she wins. It's her play.\""),
      { say: "marit", text: "\"The Lantern Girl, *winning?*\" She stares at you. Ordinary: \"…Nobody's ever written me a win. Not even me.\" Then: \"**DENIED!** It's a *tragedy!*\"" },
      AFF("marit", 2, "Offered me the win") ] },
    { text: "Shuffle the stacked deck, very carefully.", steps: [
      { text: "You shuffle the stacked deck as carefully as you can without unstacking it. Marit watches your hands the way the front row will." },
      { say: "marit", text: "\"*Beautiful.* A man shuffling with no intention whatsoever. That's acting, that is.\"" } ] }
  ] },
  { say: "marit", text: "\"And at the very end, at the last coach over the pass before the snow shuts the road, the Stranger speaks. **ONE LINE!** In the whole play!\"" },
  { say: "marit", text: "\"I've written it eleven times. They were all mine. It ought to be yours.\" Ordinary: \"Say what he'd say. I'll write it down.\"" },
  { choice: [
    { text: LINES[0], steps: [ ME(LINES[0]), { set: { marit_storm_line: 1 } },
      { say: "marit", text: "\"A *promise!* At a *coach stop!* The back row will weep into its scarves!\" She writes it on the inside of her wrist." } ] },
    { text: LINES[1], steps: [ ME(LINES[1]), { set: { marit_storm_line: 2 } },
      { say: "marit", text: "\"…Oh, that's *cruel*. That's **wonderful**.\" She writes it on the inside of her wrist. \"Credited. In ink.\"" } ] },
    { text: LINES[2], steps: [ ME(LINES[2]), { set: { marit_storm_line: 3 } },
      { say: "marit", text: "\"…Yes.\" No capitals at all. She writes it down without saying anything else about it." } ] }
  ] },
  LEARN("marit_like_2"),
  { say: "marit", text: "\"And then — the **KISS!**\" Both hands to her collar. \"Stage kiss. Thumbs. The back row sees a kiss; the front row sees two thumbs and a great deal of hair.\"" },
  { say: "marit", text: "\"I ask everybody, stage or not.\" Ordinary, quick. \"Is a kiss all right, on the day? A bow works too. A bow is a perfectly good ending.\"" },
  { choice: [
    { text: "\"A kiss is all right.\"", steps: [ ME("\"A kiss is all right.\""), { set: { marit_storm_kiss: 1 } },
      { text: "She shows you the thumbs. Then she shows you again, more slowly, because the first time you were both laughing too hard to see." },
      AFF("marit", 1, "Said yes to the kiss") ] },
    { text: "\"Let's do the bow.\"", steps: [ ME("\"Let's do the bow.\""), { set: { marit_storm_kiss: 2 } },
      { say: "marit", text: "\"The **BOW!** Restraint! Very northern!\" Ordinary: \"Thank you for saying. Really. Most people just do whatever's in the script.\"" },
      AFF("marit", 1, "Said what he wanted") ] }
  ] },
  { text: "You run it from the top three times. Cas does the thunder, the village and the wind, and once, with real tenderness, a sheep." },
  { when: HANDS, text: "The first time through, your hands shake on the cards. Marit drifts half a step upstage, so that the empty seats have to look at her instead, and says nothing about it." },
  { text: "Toward supper the company goes: Cas with the prompt book under his arm, Sammy last, checking over his shoulder that his exit was seen." },
  { exit: "cas" }, { exit: "sammy" },
  { text: "Marit starts stacking the village and narrating it. \"The Lantern Girl, alone, strikes the set —\" Then she stops, and for a while there is only the scrape of the chairs." },
  { choice: [
    { text: "\"Why does it have to be doomed?\"", steps: [
      ME("\"Why does it have to be doomed?\""),
      { say: "marit", text: "\"Because happy endings don't sell *tickets!*\"" },
      { text: "You wait. She puts a chair on a chair, and then looks at it." },
      { say: "marit", text: "\"…Where I'm from, everything good happens in the last week before the dark.\" The ordinary voice. \"You learn to write for it.\"" },
      LEARN("marit_7"),
      NOTE("marit", "Where she is from, everything good happens in the last week before the dark: 'You learn to write for it.'"),
      AFF("marit", 2, "Asked a real question and waited") ] },
    { text: "Help her stack the chairs, and say nothing.", steps: [
      { text: "You take the other end of the row. Neither of you narrates it. After the fourth chair her shoulders come down." },
      { say: "marit", text: "\"Thank you,\" she says, at normal size, to the chair in her hands, and doesn't make a bit of it." },
      AFF("marit", 2, "Stacked the chairs in the quiet") ] },
    { text: "\"You're a good director. The quiet bits too.\"", steps: [
      ME("\"You're a good director. The quiet bits too.\""),
      { say: "marit", text: "\"The quiet bits are Cas.\" Too fast. Then, ordinary: \"…No. Thank you. I'll take it. I'm putting it in the notebook, with your name on it.\"" },
      AFF("marit", 1, "Praised the quiet bits") ] }
  ] },
  { say: "marit", text: "\"Sunday the twenty-first. Noon. A matinee, the day after the Cup, when everybody will need cheering up.\" Ordinary: \"I've invited exactly the people who'll be kind.\"" },
  { flag: "marit_reh_done" },
  NOTE("marit", "Rehearsed The Second Storm Cloud with Rowan in the Little Theater: he is the Brooding Stranger, she the Lantern Girl. Matinee on Sunday the twenty-first, at noon."),
  { time: 110 }
] });

// ═══════════ Die Matinee (Tag 21, Sonntag, mittags) ═══════════
scene("marit_matinee", { steps: [
  { show: "marit" },
  { text: "Sunday, not quite noon. Marit arrives in a gray wool cloak three sizes too big, with the flame clips pinned through the hood and her face already made up for a back row two hundred seats away." },
  { say: "marit", text: "\"**HALF-HOUR CALL!**\" It is a fifteen-minute call. \"The house is *in!* Seven people! **SEVEN!** One of them has brought a *notebook!*\"" },
  { when: NOT(REH), say: "marit", text: "\"You never came to a rehearsal.\" She presses a rolled script into your hand. \"Good. Nothing to forget. Strangers carry letters; read it off the page.\"" },
  { when: NOT(REH), ...LEARN("marit_x_storm_cloud_play") },
  { when: REH, say: "marit", text: "\"Entrance ready? Line ready? *Face* ready?\" She checks your face. Ordinary: \"Face is ready. It always is. It's annoying.\"" },
  { choice: [
    { text: "\"Lead the way.\"", steps: [
      ME("\"Lead the way.\""),
      { say: "marit", text: "\"**EXEUNT**, toward glory!\" She has your hand already. \"And lunch after. Glory's never enough on its own.\"" } ] },
    { text: "\"My hands are shaking already.\"", steps: [
      ME("\"My hands are shaking already.\""),
      { say: "marit", text: (s) => ((s.flags || {}).marit_knows_stagefright ? "\"I know. I've seen them.\"" : "\"*Of course* they are. It's an opening.\"") + " Ordinary, quick. \"On stage, look at me, not the house. I'm the only one in the play allowed to look back.\"" },
      TELL("marit", "rowan_x_hands_shake"),
      { flag: "marit_knows_stagefright" },
      AFF("marit", 1, "Told me about his hands") ] }
  ] },
  { goto: "theatre", travel: 10 },
  { text: "The Little Theater with the house lights half up. Seven people in two hundred seats, most of them close together in the first three rows, as if for warmth." },
  { text: "Nathan has the front row center, with his EVIDENCE notebook open on one knee. Pippa sits beside him with the camera in her lap. Behind them [[eloise|a girl in a red beret]] is drawing the empty stage." },
  { text: "[[noor|A girl in a blue hijab]] has a pencil and a numbered list. [[victoria|A girl with a lace parasol]] has it up, indoors. Sammy has the back row to himself, and at the far end of it, alone, sits Ms. Laurent." },
  { say: "nathan", text: "\"ROWAN!\" A whisper that reaches the back row and comes back again. \"I'm writing down the BLOCKING! Marit said I could! She said it TWICE!\"" },
  { text: "Behind the curtain it smells of dust and wet paint. [[cas|The boy with the microphone]] stands by the tin sheet with the prompt book under his arm, mouthing the first line to himself." },
  { when: NF("met_cas"), say: "marit", text: "\"Cas Abernathy! Herald, village, weather and prompt!\" A whisper, mostly capitals. \"He knows every line in the play. Lean on him.\"" },
  { when: NF("met_cas"), ...MET("cas", "Caspian \"Cas\" Abernathy") },
  SAY("cas", "\"Places,\" very quietly, on air for an audience of two. \"The Herald is ready. The weather is ready. The village is mostly a chair.\""),
  { text: "The curtain goes up by hand, in three jerks. Cas steps out into the light." },
  SAY("cas", "\"A village at the top of the map. The last week before the dark.\" Behind him the tin sheet booms. \"The first storm cloud brought the winter.\""),
  SAY("cas", "\"The second brought a **STRANGER**.\""),
  { text: "That is your cue. You walk out of the wings into a light so bright and warm that the seven faces behind it go dark." },
  { text: "Your hands start shaking at once." },
  { say: "marit", text: "\"**BEHOLD!**\" The Lantern Girl sweeps between you and the house, lantern high. \"The Stranger's hands — they *tremble!* For nobody has ever looked at him like **THIS!**\"" },
  { text: "She looks at you like this. The front row laughs, warmly, and you find that you are looking back at her and at nobody else." },
  { when: HANDS, text: "It is not in the script. She was ready for it all the same." },
  { say: "marit", text: "\"Two months of dark are coming, Stranger, and I keep the only light on the hill! Who *are* you? Where do you *come* from? Why is your *coat* like that?\"" },
  { choice: [
    { text: "Say nothing. Brood at her.", steps: [
      { text: "You say nothing, and brood. It goes on longer than either of you planned. In the second row the girl with the numbered list writes down a number." },
      AFF("marit", 1, "Held the pause with me") ] },
    { text: "Take off your jacket and put it round her shoulders.", steps: [
      { text: "You take off your jacket and put it round her shoulders, over the cloak. It is not in the script either. The front row says \"Oh\" all at once." },
      { say: "marit", text: "\"…He gives her his *coat*,\" she tells the house, a little late and not quite steady. \"The Lantern Girl is *undone*.\"" },
      AFF("marit", 2, "Gave me his coat on stage") ] }
  ] },
  SAY("cas", "\"Scene three, folks. A game of cards by lantern light, which is how the north says hello.\""),
  { text: (s) => "Two stacked decks come out of the Lantern Girl's cloak. You deal on a crate in the middle of the stage, " + ((s.flags || {}).marit_reh_done ? "as rehearsed." : "as the script in your hand says.") },
  { when: GOOD, say: "marit", text: (s) => "\"He plays like a man who has done this a **THOUSAND** times!\" Aside, to the stalls: \"(He's " + NUM(LINE(s)) + " on the sheet. Look it up.)\"" },
  { when: NOT(GOOD), say: "marit", text: "\"He plays like a man who has lost a **THOUSAND** times, and will lose a thousand more, and comes back *every single* —\" Aside, to the stalls: \"(Like me. Look it up.)\"" },
  { choice: [
    { text: "Play it as written.", steps: [
      { when: GOOD, text: "The Stranger wins, as written, in four turns. The Lantern Girl loses everything she loves by turn six and dies of it, beautifully, across the crate." },
      { when: NOT(GOOD), text: "Cas does the wind with his whole chest. The Lantern Girl's cards go up into the air and come down all over the stage, and the Stranger wins by weather." },
      { when: NOT(GOOD), say: "marit", text: "\"*CHEATED* by the **NORTH!**\" Flat on her back among the cards. Ordinary, to the ceiling: \"It's the only way either of us wins anything.\"" } ] },
    { text: "Play the wrong card on purpose, so she wins.", steps: [
      { text: "You play the wrong card on purpose. Marit looks down at the crate, then at you, and for one second the Lantern Girl is gone: it is only Marit, under the lights, with a win nobody wrote." },
      { say: "marit", text: "\"I… *won*.\" Very small. Then, to the house, at enormous volume: \"The Lantern Girl **WINS!** Somebody write it **DOWN!**\"" },
      { text: "Nathan writes it down." },
      AFF("marit", 2, "Let me win in my own play") ] }
  ] },
  SAY("cas", "\"And so the week runs out. The last coach over the pass before the snow.\" He blows into his cupped hands. It is a surprisingly good horn."),
  { say: "marit", text: "\"Go, then, Stranger! Go before the road shuts! I shall keep the light on the hill, and I shall not cry, and I shall *certainly* not —\"" },
  { text: "She stops. It is the best pause in the play." },
  { choice: [
    { text: "Say the Stranger's line, and go.", steps: [
      { when: REH, say: "rowan", text: (s) => LINES[(V(s).marit_storm_line || 3) - 1] },
      { when: NOT(REH), text: "You unroll the script you carried on as a letter. Where the Stranger's line should be there is a blank, with three of Marit's attempts crossed out in the margin." },
      { when: NOT(REH), choice: [
        { text: LINES[0], steps: [ ME(LINES[0]), { set: { marit_storm_line: 1 } } ] },
        { text: LINES[1], steps: [ ME(LINES[1]), { set: { marit_storm_line: 2 } } ] },
        { text: LINES[2], steps: [ ME(LINES[2]), { set: { marit_storm_line: 3 } } ] }
      ] },
      { when: SLINE(1), say: "marit", text: "\"…He *promises*.\" To the house, but not really to the house." },
      { when: SLINE(2), text: "The front row laughs, and then stops laughing, because the Lantern Girl has clutched the lantern to her chest as if it had been struck." },
      { when: SLINE(2), say: "marit", text: "\"*CRUEL!*\" She is plainly delighted." },
      { when: SLINE(3), say: "marit", text: "\"…I will.\" It is not the line in the script. She does not seem to notice." },
      { text: "You walk to the edge of the light, where the coach is, and stop, and look back once. Nathan is holding his pencil in both hands." } ] },
    { text: "Improvise: \"…I think I've missed the coach.\"", steps: [
      ME("\"…I think I've missed the coach.\""),
      { text: "The whole Little Theater holds still: the house, the tin sheet, Cas with his hands halfway to his mouth for the horn." },
      { say: "marit", text: "\"He's **MISSED** the **COACH!**\" Her voice cracks clean in half on it, and she does not care. \"It's a *comedy* now! Somebody tell the critics!\"" },
      AFF("marit", 2, "Rewrote my ending") ] }
  ] },
  { when: (s) => V(s).marit_storm_kiss === 1, choice: [
    { text: "A stage kiss, thumbs and all, as rehearsed.", steps: [
      { text: "You take her face in your hands, thumbs over her mouth, and kiss your own thumbs. The back row sees a kiss. The front row sees two thumbs and a great deal of orange hair." },
      { text: "Nathan drops his pencil." } ] },
    { text: "Lean in, and whisper: \"Not a stage one?\"", steps: [
      { text: "You lean in close enough that only she can hear you." },
      ME("\"Not a stage one?\""),
      { say: "marit", text: "\"…Yes.\" Not for the house. For you." },
      { text: "There are no thumbs in it. She forgets to narrate, the house forgets to breathe, and somewhere in the wings the tin sheet is lowered very carefully to the floor." },
      { when: F("date_kiss_marit"), say: "marit", text: "\"That one wasn't for the back row either,\" under her breath, in the ordinary voice, and nothing else." },
      AFF("marit", 3, "Asked first, on stage") ] }
  ] },
  { when: (s) => V(s).marit_storm_kiss === 2, text: "You bow to her, deeply, as rehearsed. She curtsies back with the lantern held out to one side, and the front row sighs as if it had been a kiss." },
  { when: (s) => !V(s).marit_storm_kiss, choice: [
    { text: "Bow to her.", steps: [
      { text: "You bow to her, as deeply as you know how. She curtsies back with the lantern held out to one side, and the front row sighs." } ] },
    { text: "Lean in, and whisper: \"May I kiss you?\"", steps: [
      { text: "You lean in close enough that only she can hear you." },
      ME("\"May I kiss you?\""),
      { say: "marit", text: "\"…Yes.\" Not for the house. For you." },
      { text: "It is not in the script. She forgets to narrate it, and the house forgets to breathe." },
      AFF("marit", 3, "Asked first, on stage") ] }
  ] },
  { text: "The curtain comes down in three jerks. When it goes up again, seven people are on their feet, which is everybody." },
  { text: "Marit takes your hand for the first bow. On the second she lets go, steps back, and leaves you the middle of the stage on your own." },
  { text: "Seven people clapping in an empty theater make a great deal of noise. Behind you Marit has her eyes shut, listening to it." },
  LEARN("marit_like_8"),
  { text: "Pippa's shutter goes once, on the bow. She asked at the door, and Marit said yes for the whole company." },
  WITNESS(["rowan", "nathan", "pippa", "eloise", "noor", "victoria", "sammy", "vivienne", "cas"], "marit_x_matinee"),
  WITNESS(["nathan", "pippa", "eloise", "noor", "victoria", "sammy", "vivienne", "cas"], "rowan_x_stranger_matinee"),
  { say: "vivienne", text: "\"Mr. Vance.\" Ms. Laurent has come down the aisle without hurrying. \"You didn't act once. Don't ever start; it was the best thing on the stage.\"" },
  { say: "vivienne", text: "\"Miss Solberg. You gave him the bow.\" The bright voice drops and slows. \"That's the first thing you've done on that stage I couldn't have taught you.\"" },
  { text: "Marit opens her mouth to answer and, for once, has nothing to fill it with. Ms. Laurent seems to find that the best part." },
  { say: "sammy", text: "\"A good death.\" Low, from the back row. Then, ordinary: \"Nobody died. I know. I'd prepared it anyway.\"" },
  { say: "nathan", text: "\"I wrote it ALL down!\" He shows you the notebook. Most of a page says WOW, underlined, twice." },
  { text: "The house goes off to lunch: Nathan first, at a run, to tell the row; Ms. Laurent without hurrying; Sammy last of all, pausing in the doorway as if for a photograph that nobody takes." },
  { exit: "nathan" }, { exit: "vivienne" }, { exit: "sammy" },
  { text: "Cas takes the tin sheet back to the music room, carrying it in front of him like a door. Then it is the two of you on the edge of the stage, feet hanging over, two hundred empty seats in front of you." },
  { exit: "cas" },
  { say: "marit", text: "\"Seven people.\" The ordinary voice. \"Seven, on a Sunday, for a play about the weather.\"" },
  { choice: [
    { text: "Sit with her, and let it be quiet.", steps: [
      { text: "You sit. She doesn't fill it. After a while her head comes down onto your shoulder, cloak and clips and all." },
      { say: "marit", text: "\"Full house,\" she says, very low, to the empty seats." },
      AFF("marit", 2, "Sat with me in the empty house") ] },
    { text: "\"Same time next week?\"", steps: [
      ME("\"Same time next week?\""),
      { say: "marit", text: "\"A **SEASON!**\" She is up at once, arms wide. Then, sitting back down, ordinary: \"…Yes. Please. Same time.\"" },
      AFF("marit", 1, "Asked for a season") ] },
    { text: "Help her strike the set.", steps: [
      { text: "You start on the village. She watches you carry the first two chairs, and then gets up and takes the other end of the crate." },
      { say: "marit", text: "\"The **STAGEHAND!**\" And then, quieter, with the crate between you: \"You're good at the after part. Most people only come for the show.\"" },
      AFF("marit", 1, "Stayed for the after part") ] }
  ] },
  { flag: "marit_matinee_done" },
  NOTE("marit", "Played The Second Storm Cloud with Rowan as a Sunday matinee in the Little Theater, for seven people. Ms. Laurent came, and said something kind to both of them."),
  { time: 70 }
] });

// ═══════════ Verpasst (Tag 21 ab 13:30 bis Tag 26) ═══════════
scene("marit_matinee_missed", { steps: [
  { show: "marit" },
  { text: "Marit finds you with the script rolled up in one fist. She is still half in a gray wool cloak, as if she had forgotten to finish taking it off." },
  { say: "marit", text: "\"We did it without you.\" No capitals. \"Cas read the Stranger off the prompt book. He was very good. He wasn't you.\"" },
  { say: "marit", text: "\"Nobody said the Stranger's line. It's still in the book.\" She holds up the script, and then lowers it again." },
  LEARN("marit_dislike_7"),
  { choice: [
    { text: "\"I'm sorry. I should have been there.\"", steps: [
      ME("\"I'm sorry. I should have been there.\""),
      { say: "marit", text: "\"You should.\" A beat. Then, a little louder, because somebody has to be: \"There'll be a second run. That's what matinees are *for*.\"" },
      AFF("marit", -1, "Missed the matinee") ] },
    { text: "\"I forgot.\"", steps: [
      ME("\"I forgot.\""),
      { say: "marit", text: "\"Oh.\" She nods, several times. \"That's honest. I asked for honest once.\" Ordinary, and flat: \"It's fine. It's the kind of fine I'll do a bit about later.\"" },
      AFF("marit", -2, "Forgot the matinee") ] },
    { text: "Say nothing. Hold out your hand for the script.", steps: [
      { text: "You hold out your hand. After a moment she puts the script in it." },
      { say: "marit", text: "\"Keep it.\" Ordinary. \"Learn the line. I'll find another Sunday.\"" },
      AFF("marit", -1, "Missed the matinee") ] }
  ] },
  { flag: "marit_matinee_missed" },
  NOTE("marit", "Put on The Second Storm Cloud as a Sunday matinee; Rowan did not come, and Cas read the Stranger off the prompt book."),
  { time: 6 }
] });

// ═══════════ Die erste Probe ohne Route (Tag 9–13, nachmittags) ═══════════
scene("marit_open_rehearsal", { steps: [
  { show: "marit" },
  { text: "Marit comes down the path with a script held over her head like a torch. It is bound with garden string." },
  { when: CAST, say: "marit", text: "\"**FIRST REHEARSAL!** The Little Theater, *now!* The Brooding Stranger is called!\" Ordinary: \"That's you. You said yes on the ferry. I wrote it down.\"" },
  { when: TURNED_DOWN, say: "marit", text: "\"**FIRST REHEARSAL!** And you said you'd rather watch, so — *watch!*\" Ordinary: \"A rehearsal with nobody in the seats is just people talking loudly in a shed.\"" },
  { when: NEVER_ASKED, say: "marit", text: "\"**FIRST REHEARSAL!** I need a body in the seats, and you've got one!\" Ordinary: \"Free entry. Terrible tea. It's a very good deal.\"" },
  { choice: [
    { text: "\"Lead the way.\"", steps: [
      ME("\"Lead the way.\""),
      { say: "marit", text: "\"**EXCELSIOR!**\" She is already walking. \"That means upward. The theater's downhill. Don't think about it.\"" } ] },
    { text: "\"Not today, Marit.\"", steps: [
      ME("\"Not today, Marit.\""),
      { when: (s) => s.day < 13, say: "marit", text: "\"Tomorrow, then! Same hour! The weather in my play is very patient.\" Ordinary: \"It's a sheet of tin. It's got nowhere to be.\"" },
      { when: (s) => s.day >= 13, say: "marit", text: "\"Then the Stranger stays a *rumor!*\" Ordinary: \"That's allowed. Rumors are half the play anyway.\"" },
      { run: (s) => { V(s).marit_open_skip = s.day; } },
      { time: 3 },
      { end: true } ] }
  ] },
  { goto: "theatre", travel: 15 },
  { text: "The Little Theater on a working afternoon: a gray sky drying on a flat against the back wall, a row of chairs across the stage standing in for a village, and a stepladder nobody is using." },
  { text: "[[cas|A boy with a microphone clipped to his collar]] sits at a card table in the wings with a sheet of tin across his knees. Sammy is in the back row in his long black coat." },
  { when: NF("met_cas"), ...MET("cas", "Caspian \"Cas\" Abernathy") },
  SAY("cas", "\"Full house, folks. Well. Two in the stalls and a sheet of tin. For a first rehearsal, that's a sellout.\""),
  { say: "marit", text: "\"*The Second Storm Cloud!* A village at the top of the map, the last week before the dark. The first storm cloud brings the winter. The second brings a *stranger*.\"" },
  LEARN("marit_x_storm_cloud_play"),
  { when: CAST, say: "marit", text: "\"Entrance! Cas does the thunder, you come in out of the storm, upstage. **GO!**\"" },
  { when: CAST, text: "In the wings, a sheet of tin is shaken with real feeling." },
  { when: CAST, choice: [
    { text: "Brood. Chin down, collar up.", steps: [
      { text: "You come on slowly, chin down, and give the row of chairs a long look. One of them, you feel, owes you money." },
      { say: "sammy", text: "\"Good.\" Low, from the back row. A pause. \"I meant that as a verdict. It came out as a compliment.\"" },
      AFF("marit", 1, "Played the Stranger at the first rehearsal") ] },
    { text: "Just walk on, as yourself.", steps: [
      { text: "You walk on with your hands in your pockets and stop on the cross of tape." },
      { say: "marit", text: "\"*Yes.* Don't act. Nobody believes a stranger who acts.\" Ordinary: \"Annoying. That was annoyingly good.\"" },
      AFF("marit", 1, "Played the Stranger at the first rehearsal") ] }
  ] },
  { when: NOT(CAST), text: "You take a seat in the back row, two along from Sammy. Marit plays the Lantern Girl to an empty patch of stage, and Cas reads the Stranger off the prompt book in a voice like a weather forecast." },
  { when: NOT(CAST), say: "marit", text: "\"No, no — the Stranger needs a *body*. Cas is a voice. Cas is a beautiful voice.\" She turns to the seats. \"You. One entrance. You don't have to say anything.\"" },
  { when: NOT(CAST), choice: [
    { text: "Go up and do the entrance.", steps: [
      { text: "Cas shakes the tin. You walk on out of the thunder, stop on the cross of tape, and look at the village of chairs." },
      { say: "marit", text: "\"…*There* he is.\" Ordinary: \"Sorry. Go back to your seat. I only needed to see it once.\"" },
      AFF("marit", 1, "Stood in for the Stranger") ] },
    { text: "\"I'm the audience. I'm staying put.\"", steps: [
      ME("\"I'm the audience. I'm staying put.\""),
      { say: "marit", text: "\"*Fair!* The house is always right.\" Ordinary: \"Clap at the end, though. It's in your contract.\"" } ] }
  ] },
  { text: "The run goes on to the end. Cas does the thunder, the wind and, once, with feeling, a sheep. At the curtain Sammy claps very slowly, as if it were a verdict." },
  { text: "Toward supper the company goes: Cas with the tin under his arm, Sammy last, checking over his shoulder that his exit was seen." },
  { exit: "cas" }, { exit: "sammy" },
  { say: "marit", text: "\"You came.\" Ordinary, putting a chair on a chair. \"People say they'll come to things. You'd be surprised.\"" },
  { choice: [
    { text: "Help her stack the chairs.", steps: [
      { text: "You take the other end of the row. She narrates the first two chairs and then stops narrating." },
      AFF("marit", 1, "Stayed to stack the chairs") ] },
    { text: "\"Same time next week?\"", steps: [
      ME("\"Same time next week?\""),
      { say: "marit", text: "\"*Next week!* A **SEASON!**\" Ordinary: \"Don't say things like that to a director. She'll hold you to them.\"" } ] }
  ] },
  { flag: "marit_open_reh_done" },
  { when: CAST, ...NOTE("marit", "Ran the first rehearsal of The Second Storm Cloud in the Little Theater, with Rowan as the Brooding Stranger, Cas on thunder and Sammy in the back row.") },
  { when: NOT(CAST), ...NOTE("marit", "Ran the first rehearsal of The Second Storm Cloud in the Little Theater. Rowan sat in the back row and clapped at the end.") },
  { time: 80 }
] });

W.events.push(
  // Ohne Route: eine Probe (Bibel marit_e1). „Not today“ verschiebt auf den nächsten Tag, darum once: false.
  { id: "pp_marit_open_reh", scene: "marit_open_rehearsal", from: "15:00", to: "17:30", once: false,
    when: (s) => !RM(s) && s.day >= 9 && s.day <= 13 && !!(s.flags || {}).met_marit && !(s.flags || {}).marit_open_reh_done
      && V(s).marit_open_skip !== s.day && ON_CAMPUS(s) }
);

W.events.push(
  // „Not today“ verschiebt auf den nächsten Tag: darum once: false, geschützt durch marit_reh_done und vars.marit_reh_skip
  { id: "pp_marit_reh", scene: "marit_rehearsal", from: "15:00", to: "17:30", once: false,
    when: (s) => RM(s) && s.day >= 14 && s.day <= 18 && !(s.flags || {}).marit_reh_done && V(s).marit_reh_skip !== s.day && ON_CAMPUS(s) },
  { id: "pp_marit_matinee", scene: "marit_matinee", day: 21, from: "11:15", to: "12:00",
    when: (s) => RM(s) && !(s.flags || {}).marit_matinee_done && ON_CAMPUS(s) },
  { id: "pp_marit_missed", scene: "marit_matinee_missed",
    when: (s) => RM(s) && !(s.flags || {}).marit_matinee_done && !(s.flags || {}).marit_matinee_missed && ON_CAMPUS(s) && s.day <= 26
      && (s.day > 21 || (s.day === 21 && s.minutes >= HM(13, 30))) && s.minutes >= HM(8) && s.minutes < HM(21, 30) }
);

})(defineWorld, defineScene);
