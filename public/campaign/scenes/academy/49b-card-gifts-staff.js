// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// KARTEN VERSCHENKEN, Reaktionen der Figuren, die KEINE Erstsemester sind: höhere Jahrgänge, Studierendenrat, Battle Team,
// Lehrkräfte und Personal, Leute aus der Stadt, Gäste von North Crown. Mechanik und Erstsemester: 49-card-gifts.js.
// Wunsch des Autors: Reaktionen je Figur (nicht je Szene); die wichtigsten Karten und die Helden lösen eigene Reaktionen aus;
// je seltener die Kopie, desto stärker die Reaktion (und der Affection-Bonus, den die Mechanik vergibt).
// Datenform je Figur (Zeilen sind Rede der Figur samt Anführungszeichen; kurze Erzählung dazwischen ist erlaubt):
//   tiers:  low (uncommon) · mid (rare/prismatic) · high (super/storm/spectral) · top (stained/umbra); je 1–3 Varianten.
//           Die Stufenzeilen nennen weder Karte noch genaue Seltenheit (eine Stufe umfasst mehrere).
//   key:    Schlüsselkarten des eigenen Decks (decks.DECKS.<id>.gist/plan), Name exakt wie in src/cards.json; seltenheitsneutral.
//   hero:   die eigenen Helden (Start-Fähigkeiten der Helden stehen, wo sie wichtig sind, unter key).
//   rarity: "<rarity>|<Karte>" für einzelne besondere Kombinationen.
// Nur Karten aus Main Deck, Potion Deck oder Hero-Lineup samt Start-Fähigkeiten der jeweiligen Figur (Prüfung: Namen gegen
// pa-data.json). Lehrkräfte nehmen freundlich, aber zurückhaltend an; niemand lehnt ab (die Karte ist dann ja schon übergeben).
// Kein Geheimnis wird hier verraten; Lilia Mann tritt nicht auf (kein Eintrag).
(function(){
STORY.cardGift = STORY.cardGift || { lines: {} };
STORY.cardGift.lines = STORY.cardGift.lines || {};
const G = (id, o) => { STORY.cardGift.lines[id] = o; };

// ════════════════ Battle Team ════════════════

G("willas", {
  tiers: {
    low: [ "\"For me? You daft— no, that came out wrong. Ta. It goes in the box. Properly.\"",
      "\"You're giving cards away in your first term? You absolute teaspoon.\" Ninety seconds later: \"...Thanks. I mean it. Don't make a thing of it.\"" ],
    mid: [ "\"That's got a shine on it. You sure? Don't answer that, you'll talk yourself out of it. Cheers, Rowan.\"",
      "\"Hang on, that's a nice copy. Who taught you to give stuff away, a charity shop?\" He winces. \"Sorry. Thank you. Properly.\"" ],
    high: [ "\"No. Put that — that's worth more than my jacket. Are you mad?\" He holds it like it might go off. \"Right. Right. I'll earn it. Watch me.\"" ],
    top: [ "\"I can't take that.\" He takes it. His ears have gone red. \"I've never had one like this. Not ever. If anyone asks, I'm looking after it for you. Nobody's saying you got robbed.\"" ]
  },
  key: {
    "Phoenix Tackle": "\"Phoenix Tackle! Big hit, and it hits you back. That's the honest way to play, that. Most people don't get it.\"",
    "Victory Phoenix Cannon": "\"The Cannon! Fire it off, chain a Spell straight after, and it kicks me back for it. That's the whole plan. Good choice, that.\"",
    "Destruction Magic": "\"Destruction Magic. The whole deck stands on it. You can't have too many — well, you can, but I've never found out.\"",
    "Golden Ankh": "\"An Ankh.\" He turns it over, quieter. \"Brings one of mine back for a turn. One more swing before they drop again. That's all I ever need. Ta.\"",
    "Alchemy": "\"Alchemy. Not glamorous. Keeps the Potions coming.\" A shrug that isn't really one. \"Cheers. I'll use it, promise.\""
  },
  hero: {
    "Ida, the Adept of Destruction": "\"Ida.\" A grudging grin. \"One target, and nothing in the world stops it landing. Yeah. I know why you picked that one for me. Cheeky.\"",
    "Bomb Berserker Bartas": "\"Bartas! Low health, big boom. My kind of lad.\"",
    "Treasure Huntress Semi": "\"Semi.\" He's careful with her, the way he isn't with anything else. \"She pays for all of it while the rest of us are busy exploding. Thanks, Rowan.\""
  }
});

G("dom", {
  tiers: {
    low: [ "\"Functionally identical to the copy I own. The gesture is the variable.\" He makes a note. \"Thank you.\"",
      "\"Thank you. I will record it. Not the card. The fact that you thought of it.\"" ],
    mid: [ "\"That is a good copy. Objectively, you have overpaid for my goodwill. I intend to repay the difference.\"",
      "\"You chose a card I actually run. Most people bring flowers. Flowers do not draw.\" He very nearly smiles. \"Thank you.\"" ],
    high: [ "\"This is—\" He stops and adjusts his glasses. \"I have no figure for this. Thank you, Rowan.\"" ],
    top: [ "\"I cannot assign this a value I am comfortable with.\" He holds it by the edges. \"Note the date. Somebody gave me something I did not earn, and I did not refuse it.\"" ]
  },
  key: {
    "Board of Kings": "\"The Board. Without it the pieces are one point of health and a hope. With it, they are a position.\" A single nod. \"Correct choice.\"",
    "Queen of Kings [W]": "\"The white Queen. Free with the Board out, and she counts as every piece. You have read my games.\"",
    "Queen of Kings [B]": "\"The black Queen. Knight, Bishop and Rook at once. I run one copy, because two felt greedy. Perhaps two is merely correct.\"",
    "Pawn of Kings [W]": "\"A pawn.\" He considers it with complete seriousness. \"Eight in the deck, and every one does the same job. People underrate the pawn. You did not.\"",
    "Castling": "\"Castling. Once per game.\" A very small smile. \"Appropriate, for a gift.\""
  },
  hero: {
    "Kasperov, the King of Kings [B]": "\"Kasperov. Castled by turn four, always. You know my openings, then.\"",
    "Junshi, the Tactical Genius": "\"Junshi. He acts out of turn whenever a Creature dies. I approve of a Hero who is never idle.\"",
    "Tharx, the Never-Losing General": "\"Tharx, the Never-Losing General.\" Dryly: \"An optimistic name. Accurate, in my sample.\""
  },
  rarity: {
    "umbra|Board of Kings": "\"An umbra Board.\" He stops talking altogether and adjusts his glasses twice. \"...Note the date. I am going to need a moment, and I dislike needing one.\""
  }
});

G("kenji", {
  tiers: {
    low: [ "\"Oh — thanks. Same stats either way. I'll log it.\" He already has.",
      "\"Nice. Wait, why? ...Doesn't matter. Thanks. Queue pops in three.\"" ],
    mid: [ "\"That's clean. Foil's irrelevant, play-wise, but—\" He keeps looking at it anyway. \"Okay. That's really nice. Thanks.\"",
      "\"You didn't have to. It's going in v10. Okay, v9b. Thanks.\"" ],
    high: [ "\"Wait.\" He actually looks up from his phone. \"That's a lot of card. You sure? Okay. I owe you ten scrims. Minimum.\"" ],
    top: [ "\"I've opened about four thousand packs and never seen one of these in person.\" It goes into his breast pocket, not the deck. \"I'm not playing it. I'm just... having it. GG, Rowan.\"" ]
  },
  key: {
    "Mysterious Core": "\"Core! Three Artifacts straight to the bin on turn one, and everything else counts them. You get it, right? You get the deck.\"",
    "Future Tech Laser Cannon": "\"Laser Cannon. Costs a fortune until it costs nothing. A fourth copy changes the curve. I ran the numbers. Thank you.\"",
    "Blueprints": "\"Blueprints. Fetch the copy that's already in the discard. Small card. Wins games nobody writes up.\"",
    "Future Tech Escape Device": "\"Escape Device. Five in the bin and nothing cheap gets through. I've never had five. Now I might.\""
  },
  hero: {
    "Future Tech Gunslinger Riffel": "\"Riffel! A free equip off the deck every turn. He's the engine. You gave me the engine.\"",
    "Toras, Master of all Weapons": "\"Toras. Hang six guns on him and press the button. Everyone thinks that's the whole deck. It's turn five of it.\"",
    "Fern, the Ship Slave": "\"Fern. Halves the equipment. Nobody remembers Fern.\" Quietly: \"I remember Fern.\""
  }
});

G("saoirse", {
  tiers: {
    low: [ "\"Ah, you're sweet. Plain enough, so? The best things wash up plain.\" She tucks it into her shirt pocket.",
      "\"For me? Grand. It'll live in the boathouse with the rest of the found things.\"" ],
    mid: [ "\"Would you look at the shine on that. Like the sea at six in the morning. Thanks, pet.\"",
      "\"That's lovely, Rowan. I'll take it with no strings, and if there are strings I'll cut them.\"" ],
    high: [ "\"Well now.\" For a moment the lazy voice goes flat and exact, like a player's at a table. \"That's a serious card to give away. Thank you. I mean it, which I don't always.\"" ],
    top: [ "\"I don't know what to say to that, and I always know what to say.\" She holds it up to the light like sea glass. \"Come out on the water some morning. I'll show you where I'd keep it.\"" ]
  },
  key: {
    "Dark Deepsea God": "\"The God.\" A slow grin. \"It's only a monster from the bottom of the sea. Have they an answer? No? Ah, that's a pity for them.\"",
    "Deepsea Werewolf": "\"A Werewolf! Bites on the way in, goes home, comes back, bites again. Like the tide with teeth.\"",
    "Sandy Blob": "\"Sandy Blob. Stings every time something arrives. Ugly little thing. I love him.\"",
    "The Sacred Jewel": "\"The Jewel. We both draw a card when it lands, so. Fair's fair, out on the water.\""
  },
  hero: {
    "Teppes, the Deepsea Vampire": "\"Teppes. Draws a card every time something comes home. A nice habit, for a vampire.\"",
    "Siphem, the Deepsea Demon": "\"Siphem. Saves up every wave and throws them all at once. That's patience, pet.\"",
    "Barker, the Monster Tamer": "\"Barker. Starts the game with a friend already on the board. Wish I did, some days.\""
  }
});

G("priya", {
  tiers: {
    low: [ "\"Thank you.\" She checks it, breathes, nods. \"That's a working card. I'll work it.\"",
      "\"You didn't have to.\" A breath. \"I know you know that. Thank you.\"" ],
    mid: [ "\"That's generous. I don't like being handed things I didn't win.\" A breath. \"But a gift isn't a seat. Thank you.\"",
      "\"That's a good copy. I'll keep it sleeved and use it properly. Fair.\"" ],
    high: [ "\"This is too much.\" She holds it out; you don't take it back. She breathes, the way an archer does before a shot. \"All right. Then I owe you a rematch and an arrow.\"" ],
    top: [ "\"I can't earn this back.\" She says it plainly, the way she says everything. \"So I'll stop trying to, and just say thank you. That's harder than it sounds.\"" ]
  },
  key: {
    "Rainbow's Arrow": "\"Rainbow's Arrow. Damage and two cards. It keeps the hand full and the aim honest. Thank you.\"",
    "Golden Arrow": "\"Golden Arrow. It pays for itself on the hit. A disciplined card.\"",
    "Arrow Slit": "\"Arrow Slit. The same shot, twice. I like a card that rewards getting it right the first time.\"",
    "Angelfeather Arrow": "\"Angelfeather. Plain extra damage. No flourish. My favorite kind.\""
  },
  hero: {
    "Bow Sniper Darge": "\"Darge. Breath, anchor, release.\" She very nearly smiles. \"You picked the right one.\"",
    "Kazena, the Storming Rebel": "\"Kazena. Back to seven every turn. Never run dry, never rush.\"",
    "Treasure Huntress Semi": "\"Semi pays for the arrows. Every archer needs somebody who budgets.\""
  }
});

G("rox", {
  tiers: {
    low: [ "\"Hey, look at that. Thanks, rookie. Now give me three laps for the trouble.\" Her bark of a laugh. \"Kidding. Two.\"",
      "\"A card for the coach? That's sweet of you. Goes on the wall, next to the team photos.\"" ],
    mid: [ "\"That's a nice one, Vance. You sure? Don't answer — you're sure. Good. Sure is a muscle.\"",
      "\"Look at that shine. You handed that over without blinking. That's a competitor's nerve. Thank you.\"" ],
    high: [ "\"Whoa. That's real money in cardboard, rookie.\" Quieter: \"You keep yourself fed before you go buying the coach presents, hear? ...Thank you.\"" ],
    top: [ "\"Hey.\" She says it very quietly, which is how you know it matters. \"That's a big thing to give somebody. I'll look after it. Same as I look after my players.\"" ]
  },
  key: {
    "Muscle Training": "\"Muscle Training! A free Attack that fetches a Fighting and sticks it on. That's leg day in a card. Again!\"",
    "Toughness": "\"Toughness. You can't train talent, rookie. You can train this.\"",
    "Heavy Hit": "\"Heavy Hit. Stuns 'em. Nothing fancy, and nothing fancy needed.\"",
    "Training": "\"Training. Extra attachments every turn. Build first, swing second. Write that on your hand.\""
  },
  hero: {
    "Arnold, the Maximum Lotl": "\"Arnold! Every Ability makes him bigger. My kind of axolotl.\"",
    "Alex, Trainer of Heroes": "\"Alex, Trainer of Heroes. Hands his spares to his teammates. Best coach on the board, after me.\"",
    "Ghuanjun, the Undead Martial Artist": "\"Ghuanjun. Three different Attacks in one turn. That's a combination, rookie. Jab, jab, cross.\""
  }
});

// ════════════════ Studierendenrat ════════════════

G("octavia", {
  tiers: {
    low: [ "\"Thank you. Noted.\" She files it in the inside pocket of her folio. \"And, for once, actioned.\"",
      "\"A card, given without a request attached.\" She examines you rather than the card. \"That is rarer than the card.\"" ],
    mid: [ "\"That is a generous copy. I am trying to work out what you want from my office, and failing. Thank you.\"",
      "\"You've chosen something I play. That suggests attention. I value attention.\"" ],
    high: [ "\"This is not a small thing, Rowan.\" First name, and for once not as a tactic. \"I will not insult you by asking what it is for. Thank you.\"" ],
    top: [ "\"I don't have a line for this.\" She is silent long enough that it becomes noticeable. \"Thank you. That is the whole sentence. I've checked.\"" ]
  },
  key: {
    "The Seventh Circle of Hell": "\"The Seventh Circle. You hurt yourself on your own turn, then it leaves on mine and I collect. People call it cruel. I call it accurate.\"",
    "The Fifth Circle of Hell": "\"The Fifth. It doubles the next hit. A very good card about timing. Thank you.\"",
    "The Sixth Circle of Hell": "\"The Sixth. It borrows your Hero for a turn.\" Very dry: \"People do not usually volunteer to supply it.\"",
    "Cataclysm": "\"Cataclysm. Everything goes, mine included, and every Circle pays out on the way. The whole deck is costed around the turn this lands.\""
  },
  hero: {
    "Dante, the Wanderer of Hell": "\"Dante.\" A small, involuntary pause. \"He walks you down, one circle at a time. I built the whole machine for him. Thank you.\"",
    "Feral, the Fortress Breaker": "\"Feral. A hit for every Area played. She does the arithmetic loudly.\"",
    "Madame Guillotine, the Great Equalizer": "\"Madame Guillotine. Every action you take on your own turn costs you something. I like a Hero who believes in consequences.\""
  }
});

G("sebastian", {
  tiers: {
    low: [ "\"How very kind.\" He accepts it the way he accepts a form filled in correctly. \"Thank you. I'll keep it.\"",
      "\"A gift. Thoughtful.\" A warm smile. \"I'll remember the gesture, if not the card. Thank you.\"" ],
    mid: [ "\"A generous copy. People usually bring a request with a gift, you know. I keep waiting for yours.\" He seems almost disappointed. \"Thank you.\"",
      "\"That's a handsome card, and well chosen. There's a man with room to rise.\"" ],
    high: [ "\"Let's keep this calm.\" He says it mostly to himself. \"This is a remarkably generous thing. Thank you. I mean that, which I'd rather you didn't repeat.\"" ],
    top: [ "\"I'm not sure what the correct form is for this.\" For a moment the smoothness isn't there at all. \"Thank you. There isn't a stamp for it.\"" ]
  },
  key: {
    "Diplomacy": "\"Diplomacy. Nobody fights. Things simply change sides, and everyone is better off. Mostly me.\"",
    "Plant Golem": "\"A Plant Golem. Your Hero stops, and nobody is harmed. It's very civilized.\"",
    "Golden Apple": "\"Golden Apple. One borrows a Hero for a turn. It's an offer, not a threat.\"",
    "Capture": "\"Capture. Permanent. I prefer arrangements that last.\""
  },
  hero: {
    "Von Pixmarck, the Iron Chancellor": "\"Von Pixmarck.\" A pleased little sound. \"Diplomacy at level two from the first turn. A statesman ought to start ahead.\"",
    "George, the Mad Tyrant King": "\"George. Recruits at half price, twice a turn. Mad, they say. I'd say efficient.\"",
    "Nero Zira, the Mastermind": "\"Nero Zira grows with every Creature that crosses the table. Patience, rewarded.\""
  }
});

G("imara", {
  tiers: {
    low: [ "\"Thank you.\" She writes it down. \"One card, received, no conditions. That's the cleanest line in my book this week.\"",
      "\"A gift? Then I owe you nothing.\" She checks the sentence aloud. \"I owe you nothing. Good. Thank you.\"" ],
    mid: [ "\"That's a generous copy.\" She re-adds something in her head. \"I'm entering it as a gift, not a loan. Please don't argue; the column already balances.\"",
      "\"You picked a card I actually need. That's good budgeting on your part. Thank you.\"" ],
    high: [ "\"This is worth more than a month of job-board shifts.\" Deadpan, still writing: \"I'm not taxing it. Thank you.\"" ],
    top: [ "\"I don't have a column for this.\" She stops writing. \"I'm going to stop counting for a minute. Thank you.\"" ]
  },
  key: {
    "Magnetic Glove": "\"Magnetic Glove. With Koperniko one search becomes two. A card priced correctly, for once.\"",
    "Victory Phoenix Cannon": "\"The Cannon, chained into a Burning Finger. That's every budget meeting I've ever won.\"",
    "Brilliant Idea": "\"Brilliant Idea. Any card. Exactly the card. I never draw something I didn't plan for.\"",
    "Treasure Chest": "\"Treasure Chest. Plain gold, honestly earned. My favorite card in the game, and nobody believes me.\""
  },
  hero: {
    "Krates, the Smartass": "\"Krates, the Smartass. Every search you make, I take a cut. Somebody has to keep the books.\"",
    "Koperniko, the Stargazer": "\"Koperniko. Two where one was offered. She makes every search balance in my favor.\"",
    "Kassaran, Seer of Everything": "\"Kassaran names three cards before the game. I like a Hero who writes things down in advance.\""
  }
});

G("tavita", {
  tiers: {
    low: [ "\"Ah, thanks, bro.\" He tucks it into his shirt pocket, behind the slip pad. \"Have you eaten?\"",
      "\"A card for the proctor. No slip for that.\" A slow grin. \"First one's free.\"" ],
    mid: [ "\"That's a nice one. You sure? Okay. Thanks, bro. Second helpings at supper, on me.\"",
      "\"Look at that shine. I'll keep it with the lantern. Things stay safe there.\"" ],
    high: [ "\"Bro, that's a lot.\" He says it very gently. \"I'll take it, and I'll look after it. Then you come and eat with us on the Row, yeah?\"" ],
    top: [ "\"That's too much.\" He goes quiet, the serious kind of quiet. \"Thank you. I mean it the way my uncle means it. You'll know the difference when you hear him.\"" ]
  },
  key: {
    "Trade": "\"Trade. Throws the deck away for gold, and every card gone makes the big man hit harder. Sounds wrong. Works.\"",
    "Toughness": "\"Toughness. Can't be negated. Like a good wall, or my grandmother.\"",
    "Strong Shield": "\"Strong Shield. One big hit, gone. You can hit it all night.\"",
    "Homerun!": "\"Homerun! Cancels the hit that would have taken somebody out. Best card in the game, bro. Nobody leaves on a stretcher.\""
  },
  hero: {
    "Diamond, the Keeper of Peace": "\"Diamond. Takes a little damage herself so the small ones don't. Good proctor.\"",
    "Broghan, the Frozen Guardian of the North": "\"Broghan. Does nothing early, and then he's the only thing that matters. Patience, bro.\"",
    "Xal, the Animated Armor": "\"Xal carries six Abilities and never complains. Like the Old Row kitchen.\""
  }
});

G("pilar", {
  tiers: {
    low: [ "\"For me? You're sweet.\" Clipboard under one arm, card under the other. \"It gets a sticker. One for every nice thing that happens without a disaster.\"",
      "\"A little present! Thank you. You're on my good list now. It's a short list on a long clipboard.\"" ],
    mid: [ "\"Oh, it sparkles! Trust me, it will be beautiful in my deck. It's beautiful already.\"",
      "\"You're generous. I'm going to cast you in something nice at the next festival. That's how thank-yous work on my clipboard.\"" ],
    high: [ "\"Oh.\" The sparkle switches off like a lamp, and someone tired and honest looks at you. \"That's really kind. Thank you. Don't tell anyone I stopped smiling.\"" ],
    top: [ "\"I don't have a bulletin line for this.\" She puts the clipboard down. It seems to cost her something. \"Thank you. Truly. The real version, not the cheerful one.\"" ]
  },
  key: {
    "Sentient Bomb Golems": "\"Bomb Golems! Three in one zone and the finale goes off. Everyone gets on the stage, and nobody gets cut.\"",
    "Infinitely Reproducing Slime": "\"A Slime! There's always room for one more. That's the whole deck. That's the whole job.\"",
    "Rain of Arrows": "\"Rain of Arrows. The bigger the crowd, the bigger the finale. Thank you!\""
  },
  hero: {
    "Pinta, the Singing Ship": "\"Pinta! A different act every turn, fifteen of them. The show must go on.\"",
    "Tempeste Moana, the Rain Singer": "\"Moana counts even the props as guests. A woman after my own heart.\"",
    "Alice, the Transfer Student": "\"Alice packs every copy into one zone. Like a really good seating plan.\""
  }
});

// ════════════════ Höhere Jahrgänge ════════════════

G("brant", {
  tiers: {
    low: [ "\"Tribute, is it? Smart kid.\" He laughs a beat early. \"Relax, it's a joke.\" He pockets it all the same.",
      "\"Huh. Usually I have to ask.\" It disappears fast, like you might change your mind." ],
    mid: [ "\"Nobody's ever just handed me one of these.\" The grin slips, then comes back. \"Don't tell anybody. They'll think you're soft. Or that I am.\"",
      "\"Shiny. What do you want for it?\" He waits. You don't name anything. \"...Weird kid.\"" ],
    high: [ "\"What's the catch?\" He turns it over twice, looking for one. \"There's always a catch. ...Fine. Fine. I owe you one. Don't spend it.\"" ],
    top: [ "\"You know what this is worth?\" His voice has gone small and flat. \"People don't give me things like this. People don't give me things.\" It goes in his inside pocket, not the deck box." ]
  },
  key: {
    "Chaorc Ruin Mourner": "\"The Mourner. Everybody wants the Mourner.\" For once he doesn't make a joke of it. \"...Thanks.\"",
    "Chaorc Rider Warg": "\"A Warg! You kill my guy, and the Warg eats him anyway. That's the whole lesson, kid. Nothing's ever really gone off my side.\"",
    "Chaorc Pyre Grill Master": "\"Grill Master. Feed one to the fire and everybody gets bigger. Well. I get bigger.\" The laugh comes early. \"Relax, it's a joke.\"",
    "Chosen Sacrifice": "\"Chosen Sacrifice. Ha. Little guy volunteers. Wish they all did.\""
  },
  hero: {
    "Rakah, the Loan Shark": "\"Rakah. The Loan Shark.\" He grins. \"Somebody's been talking. It's a good card, though. Starts with nothing, ends up with everybody's.\"",
    "Serket, Dread of the Desert": "\"Serket. Counts every one that goes in the fire. Like a ledger. I like a ledger.\"",
    "Calamitusk, the Chaorc War Chief": "\"The War Chief. Big, ugly, in charge. Yeah, all right. That's me on a good day.\""
  }
});

G("bex", {
  tiers: {
    low: [ "\"BREAKING: Wildcard gives away cards. Chat, he's adorable.\" She tucks it behind her ear like a pencil. \"Thanks, Storm.\"",
      "\"Aw. You know what that is? That's a scoop with no ratings. Love it anyway.\"" ],
    mid: [ "\"Is this a bribe? Because it's working. ...No, I know it isn't. That's what's weird. Thanks, Storm.\"",
      "\"Now that's got some sparkle. You're getting a nicer nickname on air. Not much nicer. A bit nicer.\"" ],
    high: [ "\"Okay, off the record?\" She actually switches the mic pack off. \"That's really kind. Nobody gives me stuff that isn't a tip. Thank you.\"" ],
    top: [ "\"I'm not putting this on the stream.\" She means it, which is new. \"Some things are just mine.\" She holds it a while without saying anything clever." ]
  },
  key: {
    "Mischief Militia - Thaw Blader": "\"A Thaw Blader! Freeze them, smash them, thaw them, smash them again. Deep, right? Not deep. Brilliant.\"",
    "Mischief Militia - Bear Rider": "\"Bear Rider! Free when enough stuff is frozen, and I make sure enough stuff is frozen. Snowball fight with a body count, babe.\"",
    "Mischief Invasion": "\"Mischief Invasion. One Militia for every frozen target. I had seven once. Chat lost its mind.\"",
    "Mischief Militia - Chilly Wizard": "\"Chilly Wizard! Goes on anybody's Hero, yours included. It's gossip in card form.\""
  },
  hero: {
    "Klaus, the Cult Leader": "\"Klaus! Every Decay Spell, he drops a little friend in for free. Cult leader. Total sweetheart.\"",
    "Silent Water Mizune": "\"Mizune. The quiet one. Every deck needs a quiet one, and mine's her.\"",
    "Rafflesia, the Poison Princess": "\"Rafflesia! People think she's in there for the looks. She's in there for the looks AND the poison.\""
  }
});

G("wren", {
  tiers: {
    low: [ "\"Mm. Thank you.\" She tilts it under the lamp. \"This stock's a little softer. You can hear it if you flick it. Listen. ...No? It's there.\"",
      "\"Oh. For me? Mm. Put it by my elbow. Not on the sketch. By. Thank you.\"" ],
    mid: [ "\"Hm-mm. The foil sits a little proud on this run.\" She sniffs it, briefly. \"Good batch. Thank you, really.\"",
      "\"Oh, this is lovely. It's looking at you. Tilt it. See?\"" ],
    high: [ "\"Oh.\" She stops drawing. You get the feeling that does not happen often. \"This one feels different to hold. I want to know why. Can I — I mean, it's mine now. Thank you.\"" ],
    top: [ "\"Hmm.\" A long hum. She holds it by the edges, very still. \"Some prints feel like they're paying attention. This is one. Thank you. I'm going to sit with it for a while.\"" ]
  },
  key: {
    "Tri Ad, the Puppet Mistress": "\"Tri Ad!\" She brightens completely. \"She lays herself over the master and every puppet changes. Like re-stringing in the middle of the show. Thank you.\"",
    "Haressassin": "\"A Haressassin. Fragile, hits hard, and Kohta makes it do it twice. It should feel unfair to lose to. It does. Good.\"",
    "Create Illusion": "\"Create Illusion. Mm. Straight from the deck onto the board, as if it had always been there. That's how a good card should feel.\"",
    "Field Cannon": "\"Field Cannon. One health and an enormous shot. Every time I play it, I can feel the strings.\" She hums."
  },
  hero: {
    "Tri Fecta, the Puppet Master": "\"Tri Fecta. Three puppets and one life between them. When the last one goes, he goes. I think about that a lot.\"",
    "Omikron, the Faceless Illusionist": "\"Omikron. Copies anything, a turn late, with one health. Like a sketch of the real thing. Thank you.\"",
    "Kohta, the Silent Observer": "\"Kohta. He just watches, and things happen twice. My favorite kind of Hero to design around.\""
  },
  rarity: {
    "stained|Tri Ad, the Puppet Mistress": "\"Oh.\" No hum at all. She holds it to the lamp and the colored light lies across her hands. \"She looks like she's about to move. Thank you. I'm not going to draw anything else today.\""
  }
});

G("felix", {
  tiers: {
    low: [ "\"Thank you.\" He holds it at arm's length. \"You can see the painting properly on this one. People forget to look.\"",
      "\"For me? That's kind. What color was the light when you decided? ...No, really. Tell me.\"" ],
    mid: [ "\"Look at the shimmer across the top. It moves the way water does in the afternoon.\" A slow smile. \"Thank you.\"",
      "\"That's a pretty copy. I'm going to stare at it for an hour and then draw you something. Fair trade.\"" ],
    high: [ "\"Oh, that's beautiful.\" He goes still, the way he does when a dream is told properly. \"I'll draw you holding it out like that. Just like that. Don't move.\"" ],
    top: [ "\"I don't know what color this is.\" He sounds delighted and a little afraid. \"I've never said that about anything. Thank you, Rowan.\"" ]
  },
  key: {
    "Dream World Portal": "\"A Portal. Straight from the hand into the dream, no waiting. My favorite door.\"",
    "Dream Dust": "\"Dream Dust. You aim at a dream and it isn't there.\" A low laugh. \"That's how dreams work, honestly.\"",
    "Smug Mastermind Antonia": "\"Antonia. Look at her face. I'd paint that face on every wall in Rare Hall if they let me.\"",
    "Wolflesia, the Canine Flower": "\"Wolflesia! A dog that's a flower. Or a flower that's a dog. Either way, she bites.\""
  },
  hero: {
    "Beato, the Butterfly Witch": "\"Beato. All wings and no health. The prettiest thing I play, and the easiest to lose.\"",
    "Hulijing, the Foxdemon": "\"Hulijing. She can be anything for a turn. I'd like to know what she dreams about.\"",
    "Nomu, Wanderer of Worlds": "\"Nomu. Wanders between worlds and never runs out of cards. He'd make a good neighbor.\""
  }
});

G("ophelia", {
  tiers: {
    low: [ "\"Thank you.\" She checks that it is a card she runs. It is. \"Useful.\"",
      "\"A card. Right.\" She waits for the reason. When none comes she puts it in her box. \"Thank you.\"" ],
    mid: [ "\"That's a good copy. Why?\" Flat, not unkind. \"...No reason. Fine. Thank you.\"",
      "\"You didn't need to. I'll use it. That's the thanks.\"" ],
    high: [ "\"That's worth a lot.\" She frowns at it like a leaking pipe. \"I don't know what I'm supposed to do now. Say thank you. Thank you. Is that it?\"" ],
    top: [ "\"Nobody gives me things.\" She says it as a plain fact, and then doesn't say anything for a while. \"I'm keeping it. It's mine. ...Thank you.\"" ]
  },
  key: { "Armageddon": "\"Armageddon. Nothing happens for six turns and then you're dead.\" She waits. \"That wasn't a joke.\"", "Ifrit": "\"Ifrit. Each one makes the blast bigger. You need three. Now I've got one over.\"", "Skull Carpet Bombing": "\"Skull Carpet Bombing. If I hit nothing all turn, it hits everything of yours. People say I'm doing nothing. I am. That's how it works.\"", "Cute Cheese": "\"Cute Cheese. Stupid name. Finds me the next Ifrit. That's all I need from it.\"", "Magnetic Glove": "\"Magnetic Glove. Whatever's missing, it fetches. Like a good list for the shop.\"" },
  hero: { "Damus, the Prophet of Apocalypse": "\"Damus. He sets it up, and then it ends. That's the deck. Thank you.\"", "Tazune, the Angry Hot-Blood": "\"Tazune. Short temper. Doesn't feel her own side hit her.\" A pause. \"Somebody said she's like me. I don't see it.\"", "Tempeste, the Weather Fairy": "\"Tempeste. Takes a hundred off every hit on the others. Nothing comes off hers.\" She looks at it a while. \"Somebody has to stand in front.\"" }
});

G("lucas", {
  tiers: {
    low: [ "\"Oh — for me?\" He crouches a little, so you're level. \"Thank you. No rush, I mean — I'm glad. Thank you.\"",
      "\"That's kind.\" He looks at it a long time, like someone who has been asked what he would like and actually waited for. \"Thank you.\"" ],
    mid: [ "\"That's a lovely copy.\" A plaster on his thumb catches the light. \"I've never changed a card in this deck. I think — I think I'd change one for this.\"",
      "\"You chose it for me.\" He says it slowly, like a ruling. \"Thank you. People don't, usually.\"" ],
    high: [ "\"I can't —\" He stops himself, very gently. \"No. I'll say what I mean. I'd like to keep it. Thank you.\"" ],
    top: [ "\"That's —\" Very tall, very quiet, and entirely lost for a moment. \"I'd like to keep this. I'm saying it out loud. I'd like it. Thank you.\"" ]
  },
  key: {
    "Bamboo Shield": "\"Bamboo Shield. Expensive the first time and cheap once it's come back. Bamboo bends, mostly. Thank you.\"",
    "Bamboo Staff": "\"The Staff. Every card that comes home hits for him once. It rewards patience.\"",
    "Critical Strike": "\"Critical Strike. Twice the Attack. I always feel a bit sorry for the other player.\""
  },
  hero: {
    "Xiong, the Bamboo Guardian": "\"Xiong.\" Something unguarded crosses his face. \"Everybody thinks he's my favorite because he's the deck. He's my favorite because he gets back up.\"",
    "Cute Nerd Magenta": "\"Magenta keeps the discard pile stocked for him. A quiet job. Somebody has to do it.\"",
    "Nicolas, the Hidden Alchemist": "\"Nicolas. He adds the Potions and never makes a fuss. Thank you.\""
  }
});

G("tariq", {
  tiers: {
    low: [ "\"Handled with bare fingers.\" He slips on a cotton glove before he takes it. \"Thank you. I'm cataloging it under 'kindness, unsolicited'.\"",
      "\"For me? What's the catch? No catch? Fascinating. Thank you.\"" ],
    mid: [ "\"Ooh. Shelf mark G for generous, row one.\" He grins. \"Thank you. I'm going to be suspicious about this for a week and enjoy every minute.\"",
      "\"You've brought me a card I play. You've been looking at my deck list. Admit it. ...Thank you.\"" ],
    high: [ "\"Right.\" The banter stops; he goes exact. \"This is a very good card, and you've just given it to me without a request slip. I'm going to remember that. Thank you.\"" ],
    top: [ "\"I'm being let in on something, aren't I?\" He looks at you, then the card, then you. \"No? It's just a gift?\" A real smile. \"That's better, honestly. Thank you.\"" ]
  },
  key: {
    "Rebelliokai Kind Kitsune": "\"The Kitsune! Discarded, she brings something back. I find that relatable, in a filing job.\"",
    "Kappa Sword Slash": "\"Kappa Sword Slash. Cheaper for every different spirit in the pile. Cataloging, but violent.\"",
    "Rebelliokai Terror Tengu": "\"Terror Tengu. Three spirits back from the pile at once, and then the turn's over. Worth it.\"",
    "Tengu Windstorm": "\"Tengu Windstorm. Puts your card back into your deck, top or bottom. I'll let you guess which.\""
  },
  hero: {
    "Champion, the Stormbringer": "\"Champion! Discard five, draw five, and you have to as well. Chaos with a filing system.\"",
    "Johanna, Crusader of Light": "\"Johanna keeps everybody clean of statuses. The archive's dust sheets, in Hero form.\"",
    "Cute Nerd Magenta": "\"Magenta. Sends exactly the right card to the pile. A fellow archivist.\""
  }
});

G("thandi", {
  tiers: {
    low: [ "\"Thank you.\" She checks her pocket watch out of habit. \"Received at — never mind. Thank you.\"",
      "\"A card. Kind of you.\" Deadpan: \"No signature required. This time.\"" ],
    mid: [ "\"That's a good copy.\" Not the cross, polite voice; the warm one. \"Thank you. I'm writing it down. Not in the green book. Somewhere nicer.\"",
      "\"You chose something I play. That's being asked before, not forgiven after. Thank you.\"" ],
    high: [ "\"That's a great deal of card.\" She closes the pocket watch. \"I don't know the right minute to say thank you for this, so — now. Thank you.\"" ],
    top: [ "\"Write it down.\" She says it to herself, quietly. \"Somebody gave me something, and nobody had to lose for it. Thank you.\"" ]
  },
  key: {
    "The Final Trial": "\"The Final Trial. Five signatures, and then it simply ends. Nobody is eliminated; they just finish. That's my thesis in one card.\"",
    "Trial of Loyalty": "\"Trial of Loyalty. It gathers the others. Always the first one I play. Thank you.\"",
    "Trial of Knowledge": "\"Trial of Knowledge. After this, everything counts as level zero. A great leveler.\"",
    "Homerun!": "\"Homerun! Nobody leaves the table. Good.\""
  },
  hero: {
    "Tempeste, the Weather Fairy": "\"Tempeste. She takes the bite out of every hit on the other two. A warden, essentially.\"",
    "Beato, the Butterfly Witch": "\"Beato can play every Trial from the first turn. Frail. Determined. I recognize the type.\"",
    "Archibald, the Archmage": "\"Archibald. Discards his way through rules he isn't qualified for. My professors, in a hat.\""
  }
});

G("keoni", {
  tiers: {
    low: [ "\"Ho, for me? Thanks, gang.\" He turns it over and checks the edges. \"Not junk. Parts. Everything's parts.\"",
      "\"Everyday card, good card. Things that get used till they wear out, that's the best kind.\"" ],
    mid: [ "\"Shiny. I'll make it a box. Every good card should have somewhere to live.\"",
      "\"Ho, that's nice. Thanks, eh. Next time I make musubi for somebody's bad day, you get the first one.\"" ],
    high: [ "\"That's too nice for my bench, brah.\" He wipes his hands twice before he touches it. \"I'll build it a tray. A proper one. With a lid.\"" ],
    top: [ "\"Ho.\" No joke comes. \"I'm gonna make this the best box I ever made. Not today. But can fix — I mean, can make. Thanks, Rowan.\"" ]
  },
  key: {
    "Cool Repair": "\"Cool Repair! Broke it? Put it back on. That's the whole deck and the whole job.\"",
    "Motharch Squire": "\"The little Squire. Shuffles the broken stuff back in, then fetches more on the way out. Hard worker.\"",
    "Breaking Strike": "\"Breaking Strike. Throw the whole toolbox at once.\" He winces. \"Then build it again. Always build it again.\"",
    "Club of Gobbo": "\"Club of Gobbo. Can't be reduced, can't be canceled. Honest tool.\""
  },
  hero: {
    "Darion, the Blood-Crazy Groundskeeper": "\"Darion! Hangs every tool he finds in one zone. That's my workbench on a good day.\"",
    "Cecilia, the Harrowing Crusader": "\"Cecilia swaps her guns every turn. Never satisfied. I like her.\"",
    "Fern, the Ship Slave": "\"Fern halves the price of everything. Every steward needs a Fern.\""
  }
});

G("zeynep", {
  tiers: {
    low: [ "\"Thank you.\" She checks the card three times, the way she checks a result. \"Received. Correct.\"",
      "\"For the record: a gift, unprompted, one card.\" A pause. \"Thank you.\"" ],
    mid: [ "\"That is a good copy.\" She doesn't look at the ledger, which is how you know. \"I will not guess why. I will just say thank you.\"",
      "\"You chose a card in my list. So you read my list. That is a precise gift.\"" ],
    high: [ "\"This is—\" The pause she makes before anything she is unsure of. \"Too much. It resolves anyway. I don't have to like it.\" She does. \"Thank you.\"" ],
    top: [ "\"I will write this down in my best hand.\" She means it. \"In ink. With nothing in the margin.\"" ]
  },
  key: {
    "Idej Projection": "\"A Projection. One hit canceled, however small. A thing should be either correct or dead. This keeps it correct.\"",
    "Idej Projector": "\"The Projector. It puts a Projection back where it belongs. Like a correction, but on time.\"",
    "Idej Sword - Muras": "\"Muras. Nobunakin's first Attack becomes an extra Action. Twice a turn, fast, and by the book.\"",
    "Idej Sword - Kogarasu": "\"Kogarasu. For Daiyo, every Spell a little lighter. Thank you.\""
  },
  hero: {
    "Idej Lord Daiyo": "\"Daiyo. Three Projections before the first draw. The lord who is ready.\"",
    "Idej Lord Nobunakin": "\"Nobunakin. Attacks twice. Signs first.\"",
    "Idej Lord Todugawin": "\"Todugawin sends your Abilities back to your hand. A ruling, in sword form.\""
  }
});

G("shirin", {
  tiers: {
    low: [ "\"For me? You're sweet.\" It goes straight into her index-card box. \"Okay — so what do we know? We know you're kind. It's going on your card.\"",
      "\"Oh! Thank you!\" She laughs, interrupts herself, laughs again. \"Sorry. Thank you.\"" ],
    mid: [ "\"That's gorgeous. You didn't have to — no, stop, I'm accepting it. Accepting things is a skill. I'm practicing.\"",
      "\"A card I play! You've been watching my games. That makes you a better student than half my study group.\"" ],
    high: [ "\"Wait, wait.\" She actually stops talking. \"This is a lot. Thank you. I'm going to be weird about it for a day, and then fine.\"" ],
    top: [ "\"I don't —\" Fast, warm, and suddenly out of words. \"Nobody gives the tutor anything. That's the job. Thank you. Really.\"" ]
  },
  key: {
    "I Found You!": "\"I Found You! It reads your hand like an exam paper. Good question, wrong answer, I hit you.\"",
    "Surefire Shot": "\"Surefire Shot. It can't be reduced, canceled or argued with. Like the answer key.\"",
    "Premonition": "\"Premonition. I put the right cards on top so Friedhelm knows what's coming. Revision, basically.\""
  },
  hero: {
    "Great Detective Doq": "\"Doq! He guesses what's in your hand, and he's usually right. Most hands are more predictable than people think.\"",
    "Timeless King Zi": "\"Zi makes you choose which Spell hits you. That's pedagogy.\"",
    "Friedhelm, the Misled Avenger": "\"Friedhelm plays straight out of the deck. One thing a turn, always the right thing. I wish I were Friedhelm.\""
  }
});

G("baraka", {
  tiers: {
    low: [ "\"Thank you.\" He holds it up to the lamp. \"Honest card. Like a good bandage.\"",
      "\"For me? Breathe out first.\" He's teasing. \"Good. Now give it here. Thank you.\"" ],
    mid: [ "\"That's a nice one. In a western, this is where the stranger leaves a gold piece on the bar. Thank you, stranger.\"",
      "\"You didn't have to. It's going next to my paperback, where the good things live.\"" ],
    high: [ "\"That's a lot of card.\" He sits up properly, which he rarely does. \"At home we have a word for this, and English doesn't. Thank you.\"" ],
    top: [ "\"Hm.\" He's quiet so long you wonder if he's fallen asleep. He hasn't. \"Thank you. Some things you don't get twice. I know that one.\"" ]
  },
  key: {
    "Greatmaw Shark": "\"A Greatmaw. It eats one and the Hero hits harder. Sharks keep moving or they sink.\"",
    "Infected Greatmaw": "\"Infected Greatmaw. Bites for a Hero's whole Attack. Patient animal.\"",
    "Greatmaw Siren": "\"The Siren. They feed on the same turn the food arrives. No waiting at the edge of the pool.\"",
    "Doctor Fester": "\"Doctor Fester.\" A slow grin. \"Bad doctor. Very bad doctor. Thank you.\""
  },
  hero: {
    "Rakah, the Loan Shark": "\"Rakah starts with nothing and ends with everything. Slowly. My kind of race.\"",
    "Kit, the Shark Researcher": "\"Kit, the Shark Researcher. Studies sharks for a living. I'd have liked that job.\"",
    "Serket, Dread of the Desert": "\"Serket counts every feeding. Like a nurse counts doses.\""
  }
});

G("cati", {
  tiers: {
    low: [ "\"A card for the post? Signed for, received, thank you.\" She laughs before she gets to the end.",
      "\"A delivery for me, for once!\" She grins. \"Usually it goes the other way.\"" ],
    mid: [ "\"That's pretty. You know what that is? A parcel with my name on it. Doesn't happen much. Thanks.\"",
      "\"Ooh, look at that. I'm weighing it later, for the notebook. Don't laugh.\"" ],
    high: [ "\"Hey.\" Quiet and practical, the voice she keeps for when something is really up. \"That's a real card. You're sure? ...Then thank you. Properly.\"" ],
    top: [ "\"Nothing ever comes for me.\" She doesn't laugh this time. \"This is going in my own pigeonhole, so something has. Thank you.\"" ]
  },
  key: {
    "Paraseed": "\"A Paraseed! Kill it and it moves in with you. Signed for, no returns.\"",
    "Paraseed Greenhouse": "\"The Greenhouse. I get to re-address the parcels myself. Best card for a postie.\"",
    "Plant Golem": "\"Plant Golem. It lands on your Hero and he can't move. Like waiting for the ferry.\"",
    "Stowaway": "\"A Stowaway! Every ferry has one. I know all their names.\""
  },
  hero: {
    "Bloom, the Maniacal Botanist": "\"Bloom. The poison gets worse for every seed you're carrying. Pack light around her.\"",
    "Pes'zet, the Plague Bringer": "\"Pes'zet adds a stack whenever something lands. Like the Saturday sack.\"",
    "Klaus, the Cult Leader": "\"Klaus drops a little friend into the zone with every Decay Spell. Free delivery.\""
  }
});

G("gani", {
  tiers: {
    low: [ "\"Oh! Thanks.\" A little yelp of surprise. \"Standing by on — sorry. Thank you.\"",
      "\"For me? Okay. I'll tape it inside the dimmer rack with Gran's cards. For luck.\"" ],
    mid: [ "\"That shines nice. Projector four would hate it. Thank you.\"",
      "\"Nice copy. I'd pass the credit to the crew, but—\" He keeps it. \"No. This one's mine. Thanks.\"" ],
    high: [ "\"That's—\" He counts something under his breath. Three, four. \"That's a lot. Thank you. Don't make me take a bow for it.\"" ],
    top: [ "\"Hey.\" No headset voice, no joke. \"I don't really get given things. I give the bows away. Thank you. I'll keep it somewhere dark and safe.\"" ]
  },
  key: {
    "Fun-Fun Circus Strongman": "\"The Strongman! Every fall on either side and he gets applause. It only works if somebody claps.\"",
    "Fun-Fun Circus Elephant": "\"The Elephant waits in the wings, counting. Then: entrance. That's a cue landing.\"",
    "Fun-Fun Circus Clown": "\"Clown. Comes back out of the hand at the end of your turn. The show goes on.\"",
    "Fun-Fun Circus Director": "\"The Director! Takes the act back and keeps the counters. Every show needs one.\" Quietly: \"Usually it's me.\""
  },
  hero: {
    "Cute Starlet Megu": "\"Megu. Out front, center stage. Better her than me.\"",
    "Hulijing, the Foxdemon": "\"Hulijing turns into a Clown for a turn. Quick change. I love a quick change.\"",
    "Silent Water Mizune": "\"Mizune summons the whole troupe. The quiet one runs the show. Every time.\""
  }
});

// ════════════════ Lehrkräfte und Personal ════════════════

G("chuck", {
  tiers: {
    low: [ "\"Now that's an honest print. When I drew the first ones, every card looked like that. Thank you, kid.\"",
      "\"For me? Tarleinn gave me a card once, on a raft, in the rain. Wasn't this one. Wasn't anything like this. Thank you.\"" ],
    mid: [ "\"Look at that shine. Marketing's idea, the shine. I wanted them to look like they'd been in somebody's pocket.\" He grins. \"But it's lovely. Thank you.\"",
      "\"A nice copy, and given, not traded. Give an old man a minute. That doesn't happen as often as you'd think.\"" ],
    high: [ "\"No — you keep — oh, you've already let go of it.\" A big laugh, then a quiet one. \"All right. It goes in the flat files with the good ones. Thank you.\"" ],
    top: [ "\"Put it down a moment.\" The voice drops by half. \"Do you know what you've just handed me? ...No, I can see you do. That's what gets me. Thank you, kid.\"" ]
  },
  key: {
    "Cute Hydra": "\"The Hydra! I said 'make it cute', and they said 'it has six heads, Chuck', and I said 'yes, cute ones'. Best argument I ever won.\"",
    "Embodiment of Biseria": "\"Biseria. I met her once — no, sit, this is relevant — and she was smaller than you'd think. Most giants are.\"",
    "Golden Bananas": "\"Golden Bananas! Twelve gold and a monkey's opinion. Don't ask me where they grow. I'll tell you, and then where would we be.\"",
    "Cute Crown": "\"The Cute Crown. Mary wears it and nothing about her changes, and that's the whole joke. Thank you.\""
  },
  hero: {
    "Cute Princess Mary": "\"Mary.\" He goes gentle. \"Smallest thing on the board, and the only reason anything comes back. I drew her for somebody once. Long time ago.\"",
    "Barker, the Monster Tamer": "\"Barker! He tamed a Hydra on a bet. I was holding his coat.\"",
    "Kazena, the Storming Rebel": "\"Kazena. Draws you back up to seven and then tells you to stop. Wisest Hero I ever drew.\""
  }
});

G("santangel", {
  tiers: {
    low: [ "\"A card.\" He turns it over once. \"The game does not care what a card is printed on, Vance. Neither do I. Thank you.\"",
      "\"Thank you. You will forgive me if I do not frame it.\"" ],
    mid: [ "\"A good copy of a card I run. You did your research.\" A pause. \"That was adequate.\"",
      "\"A tasteful copy. I assume you want nothing for it, which is either generosity or tempo. I shall decide later.\"" ],
    high: [ "\"That is an expensive card, Vance.\" He does not hand it back. \"Students who give their teachers expensive things are usually buying a mark. You are not. Curious.\"" ],
    top: [ "\"I have seen perhaps four of these in my life, and owned none of them.\" For once there is no aphorism ready. \"Thank you, Vance.\"" ]
  },
  key: {
    "Stranglehold": "\"Stranglehold. The more you are suffering, the harder it hits. A card with excellent manners.\"",
    "The Master's Plan": "\"The Master's Plan. Cancel the one card that mattered. The whole art of tempo in a single rectangle.\"",
    "Tea": "\"Tea. My poison, your Hero.\" The faintest smile. \"The most underrated card in the format.\"",
    "Blow of the Venom Snake": "\"Venom Snake. Always the second Attack of the turn, while your opponent is still answering the first.\""
  },
  hero: {
    "Reiza, the Chief Tormentor": "\"Reiza. Stun, poison, and then she acts twice. Every student who faces her calls it unfair. It is merely faster than they are.\"",
    "Zsos'Ssar, the Serpent Warlord": "\"Zsos'Ssar poisons himself to hit harder. A lesson I teach every second-year, and nobody learns.\"",
    "Locke, the Unseen Saboteur": "\"Locke. Switches off one of your Heroes every turn, quietly. My favorite colleague.\""
  }
});

G("hana", {
  tiers: {
    low: [ "\"Thank you, Mr. Vance.\" She checks the corners by habit. \"Clean. It will be looked after.\"",
      "\"A gift to an instructor should be modest. This is modest. Correctly done.\"" ],
    mid: [ "\"That is a generous copy.\" For a second she doesn't know what to do with her hands. \"...Thank you. Please don't mention it in class.\"",
      "\"Hold.\" She stops you before you can explain. \"I'm accepting it. I only wanted the record clear. Thank you.\"" ],
    high: [ "\"Mr. Vance, this is rather more than is appropriate.\" A pause. She keeps it. \"I'll make an exception. One. Don't tell the others.\"" ],
    top: [ "\"I—\" The formal voice gives out for a moment. \"I haven't held anything like this in years.\" She sleeves it left-handed, slowly. \"Thank you. Truly.\"" ]
  },
  key: {
    "Spike Trap": "\"Spike Trap. Cancels, then punishes. The clearest card in the game. No arguments at the table, ever.\"",
    "Spider Silk Bridge": "\"Spider Silk Bridge. It punishes doing nothing. Most of my students hate it, which is how I know it works.\"",
    "Spider Avalanche": "\"Spider Avalanche. Hit the Hero and everything you own pays for it. A rules question nobody asks until it is too late.\"",
    "The Master's Plan": "\"The Master's Plan. Good. Precise. Thank you, Mr. Vance.\""
  },
  hero: {
    "Alleria, the Queen of Spiders": "\"Alleria.\" Something very like warmth. \"She tells you exactly where to hit, and it is always the wrong place. My favorite Hero to teach with.\"",
    "Fiedel, the Mercenary Mage": "\"Fiedel. Sturdy, sensible, reactions a level cheaper. The Hero a judge would be.\"",
    "Sabrina, the Psychic Witch": "\"Sabrina. Sacrifice, trap, spring. Correctly sequenced, it's beautiful. Incorrectly, it's a penalty.\""
  }
});

G("blum", {
  tiers: {
    low: [ "\"Oh! How kind. Now where shall I — I'll put it with my glasses. Where are my glasses? ...On my head. Good. Both safe.\"",
      "\"Do you know, the odds of that exact card in a pack are — well, never mind. The odds of you giving it to me were lower. Thank you.\"" ],
    mid: [ "\"Oh, that's lovely. Have a biscuit. No, have two; that's the exchange rate.\"",
      "\"How generous. I'd ask what the expected value of kindness is, but I think you've just answered.\"" ],
    high: [ "\"My dear boy, this is a great deal too much.\" He holds it as if it might evaporate. \"I'm going to say thank you before I talk myself into a lecture about it. Thank you.\"" ],
    top: [ "\"I keep a notebook of things that should not have happened.\" He finds it, then a pen, then a second pen that works. \"This is going in it. Thank you.\"" ]
  },
  key: {
    "Scavenging Crane": "\"The Crane! It arranges the top of the deck before anything gambles on it. Luck is just the part of the math you've already met.\"",
    "The Oracle of Heaven": "\"The Oracle. Name a card, turn it over. If you've set the deck up properly, it isn't prophecy. It's bookkeeping.\"",
    "Time Tyrant": "\"Time Tyrant. Draws by level. I always forget whose turn it is when it goes off. Remind me, would you?\"",
    "Luck": "\"Luck! Of course it's Luck. Thank you. I'll name a card, you'll play it, and we'll both be pleased.\""
  },
  hero: {
    "Willy, the Valiant Leprechaun": "\"Willy! Five cards or a pile of gold. I always take the cards. It's a character flaw.\"",
    "Codumbus, the Clueless Voyager": "\"Codumbus, the Clueless Voyager. My students call him my self-portrait. They aren't wrong.\"",
    "Zwei, the Lucky Thief": "\"Zwei. Borrows an Ability every turn and never gives it back. I keep meaning to have a word with him.\""
  }
});

G("vivienne", {
  tiers: {
    low: [ "\"For me? Darling, how sweet.\" She tucks it into her folio, beside the lipstick pencil. \"Simple cards are underrated. Like simple lighting. Nobody can hide in it.\"",
      "\"A little gift. Lovely. The delivery needs work, but the timing was perfect.\"" ],
    mid: [ "\"Oh, now that catches the light. You know how to make an entrance with a card, I'll give you that.\"",
      "\"A gift from a student. I'll take it as a compliment, and I'll take the compliment as a card. Thank you.\"" ],
    high: [ "\"Well.\" For once the hook is missing. \"That's a very nice thing to do, and I don't have a line for it. Give me a minute. I'll have one by Friday.\"" ],
    top: [ "\"Oh.\" The pitch drops, the pace slows, and someone tireder and nicer looks out at you. \"People used to send flowers after a broadcast. Nobody ever sent me something like this. Thank you.\"" ]
  },
  key: {
    "Charme": "\"Charme! My whole act. Borrow, take, and then simply — take over.\" A wink. \"Professionally.\"",
    "Love Shot": "\"Love Shot. I make your own Hero hit you, and you thank me for the show. That's commentary in a card.\"",
    "Fans in High Positions": "\"Fans in High Positions.\" A wry little laugh. \"Everybody needs a few. Thank you, darling.\"",
    "Live Show": "\"Live Show. I look at your hand and rearrange it while you watch. Never say 'she plays a card'. She produces it.\""
  },
  hero: {
    "Cute Starlet Megu": "\"Megu! Center stage, two encores a turn. She's who I wanted to be at eleven.\"",
    "Lilly, the Charming Infiltrator": "\"Lilly. Charming, a little light-fingered, and she draws a card for every theft. I relate. Don't quote me.\"",
    "Gabby, the Boarding Broad": "\"Gabby. Takes a hit, takes your gold. She's what happens when the charm runs out.\""
  }
});

G("ashdown", {
  tiers: {
    low: [ "\"Thank you, Mr. Vance. An everyday print. The most honest object in the game; nobody has ever lied about what one is worth.\"",
      "\"How kind.\" She labels it in pencil before she has even finished saying it. Habit. \"Thank you.\"" ],
    mid: [ "\"That's a handsome copy. It will go in a sleeve, not a tin. Some things deserve better than my filing.\"",
      "\"A gift from a student. I'm told that's allowed. It feels a bit like being handed a find. Thank you.\"" ],
    high: [ "\"This is too much, Mr. Vance.\" She doesn't give it back. \"I'll catalog it properly. Provenance: a first-year, freely given. That's a good provenance.\"" ],
    top: [ "\"I—\" The sentence breaks off. \"One doesn't expect to hold some things. Thank you. I'll keep it somewhere safe. Somewhere locked.\"" ]
  },
  key: {
    "Earth-Shattering Hammer, Relic of Deri": "\"The Hammer of Deri. It knocks something loose wherever it lands. Every relic in my deck changes what an ordinary blow means. This one most of all.\"",
    "The Sun Sword": "\"The Sun Sword. Whatever it touches burns for good. I find that rather honest, for a weapon.\"",
    "Cool Repair": "\"Cool Repair. Broken relics, put straight back on. If only fieldwork were so obliging.\"",
    "Legendary Sword of a Barbarian King": "\"The Barbarian King's sword. It brings its own spirit when it swings. Whoever made that card had thought about what a sword remembers.\""
  },
  hero: {
    "Legendary Explorer Dajan": "\"Dajan.\" A rare, unguarded smile. \"He spends his whole turn shopping for relics. I've been told it's a portrait.\"",
    "Xiong, the Bamboo Guardian": "\"Xiong. He takes a card from either discard pile when he wins a fight. A decent archaeologist, in his way.\"",
    "Taio, the Sun Fencer": "\"Taio, the Sun Fencer. Stronger for everything he carries. Fieldwork, essentially.\""
  }
});

G("helical", {
  tiers: {
    low: [ "\"Thank you, Mr. Vance. That is very kind.\" He holds it to the lamp out of habit, as if checking a projection. \"A good, honest print.\"",
      "\"How thoughtful. I shall keep it on the bench, where the equipment can see it. They respond to courtesy.\"" ],
    mid: [ "\"Forgive me — I was about to say you shouldn't have. You should. It's lovely. Thank you.\"",
      "\"A very handsome copy. The holo-tables render the foil badly, you know. I apologize to it on their behalf.\"" ],
    high: [ "\"Mr. Vance, this is too generous.\" He takes off his glasses, then puts them back on. \"Thank you. I'll keep it somewhere that doesn't flicker.\"" ],
    top: [ "\"I—\" The sentence stops short, the way his sentences do near certain subjects. \"Thank you. I will look after it better than I have looked after most things.\"" ]
  },
  key: {
    "Future Tech Organnon": "\"The Organnon. When it goes off, the whole table clears. The hologram for that took me eleven nights. Thank you.\"",
    "Future Tech Battery": "\"A Battery. Cheaper for every copy that came before it. Like most good engineering.\"",
    "Iterative Testing": "\"Iterative Testing.\" A tired, real smile. \"The only honest card about my profession.\"",
    "Misfire": "\"Misfire. Forgive me — I find it very funny. Nobody else does.\""
  },
  hero: {
    "Visionary Genius Heinz": "\"Heinz. A genius with two Inventing and no sense of proportion. I've worked with him. Several of him.\"",
    "Future Tech Gunslinger Riffel": "\"Riffel. Equips the same tool again and again until it works. That isn't a gunslinger. That's a technician.\"",
    "Don Quisto, the Gold Seeker": "\"Don Quisto, the Gold Seeker. Hopeful, and usually wrong. I'm fond of him.\""
  }
});

// ════════════════ Stadt (Port Mulligan) ════════════════

G("josie", {
  tiers: {
    low: [ "\"A card, for the woman behind the bar.\" She tucks it behind the till. \"Thanks, uphill kid.\"",
      "\"Not too shiny. Good. The shiny ones start arguments at my back table.\" A pause. \"Thanks.\"" ],
    mid: [ "\"That's a pretty one.\" She wipes her hands before she touches it. \"First ginger beer's on me. Second one too.\"",
      "\"You gave a bartender a card. Most people bring me a sob story. Thanks, uphill kid.\"" ],
    high: [ "\"Put that away before somebody sees it.\" She takes it anyway, quick and careful, and it disappears under the counter. \"Thank you. Don't make it a habit.\"" ],
    top: [ "\"Kid.\" She stops polishing the glass. \"I know exactly what that is. You shouldn't be handing it to anybody.\" A long silence she doesn't fill. \"...Thank you.\"" ]
  },
  key: {
    "Elixir of Immortality": "\"The Elixir. It sits on the bar, and the moment you think you've won, somebody stands back up.\" Dry: \"Every bartender's dream.\"",
    "Beer": "\"Beer. Of course it's Beer. Washes off whatever you did to me. Cheers.\"",
    "Biomancy": "\"Biomancy. Every bottle I open leaves a little friend behind. Keeps the bar busy.\"",
    "The Brewer's Blade": "\"The Brewer's Blade. Swing, pour, swing. That's a Friday night.\""
  },
  hero: {
    "Sparrow, the Bumbling Buffoon": "\"Sparrow. Looks like a fool, hard to hit. Like most of my regulars.\"",
    "Xiong, the Bamboo Guardian": "\"Xiong. Does the heavy lifting. Somebody has to.\"",
    "Pes'zet, the Plague Bringer": "\"Pes'zet.\" She turns it face-down on the bar for a second, then face-up again. \"Old friend. Thanks.\""
  }
});

G("dex", {
  tiers: {
    low: [ "\"Near mint.\" He checks the corners without meaning to. \"I'd give you two for it, and you're giving it me for nothing. Kids.\" He keeps it.",
      "\"Thanks, son. Goes in the forty, not the binder. That's where cards earn their keep.\"" ],
    mid: [ "\"Nice copy. Clean edges.\" A grunt that might be a thank-you. \"You'd get store credit for this, you know. ...Appreciated.\"",
      "\"Don't tell me what it cost you. Thanks. Bacon roll's on me Saturday.\"" ],
    high: [ "\"Son, I'd name you a price on that, and it'd be a good one.\" He doesn't. \"So I'm going to say thank you instead, which costs me more.\"" ],
    top: [ "\"I've had maybe three of these across my counter in ten years.\" He holds it like it's hot. \"What's it worth? Depends who's asking. Nobody's asking. Thank you.\"" ]
  },
  key: {
    "Steam Dwarf Exterminator": "\"Exterminator. Grows on every discard, shoots for its own health. Old shop favorite. Thanks.\"",
    "Steam Dwarf Miner": "\"Miner. Draws for every block of health. Pays his rent in cards.\"",
    "Steam Dwarf Dragon Pilot": "\"Dragon Pilot! Fires on every discard, three a turn. Back in my day you didn't need more deck than that.\"",
    "Glass of Marbles": "\"Glass of Marbles. Throw it away, draw two. Best trade in the shop.\""
  },
  hero: {
    "Layn, Defender of Deri": "\"Layn. Makes the little guys start sturdy. A decent shopkeeper, for a Hero.\"",
    "Cute Nerd Magenta": "\"Magenta. Discards for a living. My kind of Hero.\"",
    "Alice, the Puppeteer Girl": "\"Alice counts the crowd. I count the till. Same job.\""
  }
});

G("mika", {
  tiers: {
    low: [ "\"Mm. For me?\" She props her chin on the counter. \"It goes under the till with the good stuff. That's the special shelf.\"",
      "\"Nice. I'd have sold you that for a smile, and you gave me one for free. Thanks.\"" ],
    mid: [ "\"Ooh, sparkly.\" Half-lidded, but she's looking properly. \"That's going in a comic. You, handing it over. Very heroic.\"",
      "\"Nice one. Dex'll want to price it. I'm not telling Dex.\"" ],
    high: [ "\"Wait.\" She wakes up all at once. \"That's a real one. You're giving that to the girl on the stool?\" A slow smile. \"...Okay. Thanks.\"" ],
    top: [ "\"Huh.\" She doesn't drawl it. \"People leave the island with things like this. They don't give them to me.\" She holds it a while. \"I'm keeping it. And you're a regular now. No take-backs.\"" ]
  },
  key: {
    "Sparkfly Queen": "\"The Queen.\" A sleepy grin. \"Every turn she tells you what to hand over, and you hand it over. Like a shop, but backwards.\"",
    "Hive's Crown": "\"Hive's Crown. One little Sparkfly gets a promotion. Good things happen to the ones that stick around.\"",
    "Sparkfly Attendant": "\"The Attendant. Nobody touches the Queen while it's standing. Everybody needs a bouncer.\""
  },
  hero: {
    "Enigma, the Seller of Secrets": "\"Enigma. Looks at your top five and takes the best one. Basically me, with gossip.\"",
    "Lilly, the Charming Infiltrator": "\"Lilly. Draws a card every time she takes one. Don't tell Dex she's my favorite.\"",
    "Alice, the Puppeteer Girl": "\"Alice. Counts everybody who stayed. I like her.\""
  }
});

// ════════════════ Gäste von North Crown ════════════════

G("isolde", {
  tiers: {
    low: [ "\"A gift.\" She bows, slightly. \"North Crown thanks you. I thank you. In that order, officially.\"",
      "\"You give a card to a rival school's captain. Either it is courtesy or it is strategy. I choose to believe courtesy. Thank you.\"" ],
    mid: [ "\"A fine copy.\" One corner of her mouth moves. \"Acceptable.\"",
      "\"You have chosen a card I play. So you have read my games. I am flattered, which I dislike. Thank you.\"" ],
    high: [ "\"This is a considerable thing.\" She bows properly, from the waist. \"I will write to you about it. In ink. That is how we thank people at North Crown.\"" ],
    top: [ "\"I do not know the custom here for a gift of this weight.\" She holds it in both hands. \"At home it would be answered with a promise. Then you have one. Ask me for it when you need it.\"" ]
  },
  key: {
    "Skeleton Death Knight": "\"The Death Knight. It stops your Hero until the end of your next turn. A parry that lasts.\"",
    "Loyal Bone Dog": "\"The Bone Dog.\" Something in her face softens. \"It brings back what has just fallen. Loyalty that does not stay dead. Thank you.\"",
    "Necromancy": "\"Necromancy. Nothing in my deck stays dead. It is not a trick. It is a philosophy.\"",
    "Rain of Arrows": "\"Rain of Arrows. The whole army, counted and sent. Thank you.\""
  },
  hero: {
    "Vacarn, the Dark Goblin Necromancer": "\"Vacarn. The frailest thing on my side, and the reason it is fast. Every captain knows that feeling.\"",
    "Cute Nerd Magenta": "\"Magenta. She fills the discard pile so the dead have somewhere to rise from. Quietly indispensable.\"",
    "Alice, the Puppeteer Girl": "\"Alice. She counts those who have stayed. I respect a Hero who values those who stay.\""
  }
});

G("rex", {
  tiers: {
    low: [ "\"A card? From Best_Tarleinn? I'm framing it. Next to the dartboard.\" He grins. \"Kidding. Respect.\"",
      "\"Free card, ez. ...Wait, actually free? No catch? Okay. Respect.\"" ],
    mid: [ "\"Yo, that's clean. You trying to soften me up before the rematch? Won't work.\" It's working a little. \"Thanks, man.\"",
      "\"That foil's nasty. Like, good nasty. I'm telling Cap you gave me a card, and you're still getting lit up next game.\"" ],
    high: [ "\"No shot.\" He goes very quiet and very focused, the way he does in a close game. \"That's a real card. Okay. I owe you one. Don't tell anybody I said that.\"" ],
    top: [ "\"Bro.\" No trash talk at all, which is new. \"I've seen these on streams. I didn't think they were real.\" He holds it in both hands. \"Respect. Real respect.\"" ]
  },
  key: {
    "Chain Lightning": "\"Chain Lightning! Three bolts, Heroes first. I count to lethal, you count to sad. Ez.\"",
    "Golden Ankh": "\"An Ankh. One more Sol Rym, one more Chain. You're feeding the storm, man.\"",
    "Renewable Energy": "\"Renewable Energy. Shuffles the Chains back in. Infinite lightning, basically. Thanks!\"",
    "Snow Cannon": "\"Snow Cannon. Freeze your caster, I zap. Nobody likes playing against it. I love it.\""
  },
  hero: {
    "Sol Rym, the Thunder Djinn": "\"Sol Rym! One action a turn, and the action is lightning. Best Hero in the game. Don't argue.\"",
    "Fiona, the Princess of Blackport": "\"Fiona gets paid every time she gets hurt. Honestly? Relatable.\"",
    "Nicolas, the Hidden Alchemist": "\"Nicolas. Potions in the main deck. He's the guy carrying the snacks.\""
  }
});

})();
