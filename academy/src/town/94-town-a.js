<script>/* 94-town-a.js */
// STADTFIGUREN, Main Street (1): Inês (Café Cantrip), Ravi, Aurèle und Tinka (Maison Topdeck), der Proprietor (Second Draw Pawn &
// Loan), Hesper (Quigley & Daughter), Sal (Barbierstube), Bram (De Wit's). Rahmen, Plätze, Decks: 94-town-0.js (STORY.town8).
// Aufgaben (Flags t8_*; Gegenstände in S.items):
//   Inês: die Lisbon-Karte („Lisbon Final Card“, beim Proprietor 25 SC) → Geschichte des Finales, Karte Wisdom; danach ihr Geheimnis.
//   Ravi: „The Undercard“ (ab Zuneigung 5): decken (t8_ravi_cover) oder Schweigegeld nehmen (t8_ravi_hush, 10 SC, −3).
//   Tinka: ihre Sleeve-Skizze („Tinka's Sleeve Sketch“) geht über Juno an den Freitags-Draft (94-town-b.js, Juno).
//   Proprietor: Commons aus den Schalen (je Karte einmal, 25 SC), Kuriositäten für andere Aufgaben (Lisbon Final Card, Guitar nach
//     Olas Geständnis, Opera Record, Punk Record, Sheet Music); sein Name bleibt Pfand.
//   Sal: wer ihn im Duell schlägt, steht als zehnter Eintrag in seinem Buch (Geheimnis).
//   Bram: das Brot auf der Hafenbank („Bench Loaf“) → Old Tamsin (94-town-c.js); Coconut Rolls für die Ruiz-Zwillinge.
(function (world, scene) {
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, SAT, SUN, FRI, SHOPS_OPEN, SHUT, WEAR, WEAR_HAS, ROTA } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;

// ═══════════ Inês Carvalho, Café Cantrip ═══════════
{ const I = say("ines");
TALK("ines", {
  meet: [
    N("Behind the counter of Café Cantrip a short, solid woman in a yellow headscarf is chalking the menu, reading glasses swinging on a pearl chain. Every drink on the board has the name of a Spell."),
    I("\"Sit, filho. Tell me your deck while the milk heats. No, the real list, not the one you tell girls.\"", { alias: "Woman in a yellow headscarf" }),
    I("\"Inês. This is my café. The Counterspell is a double ristretto. You drink it before you say something stupid.\""),
    LEARN("ines_1"), MET("ines", "Inês Carvalho")],
  hello: [
    { w: (s) => !!s.flags.t8_ines_secret, n: "Inês sets a cup in front of you before you have ordered. The foam has a small, crooked sword drawn in it.", t: "\"For the boy who keeps secrets. Drink it before it goes cold. Cold coffee is a sin, filho.\"" },
    { w: AFF_("ines", 4), n: "The espresso machine hisses. Inês waves her cloth at you without looking up.", t: "\"Filho! The usual? One day I name a drink after you. Something with a long casting time.\"" },
    { w: (s) => DOW(s) === SAT || DOW(s) === SUN, n: "The weekend crowd fills the terrace. At the counter, a tall barista is drawing something in the milk foam with great ceremony.", t: "\"Busy, busy. Sit where you can. Ravi! Stop drawing and serve.\"" },
    { n: "Café Cantrip smells of burnt sugar and hot milk. Inês wipes a ring off the counter.", t: "\"Sit, sit. What are we drinking?\"" }],
  topics: [
    TOPIC("ines_order", "Order something.", [
      I("\"Today the board says: Counterspell, Icebolt, and the Treasure Chest, which is a croissant. Nobody believes me, but it is.\""),
      { choice: [
        BUY("A Counterspell. (Coffee, 4 Smug Coins)", 4, [GET("Coffee"), I("\"Double ristretto. You drink it, and for one hour you are cleverer than you are tired. That is all coffee is.\"")]),
        BUY("An Icebolt. (Iced Tea, 4 Smug Coins)", 4, [GET("Iced Tea"), I("\"Iced tea with lemon. For the hot afternoon, when the brain wants to lie down in the shade.\"")]),
        BUY("A Treasure Chest. (Pastry, 3 Smug Coins)", 3, [GET("Pastry"), I("\"Open it slowly. The best things in a Treasure Chest are the flakes on your shirt.\"")]),
        O("\"Just looking at the board.\"", [N("Inês sets an espresso in front of you anyway. It is about the size of a thimble."), I("\"The board is long. This is for the reading.\"")])] },
      { when: NF("t8_ines_first"), run: (s) => { s.flags.t8_ines_first = true; } }], { repeat: true, hint: "Shop", noEcho: true, time: 3 }),
    TOPIC("ines_wifi", "\"What's the Wi-Fi password?\"", [
      N("The cloth stops moving. Somewhere, the milk steamer whines and dies."),
      I("\"There is a password. It is 'look at the person you are sitting with'.\" She takes your cup away to refill it, which is somehow worse."),
      LEARN("ines_5", "ines_dislike_1"), DOWN("ines", "Asked for the Wi-Fi password")], { when: F("t8_ines_first") }),
    TOPIC("ines_spells", "\"Why name every drink after a Spell?\"", [
      I("\"Because a drink and a Spell are the same thing. You pay, you wait, and if you did it right, something happens.\""),
      I("\"So. If I named a drink after you, filho, what would it be?\""),
      { choice: [
        O("\"A Counterspell. I usually talk before I think.\"", [I("\"Ha! Honest. Honest people get extra foam.\" She means it: the foam reaches the rim."), UP("ines", "Told her he talks before he thinks")]),
        O("\"Something slow. I like to see the whole board first.\"", [I("\"Slow is good. Slow is a control deck. Slow drinks it hot and still finishes first.\"")]),
        O("\"Whatever's strongest in the meta right now.\"", [I("\"The meta.\" The cloth goes round once, slowly, on a counter that is already clean. \"In my café the meta is coffee. It was coffee before you were born.\""), LEARN("ines_dislike_2"), DOWN("ines", "Talked about the meta")])] }]),
    TOPIC("ines_deck", "\"You said to tell you my deck. Do you play?\"", [
      I("\"I played. Now I play once a week. A control deck, very old: it sits, it answers, it waits for one perfect turn.\""),
      I("\"Nothing happens until everything happens. That is coffee, and that is cards.\""),
      DECK("ines"), LEARN("ines_deck"),
      { choice: [
        O("Walk her through your own list, card by card.", [N("She listens with her chin on her fist, nodding at the cheap cards and frowning at one expensive one."), I("\"Good. A real list. Cut that one, it is there because it is shiny. The rest is you.\""), LEARN("ines_like_2"), UP("ines", "Explained his deck at her counter")]),
        O("\"Maybe another time.\"", [I("\"Another time, then. The milk will heat again.\"")])] }]),
    TOPIC("ines_rumor", "\"People say you hear everything first.\"", [
      I("\"People are right. Everything on this island passes my counter, because everybody needs coffee and nobody can keep a secret over a hot cup.\""),
      I("\"Ravi sells you a rumor for a coin, and half of them are true. Mine are free, and all of them are true. Here is one: the old man at the pawn shop and the lighthouse keeper nod at each other every Tuesday, and neither has ever asked the other a single question.\""),
      LEARN("ines_2", "ravi_2", "proprietor_5")]),
    TOPIC("ines_trophy", "Ask about the small tarnished trophy behind the grinder.", [
      N("It stands half-hidden behind the coffee grinder: a little silver cup, black with old polish, with LISBOA and a year from long before you were born."),
      I("\"Lisbon. A final. Twenty-seven years ago I was one of the best players in Europe.\" She turns the cup so the engraving faces the wall. \"The day after that final I stopped. That is the whole story.\""),
      LEARN("ines_3"),
      I("\"They printed a card for the finalists, you know. Silver edge. I gave mine away that same night. And now the old man at Second Draw has one in his glass case, and he wants twenty-five for it, the thief.\""),
      I("\"Do not buy it, filho. I mean it. ...Unless you want to.\""),
      LEARN("ines_x_lisbon_card"), NOTE("ines", "Was a top European player and quit the day after a lost final in Lisbon. The pawn shop has one of the finalists' cards.")], { when: AFF_("ines", 2), noEcho: true }),
    TOPIC("ines_card", "Put the Lisbon Final Card on her counter.", [
      TAKE("Lisbon Final Card"),
      N("Inês does not pick it up. She looks at it for a long time, the silver edge, the two names printed small under the picture. One of them is hers."),
      I("\"Twenty-seven years.\" She puts her glasses on, which she does not need for this. \"It was raining. The awning in Lisbon leaked onto the table and nobody moved the table.\""),
      I("\"Sundays, after closing, I play one game at the corner table. One. Come on a Sunday evening and you may watch. Nobody watches. You may.\""),
      LEARN("ines_4", "ines_x_final_kept"),
      { card: "Wisdom", rarity: "uncommon", from: "ines" },
      I("\"And take this. My deck has eight. It can spare one for the boy who brought Lisbon home.\""),
      AFF("ines", 4, "Brought her the Lisbon card"), NOTE("ines", "You brought her the Lisbon finalists' card. She keeps it behind the grinder now, next to the cup.")], { when: HAS("Lisbon Final Card"), noEcho: true }),
    TOPIC("ines_secret", "\"Inês... you didn't lose that final, did you?\"", [
      N("She looks at the door, then at you, then at the cup behind the grinder."),
      I("\"No. I gave it away.\" Very quietly. \"The boy across the table would have lost his scholarship if he lost. I had a café waiting and a mother who wanted me home. He had nothing.\""),
      I("\"He teaches up on your hill today. Which one, I do not say. He knows I let him win. And I know he knows. In twenty-seven years neither of us has said a word.\""),
      LEARN("ines_x_lost_on_purpose"),
      { choice: [
        O("\"Then I don't know either.\"", [I("\"Good boy.\" She draws something in your foam. It might be a sword. It might be a key."), AFF("ines", 2, "Kept her secret"), { flag: "t8_ines_secret" }]),
        O("\"Don't you want him to say thank you?\"", [I("\"Thank you is for small things, filho. This was not small.\""), { flag: "t8_ines_secret" }])] }], { when: (s) => !!s.flags.t8_ines_card && AFFD(s, "ines") >= 6 }),
  ],
  chat: [
    "\"Nothing happens until everything happens. Drink.\"",
    "\"Regulars who come on time get the good cups. You are almost a regular.\"",
    { t: "\"Rain on the awning is the best sound in the world. Better than a shuffle.\"", learn: LEARN("ines_like_3") },
    "\"That boy at the table there? He ordered a Mana Beacon. I make him a decaf and call it that. He has never noticed.\"",
    "\"Don't let it go cold, filho. Cold coffee is a sin, and I am Catholic about it.\"",
    { t: "\"You want a rumor? Ask Ravi. You want the truth? Order another coffee.\"" }],
  bye: "\"Thanks, Inês.\""
});
GIFT("ines", { love: {
    shell: [3, ["\"A shell! In Porto my father brought these home in his coat pockets and my mother washed them with his shirts.\"", "She puts it on the windowsill above the sink."]],
    candle: [2, ["\"A candle. When the power goes, the machine stops, and the whole street comes here to drink cold milk by candlelight. I keep a box. Now a box and one.\""]] },
  hate: { token: [0, ["\"An arcade token. For the boy who plays the machines all day and says 'meta'.\" She drops it in the tip jar. \"There. It has a purpose now.\""]] } });
CARDS("ines", {
  tiers: { low: ["\"For me? Filho, I will put it behind the grinder with the others. Obrigada.\""],
    mid: ["\"Oh, that is a pretty one.\" She holds it to the window. \"Pretty is not the same as good. This is both. Obrigada.\""],
    high: ["\"You cannot give a woman like me a card like this. I will play it on Sunday and remember you every turn. Thank you.\""],
    top: ["\"Filho.\" She sits down, which she never does. \"Twenty-seven years ago I would have traded a final for this. Today I only say thank you.\""] },
  key: { "Sacrifice to Divinity": "\"Sacrifice to Divinity. You give up something small, and something enormous happens. That is the whole of my deck. And of my life.\"",
    "Wisdom": "\"Wisdom! I have eight already. Now nine. Too much wisdom is impossible; ask anybody over fifty.\"",
    "Martyry": "\"Martyry. Somebody aims at me, and it lands on them. Like a customer who asks for the Wi-Fi.\"" },
  hero: { "Archibald, the Archmage": "\"Archibald. He casts everything one size bigger. Like me telling a story.\"",
    "Kazena, the Storming Rebel": "\"Kazena. That latte Ravi draws? It is always her. He thinks I don't notice.\"",
    "Barker, the Monster Tamer": "\"Barker. He keeps something small alive to feed the big turn. A good café needs one of those.\"" },
});
DUEL("ines", { need: 4, busy: 30, yes: "\"One game? Not on Sunday? Hm. For you. Sit at the corner table. And do not talk while I think.\"", no: "\"Not now, filho. The milk is heating, and the milk does not wait.\"",
  win: "\"Ha.\" She takes off her glasses. \"Nobody has beaten me at that table in a long time. Coffee is on me.\"", lose: "\"Nothing happened, and nothing happened, and then everything happened. That is control, filho.\"" });
SMALL("ines", { card: ["\"Take this card. My deck has too many, and you have too few. Do not argue.\""], coins: ["\"Your change, filho. You forgot it last time. You did not? Then you forget it now.\""], thing: ["\"Here. Something for your pocket. A café hears things and keeps things.\""] });
}

// ═══════════ Ravi Menon, Café Cantrip (Wochenende) und vor dem Broadcast Studio ═══════════
{ const R = say("ravi");
TALK("ravi", {
  meet: [
    N("A tall, narrow student with an undercut and a gold stud in one ear leans over the counter. He turns a cup toward you before you can look away: in the foam, perfectly, a tiny Hero."),
    R("\"That latte? That's Kazena. You're welcome.\"", { alias: "Barista with a gold stud" }),
    R("\"Ravi. Third year, Spectral, weekends here. Tips go in the jar. Information wants to be free, but I don't.\""),
    LEARN("ravi_1", "ravi_3"), MET("ravi", "Ravi Menon")],
  hello: [
    { w: (s) => s.location === "broadcast_studio", n: "In the shadow beside the Broadcast Studio door, Ravi is leaning on the wall with a notebook he closes the moment he sees you.", t: "\"You didn't see me here. Nobody sees me here. That's the whole point of here.\"" },
    { w: F("t8_ravi_hush"), n: "Ravi's smile arrives a second late.", t: "\"My favorite customer. Ha. Ha.\"" },
    { w: F("t8_ravi_cover"), n: "Ravi slides a cup across the counter. In the foam: a little heart, and then, when he turns it, a padlock.", t: "\"On the house. Everything's on the house for you. Within reason.\"" },
    { n: "Ravi is drawing in milk foam with the tip of a teaspoon, tongue between his teeth.", t: "\"Psst. Come here. No, closer. I've got something.\"" }],
  topics: [
    TOPIC("ravi_tip", "\"Go on, then. What's the rumor?\"", [
      R("\"For you? A coin. For the tip jar. It's not a bribe, it's a donation to the arts.\""),
      { choice: [
        BUY("Drop a coin in the jar. (1 Smug Coin)", 1, [
          R("\"You didn't hear this from me. Somebody up the hill keeps a pile of cards in a locked drawer and checks it every night. That's all I'm saying. It's in the air.\""),
          { choice: [
            O("\"Ooh. Who?\"", [R("\"Who? WHO? I've already said too much. I've said nothing. You didn't hear it.\""), N("He is delighted. You have just made his whole weekend."), LEARN("ravi_like_2"), UP("ravi", "Loved the drama")]),
            O("\"Half your rumors are wrong, you know.\"", [R("\"Half are RIGHT. Glass half full, my friend.\" He polishes a cup a little too hard. \"Nobody likes a fact-checker.\""), LEARN("ravi_2", "ravi_dislike_1"), DOWN("ravi", "Fact-checked his rumor")])] }]),
        O("\"Not today.\"", [R("\"An empty tip jar is the saddest thing in the world.\" He lays a hand on it. \"Look at it. Look what you've done.\""), LEARN("ravi_dislike_2")])] }]),
    TOPIC("ravi_foam", "\"How do you draw those Heroes in the foam?\"", [
      R("\"Practice and a steady wrist and a deep, deep need to be looked at.\" He pours one while you watch: Waflav, mid-transformation. \"Theater kid. Spectral Tower. We're all like this.\""),
      LEARN("ravi_like_3"),
      { choice: [
        O("\"That's honestly brilliant.\"", [R("\"Say it louder. The terrace can't hear you.\""), UP("ravi", "Praised his foam art")]),
        O("\"Does it taste any different?\"", [R("\"It tastes of genius.\" A beat. \"And milk.\"")])] }]),
    TOPIC("ravi_deck", "\"What do you play, when you're not pouring?\"", [
      R("\"Morph and Kill! Small Creatures, lots of them, and a Hero that keeps changing shape. Voice in your Head refills my hand like a whisper campaign.\""),
      R("\"I play for the crowd. No crowd, I get bored and overextend. Everybody knows. Nobody's used it yet.\""),
      DECK("ravi"), LEARN("ravi_deck")]),
    TOPIC("ravi_studio", "\"What were you writing in that notebook?\"", [
      R("\"Notebook? What notebook? This? Lines. I'm learning lines. For a play. A very long play about... notebooks.\""),
      LEARN("ravi_4"), N("He is a very good actor. Just not right now.")], { when: (s) => s.location === "broadcast_studio" }),
    TOPIC("ravi_secret", "Mention the student paper's gossip column, 'The Undercard'.", [
      N("You say it lightly. Ravi drops the teaspoon. Then he picks it up and drops it again, on purpose, to make it look like a joke."),
      R("\"Ha. 'The Undercard'. Never read it. Gossip's beneath me.\" A pause. \"Who told you? Was it the ink? It's the ink, isn't it. It's always the ink.\""),
      N("There is a smudge of printer's ink on his cuff, the same blue the student paper is printed in."),
      LEARN("ravi_x_undercard"),
      { choice: [
        O("\"Your secret's safe. I like the column.\"", [R("\"You... like it.\" He looks like somebody has handed him a bouquet on stage. \"You're a good person. A strange person, but good. I owe you.\""), AFF("ravi", 3, "Covered for him about The Undercard"), { flag: "t8_ravi_cover" }, NOTE("ravi", "Writes 'The Undercard', the student paper's gossip column. You promised to keep it quiet.")]),
        O("\"Ten coins and I forget I ever saw that ink.\"", [R("\"Blackmail. In MY café.\" He counts it out anyway, coin by coin, very slowly. \"You'll be in the column one day, you know. Bold type.\""), { coins: 10 }, AFF("ravi", -3, "Squeezed him for hush money"), { flag: "t8_ravi_hush" }, NOTE("ravi", "Writes 'The Undercard'. You took ten coins to keep quiet. He hasn't forgotten.")])] }], { when: (s) => AFFD(s, "ravi") >= 5 && !s.flags.t8_ravi_hush, noEcho: true }),
  ],
  chat: [
    "\"You didn't hear this from me. You didn't hear it from anyone. It's in the air.\"",
    "\"Tip jar's right there. It's lonely. Like me, but with coins.\"",
    "\"I never said that. Whatever I said, I didn't say it.\"",
    { when: (s) => DOW(s) === SAT || DOW(s) === SUN, t: "\"Weekend shift. Inês watches me like a hawk that knows which rumors are fake.\"" },
    "\"Being upstaged is the worst thing that can happen to a person. Second worst: an empty jar.\""],
  bye: "\"Later, Ravi.\""
});
GIFT("ravi", { love: {
    star: [4, ["\"A glow star! Stage lights for ants.\" He sticks it to the tip jar at once.", "\"There. Now the jar has a spotlight. Ravi Menon, a man who appreciates lighting.\""], LEARN("ravi_like_3")],
    pin: [2, ["\"A rabbit in a party hat. Very theatrical. I'll wear it to rehearsal and say it's a symbol.\""]] },
  hate: { pencil: [-1, ["\"A pencil.\" He holds it like a dead fish. \"For what, writing corrections? Checking my facts?\"", "He puts it behind his ear anyway. \"Hurtful. Useful, but hurtful.\""], LEARN("ravi_dislike_1")] } });
CARDS("ravi", {
  tiers: { low: ["\"A card! For me! In public! Somebody write this down.\""], mid: ["\"Oh, that one's got a shine. I'll play it where people can see it.\""],
    high: ["\"Oh. OH. That's a showstopper. I'm going to make an entrance with this.\""], top: ["He puts down the milk jug, walks all the way around the counter, and shakes your hand with both of his. Then he goes back behind it and makes you a coffee with a star on it, and it's a real star, with five points."] },
  key: { "Stormkissed Waflav": "\"Stormkissed! The first costume change. Every great show needs one.\"", "Voice in your Head": "\"Voice in your Head! The whisper campaign. Perfect. You know me too well.\"" },
  hero: { "Waflav, the Metamorphing Monstrosity": "\"Waflav! The star of the show. Never the same twice, like any good rumor.\"" },
});
DUEL("ravi", { need: 1, yes: "\"A game? With an audience? There's an audience, right? Fine, we'll imagine one.\"", no: "\"Can't. Busy. Being mysterious takes up the whole afternoon.\"",
  win: "\"Upstaged! In my own scene!\" He clutches his chest. \"Good game. Don't tell anyone.\"", lose: "\"And the crowd goes WILD.\" There is no crowd. He bows to it anyway." });
SMALL("ravi", { card: ["\"Psst. Spare card. You didn't get it from me.\""], coins: ["\"Tips were good. Tips trickle down. That's economics.\""], thing: ["\"Found this. Don't ask where. It's in the air.\""] });
}

// ═══════════ Aurèle Fontaine, Maison Topdeck ═══════════
{ const A = say("aurele");
// Aurèles Stange: dazu jeden Tag zwei der feinen Stücke (ROTA, 94-town-0.js)
// Hemdenregal: zwölf einfarbige Hemden, je 6 Smug Coins, immer alle da (keine Tagesauswahl)
const SHIRT_IDS = ["shirt_red", "shirt_orange", "shirt_yellow", "shirt_lime", "shirt_green", "shirt_teal", "shirt_sky", "shirt_royal", "shirt_lavender", "shirt_pink", "shirt_black", "shirt_white"];
const AUR_IDS = ["velvet_stole", "ermine_stole", "feather_boa", "ruff_collar", "bow_tie", "top_hat", "round_glasses", "monocle",
  "pants_chinos", "pants_tartan", "pants_sailor", "pants_leather", "shoes_dress", "shoes_sandals",
  "pants_corduroy", "pants_pinstripe", "shoes_loafers"], AUR = ROTA(AUR_IDS, 4, 1);
TALK("aurele", {
  meet: [
    N("A very tall, very thin man with a silver braid and a tape measure around his neck looks at your shirt before he looks at your face. He keeps looking at the shirt."),
    A("\"No.\"", { alias: "Tall man with a tape measure" }), N("A long pause."),
    A("\"Turn around.\" You do. \"...Yes. Aurèle Fontaine. This is Maison Topdeck. Nothing here has a logo, and nothing here was bought in a hurry.\""),
    LEARN("aurele_2"), MET("aurele", "Aurèle Fontaine")],
  hello: [
    { w: F("t8_aurele_secret"), n: "Aurèle inclines his head to you, a quarter inch, as to a colleague.", t: "\"Monsieur. You stand better than you did. I noticed. I notice.\"" },
    { n: "Aurèle is pinning a hem on a dummy with the pincushion strapped to his wrist. He does not look round.", t: "\"Bonjour. Stand straight. Then we talk.\"" }],
  topics: [
    TOPIC("aurele_photos", "Ask about the framed photographs in the fitting room.", [
      N("Champions on great televised stages, each one in a jacket or a cape cut so well you notice the person first."),
      A("\"Mine. All of them. Fifteen years I dressed the finals for the television.\" A pause. \"Most of them could not tie a scarf.\""),
      LEARN("aurele_1"),
      { choice: [
        O("\"They all look like they're standing taller than they are.\"", [A("\"Yes.\" The quickest yes you will ever hear from him. \"That is the job. Posture first. Cloth second.\""), LEARN("aurele_like_1"), UP("aurele", "Understood what his costumes did")]),
        O("\"Did you ever play yourself?\"", [A("\"No.\" He does not elaborate. \"I only ever needed to see how they stood up.\""), LEARN("aurele_x_never_plays")])] }], { noEcho: true }),
    TOPIC("aurele_why", "\"Why come to an island, after all that?\"", [
      A("\"Because nobody here has sponsors.\" He bites off a thread. \"On the television, every jacket had a logo on the heart. Here, a person wears a hat because it is the right hat.\""),
      LEARN("aurele_3"),
      { choice: [
        O("\"What's wrong with a good logo?\"", [A("\"A logo is a sentence somebody else wrote on your chest.\" Cold. \"You may leave.\" You may not, apparently; he keeps pinning."), LEARN("aurele_dislike_1"), DOWN("aurele", "Defended logos")]),
        O("\"I'd rather wear color than somebody's name.\"", [A("\"...Yes.\" The pause before it is long, and approving. \"Beige is loud. It shouts that you are afraid.\""), LEARN("aurele_like_2"), UP("aurele", "Chose color over logos")])] }]),
    // Kleidung (clothes.js): die Stange mit fertiger Ware
    TOPIC("aurele_rail", "Look at the rail of ready-to-wear.", [
      A("\"Ready-to-wear.\" He looks at the rail, and the rail seems to hang a little straighter. \"Still: nothing on that rail was cut in a hurry. Touch. Do not pull.\""),
      { choice: [
        WEAR("The Breton shirt, navy stripes on white. (18 Smug Coins)", 18, "breton_shirt", "Breton shirt", [A("\"Twenty-one stripes. Counted. A sailor could find you in fog.\"")]),
        WEAR("The green cardigan. (22 Smug Coins)", 22, "green_cardigan", "Green cardigan", [A("\"Green. Good. You were wearing gray like an apology.\"")]),
        WEAR("The long wool scarf, rust red. (12 Smug Coins)", 12, "wool_scarf", "Wool scarf", [A("\"Twice around. Not once. Once is for people waiting for a bus.\"")]),
        WEAR("A purple velvet stole with gold fringe. (32 Smug Coins)", 32, "velvet_stole", "Velvet stole", [A("\"Over both shoulders. Both. A stole on one shoulder is a towel.\"")], AUR("velvet_stole")),
        WEAR("A white ermine stole with black tips. (28 Smug Coins)", 28, "ermine_stole", "Ermine stole", [A("\"For kings, judges and people who win finals. You may grow into one of the three.\"")], AUR("ermine_stole")),
        WEAR("A long pink feather boa. (15 Smug Coins)", 15, "feather_boa", "Feather boa", [A("\"Not my taste.\" He hands it over anyway. \"But it is somebody's, very strongly, and today that is you.\"")], AUR("feather_boa")),
        WEAR("A white ruff collar. (20 Smug Coins)", 20, "ruff_collar", "Ruff collar", [A("\"Pleated by hand. Sixty-four pleats. Chin up, or it wins.\"")], AUR("ruff_collar")),
        WEAR("A red silk bow tie. (11 Smug Coins)", 11, "bow_tie", "Red bow tie", [A("\"I will show you how to tie it once. Once. Then it is your problem, for the rest of your life.\"")], AUR("bow_tie")),
        WEAR("A black silk top hat with a red band. (30 Smug Coins)", 30, "top_hat", "Top hat", [A("\"Tall hats are for people who stand straight. Stand straight, then.\"")], AUR("top_hat")),
        WEAR("Round gold-wire glasses. (14 Smug Coins)", 14, "round_glasses", "Round glasses", [A("\"Clear glass. Nothing to correct. Only the impression.\"")], AUR("round_glasses")),
        WEAR("A monocle on a gold chain. (19 Smug Coins)", 19, "monocle", "Monocle", [A("\"Left eye. Raise the eyebrow, do not squint. Squinting is for people who need it.\"")], AUR("monocle")),
        WEAR("Sand-colored chinos with a crease. (17 Smug Coins)", 17, "pants_chinos", "Chinos", [A("\"The crease is the point. Do not sit on it. Sit beside it.\"")], AUR("pants_chinos")),
        WEAR("Red tartan trousers. (24 Smug Coins)", 24, "pants_tartan", "Tartan trousers", [A("\"A clan pattern. I will not say which clan. They are very large men and they travel.\"")], AUR("pants_tartan")),
        WEAR("White flared sailor trousers. (21 Smug Coins)", 21, "pants_sailor", "Sailor trousers", [A("\"Flared so they roll up over a boot at sea. On land they simply look magnificent.\"")], AUR("pants_sailor")),
        WEAR("Black leather trousers. (34 Smug Coins)", 34, "pants_leather", "Leather trousers", [A("\"I did not make these.\" He hands them over without looking. \"A rock singer left them for alteration and never came back. I understand why.\"")], AUR("pants_leather")),
        WEAR("Polished black shoes. (26 Smug Coins)", 26, "shoes_dress", "Polished shoes", [A("\"Shoes first. People look at the shoes, then they decide about the rest of you.\"")], AUR("shoes_dress")),
        WEAR("Leather sandals on a cork sole. (14 Smug Coins)", 14, "shoes_sandals", "Sandals", [A("\"For summer. Not with socks. Never with socks. I will know.\"")], AUR("shoes_sandals")),
        WEAR("Rust-brown corduroy trousers. (19 Smug Coins)", 19, "pants_corduroy", "Corduroy trousers", [A("\"Corduroy. It whispers when you walk. A professor's trousers, for a professor who has given up arguing.\"")], AUR("pants_corduroy")),
        WEAR("Charcoal pinstripe trousers. (27 Smug Coins)", 27, "pants_pinstripe", "Pinstripe trousers", [A("\"The stripes make you taller. The price makes you humbler. Between the two, a gentleman.\"")], AUR("pants_pinstripe")),
        WEAR("Burgundy loafers with a gold bar. (25 Smug Coins)", 25, "shoes_loafers", "Burgundy loafers", [A("\"No laces. A man with no laces has nowhere he must hurry to. Carry yourself like that.\"")], AUR("shoes_loafers")),
        O("Look at the shelf of plain shirts. (6 Smug Coins each)", [A("\"Shirts. One cut, twelve colors. Plain on purpose: the color does the talking. Do not choose beige. I do not stock beige.\""), { choice: [
          WEAR("The red shirt. (6 Smug Coins)", 6, "shirt_red", "Red shirt", [A("\"Red under red. Brave. Or tired. I will not ask which.\"")]),
          WEAR("The orange shirt. (6 Smug Coins)", 6, "shirt_orange", "Orange shirt", [A("\"Orange. Stand near the water and somebody will throw you a rope.\"")]),
          WEAR("The yellow shirt. (6 Smug Coins)", 6, "shirt_yellow", "Yellow shirt", [A("\"Mustard. It goes with nothing, which means it goes with everything.\"")]),
          WEAR("The lime shirt. (6 Smug Coins)", 6, "shirt_lime", "Lime shirt", [A("\"I bought a box of these by mistake. Please. Take one.\"")]),
          WEAR("The green shirt. (6 Smug Coins)", 6, "shirt_green", "Green shirt", [A("\"Green, like the felt on a good table. Sensible. I respect sensible, in small amounts.\"")]),
          WEAR("The teal shirt. (6 Smug Coins)", 6, "shirt_teal", "Teal shirt", [A("\"Teal. The color of the sea when it is behaving.\"")]),
          WEAR("The sky-blue shirt. (6 Smug Coins)", 6, "shirt_sky", "Sky-blue shirt", [A("\"Pale blue. For mornings, interviews and apologies.\"")]),
          WEAR("The royal blue shirt. (6 Smug Coins)", 6, "shirt_royal", "Royal blue shirt", [A("\"Royal blue. Everyone will assume you are in charge of something.\"")]),
          WEAR("The lavender shirt. (6 Smug Coins)", 6, "shirt_lavender", "Lavender shirt", [A("\"Lavender. For people who do not need to shout.\"")]),
          WEAR("The pink shirt. (6 Smug Coins)", 6, "shirt_pink", "Pink shirt", [A("\"Pink. Good. Nobody on this island has been brave enough. Be the first.\"")]),
          WEAR("The black shirt. (6 Smug Coins)", 6, "shirt_black", "Black shirt", [A("\"Black. Everything goes with it. That is its only flaw.\"")]),
          WEAR("The white shirt. (6 Smug Coins)", 6, "shirt_white", "White shirt", [A("\"White. Crisp. It will last until the first cup of tea.\"")]),
          O("\"Not today.\"", [A("\"Then come back when you are ready for a color.\"")])] }], { when: (s) => SHIRT_IDS.some(id => !WEAR_HAS(s, id) ) && (s.coins || 0) >= 6 }),
        O("\"Just looking.\"", [A("\"Look with your shoulders back. Then it counts.\"")])] }],
      { repeat: true, hint: "Shop", noEcho: true, time: 3, when: (s) => SHOPS_OPEN(s) && ["breton_shirt", "green_cardigan", "wool_scarf"].concat(AUR_IDS, SHIRT_IDS).some(id => !WEAR_HAS(s, id)) }),
    TOPIC("aurele_laurent", "\"Do you dress anyone from the Academy?\"", [
      A("\"Ms. Laurent buys gloves. She has the best posture on this island, and she knows it, and she is right to know it.\""),
      LEARN("aurele_4", "aurele_like_3"),
      A("\"Everyone else on that hill dresses as if the hill might fall on them. The gala, they come in sneakers. Sneakers.\""),
      LEARN("aurele_dislike_2")]),
    TOPIC("aurele_tinka", "\"Is Tinka any good?\"", [
      N("From behind the curtain, a loud voice: \"I can HEAR you.\""),
      A("\"She is adequate.\" A long pause, during which Tinka swears in Hungarian. \"...She is the best hatmaker I have trained. Do not tell her. It would ruin her.\""),
      LEARN("aurele_x_tinka_best"), NOTE("aurele", "Privately thinks Tinka is the best hatmaker he has ever trained. Would never tell her.")], { when: AFF_("aurele", 2) }),
    TOPIC("aurele_secret", "Ask about the garment bag on the back rail that never goes in the window.", [
      N("A long black garment bag, older than the others, hangs alone on the back rail. He watches you notice it."),
      A("\"That is a costume.\" He unzips it a hand's width: midnight-blue silk, silver thread at the cuffs. \"For a final, twenty years ago. The player wore it for three rounds, and walked out in the middle of the fourth, and nobody ever saw them again.\""),
      A("\"I kept it. One does not hang a ghost in a shop window.\" He zips it shut. \"You did not see that. But you may know it.\""),
      LEARN("aurele_x_vanished_costume"), { flag: "t8_aurele_secret" }, AFF("aurele", 2, "Trusted with the costume in the back"),
      NOTE("aurele", "Keeps the costume of a player who vanished in the middle of a final twenty years ago. Never puts it in the window.")], { when: AFF_("aurele", 5), noEcho: true }),
  ],
  chat: [
    "\"Color is not loud. Beige is loud.\"",
    "\"Stand up. No. Straighter. ...Yes.\"",
    "\"Clothes bought in a hurry look like a hurry.\"",
    "\"That hat has been waiting for you. I will tell you which one when you are ready.\"",
    "\"I dressed champions for the television. You are not a champion. Your shoulders could be.\""],
  bye: "\"Thank you, Monsieur Fontaine.\""
});
GIFT("aurele", { love: {
    ribbon: [4, ["\"Blue. Not navy, not royal: blue. Somebody chose it.\" A long pause. \"...Yes. It will go on a hat for somebody brave.\""], LEARN("aurele_like_2")],
    feather: [2, ["\"A feather. For a hatband. Adequate.\" He has already chosen the hat."]] },
  hate: { bottlecap: [0, ["\"A bottle cap. With a brand on it.\" He drops it in the bin without comment, then, after a pause, says \"Thank you\" to the bin."]] } });
DUEL("aurele", { never: true, no: "\"Sit at a table? Me?\" A long pause. \"No. I watch how people stand up afterward. That is enough game for me.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("aurele", { card: ["\"A customer left this in a pocket. It belongs to someone who stands straighter. Today, you.\""], coins: ["\"Your change. You hurried. Do not hurry.\""], thing: ["\"Take it. It is the right color for you.\""] });
}

