<script>/* 46e-breakfast.js */
// FRÜHSTÜCKE TAG 3–5 (Wochentagsregel, academy/writing/WEEKDAYS.md §3). Tag 2 steht in 46-day2-breakfast.js.
// Jede Szene: Mamas Küche (Bungalow 1), 07:10 bis 07:45, danach ein Endort (endAt) vor Bungalow 1 auf der Reihe (commons_beach);
// die freie Stunde bis zur Glocke um 08:55 gehört dem Spieler. Kein eigenes „Frühstück erledigt“-Flag: das Tageslauf-Modul
// (46c-weekday.js) hängt die Szenen als Registry-Eintrag `breakfast: "bf_<tag>"` ein.
//   bf_3 (Mittwoch): Rally-Nachlese, Club-Fair-Pläne, Sitzplatzwahl für Lore & History, Freddie als Besucherin; Fionas Einladungen
//         werden nur angeteasert (die Einladung selbst kommt nach dem Frühstück, tod_invite_hook).
//         Setzt: bf3_seat (nathan|rana|free), bf3_club (open|nathan|none). Liest: rally (rank), bt_practice_seen, tf_stage.
//   bf_4 (Donnerstag): der Morgen nach Truth or Dare (Regel Eins: „Was am Feuer gesagt wird, bleibt dort“), Mamas Teller für Fiona,
//         Eloise als Besucherin, Teobalts Holzliste für den Mixer. Setzt: bf4_fiona (kind|blurted|silent), bf4_wood (yes|other|no).
//         Liest: tod_attended, STORY.romance.candidate, jessica_card_got.
//   bf_5 (Freitag): Ende der ersten Woche, Mamas „one good thing“-Runde, Servietten für Chucks Kurs, der Mixer heute Abend; die
//         Date-Partnerin (STORY.romance.route) sitzt am Tisch, wenn sie in den Commons wohnt. Setzt: bf5_good (table|rally|nathan|later),
//         bf5_mixer (keen|food|nathan). Liest: romance_route, bf4_wood, tf_stage.
// Besucher: Freddie (Tag 3), Eloise (Tag 4); höchstens einer je Frühstück. Abwesende sind begründet (Baylee isst um halb fünf,
// Dmitri schläft nach seiner Nacht, Viktor ist unterwegs, Tomi arbeitet am Mixer).
(function (world, scene) {
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AT = (t) => ({ run: (s) => { if (s.minutes < HM(t)) s.minutes = HM(t); } });
const MT = (id) => (s) => !!s.flags["met_" + id];
const NMT = (id) => (s) => !s.flags["met_" + id];
const RK = (a, b) => (s) => { const r = (s.rally && s.rally.rank) || 99; return r >= a && r <= b; };
const TFS = (n) => (s) => ((s.vars || {}).tf_stage || 0) >= n;
const CAND = () => (STORY.romance && STORY.romance.candidate) ? STORY.romance : { candidate: () => null, route: () => null };
const IS_CAND = (id) => (s) => CAND().candidate(s) === id;
const IS_ROUTE = (id) => (s) => CAND().route(s) === id;
const ONE = (f) => (s) => !!f(s);

// ═══════════════════════════ Tag 3: Mittwoch ═══════════════════════════
const AT3 = ["rowan", "odalys", "nathan", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "viktor", "tomi", "ed", "sammy", "tobias"];
scene("bf_3", {
  background: "commons_kitchen",
  endAt: "commons_beach",
  steps: [
    { music: "friends" },
    AT("07:10"),
    N("Wednesday, ten past seven. Bungalow one smells of plantain and strong coffee, and somebody has pinned Petra's printed rally sheet to the cupboard door beside Mama's calendar. Somebody else has added a thumbprint of grease."),
    SAY("odalys", "\"Sit! Yesterday the whole island fed you with marbles and brass tokens. Today it is plates. Eat first, brag after!\""),
    // Wer fehlt: Baylee (isst um halb fünf), Dmitri (hat um drei Uhr nachts gegessen)
    N("There is a mug at your place already, steaming, handle turned your way. On the bench beside it sits a dent in the cushion, the shape of a straw hat."),
    SAY("odalys", "\"Baylee ate at half past four and is on your porch with a hammer and a chair. Dmitri ate at three, and wrote me a note about it.\" She holds it up. It says, in very small letters: THANK YOU. IT WAS GOOD. DO NOT WAKE ME."),
    // Rally-Nachlese, je nach Platz
    { when: RK(1, 1), say: "tomi", text: "\"Eleven to one.\" The book is open on the jam, and Tomi is not enjoying it. \"One customer in the whole bungalow. One. He bet a Smug Coin, and now I owe him eleven, and a lecture about pencils.\"" },
    { when: RK(1, 1), say: "nathan", text: "\"I bought a PENCIL! A good one!\" He holds it up. \"The eraser doesn't smear! Rowan, it's your pencil too, in a spiritual way!\"" },
    { when: (s) => !RK(1, 1)(s), say: "tomi", text: "\"Eleven to one on the Herrings, and one customer in the whole bungalow.\" Tomi shuts the book with a small, proud click. \"A Smug Coin, free and clear. I love a loyal customer.\"" },
    { when: (s) => !RK(1, 1)(s), say: "nathan", text: "\"Worth it!\" He is beaming. \"It was the best coin I ever lost! I'd lose it again! Rowan, you were the right horse, it's just a very big race!\"" },
    WITNESS(AT3, "nathan_x_bet_herrings"),
    { when: (s) => !!(s.flags && s.flags.bt_practice_seen), say: "rana", text: "\"You were in the gray rows yesterday. In the Arena.\" She is looking at her sheet, not at you. \"Five turns. Dom Achterberg was ahead for five turns, and still lost. Don't tell me that's luck.\"" },
    { when: (s) => !!(s.flags && s.flags.bt_practice_seen), say: "inya", text: "\"It wasn't luck.\" She doesn't look up from her toast. \"Whoever she is, I want a game with her. Before you do. Before Nathan does.\"" },
    SAY("inya", "\"Gulls.\" She folds the sheet to her team's line. \"I'm still arguing with Station Seven in my head.\" \"Eberhart apologized to the marble. Twice. In full sentences.\""),
    // Besucherin: Freddie, mit nassen Haaren
    N("The front door opens without a knock, and a girl walks in straight off the water, goggles pushed up into dripping hair and a towel round her neck, leaving wet footprints down the boards. She goes straight to the end of the bench and sits in Dmitri's place."),
    { when: NMT("freddie"), say: "freddie", alias: "Girl with the goggles", text: "\"Is this where the plantain is? I swam all the way round and nobody told me where the plantain was.\"" },
    { when: MT("freddie"), say: "freddie", text: "\"Is this where the plantain is? I swam all the way round and nobody told me where the plantain was.\"" },
    SAY("odalys", "\"Round what?\""),
    SAY("freddie", "\"The island.\" She takes two plantain and a roll. \"Three hours and a bit. There's a place on the north side where the water turns sort of green and everything looks at you.\""),
    { when: NMT("freddie"), ...MET("freddie", "Freddie Camara") },
    { when: (s) => !(STORY.haunting && STORY.haunting.after(s)), say: "hedda", text: "\"Seven gulls on the roof.\" Hedda doesn't look up from her cup. \"Eight. One of them has been standing there since ten to seven.\"" },
    { when: (s) => !!(STORY.haunting && STORY.haunting.after(s)), say: "hedda", text: "\"Seven gulls on the roof.\" Hedda is looking at her cup, not the window. \"Seven. One of them has moved.\"" },
    { when: (s) => !!(STORY.haunting && STORY.haunting.after(s)), scene: "haunt_ask" },
    { when: TFS(1), say: "freddie", text: "\"Nobody was at the pier this time. Yesterday, somebody wrote me down. Nine minutes six seconds.\" She chews. \"Nobody's ever written me down before. I'm not sure what you do about that.\"" },
    { when: (s) => !TFS(1)(s), say: "freddie", text: "\"And there's a man with a clipboard on the Commons end who keeps looking at the water, like it owes him something.\"" },
    LEARN("freddie_x_swam_round"),
    SAY("odalys", "\"You are not Commons.\" The spoon points at the puddle. \"You are fed anyway. Next time, knock, and wring the hair out on the step.\""),
    SAY("freddie", "\"I'm Commons-adjacent! I'm the beach!\""),
    // Fresh gag: Ed's Rally-Wunde
    N("Ed arrives with a bandage across his left palm, as proudly as a medal."),
    SAY("ed", "\"It's nothing. A crab. At Wharf Four, a really determined crab.\" He tilts the hand to the light. \"Nobody warned me crabs would be a feature of the Rally.\""),
    SAY("livvie", "\"Sit. Give it here.\" She rewraps it before he has finished sitting down. She has a roll of fresh gauze in her pocket and doesn't say why."),
    // Hedda und die Gründerin
    N("At the middle of the table Trixie has pushed her plate aside and is drawing on the back of a rally sheet with a pencil stub."),
    SAY("trixie", "\"I'm founding a club! The Club Fair is today, so I have until half past two!\""),
    SAY("hedda", "\"A club needs a charter, a treasurer and a quorum.\""),
    SAY("trixie", "\"What's a quorum?\""),
    SAY("hedda", "\"Enough people.\""),
    SAY("trixie", "\"Okay. Livvie, Nathan, you, and you!\" The pencil lands on Hedda, then on you. \"You're the treasurer. You're the person who has a coin. Rowan has a coin. Rowan, do you have a coin?\""),
    { when: (s) => !(STORY.haunting && STORY.haunting.after(s)), say: "hedda", text: "\"I'm not the treasurer. But I'll draft the charter.\" She says it very fast, and takes the pencil." },
    { when: (s) => !!(STORY.haunting && STORY.haunting.after(s)), say: "hedda", text: "\"I'm not the treasurer. But I'll draft the charter.\" It comes out a shade slower than usual. She takes the pencil and, for once, forgets to sharpen it." },
    WITNESS(AT3, "hedda_x_club_charter"),
    // Maisie und Tobias: Päckchen von zu Hause
    N("Maisie lifts the lid of a battered biscuit tin by her elbow, and a smell of ginger and treacle rolls over the table."),
    SAY("maisie", "\"Parcel from me dad, love. Parkin. It's four days old, and it's champion. Mind, I'm not sharing it with the whole row.\""),
    SAY("tobias", "\"You was going to give me one, weren't you? You never said, but you was.\""),
    SAY("maisie", "\"Aye, I were. Sit down, you daft lump. Two. An' no more till Friday.\""),
    SAY("tobias", "\"Dead easy.\" He takes one and puts the other in his coat pocket. \"Cheers.\""),
    WITNESS(AT3, "maisie_x_parkin_tin"),
    // Viktor und der Fall der Murmel
    N("At the end of the bench Viktor has a sketchbook open beside his plate. On the page is the table, drawn from the corner, with every person at it in exactly the right place."),
    SAY("viktor", "\"Mm.\" He turns the book a few degrees so you can see. \"The Case of the Thirty-Nine Marbles.\""),
    SAY("viktor", "\"Forty were issued at the Square. Thirty-nine came back. Whoever has the missing one has it in a breast pocket. Left side. It clicks when they lean.\""),
    N("Tomi leans back to look at the ceiling. Something clicks against his buttons."),
    SAY("tomi", "\"I'd like it noted that I was never near the Square at the time.\""),
    SAY("odalys", "\"Tomi.\""),
    SAY("tomi", "\"I'd like it noted.\" He puts the marble on the table. It is a lava-glass black, polished like a pond. \"It was an advance on Wednesday's tokens.\""),
    LEARN("viktor_x_marble_case"),
    WITNESS(AT3, "tomi_x_the_lava_marble"),
    // Leona, Sammy, Fiona
    N("Leona is reading with the book propped on the butter dish. Sammy sits one seat down from her, at an angle, so that the whole of Fiona's side of the table is in the corner of his eye."),
    SAY("leona", "\"You're sitting at an angle.\""),
    SAY("sammy", "\"It's for the light.\""),
    SAY("leona", "\"Which window is the light coming through?\""),
    SAY("sammy", "\"…\" He considers the question for a long time. \"It's moving.\""),
    N("Fiona has a stack of stiff cards beside her saucer, black-edged, face-down. She slides the top one an inch under the saucer when your eyes pass over it."),
    SAY("fiona", "\"I have letters to deliver today.\" She sips. \"They are not bills.\""),
    SAY("leona", "\"Black ink means a party or a murder.\""),
    SAY("fiona", "\"Both are on offer.\""),
    N("She turns the top card over, reads the name on the back once, and sends it down the table, hand to hand. Then another, and another: Hedda, Leona, Maisie, Tobias, Inya, Freya, and last, with a small bow, Sammy. Seven cards, picked from a stack that is plainly meant to go further."),
    SAY("hedda", "\"'Candor required. Refusals honored. Adults only.'\" She has read it once, and has already filed it."),
    SAY("maisie", "\"Black wax, love. That'll be either a wedding or a funeral.\""),
    SAY("tobias", "\"I ain't done nothing.\" He turns it over twice. \"Have I?\""),
    SAY("nathan", "\"Is one of those for ME?! I'm very good with secrets! I have never told a secret in my life! Except the ones I've told!\""),
    SAY("fiona", "\"I have chosen my company with some care, Nathan. A card is not a right.\" It is said kindly, and she does not lift the saucer. \"You are a delight. You are also a town crier. These went to people who can keep a quiet.\""),
    SAY("nathan", "\"…That's the nicest way anybody's ever called me loud.\""),
    N("Outside the open window a spoon scrapes the last of a jam jar, and stops. A tuft of flame-orange hair sinks below the sill."),
    SAY("fiona", "\"Rowan Vance. Yours I shall bring in person.\" She slides the rest of the stack back under the saucer. \"It is that sort of letter. And the others I shall carry out on the row.\""),
    LEARN("fiona_x_black_cards"),
    // Wahl 1: Wo sitzt man in Lore & History?
    SAY("nathan", "\"Lore and History! Nine o'clock, the Lecture Hall! Professor Ashdown calls names!\" He lowers his voice to a stage whisper. \"What if I'm called and I forget my own?\""),
    SAY("hedda", "\"It will be on the sheet in front of you.\""),
    SAY("nathan", "\"Where are you all sitting?!\""),
    { choice: [
      { text: "\"Back row. With you and Baylee.\"", hint: "Your roommates", steps: [
        ME("\"Back row. With you and Baylee.\""),
        SAY("nathan", "\"BACK ROW! Where the exits are!\" He rubs both hands together. \"I'll tell Baylee. He'll say yup.\""),
        { flag: "bf3_seat_nathan" },
        AFF("nathan", 1, "Saved him a seat") ] },
      { text: "Ask Rana where she's sitting.", hint: "Careful", steps: [
        ME("\"Where are you sitting, Rana?\""),
        SAY("rana", "\"…Second row. Left.\" She finally looks at you. \"Nobody sits second row, left. It's why I chose it.\""),
        ME("\"Then it's free.\""),
        SAY("rana", "\"Don't talk during.\" She goes back to her notes. She does not say no."),
        { flag: "bf3_seat_rana" },
        AFF("rana", 1, "Asked where she sits") ] },
      { text: "\"Wherever there's a seat.\"", steps: [
        ME("\"Wherever there's a seat.\""),
        SAY("hedda", "\"That is not a plan.\""),
        SAY("nathan", "\"It's a PHILOSOPHY!\""),
        { flag: "bf3_seat_free" } ] }
    ] },
    AT("07:35"),
    // Wahl 2: Mama fragt nach der Club Fair
    N("The spoon taps the rim of a pan, twice, and the table goes quiet the way a classroom does."),
    SAY("odalys", "\"This afternoon they put a fair on the Quad. A man with a banner tells you the whole island is a club. You are new; you join one thing.\" She points the spoon at you. \"One. Not nothing. Not everything.\""),
    SAY("odalys", "\"Mijo. What will it be?\""),
    { choice: [
      { text: "\"I'll see what's on the tables first.\"", hint: "Open", steps: [
        ME("\"I'll see what's on the tables first.\""),
        SAY("odalys", "\"Good. Eyes open, and a full stomach. A boy who decides hungry joins the wrong thing.\""),
        { flag: "bf3_club_open" } ] },
      { text: "\"Whatever Nathan joins.\"", hint: "Your roommate", steps: [
        ME("\"Whatever Nathan joins.\""),
        SAY("nathan", "\"I'M JOINING EVERYTHING!\""),
        SAY("odalys", "\"Nathan. One thing.\""),
        SAY("nathan", "\"…One thing, at a time, at the fair.\" He writes it on his hand. It's already full."),
        { flag: "bf3_club_nathan" },
        AFF("nathan", 1, "Said he'd follow him anywhere") ] },
      { text: "\"Maybe nothing, yet.\"", steps: [
        ME("\"Maybe nothing, yet.\""),
        SAY("odalys", "\"Nothing is also a thing.\" The spoon lowers. \"But nothing doesn't bring a plate back to my kitchen. You will come back and tell me what you saw, yes?\""),
        N("It does not sound like a request."),
        { flag: "bf3_club_none" } ] }
    ] },
    AT("07:40"),
    // Der Tag
    SAY("odalys", "\"Lecture Hall at nine. They ring the bell five minutes before.\" She counts heads with the spoon, lips moving. \"Out! All of you! Plates in the sink!\""),
    LEARN("odalys_x_club_fair_one"),
    AT("07:45"),
    N("Plates clatter, the screen door bangs, and the row takes you back out into the sun. You have a good hour before the bell. The boardwalk in front of bungalow one is yours until then.")
  ]
});

// ═══════════════════════════ Tag 4: Donnerstag ═══════════════════════════
const AT4 = ["rowan", "odalys", "nathan", "baylee", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "tomi", "ed", "sammy", "tobias", "dmitri"];
scene("bf_4", {
  background: "commons_kitchen",
  endAt: "commons_beach",
  steps: [
    { music: "friends" },
    AT("07:10"),
    N("The kitchen is quiet in a way it has not been yet: cups, forks, and the kind of silence you get at a table where half of the people were somewhere else at midnight. Even the radio has been turned down to a mumble."),
    SAY("odalys", "\"Sit.\" She doesn't shout it. \"Some of you have sand in the cuffs. I found it on the floor at one in the morning. I don't ask. I count jars.\""),
    SAY("odalys", "\"Nine jars from my pantry. They were on the beach. They come back washed.\""),
    // „Maybe nothing, yet“ (bf_3): Mama wollte wissen, was Rowan auf der Club Fair gesehen hat
    { when: (s) => !!s.flags.bf3_club_none, say: "odalys", text: "\"Mijo. Trixie talks to me about this fair for an hour. From you I have nothing.\" A corn cake lands on your plate. \"You said you would come and tell me. So.\"" },
    { when: (s) => !!s.flags.bf3_club_none, choice: [
      { text: "\"I'm still thinking about it.\"", steps: [
        ME("\"I'm still thinking about it.\""),
        SAY("odalys", "\"Good. Thinking is a thing.\" The spoon taps your plate. \"But you think here, where I can see it.\"") ] },
      { text: "\"I haven't got anything to tell you yet.\"", hint: "Honest", steps: [
        ME("\"I haven't got anything to tell you yet.\""),
        SAY("odalys", "\"And you say so, and you do not make up a story.\" A second corn cake. \"Next time you bring me one small thing. The color of a tablecloth. Anything.\""),
        AFF("odalys", 1, "Didn't make up a story for her") ] }
    ] },
    // Wer fehlt: Viktor (Nachtweg)
    SAY("odalys", "\"Viktor Hale left at six, in the dark, with a rope.\" She is knotting two corn cakes into a tea towel while she says it, hard, as if the towel had gone with him. \"Back by noon, he says. He says that every time.\""),
    // Baylee und die Kuh
    SAY("nathan", "\"BAYLEE TALKED TO A COW!\" He has his fork in the air like a flag. \"All night! I wasn't there for the fire thing, so I heard everything! He said 'not that gate'!\""),
    SAY("baylee", "\"Daisy.\" He turns a page of the paper. \"Her name's Daisy. Yup.\""),
    SAY("nathan", "\"There was a boy in a blanket and a note on the sill! In CAPITALS!\""),
    SAY("baylee", "\"Branden wants a rematch. He says he was tired.\" A pause. \"He was ten.\""),
    LEARN("baylee_x_daisy_sleep_talk"),
    WITNESS(AT4, "baylee_x_daisy_sleep_talk"),
    // Dmitri / Freya
    N("Dmitri has come in on time, which is the first of three surprises. The second is that he's awake. The third is that he's drinking tea instead of coffee, and offering it to Freya."),
    SAY("freya", "\"I was escorted home by a lighthouse.\" She takes the tea. \"I jumped into black water in front of everybody I now have to eat breakfast with, and was brought to my door by a boy with a thermos, who had checked that it was still there.\""),
    SAY("dmitri", "\"I was on my way anyway.\" He sits. His chair makes no sound. \"It's the night shift.\""),
    SAY("freya", "\"My dignity is perfectly fine, thank you. The water, however, was not.\""),
    // Regel eins: Trixie will wissen
    SAY("trixie", "\"What happened?! Who was there?! Who did he KISS?!\" She bounces on the bench, because nobody has told her, and everybody who knows has gone very quiet."),
    SAY("hedda", "\"Rule one.\""),
    SAY("maisie", "\"What's said at the fire stays at the fire, love. I'm not even saying who were there.\""),
    SAY("tobias", "\"I ain't saying nothing. I never was there.\" A beat. \"I was at the rock.\""),
    SAY("nathan", "\"You sat against a ROCK! Everyone said! With your back to it! Counting!\""),
    SAY("tobias", "\"It ain't a crime, that.\""),
    // Kandidatin-Reaktion
    { when: IS_CAND("inya"), text: "Inya has rebuilt the toast wall around her plate. It has a small window, now, and the window is at your end of the table." },
    { when: IS_CAND("inya"), say: "ed", text: "\"Inya. I didn't say a thing.\"" },
    { when: IS_CAND("inya"), say: "inya", text: "\"You were about to.\" She doesn't look up. She is not blushing. She is simply the color she is, on purpose." },
    { when: IS_CAND("fiona"), text: "Fiona does not look at you. Her saucer does, from a slight angle, and then she turns it a quarter, so the handle points your way." },
    { when: (s) => IS_CAND("marit")(s) || IS_CAND("pippa")(s), say: "maisie", text: "\"Mind, love, somebody'll be asking you to that bonfire before long. Don't look so shocked. A girl'd have to be blind.\"" },
    // Wahl 1: Fiona, am Morgen nach ihrem Geheimnis
    N("Fiona is across the table, in black, with her coffee between both hands. She has said nothing since you sat down. Nobody has asked her to."),
    SAY("odalys", "\"Fiona.\" Mama sets down a plate in front of her without being asked. Two corn cakes, with the cheese folded inside, still steaming. \"Eat.\""),
    SAY("fiona", "\"…\" She looks at it for a long time. \"Where I come from, that is what you give someone who has been away.\""),
    SAY("odalys", "\"Then you have been away.\" Mama goes back to the stove. She doesn't turn round. \"Welcome back.\""),
    SAY("fiona", "\"Thank you, Mama.\" It comes out smaller than she intended."),
    { when: (s) => !!s.flags.tod_attended, choice: [
      { text: "Quietly pass her the sugar. \"Anytime you want the circle again, I'm there.\"", hint: "Kind", steps: [
        N("You pass the sugar. It is a very small gesture, and you say it so quietly that only she hears."),
        SAY("fiona", "\"…Rowan Vance.\" Not unkindly. \"You may have noticed I don't take sugar.\" She takes a lump anyway, and holds it in her fist for a moment, like a stone."),
        { flag: "bf4_fiona_kind" },
        AFF("fiona", 1, "Was gentle about the circle") ] },
      { text: "\"So you miss home. Anyone else ever told you that?\"", hint: "Share it", steps: [
        ME("\"So you miss home. Did Nathan know that?\""),
        SAY("nathan", "\"I wasn't THERE!\" Nathan lights up like a lamp. \"Who's homesick?! Is it me? I'm a little homesick! Hedda, are you…\""),
        SAY("fiona", "\"Rule one, Rowan Vance.\" She doesn't raise her voice. The cup, however, goes down very exactly on its saucer. \"At the fire. Not in the kitchen.\""),
        SAY("hedda", "\"Rule one.\""),
        SAY("freya", "\"Oh, Rowan.\" She sips her tea. \"What a thing to do before eight o'clock.\""),
        { flag: "bf4_fiona_blurted" },
        AFF("fiona", -2, "Repeated her secret over breakfast"),
        FEEL("fiona", "rowan", -1, "Repeated what was said at the fire") ] },
      { text: "Say nothing. Put a bit of cheese from your own plate on hers.", steps: [
        N("You slide the cheese across. Fiona watches it arrive, and says nothing either. After a moment, she eats it."),
        SAY("sammy", "\"…\" He looks at her plate, then at his own, and then, with great care, at the ceiling."),
        { flag: "bf4_fiona_silent" },
        AFF("fiona", 1, "Shared his breakfast without making a thing of it") ] }
    ] },
    { when: (s) => !s.flags.tod_attended, text: "You nod at her across the table. She nods back, once, as if something has been settled. Nobody asks what." },
    AT("07:25"),
    // Eloise besucht
    N("A knock on the open door, very polite, three taps, as if the door might be asleep. A girl in a paint-stiff smock leans in, and does not seem to know she has been seen."),
    { when: NMT("eloise"), say: "eloise", alias: "Girl in the paint-stiff smock", text: "\"Hello. Sorry. The wall in here is the yellow I wanted, at half past seven. It's only that color until the sun gets over the laundry. May I look at it?\"" },
    { when: MT("eloise"), say: "eloise", text: "\"Hello. Sorry. The wall in here is the yellow I wanted, at half past seven. It's only that color until the sun gets over the laundry. May I look at it?\"" },
    { when: NMT("eloise"), ...MET("eloise", "Eloise Lafayette") },
    SAY("odalys", "\"Look. Eat. In that order.\""),
    SAY("eloise", "\"Wednesday,\" she tells the wall, contentedly, as if it had asked."),
    SAY("nathan", "\"It's Thursday!\""),
    SAY("eloise", "\"Oh.\" She takes the plate and sits down on the nearest chair, which is Fiona's neighbor. \"That explains the light.\""),
    N("She studies Fiona for a moment, without any shame."),
    SAY("eloise", "\"You have blue under your eyes, with a bit of brown in it.\" She nods to herself. \"You've been somewhere cold. That's a good blue.\""),
    SAY("fiona", "\"…It's a gift,\" says Fiona, after a moment. \"From the circle.\""),
    LEARN("eloise_x_breakfast_light"),
    // Holzliste
    N("Beside Mama's calendar, a new sheet has been taped up overnight. It is in four colors of ink and has a column for everything."),
    SAY("odalys", "\"Teobalt Fullington of the Rare Hall,\" Mama says, \"has put a list on my door. At six this morning, with a ruler. It says: WOOD AT SIX.\""),
    SAY("hedda", "\"It has a column for volunteers.\" She has already read all of it. \"And a column for people who think they are volunteers.\""),
    SAY("odalys", "\"For the bonfire tomorrow, every house brings wood. The Commons bring the most, because we have the most chairs to burn.\" The spoon swings. \"Not the chairs.\""),
    SAY("tomi", "\"There's a friend price for hauling,\" Tomi begins, and Mama's spoon is already out, and he finishes with \"…which is free, because it's Mama.\""),
    { choice: [
      { text: "\"Put my name down for the wood.\"", hint: "Volunteer", steps: [
        ME("\"Put my name down. Wood at six.\""),
        SAY("odalys", "\"Good. Gloves in the shed. You will carry, not stand.\""),
        SAY("nathan", "\"I'LL CARRY TOO! I'm good at carrying! I carried four cases off a ferry!\""),
        { flag: "bf4_wood_yes" },
        TELL("teobalt", "rowan_x_wood_volunteer"),
        AFF("odalys", 1, "Volunteered for the bonfire wood") ] },
      { text: "\"I'll find something else to bring.\"", hint: "Your way", steps: [
        ME("\"I'll find something else to bring.\""),
        SAY("odalys", "\"Something that burns, or something that is eaten?\""),
        ME("\"Eaten.\""),
        SAY("odalys", "\"Then you will go to Livvie for a recipe, and I will say nothing about the chairs.\""),
        { flag: "bf4_wood_other" } ] },
      { text: "Keep your head down. Wood isn't your problem.", steps: [
        N("You become very interested in your plate. Nobody puts your name anywhere."),
        SAY("hedda", "\"I have noted your absence in the volunteer column.\""),
        { flag: "bf4_wood_no" } ] }
    ] },
    // Unterricht und Kalender
    SAY("rana", "\"Tempo and Resource, nine. Professor Santángel.\" She has it on a card already. \"Tempo's the part where you lose if you're slow. Resource is where you lose if you're fast.\""),
    SAY("hedda", "\"Rules and Judging at half past twelve. Ms. Kirishima.\" She says it like a prayer, and takes a very small bite. \"The rubric is eleven pages.\""),
    { when: (s) => !!s.flags.jessica_card_got, say: "nathan", text: "\"You got a card! On cream paper! In my bungalow! Who's Jessica, and why does she have a Thursday?!\"" },
    { when: (s) => !!s.flags.jessica_card_got, think: "Tea at four on the Spectral Terrace. Somebody has to bring the manners." },
    { when: (s) => !!s.flags.tod_pippa_golden_hour, think: "Six o'clock today, with the light going gold on somebody's camera. And that question I haven't been asked yet." },
    AT("07:40"),
    SAY("odalys", "\"Plates. Sink.\" She taps the rim of the pan. \"Nobody goes up the hill with a face like that. Fix the face. Then go.\""),
    LEARN("teobalt_x_wood_list"),
    AT("07:45"),
    N("Nobody hurries. They leave in ones and twos, squinting, some of them with the cup still in their hand. You end up on the boardwalk in front of bungalow one, in very bright sun, with a good hour before the bell.")
  ]
});

// ═══════════════════════════ Tag 5: Freitag ═══════════════════════════
const AT5 = ["rowan", "odalys", "nathan", "baylee", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "viktor", "ed", "sammy", "tobias", "dmitri"];
scene("bf_5", {
  background: "commons_kitchen",
  endAt: "commons_beach",
  steps: [
    { music: "friends" },
    AT("07:10"),
    N("You can smell Friday from the boardwalk: cinnamon in the corn cakes, and something in the coffee that is not usually in the coffee. Inside, the table is louder at both ends than it has been all week."),
    SAY("odalys", "\"Sit! Everyone! It is Friday! In my kitchen, on Fridays, we say one good thing. One. From this week. And the spoon listens.\""),
    // Wer fehlt: Tomi
    SAY("odalys", "\"Tomi ate standing, at six, and left with a clipboard. He says the bonfire will not run itself.\" She sniffs. \"Nobody ever told him that.\""),
    // Dmitri ist wach
    SAY("dmitri", "\"It's Friday, and I'm awake.\" He looks at his mug as if it had made a promise. \"I haven't actually been to bed.\""),
    // Servietten (Chuck)
    N("Mama sets down a stack of paper napkins by your plate, about fifty, folded, with a rubber band round them. Everybody else gets one."),
    SAY("odalys", "\"For Card Design. Mr. Kaboom has taught on my napkins for twelve years, and not once has he paid for one.\" The spoon points at the stack. \"Take. Use. Return the good ones.\""),
    SAY("hedda", "\"The syllabus says 'bring something to draw on'.\" She frowns at the stack. \"It did not say 'a napkin'.\""),
    SAY("trixie", "\"A beetle! Cost one! With a sword!\" She is already drawing it, on the first napkin, with a pencil stub."),
    LEARN("odalys_x_chuck_napkins"),
    // Die Datepartnerin
    { when: IS_ROUTE("inya"), text: "Inya is sitting very straight. Her knee is going under the table like a sewing machine, and the toast wall is, for the first time, down." },
    { when: IS_ROUTE("inya"), say: "inya", text: "\"I have a list.\" She slides a folded sheet into her pocket, fast. \"Don't ask what's on it.\"" },
    { when: IS_ROUTE("inya"), say: "ed", text: "\"Is it a list for tonight?\"" },
    { when: IS_ROUTE("inya"), say: "inya", text: "\"It's a list for after Practicum.\" She turns to you, and she means it. \"Don't plan anything. I've planned everything. Surprise is an ambush with manners.\"" },
    { when: IS_ROUTE("fiona"), say: "fiona", text: "\"Dusk.\" She says it to her cup. \"Tonight. I'll find you. Wear shoes you can lose.\"" },
    { when: IS_ROUTE("fiona"), say: "leona", text: "\"A cliff path. At dusk. With a girl in black.\" She turns a page. \"I give it four chapters.\"" },
    { when: IS_ROUTE("fiona"), say: "sammy", text: "\"I'll be at the fire.\" He says it to the toast. \"Not near. At.\"" },
    { when: IS_ROUTE("marit"), say: "maisie", text: "\"There's hammering at the Little Theatre since six, love. I heard it from the boardwalk. Somebody's rehearsing for a very particular audience.\"" },
    { when: IS_ROUTE("pippa"), say: "trixie", text: "\"Pippa's been photographing the sea since BEFORE sunrise!\" She says it with great pride. \"For the LIGHT. She says it's practice.\"" },
    { when: (s) => !CAND().route(s), say: "nathan", text: "\"Rowan, the Mixer is TONIGHT.\" He has a diagram, drawn on the back of a place mat, with zones. \"I've done a floor plan! A dance area! A snack area! An area for people who want to be near an area!\"" },
    // Wahl 1: Mamas "one good thing"
    SAY("odalys", "\"Now. Good things. Fast, before the corn cakes cool.\""),
    SAY("hedda", "\"No fires since Monday.\""),
    SAY("maisie", "\"A kettle that works, love, an' a tin from home.\""),
    SAY("ed", "\"Nothing broke that was mine.\""),
    SAY("livvie", "\"Nobody went to bed hungry. I checked.\""),
    SAY("rana", "\"…Wednesday.\" It's all she says. Nobody asks what happened on Wednesday."),
    SAY("tobias", "\"There's dinner on the table, ain't there? Every night. Don't make a thing of it.\""),
    SAY("trixie", "\"Everything!\""),
    SAY("freya", "\"Somebody laughed in my hall at eleven at night. Out loud. On purpose.\""),
    SAY("odalys", "\"Mijo.\" The spoon finds you. \"And you?\""),
    { choice: [
      { text: "\"This table.\"", hint: "Honest", steps: [
        ME("\"This table.\""),
        SAY("odalys", "\"…Good.\" She turns away from you at once, to the stove, which is how you know it landed. \"Eat.\""),
        { flag: "bf5_good_table" },
        AFF("odalys", 1, "Named her table as the best part of the week") ] },
      { text: "\"The Rally. Even the part where we got lost.\"", hint: "Cocky", steps: [
        ME("\"The Rally. Even the part where we got lost.\""),
        SAY("inya", "\"Nobody got lost. We chose a longer route.\" She says it as if it had been in the plan."),
        SAY("nathan", "\"We were lost, Inya!\""),
        SAY("inya", "\"We were TACTICAL.\""),
        { flag: "bf5_good_rally" } ] },
      { text: "\"Nathan, every morning.\"", hint: "Your roommate", steps: [
        ME("\"Nathan. He wakes me up every morning. I didn't know I needed that.\""),
        SAY("nathan", "\"I do it with LOVE!\" He puts down his fork. He looks like he might cry, which, with Nathan, is a normal thing to do at breakfast."),
        { flag: "bf5_good_nathan" },
        AFF("nathan", 1, "Said something kind about him") ] },
      { text: "\"Ask me at dinner. The week isn't over.\"", hint: "Dry", steps: [
        ME("\"Ask me at dinner. The week isn't over.\""),
        SAY("odalys", "\"Friday still has twelve hours in it.\" She gives you the look of a woman who has seen forty years of boys. \"Good answer. I will ask.\""),
        { flag: "bf5_good_later" } ] }
    ] },
    AT("07:30"),
    // Baylee berichtet (Teobalt am Strand)
    { when: TFS(3), say: "baylee", text: "\"Beach at half past six. A man with a clipboard, a girl with a towel.\" He drinks his coffee. \"They were both wet by seven. I left them to it.\"" },
    { when: (s) => !TFS(3)(s), say: "baylee", text: "\"Beach. Half past six. Clipboard man.\" He drinks his coffee. \"No clipboard.\"" },
    // Viktor
    N("Viktor has the corner seat and a charcoal stick, and is drawing a stack of firewood from memory, with a ruler, on the back of a napkin."),
    SAY("leona", "\"Go on. Who's under it?\""),
    SAY("viktor", "\"Mm.\" He adds a log. \"Nobody. It's wood.\""),
    N("Leona keeps an eye on that napkin for the rest of breakfast, with growing suspicion."),
    // Wahl 2: Mixer-Haltung
    SAY("odalys", "\"And tonight!\" She slaps the spoon down. \"Wood at six. The fire at a quarter to seven. Everybody comes! Everybody dances! Even the ones who say they do not!\""),
    { when: (s) => (s.flags && s.flags.bf4_wood_yes), say: "hedda", text: "\"The volunteers are noted. In the right column.\"" },
    { when: (s) => !!(s.flags && s.flags.bf4_wood_no), say: "hedda", text: "\"The non-volunteers are noted, too. In the other right column.\"" },
    SAY("nathan", "\"Rowan! Are you EXCITED?!\""),
    { choice: [
      { text: "\"Honestly? Yes.\"", hint: "Honest", steps: [
        ME("\"Honestly? Yes. I am.\""),
        SAY("nathan", "\"HE SAID YES! I have a witness! Hedda, write it down!\""),
        SAY("hedda", "\"I'm already writing.\""),
        { flag: "bf5_mixer_keen" } ] },
      { text: "\"For the food, mainly.\"", hint: "Dry", steps: [
        ME("\"For the food, mainly.\""),
        SAY("odalys", "\"That is a respectable answer.\" She doesn't smile. She does something near it. \"I made forty pounds of food.\""),
        { flag: "bf5_mixer_food" } ] },
      { text: "\"Nathan's dancing first.\"", hint: "Deflect", steps: [
        ME("\"Nathan's dancing first.\""),
        SAY("nathan", "\"…\" Nathan goes pale, red, and a very light green, in that order. \"I'm dancing first. I'm dancing first. Baylee, I'm dancing first!\""),
        SAY("baylee", "\"Yup.\""),
        { flag: "bf5_mixer_nathan" },
        AFF("baylee", 1, "Quiet fellow feeling") ] }
    ] },
    AT("07:40"),
    // Abschluss
    SAY("odalys", "\"Plates, sink. The first bell is at twenty to nine, and today the whole week ends. Not the week. The first one.\""),
    LEARN("odalys_x_good_thing_friday"),
    WITNESS(AT5, "odalys_x_good_thing_friday"),
    AT("07:45"),
    N("Nobody gets up. It lasts about a minute, eighteen people not getting up, and then Baylee starts stacking plates and it is over. You take yours to the sink, and your napkins out to the boardwalk in front of bungalow one. A good hour before the bell.")
  ]
});
})(defineWorld, defineScene);
</script>
