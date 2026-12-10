// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// MIXER-TAG (Tag 5): DATES UND TANZ (Spielgestalter, 6.12.2026). Zwei Teile:
//   1. DAS DATE mit der Partnerin, die Rowan eingeladen hat (STORY.romance.route, 42b-romance-route.js). Die Partnerin führt,
//      Rowan hat nur wenige Wahlen; die Szenen laufen als Ereignisse dort, wo Rowan gerade ist, und bringen ihn zum Feuer.
//        · Inya  (date_inya, ab 10:00, sobald die Freizeit beginnt): ihre Liste „alles, was man an einem Freitag tun kann,
//          gerankt“: Tanzautomat in Coin-Op Cove (anonymer Highscore, bleibt ein Rätsel), Möhren am Hafen, Deck-Tuning auf ihren Stufen.
//        · Marit (date_marit, 14:30–17:30): Probe im Little Theater für den gemeinsamen Auftritt; date_marit_dune (19:10–19:40):
//          der Auftritt die Düne hinunter (bf_crowd liest date_marit_entrance).
//        · Pippa (date_pippa, 16:15–17:30): Golden Hour (um sechs, wie in Truth or Dare) an den Tide Pools, Kamera (analoger Film:
//          kein Display, kein Selfie; Pippa fotografiert sich nie selbst); endet an der Bonfire Pit vor 18:45 (Holz tragen).
//        · Fiona (date_fiona, 18:50–19:45): erscheint erst in der Dämmerung, will dafür bis in die Nacht bleiben.
//      Am Feuer: der Tanz mit der Partnerin (date_dance_<id>, aus bf_dance) und danach das „Danach“ (date_after_<id>, aus
//      bf_embers in 52-bonfire.js). Fionas Danach geht über Mitternacht (Klippenpfad, Leuchtturm) und endet mit sleep.
//   2. DER MIXER SELBST (bf_dance, Beat nach bf_song, etwa 20:10): Rafas Bankett auf drei ausgehängten Bungalowtüren (Rafa und
//      Baylee tragen), Musik nur von Erstklässlern: Ed mit einer Gitarre aus dem Musikraum (drei Akkorde, alle fröhlich),
//      Jessica lässt Ashton ihre Geige aus dem dritten Koffer holen, Tobias erkennt jedes Stück (sein „guilty pleasure“,
//      tobias_10), Mama Odalys singt einen Bolero. Noor erklärt das Tanzen zur Pflicht, Cas verkündet das Urteil.
//      Viele kleine Auftritte: Mama und Baylee, Freddie holt Teobalt zum Tanz (er schreibt es erst auf die Rota), Ashton
//      und Jessica walzern zu Eds drei Akkorden, Rafa und Hedda, Inya gegen Sunny im Flachwasser (ohne Inya-Route) u. a.
//      Keine Oberstufe: Willas, Keoni & Co. kommen später (Battle Team usw.).
//      Mit Route: der Tanz mit dem Date; Freya flirtet nur im Vorbeigehen und fasst nichts an. Ohne Route: Rowan tanzt mit
//      bis zu zwei Mädchen seiner Wahl, darunter Freya, die ihn nüchtern und ausdrücklich zu sich einlädt (bf_dance_freya);
//      angenommen geht er nach der Glut mit ihr die Reihe hinauf (bf_freya_door → freya_night in 41-freya-evenings.js).
//      Ohne Route darf Rowan den ganzen Mixer auslassen (wie bisher; bf_wall).
// Flags: date_<id>_met, date_marit_entrance, date_marit_quiet, date_pippa_photo, date_fiona_laugh, date_kiss_<id>,
//   date_after_done, bf_dance_done, bf_tf_dance, bf_danced_<id>, bf_freya_invite. Variablen: marit_line, bf_dances.
// Neue Fakten: data/knowledge/k52.json.
(function(world, scene){
const W = STORY.world;
const HM = (h, m) => h * 60 + (m || 0);
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s));
const NOT = (f) => (s) => !f(s);
const ME = (text) => ({ say: "rowan", text });
const RT = (s) => (STORY.romance && STORY.romance.route(s)) || null;
const DATE = (id) => (s) => RT(s) === id;
const ANYDATE = (s) => !!RT(s);
const DECL = (id) => (s) => !!(s.flags || {})["romance_declined_" + id];
// Hat Rowan Pippa schon einmal mit ihrer eigenen Kamera fotografiert (Ankunft/Freetime, Truth or Dare)? Dann ist es nicht mehr das erste Mal.
const PIPPA_SHOT = (s) => !!(s.flags || {}).pippa_photographed || !!(s.flags || {}).tod_pippa_photo;
const AL = { ed: "Boy in a battered hat", tobias: "Boy on the rock", noor: "Girl in a blue hijab", maisie: "Girl in welding goggles",
  freddie: "Dripping girl with goggles", teobalt: "Boy with a clipboard", rafa: "Boy in a chef's bandana", odalys: "Woman with a wooden spoon",
  cas: "Boy with a microphone", tomi: "Boy with a ledger", dmitri: "Boy under a blanket",
  jessica: "Girl in a silk dress", ashton: "Boy in cream linen", sunny: "Girl with a towel", trixie: "Girl with cupped hands", hedda: "Girl with a scrubbing brush",
  freya: "Ice-blonde girl", sammy: "Boy in a long black coat", mikoto: "Boy in round glasses", victoria: "Girl with a parasol" };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
const CROWD = ["nathan", "baylee", "inya", "livvie", "rana", "tomi", "hedda", "trixie", "freya", "fiona", "sammy", "tobias", "maisie", "ed", "viktor", "dmitri",
  "cas", "rafa", "marit", "sunny", "pippa", "victoria", "mikoto", "teobalt", "eloise", "noor", "freddie", "jessica", "ashton", "odalys"];
const ALL = ["rowan"].concat(CROWD);

// Rowans Faktentext für das Date (People-Fenster)
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_mixer_date = (s) => { const id = RT(s), n = id && STORY.romance.NAME[id];
  return n ? "He went to the Bonfire Mixer as " + n + "'s date: she asked him, and he said yes." : null; };

// ═══════════════════════════ Teil 1: die Dates ═══════════════════════════