// Tinkas Hutständer und Haken: dazu jeden Tag drei der verspielten Stücke (ROTA, 94-town-0.js)
const TNK_IDS = ["dragon_beanie", "cat_beanie", "frog_hat", "toadstool_hat", "beret", "flat_cap", "bunny_ears", "flower_crown",
  "bag_ladybug_backpack", "bag_teddy_backpack", "bag_kitty_window", "bag_mushroom_satchel", "bag_turtle_shell",
  "hair_bow", "antenna_boppers", "baseball_cap", "glasses_3d", "pants_ripped_jeans", "pants_rainbow", "shoes_high_tops", "shoes_slippers",
  "pants_checker", "pants_polka", "pants_patchwork", "shoes_canvas", "shoes_combat", "shoes_glitter", "shoes_rainbow_sneakers"],
  TNK = ROTA(TNK_IDS, 6, 2);
// ═══════════ Tinka Horvath, Maison Topdeck (freitags in der Arcade) ═══════════
{ const K = say("tinka");
TALK("tinka", {
  meet: [
    N("A girl with spiky bleached hair, safety pins all down her collar and a thimble worn as a ring sweeps out from behind a curtain, dressmaking shears clacking on her belt."),
    K("\"He'll say no first. He always says no first. Then he makes it better than you asked.\"", { alias: "Girl with safety pins" }),
    K("\"Tinka. I make the hats. Your hat in any color you want. Costs extra. Costs more if it's beige.\""),
    LEARN("tinka_2"), MET("tinka", "Tinka Horvath")],
  hello: [
    { w: (s) => s.location === "arcade", n: "At the cabinets, Tinka is hammering buttons with her tongue out and the shears still on her belt.", t: "\"Friday! Arcade! Don't talk to me, I'm about to lose very loudly.\"" },
    { w: F("t8_tinka_sent"), n: "Tinka bounces on her heels when she sees you.", t: "\"Any news? Has he seen them? Don't tell me. Tell me.\"" },
    { n: "Tinka is chewing gum and stabbing a hat brim with a needle, very fast.", t: "\"Hey. Customer or friend? Friends get the good gossip. Customers get the price.\"" }],
  topics: [
    TOPIC("tinka_how", "\"How did you end up here?\"", [
      K("\"Came from Budapest for one season. Seasonal help. Hats.\" She pops her gum. \"He wouldn't let me go. Kept 'forgetting' to write my last paycheck.\""),
      LEARN("tinka_1"),
      K("\"Four years now. Don't tell him I'd have stayed anyway.\"")]),
    TOPIC("tinka_hat", "\"Could you make me a hat? A normal one.\"", [
      K("\"A normal one.\"", {}), N("The needle stops."),
      K("\"Rough edges are the point. Clean edges are for people who never fall over. 'Normal' is how you say 'beige' when you're scared of me.\""),
      LEARN("tinka_dislike_3", "tinka_dislike_2"), DOWN("tinka", "Asked for a normal hat"),
      { choice: [
        O("\"Fine. Make it loud. Surprise me.\"", [K("\"NOW we're talking.\" She writes something on her arm in pen. \"Red. Safety pins. You'll hate it for a week and then you'll love it forever.\""), UP("tinka", "Let her make it loud")]),
        O("\"Maybe I'll just look.\"", [N("Something lands on your head from behind. It has a bell on it."), K("\"There. Now you're looking.\" Pop. \"Suits you. Don't check the mirror, check my face.\"")])] }]),
    // Kleidung (clothes.js): Tinkas Hutständer (nicht freitags in der Arcade)
    TOPIC("tinka_stands", "Look at the hats on Tinka's stands and the bags on her hook.", [
      K("\"Hats! Mine. All of them. The ones with feathers are his. The bags on the hook are mine too.\" Pop. \"Try anything. Breathe on nothing.\""),
      { choice: [
        WEAR("A red knitted beanie with a white bobble. (10 Smug Coins)", 10, "beanie", "Red beanie", [K("\"RED. Yes. Now people can find you in a crowd, which is the whole point of people.\"")]),
        WEAR("A pale blue bucket hat. (14 Smug Coins)", 14, "bucket_hat", "Bucket hat", [K("\"A hat for people who've given up, nicely. I respect it. I'd never wear it.\"")]),
        WEAR("A cream tote bag with one red square printed on it. (8 Smug Coins)", 8, "bag_tote_bag", "Tote bag", [K("\"Hand-printed. The square is a statement.\" Pop. \"No, I won't tell you what about. That's how statements work.\"")]),
        WEAR("A pink and teal fanny pack. (11 Smug Coins)", 11, "bag_fanny_pack", "Fanny pack", [K("\"Front. FRONT. If you wear it round the back I'm taking it off you myself.\"")]),
        WEAR("A green beanie with a crest and two little bat wings. (18 Smug Coins)", 18, "dragon_beanie", "Dragon beanie", [K("\"The wings flap when you run.\" Pop. \"They don't. But they look like they want to, and that's better.\"")], TNK("dragon_beanie")),
        WEAR("A black beanie with cat ears. (13 Smug Coins)", 13, "cat_beanie", "Cat-ear beanie", [K("\"Pink inside. Like real cats. I checked a real cat. It didn't like it.\"")], TNK("cat_beanie")),
        WEAR("A green bucket hat with two frog eyes on top. (15 Smug Coins)", 15, "frog_hat", "Frog hat", [K("\"He's called Gerald. Don't rename him, he's sensitive.\"")], TNK("frog_hat")),
        WEAR("A red toadstool hat with white spots. (14 Smug Coins)", 14, "toadstool_hat", "Toadstool hat", [K("\"Poisonous-looking. In a good way. Like me.\"")], TNK("toadstool_hat")),
        WEAR("A wine-red beret. (12 Smug Coins)", 12, "beret", "Beret", [K("\"Tilt it. TILT it. Straight berets are a crime in three countries.\"")], TNK("beret")),
        WEAR("A gray tweed flat cap. (12 Smug Coins)", 12, "flat_cap", "Flat cap", [K("\"Very old man. Very sharp. You'll start haggling over fish.\"")], TNK("flat_cap")),
        WEAR("White bunny ears on a pink headband. (8 Smug Coins)", 8, "bunny_ears", "Bunny ears", [K("\"Not an ears person. YOU might be. Go and find out.\"")], TNK("bunny_ears")),
        WEAR("A flower crown. (10 Smug Coins)", 10, "flower_crown", "Flower crown", [K("\"Fabric flowers. Real ones die. These just fade, dramatically, over years.\"")], TNK("flower_crown")),
        WEAR("A round red ladybug backpack. (17 Smug Coins)", 17, "bag_ladybug_backpack", "Ladybug backpack", [K("\"Seven spots. I counted. Then I added one, because six looked lonely.\"")], TNK("bag_ladybug_backpack")),
        WEAR("A teddy bear backpack. (18 Smug Coins)", 18, "bag_teddy_backpack", "Teddy backpack", [K("\"He watches your back. Literally. That's his whole job.\"")], TNK("bag_teddy_backpack")),
        WEAR("A lilac backpack with a cat in a round window. (19 Smug Coins)", 19, "bag_kitty_window", "Cat-window backpack", [K("\"The cat's stitched in. Don't let it out. It's not that kind of bag.\"")], TNK("bag_kitty_window")),
        WEAR("A little toadstool shoulder bag. (13 Smug Coins)", 13, "bag_mushroom_satchel", "Toadstool satchel", [K("\"Matches the hat. Matching is allowed if it's funny.\"")], TNK("bag_mushroom_satchel")),
        WEAR("A turtle-shell backpack. (16 Smug Coins)", 16, "bag_turtle_shell", "Turtle-shell backpack", [K("\"Slow and steady wins!\" She is already halfway across the shop. \"Probably!\"")], TNK("bag_turtle_shell")),
        WEAR("A huge red hair bow with white dots. (9 Smug Coins)", 9, "hair_bow", "Big hair bow", [K("\"Bigger than your face. That's the rule. If it's smaller than your face it's a ribbon, and ribbons are for parcels.\"")], TNK("hair_bow")),
        WEAR("Wobbly antenna boppers. (7 Smug Coins)", 7, "antenna_boppers", "Antenna boppers", [K("\"Nod.\" You nod. They boing. \"Perfect. You're an alien now. A friendly one. Probably.\"")], TNK("antenna_boppers")),
        WEAR("A red baseball cap with a navy peak. (11 Smug Coins)", 11, "baseball_cap", "Baseball cap", [K("\"Peak at the front. If I catch you wearing it backwards I'm sewing it on.\"")], TNK("baseball_cap")),
        WEAR("Cardboard 3D glasses. (4 Smug Coins)", 4, "glasses_3d", "3D glasses", [K("\"From the cinema on the mainland. Everything looks the same through them. That's the joke. The joke's on the cinema.\"")], TNK("glasses_3d")),
        WEAR("Ripped black jeans. (16 Smug Coins)", 16, "pants_ripped_jeans", "Ripped black jeans", [K("\"They came like that. I didn't do it. I did do the left one a bit more. For balance.\"")], TNK("pants_ripped_jeans")),
        WEAR("Rainbow leggings. (12 Smug Coins)", 12, "pants_rainbow", "Rainbow leggings", [K("\"Six stripes. Red at the top so people look up. Then they look down. Then they look away. You win.\"")], TNK("pants_rainbow")),
        WEAR("Red canvas high-tops. (18 Smug Coins)", 18, "shoes_high_tops", "Red high-tops", [K("\"I drew a skull on the left one. He's smiling because you bought him.\"")], TNK("shoes_high_tops")),
        WEAR("Fluffy pink slippers. (9 Smug Coins)", 9, "shoes_slippers", "Fluffy slippers", [K("\"Outdoors? Obviously outdoors. The whole island is a big room with weather in it.\"")], TNK("shoes_slippers")),
        WEAR("Black-and-white checkerboard trousers. (16 Smug Coins)", 16, "pants_checker", "Checkerboard trousers", [K("\"Black square, white square. If anyone asks, you're a chess problem. Nobody can solve you.\"")], TNK("pants_checker")),
        WEAR("Pink trousers with white polka dots. (13 Smug Coins)", 13, "pants_polka", "Polka-dot trousers", [K("\"Every dot is hand-painted. By me. On a Tuesday. I'll never do it again, so look after them.\"")], TNK("pants_polka")),
        WEAR("Patchwork trousers, a different color every square. (19 Smug Coins)", 19, "pants_patchwork", "Patchwork trousers", [K("\"Twenty-two offcuts. I sewed them in the order they fell off the table. That's called art.\"")], TNK("pants_patchwork")),
        WEAR("Navy canvas shoes with white toes. (11 Smug Coins)", 11, "shoes_canvas", "Canvas shoes", [K("\"Plain. I know. I'm allowed one plain thing. Draw on them yourself, that's the deal.\"")], TNK("shoes_canvas")),
        WEAR("Black lace-up combat boots. (22 Smug Coins)", 22, "shoes_combat", "Combat boots", [K("\"Fourteen eyelets each. Lacing them takes a whole song. Pick a short one if you're late.\"")], TNK("shoes_combat")),
        WEAR("Red glitter shoes. (17 Smug Coins)", 17, "shoes_glitter", "Red glitter shoes", [K("\"Click the heels together three times. Nothing happens. But it feels like it might.\"")], TNK("shoes_glitter")),
        WEAR("White sneakers with rainbow sides. (15 Smug Coins)", 15, "shoes_rainbow_sneakers", "Rainbow sneakers", [K("\"They go with the leggings. They go with everything. They go, mostly, very fast.\"")], TNK("shoes_rainbow_sneakers")),
        O("\"Nothing today.\"", [K("\"Your head's going to get cold out of spite.\"")])] }],
      { repeat: true, hint: "Shop", noEcho: true, time: 3, when: (s) => SHOPS_OPEN(s) && s.location !== "arcade" && ["beanie", "bucket_hat", "bag_tote_bag", "bag_fanny_pack"].concat(TNK_IDS).some(id => !WEAR_HAS(s, id)) }),
    TOPIC("tinka_deck", "\"Do you play?\"", [
      K("\"Safety Pins! Homemade aggro. Cheap Attacks, Glass Swords, Spiky Armor. I attack every turn and I never count what's coming back.\""),
      K("\"Fridays I'm at the arcade. If anyone tells me to slow down, I speed up out of spite.\""),
      DECK("tinka"), LEARN("tinka_deck", "tinka_3")]),
    TOPIC("tinka_victoria", "\"Do the Academy kids shop here much?\"", [
      K("\"Some. One of them, Victoria, comes in to tell me my seams are 'brave'.\" She stabs the brim. \"I'll show her brave.\""),
      LEARN("tinka_4", "tinka_dislike_1"),
      { choice: [
        O("\"Your seams are the best thing in the shop.\"", [K("\"Second best. After the hats. But thank you.\" She grins with the gum in it."), UP("tinka", "Stood up for her seams")]),
        O("\"Victoria's not that bad, really.\"", [K("\"Not that bad.\" Pop. \"Neither's beige, technically.\""), DOWN("tinka", "Defended Victoria")])] }], { when: (s) => s.day >= 5 }),
    TOPIC("tinka_secret", "Ask what she's drawing on the back of the order pad.", [
      N("She tries to cover it with her hand and is too slow. Sleeve designs: a safety pin twisted into a dragon, a torn hat flying like a bird, all in ink and furious color."),
      K("\"It's nothing. Sleeve art. For card sleeves. I just... draw them.\" Quiet, for her. \"I'd love Dex to sell them. I'd die before I asked him. He'd say no first. Everyone says no first.\""),
      LEARN("tinka_x_sleeve_art"),
      { choice: [
        O("\"Give me one. I know who runs the Friday Draft at Dex's shop.\"", [K("\"Juno? The judge? She'd never.\" A long chew. \"...Take it. If she laughs, you never saw me.\""), GET("Tinka's Sleeve Sketch"), { flag: "t8_tinka_sent" }, NOTE("tinka", "Designs her own sleeve art. You took a sketch to show Juno at the Sleeve & Binder.")]),
        O("\"They're brilliant. You should ask him.\"", [K("\"Brilliant.\" She goes very pink. \"Shut up. Go away. Thanks.\""), UP("tinka", "Called her sleeve art brilliant")])] }], { when: AFF_("tinka", 4), noEcho: true }),
    TOPIC("tinka_result", "\"Juno put your sleeves up as the Friday prize.\"", [
      N("Tinka screams. Aurèle, in the back room, drops something heavy."),
      K("\"PRIZE? Prize. My sleeves. In the Sleeve & Binder.\" She grabs both your hands. \"I owe you a hat. A loud one. A LOUD one.\""),
      { coins: 12 }, K("\"And these. Don't argue, I was saving them for a record and I'll find another record.\""),
      AFF("tinka", 3, "Got her sleeve art in front of Dex"), LEARN("tinka_x_sleeves_prize"), NOTE("tinka", "Her sleeve design became the Friday Draft prize at the Sleeve & Binder, thanks to you.")], { when: F("t8_juno_sleeves") }),
    TOPIC("tinka_record", "Give her the punk record from the pawn shop.", [
      TAKE("Punk Record"),
      K("\"No. NO. Where did you... the pawn shop? He had THIS? He never shows me the good crate!\""),
      N("She is already miming the bass line on her shears."), AFF("tinka", 4, "Brought her a punk record"), LEARN("tinka_like_1")], { when: HAS("Punk Record"), noEcho: true }),
  ],
  chat: [
    "\"Rough edges are the point.\"",
    "\"He says no first. Then he makes it better. It's a whole thing.\"",
    { when: (s) => s.day >= 4, t: "\"Ed came in yesterday and tried on every hat. Every single hat. Funniest hour of my life.\"" },
    { t: "\"Licorice. If you're ever buying me something. Black, not red. Red is for cowards.\"" },
    "\"Beige? In MY shop?\""],
  bye: "\"See you, Tinka.\""
});
GIFT("tinka", { love: {
    pin: [5, ["\"A PIN. A party rabbit.\" She has it on her collar before you finish holding it out, between two safety pins.", "\"It's going in the collection. It IS the collection now.\""]],
    bottlecap: [2, ["\"Ooh, a cap. I can punch two holes in that and it's a button. Thanks!\""]] },
  hate: { ribbon: [0, ["\"A ribbon. A nice, neat, blue ribbon.\" She looks at it the way she looks at beige.", "\"I'll give it to Aurèle. He likes neat. I'll set fire to the ends first.\""]] } });
CARDS("tinka", {
  tiers: { low: ["\"For my deck? Sweet! It's going straight in, I don't care what it does.\""], mid: ["\"Ooh, shiny. Rough decks need one shiny thing. Thanks!\""],
    high: ["\"You're nuts. Giving that away? Nuts. I love it. Thank you!\""], top: ["She takes the gum out. You have never seen her take the gum out. \"Come here Saturday,\" she says. \"I'm making you a hat. Don't argue. I've already seen your head.\""] },
  key: { "Glass Sword": "\"Glass Sword! Hits once, breaks, everybody cries. My favorite.\"", "Spiky Armor": "\"Spiky Armor. You hit me, you hit yourself. Like a safety pin.\"" },
  hero: { "Mirjam, the Fallen Cute Angel": "\"Mirjam! Gets angrier every time she gets hurt. Can't be healed. Relatable.\"" },
});
DUEL("tinka", { need: 1, yes: "\"YES. Sit. Go. I'm attacking. I'm already attacking.\"", no: "\"Can't, I've got pins in my mouth.\"", win: "\"Ugh! I hit everything! Everything hit back!\" She laughs anyway. \"Again. Not now. Again.\"", lose: "\"Ha! Never counted, never needed to!\"" });
SMALL("tinka", { card: ["\"Spare one. It's got a scuffed corner, which means it's got character.\""], coins: ["\"Tips from a customer who wanted 'just a normal hat'. You have them. I can't look at them.\""], thing: ["\"Here. Found it in a hem. Don't ask whose hem.\""] });
}

