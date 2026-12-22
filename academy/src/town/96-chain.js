<script>/* 96-chain.js */
// TAUSCHKETTE „THE FIRST OPEN“ (Runde 7, Agent „Post“): eine Tauschkette wie in Zelda, zwölf Glieder über bestehende Figuren der
// Stadt und einen Mitschüler (keine neuen Figuren, keine Figuren anderer Agenten dieser Runde als Pflichtglied). Jedes Glied ist eine
// kleine Szene mit Kartenspiel-Bezug, bringt eine Karte aus dem Deck bzw. Umfeld der Figur (Tabelle JOB) und einen Hinweis auf die
// nächste Figur (auch im Text des Gegenstands, Pockets › Bag). Die Kette erzählt nebenbei eine Geschichte: Die Siegerin des ersten
// Island Open hat ihren Preis nie abgeholt. Ende: Old Tamsin bekommt den versiegelten Umschlag; Rowan erhält den Preis, „Champion,
// the Stormbringer“, Gathering Storm, Chain Lightning, Bottled Lightning, Kazena als Stained Rare (fünf Karten), die Champion's Medal (einmalig), den Sleeve „stormdraw“ und viel Zuneigung (Tamsin +5, Sal +3).
// Das erste Island Open (vor fünfzig Jahren) war ein RUMMY-Turnier mit gewöhnlichen Karten: Das Spiel ist höchstens dreißig Jahre alt
// (writing/README.md), Tamsin hat es nie gespielt. Die Sturmkarten hat der alte Bürgermeister später dazugelegt, als das Open auf das Spiel umstieg.
//   1 Luz (gibt für eine übrige Foil-Kopie ab Uncommon) → Swirl Marble      7 Cas (Honey Cough Drops) → Midnight Tape
//   2 Wynn, Arcade-Preistheke (Swirl Marble) → Trex Plush                    8 Ox, Fischmarkt (Midnight Tape) → Auction Gavel
//   3 Leo (Trex Plush) → Fan Card                                             9 Bürgermeister Pelletier (Auction Gavel) → First Open Program
//   4 Gus, Coin-Op Cove (Fan Card) → Holo-Pod Token                           10 Greta Holm (First Open Program) → Finals Photograph
//   5 der Pfandleiher (Holo-Pod Token) → Stopped Pocket Watch                 11 Sal, Barbier (Finals Photograph) → Sealed Prize Envelope
//   6 Dr. Aydın, Chemist (Stopped Pocket Watch) → Honey Cough Drops           12 Old Tamsin, Hafenbank (Sealed Prize Envelope) → Preis
// Start: ab Tag 5 bei Luz („What are you collecting these days?“), wenn Rowan sie kennt. Jedes Glied ist eine Gesprächsoption bei
// der Figur (99-talk-route.js, STORY.talkExtra), sichtbar, solange Rowan den passenden Gegenstand hat; also nur zu deren Zeiten.
// VARS: chain (erledigte Glieder 0–12). FLAGS: chain_done. GEGENSTÄNDE (sprites-items.js): Swirl Marble, Trex Plush, Fan Card,
//   Holo-Pod Token, Stopped Pocket Watch, Honey Cough Drops, Midnight Tape, Auction Gavel, First Open Program, Finals Photograph,
//   Sealed Prize Envelope, Champion's Medal.
(function (world, scene) {
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text }), N = (text) => ({ text });
const STEP = (s) => (s.vars || {}).chain || 0;
const HAS = (it) => (s) => ((s.items || {})[it] || 0) > 0;
const CARD = (names, id) => STORY.reward.card(names, { table: "JOB", from: id });
const ITEMS = ["Swirl Marble", "Trex Plush", "Fan Card", "Holo-Pod Token", "Stopped Pocket Watch", "Honey Cough Drops", "Midnight Tape", "Auction Gavel",
  "First Open Program", "Finals Photograph", "Sealed Prize Envelope"];
