// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// KLEINE GESCHENKE AN ROWAN, Zeilen je Figur (Wunsch des Autors: „Solche kleinen Preise sollten sehr häufig sein.“).
// Mechanik (wann, was, wie viel): 49c-small-gifts.js. Hier nur die Rede der gebenden Figur, je Kategorie 1–3 Varianten.
// VERBINDLICHES FORMAT:
//   STORY.smallGift = STORY.smallGift || { lines: {} };
//   STORY.smallGift.lines["<id>"] = {
//     card:  ["\"…\"", "\"…\""],   // gibt eine Karte aus dem eigenen Deck (Kartenname NICHT genannt: „spare copy“, „I've got three“ …)
//     coins: ["\"…\""],             // gibt ein paar Smug Coins (Betrag nicht genannt)
//     thing: ["\"…\""]              // gibt eine Kleinigkeit (nicht spezifiziert; die Mechanik nennt den Gegenstand: Snack, Trinket, Booster)
//   };
// Jede Zeile beginnt mit einem Anführungszeichen (Rede der Figur), kurze Erzählung dazwischen ist erlaubt; höchstens drei
// Textbox-Zeilen (96 Zeichen). Die Zeilen setzen nichts voraus (keine früheren Szenen, keine Namen anderer Figuren, nicht einmal
// Rowans Namen, falls die Mechanik vor dem Kennenlernen greift). Stimme nach pa-data.json cast.CAST.<id>.voice; Freddie nach
// 44-teobalt-freddie.js. Lehrkräfte und Personal geben zurückhaltend (Karte aus dem Unterrichtsfundus, „you dropped these“);
// Georgie (14) und Branden (10) rein freundschaftlich; Tomi handelt sonst lieber, bei ihm ist es ein Gratisstück, ausnahmsweise.
// Figuren: alle mit Gesprächsstufen talk_<id>_<stufe> (93-talk-g1…g7.js), dazu Freddie.
(function(){
STORY.smallGift = STORY.smallGift || { lines: {} };
STORY.smallGift.lines = STORY.smallGift.lines || {};

// ════════════════ Commons ════════════════

STORY.smallGift.lines["freya"] = {
  card:  ["\"I have a spare. You should have it.\" She says it like a weather report, and means it.",
          "\"Two of these, and my deck wants one. The other wants you. Take it.\""],
  coins: ["\"Take these. Buy yourself something warm. Or cold. I would choose cold.\"",
          "\"Coins. I had more than I needed.\" A level look. \"Now I have exactly enough, and so do you.\""],
  thing: ["\"For you.\" A faint, amused look. \"I wanted to. That is the whole explanation.\"",
          "\"A toast — to small presents!\" She has no glass. She hands it over anyway."]
};
STORY.smallGift.lines["hedda"] = {
  card:  ["\"Free card! No conditions! Unlike SOME institutions on this island! Take it!\"",
          "\"I have a spare, and hoarding cards is how the rich stay rich. Redistribution! Here.\""],
  coins: ["\"Mutual aid fund. Which is me. Take it, and pass it on when you can.\"",
          "\"Strike fund! There is no strike. Yet.\" She folds the coins into your hand. \"Spend them on something good.\""],
  thing: ["\"For you. No petition required.\" For once, she says it quietly.",
          "\"Here. Small things, shared, are how a movement starts.\" She pauses. \"Also, I just wanted to.\""]
};
STORY.smallGift.lines["trixie"] = {
  card:  ["\"Oh! I've got two! Do you want — sorry, hello, little beetle — do you want one? You do!\"",
          "\"Spare card! It was buzzing around my deck box with nothing to do. Now it's yours!\""],
  coins: ["\"Coins! For you! They're not sticky. Well. A bit honey-sticky.\"",
          "\"Here, a few coins! I was saving them for — oh, look, a hoverfly! — for this. Saving them for this.\""],
  thing: ["\"I got you something! Bees share everything, so I'm sharing. That's what a bee would do.\"",
          "\"Here! A little present. No, really, it's for you. Hold still — there. Yours.\""]
};
STORY.smallGift.lines["inya"] = {
  card:  ["\"Spare. Take it before I want a rematch for it.\"",
          "\"Here. Good card. Rude card. You'll like it.\""],
  coins: ["\"Coins. For radishes. Or whatever you eat. A rabbit would pick radishes.\"",
          "\"Here. You won the last point in my head.\" A four-second sulk. \"Rude. Take them anyway.\""],
  thing: ["\"For you. It's not a carrot.\" She looks almost sorry about it. \"I checked.\"",
          "\"Here. Don't say anything nice. I'll get suspicious.\""]
};
STORY.smallGift.lines["livvie"] = {
  card:  ["\"Quick thing — I've a spare that sells for less than the time it takes to list. Cheaper to give it you.\"",
          "\"Duplicate. The binder pays nearly nothing for it.\" Eyes down. \"You'll get more out of it than a credit.\""],
  coins: ["\"Split from a job. You weren't on the job.\" A flat, sideways look. \"Rounding error. Take it.\""],
  thing: ["\"Got two in a lot. Didn't need two.\" She checks whether that landed. \"That's the whole economics.\"",
          "\"Quick thing — I don't need this, and it's not worth selling.\" Eyes down. \"Not charity. Logistics.\""]
};
STORY.smallGift.lines["rana"] = {
  card:  ["\"Spare. Don't make it a thing.\" A beat. \"Good card. Whatever.\"",
          "\"I cut this from my list. It's still good, just not for me. Why are you looking at me like that?\""],
  coins: ["\"Take it. Why? Because you're broke. Isn't that obvious?\"",
          "\"You need these more than I do. Don't argue. Do I look like I want to argue?\""],
  thing: ["\"Here. Don't ask why. Why would I tell you why?\""]
};
STORY.smallGift.lines["maisie"] = {
  card:  ["\"Hold that a sec.\" She puts a card in your hand and goes back to her wiring. \"Spare. Keep it, it's yours.\"",
          "\"Got a double of this one, and it's no use rattling about in my box. Here, love.\""],
  coins: ["\"Few coins. Found 'em in the bottom of the toolbox, which is where all the best things live.\""],
  thing: ["\"Here — made it, no, found it, no, bought it. Doesn't matter. It's for you.\"",
          "\"Here, love, catch.\" She doesn't throw it, thank goodness. \"Little something. Off you go.\""]
};
STORY.smallGift.lines["fiona"] = {
  card:  ["\"A spare. We're all only borrowing cards until the end, really.\" A perfectly placed pause. \"So borrow this one.\"",
          "\"Take it. I have three, and one of them was starting to haunt me.\""],
  coins: ["\"Coins for the ferryman.\" A beat. \"Or the Campus Store. It's less final.\"",
          "\"A few coins. You cannot take them with you.\" A small, dark smile. \"So spend them now.\""],
  thing: ["\"I brought you an offering.\" She almost keeps a straight face. \"It's a present. Take it.\""]
};
STORY.smallGift.lines["leona"] = {
  card:  ["\"I have a spare copy.\" She hands it over. \"You'll remember who gave it to you, won't you?\"",
         "\"A spare. It was doing nothing in my box.\" She hands it over without any emphasis at all."],
  coins: ["\"These are yours now. It isn't complicated.\" She agrees with herself, and the subject is closed."],
  thing: ["\"I thought you might like this.\" A small, factual question follows: \"Do you?\""]
};
STORY.smallGift.lines["nathan"] = {
  card:  ["\"I've got three of these and two of them are useless to me, no offense to the card. Take one.\"",
          "\"Here, spare! Don't say thanks, it's weird when people say thanks. Okay, say it once.\""],
  coins: ["\"Here. You look broke. No offense. I'm also broke, but less.\"",
          "\"Coins! For food! Get food! I can hear your stomach from here, no offense!\""],
  thing: ["\"Got you something. Don't make it weird. I SAID don't make it weird!\""]
};
STORY.smallGift.lines["baylee"] = {
  card:  ["\"Got two.\" He holds the card out and waits, patient as weather, until you take it.",
          "\"Spare.\" A long pause. \"Good card. Read it slow.\""],
  coins: ["\"For you.\" He tips a few coins into your hand. \"Sorry.\" Nobody is quite sure what for."],
  thing: ["\"Saw it. Thought of you.\" He looks at his boots. \"That's all.\"",
          "\"Here.\" He waits several seconds. \"Thought you'd like it.\""]
};
STORY.smallGift.lines["ed"] = {
  card:  ["\"Got a spare, partner! Every adventure needs supplies, and this one's yours!\"",
          "\"Here! Is it dangerous? Probably not. Shame. Still a real good card.\""],
  coins: ["\"Coins for the next expedition! Or snacks. Snacks are part of an expedition.\""],
  thing: ["\"Got you something!\" He beams. \"Is it dangerous?\" He sounds hopeful. \"No? Well, it's yours anyway!\"",
          "\"Found a shop with stuff in it. Got you some stuff! That's the whole adventure, partner.\""]
};
STORY.smallGift.lines["tomi"] = {
  card:  ["\"Freebie. Gratis. Don't spread it around, I've got a reputation.\" He winks. \"Just this once.\"",
          "\"Friend price on this one is zero.\" He grins. \"Exceptional circumstances. Don't get used to it.\""],
  coins: ["\"Here, a little float. Not a loan — a gift. I'm as surprised as you are.\"",
          "\"Here. Gift. No interest, no terms, no small print.\" He winces. \"Don't tell anyone.\""],
  thing: ["\"On the house. Once. Tell nobody, or the whole Commons'll want the same deal.\""]
};
STORY.smallGift.lines["viktor"] = {
  card:  ["\"Mm.\" He holds out a card. \"Spare.\"",
          "\"Two of these in my deck. One is enough for anybody.\" He looks off toward the hills. \"Take it.\""],
  coins: ["\"Coins. Found them on a trail.\" A pause. \"Nobody was attached to them. I looked.\""],
  thing: ["\"Took a wrong turn and ended up at a shop. This is the result.\" He hands it over. \"For you.\""]
};
STORY.smallGift.lines["sammy"] = {
  card:  ["\"The darkness gives... a gift.\" He hands over a card at normal speed. \"Sorry. It's a spare. I've got two.\"",
         "\"The shadows have... a spare.\" A beat, normal speed: \"I mean I've got two. Do you want one?\""],
  coins: ["\"Coins, from the shadows.\" A wince. \"From my pocket. They're from my pocket.\""],
  thing: ["\"I got you something.\" In his ordinary voice: \"Thanks for saying hi, by the way. People don't, much.\""]
};
STORY.smallGift.lines["tobias"] = {
  card:  ["\"Spare. Ain't worth more than a few coins on the binder. Worth more to you.\" He hands it over without fuss."],
  coins: ["\"Here. Coins go where they're needed. Ain't charity. Just economics.\"",
          "\"Coins. I've priced what you're carrying, and you're skint. Take these.\""],
  thing: ["\"This is for you.\" He weighs it in his hand first. \"Cheap. Dead good, though.\""]
};
STORY.smallGift.lines["dmitri"] = {
  card:  ["\"I have two. My deck needs one.\" He hands over the other. \"That is all the arithmetic required.\"",
          "\"Take it. It is better in a deck than in my blanket.\""],
  coins: ["\"Tea money. Strong tea. You will understand around midnight.\"",
          "\"Here. Coins. Do not thank me. It is too early for gratitude.\""],
  thing: ["\"For you. I would explain, but it is before noon.\""]
};
STORY.smallGift.lines["freddie"] = {
  card:  ["\"SPARE! I've got LOADS of these! Well. Two! Take one!\"",
          "\"Here! It's a *great* card! It's a bit damp, but it's *great*!\""],
  coins: ["\"COINS! Found them in my towel! Probably mine! Now they're *yours*!\""],
  thing: ["\"I got you something! Don't ask why! I'm in a giving mood! It's the SEA!\"",
          "\"HERE! For you! Present! I have to go, the tide's turning! BYE!\""]
};

// ════════════════ Rare Hall (Erstsemester) ════════════════

STORY.smallGift.lines["eberhart"] = {
  card:  ["\"A second copy. I do not need it.\" He holds it out and waits. \"Take.\"",
          "\"For your games. Use it well.\" A short bow of the head, and he is done."],
  coins: ["\"Coins. You need them more than I do.\" He does not explain how he knows."],
  thing: ["\"This is for you. It is small. That is all.\"",
          "\"For you.\" He waits, then nods once. \"Good.\""]
};
STORY.smallGift.lines["mikoto"] = {
  card:  ["\"I have two! Isn't that—\" A helpless giggle. \"Sorry! Sorry. Do you want one? You can have one. Please?\"",
         "\"Spare card! For you, Wildcard-buddy! Is that a good nickname? It's not, is it. Sorry! Take it!\""],
  coins: ["\"These are for you, Sparkle— no, sorry, that's not it. I'll find a better name! Take them!\""],
  thing: ["\"I got you a thing!\" He laughs, then looks stricken. \"That was a happy laugh. It's a present. It's fine!\""]
};
STORY.smallGift.lines["teobalt"] = {
  card:  ["\"Three things. One: I have a spare. Two: you do not. Three: now you do.\"",
          "\"This copy is surplus to my list. I have already crossed it off. It would be untidy to keep it.\""],
  coins: ["\"Coins. Accounted for, logged, and reassigned to you. Very orderly.\"",
          "\"Two things. One: coins. Two: no receipt required. I checked the procedure.\""],
  thing: ["\"This is for you. It was on a list. The list is shorter now.\""]
};
STORY.smallGift.lines["junho"] = {
  card:  ["\"I have one copy more than my list. A system works better without surplus. Proposed adjustment: you take it.\"",
         "\"This copy is redundant in my deck. In yours it may be useful. I have adjusted the inventory.\""],
  coins: ["\"These were in the wrong pocket.\" He hands them over. \"Now they are in the right one.\""],
  thing: ["\"This is for you. I considered three options. This was the best one.\""]
};
STORY.smallGift.lines["cas"] = {
  card:  ["\"And Abernathy reaches into the binder — a spare copy — he offers it — accepted! Scenes!\" A cough. \"It's yours.\"",
          "\"I, um. I have two. It s-seems silly to keep both.\" The broadcast voice returns. \"A generous moment, folks.\""],
  coins: ["\"A few coins change hands — and the crowd is on its feet!\" Quieter: \"Really. Keep them.\""],
  thing: ["\"I got you a little something.\" A pause. \"That's it. No commentary. I'm working on it.\""]
};
STORY.smallGift.lines["rafa"] = {
  card:  ["\"You eaten? Good. Now take this — spare copy, just sitting there going stale.\""],
  coins: ["\"For food. Real food. Not that vending-machine business.\"",
          "\"You eaten? No? Then here.\" He presses the coins into your hand. \"Go eat. Then come tell me what.\""],
  thing: ["\"Little something for you. Made with love, or bought with love. Same thing, mostly.\""]
};
STORY.smallGift.lines["marit"] = {
  card:  ["\"Behold! A spare, bestowed!\" Quieter, ordinary: \"I've got three. Honestly, take it.\"",
         "\"A spare! A spare! My kingdom for a— no, wait, I'm giving it away.\" A wry aside: \"Take it, really.\""],
  coins: ["\"A purse for the weary traveler!\" Coins drop into your hand. \"Tiny purse. Very tiny traveler budget.\""],
  thing: ["\"A gift, presented with great ceremony!\" Then, plainly: \"It's small. I just thought you'd like it.\""]
};
STORY.smallGift.lines["eloise"] = {
  card:  ["\"I have this one twice, and the second one keeps looking at me... a pale green sort of waiting. It wants you.\""],
  coins: ["\"Here, these were rolling around in my brush jar. They're mostly clean. Mostly a sort of cadmium.\"",
          "\"Coins... they catch the light like little suns, don't they.\" She tips them into your hand. \"Yours.\""],
  thing: ["\"I saw this and it was your color. I don't know what your color is yet.\" She tilts her head. \"This, I think.\""]
};
STORY.smallGift.lines["noor"] = {
  card:  ["\"I have one more copy than I need.\" She hands it over. \"Now you have exactly one.\"",
         "\"I have a spare copy. Giving it to you breaks no rule I know of.\" A dry look. \"I know most of them.\""],
  coins: ["\"These are yours. There is no condition attached; I checked my own wording.\""],
  thing: ["\"I bought this for you. I have decided the matter is settled.\""]
};
STORY.smallGift.lines["sunny"] = {
  card:  ["\"Got a spare! You want it? Course you want it. No dramas.\"",
         "\"Here, catch!\" She tosses it straight into your hands. \"Spare. I've got heaps. Keep it.\""],
  coins: ["\"Coins! Grab a drink after training. Or skip training. Grab a drink anyway.\""],
  thing: ["\"Here — present! Because you're cool, that's why. There. Said it.\""]
};
STORY.smallGift.lines["pippa"] = {
  card:  ["\"Spare! Hang on — don't move.\" Click. \"There. Now I've got a picture of you getting it.\"",
         "\"I've got three, and you'd look good holding one.\" She frames you with her fingers. \"Perfect. Keep it.\""],
  coins: ["\"Here, a few coins. Don't make that face, I'll have to photograph it.\""],
  thing: ["\"I got you something! It's not much. Okay, it's tiny. Tiny, but very well lit.\""]
};
STORY.smallGift.lines["victoria"] = {
  card:  ["\"I have a second copy. A lady does not keep what she does not use.\" She hands it over.",
         "\"This copy is surplus to my deck. I would like you to have it.\" She waits. \"That is all I have to say.\""],
  coins: ["\"These are for you. I have decided it, and so it is settled.\""],
  thing: ["\"I chose this for you an hour ago. I have been waiting for you to arrive.\""]
};

// ════════════════ Spectral Tower (Erstsemester) ════════════════

STORY.smallGift.lines["georgie"] = {
  card:  ["\"Um. I have two of this one. Would you... want one? It's okay if not. Sorry.\"",
          "\"This is a spare. It's good in the right deck.\" A very small pause. \"Yours could be the right deck.\""],
  coins: ["\"I have extra. I don't really buy things.\" She holds them out carefully. \"Is that weird? Sorry.\""],
  thing: ["\"I got this. I thought... maybe you'd like it. You don't have to. It's just small.\"",
          "\"This is for you.\" She holds it out with both hands. \"Thank you for... um. Talking to me normally.\""]
};
STORY.smallGift.lines["branden"] = {
  card:  ["\"Spare! I've got like FOUR. Technically you HAVE to take it. That's a rule. It's *my* rule.\"",
          "\"Here. It's a good one. Don't say I was nice, okay? Say I was *strategic*.\""],
  coins: ["\"Coins! For you! Don't spend them on something boring and ancient.\"",
          "\"Here. Coins. Don't tell anyone I'm generous.\" He is already running. \"I was NEVER here!\""],
  thing: ["\"I got this and I don't need it. It's not a prank. *Probably* not a prank. Okay, it's not a prank.\"",
          "\"Present! It's yours! No take-backs! That's a rule!\""]
};
STORY.smallGift.lines["jessica"] = {
  card:  ["\"I have a second copy, and it deserves someone who'll use it.\" A warm look. \"How lovely that you're here.\""],
  coins: ["\"A little something. Please don't refuse; it would be terribly awkward for us both.\"",
          "\"Here. Do let me.\" She lets the silence sit until you take them. \"How lovely.\""],
  thing: ["\"I chose this for you.\" A slight smile. \"A thought-out gesture is the only kind worth making.\""]
};
STORY.smallGift.lines["anni"] = {
  card:  ["\"I have a duplicate. My own rule says duplicates go to someone who will use them. Take it, please.\"",
          "\"This is surplus to my list. I have checked twice. It is yours now; I have made a note.\" She makes a note.",
         "\"This copy is surplus.\" She hands it over. \"Duplicates go to people who play fair. That is my rule.\""],
  coins: ["\"You are short, I think. This is not a loan, so there is no form. Please do not make me write one.\""],
  thing: ["\"I bought two by mistake. A mistake corrected is no longer a mistake. Here.\""]
};
STORY.smallGift.lines["ashton"] = {
  card:  ["\"A spare, old thing. I collect copies the way other people collect regrets.\" A flourish. \"Keep it.\"",
          "\"I have three of these and a reputation for generosity to keep up. Take it before I remember to be ruthless.\""],
  coins: ["\"Coffee money. Good coffee, mind. Don't argue, it's unbecoming.\" He presses the coins on you and strolls off."],
  thing: ["\"I was saving this for someone devastatingly attractive.\" A beat. \"They weren't in. Here.\"",
          "\"A little present, old thing. No rose today. I'm pacing myself.\""]
};
STORY.smallGift.lines["gideon"] = {
  card:  ["\"A spare from my collection. Do keep it.\" A silken smile. \"I shall be curious to see where it ends up.\"",
         "\"Do take this spare. I have more than enough.\" He lowers his voice. \"I find generosity so... informative.\""],
  coins: ["\"A trifle. I hear the Commons runs on very little.\" Softly: \"How resourceful.\""],
  thing: ["\"A small token. Consider it an investment in our acquaintance.\""]
};
STORY.smallGift.lines["magnus"] = {
  card:  ["\"Spare. Don't read anything into it. I'm still ahead of you on the ladder.\""],
  coins: ["\"Here. Consider it a handicap. Statistically, you need it.\"",
          "\"Coins. Don't look at me like that. It's an investment in a better rematch.\""],
  thing: ["\"Take it. I'd rather beat you at full strength.\" He checks his tablet. \"That's all.\""]
};

// ════════════════ Höhere Jahrgänge, Studierendenrat, Battle Team ════════════════

STORY.smallGift.lines["willas"] = {
  card:  ["\"Here. Spare. You absolute teaspoon.\" Ninety seconds later: \"That was meant nice.\""],
  coins: ["\"Tea money. Strong, loads of sugar. Don't argue.\""],
  thing: ["\"Got you this. Don't make it weird. You're making it weird.\""]
};
STORY.smallGift.lines["bex"] = {
  card:  ["\"BREAKING: local streamer gives away a spare. Exclusive. You're the exclusive.\" She slaps it into your palm.",
          "\"I've got three of these and a stream to run. Take one. You owe me a tip — a proper one, sourced.\""],
  coins: ["\"Sponsorship deal. The sponsor's me, the contract's you saying thanks on air sometime.\""],
  thing: ["\"Freebie from the booth. Don't tell anyone, I'll get a queue.\""]
};
STORY.smallGift.lines["zeynep"] = {
  card:  ["\"I have a spare. I rule that it is now yours.\" A pause. \"No appeal.\""],
  coins: ["\"Here. For coffee. Proper coffee, not the machine.\""],
  thing: ["\"This is for you. Sign here— no. A joke. Just take it.\""]
};
STORY.smallGift.lines["brant"] = {
  card:  ["\"Here. Spare.\" He grins a beat too early. \"Don't get used to it, gray collar.\""],
  coins: ["\"Take it. Now you owe me.\" He laughs, loudly, alone. \"Relax, it's a joke.\""],
  thing: ["\"Got this lying around. Now it's yours. See how generous I am? Tell people.\""]
};
STORY.smallGift.lines["felix"] = {
  card:  ["\"Spare copy. I drew on the back — no, I didn't, relax.\" A slow grin. \"It's yours.\""],
  coins: ["\"Here. For paint, or whatever your paint is.\""],
  thing: ["\"Something small. Tell me what color you'd call it.\" He waves it off. \"No — just take it.\""]
};
STORY.smallGift.lines["kenji"] = {
  card:  ["\"Spare. I don't run four.\" Half of him is already in a game somewhere else. \"GG.\""],
  coins: ["\"Here. Food money. People keep telling me to eat. Now I'm telling you.\""],
  thing: ["\"Got this. Don't need it. You'll use it.\" A pause while he works something out. \"Probably.\""]
};
STORY.smallGift.lines["ophelia"] = {
  card:  ["\"Spare. I don't need it.\" She waits. \"Take it, then.\""],
  coins: ["\"Coins. You're short. Don't say you're not.\""],
  thing: ["\"This is for you. No reason. I don't need a reason.\""]
};
STORY.smallGift.lines["priya"] = {
  card:  ["\"I have one more copy than I need. It's better with you.\" She breathes. \"Fair.\""],
  coins: ["\"Here. Put it toward something useful. Training. Food. Food is training.\""],
  thing: ["\"This is for you. Don't make a speech. Just use it.\""]
};
STORY.smallGift.lines["dom"] = {
  card:  ["\"Objectively, a spare copy is wasted in my binder. In yours it has positive expected value. Take it.\"",
          "\"I have one more than my list requires. That is not sentiment; it is inventory.\""],
  coins: ["\"Funding for preparation. I expect to see it reflected in your results.\""],
  thing: ["\"A small item. I have no data on whether you will like it. Report back.\""]
};
STORY.smallGift.lines["saoirse"] = {
  card:  ["\"Spare one, pet. Fell out of my wetsuit. Don't ask.\""],
  coins: ["\"Few coins. The sea gives, the sea takes.\" A lazy grin. \"Today I'm the sea.\""],
  thing: ["\"Got two of these. Keep one, pet, or I'll lose both.\""]
};
STORY.smallGift.lines["lucas"] = {
  card:  ["\"I have a spare copy, if you'd like it. No rush.\" He holds it out, and keeps holding it."],
  coins: ["\"Here. It's not much. I'd like you to have it.\" He looks faintly surprised at himself."],
  thing: ["\"I picked this up for you. If that's all right.\""]
};
STORY.smallGift.lines["wren"] = {
  card:  ["\"Hm. Hmm.\" She pushes a card toward you without looking up. \"Spare. It wants a deck.\""],
  coins: ["\"Coins? Coins.\" She tips them into your hand, mid-thought. \"Buy... food. For someone. Or you.\""],
  thing: ["\"This is for you. It's a bit odd. Odd things are the good ones.\""]
};
STORY.smallGift.lines["tariq"] = {
  card:  ["\"Shelf mark: my binder, page six. Spare.\" He slides it out. \"Now it's shelved in yours.\""],
  coins: ["\"Guess what I've got in my pocket for you.\" He waits. \"Exactly. Coins. You worked it out.\""],
  thing: ["\"I've got a thing for you. Guess. No. No. Just take it.\""]
};
STORY.smallGift.lines["shirin"] = {
  card:  ["\"Spare! Do you need it? Will you use it? Yes, you will — here, jaan.\""],
  coins: ["\"Take these. For coffee, for exams — no, for coffee during exams.\""],
  thing: ["\"Little present. You've earned it. Have you? Doesn't matter. Take it.\""]
};
STORY.smallGift.lines["gani"] = {
  card:  ["\"Got a double. Five, four, three—\" He presses it into your hand. \"Take it before the cue.\""],
  coins: ["\"Crew tip. Everyone on the crew gets a tip. You're crew now, sorry.\""],
  thing: ["\"Little something. Don't thank me out loud.\" He's already halfway to a wall. \"Headset rules.\""]
};
STORY.smallGift.lines["cati"] = {
  card:  ["\"Got a double, and you look like you need cheering up. Do you? No? Take it anyway.\""],
  coins: ["\"Here, for stamps. You don't write home? Then for something better than stamps.\" She laughs before she's done."],
  thing: ["\"Little something. Not from the sack, before you ask — mine. Mine to give, so.\""]
};
STORY.smallGift.lines["keoni"] = {
  card:  ["\"Found a spare in my deck box. Good box, that. Old cedar.\" He hands the card over. \"Here.\""],
  coins: ["\"Bit of change. Spend it on food, eh? Something hot.\""],
  thing: ["\"This was sitting in a drawer, all lonely. It'll do better with you.\""]
};
STORY.smallGift.lines["baraka"] = {
  card:  ["\"I have two of this. My mother says a man with two of something has one to give away.\" A slow smile. \"She'd charge you.\""],
  coins: ["\"For something warm to eat later. No — take it. I'm the first-aider; this is medical.\""],
  thing: ["\"Here. People who are looked after get hurt less, I have noticed.\" He settles back. \"For you.\""]
};
STORY.smallGift.lines["tavita"] = {
  card:  ["\"Here. I have a spare.\" A slow smile. \"First one's free. That's the rule.\""],
  coins: ["\"For a meal. Have you eaten? Then for the next one.\""],
  thing: ["\"This is for you. I'm not writing a slip for it.\""]
};
STORY.smallGift.lines["thandi"] = {
  card:  ["\"Spare from my deck. Back by when?\" A late, deadpan pause. \"That was a joke. You can keep it.\""],
  coins: ["\"Here. Don't spend it all at once. Or do. I'm not your warden.\""],
  thing: ["\"Something small for you. Signed out of my keeping, signed into yours.\""]
};
STORY.smallGift.lines["imara"] = {
  card:  ["\"I have a duplicate. I've noted it out of my inventory.\" She writes. \"There. It's properly yours.\""],
  coins: ["\"Here. Small, unrecorded, and entirely in order.\" She checks the figure aloud once and hands it over."],
  thing: ["\"A little something. Off the books, which I never say.\" She is still writing."]
};
STORY.smallGift.lines["octavia"] = {
  card:  ["\"A duplicate. Surplus is inefficient.\" She hands it over. \"Noted.\""],
  coins: ["\"A small allocation. Discretionary. It stays between us.\""],
  thing: ["\"This was left over. It has been reassigned to you.\""]
};
STORY.smallGift.lines["sebastian"] = {
  card:  ["\"I have a spare, and I can think of no rule against giving it to you.\" A warm smile. \"Rare, that.\""],
  coins: ["\"A small contribution, unofficially.\" The smile does not move. \"Officially, I've never been nicer.\""],
  thing: ["\"This is for you. No form required, for once.\""]
};
STORY.smallGift.lines["pilar"] = {
  card:  ["\"I've got a spare and a clipboard's worth of better things to do than list it. Here!\""],
  coins: ["\"Event float. Leftover. Don't tell the treasurer.\" A wink. \"Actually, do. She'd find out anyway.\""],
  thing: ["\"Goodie-bag leftover! Everyone deserves a goodie bag. That's my whole policy.\""]
};

// ════════════════ Lehrkräfte und Personal (zurückhaltend) ════════════════

STORY.smallGift.lines["ashdown"] = {
  card:  ["\"A spare from the lecture box. We use them to show how the old printings were laid out. Look at it before you play it.\"",
          "\"The seminar room has more of these than it needs.\" She hands one over briskly. \"Don't mention it in class.\""],
  coins: ["\"You dropped these. Didn't you? I'm almost sure you did.\" She does not wait for an answer."],
  thing: ["\"Here. I was given this and I'm not the right person for it. You might be.\""]
};
STORY.smallGift.lines["blum"] = {
  card:  ["\"Ah — I have one too many of these. Or one too few of something else; the arithmetic is unclear. Take it.\"",
          "\"A spare from the classroom box. The chance you find a use for it is high. I worked it out on the way. Roughly.\""],
  coins: ["\"You dropped these, I think. Or I did. Either way they've ended up in the right pocket.\""],
  thing: ["\"I bought this for — hm. For someone. I've forgotten who, which suggests it was you. Here.\""]
};
STORY.smallGift.lines["hana"] = {
  card:  ["\"Hold.\" She sets a card in front of you. \"A spare from the judging box. Learn its exact wording before you play it.\"",
          "\"I have a surplus copy from class. It is correctly yours if you take it.\" Then, softer: \"Please do.\""],
  coins: ["\"You dropped these.\" She does not look at you. \"That is a ruling. Do not appeal it.\""],
  thing: ["\"This was left after class and nobody claimed it.\" A pause. \"It is yours now. That is the procedure.\""]
};
STORY.smallGift.lines["helical"] = {
  card:  ["\"Forgive me — I have a spare copy here, from the lab drawer. It ought to be played, not filed.\""],
  coins: ["\"A few coins. Please. I find I have more of them than I have time to spend.\""],
  thing: ["\"This was on my bench. It is in better hands with you, I think.\" A tired, courteous nod. \"Thank you for taking it.\""]
};
STORY.smallGift.lines["santangel"] = {
  card:  ["\"A spare from my classroom stock. You will play it badly, then adequately.\""],
  coins: ["\"Coins. Spend them on something decisive.\" He is already walking away."],
  thing: ["\"Take this. I had no use for it.\" A brief look. \"You may.\""]
};
STORY.smallGift.lines["vivienne"] = {
  card:  ["\"Darling, a spare from my teaching box. Play it with timing — that's all a card really asks.\""],
  coins: ["\"A few coins. Spend them on something with a good finish.\""],
  thing: ["\"A little something.\" The pitch drops, briefly. \"I was given a great many things once. Giving is nicer.\""]
};
STORY.smallGift.lines["rox"] = {
  card:  ["\"Spare from the team box, rookie. Use it.\""],
  coins: ["\"Here. Protein, not candy. I'll know.\""],
  thing: ["\"Something small. You earned it by showing up.\" A bark of a laugh. \"That's half of it.\""]
};
STORY.smallGift.lines["camille"] = {
  card:  ["\"I have a duplicate in my bag. I keep meaning to give it away between bandages. Here, before I forget again.\""],
  coins: ["\"For something to eat. Food, I mean, not a fizzy drink.\" A tired smile. \"When did you last eat, honestly?\""],
  thing: ["\"Take this. Nurse's orders.\" She smiles. \"It isn't medicine, but it might work like it.\""]
};
STORY.smallGift.lines["chuck"] = {
  card:  ["\"Here. I designed this one on a boat in a storm. Or I dreamt I did. Either way I've a spare, and you should have it.\"",
          "\"Spare copy! When I was your age I'd have fought a man for one of these.\" He considers. \"Lost, too. Take it.\""],
  coins: ["\"Pocket money. Can't have students going hungry on my island. Bad for the brand.\""],
  thing: ["\"Picked this up somewhere between here and the end of a story. It's yours now. Don't ask which story.\""]
};
STORY.smallGift.lines["odalys"] = {
  card:  ["\"I play too, you know! Since before you were born. Here, a spare from my box.\" She pats your cheek. \"Now go eat.\""],
  coins: ["\"Here, mijo. For something sweet. Don't tell the others, or they all come asking.\""],
  thing: ["\"Take, take! You think I don't see who needs a little something? I see everything from my kitchen.\""]
};
STORY.smallGift.lines["silas"] = {
  card:  ["\"Spare.\" He sets it on the wall between you. \"Was mine. Now it isn't.\""],
  coins: ["\"Not my business.\" He puts a few coins in your hand anyway. \"Get something warm.\""],
  thing: ["\"For you.\" He looks at the sky, not at you. \"Wind's turning.\""]
};

// ════════════════ Port Mulligan ════════════════

STORY.smallGift.lines["dex"] = {
  card:  ["\"Got a stack of these in my own box. One less to count.\" He slides it across. \"No charge. Don't make it a habit.\""],
  coins: ["\"Here. Overpaid me sometime, I reckon.\" You didn't. He doesn't care. \"Keep it.\""],
  thing: ["\"I'm not a charity, but I'm not a warehouse either.\" He pushes it across the counter. \"Take it.\""]
};
STORY.smallGift.lines["mika"] = {
  card:  ["\"Mm. Spare from my binder. Boss doesn't know.\" A yawn. \"Boss does know. Boss doesn't care.\""],
  coins: ["\"Here, your change.\" You didn't buy anything. She yawns. \"Your change anyway.\""],
  thing: ["\"Found this under the counter. Price tag says nothing. That's my favorite price.\""]
};
STORY.smallGift.lines["josie"] = {
  card:  ["\"Spare from my deck, uphill kid. I still play, before you ask.\""],
  coins: ["\"Here. Don't spend it all in here.\" She's already busy with a glass. \"Or do. I'm not your mother.\""],
  thing: ["\"Little something. On the house, which is a phrase I almost never use.\""]
};
STORY.smallGift.lines["oru"] = {
  card:  ["\"This card is laid for you. I knew this morning.\" She does not explain. \"No charge. That is rare for me.\""],
  coins: ["\"A few coins come back to you. They were always going to.\" She glances at the clouds. \"Rain later.\""],
  thing: ["\"Take this. Do not ask what for. You will know, or you will not.\""]
};
STORY.smallGift.lines["selene"] = {
  card:  ["\"Mm. A spare. It looked lonely all on its own in my deck.\" Her low laugh. \"Better with you.\""],
  coins: ["\"Here. For the springs, some quiet evening. Treat yourself.\""],
  thing: ["\"Something small.\" She lets the pause do its work. \"No reason. I like giving things.\""]
};

})();