// ── Inya: ab Beginn der Freizeit; ihre Liste ──
scene("date_inya", {
  steps: [
    { flag: "date_inya_met" },
    { show: "inya" },
    { text: "Inya finds you the moment the morning is your own. She has a notebook open in one hand and a pencil behind her ear, and she does not say hello." },
    { say: "inya", text: "\"Free time started four minutes ago. You've wasted four minutes. I've made a list.\"" },
    { say: "inya", text: "\"Everything on this island you can do on a Friday before a mixer, ranked. We're doing the top three. Then the fire. Then the plank.\"" },
    { say: "inya", text: "\"I said Friday. Friday is all of it, not just the fire. You'd have wasted the whole day.\"" },
    LEARN("rowan_x_mixer_date"),
    { choice: [
      { text: "\"What's number one?\"", steps: [
        ME("\"What's number one?\""),
        { say: "inya", text: "\"The dance machine at Coin-Op Cove. Somebody has the top score and won't put a name on it. Today it gets a name. Mine.\"" } ] },
      { text: "\"Do I get a say in the list?\"", steps: [
        ME("\"Do I get a say in the list?\""),
        { say: "inya", text: "\"You get a vote. I get a veto. That's a democracy.\" A pause. \"…You can pick the snack.\"" },
        AFF("inya", 1, "Teased me back") ] }
    ] },
    { goto: "arcade", travel: 15 },
    { text: "Coin-Op Cove smells of popcorn and hot plastic. The dance machine stands at the back under a strip of pink light, and at the top of its board, where a name should be, it says ???: 99,980." },
    { say: "inya", text: "\"Ninety-nine thousand nine hundred and eighty. Nobody knows who. The man at the counter says it's somebody quiet on Saturdays.\" Darkly: \"Everybody's quiet on Saturdays.\"" },
    { text: "She plays four rounds in a row, hood down, tongue between her teeth. Her best is ninety-seven thousand. She sulks at the screen for four seconds and laughs before the sulk is finished." },
    { say: "inya", text: "\"Your turn. Don't be good. Be honest.\"" },
    { choice: [
      { text: "Play properly, and lose by a mile.", steps: [
        { text: "You score forty-one thousand and fall off the pad once. Inya has to hold onto the rail." },
        { say: "inya", text: "\"That was terrible. That was honest. I'll allow it.\"" },
        AFF("inya", 1, "Lost honestly") ] },
      { text: "Challenge her: one round, head to head.", steps: [
        { text: "Two pads, side by side, the same song. She wins by three hundred points and spends the whole last chorus glaring at your feet to make sure you meant it." },
        { say: "inya", text: "\"You weren't letting me win.\" Narrow-eyed. \"No. You were just bad. Good.\"" },
        AFF("inya", 2, "Didn't go easy") ] },
      { text: "Challenge her, and let her win the last chorus.", steps: [
        { text: "Two pads, the same song. On the last chorus you miss three arrows on purpose. She stops dancing in the middle of the song." },
        { when: (s) => !KNOWS(s, "inya_dislike_1"), say: "inya", text: "\"You let me win.\" Flat as a table. \"Don't. Ever. I'll know. I always know.\"" },
        { when: (s) => KNOWS(s, "inya_dislike_1"), say: "inya", text: "\"You let me win.\" Flat as a table. \"You *know* I hate that. You knew, and you did it anyway. On a date.\"" },
        NOTE("inya", "Can tell at once when somebody lets her win, and hates it."),
        LEARN("inya_dislike_1"),
        AFF("inya", -1, "Let me win") ] }
    ] },
    { time: 60 },
    { goto: "harbor", travel: 15 },
    { when: (s) => !KNOWS(s, "inya_5"), text: "Number two on the list is a paper bag of carrots from the market stall, eaten on the harbor wall with your legs over the water." },
    { when: (s) => KNOWS(s, "inya_5"), text: "Number two on the list is a paper bag of carrots from the market stall, eaten on the harbor wall. She sits cross-legged on the stone, well back from the edge, and you do not ask why." },
    { say: "inya", text: "\"A rabbit's teeth never stop growing. Three millimeters a week. That's why hay. Carrots are a treat.\" In the tone other people keep for tax law. \"Don't tell them I said that.\"" },
    { when: F("inya_cocoa_owed"), text: "You buy two cocoas from the kiosk, because you owe her one. She ticks it off in the notebook in front of you, and makes sure you watch." },
    { when: F("inya_cocoa_owed"), unflag: "inya_cocoa_owed" },
    { when: AND(F("tod_inya_draw"), NF("inya_cocoa_owed")), text: "You buy two cocoas from the kiosk, one each way, because Fiona ruled it a draw. Inya pays for hers first, so that she wins the buying." },
    { choice: [
      { text: "\"What are your rabbits called?\"", when: (s) => !KNOWS(s, "inya_x_colonel"), steps: [
        ME("\"What are your rabbits called?\""),
        { say: "inya", text: "\"There are nine. Colonel's the big one. Biscuit and Mortimer are the lops. The dwarf is Admiral Fluff, and he outranks Colonel. Colonel knows.\"" },
        { say: "inya", text: "\"Nobody asks their names.\" A pause. \"People ask what they taste like. Then I hate them.\"" },
        LEARN("inya_x_colonel"),
        NOTE("inya", "Among her nine rabbits: Colonel, the lops Biscuit and Mortimer, and the dwarf Admiral Fluff, who outranks Colonel."),
        AFF("inya", 2, "Asked their names") ] },
      { text: "\"Who else is there at home, besides Colonel?\"", when: (s) => KNOWS(s, "inya_x_colonel"), steps: [
        ME("\"Who else is there at home, besides Colonel?\""),
        { say: "inya", text: "\"Biscuit and Mortimer, the lops. The dwarf is Admiral Fluff, and he outranks Colonel. Colonel knows.\" Narrowly. \"You remembered Colonel.\"" },
        { say: "inya", text: "\"Nobody remembers their names. People ask what they taste like. Then I hate them.\"" },
        NOTE("inya", "Among her nine rabbits: Colonel, the lops Biscuit and Mortimer, and the dwarf Admiral Fluff, who outranks Colonel."),
        AFF("inya", 2, "Remembered Colonel") ] },
      { text: "\"Do you ever not compete?\"", steps: [
        ME("\"Do you ever not compete?\""),
        { say: "inya", text: "\"I'm not competing. I'm eating a carrot.\" She eats it faster than you eat yours. \"…Okay. Now I am.\"" } ] }
    ] },
    { time: 45 },
    { goto: "commons_beach", travel: 20 },
    { text: "Number three is the steps of bungalow 3, where she spreads Hop & Pop across the boards in the sun and makes you argue about every single card in it." },
    { say: "inya", text: "\"Not because I need help. Because if you can't talk me out of a card, it stays. That's how you know it's a good card.\"" },
    { text: "You talk her out of one. She says \"Rude.\" and takes it out, and then sits looking at the gap in the deck as if you had both won something." },
    NOTE("inya", "Tuned her deck with Rowan on her bungalow steps before the mixer: a card stays only if he can't talk her out of it."),
    { time: 60 },
    { say: "inya", text: "\"Right. I'm going to sleep for an hour. Professionals nap before a tournament.\" She stands, and points at you with the pencil. \"Six o'clock. The pit. We carry the biggest log. Obviously.\"" },
    { say: "inya", text: "\"Don't be late. I'll know.\"" },
    NOTE("inya", "Spent the Friday before the mixer working through her ranked list with Rowan: the dance machine, carrots on the harbor wall, her deck."),
    { time: 5 }
  ]
});

// ── Marit: Probe am Nachmittag, Auftritt in der Dämmerung ──
scene("date_marit", {
  steps: [
    { flag: "date_marit_met" },
    { show: "marit" },
    { text: "Marit arrives at a run, black jacket flying like a cape, and stops in front of you with both hands up, framing you like a shot." },
    { say: "marit", text: "\"REHEARSAL! The theater! Now! An entrance is ninety percent rehearsal and ten percent wind!\"" },
    LEARN("rowan_x_mixer_date"),
    { goto: "theatre", travel: 15 },
    { text: "The Little Theater is empty, with dust turning in the work light. Marit drags two chairs to the lip of the stage, climbs onto one, and holds up an imaginary lantern." },
    { say: "marit", text: "\"This is the dune. Quarter past seven, top of the big one. I go first with the lantern. You come one step behind, on my left, and you do NOT look at your feet.\"" },
    { say: "marit", text: "\"You get one line. When I say 'Behold, the Commons fire!', you say anything you like. It's improvised theater.\" A pause. \"I've written you three options.\"" },
    { choice: [
      { text: "\"And it was GOOD.\"", steps: [ ME("\"And it was GOOD.\""), { set: { marit_line: 1 } },
        { say: "marit", text: "\"Biblical! Bold! The back row will weep!\"" } ] },
      { text: "\"We brought marshmallows.\"", steps: [ ME("\"We brought marshmallows.\""), { set: { marit_line: 2 } },
        { say: "marit", text: "\"Comedy! Undercutting! I LOVE it; I hate it; it stays!\"" } ] },
      { text: "Say nothing. Just bow.", steps: [ { text: "You bow. It is not a good bow." }, { set: { marit_line: 3 } },
        { say: "marit", text: "\"The strong silent type! Oh, they'll talk about that bow. Mostly kindly.\"" } ] }
    ] },
    { text: "You run it eleven times. She narrates every one of them, including the parts where nothing happens. Then the work light hums, and she stops, and for a moment the whole theater is very quiet." },
    { text: "She starts talking again much too fast." },
    { choice: [
      { text: "\"What are you like when nobody's watching?\"", when: (s) => !KNOWS(s, "marit_8"), steps: [
        ME("\"What are you like when nobody's watching?\""),
        { say: "marit", text: "\"Ha! Unwatched? Unthinkable! A tree falls in a forest and —\"" },
        { text: "You wait. She looks at the empty seats, and then at you." },
        { say: "marit", text: "\"…Quieter.\" The ordinary voice, quick and low. \"I make tea and I talk to it. Don't tell anybody. It would ruin me.\"" },
        NOTE("marit", "Admitted, in her ordinary voice, that when nobody is watching she is quieter, and talks to her tea."),
        AFF("marit", 2, "Asked gently, and waited") ] },
      { text: "\"You said you're quiet when nobody's watching. What do you do?\"", when: (s) => KNOWS(s, "marit_8"), steps: [
        ME("\"You said you're quiet when nobody's watching. What do you do?\""),
        { say: "marit", text: "\"Did I? Slander! I was clearly *in character* —\"" },
        { text: "You wait. She looks at the empty seats, and then at you." },
        { say: "marit", text: "\"…I make tea and I talk to it.\" The ordinary voice, quick and low. \"It doesn't answer, which is restful. Don't tell anybody. It would ruin me.\"" },
        NOTE("marit", "When nobody is watching she makes tea and talks to it: 'It doesn't answer, which is restful.'"),
        AFF("marit", 2, "Remembered, and asked gently") ] },
      { text: "Help her stack the chairs.", steps: [
        { text: "You put the chairs back, one on another, the way the stage crew leaves them. She watches you do it as if it were the end of a very good play." },
        { say: "marit", text: "\"Nobody stays to stack the chairs.\" Quietly. Then, at once, at full volume: \"The STAGEHAND! Unsung! Unpaid!\"" },
        AFF("marit", 1, "Stayed to stack chairs") ] },
      { text: "\"Again. From the top.\"", steps: [
        ME("\"Again. From the top.\""),
        { say: "marit", text: "\"A PROFESSIONAL!\" And she is off again, lantern up, and the quiet goes back where it came from." },
        AFF("marit", 1, "Played along, fully") ] }
    ] },
    { say: "marit", text: "\"Quarter past seven. Top of the dune. Not a minute before. The fire mustn't see you first; that's the whole magic.\"" },
    NOTE("marit", "Rehearsed her mixer entrance with Rowan in the empty Little Theater: top of the dune, quarter past seven, one line each."),
    { time: 75 }
  ]
});