// ═══════════ Der Proprietor, Second Draw Pawn & Loan ═══════════
{ const P = say("proprietor");
// Commons aus den Schalen: je Karte einmal (Bibel), 25 SC; Auswahl wechselt mit dem Tag
const TRAY = ["Treasure Chest", "Golden Ankh", "Juice", "Heavy Hit", "Quick Attack", "Fighting", "Summoning Magic", "Tea", "Capture Net", "Cheering Rabbit",
  "Magic Arts", "Support Magic", "Decay Magic", "Alchemy", "Wheels", "Cute Cheese", "Booby Trap", "Crying Seagulls"];
const PICKS = (s) => { const free = TRAY.filter(c => !(s.flags || {})["t8_tray_" + c]); const out = [];
  for (let k = 0; k < 3 && out.length < free.length; k++) { const c = free[(s.day * 3 + k * 5) % free.length]; if (out.indexOf(c) < 0) out.push(c); } return out; };
const TRAYBUY = TRAY.map(c => ({ text: c + ". (25 Smug Coins)", when: (s) => PICKS(s).indexOf(c) >= 0 && (s.coins || 0) >= 25, steps: [
  { coins: -25 }, { card: c, rarity: "common" }, { flag: "t8_tray_" + c },
  P("\"Twenty-five. Once. I don't sell the same card twice.\" The card goes into a paper sleeve, the sleeve into your hand.")] }));
// Kleiderständer und Schale an der Kasse: dazu jeden Tag drei weitere Fundstücke (ROTA, 94-town-0.js)
const PRP_IDS = ["mortarboard", "fez", "headphones", "aviators", "house_scarf", "blue_bandana", "lucky_card_pendant", "bag_guitar_case",
  "bag_deck_box", "bag_potion_bandolier", "cowboy_hat", "trapper_hat", "hard_hat", "head_bandana", "ski_goggles", "bag_quiver",
  "pants_jeans", "pants_cargo", "pants_shorts", "pants_track", "shoes_sneakers", "shoes_rain_boots", "shoes_boots",
  "pants_urban_camo", "pants_bermuda", "pants_cutoffs", "shoes_hiking", "shoes_cowboy"], PRP = ROTA(PRP_IDS, 6, 3);
TALK("proprietor", {
  meet: [
    N("Behind the grille sits a stooped, bald old man with a white mustache and a jeweler's loupe screwed into one eye. Cloth sleeve protectors, a cardigan with elbow patches, and all the time in the world."),
    P("\"Good afternoon. Everything has a value, young man. Hardly anything has a price.\"", { alias: "Man with a jeweler's loupe" }),
    ME("\"What should I call you?\""),
    P("\"A name is collateral. I don't lend against it.\" The loupe turns your way. \"'Proprietor' will do. It has done for three mayors.\""),
    LEARN("proprietor_1", "proprietor_3"), MET("proprietor", "The Proprietor")],
  hello: [
    { w: AFF_("proprietor", 5), n: "The Proprietor does not look up from the ring in his hand, but he moves a chair an inch toward you with one foot.", t: "\"Ah. The patient one. Sit, if you like. Sitting is free. So far.\"" },
    { n: "The Proprietor is examining a pocket watch through his loupe, very slowly, as if it might confess.", t: "\"Good afternoon. Browse. Fingerprints on the glass cost extra.\"" }],
  topics: [
    TOPIC("prop_trays", "Look through the trays of single cards.", [
      P("\"Commons. Each of them twenty-five. Each of them once. Today I'll show you three. Tomorrow, three others.\""),
      LEARN("proprietor_2"),
      { choice: [...TRAYBUY,
        O("\"Twenty-five for a common? That's robbery.\"", [P("\"It is a price. Robbery is when there isn't one.\""), N("He does not lower it. He does seem, faintly, to enjoy you.")]),
        O("\"Just looking.\"", [P("\"Looking is free. Leaning is not.\"")])] }], { repeat: true, hint: "Shop", noEcho: true, time: 5, when: SHOPS_OPEN }),
    SHUT("prop_shut", "Look through the trays of single cards.", [
      N("A green baize cloth lies over the trays. On it, a typed card: NOT FOR SALE TO ACADEMY STUDENTS UNTIL THE RALLY IS CONCLUDED."),
      P("\"The Academy pays this whole street to keep its first-years amused. Amusement, young man, is a full-time occupation.\" The loupe turns your way. \"When your rally is over, I'll sell to you. Until then, I am merely charming.\"")]),
    // Kleidung (clothes.js): der Kleiderständer an der Tür und die Schale an der Kasse (Oberteile = unter der Uniformjacke)
    TOPIC("prop_rack", "Look at the clothes rack by the door.", [
      P("\"Shirts nobody came back for. Hats from the same people. Spectacles from cleverer ones. Bags from people who decided to travel light. A different few on the rack each day; I rotate my regrets.\""),
      P("The loupe takes in your red jacket. \"You'll be wanting things that go under the uniform, I expect. Each one has a story. The stories are free. The shirts are not.\""),
      { choice: [
        WEAR("The faded denim shirt. (16 Smug Coins)", 16, "denim_shirt", "Denim shirt", [P("\"A guitarist's, once. He played on my step. I charged him for the noise. He paid in shirt.\"")]),
        WEAR("The cream rollneck. (20 Smug Coins)", 20, "rollneck", "Cream rollneck", [P("\"From a trawlerman who retired to somewhere dry. He left the sou'wester too. He said he never wanted to see weather again.\"")]),
        WEAR("A yellow sou'wester. (9 Smug Coins)", 9, "souwester", "Sou'wester", [P("\"It goes with the rollneck. It goes with the rain. It does not go with the Academy, but nothing does.\"")]),
        WEAR("Dark sunglasses from the tray by the till. (7 Smug Coins)", 7, "sunglasses", "Sunglasses", [P("\"A sailor's. Scratched on the left. Most sailors are.\"")]),
        WEAR("Pink party shades from the tray by the till. (5 Smug Coins)", 5, "party_shades", "Party shades", [P("\"Pawned on a Sunday morning. Nobody has ever pawned anything on a Sunday morning that they wanted back.\"")]),
        WEAR("An olive canvas messenger bag on the hook. (14 Smug Coins)", 14, "bag_canvas_messenger", "Canvas messenger bag", [P("\"Army surplus. Which army is between the army and me.\"")]),
        WEAR("A bright orange courier bag. (16 Smug Coins)", 16, "bag_courier_bag", "Courier bag", [P("\"A bicycle courier's. He went inland. There are no hills to speak of inland, he said. He seemed sad about it.\"")]),
        WEAR("A blue backpack with two buckles. (19 Smug Coins)", 19, "bag_backpack", "Blue backpack", [P("\"Two straps. Distributes the weight. Also the blame, if you fall over.\"")]),
        WEAR("A graduate's mortarboard. (16 Smug Coins)", 16, "mortarboard", "Mortarboard", [P("\"Pawned the week after the ceremony. Education is priceless. The hat was nine coins.\"")], PRP("mortarboard")),
        WEAR("A red fez with a black tassel. (13 Smug Coins)", 13, "fez", "Fez", [P("\"From a magician. He said he would come back for it. Magicians say a lot of things.\"")], PRP("fez")),
        WEAR("Red headphones from the tray. (15 Smug Coins)", 15, "headphones", "Headphones", [P("\"No cable. No music. Excellent for not hearing customers. I recommend them.\"")], PRP("headphones")),
        WEAR("Gold aviator sunglasses from the tray. (14 Smug Coins)", 14, "aviators", "Aviator sunglasses", [P("\"A pilot's. Or a man who wanted to look like a pilot. The price is the same.\"")], PRP("aviators")),
        WEAR("A long scarf in Academy red and gold. (12 Smug Coins)", 12, "house_scarf", "Striped scarf", [P("\"A graduate left it on my counter. It has waited four years. It may as well wait on you.\"")], PRP("house_scarf")),
        WEAR("A navy bandana with white dots. (7 Smug Coins)", 7, "blue_bandana", "Blue bandana", [P("\"Cowboys and sailors both wore them. Neither came back for this one.\"")], PRP("blue_bandana")),
        WEAR("A tiny playing-card pendant on a cord, from the tray. (17 Smug Coins)", 17, "lucky_card_pendant", "Lucky card pendant", [P("\"Its owner said it never lost. Then he pawned it. Draw your own conclusions.\"")], PRP("lucky_card_pendant")),
        WEAR("A brown leather guitar case. (22 Smug Coins)", 22, "bag_guitar_case", "Guitar case", [P("\"The guitarist's. The shirt's friend. He kept the guitar, which I respect.\"")], PRP("bag_guitar_case")),
        WEAR("A backpack shaped like a giant deck box. (21 Smug Coins)", 21, "bag_deck_box", "Deck-box backpack", [P("\"Promotional. A card shop on the mainland closed. Everything closes eventually, young man, except this shop.\"")], PRP("bag_deck_box")),
        WEAR("A leather bandolier with three corked vials. (18 Smug Coins)", 18, "bag_potion_bandolier", "Potion bandolier", [P("\"Do not drink them. I didn't. That is how I'm still here.\"")], PRP("bag_potion_bandolier")),
        WEAR("A tan suede cowboy hat. (19 Smug Coins)", 19, "cowboy_hat", "Cowboy hat", [P("\"A rodeo came through once. Only once. They left in a hurry and without the hat.\"")], PRP("cowboy_hat")),
        WEAR("A fleece-lined trapper hat with ear flaps. (17 Smug Coins)", 17, "trapper_hat", "Trapper hat", [P("\"From a man who wintered up north. He came back with all his fingers. He credits the hat. I credit the man.\"")], PRP("trapper_hat")),
        WEAR("A yellow hard hat. (10 Smug Coins)", 10, "hard_hat", "Hard hat", [P("\"From the men who built the new jetty. The jetty is still standing. Draw your own conclusions about the hat.\"")], PRP("hard_hat")),
        WEAR("A navy head bandana with white dots. (8 Smug Coins)", 8, "head_bandana", "Head bandana", [P("\"The neck one's cousin. Knot at the back, young man. The front is for your face.\"")], PRP("head_bandana")),
        WEAR("Ski goggles from the tray. (13 Smug Coins)", 13, "ski_goggles", "Ski goggles", [P("\"There are no mountains on this island. I have never let that stop a sale.\"")], PRP("ski_goggles")),
        WEAR("A leather quiver of blunt arrows. (20 Smug Coins)", 20, "bag_quiver", "Quiver", [P("\"From an archery club that closed. The bows went to a collector. The arrows have no points. Neither, I'm told, did the club.\"")], PRP("bag_quiver")),
        WEAR("Faded blue jeans. (15 Smug Coins)", 15, "pants_jeans", "Blue jeans", [P("\"Broken in by a previous owner. You are paying for his years, young man. They are very reasonably priced.\"")], PRP("pants_jeans")),
        WEAR("Olive camouflage cargo trousers. (17 Smug Coins)", 17, "pants_cargo", "Cargo trousers", [P("\"Camouflage. You cannot see them on the rack. That is how I know they work.\"")], PRP("pants_cargo")),
        WEAR("Sand-colored shorts and white socks. (10 Smug Coins)", 10, "pants_shorts", "Shorts and socks", [P("\"Socks pulled up. All the way. A man in half-mast socks has given up on something.\"")], PRP("pants_shorts")),
        WEAR("Navy track pants with white stripes. (12 Smug Coins)", 12, "pants_track", "Track pants", [P("\"From a gym that became a bakery. The bakery is doing much better.\"")], PRP("pants_track")),
        WEAR("White sneakers with a red stripe. (16 Smug Coins)", 16, "shoes_sneakers", "White sneakers", [P("\"White. For now. Walk on the paving, not the grass, and they may last until Thursday.\"")], PRP("shoes_sneakers")),
        WEAR("Yellow rubber rain boots. (13 Smug Coins)", 13, "shoes_rain_boots", "Yellow rain boots", [P("\"The trawlerman's again. He left the whole outfit. He wanted to be dry, he said, in every sense.\"")], PRP("shoes_rain_boots")),
        WEAR("Brown lace-up leather boots. (24 Smug Coins)", 24, "shoes_boots", "Leather boots", [P("\"Resoled twice. By me. They will outlive both of us, which, in my case, is a lower bar.\"")], PRP("shoes_boots")),
        WEAR("Gray urban camouflage trousers. (16 Smug Coins)", 16, "pants_urban_camo", "Urban camo trousers", [P("\"Camouflage for a city. We have no city. You will be very visible. Enjoy it.\"")], PRP("pants_urban_camo")),
        WEAR("Teal Bermuda shorts with hibiscus flowers. (12 Smug Coins)", 12, "pants_bermuda", "Bermuda shorts", [P("\"From a holidaymaker who stayed three weeks too long and left in a borrowed coat.\"")], PRP("pants_bermuda")),
        WEAR("Cut-off denim shorts. (9 Smug Coins)", 9, "pants_cutoffs", "Denim cut-offs", [P("\"Formerly jeans. Formerly longer. Formerly, in short, a different garment altogether.\"")], PRP("pants_cutoffs")),
        WEAR("Gray hiking boots with red laces. (21 Smug Coins)", 21, "shoes_hiking", "Hiking boots", [P("\"Signal Ridge in those, and back for tea. The laces are new. Everything else has been up a hill.\"")], PRP("shoes_hiking")),
        WEAR("Tan cowboy boots with gold stitching. (26 Smug Coins)", 26, "shoes_cowboy", "Cowboy boots", [P("\"There are no cattle on this island. There are some very surprised sheep. Go easy on them.\"")], PRP("shoes_cowboy")),
        O("\"Just browsing.\"", [P("\"Browse with your eyes. The rack is older than you.\"")])] }],
      { repeat: true, hint: "Shop", noEcho: true, time: 3, when: (s) => SHOPS_OPEN(s) && ["denim_shirt", "rollneck", "souwester", "sunglasses", "party_shades", "bag_canvas_messenger", "bag_courier_bag", "bag_backpack"].concat(PRP_IDS).some(id => !WEAR_HAS(s, id)) }),
    TOPIC("prop_name", "\"Go on. What's your real name?\"", [
      P("\"People have offered me money for a guess. I don't take guesses.\" He sets the watch down. \"Questions about names are the only thing in this shop that isn't for sale.\""),
      LEARN("proprietor_dislike_2"), DOWN("proprietor", "Pressed him for his name")]),
    TOPIC("prop_haggle", "Point at a chipped teapot and offer half the price on its tag.", [
      P("\"Half.\" The loupe glints. \"Two-thirds.\""),
      { choice: [
        O("\"Three-fifths, and I'll stop leaning on the glass.\"", [P("\"...Done.\" He almost smiles. \"You can haggle. That is rarer than you'd think.\""), N("He does not actually sell you the teapot. That was never the point."), LEARN("proprietor_like_2"), UP("proprietor", "Haggled properly")]),
        O("\"Fine, full price, I'm in a hurry.\"", [P("\"A hurry.\" He puts the teapot back. \"Hurry is the most expensive thing anyone can bring into this shop. Come back when you've left it outside.\""), LEARN("proprietor_dislike_1"), DOWN("proprietor", "Was in a hurry")])] }], { noEcho: true }),
    TOPIC("prop_lisbon", "\"Inês from the café says you've got a card from a Lisbon final.\"", [
      P("\"Inês.\" The loupe comes out of his eye for the first time. \"She sold me nothing. A sailor did, the night of the final. Twenty-seven years in the case.\""),
      P("\"Twenty-five. And it goes back to where it belongs, or I'll know.\""),
      { choice: [
        BUY("Buy the Lisbon Final Card. (25 Smug Coins)", 25, [GET("Lisbon Final Card"), P("\"Mind the edge. Silver flakes.\""), { flag: "t8_prop_lisbon" }]),
        O("\"Not today.\"", [P("\"It has waited twenty-seven years. It can wait a Tuesday.\"")])] }], { when: (s) => SHOPS_OPEN(s) && !!s.flags.t8_ines_trophy && !s.flags.t8_prop_lisbon && !s.flags.t8_ines_card, noEcho: true }),
    TOPIC("prop_guitar", "\"Ola from Main Street pawned a guitar here. Is it still for sale?\"", [
      P("\"A twelve-fret, spruce top, a crack she repaired herself, badly. Pawned with a ticket. The ticket has run out.\" He looks at you over the loupe. \"Forty. And if you play it on my step, I charge for the noise.\""),
      { choice: [
        BUY("Buy back Ola's guitar. (40 Smug Coins)", 40, [GET("Guitar"), P("\"Mind the neck. Things come back to people. Not often. Sometimes.\""), { flag: "t8_prop_guitar" }]),
        O("\"I'll come back with the money.\"", [P("\"So does everybody. Some of them do.\"")])] }], { when: (s) => SHOPS_OPEN(s) && !!s.flags.t8_ola_secret && !s.flags.t8_prop_guitar, noEcho: true }),
    TOPIC("prop_curios", "\"Have you got any records? Or sheet music?\"", [
      P("\"Records in the crate. Music in the drawer. Neither is in the window, because the window is for people with no imagination.\""),
      { choice: [
        BUY("An old opera record, Neapolitan songs. (8 Smug Coins)", 8, [GET("Opera Record"), P("\"Scratched on side two. Most of life is.\"")], { when: (s) => !s.flags.t8_buy_opera && (s.coins || 0) >= 8, flag: "t8_buy_opera" }),
        BUY("A punk record with a torn sleeve. (8 Smug Coins)", 8, [GET("Punk Record"), P("\"Loud. The girl from the hat shop has been eyeing it for a year.\"")], { when: (s) => !s.flags.t8_buy_punk && (s.coins || 0) >= 8, flag: "t8_buy_punk" }),
        BUY("Piano sheet music, Chopin, wrapped in brown paper. (6 Smug Coins)", 6, [GET("Sheet Music"), P("\"Wrapped. Somebody always wants it wrapped.\" He does not say who.")], { when: (s) => !s.flags.t8_buy_sheet && (s.coins || 0) >= 6, flag: "t8_buy_sheet" }),
        O("\"Just curious.\"", [P("\"Curiosity is the only thing people bring in here that I never buy. Everyone has too much of it.\"")])] }], { repeat: true, hint: "Shop", time: 3, when: SHOPS_OPEN }),
    TOPIC("prop_silas", "\"Do you know Mr. Grieve, at the lighthouse?\"", [
      P("\"Silas Grieve. We nodded the week I opened, and neither of us has seen a reason to add to it.\" He polishes the loupe. \"A man who has never once asked me a personal question. I value that above most things in this shop.\""),
      LEARN("proprietor_5", "proprietor_like_3")], { when: AFF_("proprietor", 2) }),
    TOPIC("prop_secret", "Ask about the dusty box behind the counter marked with a date.", [
      N("A plain cardboard box behind him, tied with string, a date in faded pencil on the side: thirty years ago."),
      P("\"Uncollected.\" He doesn't turn round. \"Things people left, with tickets nobody came back for. Thirty years. I sell nothing from it.\""),
      P("\"Not for sale is the only price that never changes.\" A pause. \"Some boxes are waiting for somebody. That one is waiting for a reason.\""),
      LEARN("proprietor_x_uncollected_box"), AFF("proprietor", 1, "Asked about the box and let it be"),
      NOTE("proprietor", "Keeps a box of things nobody collected, dated thirty years ago. Sells nothing from it.")], { when: AFF_("proprietor", 5), noEcho: true }),
  ],
  chat: [
    "\"Everything has a value. Hardly anything has a price.\"",
    "\"Patience is the only currency that improves with age.\"",
    { t: "\"That umbrella stand? Not for sale. Forty-two Smug Coins.\"" },
    "\"Mind the glass.\"",
    "\"Stolen things sometimes come through that door. I always know. I don't always say.\""],
  bye: "\"Good afternoon.\""
});
GIFT("proprietor", { love: {
    key: [4, ["He turns the key under the loupe for a full minute.", "\"Brass. A cabinet, eighteen-nineties, the lock long gone.\" He lays it in a drawer lined with velvet. \"No price. A value. Thank you.\""]],
    compass: [2, ["\"The needle sticks. Two Smug Coins, as a compass. Priceless, as a paperweight.\" He keeps it."]] },
  hate: { pin: [0, ["\"Enamel. Mass-produced. Worth less than the effort of handing it over.\" He hands it back. \"Give it to somebody young.\""]] } });
DUEL("proprietor", { never: true, no: "\"A game?\" He looks pained. \"Young man, I'll give you a price for your deck at a glance. I'll never sit down across from it.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("proprietor", { card: ["\"This one came in a lot I didn't want. You'll want it. Consider it change.\""], coins: ["\"You overpaid last week. I don't keep what isn't mine.\""], thing: ["\"Something from the back. Valued at nothing. Which is why you may have it.\""] });
}

