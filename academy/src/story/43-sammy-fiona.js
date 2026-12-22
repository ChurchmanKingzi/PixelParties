<script>/* 43-sammy-fiona.js */
// Strang „Sammy & Fiona“ — eingehängt (Testfassung ab Tag 2, siehe 45-days.js und 90-people.js). Sammy läuft Fiona hinterher wie ein Fan und will von ihr
// lernen (Auftreten, Pausen, Kerze, Mantel); über die ersten Wochen werden die beiden sehr gute Freunde. Rowan stolpert in
// jede Stufe hinein oder wird hineingezogen. Bewunderung, KEIN Schwarm: Sammy will sein wie sie, nicht mit ihr zusammen sein.
// Daten: sammy → fiona „admirer“, fiona → sammy „protégé“, ab sf_stage 3 beide „friends“ (REL in Stufe 1 und 3).
//
// Variable sf_stage (0 → 1 → 2 → 3 → 4) zählt die Stufen; jede Szene setzt sie und beendet sich still, wenn sie schon lief.
// Namen: Sammy, Fiona, Maisie, Tobias und Dmitri stellen sich beim Welcome Supper (Tag 1, Pflicht) allen vor; Fähre,
// Veranden und Truth or Dare sind optional und werden nur über ihre Flags aufgegriffen (fiona_ferry_met, row_b4_seen,
// fiona_slip, fiona_ferry_candle, fiona_blackport, chat_sammy_ferry_1, fiona_knows_laundromat, met_gideon, met_dmitri).
//
// 1. sf_shadow  — Tag 3, Club Fair auf dem Quad (Nachmittag, etwa 14:30–16:30). Einhängen: beim ersten Betreten des Quads
//    während der Club Fair, wenn met_sammy && met_fiona && !sf_stage. Fiona geht durch die Stände, Sammy zehn Schritte
//    dahinter, ahmt Gang und Pausen nach und fragt Rowan um Rat. Wahl: ermutigen (sf_shadow_went), necken (sf_shadow_teased)
//    oder Fiona Bescheid sagen (sf_shadow_told). Setzt REL(sammy, fiona) und
//    sf_stage = 1. Etwa 20 Minuten.
// 2. sf_lesson  — Tag 6 bis 8 (nach dem Bonfire Mixer an Tag 5, ab dem Fionas Bindung zu Sammy gilt), abends nach dem
//    Abendessen, etwa 19:30–21:00, Veranda von Bungalow 4. Einhängen: wenn Rowan abends an Bungalow 4 vorbeikommt und
//    sf_stage === 1. Fiona ruft ihn als „member of the public“ heran: Probe-Publikum für Sammys Lektion (Pause, Kerze,
//    Mantel, und zuletzt: „look glad“). Fiona lacht mit der echten Stimme; Rowan kann es übergehen (sf_lesson_kind) oder
//    sie necken. Setzt sf_lesson_matches (Rowan hält die Hände um Sammys Streichholz), sf_lesson_glad, sf_stage = 2.
//    Fragt fiona_ferry_candle (Rowan hielt auf dem Schiff die Hände um ihre Laterne), chat_sammy_ferry_1 (Fotos daheim)
//    und fiona_blackport (sie erzählte auf der Fähre von ihrer Namensvetterin, dem Hero „Princess of Blackport“; Sammy
//    bewundert in dieser Szene die Karten).
// 3. sf_defend  — Tag 12 morgens, 07:45–08:05, am Ranglisten-Brett auf dem Quad (es klappert jeden Morgen um 07:45 einmal ganz
//    durch; die First-Years stehen seit Tag 2 darauf). Einhängen: wenn
//    Rowan in dem Fenster auf den Quad kommt und sf_stage === 2. Gideon (war am Mixer nur am Rand des Lichts an der Planke, spricht Fiona nie direkt
//    an) spottet zu Sammy über „the cove's witch“ und ihren „apprentice“. Wahl: selbst einschreiten (sf_defend_rowan),
//    Sammy Raum lassen (sf_defend_room) oder ihn bremsen (sf_defend_hushed). In den ersten beiden verteidigt Sammy Fiona
//    mit der gewöhnlichen Stimme (sf_sammy_spoke); Fiona verteidigt jedenfalls den Mantel. Setzt sf_stage = 3.
//    Gideon: alias „Boy in white gloves“, solange !met_gideon.
// 4. sf_friends — Tag 16 bis 18, abends etwa 21:00–22:30, Stufen von Bungalow 4. Kurzer Ausklang: Fiona strickt (schwarz),
//    Sammy hält die Wolle; sie vollenden einander die Sätze im eigenen düsteren Ton; je ein leiser Satz, was es ihnen
//    bedeutet. Fragt sf_sammy_spoke / sf_defend_hushed. Setzt sf_stage = 4.
//
// SO IST ES EINGEHÄNGT (Sammy und Fiona stehen jeweils als anklickbare Figuren da, beide starten dieselbe Szene):
//   1. sf_shadow: Tag 3, 14:30–16:30, auf dem Quad (campus_core 31/31 und 29/32). Eine Club Fair gibt es im Spiel noch nicht;
//      Ersatz ist dieses Zeitfenster am vorhandenen Ort Quad. Am Morgen von Tag 3 liegt ein Flugblatt unter der Tür
//      (Hinweis in sleep, 45-days.js). Zusätzlich als Ereignis, wenn Rowan in dem Fenster auf dem Quad ist (Ort quad).
//      Bedingung met_sammy && met_fiona && !sf_stage.
//   2. sf_lesson: Tag 6–8, 19:30–21:00, Veranda von Bungalow 4 (commons 30/25 und 28/25), sf_stage === 1.
//   3. sf_defend: Tag 12, 07:00–08:30 auf dem Quad (Ladder-Board-Ersatz: der Quad; Nathan schickt Rowan am Morgen hin),
//      sf_stage === 2, über sf_defend_hook (45-days.js), das die Uhr auf frühestens 07:45 stellt.
//   4. sf_friends: Tag 16–18, 21:00–22:30, Stufen von Bungalow 4, sf_stage === 3.
//
// Verträglichkeit: In Fionas Truth-or-Dare-Abend (anderer Strang) ist Sammy ihr ergebener Fan; das passt zu jeder Stufe
// ab 1 (ab Stufe 2 sitzt er neben ihr statt zehn Schritte dahinter). Seine Notizbuch-Nummern (17, 31 …) sind frei gewählt.
(function(world,scene){
// Hat Rowan am Mixer gehört, wie Fiona Sammy beim Vornamen rief („Chin up, Sammy.“, bf_dance in 52b-mixer-dance.js, nur ohne Fiona-Date)?
const SF_MIXER_SAMMY = (s)=>!!s.flags["bf_dance_done"] && !(STORY.romance && STORY.romance.route(s) === "fiona");
scene("sf_shadow", {
  background: "quad",
  steps: [
    { when: (s)=>(s.vars["sf_stage"]||0) >= 1, end: true },
    { text: "The Club Fair has turned the Quad into a maze of trestle tables, bunting and people with clipboards. At the swim squad's table somebody is blowing a whistle for no reason at all." },
    { show: "fiona" },
    { text: "Through the crowd, at the pace of a procession, comes Fiona: black parasol up, lace to the wrists, stopping at each stall exactly long enough to make whoever is behind it nervous." },
    { text: "Heads turn as she passes. Nobody says a word to her." },
    { show: "sammy" },
    { text: "Ten paces behind her comes Sammy, in the long black coat." },
    { text: "When she stops, he stops. When she tilts her head at the astronomy society's telescope, he tilts his at the gardening club's tomatoes. When she moves on, his lips count to three, and he moves on too." },
    LEARN("sammy_x_imitates_fiona"),
    { text: "The tomatoes were not meant to be looked at like that. The girl behind them has started to apologize to them." },
    { when: (s)=>!!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!!s.flags["met_marit"], text: "On a chair at the theater club's stall stands Marit, orange tufts, flame clips and all, blue collar turned up to her ears, with a megaphone made of a rolled-up poster." },
    { when: (s)=>!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!s.flags["met_marit"], text: "On a chair at the theater club's stall stands a girl in a black jacket with its blue collar turned up to her ears, flame-orange hair in two tall tufts pinned with little enamel flames, and a megaphone made of a rolled-up poster." },
    LEARN("marit_4"),
    { say: "marit", alias: "Girl with orange bows", text: "\"And **LO!** The **RAVEN** proceeds! And *behind* her — ten paces, never nine — her **SHADOW!** She stops! He stops! *Nobody breathes!*\"" },
    WITNESS(["rowan", "fiona", "marit"], "sammy_x_imitates_fiona"),
    { say: "marit", alias: "Girl with orange bows", text: "\"Theater club! Auditions on Thursday! **Shadows especially welcome!**\"" },
    WITNESS(["rowan", "fiona", "sammy"], "marit_x_theater_recruiter"),
    NOTE("marit", "Ran the theater club's stall at the Club Fair, narrating Sammy shadowing Fiona through a rolled-up poster."),
    NOTE("marit", "Calls Fiona 'the Raven'."),
    WITNESS(["rowan", "fiona", "sammy"], "marit_x_calls_fiona_raven"),
    { text: "Then Sammy sees you, and ducks behind the astronomy table, right next to you, coat and all." },
    FEEL("sammy", "marit", -1, "Narrated his shadowing to the whole Quad"),
    { say: "sammy", text: "\"Rowan.\" Low, slow. Then, at ordinary speed, very fast: \"Don't look. Don't — she'll see. Is she looking?\"" },
    LEARN("sammy_x_two_voices"),
    { choice: [
      { text: "\"Is who looking?\"", hint: "Dry", steps: [
        { say: "rowan", text: "\"Is who looking?\"" },
        { say: "sammy", text: "\"Fiona.\" A whisper. \"Blackwood. From four. With the parasol.\" A pause. \"…Oh. You knew that. You're doing a face.\"" },
        LEARN("fiona_x_dorm")
      ] },
      { text: "Look anyway.", steps: [
        { text: "You look. Fiona is examining a leaflet about the theater club as though it were a will that had left her nothing." },
        { say: "sammy", text: "\"You *looked*.\" Real anguish, in the ordinary voice. \"That's — fine. It's fine. She didn't turn round. She never turns round. That's one of the things.\"" }
      ] },
      { text: "\"Sammy. Are you following Fiona?\"", steps: [
        { say: "rowan", text: "\"Sammy. Are you following Fiona?\"" },
        { say: "sammy", text: "\"No!\" Too loud. The astronomy society looks up from its telescope. He lowers his voice to its basement. \"Studying. Not following. There's a difference.\"" }
      ] }
    ] },
    { say: "sammy", text: "\"Following's when you want something.\" A pause. \"I suppose I want something.\"" },
    { say: "sammy", text: "\"Have you seen how she does it? She stops, and the whole stall goes quiet. She hasn't said a word. I've been practicing the stop since the fountain. Watch.\"" },
    { text: "He steps out into the gangway, takes four slow steps with his chin level, and stops dead." },
    { text: "A boy carrying a box of chess clocks walks straight into his back." },
    { say: "sammy", text: "\"Sorry! Sorry. My fault. Entirely my fault.\" He helps pick up the clocks, then comes back behind the table and drops his voice again. \"It's the stopping. Nobody walks into her.\"" },
    NOTE("sammy", "Has been practicing Fiona's walk and her way of stopping dead, so far without success."),
    { choice: [
      { text: "\"Sammy. Have you got a crush on her?\"", hint: "Bold", steps: [
        { say: "rowan", text: "\"Sammy. Have you got a crush on her?\"" },
        { say: "sammy", text: "\"No. No! It's not —\"" },
        { text: "He goes red, and then, slowly, he thinks about it, which is somehow more convincing than the red." },
        { say: "sammy", text: "\"You know when somebody plays a card you didn't know you were allowed to play? You don't have a crush on them. You just want to know how.\"" },
        { say: "sammy", text: "\"She's the card.\"" },
        AFF("sammy", 1, "Asked me straight"),
        NOTE("sammy", "Says he does not have a crush on Fiona: she is like a card he did not know he was allowed to play, and he wants to know how."),
        LEARN("sammy_x_admires_fiona")
      ] },
      { text: "\"Why her?\"", steps: [
        { say: "rowan", text: "\"Why her?\"" },
        { when: (s)=>!s.flags["chat_sammy_orbit"], say: "sammy", text: "\"Because she's *real*.\" He says it to the telescope. \"I've got a coat. She's got a — whole person, all the way through. It fits her. Nobody's ever asked her if she's unwell.\"" },
        { when: (s)=>!!s.flags["chat_sammy_orbit"], say: "sammy", text: "\"I told you on the boat.\" He says it to the telescope. \"She's real, all the way through. It fits her. Nobody's ever asked her if she's unwell.\"" },
        NOTE("sammy", "Admires Fiona Blackwood: he thinks she is the real thing he is only pretending to be."),
        LEARN("sammy_x_admires_fiona")
      ] },
      { text: "\"She's putting it on too, you know. Same as you.\"", when: (s)=>!!s.flags["fiona_slip"], hint: "You heard her slip", steps: [
        { say: "rowan", text: "\"She's putting it on too, you know. Same as you.\"" },
        { say: "sammy", text: "\"She isn't. Or — maybe. But if she is, she's been doing it so long it's grown on.\" A pause. \"Like ivy. I'm still at the stage where you can see the nails.\"" },
        NOTE("sammy", "Thinks that if Fiona's manner is an act, she has worn it so long it has grown on, like ivy."),
        LEARN("sammy_x_admires_fiona")
      ] }
    ] },
    { say: "sammy", text: "\"I want to ask her. How. Only when she looks at me, everything I've got ready just goes. Like a match in the wind.\"" },
    { text: "He pulls a small notebook out of the coat, thumbs it open to a page of numbered lines, and closes it again before you can read any of them." },
    NOTE("sammy", "Keeps a small notebook of numbered lines to say, and does not let anyone read it."),
    LEARN("sammy_4"),
    { when: (s)=>!!s.flags["fiona_ferry_met"] || !!s.flags["row_b4_seen"], say: "sammy", text: "\"You've talked to her. I've seen you. A whole sentence, and she answered.\" Very small: \"What do I do?\"" },
    { when: (s)=>!s.flags["fiona_ferry_met"] && !s.flags["row_b4_seen"], say: "sammy", text: "\"You're three doors down from her. And you don't look frightened of anybody.\" Very small: \"What do I do?\"" },
    REL("sammy", "fiona"),
    { choice: [
      { text: "\"Go over and say hello. In the other voice.\"", hint: "Encourage", steps: [
        { say: "rowan", text: "\"Go over and say hello. In the other voice.\"" },
        { say: "sammy", text: "\"The *other* voice?\" Appalled. \"The other voice says hello to everybody. That's the whole trouble with it.\"" },
        { say: "rowan", text: "\"Half the Quad has turned round to look at her this afternoon, and not one of them has said a word. You'd be the first.\"" },
        { text: "He considers this the way he considered the tomatoes. Then he squares his shoulders, puts the notebook away, and goes." },
        { text: "He reaches her at the theater stall. She turns her head, slowly, and looks at him. You watch the hello die somewhere around his collar." },
        { say: "sammy", text: "\"…Ominous weather.\"" },
        { text: "Low, slow, under a perfectly blue sky. And he walks straight on past her, round the bunting, and out of sight." },
        { text: "Fiona looks after him. Then she looks across the Quad, straight at you, with one eyebrow raised by perhaps a millimeter." },
        TELL("fiona", "sammy_x_imitates_fiona"),
        { text: "A minute later Sammy comes back round the far side of the astronomy table, very pale." },
        { say: "sammy", text: "\"I said weather. I had seventeen things written down and I said *weather*.\"" },
        LEARN("sammy_4"),
        NOTE("sammy", "Had seventeen things written down to say to Fiona, and said 'Ominous weather'."),
        { choice: [
          { text: "\"She looked at you, though. Properly. Nobody else got that today.\"", steps: [
            { say: "rowan", text: "\"She looked at you, though. Properly. Nobody else got that today.\"" },
            { say: "sammy", text: "\"She did, didn't she.\" The ordinary voice, quite quiet. \"For about a second. I'll write that down. Not the weather. The second.\"" },
            AFF("sammy", 2, "Sent me anyway")
          ] },
          { text: "\"It is quite ominous. There's a cloud over the volcano.\"", hint: "Dry", steps: [
            { say: "rowan", text: "\"It is quite ominous. There's a cloud over the volcano.\"" },
            { text: "He looks. There is. It is small, white and fluffy, and it is doing its best." },
            { say: "sammy", text: "\"…So I was right.\" A very small, genuine smile, hidden at once in the collar. \"I was right, Rowan. That counts.\"" },
            AFF("sammy", 1, "Let me be right")
          ] }
        ] },
        { flag: "sf_shadow_went" }
      ] },
      { text: "\"You've been doing her walk at the tomatoes for five minutes. The tomato girl thinks you're about to curse them.\"", hint: "Tease", steps: [
        { say: "rowan", text: "\"You've been doing her walk at the tomatoes for five minutes. The tomato girl thinks you're about to curse them.\"" },
        { text: "Sammy goes scarlet from the collar up, in stages, like a thermometer." },
        { say: "sammy", text: "\"Is it that obvious?\"" },
        { say: "rowan", text: "\"From the astronomy table, very.\"" },
        { say: "sammy", text: "\"Right.\" He swallows. \"Right. Then I'll be — subtler. I'll stay further back. Twenty paces. Behind things.\"" },
        { text: "He sets off again at twenty paces, behind things. It is much worse. He ends up peering at her round a bunting pole that is a good deal thinner than he is." },
        { text: "At the theater stall Fiona stops, does not turn round, and says something to the leaflet that makes the boy on the theater stall laugh. Sammy freezes against his pole." },
        { think: "She knows. She's known the whole time. And now he's hiding behind a stick." },
        NOTE("fiona", "Seemed to know Sammy was following her round the Club Fair, without once turning round."),
        TELL("fiona", "sammy_x_imitates_fiona"),
        { flag: "sf_shadow_teased" }
      ] },
      { text: "\"Stay here. I'll have a word with her.\"", steps: [
        { say: "rowan", text: "\"Stay here. I'll have a word with her.\"" },
        { say: "sammy", text: "\"Rowan — no — Rowan, don't —\"" },
        { text: "You are already out from behind the table. Fiona does not turn as you come up beside her. She turns a page of the theater leaflet instead." },
        { say: "fiona", text: "\"Rowan Vance. If you have come to tell me that I am being followed, I have known since the fountain.\"" },
        { say: "fiona", text: "\"He pauses when I pause. At the astronomy society he paused very well indeed. It was, I will admit, a creditable pause.\"" },
        TELL("fiona", "sammy_x_imitates_fiona"),
        NOTE("fiona", "Knew Sammy had been following her since the fountain, and called his pause 'creditable'."),
        { say: "fiona", text: "\"Six. Counts. The one who told the whole of Mama's kitchen that nobody really knows him.\" A pause. \"What does he want?\"" },
        LEARN("sammy_x_dorm"),
        { say: "rowan", text: "\"To learn how you do it.\"" },
        TELL("fiona", "sammy_x_admires_fiona"),
        { say: "fiona", text: "\"Do what?\"" },
        { say: "rowan", text: "\"The stopping. He says the whole stall goes quiet.\"" },
        { text: "She is still for long enough that the boy on the theater stall starts to tidy leaflets that do not need tidying." },
        { say: "fiona", text: "\"People generally ask me to stop it. Nobody has ever asked to learn it.\" A breath. \"Tell him — no. Tell him nothing at all. I shall attend to it myself.\"" },
        NOTE("fiona", "People usually ask her to drop the manner; nobody had asked to learn it before Sammy."),
        LEARN("fiona_x_asked_to_stop"),
        FEEL("fiona", "sammy", 1, "Wants to learn her manner, not have her drop it"),
        AFF("fiona", 1, "Spoke plainly for him"),
        { text: "She moves off to the next stall. When you get back to the astronomy table, Sammy is holding the edge of it with both hands." },
        { say: "sammy", text: "\"What did she say? Was it bad? Did she say my name? Don't tell me.\" A pause. \"Tell me.\"" },
        { say: "rowan", text: "\"She said it was a creditable pause.\"" },
        { say: "sammy", text: "\"Creditable.\"" },
        { text: "He takes out the notebook, writes one word on a fresh page, and underlines it twice. He does not number it." },
        FEEL("sammy", "fiona", 1, "Called his pause creditable"),
        NOTE("sammy", "Wrote Fiona's word 'creditable' in his notebook and underlined it twice."),
        AFF("sammy", 1, "Brought back 'creditable'"),
        { flag: "sf_shadow_told" }
      ] }
    ] },
    NOTE("sammy", "Admires Fiona and wants to learn her manner from her; when she looks at him he cannot get a word out."),
    LEARN("sammy_x_admires_fiona"),
    { set: { sf_stage: 1 } },
    { time: 20 }
  ]
});

scene("sf_lesson", {
  background: "commons_beach",
  steps: [
    { when: (s)=>(s.vars["sf_stage"]||0) >= 2, end: true },
    { text: "The row is blue with evening. On the porch of bungalow 4 a candle burns on the rail, and a workbench covered in projector parts hums to itself behind it." },
    LEARN("fiona_3"),
    LEARN("maisie_1"),
    { show: ["fiona", "sammy"] },
    { text: "Sammy is standing in the middle of the porch boards in the long black coat, holding his notebook like a hymn book. Fiona sits very straight beside the candle, watching him the way one watches weather." },
    { say: "fiona", text: "\"Rowan Vance.\" Low, slow, across the sand. \"A moment of your evening, if you would. We require a member of the public.\"" },
    { choice: [
      { text: "\"What for?\"", steps: [
        { say: "rowan", text: "\"What for?\"" },
        { say: "fiona", text: "\"To be unsettled. You look like the least unsettled person on the row, which makes you the control.\"" }
      ] },
      { text: "Go up the steps without asking.", steps: [
        { text: "You go up the steps. She inclines her head by the amount she reserves for people who come when called and do not make a fuss." },
        { say: "fiona", text: "\"Good. You will do. You look very hard to unsettle, which makes you the control.\"" }
      ] }
    ] },
    { say: "sammy", text: "\"Hello, Rowan.\" Ordinary voice, quite pink. \"Sorry. You don't have to.\"" },
    { say: "fiona", text: "\"He does now. He has sat down.\"" },
    { text: "You have, on the end of the step. Fiona folds her hands." },
    { when: (s)=>!!(STORY.romance && STORY.romance.route(s) === "fiona"), text: "She gives you no special look at all. After the mixer, from Fiona, in front of Sammy, that is very nearly a public announcement." },
    { when: (s)=>!s.flags["sf_shadow_told"], say: "fiona", text: "\"Mr. Counts has been following me about since the Club Fair. At first I took him for a moth. Then he began to take notes. Moths do not take notes.\"" },
    { when: (s)=>!!s.flags["sf_shadow_told"], say: "fiona", text: "\"You told me at the Club Fair what Mr. Counts wanted, Rowan Vance. I said I would attend to it myself. This is me, attending.\"" },
    { when: (s)=>!!s.flags["sf_shadow_told"], say: "fiona", text: "\"He has since begun to take notes. Moths do not take notes.\"" },
    { when: (s)=>!!s.flags["sf_shadow_went"], say: "fiona", text: "\"He opened, at the Fair, with the weather.\" Without looking at him. \"We are working outward from there.\"" },
    LEARN("sammy_x_imitates_fiona"),
    { say: "sammy", text: "\"I wasn't going to show anyone the notes.\"" },
    { say: "fiona", text: "\"You showed Maisie.\"" },
    { say: "maisie", text: "\"They were LOVELY notes!\" From inside, over the hum." },
    TELL("maisie", "sammy_x_imitates_fiona"),
    NOTE("maisie", "Has read Sammy's notes on Fiona and thought they were lovely."),
    { say: "fiona", text: "\"If I am to be imitated, I will be imitated properly. A bad copy reflects on the original.\"" },
    { say: "sammy", text: "\"You're not strictly the original.\" Then, horrified, very fast: \"I mean — there's the card. Fiona, the Princess of Blackport. And the Ascended one, the Empty Vessel. She's in my binder. Not to play. Just to look at.\"" },
    { say: "fiona", text: "\"Everybody has her in a binder. People generally prefer the Vessel.\"" },
    LEARN("fiona_x_blackport_cards"),
    NOTE("sammy", "Keeps Fiona, the Princess of Blackport and the Empty Vessel in his binder, just to look at."),
    WITNESS(["rowan", "fiona"], "sammy_x_fiona_binder"),
    { think: "She told me on the ferry. Her school called her Princess, so she chose to be the possessed one, and the lace dates from that week.", when: (s)=>!!s.flags["fiona_blackport"] },
    { say: "sammy", text: "\"I don't. The Vessel's got somebody else's voice coming out of her.\" To the boards. \"Yours is all yours.\"" },
    TELL("fiona", "sammy_x_admires_fiona"),
    NOTE("sammy", "Prefers the real Fiona to the Empty Vessel: the card has somebody else's voice, and Fiona's is her own."),
    { when: (s)=>!s.flags["tod_fiona_secret"], text: "Fiona does not answer that at once. The candle on the rail stands very straight." },
    { when: (s)=>!!s.flags["tod_fiona_secret"], text: "Fiona does not answer that at once. At her own fire she said that nobody ever asks after the princess. The candle on the rail stands very straight." },
    FEEL("fiona", "sammy", 1, "Prefers her own voice to the card"),
    { say: "fiona", text: "\"…Lesson the first.\" A little lower than before. \"The pause. Deliver a line, Mr. Counts. To the public.\"" },
    { text: "Sammy turns to you. He lowers his chin. He lowers his voice." },
    { say: "sammy", text: "\"Rowan… Vance. The night… is… long… and… it… remembers.\"" },
    { choice: [
      { text: "\"That's very frightening, Sammy.\"", hint: "Kind", steps: [
        { say: "rowan", text: "\"That's very frightening, Sammy.\"" },
        { say: "sammy", text: "\"Is it?\" Delighted, at ordinary speed, and then, remembering: \"I mean. It is.\"" },
        { say: "fiona", text: "\"The public is being kind. The public is permitted that. The teacher is not.\"" }
      ] },
      { text: "\"I lost track somewhere around 'and'.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"I lost track somewhere around 'and'.\"" },
        { say: "sammy", text: "\"Around —\" He checks the notebook. \"Oh. There's quite a lot of pause round 'and'.\"" },
        { say: "fiona", text: "\"There is. Thank you. That is exactly what the public is for.\"" },
        AFF("fiona", 1, "Honest for his sake")
      ] },
      { text: "Close your eyes and let your head drop slowly onto your chest.", hint: "Tease", steps: [
        { text: "You close your eyes and let your head sink, an inch at a time, onto your chest. Somewhere over you Sammy makes a small, wounded noise." },
        { say: "fiona", text: "\"The public has died of it. A pity. It was a pleasant face.\"" },
        { say: "sammy", text: "\"Was it the pauses? It was the pauses.\"" }
      ] }
    ] },
    { say: "fiona", text: "\"You paused six times in one sentence. A pause is a door one leaves open. You have been opening and shutting it until the hinges squeak.\"" },
    { say: "fiona", text: "\"One pause. Put it where the listener expects a word, and put nothing there. Again.\"" },
    { say: "sammy", text: "\"Rowan Vance. The night is long —\"" },
    { text: "He stops. He leaves it. The sea goes on behind the bungalows, and the projector hums, and for one second the porch really is quite quiet." },
    { say: "sammy", text: "\"— and it remembers.\" Then, instantly: \"Was that it? That felt like it. Did it feel like it?\"" },
    LEARN("sammy_habit"),
    { say: "fiona", text: "\"It did, until you asked.\" Not unkindly. \"Lesson the second. The candle.\"" },
    { text: "She blows out the candle on the rail, holds out a box of matches, and waits." },
    { text: "Sammy strikes one. It goes out. There is no wind on the porch at all. He strikes another, cups it far too late, and it goes out too." },
    { say: "fiona", text: "\"Rowan Vance has warm hands. I can recommend them.\"", when: (s)=>!!s.flags["fiona_ferry_candle"] },
    Object.assign(TELL("sammy", "rowan_x_fiona_candle"), { when: (s)=>!!s.flags["fiona_ferry_candle"] }),
    { choice: [
      { text: "Cup your hands round his next match.", steps: [
        { text: "You lean in and make a wall of your hands. Sammy looks at them as though you had offered him a coat of his own, and strikes the fourth match. It holds. The wick takes." },
        { say: "sammy", text: "\"Oh.\" Very soft. \"Thanks.\"" },
        { say: "fiona", text: "\"You see. Even the dark is done better with somebody holding the other side.\"" },
        AFF("sammy", 1, "Held the match"),
        { flag: "sf_lesson_matches" }
      ] },
      { text: "Leave him to it.", steps: [
        { text: "You keep your hands to yourself. Sammy strikes a fifth match, a sixth. On the seventh he stops trying to look mysterious and simply looks at the wick, and it catches." },
        { say: "fiona", text: "\"There. The moment you stopped performing for the match, it lit. Write that down.\"" },
        { text: "He does." }
      ] }
    ] },
    { when: (s)=>!KNOWS(s, "fiona_x_candle_philosophy"), say: "fiona", text: "\"One does not light a candle to be seen lighting it. One lights it because it is going to be dark.\"" },
    { when: (s)=>KNOWS(s, "fiona_x_candle_philosophy"), text: "She gives Sammy the line about the candle that she once gave you, word for word, and does not look at you while she does it." },
    { say: "sammy", text: "\"It isn't dark.\"" },
    { say: "fiona", text: "\"It will be. That is the entire trick.\"" },
    NOTE("fiona", "Says one lights a candle not to be seen lighting it, but because it is going to be dark."),
    WITNESS(["rowan", "sammy"], "fiona_x_candle_philosophy"),
    { say: "fiona", text: "\"Lesson the third. The coat.\" A beat. \"Take it off.\"" },
    { text: "Sammy goes completely still, in a way Fiona herself might have been proud of." },
    { say: "sammy", text: "\"I can't.\" The ordinary voice, very small. \"Not outside.\"" },
    NOTE("sammy", "Cannot bring himself to take the coat off outdoors, even when Fiona tells him to."),
    WITNESS(["rowan", "fiona"], "sammy_1"),
    { say: "fiona", text: "\"Good. That was the test. Keep it.\" She tilts her head. \"But wear it as though you had forgotten it was on. At present it is wearing you.\"" },
    { say: "sammy", text: "\"How do I forget a coat in twenty-nine degrees?\"" },
    { say: "fiona", text: "\"Practice. And a good deal of water.\"" },
    { text: "There is a pause, which nobody has put there on purpose." },
    { say: "fiona", text: "\"Why me, Sammy?\"" },
    { when: (s)=>!s.flags["tod_sammy_asked_fiona"] && !SF_MIXER_SAMMY(s), text: "It is the first time she has called him that. He hears it; you watch him hear it." },
    { when: (s)=>!!s.flags["tod_sammy_asked_fiona"], text: "She called him that once before, at her own fire, after his question. It has not worn off. You watch him hear it." },
    { when: (s)=>!s.flags["tod_sammy_asked_fiona"] && SF_MIXER_SAMMY(s), text: "She called him that at the mixer, too, in passing, about his coat. This time she is not passing. You watch him hear it." },
    FEEL("sammy", "fiona", 1, "Called him Sammy for the first time"),
    { say: "sammy", text: "\"Because when you walk into a room it goes quiet.\" Not the low voice. \"When I walk into a room it just — carries on. Like nobody's come in.\"" },
    NOTE("sammy", "Says that when he walks into a room it just carries on, as if nobody had come in."),
    WITNESS(["rowan", "fiona"], "sammy_8"),
    { think: "The middle one of five, half behind somebody else's shoulder in every photograph.", when: (s)=>!!s.flags["chat_sammy_ferry_1"] },
    { text: "Fiona looks at the candle for a while." },
    { say: "fiona", text: "\"It goes quiet. And then it stays quiet, and nobody comes over. You may not want the whole of it.\"" },
    NOTE("fiona", "Says that when she walks into a room it goes quiet and stays quiet, and nobody comes over."),
    WITNESS(["rowan", "sammy"], "fiona_x_room_stays_quiet"),
    { say: "fiona", text: "\"So. Lesson the last.\" Briskly, before anybody can be sorry for anybody. \"When somebody does come over — look glad.\"" },
    { say: "sammy", text: "\"That ruins it.\"" },
    { say: "fiona", text: "\"Entirely. Do it anyway. On the public.\"" },
    { text: "Sammy turns to you. He gives you the brood first, chin down, one eye under the bangs. Then he lets it go, and looks glad." },
    { text: "It is a very good glad. It is sweet and lopsided and completely unrehearsed, and it has clearly been waiting in there for years." },
    { text: "Fiona laughs." },
    { when: (s)=>!s.flags["date_fiona_laugh"] && !s.flags["date_kiss_fiona"], text: "It comes out a full octave up, light and quick: the laugh from her fire at midnight. She claps a hand over it, clears her throat, and sits very straight." },
    { when: (s)=>!!s.flags["date_fiona_laugh"] || !!s.flags["date_kiss_fiona"], text: "It comes out a full octave up, light and quick. She claps a hand over it, out of habit; then she looks at you, and takes the hand away again, slowly, and lets it finish." },
    NOTE("fiona", "When she really laughs, her voice jumps a full octave, and she clears her throat as if it had not happened."),
    WITNESS(["rowan", "sammy"], "fiona_6"),
    { choice: [
      { text: "Say nothing about it.", steps: [
        { text: "You look at the candle. So, after a moment, does Sammy, though his ears have gone pink with triumph." },
        { say: "fiona", text: "\"…Thank you, Rowan Vance.\" Back in the low voice, mostly." },
        AFF("fiona", 2, "Let the laugh go by"),
        { flag: "sf_lesson_kind" }
      ] },
      { text: "\"Sammy. You made her laugh.\"", steps: [
        { say: "rowan", text: "\"Sammy. You made her laugh.\"" },
        { say: "sammy", text: "\"I didn't mean to!\" Horrified, and then, very slowly, not horrified at all. \"Did I?\"" },
        { say: "fiona", text: "\"He did. It was the glad. It is an unfair weapon, and I am confiscating it for the duration of the lessons.\"" },
        AFF("sammy", 1, "Gave me the credit")
      ] },
      { text: "\"Was that a laugh, Fiona?\"", hint: "Tease", steps: [
        { say: "rowan", text: "\"Was that a laugh, Fiona?\"" },
        { say: "fiona", text: "\"It was a cough. There is sand in everything.\"" },
        { say: "maisie", text: "\"It was a laugh!\" From inside. \"She does it about once a week!\"" },
        NOTE("maisie", "Says Fiona laughs properly about once a week."),
        { say: "fiona", text: "\"Maisie, I will haunt your soldering iron.\"" }
      ] }
    ] },
    { say: "fiona", text: "\"That will do for this evening. Same time tomorrow, Mr. Counts. Bring your own matches.\"" },
    { say: "sammy", text: "\"Tomorrow.\" Low and slow, and he does not check whether it landed. Then, in the other voice, at the bottom of the steps: \"Thanks, Fiona. Night, Rowan.\"" },
    { text: "He walks off up the row with the coat swinging behind him. He has, for very nearly ten yards, forgotten it is on." },
    { flag: "sf_lesson_glad" },
    NOTE("fiona", "Gives Sammy lessons in being ominous on her porch, and pretends to find it a great nuisance."),
    LEARN("fiona_x_teaches_sammy"),
    NOTE("sammy", "Takes lessons from Fiona: the pause, the candle, the coat, and, last of all, looking glad."),
    { set: { sf_stage: 2 } },
    { time: 30 }
  ]
});