scene("date_marit_dune", {
  steps: [
    { show: "marit" },
    { text: "A paper lantern comes bobbing toward you through the dusk. Under it is Marit, in full cape, and for one second, before she sees you, she looks terrified." },
    { say: "marit", text: "\"You came.\" The ordinary voice. \"People say they'll come.\"" },
    { text: "Then, at once, she draws herself up to full volume." },
    { say: "marit", text: "\"PLACES!\"" },
    { goto: "bonfire_pit", travel: 8 },
    { text: "The top of the big dune. Below you the whole cove is lit orange, and every face round the fire turns up toward the lantern." },
    { say: "marit", text: "\"**BEHOLD!**\" To the whole beach. \"The COMMONS FIRE! You may all go on!\"" },
    { when: (s) => (s.vars.marit_line || 1) === 1, say: "rowan", text: "\"And it was GOOD!\"" },
    { when: (s) => s.vars.marit_line === 2, say: "rowan", text: "\"We brought marshmallows!\"" },
    { when: (s) => s.vars.marit_line === 3, text: "You bow. It is still not a good bow. The beach applauds it anyway, which is the beach's business." },
    SAY("cas", "\"And it's a double descent, folks, a DOUBLE, the Wildcard one step behind on the left, never once looking at his feet. That is rehearsal. That is commitment.\""),
    WITNESS(ALL, "marit_x_lantern_entrance"),
    { text: "Halfway down she reaches back without looking, and finds your hand, and holds it the rest of the way as if it were in the script. It was not in the script." },
    AFF("marit", 1, "Came to the dune"),
    { run: (s) => { s.flags.date_marit_entrance = true; s.flags.bf_attended = true; } },
    { time: 4 }
  ]
});

// ── Pippa: Golden Hour an den Tide Pools ──
scene("date_pippa", {
  steps: [
    { flag: "date_pippa_met" },
    { show: "pippa" },
    { text: "Pippa finds you with the camera already round her neck and a folded reflector under one arm, like a tray." },
    { say: "pippa", text: "\"Golden hour's at six, and it doesn't wait for anybody. Not even me, and I've asked.\" She holds out the reflector. \"Tide pools, the far end, where the rocks go orange. Carry this?\"" },
    // Georgie (Spielgestalter 9.12.2026, Bibel HOSTS.pippa.victims): Pippa hat sie vorher versorgt, ehe sie sich selbst „off duty“ nimmt
    { when: F("met_georgie"), say: "pippa", text: "\"Georgie's had her tea. I watched the crust go. Jessica's got her till lights-out, so I'm off duty.\" A beat. \"I'm never off duty. I'm trying it.\"" },
    // Golden Hour am Vortag (pippa_golden_hour in 42-truth-or-dare.js, O-032): gemacht (Foto von ihr), nur er im Bild, verpasst
    { when: (s) => (s.photos || []).some((p) => p.id === "pippa_gh_by_rowan"), say: "pippa", text: "\"Yesterday you made me stand in it. Today you carry things. That's fair. That's how it works.\"" },
    { when: (s) => !!(s.flags || {}).pippa_gh_done && !(s.photos || []).some((p) => p.id === "pippa_gh_by_rowan"), say: "pippa", text: "\"Yesterday the light went before my turn.\" Very fast. \"I'm not holding you to it. I'm just saying the rocks go orange too.\"" },
    { when: (s) => !!(s.flags || {}).tod_pippa_golden_hour && !(s.flags || {}).pippa_gh_done, say: "pippa", text: "\"You asked me at Fiona's fire. Golden hour, and me in it. We missed it.\" Very fast. \"I'm not holding you to it. It comes back every day. It's the one thing that does.\"" },
    LEARN("rowan_x_mixer_date"),
    { text: "You carry it. She talks the whole way there about light, which she describes the way other people describe the weather and their friends." },
    { goto: "tide_pools", travel: 20 },
    // Golden Hour ist um sechs (Tag 3 in Truth or Dare, Freetime): wer früh kommt, wartet auf das Licht
    { when: (s) => s.minutes < HM(17, 30), text: "You are much too early, which she says is the only way to be for light: you find the place first, and let the light come to it. You wait on a warm rock, and she tells you what it is going to do." },
    { run: (s) => { if (s.minutes < HM(17, 50)) s.minutes = HM(17, 50); } },
    { text: (s) => (s.minutes < HM(18, 0) ? "A few minutes before six, it does it. " : "Then it does it. ") + "The rocks at the far end go the color of marmalade. Every pool holds a small sky. Pippa crouches over an anemone for a full minute without breathing." },
    { say: "pippa", text: "\"Hang on — don't move.\"" },
    { text: "The shutter goes. You were not near the anemone." },
    PHOTO("date_pippa_rowan_pools", "Rowan in the foreground at the tide pools, golden hour, the anemone out of focus behind him", { who: ["rowan"] }),
    { say: "pippa", text: "\"Sorry. I didn't ask. I always ask.\" She lowers the camera. \"You were in the foreground. You're always in the foreground lately. It's very inconvenient.\"" },
    { when: (s) => !PIPPA_SHOT(s), say: "pippa", text: "\"I'm behind it. That's the job. Nobody needs a picture of the girl behind the camera.\"" },
    { when: PIPPA_SHOT, say: "pippa", text: "\"I'm behind it. That's the job.\" A pause. \"You've had your go already. That's one more go than anybody else ever took.\"" },
    { choice: [
      { text: "Hold out your hand for the camera. \"Your turn.\"", steps: [
        ME("\"Your turn.\""),
        { when: (s) => !PIPPA_SHOT(s) && (KNOWS(s, "pippa_1") || KNOWS(s, "pippa_4")), text: "She looks at your hand for a long moment. Then she takes the strap off over her head, very carefully, and gives you her grandfather's camera." },
        { when: (s) => !PIPPA_SHOT(s) && !KNOWS(s, "pippa_1") && !KNOWS(s, "pippa_4"), text: "She looks at your hand for a long moment. Then she takes the strap off over her head, very carefully, and gives you the camera." },
        { when: PIPPA_SHOT, text: "She looks at your hand, and then at you. You have done this once before, and she has plainly not forgotten it." },
        { when: PIPPA_SHOT, say: "pippa", text: "\"Again? You'll spoil me.\" She takes the strap off over her head all the same, very carefully, and gives it to you." },
        { say: "pippa", text: "\"The focus is on the left. It sticks. Don't — I don't know where to put my hands.\"" },
        { text: "She ends up laughing with both hands over her face, in the orange light, and that is the one you take." },
        PHOTO("date_pippa_by_rowan", "Pippa laughing with her hands over her face at golden hour, taken by Rowan with her own camera", { who: ["pippa"] }),
        { when: (s) => !PIPPA_SHOT(s), say: "pippa", text: "\"Nobody's ever —\" She takes the camera back and holds it against her chest. \"Okay. Okay okay okay.\"" },
        { when: PIPPA_SHOT, say: "pippa", text: "\"Twice. Nobody's ever done it twice.\" She takes the camera back and holds it against her chest. \"Okay. Okay okay okay.\"" },
        { when: (s) => !PIPPA_SHOT(s), ...NOTE("pippa", "Let Rowan take her camera at golden hour and photograph her, laughing with her hands over her face. Nobody had before.") },
        { when: PIPPA_SHOT, ...NOTE("pippa", "Let Rowan take her camera at golden hour and photograph her again, laughing with her hands over her face. 'Nobody's ever done it twice.'") },
        { flag: "date_pippa_photo" },
        LEARN("pippa_like_2"),
        AFF("pippa", 3, "Took the camera and took me") ] },
      { text: "\"What are you taking? Show me.\"", steps: [
        ME("\"What are you taking? Show me.\""),
        { text: "There is nothing to show yet; it is film, and film keeps its secrets for a week. So she shows you through the viewfinder instead: the anemone, a crab with opinions, the light on the water, each one framed and held for you." },
        { text: "You tell her which one you would take, and which one you would not, and why." },
        { say: "pippa", text: "\"You didn't just say 'nice'.\" She sounds astonished. \"You're in the corner of half this roll, by the way. Accidentally.\"" },
        LEARN("pippa_like_6"),
        AFF("pippa", 1, "Honest about my pictures") ] },
      { text: "Stay where you are, and let her work.", steps: [
        { text: "You stay where you are. She works, and you watch her work, and the light goes from gold to copper exactly when she said it would." } ] }
    ] },
    { time: 35 },
    { say: "pippa", text: "\"Mama said everybody carries one log. If we go now we get the good ones.\"" },
    { goto: "bonfire_pit", travel: 15 },
    NOTE("pippa", "Took Rowan to the tide pools at golden hour before the mixer, and carried the light around like other people carry a bag."),
    { run: (s) => { s.flags.bf_attended = true; } }
  ]
});

