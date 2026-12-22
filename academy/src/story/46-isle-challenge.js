<script>/* 46-isle-challenge.js */
// Herausfordern beim freien Erkunden vor den Placements (Tag 1, Insel, bis 13:30). Helfer CHAL/CHALLENGE in 05-helpers.js;
// die Option steht in isle_<id> (31–38, 40-island.js) bzw. in den Veranden-Hubs chat_row_b2/b4/b6.
// Annahme-Regeln, kurz: siehe Kopf jeder Szene. Strings in steps/win/lose/again/late sind Zeilen der Figur.
// TISCHPREIS: Jedes Spiel hier geht um etwas (Wunsch des Autors; CHAL spielt vor dem Duell DP_ASK, Formel in 05-helpers.js).
// Verspricht eine vereinbarte Wette Rowan nichts Greifbares (Gefallen, Unterschrift, Information), kommt der Tischpreis dazu.
// stakes: { stake: false } = Rowan setzt nichts (Tobias, Ashton; Hedda um die Unterschrift), kind: "card" = Preis ist eine Karte.
(function(world,scene){
const KNOWS_PETITION = (s) => !!(s.flags["b2_saw_petition"] || s.flags["chat_hedda_1"] || s.flags["hedda_signed"]);

// ── Bungalow 2 ──
// Hedda: nach dem Wurst-Witz nicht; wer unterschrieben hat, bekommt ein Spiel; sonst nur mit Einsatz: verliert Rowan, unterschreibt er.
scene("chal_hedda", { steps: CHAL("hedda", {
  name: "Hedda Njord",
  ask: "\"Put the brush down for half an hour? I'd like a game.\"",
  table: "She clears the paint pots off the porch table with one arm, and the gulls' water bowl with the other, very carefully.",
  rules: [
    { when: (s)=>!!s.flags["hedda_sausage_joke"], no: true, steps: [
      "\"With the man who asked if the sausage was a witness?\" The brush does not stop. \"No. Ask me tomorrow, when I've forgiven you. I'll know when that is.\"" ] },
    { when: (s)=>!!s.flags["hedda_signed"], duel: true, steps: [
      "\"You signed.\" The brush goes into the jar. \"Signers get a game. That's not a rule. It's a perk.\"", LEARN("hedda_like_1") ] },
    { stakes: { stake: false }, bet: {
      take: "\"Deal. If I lose, I sign.\"",
      leave: "\"I'd rather sign because I've read it than because I lost.\"",
      no: [ { text: "She looks at you for a long second." },
        "\"That's the right answer. I hate it.\" The brush comes back out of the jar. \"No game, then. Not till you've decided with your head.\"" ],
      lose: [ { text: "She fetches the board from inside the door before the last card has settled. You write ROWAN VANCE. She watches every letter go down." },
        { flag: "hedda_signed" }, { flag: "hedda_signed_bet" },
        TELL("hedda", "rowan_x_signed_pot_petition"),
        "\"Won fair, signed fair. I'm counting it twice.\"" ],
      noteLose: "Played you for your signature on her petition, and won it.",
      noteWin: "Lost a game to you for your signature, and promised to stop asking until supper.",
      win: [ { flag: "hedda_bet_lost" },
        "\"Fine. *Fine.* I said until supper, and I meant until supper.\"" ] },
      steps: [
      "\"You haven't signed.\" The brush goes into the jar. \"So here's my offer. One game. If I win, you sign, and you mean it. I'll know if you don't.\"",
      LEARN("hedda_4"),
      { when: (s)=>!KNOWS_PETITION(s), say: "hedda", text: "\"It's a list. Every kitchen on this island posts what's in the pot, daily, in capitals. You'd be on it.\"" },
      Object.assign(LEARN("hedda_x_pot_petition"), { when: (s)=>!KNOWS_PETITION(s) }),
      "\"If you win, I stop asking. Until supper.\"" ] }
  ],
  win: [ "\"A forest loses a battle and it's still there in the morning. Remember that.\"", LEARN("hedda_6", "hedda_like_3") ],
  lose: [ "\"Elves don't conquer anything. They hold. You'll have noticed.\"", LEARN("hedda_6", "hedda_like_3") ],
  affWin: [1, "Played her straight"], affLose: [1, "Took the forest seriously"],
  again: [ "\"We've played. A list is what wins, not a rematch. Come back tomorrow.\"" ],
  late: [ "\"It's gone one, Vance. They call us at half past, and I'm not being the reason you're late. Go.\"" ]
}) });

// Freya: nimmt an, liegend; der Verlierer holt Wasser (und der Gewinner auch, es ist heiß).
scene("chal_freya", { steps: CHAL("freya", {
  name: "Freya Nordlicht",
  ask: "\"Would you play a game before the domes? You can stay lying down.\"",
  table: "You deal on a folding stool between the two chairs. Freya plays without sitting up, holding her cards above her face like a second book.",
  rules: [ { duel: true, steps: [
    { text: "The book does not move." },
    "\"Before ten at night I play carefully. It is dreadful to watch.\"",
    LEARN("freya_x_bad_before_ten"),
    "\"Deal them on the stool, then. If you win, you fetch the water. If I win, you fetch the water. It is very hot, and I am lying down.\"", LEARN("freya_6") ] } ],
  win: [ "\"There. Now you have seen me lose sober. Very few people have. Water, please.\"", LEARN("freya_3"),
    { text: "You fetch the water. She drinks half of it and balances the glass on the book." } ],
  lose: [ "\"Mm. And that was hours before ten. Imagine tonight.\"",
    { text: "You fetch the water anyway. She raises the glass to you, an inch, without lifting her head." } ],
  affWin: [1, "Fetched the water"], affLose: [1, "Fetched the water"],
  again: [ "\"Once before ten tonight is plenty. Ask me later, when I am worth losing to.\"" ],
  late: [ "\"Half past one, Rowan. They will want you with your eyes open. Go.\"" ]
}) });

// Trixie: sofort, Belinda schaut zu. Preis (ihr Angebot, einseitig): gewinnt Rowan, bekommt er ihre glänzende Bomblebee.
scene("chal_trixie", { steps: CHAL("trixie", {
  name: "Trixie Hollis",
  table: "You play on the top porch step. Belinda walks along the edge of Trixie's discard pile as if inspecting it, and is allowed to.",
  rules: [ { duel: true, steps: [
    "\"A game! Yes! Belinda, a game!\" She holds her finger up to the bee. \"She says yes as well. She likes it when things buzz.\"",
    LEARN("trixie_1"),
    "\"Ooh, and if you win, you get my shiny Bomblebee! I've got two shiny ones, and bees share. That's the whole point of bees.\"" ],
    duel: { prize: { card: "Bomblebee", rarity: "uncommon",
      text: "She gives you the shiny Bomblebee with both hands, very carefully, the way you would hand somebody a real one." } } } ],
  win: [ "\"Oh, you got me! Good one! Belinda, did you see? He saw it coming three turns off.\"",
    "\"She says well done. She's not cross. Bees don't do cross; they just go and do something else.\"" ],
  lose: [ "\"I WON! Did you hear it, at the end, where it all went bzzz — BOOM?\" She claps, carefully, round the bee. \"Sorry, Belinda.\"", LEARN("trixie_4") ],
  affWin: [2, "Played on the step"], affLose: [1, "Good sport"],
  again: [ "\"Again? Ooh — no, I promised Hedda I'd do the second banner. Tomorrow! Belinda's booking you.\"", LEARN("trixie_x_helps_hedda_banners") ],
  late: [ "\"Not now, it's nearly one-thirty! They'll be calling us. Go, go, shoo — not you, Belinda.\"" ]
}) });

// ── Bungalow 4 ──
const LEONA_WON = "Lost a game to you on the step, and told you which detective novel to read first: The Murder of Roger Ackroyd.";
const LEONA_BOOK = { flag: "leona_book",
  say: [ "\"The Murder of Roger Ackroyd.\" As if reading it off a timetable. \"Read it before anybody tells you anything about it. Anybody at all.\"", LEARN("leona_like_2") ] };
// Maisie: erst eine Lötstelle festhalten, dann ein Spiel.
scene("chal_maisie", { steps: CHAL("maisie", {
  name: "Maisie Voltage",
  table: "She clears a corner of the workbench with her forearm. Half your cards end up next to a coil of solder and a stripped plug.",
  rules: [ { bet: {
      take: "Hold it still.",
      leave: "\"I'd better not. My hands aren't that steady.\"",
      yes: [ { text: "You hold it still. It is harder than it looks. When the two minutes are up the joint is bright and clean, and she looks at it, and then at your fingers, with professional approval." },
        AFF("maisie", 1, "Held the joint"),
        "\"Steady as a vice when it's not cards, eh? Right. Deal.\"", TELL("maisie", "rowan_x_hands_shake") ],
      no: [ "\"Fair. Honest, an' all.\" She takes it back. \"Come back when I've got a free hand, then.\"", TELL("maisie", "rowan_x_hands_shake") ] },
    steps: [
      "\"A game? Go on, then. Hold that a sec —\" A little circuit board on a lead lands in your palm.",
      LEARN("maisie_habit"),
      "\"Keep it still while the joint sets. Two minutes. Then I'm all yours.\"" ] } ],
  win: [ "\"Ha! You've had that deck apart and put it back, haven't you. I like a person who knows where the screws are.\"", LEARN("maisie_1") ],
  lose: [ "\"Got you!\" She slaps the bench, and something on it sparks, mildly. \"…That wasn't me. That was the projector. Good game, though.\"", LEARN("maisie_1") ],
  affWin: [1, "Knew his own machine"], affLose: [1, "Played on the bench"],
  again: [ "\"Not again, love. The projector's sulking. Another day.\"" ],
  late: [ "\"Half one, in't it? You'll be wanted. Go on, I'll still be here, swearing at this.\"", LEARN("maisie_x_northern_talk") ]
}) });

// Fiona: nimmt an, mit einem Einsatz nach ihrer Art (welche Karte man mit ins Grab nähme); gewinnt Rowan, verrät sie ihre
// (Information als Preis, Flag fiona_burial_card).
scene("chal_fiona", { steps: CHAL("fiona", {
  name: "Fiona Blackwood",
  table: "She moves the candle to the exact center of the rail, as if the game needed a witness, and deals in the deep shade of the parasol.",
  rules: [ { duel: true, steps: [
    { text: "She closes the book on one finger." },
    "\"A duel.\" Low, slow, savoring it. \"How delightfully final.\"",
    "\"Very well. If I win, you will tell me which card you would like to be buried with. Everybody ought to know.\"",
    LEARN("fiona_habit"),
    "\"If you win, I shall tell you mine. That is fair. Very little is.\"" ],
    duel: { noteWin: "Lost a game to you in the shade, and told you the card she would be buried with: a Harpyformer Choir, because somebody ought to sing.",
      prize: { flag: "fiona_burial_card",
      say: [ "\"A bargain is a bargain.\" She opens the book again, at the same page. \"Harpyformer Choir. Somebody ought to sing.\"", LEARN("fiona_x_burial_card") ] } } } ],
  win: [ "\"Defeated.\" She considers the board. \"In broad daylight. How common.\" The corner of her mouth moves. \"…That was very good. Do not repeat that I said so.\"", LEARN("fiona_3") ],
  lose: [ "\"Now.\" The voice drops even lower. \"Which card would you be buried with?\"",
    { say: "rowan", text: "\"I'd have to think about it.\"" },
    "\"Then think. Slowly. You have, I hope, decades.\"", LEARN("fiona_3") ],
  affWin: [1, "Beat her in the shade"], affLose: [2, "Played to the end"],
  again: [ "\"Once is a ritual. Twice is a habit. I am not yet ready for you to be a habit.\"" ],
  late: [ "\"Half past one, Rowan Vance. They are about to read your name aloud. Go and answer to it.\"" ]
}) });

// Leona: nimmt an, still. Rowan kann um eine Buchempfehlung spielen: mag sie ihn (Affinität ≥ 5), nimmt sie an (einseitig);
// sonst Gegenangebot „in beide Richtungen“: verliert er, liest er ihr Buch zu Ende und sagt ihr, wo er falsch geraten hat.
scene("chal_leona", { steps: CHAL("leona", {
  name: "Leona Helical",
  table: "She plays on the step, the satchel on her far side, where you cannot reach it. Her cards go down without a sound.",
  rules: [ { duel: true, steps: [
    "\"All right.\" No change in her voice at all. \"Do you play to win, or to see what the other person does?\"",
    { say: "rowan", text: "\"Both, usually.\"" },
    "\"That's the honest answer. Most people only say one.\"" ],
    haggle: [ { text: "\"Play for a book? If I win, you tell me which detective novel to read first.\"", answers: [
      { when: AFFV("leona", 5), steps: [ { text: "Something in her face goes up by a single degree." },
          "\"Yes.\" Then, exactly: \"If you win. Only then. Otherwise you will choose one yourself, and badly.\"" ],
        prize: LEONA_BOOK, noteWin: LEONA_WON },
      { steps: [ { text: "She considers it as if it were a small factual puzzle." },
          "\"Then both ways. If you win, I tell you which one. If I win, I choose one anyway, and you read it to the end and tell me where you guessed wrong. Honestly.\"" ],
        counter: { take: "\"Both ways. Deal.\"", leave: "\"Just the table stakes, then.\"", prize: LEONA_BOOK, noteWin: LEONA_WON,
          noteLose: "Beat you on the step and set you a detective novel to read to the end; you owe her an honest account of where you guessed wrong.",
          stake: { flag: "leona_book_owed",
            say: [ "\"The Murder of Roger Ackroyd. To the end.\" Even and mild. \"Then tell me where you guessed wrong. Everybody guesses wrong in the same place. I like to hear it.\"", LEARN("leona_like_2") ] } } } ] } ] } ],
  win: [ "\"You won.\" Even and mild. \"You noticed the third turn. Most people don't notice the third turn.\"" ],
  lose: [ "\"I won.\" She says it as if reading it off a form. \"You'll forget how. People usually do.\"", LEARN("leona_x_overlooked") ],
  affWin: [1, "Noticed the third turn"], affLose: [1, "Played her properly"],
  noteLose: "Beat you on the porch step before the placements, so quietly you could hardly say how.",
  again: [ "\"We've played.\" A small pause. \"You remembered. People don't, usually. Once is enough for today.\"", LEARN("leona_like_1") ],
  late: [ "\"It's nearly half past one. You should go. They'll read your name, and people will look.\"" ]
}) });

// ── Bungalow 6 ──
// Sammy: begeistert.
scene("chal_sammy", { steps: CHAL("sammy", {
  name: "Sammy Counts",
  table: "He sweeps the coat behind him like a cloak, kneels on the boards to deal, and gets up again, because the coat is now under his knee.",
  rules: [ { duel: true, steps: [
    "\"You —\" Low, slow. \"You dare to challenge —\"",
    { text: "Then, at ordinary speed, in the sweet flat voice from home:" },
    LEARN("sammy_x_two_voices"),
    "\"Yes! Yes, please. Sorry. Yes.\"" ] } ],
  win: [ "\"And so the shadows… fall.\" A pause. \"Was that — did that land? It's meant to be about me losing.\"", LEARN("sammy_habit", "sammy_1") ],
  lose: [ "\"Your doom,\" he pronounces, \"was written —\" and then, quickly: \"I won. Did I win? I won! Sorry. It was written, though.\"", LEARN("sammy_habit", "sammy_1") ],
  affWin: [2, "Came over to play"], affLose: [2, "Came over to play"],
  again: [ "\"I'd love to. I'd really love to.\" Then, carefully low: \"But the night is long, and I must… unpack.\"" ],
  late: [ "\"It is nearly half past one.\" Ominously. Then, worried: \"Really, though. You'll be late. Go.\"" ]
}) });

// Tobias: nimmt an, aber nicht um Geld: von der Reihe nimmt er nichts (Münzen lehnt er ab, Rowan setzt nie etwas); sein
// Tischpreis ist eine Ersatzkarte aus seinem Deck. Um einen Gefallen spielt er (beidseitig: tobias_owes_favor / rowan_owes_tobias),
// „nothing with a number on it“.
scene("chal_tobias", { steps: CHAL("tobias", {
  name: "Tobias Crowe",
  stakes: { kind: "card", stake: false },
  table: "He deals on the step with a speed that has nothing to do with card games, and squares the deck with one hand.",
  rules: [ { duel: true, steps: [
    { text: "He looks at you for a while, hands in his pockets." },
    "\"For what?\"" ],
    plain: "\"Nothing. Just the game.\"",
    plainYes: [ "\"Good. Ain't playing the row for money.\" He gets up off the step. \"The posh lot in the tower, I'd take a week's pocket money off. Here it's a spare card off me if you win, and nothing off you. Go on.\"", LEARN("tobias_x_no_money_row") ],
    haggle: [
      { text: "\"Ten a side?\"", when: COINS(10), steps: [
        "\"No.\" No heat in it at all. \"I don't play the row for money. We're all skint down here, you included.\"",
        LEARN("tobias_2"),
        "\"The posh lot in the tower, I'd take a week's pocket money off. Here it's a spare card off me if you win, and nothing off you. Go on.\"", LEARN("tobias_x_no_money_row") ] },
      { text: "\"Loser owes the other a favor.\"", steps: [
        { text: "He looks at the offer the way he looks at everything, as if pricing it, and seems to find it has no price." },
        LEARN("tobias_habit"),
        "\"A favour I'll play for. Nothing with a number on it. Something you'd do anyway, for a mate.\"" ],
        noteWin: "Lost a game to you for a favor, and owes you one: nothing with a number on it.",
        noteLose: "Won a favor off you on the porch step: something you would do anyway, for a mate.",
        prize: { flag: "tobias_owes_favor",
          say: [ "\"I owe you one, then.\" He says it as if it were a plain fact about the weather. \"Don't spend it like a mug.\"" ] },
        stake: { flag: "rowan_owes_tobias" } } ] } ],
  win: [ "\"Fair.\" A dry beat. \"You ain't much to look at. That's useful. Keep it.\"", LEARN("tobias_x_fast_hands") ],
  lose: [ { when: (s)=>!s.flags["wager_isle_tobias"], say: "tobias", text: "\"There.\" He gathers the cards. \"Nothing of yours on it, so ain't nothing owed. That's how it should be on a porch.\"" },
  LEARN("tobias_x_fast_hands"),
    { when: (s)=>!!s.flags["wager_isle_tobias"], say: "tobias", text: "\"There.\" He gathers the cards. \"One favour. I'll know it when I need it, and so will you, yeah?\"" } ],
  affWin: [1, "Played him straight"], affLose: [1, "Didn't sulk"],
  noteWin: "Won't play the Commons for money, only for a spare card of his own; says he would only take money off the tower.",
  noteLose: "Won't play the Commons for money, only for a spare card of his own; says he would only take money off the tower.",
  again: [ "\"Once'll do. Ain't having six getting a name for gambling. Not on day one.\"", LEARN("tobias_x_dorm") ],
  late: [ "\"Half one, Vance. You don't want to be the one they wait for.\"" ]
}) });

// Dmitri: am Tag nicht; erst nach Mitternacht ist er „jemand, den zu schlagen sich lohnt“.
scene("chal_dmitri", { steps: CHAL("dmitri", {
  name: "Dmitri Volkov",
  rules: [ { no: true, steps: [
    { text: "One eye opens a little further." },
    "\"Now?\"",
    "\"By day I play like a man under water. You would win, and it would mean nothing, and you would know.\"",
    "\"Ask me after midnight. Then I am somebody worth beating.\"",
    LEARN("dmitri_x_plays_after_midnight"),
    NOTE("dmitri", "Will not play cards by day; says he is only worth beating after midnight.") ] } ]
}) });

// ── Bungalow 3 und 5, der Strand ──
// Inya: nach dem gewonnenen Rückspiel auf der Fähre nur an einem „echten Tisch“ (nein); wer sie auf der Fähre übergangen hat,
// bekommt ein Spiel, weil er diesmal fragt; nach einer Niederlage gern; sonst nur, wenn er wirklich spielt (keine Schonung).
scene("chal_inya", { steps: CHAL("inya", {
  name: "Inya Bell",
  table: "She sweeps the hoodies to one end of the bed, in order, and deals on the blanket. The bunting stirs over the door.",
  rules: [
    { when: (s)=>s.duels["ferry_inya"] === "won", no: true, steps: [
      "\"A real table, I said.\" She points at the blanket. \"That's a bed. The domes have tables. You'll have yours, and then I'll have mine.\"",
      NOTE("inya", "Wants her rematch with you on a real table, not on a bed.") ] },
    { when: (s)=>!!s.flags["inya_shut_out"] && !s.flags["inya_forgave"], duel: true, steps: [
      "\"You asked.\" She considers that, as if it were a card. \"On the boat you didn't.\"",
      "\"…Fine. One game. Don't handle me.\"" ] },
    { when: (s)=>!!s.flags["rowan_beat_inya"] && !s.flags["flag_inya_played"], duel: true, steps: [
      "\"You beat me in the lounge. With him watching.\" The box is already open. \"I'm having that back.\"" ] },
    { when: (s)=>s.duels["ferry_inya"] === "lost" || s.duels["table_rowan_inya"] === "lost", duel: true, steps: [
      "\"Again? Good.\" The box is open before you have finished. \"People who come back after losing are the only ones worth playing.\"",
      LEARN("inya_like_1"),
      "\"Same rule. Don't go easy.\"", LEARN("inya_dislike_1") ] },
    { duel: true, steps: [
      { text: "She looks at you properly: hands, face, hands again." },
      "\"You'll actually try?\"",
      { say: "rowan", text: "\"I'll actually try.\"" },
      "\"Then yes. If you go easy, I'll know, and I'll never play you again. That's not a threat. It's a policy.\"", LEARN("inya_dislike_1") ] }
  ],
  win: [ "\"Rude.\"", LEARN("inya_habit"), { text: "Four seconds of sulking cross her face, and then a laugh she did not authorize." }, "\"Fine. Again some time. On a table.\"" ],
  lose: [ "\"HA.\" Then, already writing in a notebook: \"Good game. You went for the bunnies too early. Everybody goes for the bunnies too early.\"" ],
  affWin: [2, "Didn't go easy"], affLose: [2, "Didn't go easy"],
  again: [ "\"Once before the domes. I need the rest of my head for mine.\"" ],
  late: [ "\"It's nearly one-thirty. I'm a B. I'm *early*. Out, I need to think.\"" ]
}) });

// Livvie: nur um fünf auf jeder Seite, wie immer; ohne fünf Münzen spielt sie nicht. Zehn lehnt sie ab („the column knows“);
// mag sie Rowan (Affinität ≥ 6), legt sie bei fünf ein Gratis-Sleeving obendrauf (livvie_owes_sleeves).
scene("chal_livvie", { steps: CHAL("livvie", {
  name: "Livvie Thana",
  table: "She makes room on the step by moving the folded jacket an inch, and keeps the score on the clipboard as you go.",
  rules: [
    { when: (s)=>(s.coins || 0) < 10, steps: [
      "\"Ten a side.\" A glance at your pocket, and away. \"You're short. I don't play people for money they haven't got. It's bad for the column.\"", LEARN("livvie_x_money_column") ] },
    { bet: {
      take: "\"Ten a side. Go on.\"",
      leave: "\"Not for money. Not today.\"",
      no: [ "\"That's all right. That's a real answer.\" She writes something anyway. \"It's in pencil.\"" ],
      prize: { coins: 10, text: "She counts ten Smug Coins into your hand, one at a time, and writes it down before the last one lands." },
      stake: { coins: 10, text: "You pay her ten. She writes it down, then rubs the line out and writes it again, neater." } },
      haggle: [ { text: "\"Twenty a side?\"", when: COINS(20), answers: [
        { when: AFFV("livvie", 6), steps: [
          "\"Twenty's two weeks of breakfasts.\" The pencil stops over the line. \"No. Ten, like I wrote.\"",
          LEARN("livvie_x_budget_week"),
          "\"But if you win, I'll sleeve your deck. Free. That's not a present. It's advertising.\"", LEARN("livvie_x_sleeving"),
          { text: "She pencils SLEEVES, VANCE under the line, very lightly." } ],
          counter: { take: "\"Ten and the sleeves. Deal.\"", leave: "\"Just the ten, then.\"", back: true,
            prize: { coins: 10, flag: "livvie_owes_sleeves", text: "She counts ten Smug Coins into your hand, then goes over SLEEVES, VANCE in ink, and underlines it twice.",
              note: "Lost a game to you on her step: owes you a set of sleeves for your deck, free, as advertising." },
            stake: { coins: 10, text: "You pay her ten. She writes it down, then rubs out SLEEVES, VANCE, a little regretfully." } } },
        { steps: [ "\"Ten.\" Eyes down. \"I wrote ten before you asked. If I rub it out, the column knows.\"" ] } ] } ],
      steps: [
      "\"Ten a side, like I said.\" Eyes down; the pencil is already over a fresh line.",
      LEARN("livvie_x_money_column"),
      { when: (s)=>!!s.flags["flag_livvie_played"], say: "livvie", text: "\"You know how it goes. I write it in before we start, so neither of us can be clever after.\"" } ] }
  ],
  win: [ "\"Fair. Ta.\" A small sideways look. \"I'd worked out you'd beat me. I'm still cross I was right.\"" ],
  lose: [ "\"Ten.\" Eyes down. \"That's a week of breakfasts I'd budgeted for and don't have to pay. It's been a very strange day.\"", LEARN("livvie_x_budget_week") ],
  affWin: [1, "Paid fair"], affLose: [1, "Paid without fuss"],
  noteWin: "Played you for ten a side on her step before the placements, and paid up.",
  noteLose: "Played you for ten a side on her step before the placements, and won.",
  again: [ "\"Once a day. It's in the column. Otherwise I'd play you till the money ran out, and it'd be mine.\"" ],
  late: [ "\"They call us at one-thirty. A game's thirty minutes. I've done the sum, and it doesn't fit.\"" ]
}) });

// Rana: vor einem Placement spielt sie niemanden.
scene("chal_rana", { steps: CHAL("rana", {
  name: "Rana Marika",
  rules: [ { no: true, steps: [
    "\"Before the domes?\" She does not turn round. \"No.\"",
    "\"You play a game before your game, you take that one in with you. Every card of it. Whatever.\"",
    LEARN("rana_x_no_game_before", "rana_habit"),
    NOTE("rana", "Won't play anybody before a placement: says you take that game in with you.") ] } ]
}) });

// Tomi: hat kein Deck dabei, er hält die Wetten.
scene("chal_tomi", { steps: CHAL("tomi", {
  name: "Tomás Reyes",
  rules: [ { no: true, steps: [
    "\"Me? Play?\" He laughs, and holds up both binders. \"I don't play, Wildcard. I hold the book. You can't hold the book and sit at the table; that's the one rule I've got.\"",
    LEARN("tomi_2", "tomi_deck"),
    TELL("tomi", "rowan_x_wildcard"),
    "\"Tell you what, though. Find somebody on the row who'll play you, and I'll give you odds. Fair ones. Ish.\"",
    NOTE("tomi", "Doesn't play cards himself: he holds the book, and says you can't do both.") ] } ]
}) });

// Ed: immer. Preis (sein Angebot, einseitig): gewinnt Rowan, bekommt er eine glänzende Golden Bananas.
scene("chal_ed", { steps: CHAL("ed", {
  name: "Ed Venture",
  table: "You deal on the sand in the shade of the palm. Ed plays on his stomach, boots off, hat pushed back, as if the game were a campfire.",
  rules: [ { duel: true, steps: [
    { when: (s)=>!!s.flags["flag_ed_game"], say: "ed", text: "\"AGAIN? Yes! That makes two! Two's a series! Hang on —\"" },
    { when: (s)=>!s.flags["flag_ed_game"], say: "ed", text: "\"A GAME? Yes! Hang on —\"" },
    { text: "He comes down the palm in one long, uncontrolled slide and lands on his back in the sand, delighted." },
    LEARN("ed_7"),
    "\"I'm fine! Sand's soft! Deal!\"",
    "\"Oh! And if you win, you get a Golden Bananas. The shiny kind! I've got three, and Tomi says that's two too many to carry up a tree.\"" ],
    duel: { prize: { card: "Golden Bananas", rarity: "uncommon",
      text: "He digs a Golden Bananas out of one of his boots, a little sandy, shiny side up, and presses it on you." } } } ],
  win: [ "\"Whoa! Where did THAT come from? I didn't see it till it was on me! That's the best way to get got!\"", LEARN("ed_1") ],
  lose: [ "\"WHOOP! Grab the shiny thing and figure it out on the way down! That's my whole plan, Rowan, and it worked!\"", LEARN("ed_1") ],
  affWin: [1, "Played in the sand"], affLose: [1, "Played in the sand"],
  again: [ "\"Again? I'd love to! But I promised the tree I'd come back up. Tomorrow! Best of three!\"" ],
  late: [ "\"Is it one-thirty already? It can't be! …Huh. Tomi said he'd come running. You'd better be where he can find you.\"" ]
}) });

// Viktor: Karten haben Zeit, das Licht nicht; erst nach Einbruch der Dunkelheit.
scene("chal_viktor", { steps: CHAL("viktor", {
  name: "Viktor Hale",
  rules: [ { no: true, steps: [
    "\"Mm.\"",
    LEARN("viktor_habit"),
    { text: "He looks at the volcano, then at the sun, as if checking the one against the other." },
    "\"Cards keep. Light doesn't. Ask me after dark, when there's nothing left to see.\"",
    LEARN("viktor_dislike_6"),
    NOTE("viktor", "Will play cards after dark, he says, when there is nothing left to look at.") ] } ]
}) });

// Freddie: sofort, nasser Sand; wer verliert, hält das Nächste, was sie heraufholt.
scene("chal_freddie", { steps: CHAL("freddie", {
  name: "Freddie Camara",
  table: "She sits down on the wet sand as if it were dry and deals out of a deck box that has, at some point, been in the sea. Up the beach, the lifeguard moves three steps to keep you both in view.",
  rules: [ { duel: true, steps: [
    "\"A game? Brilliant!\" She wades out, streaming, and wrings her hair over the sand.",
    LEARN("freddie_x_always_in_sea"),
    { when: (s)=>!!s.flags["flag_freddie_game"], say: "freddie", text: "\"Round two! I've been thinking about your last turn from the boat. Underwater. It's where I think best.\"" },
    Object.assign(LEARN("freddie_x_thinks_underwater"), { when: (s)=>!!s.flags["flag_freddie_game"] }),
    "\"Loser holds the next thing I bring up. Whatever it is. That's not a threat, it's a treat.\"" ] } ],
  // „Loser holds the next thing I bring up“ (erledigt O-036): sie taucht in beiden Fällen; was sie heraufholt, hält der Verlierer
  win: [ "\"Oh, you beat me! Good. Fair's fair.\" She is already pulling the goggles down. \"Stay there. You won, so you don't have to hold it.\"",
    { text: "She goes under. When she comes up she has a starfish in each hand, and she holds them both herself, beaming, as if she had won after all." },
    "\"Loser's prize! They're very rough on the bottom. Feel. No — you won. I'll feel for both of us.\"" ],
  lose: [ "\"I WON! With the *sea*!\"", "\"Right. Hold out your hand when I come up. Don't look like that, it might be lovely.\"",
    { text: "She goes under and stays under for a long minute by your count, long enough that the lifeguard up the beach takes a step. Then she surfaces and drops something into your palm: a sea cucumber, warm from the shallows, which squirts politely at you." },
    "\"Isn't he *lovely?* Give him back now, he's got things to do.\" She carries him out to exactly where she found him." ],
  affWin: [1, "Played on the wet sand"], affLose: [2, "Agreed to hold it"],
  again: [ "\"Once is lovely. Twice and I'll miss the big thing down there. Tomorrow!\"" ],
  late: [ "\"Isn't it nearly one-thirty? They're calling all of us at once! Go!\"" ]
}) });

// Sunny: nicht, solange jemand im Wasser ist; nicht mal für zehn Liegestütze.
scene("chal_sunny", { steps: CHAL("sunny", {
  name: "Sunny Aldane",
  rules: [ { no: true, steps: [
    "\"There's somebody in the water.\" She does not take her eyes off the shallows. \"I don't look away from somebody in the water. Not for a game, not for anything.\"",
    LEARN("sunny_x_never_looks_away", "sunny_1"),
    { when: (s)=>!!s.flags["flag_sunny_game"], say: "sunny", text: "\"Not even for ten push-ups. And you know I like those.\"" },
    "\"Ask me when the sea's empty. She's hardly been out since we landed, so: not soon.\"",
    LEARN("freddie_x_always_in_sea"),
    NOTE("sunny", "Won't look away from anybody in the water, not even for a game.") ] } ]
}) });

// ── Küche ──
const RAFA_JAR = { item: "Jar of Rafa's red sauce",
  text: "He spoons the rest of the red into a jam jar, screws the lid down hard, and pushes it across. \"Takes the paint off a boat. Use it on rice.\"" };
// Mama Odalys: kein Deck; sie spielt Domino.
scene("chal_odalys", { steps: CHAL("odalys", {
  name: "Mama Odalys",
  ask: "\"Do you play cards, Mama?\"",
  rules: [ { no: true, steps: [
    "\"Cards?\" A big round laugh, over the pot. \"I play dominoes, and I win, and nobody asks me how.\"",
    LEARN("odalys_x_dominoes"),
    "\"Cards are for you babies. After supper, and not on my table.\"",
    NOTE("odalys", "Plays dominoes, not cards, and wins.") ] } ]
}) });

// Rafa: erst die Zwiebeln. Wer schon mitgeschnitten hat, bekommt sofort ein Spiel. Preis (sein Angebot, einseitig): ein Glas
// von seiner roten Soße (Gegenstand); wer verliert, isst sie gleich hier.
scene("chal_rafa", { steps: CHAL("rafa", {
  name: "Rafa Okonjo",
  table: "He clears a space on the long table with his forearm, sets a saucer of something red between you, and deals with fingers that smell of onion.",
  rules: [
    { when: (s)=>!!s.flags["rafa_chopped_together"], duel: true, steps: [
      "\"You chopped. Okay. People who chop can play.\" He wipes the knife, slowly, and lays it flat. \"One game. Then back to the board.\"",
      LEARN("rafa_like_4"),
      { say: "odalys", text: "\"Cards off my table by six, both of you. I count the forks.\"" },
      "\"You win, you take a jar of the red home. You lose, you eat it here.\"" ], duel: { prize: RAFA_JAR } },
    { bet: { prize: RAFA_JAR,
      take: "Take a knife and help with the prep.",
      leave: "\"I'll leave you to the prep.\"",
      terms: [ { text: "You chop. He turns your wrist a quarter, once, without a word, and the board clears twice as fast with two." },
        { flag: "rafa_chopped_together" }, AFF("rafa", 1, "Chopped for his game"),
        { say: "odalys", text: "\"Cards off my table by six, both of you. I count the forks.\"" } ],
      no: [ "\"Mm. Then the prep wins.\" Not unkindly. \"Come back hungry.\"" ] },
      steps: [
      "\"A game?\" The knife does not stop. \"In a kitchen the prep comes first. Take a knife. When the board is clear, we play.\"", LEARN("rafa_like_4"),
      "\"You win, you take a jar of the red home. You lose, you eat it here.\"" ] }
  ],
  win: [ "\"Okay. Okay.\" He nods at the board as if it were a dish that had come out right. \"That was cooked properly. No shortcuts.\"", LEARN("rafa_5", "rafa_x_red_sauce") ],
  lose: [ "\"Ha. You played hungry. Everybody plays hungry on the first day.\" He pushes the saucer across. \"Eat that, then think about it.\"", LEARN("rafa_x_red_sauce") ],
  affWin: [1, "Played clean"], affLose: [1, "Ate afterwards"],
  again: [ "\"One game, then the board. That was the deal. Look at it. It's waiting.\"" ],
  late: [ "\"One-thirty. You go in fed, not late. Take the bread with you.\"", LEARN("rafa_dislike_1") ]
}) });

// ── Quad ──
// Pippa: nimmt an, wenn sie ein Bild machen darf (sie macht es).
scene("chal_pippa", { steps: CHAL("pippa", {
  name: "Pippa Lund",
  table: "You play on the rim of the fountain, the cards an inch from the water. Halfway through she stops, says \"hang on — don't move,\" and takes one picture of the table and your hands.",
  rules: [ { duel: { win: [ PHOTO("isle_pippa_game", "Rowan's hands over the cards on the fountain rim, mid-game", { who: ["rowan"] }) ],
                     lose: [ PHOTO("isle_pippa_game", "Rowan's hands over the cards on the fountain rim, mid-game", { who: ["rowan"] }) ] }, steps: [
    "\"A game? Oh, I'm hopeless. Lovely, but hopeless.\" She is already sitting up on the rim.",
    "\"One condition: I get one picture in the middle. Of the table, not you. Mostly not you.\"" ] } ],
  win: [ "\"See? Hopeless.\" She pats the camera. \"I've got the bit where you knew, though. You'll see it in a week.\"", LEARN("pippa_habit") ],
  lose: [ "\"I won? I *won*?\" She looks at the camera as if it might have done it. \"Don't tell anyone. They'll stop asking me to take pictures and start asking me to play.\"", LEARN("pippa_habit") ],
  affWin: [1, "Let her take the picture"], affLose: [1, "Let her take the picture"],
  again: [ "\"Once! I'm a photographer. I've only got so much losing in me. Or winning. Either.\"" ],
  late: [ "\"Isn't it nearly one-thirty? Go on, run. I'll get you from behind.\"" ]
}) });

// Teobalt: nimmt an, nach Plan (er hat die dreißig Minuten).
scene("chal_teobalt", { steps: CHAL("teobalt", {
  name: "Teobalt Fullington",
  table: "He chooses a bench by its angle to the sun, wipes it with a handkerchief, and deals two exactly equal piles.",
  rules: [ { duel: true, steps: [
    { text: "He looks at the clipboard, then at the clock tower." },
    LEARN("teobalt_x_clipboard"),
    "\"Three things. A game is thirty minutes. I have thirty minutes. And I should like to see the Wildcard play before the domes do.\"", LEARN("teobalt_habit") ] } ],
  // schlechter Verlierer (Bibel teobalt_9): die Ausrede ist immer prozedural; die Entschuldigung folgt in talk_teobalt_post_placement
  win: [ "\"That doesn't count.\" At once. \"I chose this bench for the sun, and the sun has moved. Eleven degrees. I watched it go.\"",
    { text: "He writes something, crosses it out, and writes it again, smaller." },
    "\"You played the fourth turn faster than the third. I shall not tell you why that is interesting. I am also not conceding the sun.\"" ],
  lose: [ "\"Thank you. That was orderly.\" A very small, pleased pause. \"I shall give it a line of its own.\"" ],
  affWin: [1, "Played to time"], affLose: [1, "Played to time"],
  again: [ "\"Once is in the schedule. Twice would need a new column. Ask me next week; I shall have one.\"" ],
  late: [ "\"No. From here to the domes is four minutes, and a game is thirty. The arithmetic is against you.\"" ]
}) });

// Noor: gern, ohne Einsatz, und sie kündigt jeden Schritt an.
scene("chal_noor", { steps: CHAL("noor", {
  name: "Noor Al-Sayed",
  table: "She closes the Charter on its pencil, sets it on the step between you like a third player, and deals in the shade.",
  rules: [ { duel: true, steps: [
    { when: (s)=>!!s.flags["flag_noor_played"], say: "noor", text: "\"Again, and the same small table stakes? Gladly. You know I announce everything.\"" },
    LEARN("noor_5"),
    { when: (s)=>!s.flags["flag_noor_played"], say: "noor", text: "\"Gladly. Small table stakes, nothing more. I shall announce every step; it is a habit, and I have been told it is an irritating one.\"" } ] } ],
  win: [ "\"Well played.\" She means it exactly. \"You took my announcements as information, not as noise. Most people stop listening on turn two.\"" ],
  lose: [ "\"I announced it on turn three.\" Not unkindly. \"You heard it. You simply did not believe that anybody would tell you the truth at a table.\"" ],
  affWin: [2, "Listened to her"], affLose: [2, "Played straight"],
  again: [ "\"Once is a game. Twice before a placement is a pattern, and I should have to declare it.\"" ],
  late: [ "\"It is past one. A game is thirty minutes and the call is at half past. I would rather you were early than interesting.\"" ]
}) });

// Jun-ho: nimmt an, mit der aktuellen Fassung (Box eins).
scene("chal_junho", { steps: CHAL("junho", {
  name: "Park Jun-ho",
  table: "He turns on the fountain rim to face you and deals onto a folded handkerchief, every card squared to its edge.",
  rules: [ { duel: true, steps: [
    "\"Yes.\" He lifts the first box out of the row and closes the gap at once. \"The current version. The other four are history; I keep them to see how far it has come.\"", LEARN("junho_x_five_versions", "junho_5") ] } ],
  win: [ "\"That was good.\" A pause. \"I would propose one adjustment to your fourth turn. I won't. You won; it is your turn, not mine.\"", LEARN("junho_8") ],
  lose: [ "\"Thank you. You nearly had it on turn six. That isn't a consolation. It's a measurement.\"" ],
  affWin: [1, "Beat the current version"], affLose: [1, "Took a note well"],
  again: [ "\"Once is a sample. I would like a second sample, but not today. Today I am finishing the index.\"" ],
  late: [ "\"No. You're called at half past one, and it takes four minutes to walk there. I would be the reason you were late, and I'd have to put it in a document.\"" ]
}) });

// Eloise: wenn man sie nicht hetzt.
scene("chal_eloise", { steps: CHAL("eloise", {
  name: "Eloise Lafayette",
  table: "You play on the paving beside the sketchbook. She takes a long time over every card, and twice stops to look at the sky, as if it had said something.",
  rules: [ { duel: true, steps: [
    { text: "The brush stops." },
    "\"A game. If you don't hurry me. I don't hurry.\"",
    LEARN("eloise_dislike_2"),
    { say: "rowan", text: "\"I won't hurry you.\"" },
    "\"Then yes. Sit where the light's on your hands. I want to see what color they go.\"", LEARN("eloise_habit") ] } ],
  win: [ "\"Oh. You won.\" She looks at the board for a while. \"It went a cold blue at the end, didn't it. I could see it coming, and I didn't mind.\"" ],
  lose: [ "\"Did I win? I think I did.\" She picks up the brush again. \"Your hands went a sort of brick color when it turned. I'll keep that.\"" ],
  affWin: [1, "Didn't hurry her"], affLose: [2, "Didn't hurry her"],
  again: [ "\"Not again. Not today. The tower is still in the middle of saying something, and I have to listen.\"" ],
  late: [ "\"Is it late? People keep telling me that. You go, though. It's on your hand, even if you didn't write it there.\"", LEARN("eloise_3") ]
}) });

// Cas: nimmt an, wenn er kommentieren darf (und übt die letzten Züge ohne Stimme, wenn er das Spiel „gebucht“ hat).
scene("chal_cas", { steps: CHAL("cas", {
  name: "Caspian Abernathy",
  table: "You play on the fountain rim. Cas calls every card as it lands, both sides, in the full broadcast baritone; two boys carrying a trunk stop to listen.",
  rules: [ { duel: true, steps: [
    "\"And a challenge, live, at the fountain!\" The open hand comes up. \"The Wildcard lays down the gauntlet. Abernathy, visibly delighted, accepts.\"",
    "\"On one condition. I call it. Both sides. It's the only way I know how to play.\"",
    LEARN("cas_1"),
    { when: (s)=>!!s.flags["isle_cas_booked"], say: "cas", text: "\"And the last three turns I'll do with the voice off. Practice, for the dome. You'll hear the difference.\"" } ] } ],
  win: [ "\"And it's the Wildcard! Abernathy, gracious in defeat, has no excuse, and will be making one anyway.\"",
  LEARN("cas_3"),
    { text: "Then, without the voice, with a small catch on the first word:" }, "\"G-good game. Really.\"", LEARN("cas_7") ],
  lose: [ "\"Abernathy takes it! A scrappy one, a lucky one, and the box will say a deserved one.\"",
    { text: "He switches the voice off; you can hear him do it." }, "\"You nearly had me on the last turn. I didn't call that bit. I couldn't.\"", LEARN("cas_7") ],
  affWin: [1, "Let him call it"], affLose: [1, "Let him call it"],
  again: [ "\"A rematch? The schedule here at the fountain is full, I'm afraid. The box suggests next week, prime time.\"" ],
  late: [ "\"Not now, I'm afraid. The Wildcard is wanted at the domes at half past one, and the box won't be the reason he's late.\"" ]
}) });

// Victoria: nur, wenn Rowan auf der Fähre nach einem Spiel gefragt hat („nach dem Anlegen“); sonst steht es nicht auf der Karte.
scene("chal_victoria", { steps: CHAL("victoria", {
  name: "Victoria Capulet",
  table: "She closes the parasol, lays it along the bench, and turns the card face down beside her, which you understand to be a considerable honor.",
  rules: [
    { when: (s)=>!!s.flags["victoria_game_after_docks"], duel: true, steps: [
      "\"You asked on the ferry, and I said after the docks.\" She looks at the card in her lap. \"We are after the docks. And the card says 'BENCH again, if you like'.\"",
      LEARN("victoria_5"),
      "\"I find that I should like.\"" ] },
    { no: true, steps: [
      { text: "She looks at the card, and reads it all the way to the bottom." },
      "\"It is not on the card.\"",
      "\"I do not say no. I say: ask Miss Lund to put it on tomorrow's, and then I shall know that it is coming.\"",
      LEARN("victoria_5", "pippa_x_rooms_with_victoria"),
      NOTE("victoria", "Would play you if it were written on her card; it was not on today's.") ] }
  ],
  win: [ "\"You won.\" She considers it. \"It was very lovely. The third card you played was the prettiest. I shall ask Miss Lund to put 'a game' on cards in general.\"", LEARN("victoria_like_3") ],
  lose: [ "\"I won. How lovely the end was.\" She turns the card face up again. \"It was not on the card, and it happened anyway. I find I do not mind. I shall think about why.\"" ],
  affWin: [2, "Kept his promise"], affLose: [2, "Kept his promise"],
  again: [ "\"We have had the game. A lady does not ask for the same thing twice in one afternoon; she waits to be offered it tomorrow.\"", LEARN("victoria_habit") ],
  late: [ "\"The card says supper at six, and you said half past one. You should go to the half past one first.\"" ]
}) });

// ── Rare Hall, am Tor ──
// Eberhart: eine Runde, ein „Gang“; wer ihm das Mischen versprochen hat, mischt vor ihm.
scene("chal_eberhart", { steps: CHAL("eberhart", {
  name: "Eberhart von Düsterwald",
  table: "He sits on the third step, the cat between you like an umpire, both feet flat on the gravel, and waits for you to shuffle first.",
  rules: [ { duel: true, steps: [
    { text: "He considers you for exactly as long as it takes to decide." },
    "\"A bout. Yes. One. We are both called today, and one does not empty oneself before a match.\"",
    { when: (s)=>!!s.flags["eberhart_shuffle_owed"] || !!s.flags["eberhart_saw_shuffle"], say: "eberhart", text: "\"And you will shuffle in front of me. That is the ten minutes as well. Two birds.\"" } ] } ],
  win: [ "\"Good.\" He looks at the board for a long moment. \"You did not hurry the last turn. Most people hurry the last turn.\"", LEARN("eberhart_like_6") ],
  lose: [ "\"Your hands shook until the fourth turn. After that, they did not.\" He gathers the cards. \"Train from the fourth turn.\"", LEARN("eberhart_like_6"), TELL("eberhart", "rowan_x_hands_shake") ],
  affWin: [2, "A clean bout"], affLose: [1, "Stood to the end"],
  again: [ "\"No. One bout before a match. Tomorrow, at five, if you are serious.\" A pause. \"You are not going to be up at five.\"", LEARN("eberhart_1") ],
  late: [ "\"No. It is past one. One does not arrive at a match from another match.\"" ]
}) });

// Mikoto: zitternd, aber ja: Übung für die Kuppel.
scene("chal_mikoto", { steps: CHAL("mikoto", {
  name: "Mikoto Yamaguchi",
  table: "You play on the bottom step of Rare Hall. He lays every card down as if it might bite, giggles at the wrong moments, apologizes, and plays very well.",
  rules: [ { duel: true, steps: [
    { when: (s)=>!!s.flags["flag_mikoto_game"], say: "mikoto", text: "\"Another one? Oh — yes. The skeletons would like that. They like getting up again.\"" },
    { when: (s)=>!s.flags["flag_mikoto_game"], say: "mikoto", text: "\"A game? With me? Now? Oh — yes. No. Yes! I'll apologize all the way through, I should say that now.\"" },
    "\"It's practice. For the dome. That's a good idea, isn't it? Say it's a good idea.\"",
    { say: "rowan", text: "\"It's a good idea.\"" } ] } ],
  win: [ "\"Sorry — no — you won, that's right, that's what's supposed to happen —\" A helpless giggle. \"I'm putting it on the nice list anyway. 'Practiced. Didn't die.'\"", LEARN("mikoto_2", "mikoto_8", "mikoto_x_nice_list") ],
  lose: [ "\"I won? Sorry! I'm so —\" He stops himself, with an effort you can see. \"No. I'm not sorry. I'm writing it down. On the nice list. In ink.\"", LEARN("mikoto_2", "mikoto_8", "mikoto_x_nice_list") ],
  affWin: [2, "Practiced with him"], affLose: [2, "Practiced with him"],
  again: [ "\"Again? I'd love — no. If I play again I'll use up all my luck before the dome. I've worked it out. Tomorrow?\"" ],
  late: [ "\"It's nearly one-thirty! They call you at one-thirty! Go — sorry — go!\"" ]
}) });

// Marit: mit Vergnügen und Echo.
scene("chal_marit", { steps: CHAL("marit", {
  name: "Marit Solberg",
  table: "She stands the trunk on its side for a table and plays on her feet, announcing each card to the façade, which announces it back.",
  rules: [ { duel: true, steps: [
    "\"A **CHALLENGE!**\" Both arms go wide. \"Issued in a courtyard! Before witnesses!\" There are no witnesses. \"Before *architecture!*\"",
    { when: (s)=>!!s.flags["flag_marit_game"], say: "marit", text: "\"The rematch! The *return engagement!* Every great rivalry needs a second act!\"" } ] } ],
  win: [ "\"**ALAS!**\" The courtyard says *alas* back. Then, ordinary and quick: \"That was lovely, actually. You play like somebody listening.\"", LEARN("marit_habit", "marit_1") ],
  lose: [ "\"And the Phoenix **RISES!** To the *stalls!* To the *gods!*\" The courtyard applauds, half a second late. \"…Sorry. Good game. It needed an ending.\"", LEARN("marit_habit", "marit_1") ],
  affWin: [2, "Played to the echo"], affLose: [2, "Played to the echo"],
  again: [ "\"An encore? Not today! An encore must be *earned*, by an evening, with a sunset. Come back when there is one.\"" ],
  late: [ "\"The Domes! Half past one! Your **ENTRANCE** awaits, and I will not be the reason it's late!\"" ]
}) });

// ── Trial Domes: Spectral wartet ──
// Gideon: nur mit Einsatz (zehn Smug Coins, beidseitig); bezieht sich auf den Tisch auf der Fähre. Zwanzig nimmt er an.
// „Etwas, das du willst“: hat Rowan Georgies Ei noch (Common, ein Geschenk; OWNS mit "common"), will er das (gegen seinen
// prismatischen Guardian Beast Long – er zahlt bewusst viel zu viel, es geht ihm um das Geschenk; verloren → gideon_has_georgie_egg);
// sonst eine ehrliche Antwort auf eine Frage seiner Wahl (gideon_owed_answer) gegen zehn.
scene("chal_gideon", { steps: CHAL("gideon", {
  name: "Gideon Pryce",
  table: "He does not sit on the grass. He finds the end of a bench by the path, wipes nothing off it, and deals with the gloves on.",
  rules: [
    { when: (s)=>(s.coins || 0) < 10, steps: [
      "\"I play for a stake, Mr. Vance. Ten Smug Coins.\" His glance takes in your pockets. \"I should not dream of playing you for what you have not got.\"", LEARN("gideon_x_never_for_nothing") ] },
    { bet: {
      take: "\"Ten. Done.\"",
      leave: "\"I'll keep my ten.\"",
      no: [ "\"How resourceful.\" He adjusts one glove. \"Then we both keep everything, and learn nothing.\"", LEARN("gideon_habit") ],
      prize: { coins: 10, text: "He counts ten Smug Coins into your palm without taking off the gloves, and does not watch them go." },
      stake: { coins: 10, text: "You pay him ten. He drops them into a pocket without counting them, which is somehow worse." } },
      haggle: [
        { text: "\"Twenty, then. Since it isn't the money.\"", when: COINS(20), steps: [
          "\"Twenty.\" The smallest pause. \"You do want me to watch you mind. How generous.\"" ],
          prize: { coins: 20, text: "He counts twenty Smug Coins into your palm, two at a time, and writes nothing down until you have looked away." },
          stake: { coins: 20, text: "You pay him twenty. He weighs them in one gloved hand, as if the number were a fact about you, and pockets them." },
          noteWin: "Played you for twenty Smug Coins before the placements, and lost.",
          noteLose: "Played you for twenty Smug Coins before the placements, and won." },
        { text: "\"Not coins. Play me for something you actually want.\"", answers: [
          { when: (s)=>!!s.flags["georgie_gave_egg"] && OWNS(s, "Shimmering Dragonegg", "common"), steps: [
            "\"Something I want.\" He looks at your deck box as if it were made of glass. \"The Santa girl gave you an egg on the boat. Shimmering Dragonegg. A common, worth nothing to anybody but her.\"",
            LEARN("gideon_4"),
            "\"Against it, a Guardian Beast Long. Prismatic. Forty times the egg, at a guess. That is how much I should like to have it.\"" ],
            counter: { take: "\"The egg against your Long. Done.\"", leave: "\"Not the egg. It was a present.\"",
              no: [ "\"How sentimental.\" Soft. \"Then ten, as I said. Or nothing.\"" ],
              prize: { card: "Guardian Beast Long", rarity: "prismatic",
                text: "He draws a Guardian Beast Long out of its sleeve with two gloved fingers and lays it on your side of the bench, face up, as if returning a glove." },
              stake: { card: "Shimmering Dragonegg", rarity: "common", flag: "gideon_has_georgie_egg",
                text: "You hand him the egg. He sleeves it at once, in one of his own sleeves, and it goes into his breast pocket." },
              noteWin: "Played you for Georgie's egg against his own prismatic Guardian Beast Long, and lost the Long.",
              noteLose: "Won Georgie's Shimmering Dragonegg off you before the placements. Keeps it in his breast pocket." } },
          { steps: [
            "\"Something I want.\" A cool look. \"Very well. If I win, you answer one question of mine. Honestly. At a time I choose.\"",
            "\"If you win, I pay ten all the same. An answer is worth more than ten coins. I am being generous.\"" ],
            counter: { take: "\"One question. Done.\"", leave: "\"I'll stick to coins.\"", back: true,
              prize: { coins: 10, text: "He counts ten Smug Coins into your palm without taking off the gloves. \"Keep your answers,\" he says. \"For now.\"" },
              stake: { flag: "gideon_owed_answer", text: "He takes out a small black notebook, writes one line, and puts it away without showing you." },
              noteWin: "Played you for ten Smug Coins against one honest answer, and lost.",
              noteLose: "Won a promise off you before the placements: one honest answer, to a question of his choosing, when he chooses." } } ] } ],
      steps: [
      { when: (s)=>!!s.flags["ferry_table_won"], say: "gideon", text: "\"You have had one stake out of me today: a duffel, the length of the cove.\" A small, cool smile. \"Let us try something lighter.\"" },
      { when: (s)=>!!s.flags["ferry_table_lost"], say: "gideon", text: "\"You carried my cases up the hill. Let us see whether you can carry a lighter loss.\"" },
      "\"Ten Smug Coins. It is not the money. It is that you would mind losing it, and I should like to see you mind.\"", LEARN("gideon_x_never_for_nothing") ] }
  ],
  win: [ "\"Well.\" The gloves are adjusted, finger by finger. \"I shall have to change a line in a notebook. I do not enjoy changing lines.\"", LEARN("gideon_8", "gideon_1") ],
  lose: [ "\"There.\" Soft, clipped. \"You looked at the dome door twice. I was the one who was supposed to be watching the door.\"", LEARN("gideon_1") ],
  affWin: [1, "Paid his stake"], affLose: [1, "Paid his stake"],
  noteWin: "Played you for ten Smug Coins before the placements, and lost.",
  noteLose: "Played you for ten Smug Coins before the placements, and won.",
  again: [ "\"Once is a stake. Twice is a habit, and habits are what one files about other people.\"" ],
  late: [ "\"They call the whole year at half past one. I should not like to be the reason the Wildcard was late; it would be the only thing anybody said about me today.\"" ]
}) });

// Magnus: nicht inoffiziell. Wenn er Rowan überholt, dann auf der Tafel.
scene("chal_magnus", { steps: CHAL("magnus", {
  name: "Magnus Prospero",
  rules: [ { no: true, steps: [
    "\"No.\" He does not look up from the tablet.",
    { when: (s)=>!!s.flags["beat_magnus"], say: "magnus", text: "\"The ferry did not count. Neither would this.\"" },
    { when: (s)=>!!s.flags["flag_magnus_played"] && !s.flags["beat_magnus"], say: "magnus", text: "\"I have one off you already. Casual, ferry, unofficial. I am not adding a second footnote.\"" },
    "\"Not on a lawn, and not off the record. When I put you below me, Vance, it will be on the board, and it will clatter.\"",
    LEARN("magnus_x_rival_rowan"),
    NOTE("magnus", "Will not play you off the record: he means to beat you on the board, where it counts.") ] } ]
}) });

// Ashton: dankbar für die Ablenkung; Rowan setzt bei ihm nie etwas (Tischpreis nur von Ashton). Will Rowan es „interessant“
// machen: Gegenangebot Booster Pack gegen ein Kompliment an die junge Dame auf dem Stuhl (ashton_owed_word); nach dem Fährenspiel
// nicht (Rowan spielt er „for nothing of yours“).
scene("chal_ashton", { steps: CHAL("ashton", {
  name: "Ashton Beaumont-Lyle",
  stakes: { stake: false },
  table: "He spreads a silk handkerchief on the grass before he will kneel on it, and deals with the rose still in his lapel.",
  rules: [ { duel: true, steps: [
    "\"A game? Now?\" The deck stops mid-square. \"Vance, you are a lifesaver. If they call Beaumont halfway through, I shall concede with enormous grace, and you will tell everybody I was winning.\"",
    { when: (s)=>!!s.flags["flag_ashton_game"], say: "ashton", text: "\"No stake from you, as before. I find I like playing you for nothing of yours. One so seldom gets to.\"" } ],
    haggle: [ { text: "\"Shall we make it interesting?\"", answers: [
      { when: (s)=>!!s.flags["flag_ashton_game"], steps: [
        "\"With you? Certainly not.\" He looks very pleased. \"You I play for nothing of yours. It is the one luxury I have that nobody bought me.\"", LEARN("ashton_8") ] },
      { steps: [ "\"Interesting.\" He tastes the word. \"Very well. If you win, a Booster Pack. I have a drawer of them; they breed.\"",
      LEARN("ashton_5"),
          "\"If I win, you tell the young lady on the chair that I played beautifully. In those words. Not 'well'. *Beautifully.*\"", LEARN("ashton_x_eyes_jessica") ],
        counter: { take: "\"A pack against a compliment. Done.\"", leave: "\"Then for the sheer beauty of it.\"",
          prize: { pack: 1, text: "He produces a Booster Pack from an inside pocket, still sealed, and hands it over with a small bow from the knees." },
          stake: { flag: "ashton_owed_word" },
          noteWin: "Lost a game to you on the lawn, and paid a Booster Pack for it with a bow.",
          noteLose: "Won a promise off you on the lawn: you are to tell the young lady on the chair that he played beautifully. In those words." } } ] } ] } ],
  win: [ "\"Beaten. On a lawn. In front of the Tower.\" His eyes go, for less than a second, to the folding chair. \"…Did she see?\"", LEARN("ashton_x_eyes_jessica", "ashton_1") ],
  lose: [ "\"Do mention it, won't you? To anybody who asks. And to the young lady on the chair, if she doesn't.\"", LEARN("ashton_1") ],
  affWin: [1, "Rescued him"], affLose: [1, "Rescued him"],
  again: [ "\"Twice? My dear Vance, I should be worn out before the examiners got to me. Go and rescue somebody else.\"" ],
  late: [ "\"They'll be calling the whole year any minute, you and me included. Go, Vance, before I make us both late out of pure selfishness.\"" ]
}) });

// Jessica: nicht auf dem Rasen; sie setzt Zeit und Ort schriftlich fest.
scene("chal_jessica", { steps: CHAL("jessica", {
  name: "Jessica Montclair",
  rules: [ { no: true, steps: [
    { when: (s)=>!!s.flags["jessica_game_promised"], say: "jessica", text: "\"In writing, I said. A time and a place.\" One finger lifts from the casket lid. \"This is a lawn, and you are asking. Be patient. It will be worth it.\"" },
    { when: (s)=>!s.flags["jessica_game_promised"], say: "jessica", text: "\"On a lawn? In this heat, under a loudspeaker?\" A slight cooling. \"No. When I play you, there will be somewhere to sit, and a time, in writing.\"" },
    Object.assign(LEARN("jessica_like_1"), { when: (s)=>!s.flags["jessica_game_promised"] }),
    NOTE("jessica", "Will play you, she says, at a time and place she sets in writing; not on a lawn.") ] } ]
}) });

// ── Jessicas schriftliche Einladung (erledigt O-033) ──
// Versprochen auf dem Rasen („a time and a place, in writing“: isle_jessica → jessica_game_promised, oder chal_jessica oben).
//   · jessica_card: Tag 2–3 ab 17:00 oder Tag 4 bis 14:00 in Bungalow 7: gravierte Karte unter der Tür (Donnerstag = Tag 4, 16:00,
//     Terrasse des Spectral Tower). Flag jessica_card_got (gelesen: jessica_tea, jessica_tea_cold, calendar-ui.js).
//   · jessica_tea: Tag 4, 15:45–17:15 am Spectral Terrace; Tee und eine Partie ohne Einsatz; ab 16:11 „zu spät“. Flag jessica_tea_done.
//   · jessica_tea_cold: nicht gekommen → Tag 4 ab 19:00 (bis Tag 6) eine zweite Karte unter der Tür.
const J_PROMISED = (s)=>!!s.flags["jessica_game_promised"] || !!(s.scenesDone || {})["chal_jessica"];
scene("jessica_card", {
  background: "commons_room",
  steps: [
    { text: "Under the door of bungalow 7, face down on the boards, lies a small white card. It is heavier than a card has any need to be, and its edges are gilded." },
    { text: "On the front, engraved, a swallow. On the back, in violet ink, in a hand that has been taught:" },
    { text: "\"Mr. Vance. Thursday, at four o'clock, the terrace of the Spectral Tower. Two chairs, tea, and a game. Be punctual. — J. M.\"" },
    { when: (s)=>s.day >= 4, think: "Thursday is today. Four o'clock, the Spectral Terrace." },
    { when: (s)=>s.day < 4, think: "A time and a place, in writing. She said she would." },
    NOTE("jessica", "Sent an engraved card under the door of bungalow 7: Thursday at four, the Spectral Terrace. Two chairs, tea and a game. Be punctual."),
    { flag: "jessica_card_got" },
    { time: 2 }
  ]
});

scene("jessica_tea", {
  steps: [
    { show: "jessica" },
    { text: "At the far end of the Spectral Terrace, under the one umbrella that does not flap, two chairs face each other across a small iron table. On it: a teapot, two cups, and a deck, already squared." },
    { when: (s)=>s.minutes <= 970, say: "jessica", text: "\"Mr. Vance. You are punctual. I had a small wager with myself, and I have won it.\"" },
    { when: (s)=>s.minutes <= 970, ...AFF("jessica", 1, "Came to tea on time") },
    { when: (s)=>s.minutes > 970, say: "jessica", text: "\"You are late, Mr. Vance. I have poured the tea twice. The first pot I drank myself, out of spite.\"" },
    { when: (s)=>s.minutes > 970, ...AFF("jessica", -1, "Came late to tea") },
    { say: "jessica", text: "\"Sit. The milk is in the little jug. The game is the reason; the tea is the manners. We play for nothing. I find it is the only stake that keeps people honest.\"" },
    { duel: "jessica_tea", arena: "dueltisch", opponent: "jessica", opponentName: "Jessica Montclair", mustWin: false,
      onWin: [
        { say: "jessica", text: "\"Well played.\" She sets her cup down without a sound. \"Not beautifully. Well. I find I prefer it.\"" },
        AFF("jessica", 1, "Played her well"),
        NOTE("jessica", "Lost to you over tea on the Spectral Terrace, at the time she had set in writing. 'Not beautifully. Well. I find I prefer it.'") ],
      onLose: [
        { say: "jessica", text: "\"Thank you for the game.\" She fills your cup before her own. \"You played to win, and not to be watched. That is rarer on this island than you would think.\"" },
        AFF("jessica", 1, "Played to win, not to be watched"),
        NOTE("jessica", "Beat you over tea on the Spectral Terrace, at the time she had set in writing, and poured your cup first.") ] },
    { text: "She does not reach for the cards again. Beyond the balustrade the lawns run down to the water, and somewhere below somebody is calling a score. The tea is still hot. That, evidently, is allowed for too." },
    { choice: [
      { text: "\"Why in writing? You could have just told me.\"", steps: [
        { say: "rowan", text: "\"Why in writing? You could have just told me.\"" },
        { say: "jessica", text: "\"Something said on a lawn belongs to everybody who was on the lawn. A card belongs to the person who keeps it.\" She turns her cup a few degrees by the handle. \"And one cannot say afterwards that one meant something else.\"" },
        { when: (s)=>KNOWS(s, "jessica_x_ended_by_letter"), say: "jessica", text: "\"I am strict about it. Beginnings in writing. Once, an end.\"" },
        AFF("jessica", 1, "Asked about the card"),
        NOTE("jessica", "Why she invites in writing: 'Something said on a lawn belongs to everybody who was on the lawn. A card belongs to the person who keeps it.'")
      ] },
      { text: "\"Who usually sits here?\"", steps: [
        { say: "rowan", text: "\"Who usually sits here?\"" },
        { say: "jessica", text: "\"Whoever I have arranged for.\" A pause, in which she seems to go through them. \"A coat, quite often. I plan a good many afternoons for other people, Mr. Vance. They are very happy ones. I see them from up here.\"" },
        LEARN("jessica_x_rarely_invited"),
        { say: "rowan", text: "\"That's a good chair for a coat.\"" },
        { say: "jessica", text: "\"It is a dreadful waste of one.\" And she laughs: once, quietly, and looks round to see whether anybody heard." },
        AFF("jessica", 1, "Asked about the chair")
      ] },
      { text: "Pick up the pot and fill her cup.", steps: [
        { text: "You fill her cup first, turn the handle toward her and set the pot down with the spout to the wall. Your hands do all of it without asking you." },
        { say: "jessica", text: "\"Somebody taught you that.\"" },
        { say: "rowan", text: "\"My aunt. She keeps a kettle in the back of the laundromat. A dryer takes forty minutes.\"" },
        TELL("jessica", "rowan_x_laundromat_work"),
        { say: "jessica", text: "\"Forty minutes.\" She considers it with what looks very like professional respect. \"Then your aunt has given more people tea than this entire Tower. I should like that said to her, if you write.\"" },
        AFF("jessica", 1, "Poured the tea properly")
      ] }
    ] },
    { say: "jessica", text: "\"Another time, perhaps. I shall send another card.\" The corner of her mouth moves. \"I am fond of the engraver.\"" },
    { flag: "jessica_tea_done" },
    { time: 40 }
  ]
});

scene("jessica_tea_cold", {
  background: "commons_room",
  steps: [
    { text: "Under the door of bungalow 7 there is a second white card with gilded edges. The swallow on the front is the same. The ink on the back is a shade darker." },
    { text: "\"Mr. Vance. The tea went cold at a quarter past five. I drank both cups. — J. M.\"" },
    { think: "Thursday at four. I wasn't there." },
    AFF("jessica", -1, "Didn't come to tea"),
    NOTE("jessica", "Waited on the Spectral Terrace with tea and a deck at the time she had set in writing; you did not come. 'I drank both cups.'"),
    { time: 1 }
  ]
});

STORY.world.events.push(
  { id: "ev_jessica_card", scene: "jessica_card", at: "commons_room",
    when: (s)=>J_PROMISED(s) && !s.flags["jessica_card_got"] && ((s.day >= 2 && s.day <= 3 && s.minutes >= 1020) || (s.day === 4 && s.minutes < 840)) },
  { id: "ev_jessica_tea", scene: "jessica_tea", at: "spectral_terrace", day: 4, from: "15:45", to: "17:15",
    when: (s)=>!!s.flags["jessica_card_got"] && !s.flags["jessica_tea_done"] },
  { id: "ev_jessica_tea_cold", scene: "jessica_tea_cold", at: "commons_room",
    when: (s)=>!!s.flags["jessica_card_got"] && !s.flags["jessica_tea_done"] && ((s.day === 4 && s.minutes >= 1140) || (s.day >= 5 && s.day <= 6)) }
);

// Georgie: ja; Warten ist schlimmer. Hat Rowan auf der Fähre „später“ gesagt, ist jetzt später.
scene("chal_georgie", { steps: CHAL("georgie", {
  name: "Georgie Santa",
  table: "She sets the plush dragon on the grass at her left elbow, facing the board, and the moment the first card is in her hand she stops being small.",
  rules: [ { duel: true, steps: [
    { when: (s)=>!!s.flags["georgie_game_later"] && !s.flags["flag_georgie_played"], say: "georgie", text: "\"Is it later now?\" Very quietly. \"You said later. On the boat.\"" },
    { when: (s)=>!!s.flags["georgie_game_later"] && !s.flags["flag_georgie_played"], say: "rowan", text: "\"It's later now.\"" },
    { when: (s)=>!!s.flags["flag_georgie_played"], say: "georgie", text: "\"Again? Like on the boat?\" The fingers loosen on the box, a little." },
    "\"Here? On the grass?\" She looks at the dome door, then at you. \"…Yes. It's better than waiting. Waiting's the worst bit.\"", LEARN("georgie_x_hates_waiting") ] } ],
  win: [ "\"…You saw it.\" She looks at the board, completely still. \"Nobody sees it. Good game. That's a really good game.\"", LEARN("georgie_2") ],
  lose: [ "\"Sorry.\"", { text: "She says it at once, the way other people say 'good game', and goes pink." },
  LEARN("georgie_habit", "georgie_2"),
    "\"I mean — thank you. It helped. I don't mind the walking in so much now.\"" ],
  affWin: [2, "Played her properly"], affLose: [2, "Played her before the dome"],
  again: [ "\"I'd better not.\" Small. \"If I play again, I'll have had my game already, and the real one will be a second one.\"" ],
  late: [ "\"It's nearly half past one. They'll call you.\" She looks worried on your behalf. \"Count the steps going in. It helps.\"", LEARN("georgie_x_hates_waiting") ]
}) });

// Anni: nicht in Sichtweite eines Turniertischs (eine Regel dagegen gibt es nicht; sie entwirft eine).
scene("chal_anni", { steps: CHAL("anni", {
  name: "Anneliese Brandt",
  rules: [ { no: true, steps: [
    "\"On the lawn of a dome in session?\" The pen comes up. \"Unsanctioned play within sight of a measurement table. There is no paragraph against it.\"",
    "\"There ought to be. I am drafting one. No, thank you.\"",
    LEARN("anni_x_no_play_near_tables", "anni_habit"),
    NOTE("anni", "Will not play within sight of a judged table, though she admits no rule forbids it.") ] } ]
}) });

// Branden: endlich einer, der mit ihm übt. Auch wenn Rowan ihn auf der Fähre gescholten hat.
scene("chal_branden", { steps: CHAL("branden", {
  name: "Branden Sunflower",
  table: "He sits cross-legged on the curb, sleeves pushed up three times, and deals so fast that one card ends up in the daisies.",
  rules: [ { duel: true, steps: [
    { when: (s)=>!!s.flags["flag_branden_game"], say: "branden", text: "\"A REMATCH! Rematches count. That's well known.\"" },
    { when: (s)=>!s.flags["flag_branden_game"] && !!s.flags["branden_scolded"], say: "branden", text: "\"You told me *off*. About the lifebuoy.\" Arms folded. Then, very fast: \"…Fine. Only because everybody else is *concentrating*.\"" },
    { when: (s)=>!s.flags["flag_branden_game"] && !s.flags["branden_scolded"], say: "branden", text: "\"A GAME? FINALLY! Somebody *brave!* Everybody else is *concentrating*.\"" },
    "\"It's practice. Practice doesn't count unless I win. That's a rule. It's *my* rule.\"", LEARN("branden_habit") ] } ],
  win: [ "\"That was PRACTICE. Practice doesn't count. I *said*.\"", { text: "He gathers the cards very fast, and does not look at you." },
    "\"…You did the thing at the end really well. Don't write that down.\"" ],
  lose: [ "\"YES! HA! Practice counts when I win! Write it DOWN!\"" ],
  affWin: [2, "Played him first"], affLose: [2, "Played him first"],
  again: [ "\"No! I'm *warmed up* now. If I play you again I'll be warmed *down*. Come back when I've won.\"" ],
  late: [ "\"It's nearly one-thirty, ancient person. They'll call *you*. Go! Shoo!\"" ]
}) });

// ── Bungalow 7: Rowans Mitbewohner ──
// Die Zimmer-Szenen von Nathan und Baylee (früher auch in 13-13-ferry-docks.js), mit der Option zum Herausfordern.
scene("bungalow_nathan", {
  steps: [
    { when: (s)=>!!s.flags["nathan_room_talked"], jump: "again" },
    { text: "Nathan has tipped the whole contents of his duffel onto his blanket and is sorting it, with enormous seriousness, into piles. The piles do not seem to have a system." },
    { say: "nathan", text: "\"Rowan! I'm making a BASE! Everything has a place! The socks go over there! The… other socks go over there!\"" },
    { flag: "nathan_room_talked" },
    { jump: "menu" },
    { label: "again" },
    { say: "nathan", text: "\"Hey! Come to admire the base?\"" },
    { label: "menu" },
    { choice: [
      { text: "\"Can I ask you something, Nathan?\"", when: (s)=>!s.flags["chat_nathan_done"], steps: [
        { say: "rowan", text: "\"Can I ask you something, Nathan?\"" },
        { scene: "chat_nathan" }
      ] },
      { text: "\"Talk me through your deck, if you've got a minute.\"", when: (s)=>!s.flags["shop_nathan_done"], steps: [
        { say: "rowan", text: "\"Talk me through your deck, if you've got a minute.\"" },
        { scene: "shop_nathan" }
      ] },
      { text: "\"How are you finding it so far?\"", when: (s)=>!s.flags["nathan_room_feel"], steps: [
        { say: "rowan", text: "\"How are you finding it so far?\"" },
        { say: "nathan", text: "\"Loud! It's LOUD! The sea's loud, the geckos are loud, Baylee's *breathing* is loud, and I'm — I'm the loudest. It's like coming home, except nobody's yelled at me yet.\"" },
        LEARN("nathan_3"),
        { say: "nathan", text: "\"Don't tell Baylee about the breathing.\"" },
        { flag: "nathan_room_feel" }
      ] },
      CHALLENGE("nathan"),
      { text: "\"Carry on. I'll leave you to the base.\"", steps: [
        { say: "rowan", text: "\"Carry on. I'll leave you to the base.\"" }
      ] }
    ] },
    { time: 4 }
  ]
});

scene("bungalow_baylee", {
  steps: [
    { when: (s)=>!!s.flags["baylee_room_talked"], jump: "again" },
    { text: "The four things on Baylee's trunk have not moved by a hair. He is sitting on the edge of the deep-blue bed with his hat in his hands, looking at the tournament poster as if it were a person he had been introduced to." },
    { say: "baylee", text: "\"…Rowan.\" A small nod. \"It's a good room.\"" },
    { flag: "baylee_room_talked" },
    { jump: "menu" },
    { label: "again" },
    { say: "baylee", text: "\"Mm.\"" },
    { label: "menu" },
    { choice: [
      { text: "\"Can I ask you a few things, Baylee?\"", when: (s)=>!s.flags["chat_baylee_done"], steps: [
        { say: "rowan", text: "\"Can I ask you a few things, Baylee?\"" },
        { scene: "chat_baylee" }
      ] },
      { text: "\"Do you want to talk about your deck?\"", when: (s)=>!s.flags["deck_known_baylee"], steps: [
        { say: "rowan", text: "\"Do you want to talk about your deck?\"" },
        { scene: "deck_baylee" }
      ] },
      { text: "\"Is it all right, sharing with Nathan? He's a lot.\"", when: (s)=>!s.flags["baylee_room_feel"], steps: [
        { say: "rowan", text: "\"Is it all right, sharing with Nathan? He's a lot.\"" },
        { say: "baylee", text: "\"He talks. I listen. It evens out.\"" },
        { text: "A very long pause, with a gull in it." },
        { say: "baylee", text: "\"He's a good one. He just doesn't know where the volume knob is.\"" },
        LEARN("baylee_x_on_nathan"),
        { flag: "baylee_room_feel" }
      ] },
      CHALLENGE("baylee"),
      { text: "\"Carry on. I'll leave you in peace.\"", steps: [
        { say: "rowan", text: "\"Carry on. I'll leave you in peace.\"" }
      ] }
    ] },
    { time: 4 }
  ]
});

// Nathan: begeistert ja („ein Pro trainiert vor dem Spiel“); nach dem Bettduell will er Revanche bzw. den Sieg bestätigen.
scene("chal_nathan", { steps: CHAL("nathan", {
  name: "Nathan Whisper",
  ask: "\"Fancy a game before they call us?\"",
  table: "He sweeps half the base off the blanket to make a table. Two piles of socks merge for ever. Baylee, on the other bed, turns round to watch.",
  rules: [ { duel: true, steps: [
    "\"A GAME? Before the DOMES? That's what PROS do! They warm up! I'm a pro now, I've decided!\"",
    { when: (s)=>s.duels["bed_duel"] === "won", say: "nathan", text: "\"And I want the window back. Not really. A bit. It's a REMATCH, is what it is.\"" },
    { when: (s)=>s.duels["bed_duel"] === "lost", say: "nathan", text: "\"Same as the bed! Except there's no bed left, so we're playing for GLORY. And the table stakes. But mostly GLORY.\"" },
    { when: (s)=>!s.duels["bed_duel"] && s.duels["ferry_nathan"] === "won", say: "nathan", text: "\"And you beat me on the life jackets, so I'm OWED one! That's how it works! I'm pretty sure that's how it works!\"" },
    { when: (s)=>!s.duels["bed_duel"] && s.duels["ferry_nathan"] === "lost", say: "nathan", text: "\"Same as the life jackets! Except nobody has to give the table back if we SINK!\"" },
    { say: "baylee", text: "\"Keep it down. Walls are thin.\"" } ] } ],
  win: [ "\"NO! The War Counselors were counseling SO well!\" He flops back onto the socks. \"…Okay, that was good. That was really good. Don't tell anyone in the dome how good, I want to beat you in front of them first.\"" ],
  lose: [ "\"YES! Baylee! BAYLEE! Did you see?\"", { say: "baylee", text: "\"Saw.\"" }, "\"He SAW! That's a witness! That counts!\"" ],
  affWin: [1, "Warmed up with him"], affLose: [2, "Let him have a witness"],
  noteWin: "Played you in bungalow 7 before the placements, and lost loudly.",
  noteLose: "Beat you in bungalow 7 before the placements, with Baylee as witness.",
  again: [ "\"Again? I'd LOVE to, but I've got to finish the base, or the socks win.\"" ],
  late: [ "\"It's nearly one-thirty! Tomi's going to come running! GO, Rowan, go and be early for once!\"" ]
}) });

// Baylee: ruhig ja, „quick one, casual“ — mit Bezug auf das Angebot und das Spiel auf der Fähre.
scene("chal_baylee", { steps: CHAL("baylee", {
  name: "Baylee Halvorsen",
  table: "He puts his hat on the trunk beside the four things, sits square on the edge of the bed, and deals on the blanket between you, slowly, a card at a time.",
  rules: [ { duel: true, steps: [
    { text: "He thinks about it for several seconds." },
    { when: (s)=>!!s.flags["flag_baylee_game"], say: "baylee", text: "\"Again? …Could do. Like the boat. Quick one.\"" },
    { when: (s)=>!s.flags["flag_baylee_game"] && !!s.flags["baylee_game_offered"], say: "baylee", text: "\"Said on the boat I'd play.\" A slow nod. \"Quick one. Casual.\"" },
    { when: (s)=>!s.flags["flag_baylee_game"] && !s.flags["baylee_game_offered"], say: "baylee", text: "\"…Could do. Quick one. Casual.\"" } ] } ],
  win: [ "\"Good game.\" A long pause. \"You'll do fine in there.\"", LEARN("baylee_x_slow_player") ],
  lose: [ { text: "He looks at his big dinosaurs for a while." }, "\"Huh. Lucky.\" Then, more quietly: \"You'll do fine in there anyway.\"", LEARN("baylee_x_slow_player") ],
  affWin: [1, "Quick one, casual"], affLose: [1, "Took it easy"],
  noteWin: "Played you a quick, casual game in bungalow 7 before the placements.",
  noteLose: "Played you a quick, casual game in bungalow 7 before the placements.",
  again: [ "\"One's plenty.\" He puts the hat back on. \"Save some for the dome.\"" ],
  late: [ "\"One-thirty.\" He nods at the door. \"Go on.\"" ]
}) });

})(defineWorld,defineScene);</script>