// ═══════════ Hesper Quigley, Quigley & Daughter ═══════════
{ const Hs = say("hesper");
TALK("hesper", {
  meet: [
    N("Outside a narrow shop with a painted sign, QUIGLEY & DAUGHTER, STATIONERS, a round, soft-spoken woman with ink on three fingers is pinning a fresh notice to the board. A pencil is stuck through her bun."),
    Hs("\"Oh! Sorry. I print the notices for the whole town. If it's on a wall, I've proofread it.\"", { alias: "Woman with inky fingers" }),
    Hs("\"Hesper Quigley. Stationery. Paper, nibs, ink, sealing wax. Sorry, I'm already talking about paper.\""),
    LEARN("hesper_2"), MET("hesper", "Hesper Quigley")],
  hello: [
    { w: F("t8_hesper_letter"), n: "Hesper waves a sheet of cream paper at you like a flag.", t: "\"I wrote another one. To nobody in particular. It helps. You helped.\"" },
    { n: "Hesper is lining up envelopes by size on the shop step, humming.", t: "\"Hello! Have you come for paper? Nobody comes for paper. Please come for paper.\"" }],
  topics: [
    TOPIC("hesper_paper", "\"What's good, paper-wise?\"", [
      Hs("\"This is a ninety-gram cream laid.\" She holds out a sheet. \"Feel it. No, really, feel it.\""),
      { choice: [
        O("Run your thumb along the sheet, slowly.", [N("It has lines in it, like a fingerprint in the paper itself."), Hs("\"You felt the chain lines! Most people just say 'nice'.\" She is glowing. \"Sorry. Thank you. Sorry.\""), UP("hesper", "Actually felt the paper")]),
        O("\"Don't you just print everything off now?\"", [Hs("\"Photocopies.\" She smooths the cream sheet, as if it might have heard. \"A photocopy is a letter that nobody sat still for.\""), LEARN("hesper_dislike_1"), DOWN("hesper", "Suggested photocopies")])] }]),
    TOPIC("hesper_notices", "Read the fine print on the notices.", [
      N("Lost: one bicycle bell (brass), contact Constable Pryor. Wanted: baker's helper, 4:30 a.m., De Wit's. Found: one wooden leg (not a person's). Under every notice, in tiny letters: Printed by Quigley & Daughter."),
      Hs("\"Even the Lost & Found board. I proofread the losses. It's a very sad job, mostly.\""),
      LEARN("hesper_2", "bram_4", "dot_2")], { noEcho: true }),
    TOPIC("hesper_map", "\"Do you sell maps of the island?\"", [
      Hs("\"The only proper one! Everyone else's map has the lighthouse on the wrong cliff.\" She unrolls it reverently, then rolls it back up. \"It's not finished. I add things every week. Come and look whenever you like. Free, for looking.\""),
      LEARN("hesper_3")]),
    TOPIC("hesper_deck", "\"Do you play?\"", [
      Hs("\"A little! Badly. My deck is all letters and books and paper.\" She blushes. \"I chose the cards for their names. Letter of Misinformations. Heart of Cards. Who could resist?\""),
      Hs("\"I read every card twice and play them in the wrong order. Please don't put a timer on the table. I'll apologize and pass.\""),
      DECK("hesper"), LEARN("hesper_4", "hesper_deck")]),
    TOPIC("hesper_teobalt", "\"There's a boy at the Academy, Teobalt, who keeps saying he's heard about your shop.\"", [
      Hs("\"From three people! He told me, at the post office!\" She clasps her inky hands. \"He has the best handwriting I've ever seen on a library request slip. If he comes in, I'll show him the nibs. Tell him the nibs.\""),
      LEARN("hesper_1", "hesper_like_3")], { when: AFF_("hesper", 1) }),
    TOPIC("hesper_secret", "\"Who's the 'Daughter' on the sign?\"", [
      N("Hesper's hands stop on the envelopes."),
      Hs("\"Mine. Lottie.\" She smiles too quickly. \"Lottie left for the mainland ten years ago. She doesn't write. That's all right. People get busy.\""),
      Hs("\"I've never changed the sign. Repainting is expensive.\" It isn't, and you both know it. \"A letter is a promise that someone sat still for you. I keep thinking one day she'll sit still.\""),
      LEARN("hesper_x_daughter"),
      { choice: [
        O("\"Maybe you could write first. On the good paper.\"", [Hs("\"First.\" She looks at the cream laid in her hand for a long time. \"...I'd need a better pen.\" A wet little laugh. \"I've got a better pen.\""), AFF("hesper", 3, "Suggested she write first"), { flag: "t8_hesper_letter" }]),
        O("Say nothing, and hold the envelopes while she sorts them.", [N("For a while, the only sound is paper on paper."), Hs("\"Thank you. Sorry. Thank you.\""), AFF("hesper", 2, "Stayed quiet with her")])] }], { when: AFF_("hesper", 5) }),
  ],
  chat: [
    "\"A letter is a promise that someone sat still for you.\"",
    "\"Please don't dog-ear. It hurts the paper. It hurts me.\"",
    "\"Disposable ballpoints. I'm not angry. I'm just disappointed in them.\"",
    { t: "\"Handwriting tells you everything. Yours leans forward. You're in a hurry to get somewhere.\"", learn: LEARN("hesper_like_1") },
    "\"Sorry, I've been talking about watermarks again, haven't I.\""],
  bye: "\"Bye, Hesper.\""
});
GIFT("hesper", { love: {
    feather: [5, ["\"A quill. Oh. Oh, it's a goose, or a gull, look at the barrel.\" She already has a penknife out.", "\"I'll cut it tonight. My first letter with it goes to you. Sorry. Is that strange? That's strange.\""]],
    pencil: [2, ["\"A pencil stub! Somebody wrote this down to nothing. That's a pencil that lived. Thank you.\""]] },
  hate: { star: [0, ["\"A sticker.\" Polite to the point of pain. \"Sticky things and paper are... not friends. But thank you. It's the thought.\""]] } });
CARDS("hesper", {
  tiers: { low: ["\"Oh, the name on it! I'd have chosen it for the name. Thank you!\""], mid: ["\"It's beautiful. Look at the printing. Sorry. I'm looking at the printing.\""],
    high: ["\"I can't. I mustn't. I... thank you. I'll keep it in a letter folder, so it's safe.\""], top: ["\"Oh. Oh my.\" She sits down on the step. \"I'll have to write you a letter about this. A long one.\""] },
  key: { "Letter of Misinformations": "\"Letter of Misinformations! The best name in the whole game. It does nothing until it changes hands. Like gossip. Like real letters.\"", "Heart of Cards": "\"Heart of Cards. You name it, and it's there or it isn't. I'm wrong every time. I love it.\"" },
  hero: { "Thep, the Court Scribe": "\"Thep! A scribe! My Hero! He brings back Soul Shards, and my deck hasn't got any, but he looks so dignified.\"" },
});
DUEL("hesper", { need: 0, yes: "\"Oh! Yes. Please. Slowly. No timer?\" She's already apologizing to her deck.", no: "\"Oh, not now, sorry, the notices.\"", win: "\"You played that so well. Sorry. Well done. Sorry.\"", lose: "\"I won? I won! Sorry. Sorry. I won.\"" });
SMALL("hesper", { card: ["\"A spare card. It had the loveliest name. I thought of you.\""], coins: ["\"You helped me carry the notices. That's paid work. Sorry, I insist.\""], thing: ["\"A little something, wrapped. In good paper. Of course in good paper.\""] });
}