// ── Fiona: erst in der Dämmerung, dafür bis in die Nacht ──
scene("date_fiona", {
  steps: [
    { flag: "date_fiona_met" },
    { show: "fiona" },
    { text: "The sun is barely under the sea when Fiona is beside you. You did not see her come. You suspect that is the point." },
    { say: "fiona", text: "\"Dusk. My hour.\" She closes the parasol with a snap. \"I said I would come when it was decent. It is now indecently decent.\"" },
    LEARN("rowan_x_mixer_date"),
    { text: "From her sleeve she takes a single rose, dried to the color of old wine, and pins it to your collar with great care." },
    { say: "fiona", text: "\"It died beautifully. Most things do, if you let them take their time.\"" },
    { say: "fiona", text: "\"I have a plan for the evening, Rowan Vance. It is a long plan. It goes on well past the point where sensible people go to bed. You may sleep tomorrow. Everybody sleeps eventually; I should know.\"" },
    { choice: [
      { text: "\"I'm yours until you say otherwise.\"", steps: [
        ME("\"I'm yours until you say otherwise.\""),
        { say: "fiona", text: "\"Careful. In my family that is how contracts begin.\" But her mouth is not quite as level as it was." },
        AFF("fiona", 1, "Said yes to the long plan") ] },
      { text: "\"How long a plan?\"", steps: [
        ME("\"How long a plan?\""),
        { say: "fiona", text: "\"Until the bell.\" She does not explain. \"You'll know it when you hear it.\"" } ] }
    ] },
    NOTE("fiona", "Came for Rowan at dusk on mixer night, not a minute before, with a dried rose for his collar and 'a long plan'."),
    { when: (s) => s.location !== "bonfire_pit", goto: "bonfire_pit", travel: 6 },
    // Maisie hängt am Mixer die Lichterketten in die Palmen (93-talk-g1.js); sie war Fionas Probe für die Rose (k68)
    { show: "maisie" },
    { text: "At the edge of the pit Maisie is halfway up a palm with a string of bulbs in her teeth. She takes them out to look at your collar." },
    { say: "maisie", text: "\"Ey up! She tried that pin out on me all afternoon, love. Me overalls are like a colander.\"" },
    { say: "fiona", text: "\"Maisie was the rehearsal.\" A pause. \"She fidgets. You do not.\"" },
    { text: "Maisie grins round the bulbs and goes back up the palm." },
    { exit: "maisie" },
    { run: (s) => { s.flags.bf_attended = true; } },
    { time: 4 }
  ]
});

// ── Tanz mit dem Date (aus bf_dance) ──
scene("date_dance_inya", {
  steps: [
    { show: "inya" },
    { say: "inya", text: "\"Dancing's a game with no score. That's broken. I fixed it.\" She holds up the notebook. \"One point per song you don't step on me. Minus one per apology. Apologies are worse than stepping.\"" },
    { text: "She leads, because of course she does, fast and slightly ahead of the music, as if the song were a clock she could beat." },
    { when: F("date_inya_met"), text: "Across the sand Nathan is telling anybody who will listen about the arcade ghost, and Inya stops dead in your arms." },
    { when: F("date_inya_met"), say: "inya", text: "\"Ninety-nine thousand nine hundred and eighty. Somebody on this beach did that.\" She glares round at the whole cove. \"Saturday. Rematch. You're coming. You're my witness.\"" },
    { choice: [
      { text: "Spin her.", steps: [
        { text: "You spin her. It is not elegant. She comes back round laughing, hood half off, mint hair everywhere." },
        { say: "inya", text: "\"Rude.\" Still laughing. \"Do it again.\"" },
        LEARN("inya_habit"),
        AFF("inya", 1, "Spun me") ] },
      { text: "Let her lead, and keep up.", steps: [
        { text: "You let her lead and keep up, mostly. She notices the mostly, and approves of it." },
        { say: "inya", text: "\"I'm leading because I'm winning. You're keeping up because you're good. Both true.\"" } ] }
    ] },
    { say: "inya", text: "\"Seven points.\" She writes it down. \"That's a good score. Don't let it go to your head.\"" },
    NOTE("inya", "Turned dancing at the mixer into a game with points: seven, 'a good score'."),
    { time: 10 }
  ]
});

scene("date_dance_pippa", {
  steps: [
    { show: "pippa" },
    { text: "Pippa is at the edge of the light, photographing the dancers, the way she stands at the edge of every party." },
    { choice: [
      { text: "Take the camera off her, hand it to Nathan, and ask her to dance.", steps: [
        { text: "You lift the strap off over her head and give the camera to Nathan." },
        SAY("nathan", "\"I'll guard it with my LIFE.\" He immediately takes a picture of his own thumb."),
        { say: "pippa", text: "\"He's going to use up my whole roll on the fire.\" She is laughing. \"Okay. Okay okay okay.\"" },
        LEARN("pippa_like_1"),
        AFF("pippa", 2, "Put me in the picture") ] },
      { text: "Ask her to dance, camera and all.", steps: [
        ME("\"Dance with me? Camera and all.\""),
        { text: "The camera bumps between you for a whole song. Twice she lifts it for a shot over your shoulder, and twice she lets it drop again without taking it." },
        { say: "pippa", text: "\"I'm not working. I'm dancing.\" Astonished at herself. \"Don't tell anybody I said that.\"" },
        AFF("pippa", 1, "Asked me to dance") ] }
    ] },
    { text: "She is a terrible dancer and says sorry every time she treads on you. From under her parasol, Victoria gives instructions like a riding mistress, without once raising her voice. Somehow they carry." },
    SAY("victoria", "\"Pippa. Your feet. Look at him, not at them.\""),
    { say: "pippa", text: "\"I don't do this. The middle.\" She looks round at the firelit sand. \"I do the edges.\" A pause. \"The middle's nice. Who knew.\"" },
    NOTE("pippa", "Danced in the middle of the mixer for once, instead of photographing it from the edge: 'The middle's nice. Who knew.'"),
    { time: 10 }
  ]
});

scene("date_dance_marit", {
  steps: [
    { show: "marit" },
    { say: "marit", text: "\"LADIES AND GENTLEMEN! THE FIRST DANCE!\" She hauls you into the middle of the sand. \"He takes her hand! The crowd GASPS!\"" },
    SAY("cas", "\"And the crowd does gasp, folks, it's a big gasp, a generous gasp, Nathan is gasping for at least three people.\""),
    { text: "Halfway through the song, Jessica's E string snaps with a sound like a slapped wrist, and Ed, who has been following her, stops dead too." },
    { text: "Suddenly there is nothing but the sea and the fire. Marit stops narrating. For a second her face is the face from Fiona's fire, all through Ashton's minute of silence." },
    { choice: [
      { text: "Keep dancing, in the quiet.", steps: [
        { text: "You keep dancing. No music, just the sea doing its slow count. After a moment she follows, and stops looking for the words." },
        { text: "Nobody on the beach says anything, which is the kindest thing a beach has ever done." },
        { say: "marit", text: "\"…Thank you,\" very low, into your collar. It is not in any script." },
        { flag: "date_marit_quiet" },
        AFF("marit", 3, "Kept dancing in the quiet") ] },
      { text: "Hum the tune until the music comes back.", steps: [
        { text: "You hum. Badly. She laughs, and then she hums too, and then half the cove is humming." },
        { say: "marit", text: "\"The ORCHESTRA!\" But her hand in yours has gone very warm. \"…Thanks.\"" },
        AFF("marit", 2, "Filled the quiet with me") ] },
      { text: "Shout for Ed to keep playing.", steps: [
        ME("\"Ed! Keep playing!\""),
        { say: "marit", text: "\"Saved by the COWBOY!\" She is laughing again at once. You can feel that her fingers have gone cold, all the same." } ] }
    ] },
    { text: "Jessica has a new string on inside a minute, without once looking hurried. Ed is back in on the second bar, and Marit is narrating again by the third." },
    NOTE("marit", "Froze for a second when the music stopped during her first dance at the mixer: the quiet frightens her."),
    { time: 10 }
  ]
});

scene("date_dance_fiona", {
  steps: [
    { show: "fiona" },
    { say: "fiona", text: "\"Miss Montclair.\" Across the sand, with great courtesy. \"Something slow, in three-four. If possible about death.\"" },
    SAY("jessica", "\"Everything worth playing slowly is, Miss Blackwood.\" She lifts the bow, and begins something so slow the fire seems to lean in to listen."),
    SAY("tobias", "\"Chopin,\" says Tobias from his rock, very quietly, to nobody. \"Arranged. Ain't meant to work on a fiddle.\" A pause. \"Does.\""),
    { say: "fiona", text: "\"At home we dance after the funerals,\" she says, taking your hand and your shoulder exactly where they should be. \"Somebody has to show the dead that it can still be done.\"" },
    { text: "She leads a waltz the way they must dance at Hollowcliff wakes: slow, upright, unhurried, entirely sure. You step on her hem twice. She says nothing either time." },
    { text: "On the last turn you dip her, without asking, and she laughs: the octave jump you heard at her own fire at midnight, light and sweet and nothing like a crypt." },
    { choice: [
      { text: "Say nothing about it.", steps: [
        { text: "You say nothing. You bring her up, and keep dancing, and let the laugh stay where it is." },
        { say: "fiona", text: "\"…Thank you.\" In the low voice again, mostly." },
        { flag: "date_fiona_laugh" },
        LEARN("fiona_like_6"),
        AFF("fiona", 3, "Caught my laugh and kept it") ] },
      { text: "\"Do that again.\"", steps: [
        ME("\"Do that again.\""),
        { text: "You dip her again. She laughs again, high and helpless, and covers it with her hand." },
        { say: "fiona", text: "\"That was a cough. A sepulchral cough.\" It was not." },
        AFF("fiona", 2, "Made me laugh twice") ] }
    ] },
    { when: NF("tod_kissed_fiona"), text: "At the edge of the light, Sammy is watching with the expression of a man memorizing a step to practice later in front of a mirror." },
    { when: F("tod_kissed_fiona"), text: "At the edge of the light Sammy is watching again, as he watched the kiss on her hand at her fire, and this time he has got the notebook out." },
    NOTE("fiona", "Waltzed with Rowan at the mixer, the way they dance after funerals at Hollowcliff; laughed in her real voice when he dipped her."),
    { time: 10 }
  ]
});