// Ein Glied: Gegenstand abgeben (außer Glied 1), neuen bekommen, Karte, Zähler
const SWAP = (k, id, cards) => [
  ...(k > 1 ? [{ item: ITEMS[k - 2], n: -1 }] : []),
  ...(k <= ITEMS.length ? [{ item: ITEMS[k - 1] }] : []),
  CARD(cards, id),
  { run: (s) => { s.vars.chain = Math.max(s.vars.chain || 0, k); } },
  { time: 10 }
];

// 1 — Luz: eine übrige Foil-Kopie (Uncommon oder besser) für ihre beste Murmel
const foil = (s) => { const T = STORY.trade; if (!T || !T.spare) return null; const R = ["uncommon", "rare", "prismatic", "super", "spectral"];
  let best = null; for (const n of Object.keys(s.owned || {})) { const sp = T.spare(s, n).by; for (const r of R) if (sp[r] > 0) { const i = R.indexOf(r); if (!best || i < best[2] || (i === best[2] && n < best[0])) best = [n, r, i]; break; } }
  return best; };
scene("chain_1", { steps: [
  ME("\"What are you collecting these days?\""),
  SAY("luz", "\"Shiny ones! Foils! Anything that sparkles!\" She fans her binder open: glitter stickers, gold borders, a Golden Ladybug in a sleeve with a heart drawn on it."),
  SAY("luz", "\"Leo says shiny doesn't win games. Leo's deck can't even summon its own monsters, so.\" She pulls a glass marble out of her pocket, twisted inside with gold and blue. \"I'd trade my best marble for a foil. Any foil. Even a bad one.\""),
  LEARN("luz_4"),
  { prompt: "", choice: [
    { text: "Give her a spare foil from your binder.", when: (s) => !!foil(s), steps: [
      { run: (s) => { const f = foil(s); s.vars.ch_card = f[0]; s.vars.ch_rar = f[1];
        if (!s.owned || !s.deck) { const b = STORY.cardGift.build(s); if (!s.owned) s.owned = b.owned; if (!s.deck) s.deck = b.deck; }
        const o = s.owned[f[0]] = s.owned[f[0]] || {}; o[f[1]] = Math.max(0, (o[f[1]] || 0) - 1); if (!o[f[1]]) delete o[f[1]]; if (!Object.keys(o).length) delete s.owned[f[0]];
        if (s.collection && s.collection[f[0]]) { s.collection[f[0]]--; if (!s.collection[f[0]]) delete s.collection[f[0]]; } } },
      { text: (s) => "You find a copy your decks don't need: " + s.vars.ch_card + ", " + (STORY.trade ? STORY.trade.LBL[s.vars.ch_rar] : s.vars.ch_rar) + ". Luz holds it up to the sun and turns it until the foil throws a rainbow on your nose." },
      SAY("luz", "\"Deal! Deal deal deal.\" The marble drops into your palm, still warm from her pocket."),
      SAY("luz", "\"Wynn at the arcade lost a marble out of his big jar. The one that's like the card, Glass of Marbles. He's been sad about it for a YEAR. Tuesday to Saturday, afternoons, at the prize counter.\""),
      { run: (s) => { delete s.vars.ch_card; delete s.vars.ch_rar; } },
      ...SWAP(1, "luz", ["Golden Ladybug", "Shiny Slime", "Shooting Star", "Magic Topaz", "Cute Crown"]),
      AFF("luz", 1, "Gave her a foil") ] },
    { text: "\"I haven't got a spare foil right now.\"", steps: [ME("\"I haven't got a spare foil right now.\""),
      SAY("luz", "\"Then get one! Packs have them. Not every pack. Most packs. Some packs.\" She pockets the marble. \"It's not going anywhere. Well. It might.\"")] }
  ] }
] });
// 2 — Wynn
scene("chain_2", { steps: [
  ME("\"Is this the marble you've been missing?\""),
  SAY("wynn", "\"That's...\" He pushes his taped glasses up. \"That's a gold-and-blue swirl. The Glass of Marbles jar has been one short since a kid tried to win it by eating it. Don't ask.\""),
  SAY("wynn", "\"It's like the card. Glass of Marbles only works if the jar's full. If the jar's not full, the card's a lie, and the whole prize counter is a lie.\" He drops it in. The jar is full. He breathes out."),
  SAY("wynn", "\"Officially I trade plush for trinkets. Unofficially...\" He opens the claw machine with a key. \"This Trex has been stuck behind the crane arm for months. Nobody can win it. I can take it out. Leo Ruiz has tried forty times. Gigantisaur King Trex is his whole personality.\""),
  LEARN("wynn_3"),
  ...SWAP(2, "wynn", ["Glass of Marbles", "Lovely Teddy", "Cute Annoyance Mini", "Weird Doll", "Capture Net"])
] });
// 3 — Leo
scene("chain_3", { steps: [
  ME("\"Somebody told me you've been trying to win this.\""),
  SAY("leo", "\"THE TREX!\" Leo makes a sound only dogs should hear. \"Forty-one tries! Forty-one! Luz said you'd — she said a boy from the Academy — is it for me? It's for me.\""),
  SAY("leo", "\"I've got the real King Trex in my deck but I can never summon him, he costs too much, he just sits in my hand looking at me. This one I can hold.\""),
  N("He tears a page out of the back of his binder: a card he has drawn himself on cereal-box cardboard, in four colors of felt pen. GIGANTISAUR KING TREX, LEO EDITION. Attack: ALL OF IT."),
  SAY("leo", "\"Fair trade. It's my best one. Gus at the arcade pins drawings over the counter. He said mine were 'not tournament legal but spiritually correct'.\""),
  LEARN("leo_deck"),
  ...SWAP(3, "leo", ["Gigantisaur Stomp", "Gigantisaur King Trex", "Strong Ox Headbutt", "Field Cannon"]),
  AFF("leo", 1, "Brought him the Trex")
] });
// 4 — Gus
scene("chain_4", { steps: [
  ME("\"Leo says you collect fan cards.\""),
  SAY("gus", "\"Spiritually correct.\" He holds the cardboard at arm's length, then pins it above the counter between two first-edition cards in a frame. \"Attack: ALL OF IT. Kid gets it. That's how we played in the beta. Before anybody knew what a combo was.\""),
  SAY("gus", "\"First generation, we played on holo-pods. Big rattling cabinets, one token a game.\" He digs in a jar behind the counter and holds one up: brass, PLAY on one side, worn smooth on the other. \"Last one I've got. Trade you for the kid's drawing.\""),
  SAY("gus", "\"The old man at the pawn shop has a frame with every token from the first pods except one. This one. He's never asked. He'd die before he asked.\""),
  LEARN("gus_1"),
  ...SWAP(4, "gus", ["Fireball", "Burning Finger", "Explosion", "Critical Strike", "Storm Ring"])
] });
// 5 — der Pfandleiher
scene("chain_5", { steps: [
  ME("\"I hear you've got a frame with one token missing.\""),
  N("The Proprietor screws the loupe into his eye and looks at the token for a long, long time. Then he looks at you for longer."),
  SAY("proprietor", "\"Pod forty-one. The arcade on the old pier, before the storm took it.\" He sets it in the last empty hole of a velvet frame behind the counter, and the frame is complete. Nobody says anything for a while."),
  SAY("proprietor", "\"I don't pay for things that complete a set. It is vulgar.\" He opens a drawer instead. \"A silver pocket watch. It stopped at twelve minutes to four and it has not run since. I would not sell it. I am not selling it. I am trading it, which is a different word.\""),
  SAY("proprietor", "\"The chemist, Dr. Aydın, has been asking about a watch movement of exactly this size for eleven years. He thinks I have not noticed.\""),
  LEARN("proprietor_habit"),
  ...SWAP(5, "proprietor", ["Mystery Box", "Treasure Chest", "Mimic", "Play Money"])
] });
// 6 — Dr. Aydın
scene("chain_6", { steps: [
  ME("\"The man at the pawn shop thought you'd want this.\""),
  SAY("yusuf", "\"Twelve minutes to four.\" He opens the back with a fingernail and peers in through his reading glasses. \"Precisely. A watch that stops at a precise time is more honest than one that runs a little slow. I respect it.\""),
  SAY("yusuf", "\"This movement will go in my barometer. Do not ask me how. It is a precise answer to an imprecise question.\" He is already reaching for a screwdriver."),
  SAY("yusuf", "\"Now. A favor in return.\" He takes a paper twist of amber drops from a jar. \"Honey, lemon, eucalyptus. The infirmary order for a boy at the Academy with a microphone and no voice went missing. Take these to him. Abernathy. He talks for a living and he has stopped.\""),
  LEARN("yusuf_1"),
  ...SWAP(6, "yusuf", ["Healing Potion", "Elixir of Recovery", "Life Serum", "Meditation", "Alchemic Journal"])
] });
// 7 — Cas (Mitschüler)
scene("chain_7", { steps: [
  ME("\"Dr. Aydın sent these. For your voice.\""),
  SAY("cas", "\"And... Vance... comes... through... in the final minute.\" It is a whisper, but it is still a broadcast. He takes two drops at once. \"Thank... you.\""),
  // Was Cas heiser geredet hat, richtet sich nach dem Kalender (Tauschkette ab Tag 5; Practice Night Tag 16, Freshman Cup Tag 19–20,
  // erste Friday Night Draft Tag 26 abends).
  N((s) => "He waits. Without the microphone voice, every word costs him something, and he pays it carefully: \"I... " + (
    s.day >= 27 ? "talked... through... the whole... Friday draft. All six... tables. At once."
    : s.day >= 20 ? "talked... through... the whole... Freshman Cup. Every... table. At once."
    : s.day >= 17 ? "talked... through... the whole... practice night. Every... table. At once."
    : "read out... the whole... ladder board. All hundred... and forty-four... names. Twice.") + "\""),
  { prompt: "", choice: [
    { text: "Wait for him to finish.", steps: [N("You wait. He finishes. It takes a while, and it is worth it."), LEARN("cas_like_5"), AFF("cas", 2, "Let him finish his words")] },
    { text: "\"Don't talk. Write it down.\"", steps: [ME("\"Don't talk. Write it down.\""), N("He nods, grateful, and writes it down."), AFF("cas", 1, "Brought him his cough drops")] }
  ] },
  SAY("cas", "\"Here.\" A cassette, labeled CHURCH, 1 A.M., ROOM TONE. \"Recorded... silence. For my broadcasts. It isn't... silence. Somebody plays... the piano. At one in the morning. Very well. I can't use it. It's... too good. It feels like... stealing.\""),
  SAY("cas", "\"At the end... you hear... a bell. The fish auction bell. Whoever plays... goes to the fish market... straight after.\""),
  LEARN("cas_7"),
  ...SWAP(7, "cas", ["Whale Race Boat", "Frog Race Boat", "Navigation", "Snake Race Boat"])
] });
// 8 — Ox
scene("chain_8", { steps: [
  ME("\"Somebody recorded this in the church at one in the morning. Then there's an auction bell.\""),
  N("Ox listens to ten seconds of it on the little tape player Cas lent you. His face goes the color of a boiled crab, from the neck up."),
  SAY("tomasz", "\"That is a GULL. That is a gull on the organ. Everybody knows gulls get into the church. Give me that.\" He pockets the tape. He doesn't give it back. He doesn't deny it again either."),
  SAY("tomasz", "\"You want something for it. Everybody wants something. FINE.\" He takes an old gavel from under the counter, the handle polished black. \"Twenty-five years of going, going, gone. They gave me a new one. You know the card? Bill, the Angry Auctioneer? That's me. I've been told.\""),
  SAY("tomasz", "\"The Mayor wants this gavel for his Swap Cup. Every year he asks. Every year I say no. You take it to him. Then I didn't say yes.\""),
  LEARN("tomasz_1"),
  ...SWAP(8, "tomasz", ["Bill, the Angry Auctioneer", "Market Crash", "Teal Fishing Rod", "Strong Ox Headbutt"])
] });
// 9 — Bürgermeister Pelletier
scene("chain_9", { steps: [
  ME("\"Ox sent you his old gavel. For the Swap Cup.\""),
  SAY("augustin", "\"THE gavel!\" He bangs it once on the nearest table, which is not his. \"Going, going! A historic object for a historic occasion! Every Swap Cup from now on will be opened with this! Photograph!\""),
  N("There is a photograph. You are in it. So is the gavel, held aloft."),
  SAY("augustin", "\"I must give you something in return, as is proper. From the town hall archive, the very first Island Open program! Fifty years old! They played rummy, then; the game came later and took over the name.\""),
  SAY("augustin", "\"I was going to read from it at this year's Open, but it's a sad story, really. The champion never collected her prize.\""),
  SAY("augustin", "\"The photographs that day were taken by young Margarethe Holm. Her very first commission! She'll want it. Holm Photographic, on the harbor. Tell her the mayor sends his regards.\""),
  LEARN("augustin_2"),
  ...SWAP(9, "augustin", ["Field Standard", "Performance", "Live Show", "Cute Camera"])
] });
// 10 — Greta
scene("chain_10", { steps: [
  ME("\"The Mayor says you took the photographs at the first Island Open.\""),
  SAY("greta", "\"PHOTOGRAPHS, HOLM.\" She reads the credit on the back of the program and something in her face goes very far away. \"I was twenty-two. I had one roll of film and a borrowed camera and I was terrified of the flash.\""),
  SAY("greta", "\"I've never had a copy of this program. Thank you.\" She goes into the back without another word and comes out with a print still smelling of fixer. \"From the negative. The final. Best photograph I took that year, and nobody ever bought one.\""),
  N("Two players at one table, a crowd in the dark behind them. One deck of ordinary cards between them. The winner is a woman in a sailor's jersey, with tattoos down to her fingers, and on the back of her chair sits a gull."),
  SAY("greta", "\"The judge, there in the corner, with all that hair? Salvatore Benedetti. The barber. He had hair, then. Ask him about the prize. He always went quiet when anybody asked about the prize.\""),
  ...SWAP(10, "greta", ["Cute Camera", "Pillar of Light", "Reflection", "Arcane Eyes"])
] });
// 11 — Sal
scene("chain_11", { steps: [
  ME("\"Greta Holm says you judged this final.\""),
  N("Sal takes the photograph to the window. The opera on the record player goes on alone for a while."),
  SAY("sal", "\"Best game of rummy I ever watched. There was a storm over the harbor, the shutters banging, half the lamps out. She was a mile behind. And she won it on the last draw.\" He taps the gull. \"She played with that bird on her chair the whole time. Nobody dared say a word.\""),
  SAY("sal", "\"She sailed the next morning, before the prize-giving. Signed on a tanker. The captain wouldn't wait.\""),
  SAY("sal", "\"The old mayor gave me the prize to keep for her, sealed. Twenty years later, when the Open changed over to your game, he borrowed it back, put something in and sealed it again. He never told me what.\""),
  SAY("sal", "\"Fifty years, more or less, it's been in this drawer.\" He takes it out: yellowed paper, red wax, FOR THE CHAMPION, TO BE COLLECTED IN PERSON."),
  SAY("sal", "\"She came back in the end. They always do. I should have walked it down to the harbor that same day, and I was ashamed I hadn't written, and then it was next year, and next year. Now I say it's my knees.\""),
  SAY("sal", "\"You take it.\" He puts the envelope in your hands. \"Look on the benches.\" He looks at the photograph again, at the gull. \"Funny. Bird like that. You'd think there was only one on the island.\""),
  LEARN("sal_1"),
  ...SWAP(11, "sal", ["Challenge", "The Egg of God", "Suspicious Monster", "Harpyformer Choir"]),
  AFF("sal", 1, "Carried the photograph to him")
] });
// 12 — Old Tamsin: das Ende
scene("chain_12", { steps: [
  ME("\"Tamsin? I think this is yours. It's been waiting fifty years.\""),
  N("Old Tamsin looks at the envelope for a long time. The Admiral looks at it too, from her shoulder, and then at you, with one hard yellow eye."),
  SAY("tamsin", "\"Collected in person.\" Her laugh is mostly pipe smoke. \"That old fool Sal. Kept it, did he? I've sat on this bench every day for years. He could have asked.\""),
  SAY("tamsin", "\"I won that tournament, boy. Rummy, fifty-two cards, before anybody dreamed up your game. Last draw. A storm on the shutters and a gull on my chair.\""),
  SAY("tamsin", "\"And at five the next morning I was on a tanker for Valparaíso because the captain said he wouldn't wait, and he didn't. Everybody here thinks that's one of my stories.\""),
  N("She breaks the wax with a tattooed thumb. Inside, wrapped in tissue gone the color of tea: a brass medal with a lightning bolt on it, and a little stack of five cards in stiff old sleeves, held together with a perished rubber band. On top, a note in an old man's hand: THE GAME HAS CHANGED. THE CHAMPION HASN'T."),
  SAY("tamsin", "\"Well, that's not rummy.\" She squints. \"That's your game. The old mayor's doing. First prints, every one, by the look of the corners, and he picked storms. He remembered the weather, then.\""),
  N("She fans them so the light runs across them, stained like old church glass. None of them looks like anything you've seen in a pack."),
  SAY("tamsin", "\"I've got the Admiral and a bench. You've got a deck called a storm. Don't argue.\""),
  { item: "Sealed Prize Envelope", n: -1 },
  // Spielgestalter 6.12.2026: am Ende der Kette ein Stapel aus fünf Stained Rares (alle mit Motiv-Maske, data/subject-masks.json)
  { cards: [["Champion, the Stormbringer", 1, "stained"], ["Gathering Storm", 1, "stained"], ["Chain Lightning", 1, "stained"], ["Bottled Lightning", 1, "stained"], ["Kazena, the Storming Rebel", 1, "stained"]], from: "tamsin" },
  N("Then she leans forward and hangs the medal round your neck herself, ribbon and all, as if there were a crowd. The Admiral screams once, approvingly."),
  { item: "Champion's Medal" },
  { run: (s) => { try { if (window.PPSleeveBox) window.PPSleeveBox.give("stormdraw"); } catch (e) {} } },
  N("Folded in the bottom of the envelope, never used: a card sleeve printed with a storm cloud, Stormdraw, made for a champion who never came to collect it."),
  SAY("tamsin", "\"Now go and tell Sal. And tell him all my stories are true. Every one.\""),
  { run: (s) => { s.vars.chain = 12; } }, { flag: "chain_done" },
  AFF("tamsin", 5, "Brought her the prize she never collected"), AFF("sal", 3, "Found the champion at last"),
  LEARN("tamsin_3", "tamsin_4"),
  NOTE("tamsin", "She won the first Island Open, at rummy, on the last draw, with a gull on her chair, and shipped out the next morning. You brought her the prize, fifty years late; she gave it to you."),
  NOTE("sal", "He judged the first Island Open and kept the champion's prize in his drawer for fifty years, until you carried it to Old Tamsin."),
  { time: 20 }
] });