// ═══════════ Salvatore „Sal“ Benedetti, die Barbierstube ═══════════
{ const Sl = say("sal");
TALK("sal", {
  meet: [
    N("In the window of the barbershop, a short bald man with a magnificent white mustache sits at a card table, conducting an opera on the radio with a pair of scissors."),
    Sl("\"SIT! You play while you wait. If you win, the shave is free. You will not win.\"", { alias: "Barber with a white mustache" }),
    Sl("\"Salvatore Benedetti. Sal. Barber, philosopher, and the reason half of Port Mulligan pays full price.\""),
    LEARN("sal_1", "sal_2"), MET("sal", "Salvatore \"Sal\" Benedetti")],
  hello: [
    { w: (s) => (s.vars || {}).duelw_w_sal > 0, n: "Sal sees you and throws up both hands, scissors and comb included.", t: "\"The ASSASSIN returns! Sit, sit. I have practiced. I have practiced on the baker, the priest and my own reflection.\"" },
    { w: AFF_("sal", 4), n: "Sal waves the scissors at the chair.", t: "\"Ah, the Commons! Bravo. Sit. You need nothing, and I will do it beautifully.\"" },
    { n: "The radio is playing something with a great deal of dying in it. Sal is singing along at full volume.", t: "\"Ah! A customer! Or a victim. Same chair.\"" }],
  topics: [
    TOPIC("sal_opera", "\"What's the opera?\"", [
      Sl("\"Puccini! Tosca! A painter sings about the stars on the last morning of his life, and you feel it in here.\" He thumps his chest with the comb."),
      { when: (s) => !s.flags.t8_sal_sang, run: (s) => { s.flags.t8_sal_sang = true; } },
      Sl("\"E LUCEVAN LE STELLEEE...\" The window rattles. A gull on the sill leaves."),
      LEARN("sal_4", "sal_like_1"),
      { choice: [
        O("Applaud.", [Sl("\"Bravo to YOU! An audience with taste!\" He bows so low his mustache brushes the cards."), UP("sal", "Applauded his singing")]),
        O("Check your phone while he finishes the aria.", [Sl("\"Ah. The telephone.\" The scissors stop mid-flourish. \"In my chair, the telephone is a small coffin for the attention.\""), LEARN("sal_dislike_3"), DOWN("sal", "Checked his phone mid-aria")])] }]),
    TOPIC("sal_window", "\"Does anyone actually beat you at the window table?\"", [
      Sl("\"Half of Port Mulligan has lost to me. The other half is afraid to sit down.\" He shuffles with one hand, scissors in the other. \"Every morning, practice. Every afternoon, victims.\""),
      LEARN("sal_3"),
      Sl("\"You want to try? Courage, my friend. Courage I respect. Even when it loses.\""), LEARN("sal_like_2")]),
    TOPIC("sal_deck", "\"What's in your deck?\"", [
      Sl("\"The Window Table. Named for this one. The old way. You summon, you sacrifice, you summon something bigger. Like a good sauce.\""),
      Sl("\"The only thing I cannot stand is a draw. A game that will not end? Madonna. I would rather lose than share.\""),
      DECK("sal"), LEARN("sal_deck", "sal_dislike_2")]),
    TOPIC("sal_beard", "\"Would you give me a trim?\"", [
      Sl("\"For you, the window table first. Then the trim. That is the order of the universe.\" He considers your chin. \"No beard. Good. A beard without care is a confession.\""),
      { choice: [
        O("\"One day I'm growing a mustache like yours.\"", [Sl("\"Ha! Like mine? It took forty years and three wives.\" Delighted. \"One wife. But it felt like three.\""), UP("sal", "Admired the mustache")]),
        O("\"What's wrong with a bit of scruff?\"", [Sl("\"Scruff.\" The scissors point at you like a conductor at a wrong note. \"Scruff is surrender with hair.\""), LEARN("sal_dislike_1"), DOWN("sal", "Defended scruff")])] }]),
    TOPIC("sal_record", "Give him the opera record from the pawn shop.", [
      TAKE("Opera Record"),
      Sl("\"Caruso! Napoli! Where did you... the old thief at Second Draw had this?\" He holds the sleeve to his heart."),
      Sl("\"Tonight, I put it on, I open the window, and the whole of Main Street cries. Grazie. Grazie mille.\""),
      AFF("sal", 4, "Brought him an opera record"), LEARN("sal_like_1")], { when: HAS("Opera Record"), noEcho: true }),
    TOPIC("sal_book", "\"You said you'd write something?\"", [
      N("Sal fetches a small leather notebook from under the till and opens it on the card table. Inside, in careful old-fashioned script, a handful of entries: dates, names, a line each. Nine of them, in twenty-five years."),
      Sl("\"Every game I have lost at this window. Nine. In twenty-five years.\" He uncaps a fountain pen. \"Now ten.\""),
      N("He writes today's date, and your name, and under it, after some thought: CORAGGIO."),
      Sl("\"Courage. Revenge is the only good reason to lose twice. I will have mine.\""),
      LEARN("sal_x_loss_book"), AFF("sal", 3, "Became the tenth entry in his book"), { flag: "t8_sal_book" },
      NOTE("sal", "Keeps a book of every game he has lost at his window: nine in twenty-five years. You are the tenth.")], { when: (s) => (s.vars || {}).duelw_w_sal > 0, noEcho: true }),
  ],
  chat: [
    "\"The mayor wants it short for the speech. I tell him, shorten the speech.\"",
    "\"Today, the baritone dies in the second act. I close early. Out of respect.\"",
    "\"Sit! You play while you wait!\"",
    { t: "\"Almond biscuits. If you ever want a barber to love you. Almond.\"" },
    "\"Bravo. Again? Bravo.\""],
  bye: "\"Ciao, Sal.\""
});
GIFT("sal", { love: {
    flower: [3, ["\"A flower! For the diva!\" He tucks it behind his ear, next to the comb.", "\"Every opera ends with flowers. Usually on a grave. This one is happier.\""]],
    die: [2, ["\"A die. My grandfather threw dice in the piazza for cigarettes. I will keep it in the till for luck.\""]] },
  hate: { pebble: [0, ["\"A stone.\" He looks at it. He looks at you. \"For what? To throw at the radio? Never.\" He puts it on the windowsill, unconvinced."]] } });
CARDS("sal", {
  tiers: { low: ["\"For me? Grazie! It goes in, it gets sacrificed, it is honored.\""], mid: ["\"Bello! A beautiful card for an ugly deck. Grazie.\""],
    high: ["\"Madonna. You give this to a barber? Your mother raised you with a big heart and no sense. Grazie!\""], top: ["\"I...\" Sal Benedetti, speechless, for the first time since his wedding. \"...Grazie. Grazie.\""] },
  key: { "The Egg of God": "\"The Egg! You sacrifice a little one, you wait one night, and out comes a cannon. Like a good sauce. Patience, then glory.\"", "Suspicious Monster": "\"Suspicious! Like my customers when I take out the razor. Bravo, a beautiful little beast.\"", "Field Cannon": "\"Three hundred damage, every turn! This is not a card, this is an aria. Grazie!\"", "Cute Cheese": "\"Cheese! Every good table has cheese. You find the Creature, you put it down, basta.\"", "Archer of Teocuilatl": "\"The Archer! One goes in the fire, one comes out with a bow. And he pays for himself! A Neapolitan archer.\"" },
  hero: { "Tharx, the Never-Losing General": "\"Tharx! Never losing. Like me, almost. Nine times in twenty-five years, but who counts?\"", "Garius, the Great Reformer": "\"Garius! A reformer! He takes the old one and gives you a new one, same size. Like a good barber.\"", "Teocuilatl, the Embodiment of Gods": "\"Teocuilatl. A god who takes your sacrifice and pays you in gold. Finally, a god who understands business.\"" },
});
DUEL("sal", { need: 0, busy: 10, affEach: true, yes: "\"SIT! If you win, the shave is free. You will not win.\"", no: "\"Not now, I have a beard in the chair. A terrible beard. It needs me.\"",
  win: "\"Bravo! BRAVO!\" He stands and applauds you. \"Again? No, no, first the shave. A bargain is a bargain.\"", lose: "\"Ha! Summon, sacrifice, summon bigger. Like a good sauce. Again tomorrow?\"" });
SMALL("sal", { card: ["\"Take it! I have four. A barber needs only three of anything.\""], coins: ["\"A tip. From the barber, to the customer. The world upside down. Take it.\""], thing: ["\"For you. A little something. Don't tell my other customers.\""] });
}