// ── Danach (aus bf_embers) ──
scene("date_after", { steps: [
  { flag: "date_after_done" },
  { when: DATE("inya"), scene: "date_after_inya" },
  { when: DATE("pippa"), scene: "date_after_pippa" },
  { when: DATE("marit"), scene: "date_after_marit" },
  { when: DATE("fiona"), scene: "date_after_fiona" }
] });

scene("date_after_inya", {
  background: "bonfire_pit",
  steps: [
    { show: "inya" },
    { text: "Inya is sitting on the plank with her hood up. Six wins, and then Gideon Pryce, who was only passing." },
    { say: "inya", text: "\"Don't say it. Don't say 'six is good'.\"" },
    { choice: [
      { text: "\"Six is good.\"", steps: [
        ME("\"Six is good.\""),
        { say: "inya", text: "\"RUDE.\" The sulk lasts four seconds. She laughs before it is finished, and shoves your shoulder." },
        AFF("inya", 1, "Teased me back") ] },
      { text: "\"He beat you honestly. Rematch him.\"", steps: [
        ME("\"He beat you honestly. Rematch him.\""),
        { say: "inya", text: "\"…Yeah.\" The hood comes down an inch. \"Yeah. I will. Properly.\"" },
        LEARN("inya_like_1"),
        AFF("inya", 2, "Talked rematch, not comfort") ] },
      { text: "Sit down beside her and say nothing.", steps: [
        { text: "You sit. After a while she leans, a little, the way people lean on a wall they have decided is safe." },
        AFF("inya", 1, "Sat with me") ] }
    ] },
    { text: "You stay on the plank until the embers go dark, and she argues with you about which star is the brightest." },
    { say: "inya", text: "\"That one.\"" },
    ME("\"That's a plane.\""),
    { say: "inya", text: "\"It's a bright plane. It counts. Planes are stars with jobs. You can't just —\"" },
    { choice: [
      { text: "Kiss her, mid-argument.", steps: [
        { text: "She stops in the middle of the word. Then she kisses you back, hard and quick, like somebody calling a bluff." },
        { when: AND(NF("tod_kissed_inya"), NF("tod_inya_tomorrow")), say: "inya", text: "\"You can't do that in the middle of a point.\" Scarlet to the ears, chin up. \"…Do it again, so I can check.\"" },
        { when: F("tod_inya_tomorrow"), say: "inya", text: "\"You can't do that in the middle of a point.\" Scarlet to the ears, chin up. \"That was the tomorrow. Two days late. …Do it again, so I can check.\"" },
        { when: AND(F("tod_kissed_inya"), NF("tod_inya_tomorrow")), say: "inya", text: "\"You can't do that in the middle of a point.\" Scarlet to the ears, chin up. \"The fire one's in the notebook. This one goes under it. …Do it again, so I can check.\"" },
        { flag: "date_kiss_inya" },
        NOTE("inya", "Kissed Rowan back mid-argument on the plank after the mixer, then demanded another 'so she could check'."),
        AFF("inya", 2, "Didn't wait for the point to end") ] },
      { text: "Let her win the argument.", steps: [
        ME("\"Fine. It's a star.\""),
        { say: "inya", text: "\"You let me win.\" Narrow eyes. Then she puts her head on your shoulder anyway. \"Just this once. Because it's late.\"" } ] },
      { text: "Keep arguing until she falls asleep on your shoulder.", steps: [
        { text: "You argue. She argues. Somewhere around the fourth plane her head arrives on your shoulder and her next point never does." },
        { text: "Last one awake wins. You decide not to tell her you won." },
        AFF("inya", 1, "Let me fall asleep there") ] }
    ] },
    { goto: "commons_beach", travel: 3 },
    { text: "You walk her up the row to bungalow 3. At the bottom of her steps she turns, very businesslike." },
    { say: "inya", text: "\"Rematch tomorrow. Everything. The whole list.\" A pause. \"That was a good date. I'm writing that down too.\"" },
    NOTE("inya", "After the mixer: 'That was a good date. I'm writing that down too.'"),
    { time: 30 }
  ]
});

scene("date_after_pippa", {
  background: "bonfire_pit",
  steps: [
    { show: "pippa" },
    { text: "Pippa sits beside you on the dune with the camera in her lap. There is nothing on it to look at for a week, so she tells you the day's roll from memory, frame by frame: tide pools, the fire, Teobalt dancing, which nobody will believe." },
    { when: F("date_pippa_photo"), text: "At the frame you took of her at the pools she stops counting, and goes quiet over it, though there is nothing yet to see." },
    { when: AND(F("date_pippa_photo"), NOT(PIPPA_SHOT)), say: "pippa", text: "\"I'm on this roll.\" Very quietly. \"I'm never on the roll.\"" },
    { when: AND(F("date_pippa_photo"), PIPPA_SHOT), say: "pippa", text: "\"Me, on a roll. Again.\" Very quietly. \"I could get used to that. I'm not going to. But I could.\"" },
    { text: "Then she turns the camera over and sets it down on the sand beside her, lens-down." },
    { say: "pippa", text: "\"Can I say something without the camera? I asked you, and you said yes, and all day I've been waiting for you to ask where Victoria is.\"" },
    { choice: [
      { text: "\"I'm here with you. Not with anybody near you.\"", steps: [
        ME("\"I'm here with you. Not with anybody near you.\""),
        { say: "pippa", text: "\"Say it again?\" She winces. \"Sorry. I need it twice. I'm a slow exposure.\"" },
        ME("\"With you, Pippa.\""),
        LEARN("pippa_fear"),
        AFF("pippa", 3, "Said it plainly, twice") ] },
      { text: "\"Victoria who?\"", steps: [
        ME("\"Victoria who?\""),
        { text: "She laughs so suddenly she has to put a hand on the sand." },
        AFF("pippa", 2, "Made it a joke on him, not me") ] }
    ] },
    { choice: [
      { text: "Kiss her.", steps: [
        { text: "It is a careful kiss, as if either of you might be out of focus. Then it is not careful at all." },
        { say: "pippa", text: "\"Okay.\" Breathless. \"Okay okay okay.\"" },
        { flag: "date_kiss_pippa" },
        NOTE("pippa", "Kissed Rowan on the dune after the mixer, with the camera lens-down in the sand."),
        AFF("pippa", 1, "Kissed me, the camera off") ] },
      { text: "Take her hand, and walk her home.", steps: [
        { text: "You take her hand. She looks at it as if it were a photograph she did not expect to come out." },
        AFF("pippa", 1, "Held my hand") ] }
    ] },
    { text: "You walk her up the long path to Rare Hall. At the door she takes one more picture of you, by reflex, and does not apologize for it." },
    PHOTO("date_after_pippa_door", "Rowan at the door of Rare Hall after the mixer", { who: ["rowan"] }),
    { say: "pippa", text: "\"That one's for me as well.\"" },
    { goto: "commons_beach", travel: 25 },
    { time: 10 }
  ]
});

scene("date_after_marit", {
  background: "bonfire_pit",
  steps: [
    { show: "marit" },
    { text: "Rare Hall goes up the path in its loud knot without her. Marit stays on the log beside you, and the cove goes quiet in that slow, enormous way a beach does after a party." },
    { say: "marit", text: "\"And so the night —\"" },
    { text: "She stops herself. You can see what it costs." },
    { when: F("date_marit_quiet"), say: "marit", text: "\"You kept dancing. When it went quiet. Nobody's ever —\" She does not finish that either." },
    { say: "marit", text: "\"Act Three. The embers.\" Up she gets, with a flourish. \"The stranger and the girl with the lantern. She kisses him. Like THIS.\"" },
    { text: "It is a stage kiss: a sweep of the cape, a dip, a pose held for an audience that has gone home. Then she straightens up, and stops narrating." },
    { choice: [
      { text: "Kiss her again, without a script.", steps: [
        { text: "The second one is quiet. She forgets to narrate it. She forgets, for once, that anybody might be watching." },
        { when: NF("tod_kissed_marit"), say: "marit", text: "\"…That one wasn't for the back row.\" The ordinary voice, and nothing else." },
        { when: F("tod_kissed_marit"), say: "marit", text: "\"…That one wasn't for the back row.\" The ordinary voice, and nothing else. \"Neither was the one at the fire. I've stopped pretending it was.\"" },
        { flag: "date_kiss_marit" },
        NOTE("marit", "Staged a kiss at the embers after the mixer; the second one, unstaged, she forgot to narrate."),
        AFF("marit", 3, "The second kiss") ] },
      { text: "Take her hand, and let it be quiet.", steps: [
        { text: "You take her hand. The quiet comes, and stays, and nothing gets in with it. After a while her shoulders come down." },
        { say: "marit", text: "\"Huh,\" she says, very low. \"It's not so bad. With somebody.\"" },
        AFF("marit", 2, "Sat in the quiet with me") ] }
    ] },
    { text: "You walk her up the path to Rare Hall. She bows at the door, a real one, very small." },
    { goto: "commons_beach", travel: 25 },
    { time: 10 }
  ]
});