scene("sf_defend", {
  background: "quad",   // Ladder Board auf dem Quad
  steps: [
    { when: (s)=>(s.vars["sf_stage"]||0) >= 3, end: true },
    { text: "The ladder board on the Quad finished its morning clatter five minutes ago, and half the first year is standing in front of it looking for its own name." },
    { show: ["fiona", "sammy"] },
    { text: "Fiona is at the edge of the crowd under her parasol. Sammy is beside her: not ten paces behind, not one pace behind, beside. As you come up she murmurs \"Beside,\" and he corrects half an inch." },
    { say: "sammy", text: "\"Rowan Vance.\" Low, slow, no checking. Then: \"Morning! You're on there. I looked. I look for everyone I know, it's quicker than looking for me.\"" },
    NOTE("sammy", "Looks for everyone he knows on the ladder board before he looks for himself."),
    LEARN("sammy_x_looks_for_others"),
    { say: "fiona", text: "\"He looks for himself last. We are working on it.\"" },
    { when: (s)=>!s.flags["met_gideon"], show: "gideon" },
    { text: "A boy in white gloves has drifted up beside you. Pale, blue-black hair combed flat to the brows, a starched white-and-gold collar, a thin smile. He stands where he can see everybody's hands.", when: (s)=>!s.flags["met_gideon"] },
    { when: (s)=>!!s.flags["met_gideon"], show: "gideon" },
    { text: "Gideon Pryce has drifted up beside you, white gloves folded, collar starched, standing where he can see everybody's hands.", when: (s)=>!!s.flags["met_gideon"] },
    LEARN("gideon_1"),
    { text: "He does not look at Fiona. He looks at Sammy, pleasantly, the way one looks at a stain." },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Counts, isn't it?\" Soft and courteous. \"I'd heard the cove kept a witch. I hadn't heard she'd taken an apprentice.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Does she let you carry the broom? Or is that a privilege one earns?\"" },
    NOTE("gideon", "Called Fiona 'the cove's witch' and Sammy her apprentice, without once looking at her."),
    WITNESS(["rowan", "fiona", "sammy", "marit"], "gideon_x_mocks_fiona"),
    FEEL("sammy", "gideon", -2, "Mocked Fiona as the cove witch"),
    FEEL("fiona", "gideon", -1, "Called her a witch and Sammy her apprentice"),
    { text: "Fiona does not move at all. Sammy goes white to the lips. His mouth opens, and nothing comes out of it." },
    { choice: [
      { text: "\"Nobody asked you, Pryce.\"", when: (s)=>!!s.flags["met_gideon"], hint: "Step in", steps: [
        { say: "rowan", text: "\"Nobody asked you, Pryce.\"" },
        { say: "gideon", text: "\"Mr. Vance. Nobody ever does ask me, and yet I always seem to know.\"" },
        { flag: "sf_defend_rowan" }
      ] },
      { text: "\"Nobody asked you.\"", when: (s)=>!s.flags["met_gideon"], hint: "Step in", steps: [
        { say: "rowan", text: "\"Nobody asked you.\"" },
        { say: "gideon", alias: "Boy in white gloves", text: "\"Pryce. Gideon Pryce. Nobody ever does ask, and yet I always seem to know.\"" },
        MET("gideon", "Gideon Pryce"),
        { flag: "sf_defend_rowan" }
      ] },
      { text: "Say nothing. Look at Sammy, and give him the room.", steps: [
        { text: "You say nothing. You look at Sammy, and you take one small step back, so that there is nobody between him and the gloves." },
        { flag: "sf_defend_room" }
      ] },
      { text: "\"Leave it, Sammy. He wants a reaction.\"", steps: [
        { say: "rowan", text: "\"Leave it, Sammy. He wants a reaction.\"" },
        { text: "Sammy shuts his mouth. Whatever was in it goes back down." },
        { flag: "sf_defend_hushed" }
      ] }
    ] },
    { when: (s)=>!!s.flags["sf_defend_hushed"], jump: "fiona" },
    { text: "Sammy steps forward. It is not the brood, or the walk, or the stop. It is just a slight boy in a coat, stepping forward." },
    { say: "sammy", text: "\"Don't.\" The ordinary voice: soft, flat-voweled, shaking. \"Don't talk about her like that.\"" },
    { say: "sammy", text: "\"She brought shortbread across the sea for people she'd never met. She sat on her porch every evening for a week and taught me to light a candle. She didn't have to.\"", when: (s)=>!!s.flags["sf_defend_room"] },
    Object.assign(WITNESS(["rowan", "gideon", "marit"], "fiona_x_shortbread"), { when: (s)=>!!s.flags["sf_defend_room"] }),
    { say: "sammy", text: "\"She's not a costume. She's the best person on the row. Nobody's ever —\" He stops. \"So don't.\"", when: (s)=>!!s.flags["sf_defend_room"] },
    { say: "sammy", text: "\"She's not a costume. She's the best person on the row. So don't.\"", when: (s)=>!!s.flags["sf_defend_rowan"] },
    { text: "And then, to his own visible horror, the low voice gets out after it:" },
    { say: "sammy", text: "\"…Or else.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Or else what?\"" },
    { say: "sammy", text: "\"I haven't got that far.\"" },
    { flag: "sf_sammy_spoke" },
    WITNESS(["rowan", "fiona", "gideon", "marit"], "sammy_x_admires_fiona"),
    { label: "fiona" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"No. Well.\" He looks down the coat to the hem. \"And the coat, in this heat? One assumes it's a penance.\"" },
    { text: "Fiona closes her parasol. It takes some time. Several people at the board stop looking for their names." },
    { say: "fiona", text: "\"The coat is worn on purpose, in twenty-nine degrees, by somebody who has decided what he is going to be. It is the bravest garment on this Quad.\"" },
    FEEL("sammy", "fiona", 1, "Defended his coat before the whole Quad"),
    { say: "fiona", text: "\"And we are all going to the same place in the end, Mr. Pryce.\" She closes her parasol, one rib at a time. \"Some of us are simply dressed for it.\"" },
    WITNESS(["rowan", "sammy", "gideon", "marit"], "fiona_habit"),
    { text: "The gloved boy's smile does not move." },
    { say: "gideon", alias: "Boy in white gloves", text: "\"How resourceful.\"" },
    LEARN("gideon_habit"),
    { text: "He says it to Sammy, inclines his head to nobody in particular, and goes back up the Quad toward the Tower." },
    { when: (s)=>!!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!!s.flags["met_marit"], text: "Behind the crowd Marit has climbed onto a bench, flame clips glinting, to get a better view." },
    { when: (s)=>!s.flags["met_marit"], show: "marit" },
    { when: (s)=>!s.flags["met_marit"], text: "Behind the crowd a girl with flame-orange hair in two tall tufts has climbed onto a bench, little enamel flames glinting in her hair, to get a better view." },
    LEARN("marit_4"),
    { say: "marit", alias: "Girl with orange bows", text: "\"And the **VILLAIN** withdraws, stage left, to *no applause whatsoever!*\"" },
    { when: (s)=>!!s.flags["sf_sammy_spoke"], say: "marit", alias: "Girl with orange bows", text: "\"And *you!* The coat! 'Or else'! I have been looking for a **DARK STRANGER** since the ferry, and he was in the *bungalows!*\"" },
    { when: (s)=>!!s.flags["sf_sammy_spoke"], text: "Sammy, who has never been looked for in his life, turns round to see who she means." },
    { when: (s)=>!!s.flags["sf_sammy_spoke"], ...NOTE("marit", "Wants Sammy, coat and all, as the Dark Stranger in one of her productions.") },
    Object.assign(WITNESS(["rowan", "sammy", "fiona"], "marit_2"), { when: (s)=>!!s.flags["sf_sammy_spoke"] }),
    Object.assign(FEEL("sammy", "marit", 1, "Wanted him as her Dark Stranger"), { when: (s)=>!!s.flags["sf_sammy_spoke"] }),
    { when: (s)=>!s.flags["sf_sammy_spoke"], say: "marit", alias: "Girl with orange bows", text: "\"And the **RAVEN** finishes him with a *single line!* Nobody move, I'm writing it down!\"" },
    { text: "Sammy lets out a breath that seems to have been in there since the board went live. His hands are shaking. He puts them in the coat." },
    { when: (s)=>!!s.flags["sf_defend_hushed"], jump: "hushed" },
    { say: "sammy", text: "\"I used the wrong voice.\" Barely audible. \"Sorry. The low one wasn't — it wouldn't come.\"" },
    { say: "fiona", text: "\"You used the right one.\"" },
    { text: "She opens the parasol again, slowly, and holds it so that its shade falls over both of them." },
    { when: (s)=>!s.flags["sf_defend_rowan"], say: "fiona", text: "\"People defend me from myself, Sammy. Regularly. Nobody has ever defended me from somebody else.\" A pause. \"I find I have no lesson for it.\"" },
    { when: (s)=>!!s.flags["sf_defend_rowan"], say: "fiona", text: "\"People defend me from myself. Regularly. Nobody had ever defended me from somebody else, and today it was two in a row.\" A pause. \"I find I have no lesson for it.\"" },
    { when: (s)=>!!(STORY.romance && STORY.romance.route(s) === "fiona"), text: "The shade is meant for two. She looks at you over Sammy's head, and tilts the handle, and it is meant for three." },
    { when: (s)=>!s.flags["sf_defend_rowan"], ...NOTE("fiona", "Says people defend her from herself, but nobody had ever defended her from somebody else until Sammy.") },
    { when: (s)=>!!s.flags["sf_defend_rowan"], ...NOTE("fiona", "Says people defend her from herself, but nobody had ever defended her from somebody else until that day at the ladder board, when Rowan and Sammy both did.") },
    WITNESS(["rowan", "sammy"], "fiona_x_never_defended"),
    FEEL("fiona", "sammy", 2, "Defended her to Gideon in his own voice"),
    { when: (s)=>!!s.flags["sf_defend_room"], say: "sammy", text: "\"Rowan let me.\" To the parasol. \"He moved back. I saw. If he hadn't, I'd have let him do it.\"" },
    { when: (s)=>!!s.flags["sf_defend_room"], ...AFF("sammy", 2, "Gave me the room") },
    { when: (s)=>!!s.flags["sf_defend_rowan"], say: "sammy", text: "\"Rowan went first.\" To the parasol. \"I'd never have started. You can't go second if nobody goes first.\"" },
    { when: (s)=>!!s.flags["sf_defend_rowan"], ...AFF("sammy", 1, "Went first for me") },
    { when: (s)=>!!s.flags["sf_defend_rowan"], ...AFF("fiona", 1, "Spoke up") },
    NOTE("sammy", "Stood up to Gideon Pryce for Fiona's sake at the ladder board, in his ordinary voice."),
    { jump: "end" },
    { label: "hushed" },
    { say: "sammy", text: "\"I didn't say anything.\" To his shoes. \"I had something. I had number thirty-one ready. And I just — stood there.\"" },
    NOTE("sammy", "Had line thirty-one from his notebook ready for Gideon, and did not say it."),
    LEARN("sammy_4"),
    { think: "Because I told him to." },
    { choice: [
      { text: "\"That's on me, Sammy. I told you to leave it.\"", steps: [
        { say: "rowan", text: "\"That's on me, Sammy. I told you to leave it.\"" },
        { say: "sammy", text: "\"You were probably right.\" He does not sound as though he thinks so. \"He did want a reaction.\"" },
        AFF("sammy", 1, "Owned it")
      ] },
      { text: "\"He wasn't worth number thirty-one.\"", steps: [
        { say: "rowan", text: "\"He wasn't worth number thirty-one.\"" },
        { say: "sammy", text: "\"No.\" A small, unhappy pause. \"She was, though.\"" }
      ] }
    ] },
    { say: "fiona", text: "\"You stood next to me, Sammy. When that sort of thing starts, most people take a step back. You will find that is the part that counts.\"" },
    FEEL("fiona", "sammy", 1, "Stood beside her when Gideon started"),
    { say: "sammy", text: "\"Counts.\" Faintly hopeful. \"Like my —\"" },
    { say: "fiona", text: "\"Do not.\"" },
    { text: "She opens the parasol again, slowly, and holds it so that its shade falls over both of them." },
    { label: "end" },
    NOTE("fiona", "Told Gideon Pryce that Sammy's coat is the bravest garment on the Quad: 'Some of us are simply dressed for it.'"),
    REL("sammy", "fiona"),
    { set: { sf_stage: 3 } },
    { time: 15 }
  ]
});