// ═══════════ Bram de Wit, De Wit's Bakery (seit Runde 7 in den Old Lanes an der Well Court, old_lanes__17) ═══════════
{ const B = say("bram");
const EARLY = (s) => s.minutes < 420;
TALK("bram", {
  meet: [
    N("In the little bakery by the well in the Old Lanes, a tall man with a blond beard and arms like loaves is sliding the last trays onto the shelf behind the counter. Flour up to the elbows. Wooden clogs."),
    B("\"Fresh at five. Gone at nine.\"", { alias: "Floury baker" }),
    B("\"Bram.\" He nods at the trays. \"Ginger. Today. Tomorrow, coconut.\""),
    LEARN("bram_1"), MET("bram", "Bram de Wit")],
  hello: [
    { w: EARLY, n: "It is barely light. The bakery door is open, warm air rolling out into the cold. Bram looks up and says nothing, and that seems to be a greeting.", t: "\"Early. Good.\"" },
    { w: (s) => s.minutes >= 540, n: "The window shelves are mostly empty. Bram is sweeping crumbs.", t: "\"Nine o'clock. Gone. Come at five.\"" },
    { n: "Bram is stacking trays, very quietly.", t: "\"Morning.\"" }],
  topics: [
    // Verkauf (96-food.js, fd_bakery): Card Bread, Snacks (Ingwer/Kokos im Tageswechsel, Bacon Roll, Currant Bun, Stroopwafel); Essen gibt es schon vor town_shops_open
    TOPIC("bram_buy", "\"What's left?\"", [{ scene: "fd_bakery" }], { repeat: true, hint: "Shop", noEcho: true, time: 3 }),
    TOPIC("bram_pretzel", "\"Am I the first one in?\"", [{ scene: "fd_pretzel" }], { repeat: true, noEcho: false, time: 2, when: (s) => s.minutes < 360 && (s.vars || {}).fd_pretzel_d !== s.day }),
    TOPIC("bram_early", "\"Who gets the pretzel on the hook by the door?\"", [
      B("\"First one in. Before six.\" He looks at you, measuring, the way he measures flour. \"Students don't come before six. Students sleep.\""),
      { choice: [
        O("\"Then I'll set my alarm for half past five tomorrow.\"", [B("\"Hm. We'll see.\""), { run: (s) => { s.vars.fd_alarm = s.day + 1; } },
          N("(Your alarm is set: tomorrow you wake at half past five. The pretzel goes to whoever is first through Bram's door before six.)")]),
        O("\"Before six? Never mind.\"", [B("\"Most people say that.\"")])] }],
      { repeat: true, noEcho: false, time: 2, when: (s) => s.minutes >= 360 && (s.vars || {}).fd_alarm !== s.day + 1 && (s.vars || {}).fd_pretzel_d !== s.day }),
    TOPIC("bram_bake", "Ask if you can use his oven for your flour.", [{ scene: "fd_bake_bram" }], { repeat: true, noEcho: true, hint: "Bake", time: 2,
      when: (s) => s.minutes >= 540 && !!(STORY.food && STORY.food.canBake && STORY.food.canBake(s)) }),
    TOPIC("bram_mill", "\"Where does your flour come from?\"", [
      B((s) => (s.flags || {}).mill_fixed ? "\"The mill. On the hill. Ansel's.\" He rubs some between his fingers. \"Real flour again. Good.\"" : "\"Mainland. In paper sacks. On the ferry.\" He wipes his hands, though they are clean."),
      B((s) => (s.flags || {}).mill_fixed ? "\"Windy days, Ansel grinds. Then I bake better.\"" : "\"The mill on the hill is broken. Ansel won't fix it. Won't ask. Old men.\" A pause. \"I am also an old man. I don't ask either.\""),
      LEARN("bram_x_mill_flour", "ansel_1")]),
    TOPIC("bram_quiet", "Stand with him in the quiet for a while.", [
      N("You don't say anything. Neither does he. A gull lands on the step, considers the trays, and leaves. The church bell rings, far off up on Church Hill."),
      B("\"Quiet is good for dough. And for people.\""),
      LEARN("bram_2", "bram_like_1"), UP("bram", "Kept the morning quiet with him")], { when: EARLY, noEcho: true, time: 10 }),
    TOPIC("bram_hedda", "\"Does a girl called Hedda come by? She knows a lot about birds.\"", [
      B("\"Hedda.\" Something in his face warms. \"Comes at six-thirty. Tells me about the birds on the roof. Rock pipits. Jackdaws.\""),
      B("\"I listen. Then she gets a roll.\""),
      LEARN("bram_3", "bram_like_2")], { when: (s) => s.day >= 5 }),
    TOPIC("bram_job", "\"The notice says you need a helper at half past four in the morning.\"", [
      B("\"Yes. Four-thirty. Every day.\" He looks at you, measuring. \"Students don't come. Students sleep.\""),
      { choice: [
        O("\"Four-thirty's brutal. I'd be late.\"", [B("\"Then don't come.\" Not unkind. Just a fact, like the time."), LEARN("bram_dislike_3")]),
        O("\"I'm up early anyway.\"", [B("\"Hm.\" He puts a ginger biscuit in your hand. \"Then you know the best hour.\""), LEARN("bram_like_3"), UP("bram", "An early riser, like him")])] }]),
    TOPIC("bram_bench", "\"Who's the extra loaf for? You've put one aside.\"", [
      N("One loaf, wrapped in a cloth, sits apart from the rest on the shelf. Every morning, the same."),
      B("\"For the bench. At the harbor.\" He does not say who sits on the bench. \"Every morning. I can't go today. The oven.\""),
      B("\"You go? Leave it on the bench. Don't make a speech.\""),
      { choice: [
        O("\"I'll take it down.\"", [GET("Bench Loaf"), B("\"Good. No speech.\""), { flag: "t8_bram_loaf" }, NOTE("bram", "Bakes one extra loaf every morning for the harbor bench. You took it down for him.")]),
        O("\"Not today, sorry.\"", [B("\"Tomorrow, then.\"")])] }], { when: (s) => AFFD(s, "bram") >= 2 && !s.flags.t8_bram_loaf, noEcho: true }),
    TOPIC("bram_thanks", "\"I left the loaf on the bench. Old Tamsin says thank you.\"", [
      N("Bram goes still. Flour sifts off his forearms."),
      B("\"She knows.\" Not a question. \"Since the spring. She came up one morning and stood outside till the oven was hot. She said nothing. I said nothing.\""),
      B("\"My father did the loaf before me. She brought him home in her boat, once. Storm. That is all.\""),
      LEARN("bram_x_loaf_for_tamsin"),
      { coins: 8 }, GET("Ginger Biscuits"),
      B("\"For the walk. No speech.\""), AFF("bram", 3, "Took the loaf to the bench"), NOTE("bram", "The extra loaf is for Old Tamsin. She once brought his father home through a storm.")], { when: F("t8_tamsin_loaf"), noEcho: true }),
  ],
  chat: [
    "\"Fresh at five. Gone at nine.\"",
    { t: (s) => "\"" + WORDS(Math.floor(s.minutes / 60) % 12 || 12).replace(/^./, c => c.toUpperCase()) + " o'clock. Nearly.\"" },
    "\"Don't slam the door. The dough hears it.\"",
    "\"Quiet is good.\"",
    "\"Coconut tomorrow.\""],
  bye: "\"Thanks, Bram.\""
});
GIFT("bram", { love: {
    feather: [3, ["He holds the feather up to the light from the oven.", "\"Jackdaw. Hedda will know.\" He puts it in his apron pocket, carefully. \"Thank you.\""]],
    candle: [2, ["\"A candle. For four o'clock in the winter.\" A nod. \"Good.\""]] },
  hate: { star: [0, ["\"Glows.\" He looks at it. \"At four in the morning I don't need more things that glow.\" He keeps it anyway."]] } });
DUEL("bram", { never: true, no: "\"No.\" A pause. \"I fall asleep. Every time. By eight I'm in bed.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("bram", { card: ["\"Somebody left this on the counter. You have it.\""], coins: ["\"Change. You forgot.\""], thing: ["\"For you. Still warm.\""] });
}

})(defineWorld, defineScene);
</script>