scene("date_after_fiona", {
  background: "bonfire_pit",
  steps: [
    { show: "fiona" },
    { text: "Fiona stands and shakes the sand out of her lace, one fold at a time." },
    { say: "fiona", text: "\"Now. The plan.\"" },
    { goto: "cliff_path", travel: 15 },
    { text: "The cliff path at night is all sound: the sea below, the wind in the grass, her skirts. She walks it as if she had been born on it, which in a sense she says she was." },
    { choice: [
      { text: "\"Tell me about the family business. Properly.\"", steps: [
        ME("\"Tell me about the family business. Properly.\""),
        { say: "fiona", text: "\"Properly.\" She tries the word, as if for fit. \"Three generations of women, in Hollowcliff. My grandmother laid out half the town. My mother does the other half. I am supposed to do the half that is left.\"" },
        { when: NF("fiona_funeral_home"), say: "fiona", text: "\"Nobody asks past the first question.\" A sideways look, to see if you flinch. You do not. \"They ask if it is creepy, and then they ask about the cellar.\"" },
        { when: F("fiona_funeral_home"), say: "fiona", text: "\"You asked about my mother's trade on the first day, and did not flinch.\" A sideways look. \"Nobody asks twice. They ask if it is creepy, and then they ask about the cellar.\"" },
        NOTE("fiona", "The family business is three generations of women in Hollowcliff; her grandmother laid out half the town, her mother does the other half."),
        AFF("fiona", 2, "Asked about the trade, properly") ] },
      { text: "\"Was the ghost story true?\"", steps: [
        ME("\"Was the ghost story true?\""),
        { say: "fiona", text: "\"The bell was.\" Calmly. \"The rest was craft. A good story is a coffin: plain wood, good joints, and room for one more.\"" },
        AFF("fiona", 1, "Asked about the story") ] }
    ] },
    { goto: "lighthouse", travel: 20 },
    { text: "At the foot of Mulligan Point Light the rocks are still warm from the day. The beam goes over your heads every eleven seconds, and in between it is very dark indeed." },
    { text: "You sit there a long time. She tells you how to tell a sea mist from a sea fret, and which of the stars she would choose to be buried under, and why that is not morbid but practical." },
    { when: F("tod_fiona_secret"), say: "fiona", text: "\"A light that goes round and round so that somebody gets home.\" She watches the beam go over. \"My mother would approve. It is only a candle with ambition.\"" },
    { time: 60 },
    { text: "At midnight a bell rings once, down on the point, though there is no fog for it to ring for." },
    { say: "fiona", text: "\"There.\" She sounds satisfied. \"The bell. Now the plan is finished.\" A pause. \"And I am still here, which was not in it.\"" },
    { choice: [
      { text: "Kiss her.", steps: [
        { text: "Her fingers are cold at your collar, and slow, as if she were arranging it. The kiss is slow, too. She is a person who enjoys a pause." },
        { when: F("tod_kissed_fiona"), say: "fiona", text: "\"Not the hand, this time.\" Very low. \"Also correctly done.\"" },
        { text: "Afterwards she laughs, the high one, the real one, and this time she lets it stay." },
        { flag: "date_kiss_fiona" },
        { time: 20 },
        NOTE("fiona", "Kissed Rowan under Mulligan Point Light after the bell, and let her real laugh stay afterwards."),
        AFF("fiona", 2, "Under the light") ] },
      { text: "Give her your jacket.", steps: [
        { text: "You put your jacket round her shoulders. She looks down at it, and then at you." },
        { say: "fiona", text: "\"You are cold now. That was a poor trade.\" She pulls it closer all the same. \"I accept it.\"" },
        AFF("fiona", 2, "Gave me his jacket") ] }
    ] },
    { goto: "commons_beach", travel: 35 },
    { text: "It is nearly one when you walk her up the row to bungalow 4. The porch lamp is still on, and under it Maisie sits at her bench in a dressing gown, mending nothing at all with great concentration." },
    { show: "maisie" },
    { say: "maisie", text: "\"Evening! Morning. I weren't waiting up, love. Lamp were flickering.\"" },
    { say: "fiona", text: "\"It was not flickering.\"" },
    { say: "maisie", text: "\"It's not now, is it? That's how good I am.\" She gathers up her screwdriver and goes in, and leaves the door open exactly one inch." },
    { exit: "maisie" },
    { text: "On the bottom step Fiona turns." },
    { say: "fiona", text: "\"Goodnight, Rowan Vance. Sleep. I shall know if you don't.\"" },
    { when: F("date_fiona_laugh"), text: "The door closes on a laugh from inside: the high one." },
    { when: NF("date_fiona_laugh"), text: "The door closes. Through it comes Maisie, in a whisper that carries: \"Well?\" And Fiona, very low: \"Go to sleep, Maisie.\"" },
    NOTE("fiona", "Kept Rowan out until long past one on mixer night: the cliff path, the lighthouse, 'until the bell'."),
    { goto: "commons_room", travel: 1 },
    { scene: "sleep" }
  ]
});

