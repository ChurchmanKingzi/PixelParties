<script>/* 43c-freetime-duos.js */
// ZWEIER-BEGEGNUNGEN IN DER FREETIME (Spielgestalter 9.12.2026, OPEN O-064 und O-065): Fäden aus Truth or Dare (42-truth-or-dare.js),
// die zwei Figuren gemeinsam weiterführen. Mechanismus wie im Strang Sammy & Fiona (43-sammy-fiona.js): Beide Figuren stehen als
// anklickbare Figuren da und starten dieselbe Szene (90-people.js, Liste LATER, Kennungen mf1/mf2/as1). Solange sie dort stehen,
// weichen ihre gewöhnlichen Gesprächsplätze (STORY.talkAt, 91-ambient.js) von selbst. Jede Szene läuft einmal.
//
// 1. mf_toaster_bench — Maisie & Fiona, Tag 9–14, 21:00–22:00, Veranda von Bungalow 4 (commons 28/25 und 30/25).
//    Bedingung: tod_attended (der Abend ist Pflicht; Maisies Versprechen „Done, love. It'll catch fire, mind.“ fällt dort auf
//    jedem Weg) und !mf_toaster_bench. Maisie baut den Dunkel-Toaster aus einem Fund vom Schrott, Fiona „berät“ (drei Vorgaben:
//    toastet nicht unter Blicken, eine Glocke wie am Ende einer Feier, schwarz). Rowan testet den Sensor mit der Stirnlampe
//    (Maisie +1), fragt Fiona nach dem Warum (Fiona +1), schlägt vor, einen zu kaufen (Maisie −1), oder geht. Setzt mf_toaster_bench.
// 2. mf_toaster_gift  — Maisie & Fiona, Tag 15–22, 21:00–22:00, dieselben Plätze; nicht, solange dort sf_friends steht
//    (sf_stage 3, Tag 16–18). Bedingung tod_attended und !mf_toaster_gift; liest mf_toaster_bench (Rowan sah den Bau oder nicht).
//    Übergabe im Dunkeln: Fiona bläst ihre Kerze aus, die Glocke, ein Funke, Rauch, Toast auf einer Seite schwarz. Rowan hält die
//    Löschdecke (darüber: Maisie +1; pusten: Maisie −1; Maisie machen lassen). Fiona schenkt Maisie feuerfeste Ärmel (Bibel-Bindung
//    fiona→maisie). Setzt mf_toaster_gift, Fakt maisie_x_dark_toaster.
// 3. as_season        — Ashton & Sammy, Tag 9–14, 18:00–21:00, Little Theater (campus_east__4 12/6 und 9/9; Bibel-Bindung
//    ashton↔sammy ab Tag 9). Bedingung: KNOWS ashton_x_anime (nur aus tod_turn, Ashtons Truth „never make it into a speech“, bei dem
//    Sammy ihm über die zweite Staffel widerspricht: „You and I are going to have words.“) und !as_season_done. Clemmies Brief ist
//    da, sie hält zu Sammy. Rowan ergreift Partei (Sammy +1/Ashton −1 oder umgekehrt), teilt die Staffeln auf (beide +1) oder geht.
//    Danach der Keim der Mentorschaft: Ashton will Sammy beibringen, wie man einen Raum betritt. Setzt as_season_done, REL ashton–sammy.
(function(world,scene){
const F = (k) => (s) => !!s.flags[k];

scene("mf_toaster_bench", {
  background: "commons_beach",
  steps: [
    { when: F("mf_toaster_bench"), end: true },
    { text: "Past nine, and the row is dark between its porch lamps. The lamp on bungalow 4 is off. Only Maisie's bench is lit, by a head torch aimed at a toaster in eleven pieces." },
    { show: ["maisie", "fiona"] },
    { text: "Fiona sits on the top step behind her, in the dark she prefers, both hands folded on the handle of a closed parasol. She has the air of a client." },
    { say: "maisie", text: "\"Rowan! Come and see. Out of a skip by the harbour, this, and nowt wrong with it but its manners.\"" },
    LEARN("maisie_like_3"),
    { say: "fiona", text: "\"I am consulting.\" A pause, for weight. \"Maisie builds. I specify.\"" },
    { say: "maisie", text: "\"She's written it all down, love. Go on. Read him the spec.\"" },
    { say: "fiona", text: "\"One. It does not toast while it is being watched. Two. When it is done, it rings once, quietly, as at the end of a service. Three.\" A longer pause. \"It is black.\"" },
    { say: "maisie", text: "\"Black's easy, there's stove blacking in Mama's cupboard. Bell's off a bike. Watching's the hard bit. Light sensor goes in backwards, see, same as last time, only on purpose.\"" },
    { choice: [
      { text: "Hold the head torch while she tests it.", steps: [
        { text: "She hands you the torch, drops in a slice of bread and pushes the lever. You lean in to see. The toaster clicks, appears to consider you, and pops the bread straight back up, as white as it went in." },
        { say: "maisie", text: "\"Ha! See that? It knew you were looking. That's the sensor working, that is.\" She takes the torch back. \"Ta, love. Best test I've had all week.\"" },
        AFF("maisie", 1, "Tested the sensor for me")
      ] },
      { text: "\"Why does it matter if somebody's watching?\"", steps: [
        { say: "rowan", text: "\"Why does it matter if somebody's watching?\"" },
        { say: "fiona", text: "\"Bread should be allowed to brown in private, Rowan Vance.\" She considers the toaster. \"So should most things. Nobody does their best work with a crowd at the window.\"" },
        AFF("fiona", 1, "Asked the client, not the builder")
      ] },
      { text: "\"Wouldn't it be easier to just buy her one?\"", steps: [
        { say: "rowan", text: "\"Wouldn't it be easier to just buy her one?\"" },
        { text: "Maisie puts the screwdriver down, which with her is serious." },
        { say: "maisie", text: "\"Buy one? Nobody sells one, love. That's the whole point of making one.\"" },
        { say: "fiona", text: "\"Also, a bought one would have stood in a shop window. Being looked at. For years.\"" },
        AFF("maisie", -1, "Said I should just buy one")
      ] },
      { text: "Leave them to their project.", steps: [
        { text: "You leave them to it. Halfway down the boardwalk you hear the toaster click, and Maisie say \"Oh, you absolute article,\" with great affection." },
        { flag: "mf_toaster_bench" },
        { time: 5 },
        { end: true }
      ] }
    ] },
    { say: "maisie", text: "\"Fortnight, give or take. And a fire, give or take.\"" },
    { say: "fiona", text: "\"I shall wait. Waiting is the family trade.\"" },
    NOTE("maisie", "Is building Fiona's dark toaster at her porch bench at night, out of one she found in a skip. Fiona is 'consulting'."),
    NOTE("fiona", "Has given Maisie three rules for her toaster: it does not toast while watched, it rings once when done, and it is black."),
    { flag: "mf_toaster_bench" },
    { time: 15 }
  ]
});

scene("mf_toaster_gift", {
  background: "commons_beach",
  steps: [
    { when: F("mf_toaster_gift"), end: true },
    { text: "Past nine, and the porch of bungalow 4 has been laid like a table for one: a plate, a knife, a dish of butter and a candle in a jar." },
    { show: ["maisie", "fiona"] },
    { text: "On the bench stands a toaster painted dead black, with a small brass bicycle bell bolted to its side. Maisie hovers beside it like a proud parent at a recital." },
    { when: F("mf_toaster_bench"), say: "maisie", text: "\"Rowan! You saw it in bits. Now see it whole. Black, belled and shy, all three, like she said.\"" },
    { when: (s) => !s.flags["mf_toaster_bench"], say: "maisie", text: "\"Rowan! You're just in time. Fiona's toaster, love. Fortnight's work, at night, out of a skip. Black, belled and shy.\"" },
    { say: "maisie", text: "\"Hold that a sec.\" A fire blanket, folded, into your arms. \"Just in case. It's always just in case.\"" },
    { say: "fiona", text: "\"The candle must go out.\" Low. \"Or nothing will happen.\"" },
    { text: "Fiona bends and blows out her own candle. Nobody on the row has ever seen her do that in company." },
    { text: "In the dark the toaster ticks. Then it hums. Then it smells, faintly and then not faintly at all, of toast." },
    { text: "The bell rings once, small and clear. A spark jumps out of the slot, with a thread of smoke behind it." },
    { choice: [
      { text: "Drop the fire blanket over it.", steps: [
        { text: "You drop the blanket over the toaster. It coughs under there, once, and gives up." },
        { say: "maisie", text: "\"Champion! Proper drill, that. Most folk flap.\"" },
        AFF("maisie", 1, "Smothered it and didn't flap")
      ] },
      { text: "Blow the spark out.", steps: [
        { text: "You blow. The spark, delighted, becomes three sparks. Maisie snatches the blanket off you and claps it over the lot." },
        { say: "maisie", text: "\"Don't BLOW on it, love, you're feeding it!\" Then, quick: \"Sorry for shouting. You don't blow on a spark. Not ever.\"" },
        AFF("maisie", -1, "Blew on a spark")
      ] },
      { text: "Stand back and let Maisie deal with it.", steps: [
        { text: "Maisie picks the toaster up by its ears, gives it one firm shake, and the spark goes out." },
        { say: "maisie", text: "\"Crumb tray. I'll sort it. It's only showing off.\"" }
      ] }
    ] },
    { text: "The toast comes up by itself: black as the toaster on one side, and on the other a perfect, even gold." },
    { text: "Fiona takes it, butters the gold side, and eats it standing, in the dark, with great dignity." },
    { say: "fiona", text: "\"It is perfect.\" She turns the last piece over. \"One side for the living. One for the dead.\"" },
    { say: "maisie", text: "\"I did say it'd catch fire, mind.\"" },
    { text: "Fiona laughs before she can stop it: the real laugh, an octave up and rather sweet. She clears her throat, and puts the low voice back where she keeps it." },
    { say: "fiona", text: "\"Something for the engineer.\" From under the step she brings out a pair of long black knitted sleeves. \"Fireproof. Treated wool, my grandmother's recipe. For the sake of my curtains.\"" },
    { say: "maisie", text: "\"Oh, you lovely article.\" She has them on before anybody can stop her, up to the elbow. \"Fireproof. Me. I'll be unstoppable.\"" },
    { say: "fiona", text: "\"That is precisely what I am afraid of.\"" },
    LEARN("maisie_x_dark_toaster"),
    WITNESS(["fiona"], "maisie_x_dark_toaster"),
    FEEL("fiona", "maisie", 1, "Kept her promise from the fire"),
    FEEL("maisie", "fiona", 1, "Knitted her fireproof sleeves"),
    NOTE("maisie", "Gave Fiona the dark toaster she promised at the fire: black, with a bicycle bell. It sparked on its first night. Fiona knitted her fireproof sleeves."),
    NOTE("fiona", "Owns a black toaster that only toasts in the dark. She eats the gold side and keeps the black one 'for the dead'."),
    { flag: "mf_toaster_gift" },
    { time: 20 }
  ]
});

scene("as_season", {
  background: "theatre",
  steps: [
    { when: F("as_season_done"), end: true },
    { text: "The Little Theater, house lights at half. Somebody is arguing on the stage, and somebody else is arguing back from the third row, with a folding chair." },
    { show: ["ashton", "sammy"] },
    { text: "Ashton sits on the lip of the stage with a letter open on his knee. Sammy stands in the aisle holding the chair in front of him, like a shield." },
    { say: "ashton", text: "\"— a mask is a promise, Counts. The first season keeps it. The second takes it off in front of everybody and calls it growth.\"" },
    { say: "sammy", text: "\"It's *meant* to come off.\" Low and grave. Then, ordinary: \"Sorry. That's the whole point of a mask. Sooner or later.\"" },
    { say: "ashton", text: "\"Vance! Thank heaven. A neutral party.\" He holds up the letter. \"Clemmie has written. She agrees with him. She has underlined it twice and drawn him a little crown.\"" },
    { say: "sammy", text: "\"She drew me a crown.\" Low, to the chair. Then, ordinary and very pink: \"Nobody's ever drawn me a crown.\"" },
    { say: "ashton", text: "\"My own sister. Eleven years old, and already a traitor.\" He folds the letter with enormous care. \"I have never been so proud of anyone.\"" },
    { say: "sammy", text: "\"Number thirty-three.\" Low and slow. \"'Every mask is only waiting.'\" A pause; ordinary: \"…For what, I haven't decided yet. Did that land?\"" },
    { say: "ashton", text: "\"It landed on my foot.\" To you: \"Well, Vance? You have a vote. Choose carefully. I shall remember it at dinner.\"" },
    { choice: [
      { text: "\"Season two. The mask has to come off sometime.\"", hint: "Side with Sammy", steps: [
        { say: "rowan", text: "\"Season two. The mask has to come off sometime.\"" },
        { say: "sammy", text: "\"Thank you.\" Ordinary, at once. Then, remembering, low: \"…The tide has turned.\"" },
        { say: "ashton", text: "\"Et tu, Vance.\" He lies back flat on the boards, a man run through. \"Leave me here. Tell Clemmie I died in the wrong season.\"" },
        AFF("sammy", 1, "Took my side out loud"),
        AFF("ashton", -1, "Sided with the crown")
      ] },
      { text: "\"Season one. You don't take a mask off in public.\"", hint: "Side with Ashton", steps: [
        { say: "rowan", text: "\"Season one. You don't take a mask off in public.\"" },
        { say: "ashton", text: "\"*Thank* you. Taste, in a gray collar. Write that down, Counts, somebody should.\"" },
        { say: "sammy", text: "\"Oh.\" Ordinary, and a little flat. Then he rallies, low: \"History will decide.\"" },
        AFF("ashton", 1, "Backed me against my own sister"),
        AFF("sammy", -1, "Sided against me")
      ] },
      { text: "\"Season one for the mask. Season two for the ending. You're both right.\"", hint: "Split it", steps: [
        { say: "rowan", text: "\"Season one for the mask. Season two for the ending. You're both right.\"" },
        { say: "ashton", text: "\"That is the most cowardly thing anybody has ever said in this theater, and I have heard the understudy.\" A pause. \"…It is also correct. I hate it.\"" },
        { say: "sammy", text: "\"It's fair.\" Ordinary, delighted. \"It's really fair. Can I write that down?\"" },
        AFF("ashton", 1, "Ended it with no loser"),
        AFF("sammy", 1, "Made it fair")
      ] },
      { text: "Back slowly out of the theater.", steps: [
        { text: "You back out. The door swings shut on \"Counts, the *ending* —\" and \"Sorry, but —\" and, very faintly, the sound of a chair being set down hard." },
        LEARN("sammy_x_second_season"),
        { flag: "as_season_done" },
        { time: 5 },
        { end: true }
      ] }
    ] },
    { text: "Sammy sets the chair down at the end of the row at last. Ashton watches him do it, and something in the drawl goes thoughtful." },
    { say: "ashton", text: "\"Counts. When you came in tonight, you came through that door like a man returning a library book.\"" },
    { say: "sammy", text: "\"…I was carrying a chair.\"" },
    { say: "ashton", text: "\"Tomorrow at six you come through it again. Chin up, door wide, and you stop one step inside, as if the room had been waiting for you. So that they're glad.\"" },
    { say: "sammy", text: "\"Are you —\" Ordinary, an octave up. \"Are you teaching me something?\"" },
    { say: "ashton", text: "\"Heavens, no. I'm improving the theater.\" He picks the letter up again. \"And afterward we discuss the ending. Properly. With notes.\"" },
    LEARN("sammy_x_second_season"),
    WITNESS(["ashton", "sammy"], "sammy_x_second_season"),
    REL("ashton", "sammy"),
    FEEL("sammy", "ashton", 1, "Argued with me as if I counted"),
    NOTE("sammy", "Thinks the second season of the cartoon with the masked prince is the better one. Ashton's sister Clemmie agrees and drew him a crown."),
    NOTE("ashton", "Lost the argument about the second season to Sammy and his own sister, and has started teaching Sammy how to come into a room."),
    { flag: "as_season_done" },
    { time: 15 }
  ]
});

})(defineWorld,defineScene);</script>