const FROUTE = (s)=>!!(STORY.romance && STORY.romance.route(s) === "fiona");   // Fiona ist Rowans Freundin
scene("sf_friends", {
  background: "commons_beach",
  steps: [
    { when: (s)=>(s.vars["sf_stage"]||0) >= 4, end: true },
    { text: "It is late, and the row has gone quiet. On the steps of bungalow 4 a single candle burns in a jar." },
    { show: ["fiona", "sammy"] },
    { text: "Fiona is knitting by it, something long and black. Sammy sits one step below her with the skein held up in both hands, coat and all, turning his wrists whenever she tugs." },
    NOTE("fiona", "Knits by candlelight on her porch steps, in black wool."),
    LEARN("fiona_7"),
    { text: "They are not talking about you. They are not, as far as you can tell, talking about anything in particular." },
    { say: "fiona", text: "\"The Freshman Cup is on Friday.\"" },
    { say: "sammy", text: "\"A day of reckoning.\"" },
    { say: "fiona", text: "\"For some.\"" },
    { say: "sammy", text: "\"For most.\"" },
    { say: "fiona", text: "\"For Maisie's projector, certainly.\"" },
    { say: "maisie", text: "\"I HEARD that.\" From inside, cheerful." },
    { say: "sammy", text: "\"Rowan Vance.\" Low and slow, the moment he sees you, and he does not check whether it landed. Then, in the other voice, glad, all over his face: \"Hello! Sit down, there's step.\"" },
    { when: (s)=>!FROUTE(s), say: "fiona", text: "\"Sit, if you are staying. We are discussing the end of all things.\"" },
    { when: FROUTE, text: "Fiona says nothing. She lifts the wool basket off the step beside her and puts it down on her other side. The place where it stood is exactly as wide as you are." },
    { when: FROUTE, say: "fiona", text: "\"We are discussing the end of all things. You are in time for it.\"" },
    { say: "sammy", text: "\"And the Cup.\"" },
    { say: "fiona", text: "\"Which is the same thing, with a bracket.\"" },
    { text: "You sit. The wool goes on unwinding off Sammy's hands, black, in the warm dark." },
    { choice: [
      { text: "\"What are you knitting?\"", steps: [
        { say: "rowan", text: "\"What are you knitting?\"" },
        { say: "fiona", text: "\"A scarf.\"" },
        { say: "sammy", text: "\"For me.\" He cannot keep it out of his voice. \"For the winter.\"" }
      ] },
      { text: "\"It's twenty-eight degrees, Fiona.\"", hint: "Dry", steps: [
        { say: "rowan", text: "\"It's twenty-eight degrees, Fiona.\"" },
        { say: "fiona", text: "\"Twenty-seven. It has cooled. Sammy told me.\"" },
        { say: "sammy", text: "\"I check now. It's for me. The scarf. For the winter.\"" },
        NOTE("sammy", "Checks the temperature every day now, and tells Fiona."),
        LEARN("sammy_x_checks_temperature")
      ] }
    ] },
    { say: "rowan", text: "\"There isn't a winter here.\"" },
    LEARN("fiona_x_scarf_for_sammy"),
    { say: "fiona", text: "\"Then it will last for ever. That is the best sort of present. It outlives the occasion.\"" },
    { say: "sammy", text: "\"Like a headstone.\"" },
    { say: "fiona", text: "\"Like a headstone, but you can wear it.\"" },
    { say: "rowan", text: "\"How are the lessons going?\"" },
    { say: "sammy", text: "\"We've finished the syllabus.\"" },
    { say: "fiona", text: "\"He has the pause —\"" },
    { say: "sammy", text: "\"— the candle —\"" },
    { say: "fiona", text: "\"— and how to stand in a doorway so that people wonder.\"" },
    { say: "sammy", text: "\"They don't wonder.\"" },
    { say: "fiona", text: "\"They wonder whether you are coming in.\"" },
    { say: "sammy", text: "\"That's still wondering.\"" },
    { say: "fiona", text: "\"It is the beginning of it.\"" },
    LEARN("sammy_x_close_fiona"),
    { when: (s)=>!!s.flags["sf_sammy_spoke"], say: "sammy", text: "\"And the voice. The other one. She says that was the last lesson, and I taught it myself, at the ladder board.\" He goes pink. \"I didn't know I was teaching.\"" },
    { when: (s)=>!!s.flags["sf_defend_hushed"], say: "sammy", text: "\"Not the voice, yet. Next time somebody starts, I'm using thirty-one.\" A glance up at you, no grudge in it. \"Nobody's to stop me.\"" },
    { say: "fiona", text: "\"Sammy. The shortbread. It is on the shelf above Maisie's iron. Take the tin, not the iron.\"" },
    { text: "He hands you the skein, very carefully, as though it were alive, and goes in. You hold the wool. Fiona knits on." },
    { say: "fiona", text: "\"He says good morning to me.\" Low, slow, to the needles. \"Every day, at breakfast, in the other voice. He means nothing whatever by it.\"" },
    { say: "fiona", text: "\"I asked the sea for that, on the way over. Somebody who would say good morning and mean nothing by it.\" A pause. \"It came from the wrong bungalow. I find I do not mind.\"" },
    { when: FROUTE, say: "fiona", text: "\"You say it too. You mean a very great deal by it, and by the time I have recovered, the corn cakes are cold.\" Two stitches. \"I should not like to be without either.\"" },
    LEARN("fiona_x_sammy_good_morning"),
    LEARN("fiona_9"),
    { choice: [
      { text: "\"Have you told him that?\"", steps: [
        { say: "rowan", text: "\"Have you told him that?\"" },
        { say: "fiona", text: "\"Certainly not. He would write it down and number it.\" The needles click. \"I am knitting it instead. It is taking longer.\"" },
        NOTE("fiona", "Will not tell Sammy what his good mornings mean to her; she is knitting it into the scarf instead.")
      ] },
      { text: "Say nothing, and hold the wool.", steps: [
        { text: "You say nothing. You hold the wool, and turn your wrists when she tugs, the way Sammy did." },
        { say: "fiona", text: "\"You have done this before.\"" },
        { say: "rowan", text: "\"Sheets. My aunt's laundromat.\"", when: (s)=>!!s.flags["fiona_knows_laundromat"] },
        { say: "fiona", text: "\"Of course. Clean linen. It shows.\"", when: (s)=>!!s.flags["fiona_knows_laundromat"] },
        { say: "rowan", text: "\"Not with wool.\"", when: (s)=>!s.flags["fiona_knows_laundromat"] },
        { say: "fiona", text: "\"Then you have a gift. Do not tell Sammy. He is very proud of his wrists.\"", when: (s)=>!s.flags["fiona_knows_laundromat"] },
        AFF("fiona", 1, "Held the wool, quietly")
      ] }
    ] },
    { text: "Sammy comes back out with the tin held in both hands, and sits down on his step, and takes the skein back from you without being asked." },
    { say: "sammy", text: "\"At home I counted once. How many people looked up when I came into a room.\" The ordinary voice, to the wool. \"It was none, mostly.\"" },
    NOTE("sammy", "At home he once counted how many people looked up when he came into a room; mostly it was none."),
    WITNESS(["rowan", "fiona"], "sammy_x_counted_at_home"),
    { say: "sammy", text: "\"Here it's two. Her, and Tobias, even if he pretends he's looking at the door.\" A pause. \"Three, if you'd like to be counted.\"" },
    NOTE("tobias", "Looks up when Sammy comes into a room, though he pretends to be looking at the door."),
    WITNESS(["rowan", "fiona"], "tobias_x_watches_for_sammy"),
    { choice: [
      { text: "\"Count me.\"", steps: [
        { say: "rowan", text: "\"Count me.\"" },
        { text: "He does not write it down. He does not need to. He just looks glad, the real one, and lets it stay." },
        AFF("sammy", 2, "Asked to be counted")
      ] },
      { text: "\"Count Dmitri as well. He's awake for every one of them.\"", when: (s)=>!!s.flags["met_dmitri"], steps: [
        { say: "rowan", text: "\"Count Dmitri as well. He's awake for every one of them.\"" },
        { say: "sammy", text: "\"…He is, isn't he.\" Slowly. \"He leaves the porch light on. All night.\" Then, quite fast: \"Four, then. With you. I'm counting you anyway.\"" },
        NOTE("dmitri", "Leaves the porch light of bungalow 6 on all night, which Sammy has noticed."),
        WITNESS(["rowan", "fiona"], "dmitri_x_porch_light"),
        FEEL("sammy", "dmitri", 1, "Noticed Dmitri keeps the porch light on all night"),
        AFF("sammy", 2, "Found me another one")
      ] }
    ] },
    { say: "fiona", text: "\"Shortbread, Rowan Vance. Before the end of all things.\"" },
    { say: "sammy", text: "\"Or the Cup.\"" },
    { say: "fiona", text: "\"Whichever comes first.\"" },
    NOTE("sammy", "Is close friends with Fiona now; she is knitting him a black scarf for a winter the island will never have."),
    NOTE("fiona", "Sammy says good morning to her every day and means nothing by it, which is exactly what she wanted."),
    { set: { sf_stage: 4 } },
    { time: 25 }
  ]
});

})(defineWorld,defineScene);</script>