// ═══════════════════════════ Teil 2: der Mixer selbst ═══════════════════════════
scene("bf_dance", {
  background: "bonfire_pit",
  steps: [
    { run: (s) => { s.flags.bf_dance_done = true; s.flags.bf_attended = true; } },
    // Bankett
    { show: "rafa" },
    { text: "When the song runs out, Rafa claps his hands once, and the whole cove discovers that it has been hungry all along." },
    { text: "Out of the dark he and Baylee carry a banquet: three bungalow doors laid across drinks crates, and on them more food than the Commons has seen in one place all week." },
    SAY("rafa", "\"Jollof. Plantain. Fish from this morning's boats, corn off the coals, and Mama's beans, because Mama's beans.\" He spreads his hands over it. \"Eat first. Then dance. Fire doesn't hurry. Food does.\""),
    { show: "teobalt" },
    { text: "Teobalt looks at the table for a long moment, the way he looks at a crooked picture." },
    // Türen: Bungalow 5 (Tomi, Viktor, Ed), 6 (Sammy, Tobias, Dmitri), 8 (Wäscherei). Nicht 2, 3, 4, 7: deren Türen braucht die
    // Nacht noch (bf_freya_door, date_after_inya/_fiona, Rowans eigene); einen Bungalow 9 gibt es nicht.
    SAY("teobalt", "\"Those are the doors of five, six and eight.\""),
    SAY("rafa", "\"They'll go back on.\""),
    { say: "baylee", text: "\"Took 'em off. I'll hang 'em back.\" He thinks about it. \"Tomorrow.\"" },
    { text: "Teobalt writes three lines on the back of the FIRE ROTA, ticks none of them yet, and takes a plate." },
    { text: "Hedda is first in the line again, which nobody mentions, and takes a second spoonful of the jollof she once called a crime, which everybody does." },
    WITNESS(ALL, "rafa_x_banquet"),
    // Musik: nur Erstklässler
    { show: "ed" },
    { text: "Then Ed climbs onto a drinks crate with a guitar stenciled ACADEMY MUSIC ROOM, NO. 6 on the back, and tells everybody that he signed it out himself, in the book, in pen." },
    SAY("ed", "\"I know three chords!\" He plays them. \"That's all of 'em! They go with EVERYTHING!\""),
    LEARN("ed_9"),
    { text: "They do go with everything, cheerfully, at the same speed. After a verse and a half Jessica closes her eyes, the way other people close a window." },
    { show: "jessica" },
    SAY("jessica", "\"Ashton. The third trunk. The case with the blue ribbon.\" A pause. \"Please.\""),
    { text: "Ashton goes up the Tower path at a run, comes back at a run, and kneels in the sand with the case open like a man presenting a ring. Inside, on old blue velvet, lies a violin." },
    { text: "Jessica tunes it to Ed's guitar, which takes a while, and then to itself, which does not. Then she tucks it under her chin and plays, and the whole cove goes quiet as if somebody had shut a door." },
    LEARN("jessica_11"),
    { show: "tobias" },
    SAY("tobias", "\"Bach.\" From his rock, before he can stop himself. \"The D-minor. The gigue, yeah?\""),
    { text: "Every face on the beach turns to Tobias. He looks down at his knuckles, which have never been less help." },
    SAY("tobias", "\"Radio. In the home.\" Gruffly. \"Only station without adverts. We was all raised on it.\""),
    LEARN("tobias_10"),
    { text: "Jessica lowers the bow and looks at him for a long moment, honestly surprised, which is not a face the cove has seen on her before." },
    SAY("jessica", "\"Correct.\" Then, quite seriously: \"You choose the next one, Mr. Crowe.\""),
    SAY("tobias", "\"…The slow one. Massenet.\" Barely audible. \"If you've got it. Ain't fussed.\""),
    { text: "She has it. Ed, very bravely, finds that one of his three chords fits, and plays it under her every fourth bar like a man holding a ladder." },
    WITNESS(ALL, "tobias_x_names_bach"),
    { show: "odalys" },
    { text: "And Mama Odalys, ladle still in hand, sings a bolero over the top of them both, in a voice that filled a hot, loud lunch counter for twenty years and finds a beach no trouble at all." },
    LEARN("odalys_4"),
    { show: "noor" },
    { text: "Noor stands up on a log with the rulebook under her arm, and waits until the song has finished, because interrupting it would be out of order." },
    SAY("noor", "\"Point of order. To be precise: the notice in the Commons says 'Bonfire Mixer', and every definition of a mixer I can find includes dancing.\" She sits. \"I merely note it.\""),
    SAY("cas", "\"And the ruling is in, folks. Dancing is mandatory. The crowd looks terrified. The crowd looks thrilled.\""),
    { time: 10 },
    // Wer alles glänzt
    { show: ["odalys", "baylee"] },
    { text: "Mama goes first, because somebody has to. She hands the ladle to Rafa, takes Baylee by the wrist, and leads him out into the firelight." },
    SAY("odalys", "\"You. Big one. You carry logs, you can carry a tune with your feet.\""),
    { text: "Baylee dances the way he fixes chairs: slowly, carefully, never once putting a foot where it might break something. Mama, a head shorter, steers him with one hand like a boat." },
    SAY("nathan", "\"BAYLEE CAN DANCE?! Since WHEN?\""),
    { say: "baylee", text: "\"Since now.\"" },
    { show: ["freddie", "teobalt"] },
    { text: "[[freddie|A girl with swimming goggles pushed up into wet hair]] marches across the sand to Teobalt, who is checking the FIRE ROTA by the light of the fire it governs." },
    SAY("freddie", "\"Teobalt. Dance with me.\""),
    SAY("teobalt", "\"I — dancing is not on the rota.\" He looks at the clipboard as if it might help. It does not."),
    SAY("freddie", "\"Then write it on.\""),
    { text: "He writes it on. You can see him do it: a neat line, the time, one initial. Then he lays the clipboard on a log, square to the edge, and offers her his hand as though it were a document." },
    { text: "He dances like a man folding a map along its original creases. Freddie laughs so hard her goggles slip. By the second chorus his shoulders have come down an inch; by the third he has stopped counting out loud." },
    SAY("freddie", "\"THERE he is!\""),
    WITNESS(ALL, "teobalt_x_danced_freddie"),
    { flag: "bf_tf_dance" },
    { when: NOT(DATE("inya")), show: ["inya", "sunny"] },
    { when: NOT(DATE("inya")), say: "inya", text: "\"You. Sunny. Dance-off. Now.\" Inya has planted herself in front of Sunny with her chin up. \"You've been showing off since you came out of the sea.\"" },
    { when: NOT(DATE("inya")), say: "sunny", text: "\"In the water, then!\"" },
    { when: NOT(DATE("inya")), text: "It is not close. Sunny dances knee-deep like a wave with somewhere to be; Inya dances like a rabbit in an argument. She loses by a mile, soaked to the waist, says \"Rude.\", and books a rematch on dry land." },
    { when: NOT(DATE("inya")), ...WITNESS(ALL, "inya_x_dance_off_sunny") },
    { show: ["ashton", "jessica"] },
    { text: "When Jessica lays the violin back in its velvet, Ashton bows to her. She considers it, and stands. They are the only two people on the beach who know the steps of anything, and they waltz to Ed's three chords on wet sand with perfect, ridiculous grace." },
    SAY("jessica", "\"One song.\" Over his shoulder, to nobody in particular. It becomes three, and then she goes back to the violin, because Tobias has asked for something else."),
    WITNESS(ALL, "ashton_x_waltz_jessica"),
    { text: "Mikoto dances from a book held open in one hand, counting under his breath. Trixie dances with her cupped hands held high, so that Florence the moth can see. Livvie dances with a paper plate, and the plate leads." },
    SAY("dmitri", "\"Three minutes forty,\" from under the blanket, of the song. \"Slightly long. Nobody minds.\""),
    { text: "On the dune Viktor and Eloise draw the dancers in two different styles and compare pages after every song. Noor rules that Mikoto's book does not count as a partner. Tobias, back on his rock, does not dance, and makes it look like a decision." },
    { text: "Now and then he names the next piece before Jessica has finished the first bar, and now and then she plays something only to see whether he can." },
    SAY("tomi", "\"Teobalt to finish the song, four to one. Freddie to ask him again, evens. Ladies, gentlemen, the book is open.\""),
    { text: "Sunny drags Nathan down into the shallows and dances there, knee-deep, as if the sea were a partner who could keep up. Victoria will not dance, and says so to everybody who has not asked her." },
    { text: "Maisie dances alone by the crates in her welding goggles, in sharp little steps, as if testing whether the sand is earthed." },
    { text: "Rafa takes off his bandana, which nobody has ever seen him do, and dances with the grill tongs, clacking them in time. Hedda says she is inspecting the grill, and scrubs it for a long time." },
    { when: NOT(DATE("fiona")), text: "At the very edge of the light, Sammy dances alone in his long coat, slowly and mysteriously, to nobody." },
    { when: NOT(DATE("fiona")), say: "fiona", text: "\"Chin up, Sammy. Coat open. Better.\" Fiona, passing like a shadow with a plate. \"Now you look like a widower instead of a lamp-post.\"" },
    { when: AND(NOT(DATE("marit")), NOT(DATE("pippa"))), text: "Marit announces every new couple to the cove as if they were coming down a staircase. Pippa photographs all of them, from the edge, and is in none of the pictures." },
    { when: AND(DATE("marit")), text: "Pippa photographs every couple from the edge of the light, and is in none of the pictures." },
    { when: AND(DATE("pippa")), text: "Marit announces every new couple to the cove as if they were coming down a staircase, and gets every name right." },
    // Freya mit Route: flirtet im Vorbeigehen, fasst nichts an
    { when: ANYDATE, show: "freya" },
    { when: ANYDATE, text: "Freya passes with a plate, looks you up and down, and tells you that you dance like a wardrobe being moved." },
    { when: ANYDATE, say: "freya", text: "\"It is a compliment. Wardrobes are very reliable.\" She does not stop, and she does not touch your arm. She is, visibly and with great effort, behaving." },
    { time: 8 },
    // Rowan: mit dem Date …
    { when: DATE("inya"), scene: "date_dance_inya" },
    { when: DATE("pippa"), scene: "date_dance_pippa" },
    { when: DATE("marit"), scene: "date_dance_marit" },
    { when: DATE("fiona"), scene: "date_dance_fiona" },
    { when: ANYDATE, end: true },
    // … oder frei
    { text: "The beach has become a dance floor, which mostly means people stepping on each other's feet in the firelight. You are standing at the edge of it, and at a mixer that is a kind of invitation." },
    { label: "pick" },
    { choice: [
      { text: "Find Freya.", when: NF("bf_danced_freya"), steps: [ { flag: "bf_danced_freya" }, { scene: "bf_dance_freya" } ] },
      { text: "Ask Sunny.", when: NF("bf_danced_sunny"), steps: [ { flag: "bf_danced_sunny" },
        { show: "sunny" },
        SAY("sunny", "\"Yes! Race you to the water and back. Dancing!\""),
        { text: "It is not dancing. It is a sprint with occasional rhythm. You end up in the shallows to the knees, both of you laughing, with Nathan cheering from the beach as if it were the final of something." },
        SAY("sunny", "\"I like you, Vance. You try things you're bad at.\" Plainly, still out of breath. \"That's the whole review.\""),
        AFF("sunny", 2, "Raced me, badly") ] },
      { text: "Ask Mama Odalys.", when: NF("bf_danced_odalys"), steps: [ { flag: "bf_danced_odalys" },
        { show: "odalys" },
        SAY("odalys", "\"Me? Ay, mijo.\" She tucks the spoon into her apron string like a sidearm. \"One. Then you eat again. You are too thin.\""),
        { text: "She leads, and you do not stand a chance, and it is wonderful. Halfway through she looks up at you and something goes soft in her face." },
        SAY("odalys", "\"All elbows. Like my boy was.\" Then, briskly, before you can ask: \"Now. Beans.\""),
        NOTE("odalys", "Danced one bolero with Rowan at the mixer, and said he was all elbows, like her boy was. She did not say more."),
        AFF("odalys", 2, "Danced with Mama") ] },
      { text: "Ask Trixie.", when: NF("bf_danced_trixie"), steps: [ { flag: "bf_danced_trixie" },
        { show: "trixie" },
        SAY("trixie", "\"Ooh! Hang on, I have to ask Florence.\" She consults her cupped hands. \"She says yes, but you have to be slow. Slow people are good with small things.\""),
        { text: "She dances like a bee does a waggle: bouncing, circling, humming the whole time, now and then stopping dead to tell you something about honey." },
        AFF("trixie", 2, "Danced slow for Florence") ] },
      { text: "Ask Inya.", when: AND(NF("bf_danced_inya"), NOT(DECL("inya"))), steps: [ { flag: "bf_danced_inya" },
        { show: "inya" },
        { say: "inya", text: "\"This isn't a dance. It's a dance-off. First one to step on the other loses.\"" },
        { text: "Nobody steps on anybody for a whole song, out of pure stubbornness. It is the most tiring dance you have ever had." },
        { say: "inya", text: "\"Draw.\" She sounds furious and delighted. \"Rematch.\"" },
        AFF("inya", 1, "Didn't go easy") ] },
      { text: "Ask Marit.", when: AND(NF("bf_danced_marit"), NOT(DECL("marit"))), steps: [ { flag: "bf_danced_marit" },
        { show: "marit" },
        { say: "marit", text: "\"The Wildcard ASKS! The crowd is AGHAST!\" She takes your hand at once. \"Yes, obviously. Try to keep up with the narration.\"" },
        { text: "She narrates the whole dance as it happens. Some of it is even accurate." },
        AFF("marit", 1, "Played my scene partner") ] },
      { text: "Ask Pippa.", when: AND(NF("bf_danced_pippa"), NOT(DECL("pippa"))), steps: [ { flag: "bf_danced_pippa" },
        { show: "pippa" },
        { say: "pippa", text: "\"Me? I'm supposed to be — I'm photographing —\" She looks at the camera, then at you. \"Hold this. No. Nathan, hold this.\"" },
        { text: "She treads on you twice and apologizes four times, and by the end she is laughing instead of apologizing, which is better." },
        AFF("pippa", 1, "Asked me into the middle") ] },
      { text: "Ask Fiona.", when: AND(NF("bf_danced_fiona"), NOT(DECL("fiona"))), steps: [ { flag: "bf_danced_fiona" },
        { show: "fiona" },
        { say: "fiona", text: "\"One turn, Rowan Vance. Correctly done.\" She places your hand on her waist exactly where it ought to go, like a mortician arranging a sleeve." },
        { text: "One turn, slow and upright, to Mama's bolero. She does not step on you once. You step on her once, and she lets it go as if it had never existed." },
        AFF("fiona", 1, "One turn, correctly done") ] },
      { text: "Sit this one out, and eat.", steps: [ { text: "You find a corner of a log and a plate of Rafa's plantain, and watch the cove dance. It is, honestly, almost as good." }, { set: { bf_dances: 9 } } ] }
    ] },
    { add: { bf_dances: 1 } },
    { time: 8 },
    { when: (s) => (s.vars.bf_dances || 0) < 2, text: "The song changes. The fire cracks and settles. Somebody else is standing at the edge of the light." },
    { when: (s) => (s.vars.bf_dances || 0) < 2, jump: "pick" }
  ]
});