// Gesprächsoptionen (99-talk-route.js, STORY.talkExtra)
const LINKS = [
  ["luz", 1, "\"What are you collecting these days?\"", (s) => (s.day || 1) >= 5],
  ["wynn", 2, "Show Wynn the Swirl Marble."], ["leo", 3, "Show Leo the Trex Plush."], ["gus", 4, "Show Gus the Fan Card."],
  ["proprietor", 5, "Show him the Holo-Pod Token."], ["yusuf", 6, "Show him the Stopped Pocket Watch."], ["cas", 7, "Give Cas the Honey Cough Drops."],
  ["tomasz", 8, "Play Ox the Midnight Tape."], ["augustin", 9, "Present the Auction Gavel."], ["greta", 10, "Show Greta the First Open Program."],
  ["sal", 11, "Show Sal the Finals Photograph."], ["tamsin", 12, "Give Tamsin the Sealed Prize Envelope."],
];
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => LINKS.filter(l => l[0] === id).map(([who, k, text, extra]) => ({ text, hint: "Trade",
  when: (s) => STEP(s) === k - 1 && (k === 1 ? (!extra || extra(s)) : HAS(ITEMS[k - 2])(s)), steps: [{ scene: "chain_" + k }] })));
STORY.chain = { ITEMS, LINKS, step: STEP };
})(defineWorld, defineScene);
</script>