// ── Freya beim Tanz, ohne Route: der Casual-Strang geht los ──
scene("bf_dance_freya", {
  background: "bonfire_pit",
  steps: [
    { show: "freya" },
    { text: "Freya is at the crates, and she has not touched a bottle since the singing. Hedda has noticed. Hedda keeps touching Freya's forehead, as if water might be a fever." },
    { say: "freya", text: "\"Dance with me. I am very good, and you will be adequate, and that is an excellent ratio.\"" },
    { text: "She leads, frankly and without hurry, close enough that you can feel her laughing. She is very good. You are, by a generous measure, adequate." },
    LEARN("freya_like_8"),
    // abgelehnt oder Freunde: nur ein Tanz. Vor diesem Tanz (Tag 5, ~20:10) sind höchstens Freya-Besuch 1 und 2 möglich (Tag 2
    // und 4; Tag 3 ist Truth or Dare): erreichbar ist hier nur freya_no_kiss. freya_declined/freya_friends (Besuch 3) und
    // freya_slept („again“): unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert).
    // freya_ended (Rowan hat es beendet, freya_end in 41-freya-evenings.js; ab Tag 4 mit offener Kandidatin möglich): ebenso nur ein Tanz
    { when: (s) => !!(s.flags.freya_declined || s.flags.freya_friends || s.flags.freya_no_kiss || s.flags.freya_ended), jump: "friends" },
    { when: F("freya_slept"), jump: "again" },
    { when: (s) => !KNOWS(s, "freya_x_asks_first"), say: "freya", text: "\"I switched to water at the second song. On purpose. Ask me why.\"" },
    { when: (s) => !KNOWS(s, "freya_x_asks_first"), say: "rowan", text: "\"Why?\"" },
    { when: (s) => !KNOWS(s, "freya_x_asks_first"), say: "freya", text: "\"Because I have a rule. I ask sober, and only people who are sober. So.\" Level, and no grin at all." },
    { when: (s) => KNOWS(s, "freya_x_asks_first"), say: "freya", text: "\"I switched to water at the second song. You know my rule: I ask sober, and only people who are sober. So.\" Level, and no grin at all." },
    LEARN("freya_x_asks_first"),
    { say: "freya", text: "\"Come to bungalow 2 tonight, after the embers. Not to the step, Rowan. To the door. Hedda and Trixie are doing the moths until dawn.\"" },
    { when: (s) => !KNOWS(s, "freya_x_no_love_story"), say: "freya", text: "\"And so it is said before and not after: no love story. A good night, and coffee in the morning. That is the whole offer, and no is a perfectly good word.\"" },
    { when: (s) => KNOWS(s, "freya_x_no_love_story"), say: "freya", text: "\"The terms are the ones I gave you on the step: no love story. A good night, and coffee in the morning. And no is still a perfectly good word.\"" },
    LEARN("freya_x_no_love_story"),
    WITNESS(["rowan", "freya"], "freya_x_mixer_invite"),
    { choice: [
      { text: "\"Yes. After the embers.\"", steps: [
        ME("\"Yes. After the embers.\""),
        { say: "freya", text: "\"Good.\" And there is the grin, all of it, at last. \"Then I shall be the sober one at this fire. People will talk. Let them; it is good for their lungs.\"" },
        { flag: "bf_freya_invite" }, { flag: "freya_invited" },
        NOTE("freya", "At the mixer she switched to water so that she could ask him, sober, to her door after the embers. He said yes.") ] },
      { text: "\"Not tonight. But I'm glad you asked.\"", steps: [
        ME("\"Not tonight. But I'm glad you asked.\""),
        { say: "freya", text: "\"Then not tonight.\" As easily as the weather. \"The offer keeps. It is not milk.\"" },
        { flag: "freya_invited" }, { flag: "freya_v2" }, { flag: "freya_not_yet" },
        NOTE("freya", "Says her offer keeps: \"It is not milk.\""),
        AFF("freya", 1, "Said not tonight, kindly") ] },
      { text: "\"I don't think I want that. But I liked the dance.\"", steps: [
        ME("\"I don't think I want that. But I liked the dance.\""),
        { say: "freya", text: "\"Then we had a dance. That is plenty.\" No pause at all. \"A plain no is a compliment, Rowan. Most people give me a maybe and an early start.\"" },
        { flag: "freya_invited" }, { flag: "freya_v2" }, { flag: "freya_declined" },
        LEARN("freya_like_1"),
        AFF("freya", 2, "Gave her a real answer") ] }
    ] },
    { end: true },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert): freya_slept gibt es frühestens in der Nacht nach dem Mixer
    { label: "again" },
    { say: "freya", text: "\"I have been on water since the second song. You know why.\" Low, under the music. \"My door is open tonight, as it always is. I only say it out loud because I like saying it.\"" },
    { choice: [
      { text: "\"After the embers, then.\"", steps: [
        ME("\"After the embers, then.\""),
        { say: "freya", text: "\"After the embers.\" She lets go of you exactly on the last beat, and walks back to her crate as if nothing had been said." },
        { flag: "bf_freya_invite" } ] },
      { text: "\"Not tonight.\"", steps: [
        ME("\"Not tonight.\""),
        { say: "freya", text: "\"Not tonight.\" Easily. \"Then dance with somebody else, and let me watch. That is nearly as good.\"" } ] }
    ] },
    { end: true },
    { label: "friends" },
    { say: "freya", text: "\"Friend Rowan.\" She spins you, and catches you, and spins you back. \"You dance like a wardrobe being moved, and I mean it fondly.\"" },
    AFF("freya", 1, "Danced with me")
  ]
});

// ── Nach der Glut: mit Freya die Reihe hinauf (aus bf_embers, nur nach angenommener Einladung) ──
scene("bf_freya_door", {
  steps: [
    { show: "freya" },
    { goto: "commons_beach", travel: 3 },
    { text: "Freya walks up the row beside you, perfectly straight, carrying her shoes. Behind you the embers; ahead, somewhere along the beach, the moth sheet glows like a small cinema." },
    { text: "At the steps of bungalow 2 she sits down for exactly one breath, out of habit, and looks at the cove." },
    { run: (s) => { s.flags.freya_v1 = true; s.flags.freya_v2 = true; s.flags.freya_invited = true; s.vars.freya_visits = (s.vars.freya_visits || 0) + 1; s.vars.freya_day = s.day; } },
    WITNESS(["hedda", "trixie"], "freya_x_flirting_rowan"),
    { scene: "freya_night" }
  ]
});

// ── Ereignisse ──
// Dates zuerst (vor die Mixer-Beats, damit sie zur selben Zeit Vorrang haben)
W.events.unshift(
  { id: "date_inya", scene: "date_inya", day: 5, from: "10:00", to: "15:00", when: AND(DATE("inya"), NF("date_inya_met")) },
  { id: "date_marit", scene: "date_marit", day: 5, from: "14:30", to: "17:30", when: AND(DATE("marit"), NF("date_marit_met")) },
  { id: "date_pippa", scene: "date_pippa", day: 5, from: "16:15", to: "17:30", when: AND(DATE("pippa"), NF("date_pippa_met")) },
  { id: "date_fiona", scene: "date_fiona", day: 5, from: "18:50", to: "19:45", when: AND(DATE("fiona"), NF("date_fiona_met")) },
  { id: "date_marit_dune", scene: "date_marit_dune", day: 5, from: "19:10", to: "19:40", when: AND(DATE("marit"), F("date_marit_met"), NF("bf_crowd_done")) }
);
// Der Tanz vor den Duellen (die rücken dann auf etwa 20:45)
{
  const i = W.events.findIndex(e => e && e.id === "bf_duels");
  W.events.splice(i < 0 ? W.events.length : i, 0,
    { id: "bf_dance", scene: "bf_dance", day: 5, at: "bonfire_pit", from: "20:05", to: "20:45",
      when: (s) => !s.flags.bf_dance_done && (!!s.flags.bf_song_done || s.minutes >= HM(20, 15)) });
}

})(defineWorld, defineScene);
