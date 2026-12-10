// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// JOBS AM SCHWARZEN BRETT, Teil 3: der tiefe Fundus an EINMALIGEN Stadt-Aufträgen (Spielgestalter 6.12.2026: „einmal erledigte
// Stadt-Quests nicht wiederholen … deutlich tieferer Fundus“, „Jobs sollten auch Packs, mehrere Karten, Kleidung, Sleeves, Geschenke
// … als Belohnungen liefern“). System: 96-jobs.js (EINMAL-REGEL im Kopf). Diese Datei lädt nach 96-jobs_b.js; 96-jobs_d.js (Hafen,
// Werft, Felder, Außenkarten, Präfix d_) gehört einem anderen Teil.
//
// Alle Aufträge hier: grüne Zettel (Stadt; Campus-Brett und Aushang am Markt), außer den zwei gelben am Campus-Rand. Jeder ist nach
// dem Erledigen für immer weg (kein shift/repeat). Jeder zahlt SC + IMMER mindestens eine thematische Karte (J.PAY → STORY.reward.card)
// + abwechselnd weitere Belohnungen über give (95-rewards.js R.give: Booster, mehrere Karten, Bulk, Sleeves, Geschenke/Trinkets,
// Rezepte, Kleidung als Vormerkung). Viele verlangen, dass Rowan den Auftraggeber schon kennt (need met_<id>, needText sagt wen).
// Ketten: der zweite Zettel hängt erst, wenn der erste erledigt ist (up: J.isDone). Ab Tag (from) — je Woche zwei bis drei neue:
//   Tag  3  c_town_register  Petra (Rathaus)        15 SC · Karte + Lilac Index Cards
//   Tag  3  c_hundred_loaves Bram (Bäckerei, früh)   12 SC · Karte + 2 Card Bread + Ginger Biscuits
//   Tag  8  c_sal_spar       Sal (Barbier, Duell)    15 SC · Karte + Signatur-Booster (Sal)
//   Tag  8  c_hesper_post    Hesper (Fernpartie)     12 SC · Karte + Stamped Envelope + Dark Blue Sealing Wax
//   Tag  8  c_lost_bucket    Cati (Campus Store)     12 SC · Karte + Sleeve (zufällig) + Postcard Stamp           [gelb, Campus-Rand]
//   Tag 15  c_coffee_name    Inês (Café)             10 SC · Karte + Espresso Beans + Coffee
//   Tag 15  c_binder_value   Dex (Nachlass-Binder)   20 SC · Karte + Sleeve Dragon's Hoard/Garden of Gold
//   Tag 15  c_day_trippers   Captain Stroud (Steg)   15 SC · Karte + Ferry Ticket                                  [gelb, Campus-Rand]
//   Tag 22  c_found_cards    Dot (Fundsachen)        12 SC · Karte + Evidence Notebook
//   Tag 22  c_house_rule     Maeve (Hausregel)       15 SC · Karte + Twenty-Sided Die + Rezept maeve_spiced_apple
//   Tag 29  c_brass_counters Vigo (Schadensmarken)   20 SC · Karte + 2 Brass Scrap + Bar Iron (Schmiede-Material)
//   Tag 29  c_rules_dispute  Bray (Regelstreit)      12 SC · Karte + Sleeve Heavenly Throne
//   Tag 36  c_deck_homework  Dorrit (Decklisten)     12 SC · Karte + Box of Red Pens + Gold Star Stickers
//   Tag 36  c_fathers_deck   Ezekiel (Duell)         10 SC · Karte + Tall Black Candles + Sleeve Night Watch
//   Tag 43  c_entry_forms    Petra (Kette)           15 SC · Karte + Form in Triplicate + Booster
//   Tag 43  c_market_voice   Merrick (Marktschreier) 18 SC · Karte + 10 Bulk-Karten
//   Tag 50  c_blend_name     Farida (Gewürz)         12 SC · Karte + Dates and Almonds + Rezept farida_spice_rice
//   Tag 50  c_hero_fitting   Tinka (Kostüm)          10 SC · Karte + Kleidung tinka_pin_jacket (Weste unter der Uniform)
//   Tag 57  c_sleeve_match   Aurèle (Sleeves)        15 SC · Karte + 2 Sleeves + Kleidung aurele_scarf (Vormerkung)
//   Tag 57  c_steady_hand    Dr. Aydın (Patient)     12 SC · Karte + Ginger Tea + Signatur-Booster (Yusuf)
//   Tag 64  c_dead_letters   Clementine (Post)       15 SC · Karte + Found Card with Note + Posted Postcard
//   Tag 64  c_photo_match    Bürgermeister (Foto)    20 SC · Karte + Printed Photograph + Booster
//   Tag 71  c_busking        Ola (Straßenmusik)      10 SC · Karte + 4 SC Hut + Sleeve Rain Singer + Honey Cough Drops
//   Tag 71  c_flavor_cards   Xavi (Eis)              10 SC · Karte + Shave Ice + Rezept xavi_salt_fig
//   Tag 78  c_guestbook      Elowen (Gästebuch)      15 SC · Karte + Faded Postcard + Sleeve Stargazer
//   Tag 78  c_no_stakes      László (Duell)          10 SC · Karte + Playing Cards (+/−5 SC Wette, wenn angenommen)
//   Tag 85  c_card_trades    Bram (Kette, Tausch)    10 SC · Karte + 2 Card Bread + Coconut Rolls
//   Tag 85  c_hesper_reply   Hesper (Kette)          12 SC · Karte + Sleeve + Fine Fountain Pen
//   Tag 92  c_kids_table     Dex (Kinderturnier)     20 SC · Karte + 2 Booster + Tournament Bracket
//   Tag 92  c_judge_quiz     Juno (Regelquiz)        10 SC · Karte + First-Edition Rulebook
//   Tag 99  c_undercard_tip  Ravi (Klatschspalte)    10 SC · Karte + Plain Black Notebook
//   Tag 99  c_street_cup     Leo & Luz (Kinder)       5 SC · Karte + Jar of Boiled Sweets + Glass Marble
//   Tag 99  c_stockroom      Merrick (Kette)         15 SC · Karte + 15 Bulk-Karten + Booster
//   Tag 106 c_fake_foils     Dot (Kette)             18 SC · Karte + Misprint Card + Booster
//   Tag 106 c_jar_for_ezekiel Farida (Kette, 3 Stufen) 15 SC · Karte + zwei weitere Karten (QUEST)
// FLAGS/VARS: c_hes_move (Zug in der Fernpartie), c_dot_ok (richtig zugeordnete Fundkarten), c_lz_bet (László-Wette), c_fx_tea.
// REZEPTE (neu, 95-recipes.js STORY.recipes.add): farida_spice_rice, maeve_spiced_apple, xavi_salt_fig.
// GEGENSTÄNDE: keine neuen; Lohn und Botengänge nutzen vorhandene Namen aus sprites-items.js / sprites-gifts-*.js / sprites-trinkets.js.
// Bestehende Stadtfiguren werden hier NICHT kennengelernt (need met_<id>); vor dem Kennenlernen zeigen Rede und Text ihre Beschreibung.
(function (world, scene) {
const J = STORY.jobs;
const { IN, ON, AND, OR } = J;
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const N = (text) => ({ text }), SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text });
const Q = (id, t) => SAY(id, "\"" + t + "\""), MEQ = (t) => ME("\"" + t + "\""), TH = (t) => ({ think: t });
const F = (k) => (s) => !!(s.flags || {})[k];
const HAS = (name) => (s) => ((s.items || {})[name] || 0) >= 1;
const V = (s, k) => (s.vars || {})[k] || 0;
const DONE = (id) => (s) => J.isDone(s, id);
const AFF1 = (id, why) => AFF(id, 1, why), AFF2 = (id, why) => AFF(id, 2, why);
const O = (text, steps, o) => Object.assign({ text, steps: steps || [] }, o || {});

// Zeiten (Tag 1 ist ein Montag; DOW 0 = Montag … 6 = Sonntag)
const MOFR = ON(0, 1, 2, 3, 4), MOSA = ON(0, 1, 2, 3, 4, 5), TUSA = ON(1, 2, 3, 4, 5), TUSU = ON(1, 2, 3, 4, 5, 6);
const HALL = OR(AND(MOFR, IN("09:00", "17:00")), AND(ON(5), IN("09:00", "12:00")));
const POST = OR(AND(MOFR, IN("09:00", "16:00")), AND(ON(5), IN("09:00", "12:00")));
const MARKET_DAY = AND(ON(2, 5), IN("08:00", "14:00")), STALL = AND(TUSA, IN("09:00", "17:00"));
const TAVERN = AND(TUSU, IN("17:00", "23:00")), SMITHY = AND(MOSA, IN("08:00", "18:00"));
const CHURCH = OR(AND(MOSA, OR(IN("08:00", "12:00"), IN("13:30", "18:00"))), AND(ON(6), IN("08:00", "13:00")));
const MAIN = AND(MOSA, IN("09:00", "17:30")), BOUTIQUE = AND(TUSA, IN("09:00", "17:00")), SHOP_PM = AND(TUSU, IN("14:00", "20:00"));
const WEEKEND = AND(ON(5, 6), IN("10:00", "17:00"));

// ── Neue Rezepte (für Rafa; Lohn einzelner Aufträge) ──
const RC = STORY.recipes;
if (RC && RC.add) {
  RC.add("farida_spice_rice", { name: "Farida's Seven-Spice Rice", from: "farida", where: "Farida wrote it on a paper spice bag after you named a blend for her.",
    note: "Seven spices toasted dry, then the rice, then patience. She measures nothing and is never wrong.",
    rafa: "\"Seven spices and she toasts them DRY.\" He sniffs the paper bag it's written on. \"The bag still smells of them. I'm keeping the bag too.\"",
    cards: ["Secret Spice Jar", "Secret Red Spice", "Secret Golden Spice", "Spice Mortar", "Zamorin, the Spice Rajah"] });
  RC.add("maeve_spiced_apple", { name: "Ash and Ante Spiced Apple", from: "maeve", where: "Maeve chalked it on the back of a slate rag when your house rule went up.",
    note: "Cloudy apple juice, cloves, a stick of cinnamon, a strip of orange peel, and a poker from the fire to finish it.",
    rafa: "\"A hot poker in the jug at the end?\" He reads it twice. \"That's not a recipe. That's a ritual. I love it.\"",
    cards: ["Juice", "Tea", "Barkeeper", "Golden Apple", "Secret Red Spice"] });
  RC.add("xavi_salt_fig", { name: "Salt-and-Fig Ripple", from: "xavi", where: "Xavi wrote it on a cone sleeve after you tasted for him.",
    note: "Cream from Hattie's farm, wild figs, honey from Honey Hollow, and one pinch of sea salt that changes everything.",
    rafa: "\"Salt in ice cream.\" He looks offended for a full second, then thoughtful. \"No. He's right. Of course he's right.\"",
    cards: ["Golden Apple", "Cute Cheese", "Elixir of Cold", "Heart of Ice", "Secret Green Spice"] });
}

// ═══════════════ Woche 1 ═══════════════
// Petra: das Register der öffentlichen Kartentische
J.add({ id: "c_town_register", color: "green", title: "REGISTER OF PUBLIC CARD TABLES", by: "petra", pay: 15, from: 3,
  place: "The Town Hall, Market Square", hours: "Mon–Fri 9 AM–5 PM, Sat 9 AM–noon",
  slip: "VOLUNTEER WANTED · THE TOWN REGISTER OF PUBLIC CARD TABLES (GAMES OF SKILL) WAS LAST REVISED IN 1987 · SOMEONE WHO PLAYS, AND CAN DESCRIBE A PLACE · 15 SC · P. NYQVIST, TOWN CLERK. Typed, and signed in violet ink.",
  need: F("met_petra"), needText: "At the bottom: APPLY AT THE CLERK'S DESK. I haven't introduced myself at the Town Hall yet.",
  cards: ["Board of Kings", "Blueprints", "Field Standard", "Trial of Knowledge", "Thep, the Court Scribe"],
  give: [{ item: "Lilac Index Cards" }],
  site: [{ map: "market", tx: 25, ty: 22, lid: "w_townhall", label: "The Town Hall: report to the clerk (card table register)", when: HALL }],
  scene: "c_town_register", status: () => "Report to Petra Nyqvist at the Town Hall, weekdays or Saturday morning." });
scene("c_town_register", { steps: [
  N("Petra Nyqvist has the register open before you've closed the door: a ledger bound in green cloth, its spine mended twice with bookbinder's tape."),
  Q("petra", "Register of Public Tables, Games of Skill. Forty-one entries. I suspect eleven of them are now a launderette, a garden, or the sea."),
  N("She reads them out one by one. You say which ones still have a table, and who sits at it. The fish shop with the card table in the back is now Maeve's tavern. The table on the old jetty went in the storm of 1994. The churchyard wall is still a churchyard wall."),
  Q("petra", "Entry forty-two. The best table in town. In your opinion, which is not an official category. Describe it."),
  { choice: [
    O("Sal's window table at the barber's.", [MEQ("The little table in Sal's window. You can see the whole of Main Street over your opponent's shoulder, and he sings when you make a good play. And when you make a bad one."),
      Q("petra", "A table with a view and a soundtrack."), N("She writes it down exactly, every word."), AFF1("petra", "described a place well")]),
    O("The churchyard wall, at dusk.", [MEQ("The flat top of the churchyard wall, when the sexton lights his lantern. Moss on one end, the sea on the other. Nobody hurries."),
      Q("petra", "Nobody hurries."), N("She underlines it. Then, after a moment, she underlines it again."), AFF1("petra", "described a place well")]),
    O("\"Honestly? Any table where somebody's waiting for a game.\"", [MEQ("Honestly? Any table where somebody's waiting for a game."),
      Q("petra", "That is not a location."), N("She writes it in the margin anyway, very small.")])
  ] },
  N("By the end the register has thirty-eight entries, every one in violet ink, and three new ones in your words."),
  Q("petra", "Thank you. It is correct now. That is the best thing a register can be."),
  NOTE("petra", "Keeps the town's Register of Public Card Tables. You helped her bring it up to date, and wrote entry forty-two."),
  { time: 90 },
  N("She pays from a cash box with a receipt, in triplicate, and adds a card from a drawer labeled CONFISCATED, 1987."),
  ...J.PAY("c_town_register")
] });

// Bram: der Morgen der hundert Kartenbrote
J.add({ id: "c_hundred_loaves", color: "green", title: "CARD BREAD · THE HUNDRED-LOAF MORNING", by: "bram", pay: 12, from: 3,
  place: "The bakery at Well Court, Old Lanes", hours: "any morning, 5–8 AM",
  slip: "HANDS WANTED · ONE MORNING · 100 LOAVES, 100 CARDS, 100 WAX PAPERS · 5 O'CLOCK · NO TALKING BEFORE SIX · 12 SC · B. DE WIT. There is a floury thumbprint where the signature should be.",
  cards: ["Grand Feast", "Golden Bananas", "Cute Cheese", "Festive Werz", "Golden Apple"],
  give: [{ item: "Card Bread", n: 2 }, { item: "Ginger Biscuits" }, { clothes: "pants_baker", name: "Bram's spare baker's check trousers" }],
  site: [{ map: "old_lanes", tx: 24, ty: 29, lid: "w_well_court", label: "The bakery: wrap cards for the Card Bread", when: IN("05:00", "08:00") }],
  scene: "c_hundred_loaves", status: () => "The bakery at Well Court, any morning from five." });
scene("c_hundred_loaves", { steps: [
  N("The bakery is dark except for the oven. [[bram|The baker]] nods at you once and points at a stool, a shoebox of Commons and a stack of wax paper squares."),
  Q("bram", "Five o'clock. One card, one paper, one fold. The bread goes round it. Not before six, talking."),
  N("You fold. He kneads. The shop fills up with heat and the smell of the first batch, and nobody says a word for an hour. It is, unexpectedly, one of the best hours you have had on the island."),
  Q("bram", "Six."),
  N("Near the bottom of the shoebox there is a card with a gold border, slipped in between two Commons."),
  { choice: [
    O("Fold it into a loaf like all the others.", [N("You fold it into a wax square like any other. Somewhere on this island, somebody is going to get a very good breakfast."),
      Q("bram", "Good. Luck is the only fair thing."), AFF1("bram", "let luck decide")]),
    O("Show it to him.", [N("You hold it up. He looks at it for a long time, flour drifting off his forearms."),
      Q("bram", "Hm. My father put one gold card in every hundred. For the children who come early."), N("He folds it into the smallest roll on the tray himself.")])
  ] },
  N("By eight o'clock the shelves are full, the bell over the door hasn't stopped ringing, and there is flour in places you didn't know you had."),
  Q("bram", "Eight. Twelve coins. Two loaves, they each have a card. And biscuits. For the walk."),
  NOTE("bram", "On the hundred-loaf morning you folded the cards into the Card Bread with him. His father put one gold card in every hundred."),
  { time: 150 },
  ...J.PAY("c_hundred_loaves")
] });

// ═══════════════ Woche 2 ═══════════════
// Sal: Sparringspartner (Duell)
J.add({ id: "c_sal_spar", color: "green", title: "SPARRING PARTNER WANTED · THE BARBER'S WINDOW", by: "sal", pay: 15, from: 8,
  place: "Sal's barber shop, Main Street", hours: "Mon–Sat, 9 AM–5:30 PM",
  slip: "SPARRING PARTNER WANTED · ONE GAME AT THE WINDOW TABLE · BRING YOUR WORST DECK OR YOUR BEST, I DON'T CARE, I'LL INSULT BOTH · 15 SC AND A SHAVE IF YOU NEED ONE · SAL. A drawing of a pair of scissors conducting an orchestra.",
  need: F("met_sal"), needText: "\"Ask for Sal.\" I've never actually spoken to the barber.",
  cards: ["Duel", "Challenge", "REVENGE!!!", "Clash of Champions", "Garius, the Great Reformer"],
  give: [{ pack: "signature" }],
  site: [{ map: "town_north", tx: 54, ty: 39, lid: "main_street", label: "Sal's window table: the sparring game", when: MAIN }],
  scene: "c_sal_spar", status: () => "Sal's window table on Main Street, Monday to Saturday." });
scene("c_sal_spar", { steps: [
  N("Sal whips the cloth off the little table in the window as if he were unveiling a statue. Outside, two old men stop on the pavement to watch, because they always do."),
  Q("sal", "Sit! Shuffle! You have the hands of a pianist and the face of a man who has never lost. We fix one of those today."),
  N("On the windowsill lies a small black notebook. He moves it out of your sight with the end of his comb, very casually."),
  { duel: "c_sal_spar", opponent: "sal", opponentName: "Sal Benedetti", mustWin: false,
    onWin: [Q("sal", "BRAVISSIMO! You beat me! In my own window!"), N("He reaches for the black notebook, opens it, and stops with the pencil in the air."),
      Q("sal", "No. Practice is practice. The book is for the real ones.") , N("He closes it and sings two lines of something tragic at the street, which applauds.")],
    onLose: [Q("sal", "Ahh, you lose like a gentleman. Too much like a gentleman! Next time, lose like a tenor. Throw something.")] },
  { choice: [
    O("\"Rematch. Next week.\"", [MEQ("Rematch. Next week."), Q("sal", "A rematch! He asks for a rematch!"), N("He tells the whole street, through the window."), AFF1("sal", "asked for a rematch")]),
    O("\"Thanks for the game.\"", [MEQ("Thanks for the game."), Q("sal", "Thanks, he says. Polite. Polite is how they get you.")])
  ] },
  { time: 75 },
  Q("sal", "Fifteen. And a pack from the drawer, the same set I play. Learn it, then come back and beat me properly."),
  ...J.PAY("c_sal_spar")
] });

// Hesper: die Fernpartie per Postkarte
J.add({ id: "c_hesper_post", color: "green", title: "A GAME BY POST · A SECOND OPINION", by: "hesper", pay: 12, from: 8,
  place: "Quigley & Daughter, Main Street", hours: "Mon–Sat, 9 AM–5:30 PM",
  slip: "A SECOND OPINION WANTED · CORRESPONDENCE GAME, MOVE ELEVEN · I HAVE BEEN STARING AT IT FOR A WEEK · TEA PROVIDED · 12 SC · H. QUIGLEY. Written with a broad nib on paper so heavy it stands up on its own.",
  need: F("met_hesper"), needText: "Signed H. QUIGLEY. The stationer on Main Street wouldn't know me from a stranger yet.",
  cards: ["Letter of Misinformations", "Transmission", "Communication Device", "Thep, the Court Scribe", "Yukana, the Scholar on the Run"],
  give: [{ item: "Stamped Envelope" }, { item: "Dark Blue Sealing Wax" }],
  site: [{ map: "town_north", tx: 21, ty: 46, lid: "main_street", label: "Quigley & Daughter: look at move eleven", when: MAIN }],
  scene: "c_hesper_post", status: () => "Quigley & Daughter on Main Street, Monday to Saturday." });
scene("c_hesper_post", { steps: [
  N("At the back of the stationer's shop a game is laid out on a writing desk: two decks, a drawn board on squared paper, and a stack of postcards held together with a bulldog clip."),
  Q("hesper", "An old school friend. In Leith. We play by post: one move a postcard, one postcard a week. Nine months, this one. Oh, feel the card, sorry. Feel it. Three hundred grams. She always did have taste."),
  N("Her opponent's last move is written on a postcard of a gray harbor: a Creature, played face up, guarding the Hero. Hesper's hand is spread out beside the board."),
  Q("hesper", "I could attack. I could wait. I could play the Spell I've been saving since March. Which would you do?"),
  { choice: [
    O("\"Wait. Make her come to you.\"", [MEQ("Wait. She's guarding because she's worried. Make her come to you."),
      N("Hesper looks at the board, then at you, then back at the board, and laughs out loud, which she clearly does not do often."),
      Q("hesper", "She IS worried. Look at her handwriting on that card. It's all leaning forward."), { set: { c_hes_move: 1 } }, AFF1("hesper", "read the opponent, not just the board")]),
    O("\"Attack. Now, while she's thinking about defense.\"", [MEQ("Attack now, while she's thinking about defense."), Q("hesper", "Bold. Very bold. I shall write it in my boldest ink."), { set: { c_hes_move: 2 } }]),
    O("\"Play the Spell. You've waited since March.\"", [MEQ("Play the Spell. You've saved it since March for a reason."), Q("hesper", "March. Yes. I did, didn't I."), { set: { c_hes_move: 3 } }])
  ] },
  N("She writes the move with a broad nib, blots it, and lets you stick the stamp on, which is obviously a great honor."),
  Q("hesper", "The reply takes weeks. It always does. I'll tell you. You'll want to know. Everybody does, once they've stuck the stamp on."),
  { time: 60 },
  N("She pays you in coins and, apparently unable to stop herself, an envelope and a stick of sealing wax: \"For your own letters. Everybody should have proper wax.\""),
  ...J.PAY("c_hesper_post")
] });

// Cati: der Eimer mit den losen Karten (Campus-Rand)
J.add({ id: "c_lost_bucket", color: "yellow", title: "THE LOOSE-CARD BUCKET · CAMPUS MAIL", by: "cati", pay: 12, from: 8,
  place: "The mail window at the Campus Store", hours: "daily, 8 AM–8 PM",
  slip: "THE LOOSE-CARD BUCKET IS FULL · 60 CARDS THE MAIL SHED THIS TERM · HELP ME FIND WHOSE THEY ARE · 12 SC · CATI, MAIL WINDOW. A drawing of a bucket overflowing with tiny rectangles.",
  cards: ["Reunion", "Amazing Finding", "Stowaway", "Transmission", "Communication Device"],
  give: [{ sleeve: "random" }, { item: "Postcard Stamp" }],
  site: [{ map: "gate", tx: 54, ty: 17, lid: "campus_store", label: "The mail window: sort the loose-card bucket", when: IN("08:00", "20:00") }],
  scene: "c_lost_bucket", status: () => "The mail window at the Campus Store, any day 8 AM to 8 PM." });
scene("c_lost_bucket", { steps: [
  N("[[cati|The girl at the mail window]] heaves a tin bucket onto the counter. It is full to the brim with loose cards: no sleeves, no boxes, no names."),
  Q("cati", "They fall out of torn envelopes, they slip out of parcels, they come off the ferry stuck to other people's mail. Every one belonged to somebody who's been looking for it."),
  N("The trick, it turns out, is pencil. Students mark their cards, very small, in the corner: initials, a dot, a little star. You and Cati go through the residence lists and match them, card by card."),
  N("By the bottom of the bucket there's one left with a name written right across the back in capitals, and a dorm that doesn't exist anymore."),
  { choice: [
    O("\"Post it home to them. Wherever home is now.\"", [MEQ("Post it home. The Registry will have an address."), Q("cati", "That's what I'd do. Nobody ever does what I'd do."), N("She writes the address request in her neatest hand."), AFF1("cati", "sent the last card home")]),
    O("\"Pin it to the board, in case they come back.\"", [MEQ("Pin it to the Job Board. In case they come back."), Q("cati", "They won't. But it's a nice thought. It can have a pin.")])
  ] },
  { time: 90 },
  Q("cati", "Twelve, from the mail budget, which is the size of a sandwich. And a card from the bucket that nobody claimed, plus whatever the sleeve rep left last week. And a stamp. Write to somebody."),
  ...J.PAY("c_lost_bucket")
] });

// ═══════════════ Woche 3 ═══════════════
// Inês: eine neue Kaffeesorte braucht einen Spell-Namen
J.add({ id: "c_coffee_name", color: "green", title: "NEW BLEND NEEDS A NAME · CAFÉ CANTRIP", by: "ines", pay: 10, from: 15,
  place: "Café Cantrip, Main Street", hours: "daily, 8 AM–5 PM",
  slip: "NEW BLEND · NO NAME YET · CARD PLAYERS ONLY, BECAUSE EVERY COFFEE HERE IS A SPELL · PAID IN COIN AND IN COFFEE · I.C. The slip smells, very faintly, of something roasted.",
  need: F("met_ines"), needText: "Signed I.C. I haven't been introduced to the woman who runs the café yet.",
  cards: ["Coffee", "Haste", "Glimpse of the Future", "Refreshing Night", "Brilliant Idea"],
  give: [{ item: "Espresso Beans" }, { item: "Coffee" }],
  site: [{ map: "town_north", tx: 23, ty: 12, lid: "cafe", label: "Café Cantrip: taste the nameless blend", when: IN("08:00", "17:00") }],
  scene: "c_coffee_name", status: () => "Café Cantrip on Main Street, any day 8 AM to 5 PM." });
scene("c_coffee_name", { steps: [
  N("Inês sets three small cups on the counter: the house blend, the strong one, and the new one, which has no name on the chalkboard yet. Just a blank space and a chalk question mark."),
  Q("ines", "Every coffee here is a Spell, filho. Haste for the morning people. Meditation for the afternoon. Big Oopsie is the decaf, because ordering it is a mistake. This one is new. It's darker, slower, a little sweet at the end. Taste it. Then tell me what it casts."),
  N("You taste it. It is dark and slow, and at the very end there is something like caramel, or like the moment just before you draw the card you need."),
  { choice: [
    O("\"Glimpse of the Future.\"", [MEQ("Glimpse of the Future. It's the bit at the end. You can taste what's coming."),
      N("Inês puts down the cloth. She writes it on the chalkboard immediately, in her biggest letters, and then stands back to look at it."),
      Q("ines", "Ai, filho. That's the one. That's exactly the one."), AFF1("ines", "named her coffee after the right Spell")]),
    O("\"Haste.\"", [MEQ("Haste?"), Q("ines", "Haste is taken. Haste is the espresso. You weren't listening; that's all right, nobody listens before the second cup.")]),
    O("\"Refreshing Night. For people who study late.\"", [MEQ("Refreshing Night. For the people who study late."), Q("ines", "Mm. That's a good decaf name. This is not a decaf.") , N("She writes it down anyway, for later.")])
  ] },
  N("A Second-Year comes in and orders the new one by its new name before the chalk is even dry, and Inês tells him the story of how it got it, slightly improved."),
  { time: 45 },
  Q("ines", "Ten coins. A bag of the beans, for your room. A cup for the road. And a card. My regulars leave them under the saucers; I call it the tip jar."),
  ...J.PAY("c_coffee_name")
] });

// Dex: einen Nachlass-Binder ehrlich bewerten
J.add({ id: "c_binder_value", color: "green", title: "SECOND PAIR OF EYES · ONE BINDER TO PRICE", by: "dex", pay: 20, from: 15,
  place: "The Sleeve & Binder, Main Street", hours: "Tue–Sun, 2–8 PM",
  slip: "SECOND PAIR OF EYES WANTED · ONE ESTATE BINDER · ONE AFTERNOON · HONEST PEOPLE ONLY, I'LL KNOW · 20 SC · D.Q. Underneath, smaller: \"not a sorting shift.\"",
  need: OR(F("met_dex"), F("met_mika")), needText: "MUST HAVE BEEN IN THE SHOP AT LEAST ONCE. I've never been introduced to anyone behind that counter.",
  cards: ["Treasure Chest", "Royal Treasury", "War Chest", "Trade", "Smug Coin"],
  give: [{ sleeve: ["dragons-hoard", "garden-of-gold"] }, { clothes: "jewelers_loupe", name: "Dex's second-best jeweler's loupe" }],
  site: [{ map: "town_north", tx: 25, ty: 31, lid: "card_shop", label: "The Sleeve & Binder: price the estate binder", when: SHOP_PM }],
  scene: "c_binder_value", status: () => "The Sleeve & Binder, any afternoon but Monday." });
scene("c_binder_value", { steps: [
  N("A small old woman in a church hat sits very upright on the stool by the counter. In front of her is a red binder with a cracked spine, and in front of the binder is Dex, not touching it."),
  Q("dex", "Her husband's. Forty years of Friday nights. She wants to know what it's worth, and she wants somebody who isn't me to tell her too. Smart woman."),
  N("You turn the pages slowly. Mostly Commons, loved and sleeved twice. A few Uncommons. And on the last page, one foil, with not a scratch on it, as if it had never once been played."),
  Q("dex", "Go on. Price the foil. Out loud."),
  { choice: [
    O("Name a fair price, the real one.", [N("You name it. It's a lot. The old woman's hand goes to her hat."), Q("dex", "That's the number. I'd have said the same. Within a coin."), AFF1("dex", "named the honest price")]),
    O("\"Before the price: was this the card he played most, or never?\"", [MEQ("Before I say a price: did he play this one? It's never been played."),
      N("The old woman smiles for the first time. \"Never. He said it was too good to risk. He played the other thirty-nine every Friday for forty years.\""),
      Q("dex", "And that's why you ask about the forty, not the one."), N("He says it to the old woman, but he is looking at you."), AFF2("dex", "asked about the forty, not the one")])
  ] },
  N("In the end she sells nothing. She takes the binder home under her arm, and Dex looks happier about that than about any sale you have ever seen him make."),
  Q("dex", "Nobody walked out unhappy. That's a good trade. Twenty, and a box of sleeves from the back. The good ones. Don't spread it around."),
  { time: 90 },
  ...J.PAY("c_binder_value")
] });

// Captain Stroud: Tagesausflügler am Fährsteg (Campus-Rand)
J.add({ id: "c_day_trippers", color: "yellow", title: "DAY TRIPPERS · ONE GAME ON THE DOCK", by: "abel", pay: 15, from: 15,
  place: "The Academy Ferry Dock", hours: "Wed & Sat, 10 AM–1 PM",
  slip: "DAY TRIPPERS OFF THE SATURDAY BOAT · THEY WANT ONE GAME WITH 'A REAL ACADEMY STUDENT' · BE ONE · BE NICE · 15 SC · CAPT. A. STROUD. Joke number nine is written at the bottom and then firmly crossed out.",
  cards: ["Tarleinn the Traveler", "Codumbus, the Clueless Voyager", "Unlikely Encounter", "First Contact", "Perilous Journey"],
  give: [{ item: "Ferry Ticket" }],
  site: [{ map: "gate", tx: 36, ty: 32, lid: "ferry_dock", label: "The dock: meet the day trippers", when: AND(ON(2, 5), IN("10:00", "13:00")) }],
  scene: "c_day_trippers", status: () => "The ferry dock, Wednesday or Saturday, late morning." });
scene("c_day_trippers", { steps: [
  N("A family from the mainland is waiting at the end of the dock in matching rain jackets, though it isn't raining. The youngest, a girl of about nine, is holding a starter deck still in its plastic."),
  Q("abel", "Here's your real Academy student! Genuine article! Look at the collar!"),
  N("The girl looks at your collar as if it might bite. Then she peels the plastic off her deck with enormous care and sits down on a bollard."),
  { choice: [
    O("Play her properly, explaining every move.", [N("You play her properly, card by card, and say out loud what you're doing and why. She loses, but by the end she's saying it out loud too."),
      N("\"Again,\" she says. Her parents check the time. The ferry has twenty minutes. You play again."), AFF1("abel", "played the kid properly")]),
    O("Let her win, and make it look close.", [N("You let her win, and make it look close. She is thrilled. Her father photographs you both."), Q("abel", "Very kind. Very kind. She'll be back in seven years with a scholarship and no mercy.")]),
    O("Play to win.", [N("You play to win. It takes four turns. There is a long silence on the dock."), N("Then the girl says, \"Show me how you did that,\" and you show her, and somehow that's better than winning.")])
  ] },
  N("At the gangway the girl gives you her one shiny card as a present, then changes her mind, takes it back, and gives you a different one."),
  { time: 75 },
  Q("abel", "Fifteen, from the ferry's goodwill fund, which is my pocket. And a ticket stub from the boat; she wanted you to have it. Keep it. It goes nowhere, that's the beauty of it."),
  ...J.PAY("c_day_trippers")
] });

// ═══════════════ Woche 4 ═══════════════
// Dot: drei Fundkarten den richtigen Besitzern zuordnen
const DOTQ = [
  { text: "Card one: Hymn of Rebirth, with a drip of candle wax on the back.", ok: "Reverend Bray, at the church.", opts: ["Reverend Bray, at the church.", "Sal, the barber.", "Ezekiel, the sexton."] },
  { text: "Card two: a Demon, with a faint smell of shaving soap and a bent corner where somebody slapped it down too hard.", ok: "Sal, the barber.", opts: ["Ezekiel, the sexton.", "Sal, the barber.", "Reverend Bray, at the church."] },
  { text: "Card three: Rick, the Trigger Happy Undertaker, with green moss in the sleeve.", ok: "Ezekiel, the sexton.", opts: ["Sal, the barber.", "Reverend Bray, at the church.", "Ezekiel, the sexton."] },
];
J.add({ id: "c_found_cards", color: "green", title: "FOUND PROPERTY · FORM 7-B", by: "dot", pay: 12, from: 22,
  place: "The constable's station, Main Street", hours: "Mon–Sat, 8 AM–noon",
  slip: "FOUND PROPERTY · FORM 7-B · THREE LOOSE CARDS HANDED IN · OWNERS TO BE IDENTIFIED BY SOMEBODY WHO KNOWS WHO PLAYS WHAT · 12 SC · CONSTABLE D. PRYOR. A bicycle bell has been drawn in the corner, very accurately.",
  need: F("met_dot"), needText: "\"Report to the station.\" I haven't met the constable properly yet.",
  cards: ["Wanted Poster", "Detection", "I Found You!", "Great Detective Doq", "Gather Intel"],
  give: [{ item: "Evidence Notebook" }],
  site: [{ map: "town_north", tx: 49, ty: 46, lid: "main_street", label: "The constable's station: Form 7-B", when: AND(MOSA, IN("08:00", "12:00")) }],
  scene: "c_found_cards", status: () => "The constable's station on Main Street, Monday to Saturday morning." });
scene("c_found_cards", { steps: [
  N("Constable Pryor lays three cards on the desk in a row, each in its own little evidence bag, and a Form 7-B beside them with three empty lines."),
  Q("dot", "Found on Main Street, Tuesday. All three in one gutter. Different owners, I'd say. You play. I don't. Who plays what?"),
  { set: { c_dot_ok: 0 } },
  ...DOTQ.flatMap((q) => [N(q.text), { prompt: "Whose is it?", choice: q.opts.map(o => O(o, o === q.ok ? [{ add: { c_dot_ok: 1 } }, N("She writes it on the form without comment, which from her is a compliment.")] : [N("She writes it down in pencil, not ink. You notice.")])) }]),
  { when: (s) => V(s, "c_dot_ok") === 3, say: "dot", alias: ALIAS("dot"), text: "\"Three for three. I checked them against the church rota, the barber's appointment book and the sexton's lamp oil before you came in.\" A pause. \"I was right. So were you.\"" },
  { when: (s) => V(s, "c_dot_ok") === 3, ...AFF2("dot", "matched every card to its owner") },
  { when: (s) => V(s, "c_dot_ok") < 3, say: "dot", alias: ALIAS("dot"), text: "\"Close. I'll check the pencil ones myself. That's what pencil is for.\"" },
  Q("dot", "Form 7-B, closed. Gladys and I will deliver them this afternoon. Gladys is the bicycle."),
  { time: 45 },
  Q("dot", "Twelve, out of the finder's fund. And a card from the unclaimed box, which after a year belongs to the Crown, and the Crown says you can have it. And a notebook. Write things down. Everybody should."),
  ...J.PAY("c_found_cards")
] });

// Maeve: eine neue Hausregel testen
J.add({ id: "c_house_rule", color: "green", title: "HOUSE RULE WANTED · THE ASH AND ANTE", by: "maeve", pay: 15, from: 22,
  place: "The Ash and Ante, Old Lanes", hours: "Tue–Sun, 5–11 PM",
  slip: "HOUSE RULE WANTED · PITCH ME A RULE · WE TEST IT TONIGHT · IF IT WORKS IT GOES ON THE SLATE WITH YOUR NAME ON · 15 SC · M.T. Chalk on a slate, propped in the corner of the board.",
  need: F("met_maeve"), needText: "M.T., the Ash and Ante. I haven't been inside that tavern yet.",
  cards: ["Trial of Annoyance", "Difficulty Lever", "Cheat Chair", "Beer", "Off Duty"],
  give: [{ item: "Twenty-Sided Die" }, { recipe: "maeve_spiced_apple" }],
  site: [{ map: "old_lanes", tx: 4, ty: 28, lid: "w_well_court", label: "The Ash and Ante: pitch a house rule", when: TAVERN }],
  scene: "c_house_rule", status: () => "The Ash and Ante in the Old Lanes, any evening but Monday." });
scene("c_house_rule", { steps: [
  N("Maeve has cleared the corner table and laid a fresh slate on it. Three regulars are already waiting with their decks, including Vigo, who says \"hm\" by way of hello."),
  Q("maeve", "Go on, then. A rule. One sentence. If it needs two, it's not a house rule, it's a lawsuit."),
  { choice: [
    O("\"Open Hands: everybody plays with their hand face up.\"", [MEQ("Open Hands. Everybody plays with their hand face up."),
      N("Two games later the table is louder than it has been all month. Everybody is telling everybody else what they should play, and nobody is listening."),
      { say: "maeve", alias: ALIAS("maeve"), text: "She taps the slate twice. \"Loud, slow, and every single one of them is enjoying it. On the slate. Tuesdays.\"" }, AFF2("maeve", "invented Open Hands Tuesday")]),
    O("\"Last Word: the loser picks the deck the winner plays next.\"", [MEQ("Last Word. The loser chooses which deck the winner plays next game."),
      N("It turns into a war. Vigo loses on purpose twice to give the winner his worst deck, and then wins with it anyway."),
      Q("maeve", "Vicious. I like it. It'll need a cap, or they'll be here till dawn."), AFF1("maeve", "pitched a vicious rule")]),
    O("\"No Abilities, no Potions: Heroes, Creatures and Attacks only.\"", [MEQ("Nothing but Heroes, Creatures and Attacks. No Abilities, no Potions."),
      N("The games are short and brutal and over in ten minutes each."),
      Q("maeve", "Fast. Too fast. Nobody orders a second drink in a ten-minute game.") , N("She writes it on the slate under OCCASIONALLY.")])
  ] },
  N("At closing she chalks your rule at the bottom of the slate, with your name beside it, and blows the dust off."),
  { time: 120 },
  Q("maeve", "Fifteen. A die off the shelf, for settling arguments. And the spiced apple, written down, because you'll ask, and I'd rather you asked the rag than me."),
  ...J.PAY("c_house_rule")
] });

// ═══════════════ Woche 5 ═══════════════
// Vigo: Schadensmarken aus Messing für das Stadtturnier
J.add({ id: "c_brass_counters", color: "green", title: "BELLOWS AND A STEADY HAND · THE SMITHY", by: "vigo", pay: 20, from: 29,
  place: "The smithy at Well Court, Old Lanes", hours: "Mon–Sat, 8 AM–6 PM",
  slip: "BELLOWS AND A STEADY HAND WANTED · 200 BRASS DAMAGE COUNTERS FOR THE TOWN TOURNAMENT · ONE DAY · HOT · 20 SC · V. STAHL. Pressed so hard into the paper that it is almost engraved.",
  need: F("met_vigo"), needText: "V. STAHL, the smithy. I haven't met the smith yet.",
  cards: ["Magic Hammer", "Hammer Throw", "Sacred Hammer of the Volcano", "Smug Coin", "Earth-Shattering Hammer, Relic of Deri"],
  give: [{ item: "Brass Scrap", n: 2 }, { item: "Bar Iron" }, { clothes: "pants_smith", name: "Vigo's old smithy leathers" }],
  site: [{ map: "old_lanes", tx: 37, ty: 29, lid: "w_well_court", label: "The smithy: strike the brass counters", when: SMITHY }],
  scene: "c_brass_counters", status: () => "The smithy at Well Court, Monday to Saturday." });
scene("c_brass_counters", { steps: [
  N("Vigo has a tray of brass blanks the size of coins, a steel die on the anvil and a hammer that looks older than the Academy."),
  Q("vigo", "Hm. The town tournament has used bottle caps for damage since the old counters went in the harbor. Bottle caps. On a table with a cloth. So: brass."),
  N("You work the bellows; he heats, sets, strikes. Every blank comes off the die with a number on one side and a clean ring like a small bell."),
  Q("vigo", "The other side wants a mark. You choose. I've cut three dies."),
  { choice: [
    O("The hammer.", [N("The hammer it is. He strikes two hundred of them without a single crooked one."), Q("vigo", "Hm. Honest choice."), AFF1("vigo", "chose the honest mark")]),
    O("The anchor.", [N("The anchor. For the harbor, which took the last ones. He likes that more than he says."), Q("vigo", "The sea can have these back when it's earned them.")]),
    O("The windmill sail.", [N("You point at the windmill sail. Vigo looks at the die for a long time without picking it up."),
      { when: F("mill_fixed"), say: "vigo", alias: ALIAS("vigo"), text: "\"The mill turns again. I hear it from here, in the mornings.\" He sets the die. \"Hm. Sails, then.\"" },
      { when: (s) => !(s.flags || {}).mill_fixed, say: "vigo", alias: ALIAS("vigo"), text: "\"Hm.\" A long breath through the nose. \"It is a good die. I cut it a long time ago. Sails, then.\"" },
      AFF1("vigo", "chose the windmill")])
  ] },
  N("By six o'clock there are two hundred counters cooling in a bucket of sand, and your arms feel like somebody else's."),
  { time: 240 },
  Q("vigo", "Twenty. And scrap from the bench, and a bar of iron. If you ever want something made, you'll need them. I don't make things out of nothing. Nobody honest does."),
  ...J.PAY("c_brass_counters")
] });

// Bray: ein Regelstreit unter Chorknaben
J.add({ id: "c_rules_dispute", color: "green", title: "A RULING, PLEASE · ST. BRANNOC'S VESTRY", by: "bray", pay: 12, from: 29,
  place: "St. Brannoc's Church, Church Hill", hours: "Mon–Sat 8 AM–noon and 1:30–6 PM, Sun 8 AM–1 PM",
  slip: "A RULING, PLEASE · TWO CHOIRBOYS, ONE CARD, NO PEACE SINCE SUNDAY · SOMEBODY WHO KNOWS THE RULES BETTER THAN A VICAR (EVERYBODY) · 12 SC · REV. L. BRAY. Underneath: \"Not qualified. Very willing.\"",
  need: F("met_bray"), needText: "Signed REV. L. BRAY. I haven't met the vicar yet.",
  cards: ["Hymn of Rebirth", "Prayer", "Holy Selection", "Barrier of Faith", "Harpyformer Choir", "Divine Gift of Balance"],
  give: [{ sleeve: "heavenly-throne" }],
  site: [{ map: "church_hill", tx: 39, ty: 23, lid: "w_church", label: "St. Brannoc's: settle the choirboys' dispute", when: CHURCH }],
  scene: "c_rules_dispute", status: () => "St. Brannoc's on Church Hill, while the church is open." });
scene("c_rules_dispute", { steps: [
  N("In the vestry two boys in choir robes sit at opposite ends of a bench, as far apart as the bench allows. Between them, face up on a hymn book, is a single card: Hymn of Rebirth."),
  Q("bray", "They've not sung a note together since Sunday. One says the Hymn came back in time. The other says it was too late, and that's cheating, and he'll tell God. I said God has a lot on. Over to you."),
  N("Both boys start explaining at once. It takes a while to get the order of events out of them, and longer to get it out of them in the same order."),
  { choice: [
    O("Find the rule in the rulebook and read it out.", [N("You find the page in the battered rulebook on the vestry shelf and read the rule out loud, slowly, twice."),
      N("Both boys listen. Neither of them likes it. Both of them accept it, which is better than liking it."),
      Q("bray", "The Book! Of course! I've been trying to get boys to listen to a book for thirty years."), AFF2("bray", "settled it with the rulebook")]),
    O("\"Play the turn again, from the start, both watching.\"", [MEQ("Play the turn again. From the start. Both of you watching."),
      N("They replay it. Halfway through, the boy who was sure he was right goes quiet, and then says, very small, \"Oh.\""),
      Q("bray", "Solomon couldn't have done it better, and he had the advantage of a sword."), AFF1("bray", "made them replay it")]),
    O("Rule for the smaller boy.", [N("You rule for the smaller boy. He cheers. The bigger one stalks off to put his robe away very loudly."),
      Q("bray", "Ah. Justice, swiftly. A bit too swiftly. I'll have a word with the wardrobe later.")])
  ] },
  N("By evensong they are sharing a hymn book again. Not happily. But sharing."),
  { time: 60 },
  Q("bray", "Twelve, from the biscuit tin. And a card from the box the children didn't fight over, which is a miracle in itself. And sleeves; a parishioner left a box in the collection. I can't think what I'd do with them."),
  ...J.PAY("c_rules_dispute")
] });

// ═══════════════ Woche 6 ═══════════════
// Dorrit: Decklisten der Kinder korrigieren
J.add({ id: "c_deck_homework", color: "green", title: "MARKING · DECK LISTS FROM THE TOP CLASS", by: "dorrit", pay: 12, from: 36,
  place: "The schoolhouse, Church Hill", hours: "Mon–Fri, 3–6 PM",
  slip: "MARKING HELP WANTED · 24 DECK LISTS (HOMEWORK) FROM THE TOP CLASS · RED PENCIL PROVIDED · OPINIONS ABOUT CHILDREN'S DECKS MUST BE KIND AND CORRECT, IN THAT ORDER · 12 SC · D. AMES. The handwriting is the kind that marks other handwriting.",
  need: F("met_dorrit"), needText: "D. AMES, the schoolhouse. I haven't met the teacher yet.",
  cards: ["Lesson in the Arts", "Learning", "Tobi, the Average Student", "Crum, the Class Pet", "Jenny, the Class Fairy"],
  give: [{ item: "Box of Red Pens" }, { item: "Gold Star Stickers" }],
  site: [{ map: "church_hill", tx: 52, ty: 42, lid: "w_church", label: "The schoolhouse: mark the deck lists", when: AND(MOFR, IN("15:00", "18:00")) }],
  scene: "c_deck_homework", status: () => "The schoolhouse on Church Hill, weekdays after school." });
scene("c_deck_homework", { steps: [
  N("Ms. Ames hands you a red pencil the way other people hand you a sword. Twenty-four deck lists are stacked on the desk, written in pencil, crayon and, in one case, felt tip on a paper napkin."),
  Q("dorrit", "Homework: build a deck of forty and write one sentence about why. Mark the why. Anybody can copy a deck. And why?"),
  N("Most of them are lovely and terrible. One is twelve copies of the same cute Creature and the sentence \"because I love him.\" One is a perfect list copied from a tournament program, every card a Rare, and the sentence \"my brother says.\""),
  { prompt: "The perfect list and the twelve copies. How do you mark them?", choice: [
    O("Higher mark for the twelve copies. That one's their own.", [N("You give the twelve copies a star and write: \"Now find him some friends.\" You give the perfect list a question: \"Which one would YOU take out?\""),
      Q("dorrit", "And why?"), MEQ("Because one of them knows why they built it."), Q("dorrit", "Good. That's the whole of teaching, and I've done it for twenty-six years."), AFF2("dorrit", "marked the why, not the cards")]),
    O("Higher mark for the perfect list. It would win.", [N("You give the perfect list full marks."), Q("dorrit", "And why?"), MEQ("It would win."),
      Q("dorrit", "So would his brother.") , N("She doesn't change your mark, but she adds a question underneath it in her own red pencil.")])
  ] },
  N("By six the stack is marked, the room smells of pencil shavings, and there are three gold stars on your own hand that you don't remember getting."),
  { time: 120 },
  Q("dorrit", "Twelve. A box of red pens, because you've earned them, and stickers, because I buy them in bulk and I can't stop. And a card from the prize drawer. Don't tell the children; they think the drawer is bottomless."),
  ...J.PAY("c_deck_homework")
] });

// Ezekiel: eine Partie mit dem Deck seines Vaters (Duell)
J.add({ id: "c_fathers_deck", color: "green", title: "ONE GAME, AT THE WALL · MY FATHER'S DECK", by: "ezekiel", pay: 10, from: 36,
  place: "The churchyard, Church Hill", hours: "daily, 8 AM–5:30 PM",
  slip: "ONE GAME AT THE CHURCHYARD WALL · WITH MY FATHER'S DECK, ON HIS DAY · WHOEVER COMES · 10 SC · E. MARSH, SEXTON. Written in pencil, very slowly. Somebody has left a pressed daisy pinned to the corner.",
  need: F("met_ezekiel"), needText: "E. MARSH, SEXTON. I haven't met the sexton yet.",
  cards: ["Graveyard Gathering", "Salute to the Fallen", "Gravedigger", "Skeleton Bard", "Gravedigger's Shovel", "Mausoleum Worm"],
  give: [{ item: "Tall Black Candles" }, { sleeve: "night-watch" }],
  site: [{ map: "church_hill", tx: 24, ty: 17, lid: "w_graveyard", label: "The churchyard wall: a game with Ezekiel", when: IN("08:00", "17:30") }],
  scene: "c_fathers_deck", status: () => "The churchyard wall on Church Hill, during the day." });
scene("c_fathers_deck", { steps: [
  N("Ezekiel is waiting at the wall with a deck box so old the corners have worn round. He opens it as carefully as a reliquary."),
  Q("ezekiel", "My father's. Sexton before me. Once a year, on his day, I play it against whoever comes. Last year nobody came. He didn't mind. He liked a quiet year."),
  N("The cards are soft as cloth. Every one of them has been played a thousand times by the same two hands."),
  { duel: "c_fathers_deck", opponent: "ezekiel", opponentName: "Ezekiel Marsh", mustWin: false,
    onWin: [Q("ezekiel", "Well played. He would have said so too. Then he'd have asked for another."), N("He doesn't ask for another. He doesn't need to.")],
    onLose: [Q("ezekiel", "He always won on his day. I've stopped thinking it's a coincidence.")] },
  N("Afterward he lays the deck face down on his father's stone, at the end of the row, and lights a candle beside it in a jam jar."),
  { choice: [
    O("Stand with him for a while without saying anything.", [N("You stand with him. The candle burns down a little. A blackbird says something from the yew tree, and Ezekiel nods, as if it had been addressed to him."),
      Q("ezekiel", "Thank you. You're good at silence. It's rarer than people think."), AFF2("ezekiel", "kept his father's day quietly")]),
    O("\"What was he like?\"", [MEQ("What was he like?"), Q("ezekiel", "Slow. Patient. Cheated at cribbage, never at cards."), N("A pause."), Q("ezekiel", "He'd have liked you. He liked people who asked."), AFF1("ezekiel", "asked about his father")])
  ] },
  { time: 90 },
  Q("ezekiel", "Ten. Two candles for your room, so you can sit up late with a book like a proper person. And a card from his box. He'd want it played, not kept."),
  ...J.PAY("c_fathers_deck")
] });

// ═══════════════ Woche 7 ═══════════════
// Petra: Anmeldeformulare fürs Stadtturnier (Kette nach dem Register)
J.add({ id: "c_entry_forms", color: "green", title: "ENTRY FORMS · TOWN TOURNAMENT", by: "petra", pay: 15, from: 43, up: DONE("c_town_register"),
  place: "The Town Hall, Market Square", hours: "Mon–Fri 9 AM–5 PM, Sat 9 AM–noon",
  slip: "ENTRY FORMS · TOWN TOURNAMENT · 48 DECK REGISTRATIONS TO BE CHECKED AGAINST THE RULES BEFORE THEY ARE STAMPED · A PERSON WHO PLAYS · 15 SC · P. NYQVIST. In violet ink. Underneath: \"You know who you are.\"",
  cards: ["Declare the Winner", "Detection", "Madame Guillotine, the Great Equalizer", "Trial of Loyalty", "Gerrymander"],
  give: [{ item: "Form in Triplicate" }, { pack: "random" }],
  site: [{ map: "market", tx: 25, ty: 22, lid: "w_townhall", label: "The Town Hall: check the entry forms", when: HALL }],
  scene: "c_entry_forms", status: () => "The Town Hall, weekdays or Saturday morning." });
scene("c_entry_forms", { steps: [
  N("Forty-eight entry forms in a wire tray, each with a deck list stapled to the back. Petra has already stamped every one of them RECEIVED, and none of them VALID."),
  Q("petra", "I can check a signature. I cannot check a deck. That is your department."),
  N("Most of them are fine. One lists five copies of the same card. One is signed \"M. Sloane\" and under DECK NAME says UNSORTED, and the list is just the word \"various.\""),
  Q("petra", "The five copies. What do we do with it?"),
  { choice: [
    O("\"Send it back to the player with a note. Let them fix it.\"", [MEQ("Send it back with a note. Let them fix it themselves."),
      Q("petra", "Returned to the filer, for correction, in ink. Correct."), N("She says the word \"correct\" the way other people say \"delicious.\""), AFF2("petra", "returned the form to the filer")]),
    O("\"Cross out one copy. Nobody'll notice.\"", [MEQ("Just cross out one copy. Nobody will notice."),
      Q("petra", "I will notice. I notice for a living."), N("She hands you a fresh form and a pen anyway, so the player can fix it properly.")]),
    O("\"And Merrick's?\"", [MEQ("And Merrick's form? It just says 'various'."),
      Q("petra", "Mr. Sloane has submitted 'various' every year for nineteen years. I have stamped it every year for nineteen years."), N("A pause."), Q("petra", "It is the only irregularity I permit. Do not tell him."), AFF1("petra", "asked about Merrick")])
  ] },
  { time: 90 },
  Q("petra", "Fifteen. A spare form, triplicate, in case you ever need to make something official. And a pack, which the tournament committee gives to its volunteers, which is me, which is now you."),
  ...J.PAY("c_entry_forms")
] });

// Merrick: die Stimme des Marktes
J.add({ id: "c_market_voice", color: "green", title: "VOICE WANTED · ONE MARKET MORNING", by: "merrick", pay: 18, from: 43,
  place: "Merrick's red stall, Market Square", hours: "market days (Wed & Sat), 8 AM–2 PM",
  slip: "VOICE WANTED · ONE MARKET MORNING · MINE HAS GONE · YOU SHOUT, I WHISPER WHAT TO SHOUT · 18 SC AND A BOX OF CARDS NOBODY HAS LOOKED IN · M. SLOANE. The letters get smaller toward the end, as if whispered.",
  need: F("met_merrick"), needText: "M. SLOANE, the red stall. I haven't met the market caller yet.",
  cards: ["Mystery Box", "Bill, the Angry Auctioneer", "Live Show", "Performance", "Treasure Chest"],
  give: [{ bulk: 10 }],
  site: [{ map: "market", tx: 45, ty: 35, lid: "w_market", label: "Merrick's red stall: call the market", when: MARKET_DAY }],
  scene: "c_market_voice", status: () => "Merrick's stall on the Market Square, Wednesday or Saturday morning." });
scene("c_market_voice", { steps: [
  N("Merrick Sloane is at his stall with a scarf wrapped three times round his throat. He opens his mouth, and what comes out is a sound like a gate on a windy night."),
  { say: "merrick", alias: ALIAS("merrick"), text: "A whisper, right in your ear: \"Lost it at the ferry Wednesday. Every week I lose it. This week it stayed lost. You call, I feed you the lines. Ready? Big breath.\"" },
  { prompt: "The square is filling up. First call:", choice: [
    O("\"BOXES! BOXES! Twenty-five cards, twenty-five coins, and nobody knows what's inside!\"", [N("Heads turn all the way across the square. A man drops his newspaper."), { say: "merrick", alias: ALIAS("merrick"), text: "Whispered, delighted: \"A natural. A NATURAL.\"" }, AFF1("merrick", "had the voice for it")]),
    O("\"Good morning! We have some boxes of cards, if anyone is interested!\"", [N("Two pigeons look interested."), { say: "merrick", alias: ALIAS("merrick"), text: "Whispered: \"My friend. My friend. From the stomach. Like you're selling the sea.\"" }])
  ] },
  N("By the third box you've found the rhythm: rhyme, price, wink, repeat. By the sixth you're making up rhymes he didn't give you, and he's laughing silently into his scarf."),
  N("A boy opens his box right at the stall and pulls out a foil, and the whole square cheers as if it were their own."),
  { choice: [
    O("\"Show the square!\" Hold the boy's hand up like a champion.", [N("You hold his hand up like a boxer's. The square roars. Three more people buy boxes on the spot."), { say: "merrick", alias: ALIAS("merrick"), text: "\"That,\" he whispers, \"is the whole business. Not the card. THAT.\"" }, AFF1("merrick", "made the boy a champion")]),
    O("Quietly tell the boy to sleeve it before he drops it.", [N("You hand him a sleeve from the stall. He sleeves it with shaking fingers and runs off to tell somebody."), { say: "merrick", alias: ALIAS("merrick"), text: "Whispered: \"Kind. Kind is good business too. Slower.\"" }])
  ] },
  { time: 180 },
  { say: "merrick", alias: ALIAS("merrick"), text: "Whispered, counting into your palm: \"Eighteen. And ten loose ones off the bottom of a box I never opened. Don't tell me what they are. I don't want to know.\"" },
  ...J.PAY("c_market_voice")
] });

// ═══════════════ Woche 8 ═══════════════
// Farida: eine neue Gewürzmischung braucht einen Namen
J.add({ id: "c_blend_name", color: "green", title: "A NOSE WANTED · THE TEAL STALL", by: "farida", pay: 12, from: 50,
  place: "Farida's teal stall, Market Square", hours: "Tue–Sat, 9 AM–5 PM",
  slip: "A NOSE WANTED · NEW BLEND, NO NAME · CARD PLAYERS ESPECIALLY, BECAUSE MY JARS ARE ALL NAMED AFTER CARDS AND I'VE RUN OUT · 12 SC AND A RECIPE · F. HADDAD. The slip is pinned with a clove.",
  need: F("met_farida"), needText: "F. HADDAD, the teal stall. I haven't met the spice seller yet.",
  cards: ["Secret Spice Jar", "Secret Golden Spice", "Spice Mortar", "Zamorin, the Spice Rajah", "Secret Green Spice"],
  give: [{ item: "Dates and Almonds" }, { recipe: "farida_spice_rice" }],
  site: [{ map: "market", tx: 49, ty: 38, lid: "w_market", label: "Farida's stall: smell the new blend", when: STALL }],
  scene: "c_blend_name", status: () => "Farida's stall on the Market Square, Tuesday to Saturday." });
scene("c_blend_name", { steps: [
  N("Every jar on Farida's stall has a hand-written label, and every label is a card: Secret Red Spice for the chili, Secret Golden Spice for the saffron, Spice Mortar for the one she grinds while you wait."),
  Q("farida", "My dear. Smell this. Don't think. Tell me what it does to your face. I'll watch."),
  N("You lean over the bowl. Warm, then sharp, then something sweet and dark at the end, like a fire that has been burning a long time."),
  N("She isn't looking at the bowl at all. She's watching you, very closely, the way a player watches a face across a table."),
  { choice: [
    O("\"Bonfire. Something like Dance of the Flame Pillars.\"", [MEQ("It's a bonfire. Dance of the Flame Pillars."), Q("farida", "Ha! Your eyebrows went up and then down. That's the cinnamon coming in. Flame Pillars it is."), AFF1("farida", "named the blend")]),
    O("\"It's a Hero. Zamorin. Rich and a bit full of itself.\"", [MEQ("It's Zamorin. Rich, and a bit full of itself."), Q("farida", "Rowan! That's my favorite customer you just described."), N("She laughs until she has to hold the edge of the stall."), AFF2("farida", "made her laugh")]),
    O("\"Honestly, it just smells good.\"", [MEQ("Honestly? It just smells good."), Q("farida", "'Good' isn't a name, my dear. But your face said 'home'. I'll call it Homecoming.")])
  ] },
  N("She writes the new name on a fresh label, presses it onto the jar with her thumb, and then, on a paper spice bag, writes something else for you: a recipe, in a quick slanting hand."),
  { time: 45 },
  Q("farida", "Twelve. Dates and almonds, for the walk. The rice, for your friend who cooks; tell him seven spices and no measuring. And a card from the tin under the stall. Merrick pays me in cards when he's short. He is always short."),
  ...J.PAY("c_blend_name")
] });

// Tinka: einen Hero als Kostüm anprobieren
const FIT = [["Tazune, the Angry Hot-Blood", "Tazune", "a jacket held together with forty safety pins and a scarlet sash"], ["Mirjam, the Fallen Cute Angel", "Mirjam", "cardboard wings, one of them deliberately broken, and a halo on a coat hanger"], ["Nieht, the Blitz Blade", "Nieht", "a long black coat with silver tape lightning down the back"]];
J.add({ id: "c_hero_fitting", color: "green", title: "LIVING MANNEQUIN · MAISON TOPDECK", by: "tinka", pay: 10, from: 50,
  place: "Maison Topdeck, Main Street", hours: "Tue–Sat, 9 AM–5 PM",
  slip: "LIVING MANNEQUIN WANTED · STAND STILL FOR TWO HOURS WHILE I PIN A HERO ONTO YOU · COSTUME FOR THE CARD PARADE · DON'T BREATHE ON THE GLUE · 10 SC AND YOU KEEP THE OFFCUTS · T.H. Drawn in marker: a stick figure with spiky hair, covered in pins.",
  need: F("met_tinka"), needText: "T.H., Maison Topdeck. I haven't met the girl with the safety pins yet.",
  cards: FIT.map(f => f[0]).concat(["Perfect Disguise", "Cute Wings"]),
  give: [{ clothes: "tinka_pin_jacket", name: "Tinka's safety-pin waistcoat" }],
  site: [{ map: "town_north", tx: 45, ty: 15, lid: "boutique", label: "Maison Topdeck: stand still for the fitting", when: BOUTIQUE }],
  scene: "c_hero_fitting", status: () => "Maison Topdeck on Main Street, Tuesday to Saturday." });
scene("c_hero_fitting", { steps: [
  N("Tinka puts you on a wooden crate in the middle of the shop and walks round you twice, chewing, with a mouthful of pins."),
  Q("tinka", "Card parade on the square. Everybody comes as a Hero. I'm doing one off my own deck, and you're the right height, so congratulations, you're a Hero. Which one?"),
  { prompt: "Which Hero?", choice: FIT.map(([card, nm, look]) => O(nm + ".", [{ set: { c_fit: nm } }, N("Two hours of pins. When she finally turns you to the mirror you are wearing " + look + ", and you look, against all odds, exactly like the card.")])) },
  Q("tinka", "Don't. Move. Aurèle! Come and look!"),
  N("Aurèle comes out of the back room, looks at you for a very long time, and says: \"Yes.\" Tinka screams and throws a pin cushion at the ceiling."),
  AFF1("tinka", "stood still for two hours"),
  { time: 120 },
  Q("tinka", "Ten coins. And this one I made out of the offcuts while you were standing there. It's a waistcoat. Goes under your Academy jacket, so they can't stop you. It's yours. Wear it somewhere loud."),
  ...J.PAY("c_hero_fitting")
] });

// ═══════════════ Woche 9 ═══════════════
// Aurèle: Sleeves zu Decks kleiden
const SLV = [
  { who: "A fisherman with a deck full of sea Creatures and a soft spot for octopus.", ok: "Deep blue, with a ripple.", opts: ["Deep blue, with a ripple.", "Bright pink, with hearts.", "Plain black."] },
  { who: "A Second-Year girl with a fire deck so aggressive it frightens her own Heroes.", ok: "Ember orange, with a hard edge.", opts: ["Soft green, like moss.", "Ember orange, with a hard edge.", "Deep blue, with a ripple."] },
  { who: "An old man who plays the same control deck he played forty years ago, and wants it to look like it still matters.", ok: "Plain black.", opts: ["Plain black.", "Ember orange, with a hard edge.", "Gold foil, very loud."] },
];
J.add({ id: "c_sleeve_match", color: "green", title: "A FITTING FOR THREE DECKS", by: "aurele", pay: 15, from: 57,
  place: "Maison Topdeck, Main Street", hours: "Tue–Sat, 9 AM–5 PM",
  slip: "A FITTING · THREE CLIENTS WISH THEIR DECKS DRESSED · SLEEVES TO BE CHOSEN BY SOMEONE WHO PLAYS · 15 SC · A. FONTAINE. Only that, in very small, very exact capitals, in the middle of a large white card.",
  need: F("met_aurele"), needText: "A. FONTAINE, Maison Topdeck. I haven't met the tailor yet.",
  cards: ["Charme", "Cloak of Edge", "Cute Crown", "Masterpiece", "Perfect Disguise"],
  give: [{ sleeve: "random" }, { sleeve: "random" }, { clothes: "aurele_scarf", name: "A silk scarf cut by Aurèle" }],
  site: [{ map: "town_north", tx: 44, ty: 15, lid: "boutique", label: "Maison Topdeck: the deck fitting", when: BOUTIQUE }],
  scene: "c_sleeve_match", status: () => "Maison Topdeck on Main Street, Tuesday to Saturday." });
scene("c_sleeve_match", { steps: [
  N("On Aurèle's cutting table, where fabric usually lies, there are three deck boxes and a fan of sample sleeves in every color the shop has ever stocked."),
  Q("aurele", "A deck is worn. People forget. You choose. I watch."),
  { set: { c_slv_ok: 0 } },
  ...SLV.flatMap((c) => [N(c.who), { prompt: "Which sleeves?", choice: c.opts.map(o => O(o, o === c.ok ? [{ add: { c_slv_ok: 1 } }, N("Aurèle says nothing. He moves the box one inch to the left, which means it is finished.")] : [N("A long pause. Aurèle takes the sleeves off again, gently, and lays them aside.")])) }]),
  { when: (s) => V(s, "c_slv_ok") === 3, say: "aurele", alias: ALIAS("aurele"), text: "A long pause before he speaks. \"...Yes.\"" },
  { when: (s) => V(s, "c_slv_ok") === 3, ...AFF2("aurele", "dressed all three decks right") },
  { when: (s) => V(s, "c_slv_ok") < 3, say: "aurele", alias: ALIAS("aurele"), text: "\"Mostly. Mostly is a beginning.\"" },
  N("Before you leave he takes a strip of silk from the remnant basket, cuts it in one movement, and folds it into your hand."),
  { time: 60 },
  Q("aurele", "Fifteen. Two packets of sleeves from the samples. The silk, for your neck. And a card. Clients pay in cards sometimes. I do not play. I like to look at them."),
  ...J.PAY("c_sleeve_match")
] });

// Dr. Aydın: Hände für einen Patienten mit gebrochenem Handgelenk
J.add({ id: "c_steady_hand", color: "green", title: "A PAIR OF HANDS · MULLIGAN CHEMIST", by: "yusuf", pay: 12, from: 57,
  place: "Mulligan Chemist, Main Street", hours: "Mon–Sat, 8:30 AM–6 PM",
  slip: "A PAIR OF HANDS WANTED · A PATIENT WITH A BROKEN WRIST REFUSES TO MISS HIS WEEKLY GAME · HOLD HIS CARDS, PLAY WHAT HE SAYS, NOTHING ELSE · 12 SC · DR. Y. AYDIN. A precise little drawing of a barometer, pointing to FAIR.",
  need: F("met_yusuf"), needText: "DR. Y. AYDIN. I haven't met the chemist yet.",
  cards: ["Healing Potion", "Elixir of Recovery", "Cure", "Nicolas, the Hidden Alchemist", "Life Serum"],
  give: [{ item: "Ginger Tea" }, { pack: "signature" }],
  site: [{ map: "town_north", tx: 13, ty: 15, lid: "main_street", label: "Mulligan Chemist: be the patient's hands", when: AND(MOSA, IN("08:30", "18:00")) }],
  scene: "c_steady_hand", status: () => "Mulligan Chemist on Main Street, Monday to Saturday." });
scene("c_steady_hand", { steps: [
  N("In the back room of the chemist's a retired ferryman sits with his right arm in plaster from the knuckles to the elbow, glaring at a deck box he can't open."),
  Q("yusuf", "Fractured scaphoid. Six weeks. He has played the same opponent every Thursday for eleven years and will not hear of missing one. I prescribed you."),
  N("The opponent arrives, an old woman with a thermos. You sit at the ferryman's elbow and hold his hand of cards like a fan. He tells you what to play. You play it."),
  N("Halfway through he tells you to play a card that, as far as you can see, loses him the game."),
  { choice: [
    O("Play it. Hands, not head.", [N("You play it. The old woman frowns, thinks, and makes exactly the move he wanted her to make. Two turns later he wins."),
      Q("yusuf", "Precisely as prescribed."), N("One eyebrow goes up, which from him is applause."), AFF2("yusuf", "followed the prescription")]),
    O("Quietly ask if he's sure.", [N("You lean down and ask if he's sure. He goes red to the ears and says yes, loudly, and the old woman hears every word of it."),
      N("She doesn't fall for it now. He loses, and tells you so for ten minutes."), Q("yusuf", "A precise question. At an imprecise moment.")])
  ] },
  { time: 90 },
  Q("yusuf", "Twelve. A tin of ginger tea, which is good for the stomach and for the patience. And a pack of the set I play. Potions, mostly. Read the labels."),
  ...J.PAY("c_steady_hand")
] });

// ═══════════════ Woche 10 ═══════════════
// Clementine: unzustellbare Briefe mit Karten darin
J.add({ id: "c_dead_letters", color: "green", title: "DEAD LETTERS · FORTY YEARS OF THEM", by: "clementine", pay: 15, from: 64,
  place: "The post office, Old Lanes", hours: "Mon–Fri 9 AM–4 PM, Sat 9 AM–noon",
  slip: "DEAD LETTERS · FORTY YEARS OF UNDELIVERABLE POST · MANY CONTAIN CARDS · CAREFUL READERS OF ADDRESSES ONLY · 15 SC · C. ARBUCKLE. Every line ruled in pencil first, then erased.",
  need: F("met_clementine"), needText: "C. ARBUCKLE, the post office. I haven't met the postmistress yet.",
  cards: ["Homecoming", "Reunion", "Transmission", "Birthday Present", "Letter of Misinformations"],
  give: [{ item: "Found Card with Note" }, { item: "Posted Postcard" }, { clothes: "shoes_postal", name: "A pair of Post Office boots" }],
  site: [{ map: "old_lanes", tx: 54, ty: 30, lid: "w_well_court", label: "The post office: the dead letters", when: POST }],
  scene: "c_dead_letters", status: () => "The post office in the Old Lanes, weekdays or Saturday morning." });
scene("c_dead_letters", { steps: [
  N("Clementine has a tea chest open on the counter, full of envelopes: yellowed, stamped, re-stamped, and stamped again RETURN TO SENDER, SENDER UNKNOWN."),
  Q("clementine", "Forty years of them, dear. Addresses that aren't there anymore. People who aren't there anymore. And half of them rattle."),
  N("They do. Birthday cards with a Pixel Parties card tucked inside. A Hero mailed to a grandson. A Rare, with a note: \"You were right about this one.\""),
  N("One envelope is addressed in a careful old hand to THE CARD TABLE, BAKERY, WELL COURT. Postmarked 1979."),
  { choice: [
    O("\"That's Bram's bakery. Take it to him.\"", [MEQ("That's the bakery at Well Court. Bram's. His father had the card table there, didn't he?"),
      Q("clementine", "Well Court! Of course. They renumbered the lane in eighty-one and nobody told the post. Nobody ever tells the post."),
      N("She sets it aside on a shelf of its own, with a label in tiny perfect letters: DELIVER BY HAND."), AFF2("clementine", "read the address properly")]),
    O("\"File it. Nobody's going to claim it now.\"", [MEQ("File it. Nobody's going to claim it after forty years."), Q("clementine", "Somebody always claims it, dear. Eventually. That's what the chest is for.")])
  ] },
  N("By closing the chest is a third emptier, and there is a pile of envelopes marked DELIVER BY HAND, and Clementine is humming."),
  { time: 120 },
  Q("clementine", "Fifteen. And the ones nobody will ever claim: a card with a note on it, and a postcard somebody wrote and never sent. Read it. It's lovely. Then send something yourself."),
  ...J.PAY("c_dead_letters")
] });

// Bürgermeister: Schaupartie für das Gemeindeblatt
J.add({ id: "c_photo_match", color: "green", title: "EXHIBITION GAME · THE MAYOR VS. A STUDENT", by: "augustin", pay: 20, from: 64,
  place: "The Town Hall steps, Market Square", hours: "Mon–Fri, 9 AM–noon",
  slip: "EXHIBITION GAME · YOUR MAYOR VS. AN ACADEMY STUDENT · TOWN HALL STEPS · PHOTOGRAPHER PRESENT · SLOGAN PROVIDED · 20 SC · A. PELLETIER, MAYOR. \"Town and Gown, Hand in Hand!\" is printed across the top in a font that has clearly been chosen by committee.",
  need: F("met_augustin"), needText: "A. PELLETIER, MAYOR. I've never met the mayor.",
  cards: ["Local Idol", "Fans in High Positions", "Epic Entrance", "Live Show", "Declare the Winner"],
  give: [{ item: "Printed Photograph" }, { pack: "random" }, { clothes: "pants_morning", name: "A pair of the mayor's striped trousers" }],
  site: [{ map: "market", tx: 26, ty: 22, lid: "w_townhall", label: "The Town Hall steps: the exhibition game", when: AND(MOFR, IN("09:00", "12:00")) }],
  scene: "c_photo_match", status: () => "The Town Hall steps, weekday mornings." });
scene("c_photo_match", { steps: [
  N("A folding table on the Town Hall steps, a tablecloth with the town crest, and the Mayor in his chain of office, holding a deck he has very obviously borrowed from the Sleeve & Binder this morning."),
  { say: "greta", alias: ALIAS("greta"), text: "[[greta|The photographer]] squints through her camera. \"Chain to the left, Mayor. Student to the right. Cards up. Smile like you've won.\"" },
  Q("augustin", "Citizens! Today the Town and the Academy meet across the table, as equals, as neighbors, as players!"),
  N("He plays his first card upside down. Then he plays a Spell as if it were a Creature. The photographer takes eleven pictures of this."),
  { choice: [
    O("Quietly help him, so the game is real.", [N("You lean across and turn his card the right way up, and murmur what it does. By the end he's playing properly, and enjoying it, and loses only by a little."),
      Q("augustin", "A real game! I PLAYED. Did you see? I played!"), N("For a moment he forgets to make a speech."), AFF2("augustin", "helped him play a real game")]),
    O("Let him win for the photograph.", [N("You let him win. The photograph of his triumphant face goes on the front of the newsletter."), Q("augustin", "Town and Gown, Hand in Hand! And Town slightly ahead!"), AFF1("augustin", "let him win for the camera")]),
    O("Beat him in three turns.", [N("You beat him in three turns. The photographer gets a wonderful picture of his face."), Q("augustin", "Ha! Ha. A lesson in humility, citizens. The Academy teaches us all.")])
  ] },
  { time: 60 },
  Q("augustin", "Twenty from the civic fund! A signed print for your wall! A pack, for the future of the game! And a card, from the town's own collection, which I didn't know we had until this morning!"),
  ...J.PAY("c_photo_match")
] });

// ═══════════════ Woche 11 ═══════════════
// Ola: Straßenmusik mit Karten
J.add({ id: "c_busking", color: "green", title: "BUSKING PARTNER · YOU DEAL, I SING", by: "ola", pay: 10, from: 71,
  place: "The bandstand, Market Square", hours: "market days (Wed & Sat), 10 AM–1 PM",
  slip: "BUSKING PARTNER WANTED · YOU DEAL A CARD, I SING ITS SONG · WE SPLIT THE HAT · 10 SC GUARANTEED, THE HAT IS NOT · O.B. A tiny line of music notes runs along the bottom and off the edge of the paper.",
  need: F("met_ola"), needText: "O.B. I haven't met the girl with the guitar yet.",
  cards: ["Singing", "Ballad Harpyformer", "Tempeste Moana, the Rain Singer", "Shanty Harpyformer", "Performance"],
  give: [{ coins: 4 }, { sleeve: "rain-singer" }, { item: "Honey Cough Drops" }, { clothes: "shoes_tap", name: "Ola's second-best tap shoes" }],
  site: [{ map: "market", tx: 51, ty: 38, lid: "w_market", label: "The bandstand: deal for Ola's songs", when: MARKET_DAY }],
  scene: "c_busking", status: () => "The bandstand on the Market Square, Wednesday or Saturday morning." });
scene("c_busking", { steps: [
  N("Ola sits on the bandstand steps with her guitar and an upturned hat. You get a stool, a deck of forty cards, and one rule: whoever drops a coin in the hat cuts the deck, and you turn the top card."),
  Q("ola", "Every card's got a song. You just have to listen hard enough... and then make it up."),
  N("A fisherman turns up a Shanty Harpyformer, and Ola does four verses about a ship that is also a choir. A small girl turns up a Cute Bunny, and Ola sings so softly the whole market leans in."),
  N("Then an old man in a tweed cap cuts the deck and you turn up Salute to the Fallen. The square goes quiet."),
  { choice: [
    O("Look at Ola, and let her decide.", [N("Ola looks at the card, then at the old man, then plays something slow and low that nobody has heard before. He stands very still until the last note."),
      N("He puts a whole note in the hat, folded small, and walks off without a word."), Q("ola", "...that one was his. I just found it for him."), AFF2("ola", "trusted her with the hard card")]),
    O("Quietly slip it back and turn the next card.", [N("You slip it back and turn the next one: a Cheering Rabbit. Ola sings something bouncy. The old man smiles, a little, and moves on."), Q("ola", "Kind. Not brave. Kind's okay too.")])
  ] },
  { time: 150 },
  Q("ola", "Ten, like I said. And the hat, split. And these, for your throat, because you were humming the whole time, don't deny it. And sleeves somebody tipped me. Who tips in sleeves? This island."),
  ...J.PAY("c_busking")
] });

// Xavi: drei neue Eissorten, jede braucht eine Karte
const ICE = [
  { what: "a pale sorbet that tastes like biting into cold fruit straight off the tree", ok: "Golden Apple.", opts: ["Golden Apple.", "Bottled Flame.", "Heart of Ice."] },
  { what: "a chili-chocolate scoop that starts sweet and then sets your tongue on fire", ok: "Bottled Flame.", opts: ["Heart of Ice.", "Bottled Flame.", "Golden Apple."] },
  { what: "a mint so cold your teeth ache and your eyes water", ok: "Heart of Ice.", opts: ["Golden Apple.", "Heart of Ice.", "Bottled Flame."] },
];
J.add({ id: "c_flavor_cards", color: "green", title: "TASTERS WANTED · THREE NEW FLAVORS", by: "xavi", pay: 10, from: 71,
  place: "Xavi's ice cream stand, the Terraces", hours: "Tue–Sun, 11 AM–7 PM",
  slip: "TASTERS WANTED · THREE NEW FLAVORS, EACH NAMED AFTER A CARD · I KNOW WHICH CARD, DO YOU? · PAID IN COIN AND IN CONES · 10 SC · XAVI. The slip has a drip stain on it, perfectly round.",
  need: F("met_xavi"), needText: "XAVI, the ice cream stand. I haven't met him yet.",
  cards: ["Heart of Ice", "Icy Slime", "Elixir of Cold", "Slippery Fridge", "Golden Apple"],
  give: [{ item: "Shave Ice" }, { recipe: "xavi_salt_fig" }],
  site: [{ map: "terraces", tx: 45, ty: 42, lid: "w_terrace_view", label: "The ice cream stand: taste the new flavors", when: AND(TUSU, IN("11:00", "19:00")) }],
  scene: "c_flavor_cards", status: () => "Xavi's stand on the Terraces, any day but Monday." });
scene("c_flavor_cards", { steps: [
  N("Xavi lines up three tiny cups on the counter of the stand and covers the labels with his hand like a dealer."),
  Q("xavi", "Breaking news! Three flavors! Each one is a card! You taste, you guess the card, I tell you if your tongue is a genius."),
  { set: { c_ice_ok: 0 } },
  ...ICE.flatMap((c) => [N("The next cup: " + c.what + "."), { prompt: "Which card is it?", choice: c.opts.map(o => O(o, o === c.ok ? [{ add: { c_ice_ok: 1 } }, Q("xavi", "YES. A genius tongue. Next!")] : [Q("xavi", "Ooh, no. But interesting. Write that down, I might make that one too.")])) }]),
  { when: (s) => V(s, "c_ice_ok") === 3, say: "xavi", alias: ALIAS("xavi"), text: "\"Three out of three! You're hired. Not really. But in my heart, hired.\"" },
  { when: (s) => V(s, "c_ice_ok") === 3, ...AFF2("xavi", "guessed all three flavors") },
  { when: (s) => V(s, "c_ice_ok") < 3, ...AFF1("xavi", "tasted for him") },
  N("Then he leans over the counter and, very seriously, tells you the secret of his best flavor, which is salt, and writes it on a cone sleeve."),
  { time: 45 },
  Q("xavi", "Ten. One shave ice for now. The fig ripple, written down, for your friend who cooks; don't let him change the salt. And a card. Customers leave them in the tip jar. I don't know why. I love it."),
  ...J.PAY("c_flavor_cards")
] });

// ═══════════════ Woche 12 ═══════════════
// Elowen: das Gästebuch mit den Karten
J.add({ id: "c_guestbook", color: "green", title: "THE GUESTBOOK · THIRTY YEARS OF CARDS", by: "elowen", pay: 15, from: 78,
  place: "Seaview Rooms, the Terraces", hours: "daily, 7 AM–9 PM",
  slip: "NEAT HANDS WANTED · THE GUESTBOOK AT SEAVIEW ROOMS: THIRTY YEARS OF GUESTS HAVE LEFT A CARD IN IT · EACH WANTS LISTING · 15 SC · E. TRASK. The slip is written on the back of a luggage label from Rotterdam.",
  need: F("met_elowen"), needText: "E. TRASK, Seaview Rooms. I haven't met the landlady yet.",
  cards: ["Tarleinn the Traveler", "Nomu, Wanderer of Worlds", "Expedition", "Treasure Hunter's Backpack", "Perilous Journey"],
  give: [{ item: "Faded Postcard" }, { sleeve: "stargazer" }],
  site: [{ map: "terraces", tx: 53, ty: 42, lid: "w_terrace_view", label: "Seaview Rooms: list the guestbook cards", when: IN("07:00", "21:00") }],
  scene: "c_guestbook", status: () => "Seaview Rooms on the Terraces, any day." });
scene("c_guestbook", { steps: [
  N("The guestbook is as thick as a family Bible. Every few pages a card has been slipped between the leaves, and beside each one, a guest has written their name and where they were going next."),
  Q("elowen", "Thirty years. Name, card, date, next port. In this ledger. Neat. Don't lick the pencil."),
  N("A sailor bound for Valparaíso left a Tarleinn. A honeymoon couple left two halves of a torn card, one on each page. A man who stayed one night in 1997 left a Rare and wrote only: \"Couldn't sleep. Thank you.\""),
  N("On the inside of the back cover, in light pencil, there are columns of tiny numbers: little tallies, like scores, that go on for years."),
  { choice: [
    O("Ask about the pencil numbers.", [MEQ("What are the little numbers in the back?"),
      Q("elowen", "Arithmetic."), N("She takes the book from you, closes it, and gives it back open at the page you were on."), Q("elowen", "Next card, please.")]),
    O("Say nothing about them, and keep listing.", [N("You leave the numbers alone and keep listing. After a while she puts a cup of very strong tea at your elbow without a word."),
      Q("elowen", "You don't pry. Most people pry. Their luggage always has the most stickers."), AFF2("elowen", "didn't pry")])
  ] },
  { time: 120 },
  Q("elowen", "Fifteen. A postcard a guest left and never posted; I don't post other people's postcards, but you may keep it. Sleeves somebody forgot in Room 3. And a card from the duplicates. Some guests leave the same one twice. I never tell them."),
  ...J.PAY("c_guestbook")
] });

// László: Übungspartie „ohne Einsatz“ (Duell, Wette optional)
J.add({ id: "c_no_stakes", color: "green", title: "PRACTICE OPPONENT · STRICTLY NO STAKES", by: "laszlo", pay: 10, from: 78,
  place: "Seaview Rooms, the Terraces (the bench outside)", hours: "daily, noon–6 PM",
  slip: "PRACTICE OPPONENT WANTED · ONE FRIENDLY GAME · STRICTLY NO STAKES (REALLY) · 10 SC FOR YOUR TIME, PAID IN ADVANCE OF MY NEXT WIN · L.V. The word REALLY is underlined, and then underlined again by somebody else, with a question mark.",
  need: F("met_laszlo"), needText: "L.V. I haven't met him yet.",
  cards: ["Luck", "Liquid Luck", "Bluff", "Willy, the Valiant Leprechaun", "Blood-Soaked Coin"],
  give: [{ item: "Playing Cards" }],
  site: [{ map: "terraces", tx: 51, ty: 42, lid: "w_terrace_view", label: "The bench outside Seaview Rooms: a friendly game", when: IN("12:00", "18:00") }],
  scene: "c_no_stakes", status: () => "The bench outside Seaview Rooms, any afternoon." });
scene("c_no_stakes", { steps: [
  N("László is on the bench outside Seaview Rooms in his best waistcoat, shuffling one-handed with a sound like a small bird."),
  Q("laszlo", "My friend! A friendly game. No stakes, as I promised on the paper. Practice. Interesting practice."),
  N("He deals. Halfway through the first shuffle he looks up, casually."),
  Q("laszlo", "Unless... a small side bet. Five coins. Purely to keep the mind sharp. Friendly. Small."),
  { set: { c_lz_bet: 0 } },
  { choice: [
    O("\"The slip said no stakes.\"", [MEQ("The slip said no stakes. Really, with two underlines."), Q("laszlo", "So it did. So it did. You read the small print. Interesting."), AFF1("laszlo", "held him to his slip")]),
    O("\"Five coins. Fine.\"", [MEQ("Five coins. Fine."), { set: { c_lz_bet: 1 } }, Q("laszlo", "Wonderful. Now it's a game.")], { when: (s) => (s.coins || 0) >= 5 })
  ] },
  { duel: "c_no_stakes", opponent: "laszlo", opponentName: "László Vrba", mustWin: false,
    onWin: [Q("laszlo", "Interesting. Very interesting. I let you have that one. Practice.")],
    onLose: [Q("laszlo", "Interesting! You played very well, for someone who lost.")] },
  { when: (s) => V(s, "c_lz_bet") === 1 && (s.duels || {}).c_no_stakes === "won", coins: 5, text: "He pays the five with a flourish, out of a pocket that turns out to be nearly empty." },
  { when: (s) => V(s, "c_lz_bet") === 1 && (s.duels || {}).c_no_stakes !== "won", coins: -5, text: "You pay him the five. He tucks it away with a sigh of real tenderness." },
  { say: "elowen", alias: ALIAS("elowen"), text: "From the doorway, without looking up from a suitcase she is labeling: \"Mr. Vrba. The rent.\"" },
  Q("laszlo", "Mrs. Trask! The rent is in the post. Spiritually."),
  { time: 75 },
  Q("laszlo", "Your ten, as promised. Do not tell Mrs. Trask where it came from. And a deck of real playing cards, because every gentleman should own one, and a card from my binder, a lucky one. It never worked for me. Maybe it likes you."),
  ...J.PAY("c_no_stakes")
] });

// ═══════════════ Woche 13 ═══════════════
// Bram: Tauschkreis für Kartenbrot-Doppel (Kette nach dem Hundert-Laib-Morgen)
J.add({ id: "c_card_trades", color: "green", title: "CARD BREAD COMPLAINT · FOUR OF THE SAME", by: "bram", pay: 10, from: 85, up: DONE("c_hundred_loaves"),
  place: "The bakery at Well Court, Old Lanes", hours: "any morning, 7 AM–noon",
  slip: "COMPLAINT RECEIVED · A BOY HAS FOUND THE SAME COMMON IN FOUR LOAVES · SOMEBODY WHO KNOWS ABOUT SWAPPING, PLEASE · 10 SC AND BREAD · B. DE WIT. The complaint itself is pinned underneath, written in green crayon.",
  cards: ["Trade", "Supply Chain", "Crum, the Class Pet", "Cheering Rabbit", "Arms Trade"],
  give: [{ item: "Card Bread", n: 2 }, { item: "Coconut Rolls" }],
  site: [{ map: "old_lanes", tx: 24, ty: 29, lid: "w_well_court", label: "The bakery: sort out the card swap", when: IN("07:00", "12:00") }],
  scene: "c_card_trades", status: () => "The bakery at Well Court, any morning." });
scene("c_card_trades", { steps: [
  N("In the bakery, on the bench by the window, [[leo|a boy with a gap in his teeth]] sits with four identical cards fanned out on his knee like a losing hand. Bram points at him with a bread paddle."),
  Q("bram", "Four loaves. Four the same. He says I do it on purpose. I do not do it on purpose."),
  Q("leo", "FOUR. Four Crums. I don't even LIKE Crum. I mean I like Crum. But FOUR."),
  N("Through the window you can see [[luz|his twin sister]] and [[nell|a skinny girl with a grin]] eating their own Card Bread on the wall. Both of them, it turns out, have cards they don't want either."),
  { choice: [
    O("Set up a swap circle on the bench, everybody puts in their doubles.", [N("You call them in. Everybody puts their doubles face up on the bench and takes one in turn, youngest first. It takes twenty minutes and involves one very serious negotiation over a foil sticker."),
      N("Leo leaves with one Crum and three cards he's never had. Luz leaves with something sparkly. Nell leaves with something she definitely didn't put in."),
      Q("bram", "Hm. A market. In my bakery. Good."), AFF1("bram", "turned the complaint into a market"), AFF1("leo", "set up the swap"), AFF1("luz", "set up the swap")]),
    O("\"Keep them. Four Crums is a deck theme.\"", [MEQ("Keep them. Four Crums is practically a deck theme."), Q("leo", "...is it?"), N("He looks at them in a new light. Bram sighs into his flour."), AFF1("leo", "gave his Crums a purpose")])
  ] },
  { time: 45 },
  Q("bram", "Ten. Two loaves. Coconut rolls; they're from yesterday, they're better from yesterday. Go."),
  ...J.PAY("c_card_trades")
] });

// Hesper: die Antwort aus Leith (Kette nach der Fernpartie)
J.add({ id: "c_hesper_reply", color: "green", title: "THE REPLY FROM LEITH", by: "hesper", pay: 12, from: 85, up: DONE("c_hesper_post"),
  place: "Quigley & Daughter, Main Street", hours: "Mon–Sat, 9 AM–5:30 PM",
  slip: "THE REPLY HAS COME · MOVE THIRTY · COME AND SEE, YOU STUCK THE STAMP ON · 12 SC · H. QUIGLEY. The Q has been written three times, each one more excited than the last.",
  cards: ["Declare the Winner", "Secret Spell Book", "Tushu, the Knowledge Keeper", "Reunion", "Homecoming"],
  give: [{ sleeve: ["threads-of-fate", "detective-board"] }, { item: "Fine Fountain Pen" }],
  site: [{ map: "town_north", tx: 21, ty: 46, lid: "main_street", label: "Quigley & Daughter: read the reply from Leith", when: MAIN }],
  scene: "c_hesper_reply", status: () => "Quigley & Daughter on Main Street, Monday to Saturday." });
scene("c_hesper_reply", { steps: [
  N("Hesper is waiting with the postcard in both hands, unopened, which is impossible for a postcard. She has simply not let herself turn it over."),
  Q("hesper", "I waited for you. You stuck the stamp on."),
  { when: (s) => V(s, "c_hes_move") === 1, text: "She turns it over. The move from Leith: a desperate attack, exactly as you said it would come. Hesper's board was ready for it. It's over in two moves. She has won the game." },
  { when: (s) => V(s, "c_hes_move") === 2, text: "She turns it over. Your attack worked, mostly. The game went on for nineteen more postcards and ended, on this one, in a draw that both of them were obviously delighted with." },
  { when: (s) => V(s, "c_hes_move") !== 1 && V(s, "c_hes_move") !== 2, text: "She turns it over. The Spell from March came too late. The game is lost, gracefully, in the handwriting of somebody who enjoyed every week of it." },
  N("Under the move, in smaller writing, there is a postscript. Hesper reads it, and goes very still."),
  Q("hesper", "'P.S. Saw your Imogen in Edinburgh at Easter. She asked after you. She didn't know if she was allowed to.'"),
  N("The shop is quiet. Behind the counter there is a chair nobody sits in, under the sign that says & DAUGHTER."),
  { choice: [
    O("\"Write back. Tell her she's allowed.\"", [MEQ("Write back. Tell your friend to tell her she's allowed."),
      N("Hesper takes the best card in the shop out of a drawer, the heaviest one, and a nib she clearly never uses. Her hand is shaking a little. She writes anyway."),
      Q("hesper", "Feel the card. Sorry. Feel it. It has to be the right one."), AFF2("hesper", "told her to write back")]),
    O("Say nothing, and let her decide.", [N("You don't say anything. After a long time she puts the postcard in her apron pocket, not in the drawer with the others."), AFF1("hesper", "let her decide")])
  ] },
  { time: 60 },
  Q("hesper", "Twelve. And a fountain pen. It's a good one. It was going to be a present for somebody, years ago. Now it's a present for somebody. And a card from the game. She'd want you to have it; I'll tell her."),
  ...J.PAY("c_hesper_reply")
] });

// ═══════════════ Woche 14 ═══════════════
// Dex: der Kindertisch am Samstag (Kinderturnier)
J.add({ id: "c_kids_table", color: "green", title: "SATURDAY KIDS' TABLE · ORGANIZER WANTED", by: "dex", pay: 20, from: 92,
  place: "The Sleeve & Binder, Main Street", hours: "Saturday, 10 AM–2 PM",
  slip: "SATURDAY KIDS' TABLE · BEGINNERS' TOURNAMENT, EIGHT PLAYERS, AGES SIX TO TWELVE · JUNO IS ON THE FERRY · SOMEBODY RESPONSIBLE · 20 SC · D.Q. Underneath, in Mika's looser hand: \"bring snacks. trust me.\"",
  need: OR(F("met_dex"), F("met_mika")), needText: "MUST HAVE BEEN IN THE SHOP AT LEAST ONCE. I've never been introduced to anyone behind that counter.",
  cards: ["Cheering Rabbit", "Super Fan", "Tobi, the Average Student", "Celia, the Class Clown", "Rosie, the School Idol"],
  give: [{ pack: "random", n: 2 }, { item: "Tournament Bracket" }],
  site: [{ map: "town_north", tx: 23, ty: 31, lid: "card_shop", label: "The Sleeve & Binder: run the kids' table", when: AND(ON(5), IN("10:00", "14:00")) }],
  scene: "c_kids_table", status: () => "The Sleeve & Binder, Saturday from ten." });
scene("c_kids_table", { steps: [
  N("Eight children, eight starter decks, one long table, and a bracket drawn on the back of a poster. Dex hands you a pencil and retreats behind the counter like a man taking shelter."),
  Q("dex", "Pairings, timekeeping, tears. I'm here if somebody tries to trade a pet."),
  { prompt: "Round one. How do you pair them?", choice: [
    O("Draw names out of a deck box.", [N("You draw names out of an empty deck box. Fair, quick, and everybody saw it. Nobody argues, which is a small miracle.")]),
    O("Oldest against youngest, to be gentle.", [N("Oldest against youngest. The twelve-year-olds are insulted and the six-year-olds win twice anyway, which settles the matter.")])
  ] },
  N("Round two, a boy of seven loses to a girl of six and bursts into tears so loud the shop goes silent."),
  { choice: [
    O("Sit down with him and replay his best turn.", [N("You sit on the floor with him and replay his best turn, the one where he nearly won. By the end of it he's explaining it to you, and by the end of that he's stopped crying."),
      Q("dex", "That's the job. That's the whole job. Ten years on the circuit and nobody ever did that for me."), AFF2("dex", "looked after the crying kid")]),
    O("Give him a sleeve from the prize box to cheer him up.", [N("You give him a shiny sleeve from the prize box. He stops crying immediately and becomes very interested in putting it on the wrong card.")])
  ] },
  N("The final is between the girl of six and a solemn boy of eleven. She wins. He shakes her hand like a statesman. Everybody gets a sticker, a pack and a cup of squash, and nobody trades a pet."),
  { time: 240 },
  Q("dex", "Twenty. Two packs from the prize support. And the bracket, signed by every one of them. Some of those names'll be at the Academy one day. Keep it."),
  ...J.PAY("c_kids_table")
] });

// Juno: Regelquiz für die Schiedsrichterprüfung
const QUIZ = [
  { q: "\"A card falls on the floor while you're shuffling. Your opponent saw what it was. What happens?\"", ok: "\"Stop. Call a judge. It goes back in and the deck gets shuffled again.\"",
    opts: ["\"Stop. Call a judge. It goes back in and the deck gets shuffled again.\"", "\"It goes on the bottom of the deck.\"", "\"Whoever picks it up gets it.\""] },
  { q: "\"A player says 'end of turn', then remembers a card and tries to play it. Allowed?\"", ok: "\"No. The turn ended when they said it.\"",
    opts: ["\"Yes, if it's quick.\"", "\"No. The turn ended when they said it.\"", "\"Only if the opponent agrees.\""] },
  { q: "\"A spectator points at the winning move. What do you do?\"", ok: "\"Remove the spectator. The game goes on as if nothing happened.\"",
    opts: ["\"Restart the game.\"", "\"Give the win to the other player.\"", "\"Remove the spectator. The game goes on as if nothing happened.\""] },
];
J.add({ id: "c_judge_quiz", color: "green", title: "QUIZ ME · JUDGE CERTIFICATION", by: "juno", pay: 10, from: 92,
  place: "The Sleeve & Binder, Main Street", hours: "Saturday, 2–5 PM",
  slip: "QUIZ ME · LEVEL-TWO JUDGE CERTIFICATION NEXT MONTH · ONE HOUR OF QUESTIONS, BOTH WAYS · BRING A PENCIL AND NO OPINIONS · 10 SC · J. CASTELLANOS. Written in a hand so tidy it looks typeset.",
  need: F("met_juno"), needText: "J. CASTELLANOS. I haven't met the judge yet.",
  cards: ["Trial of Knowledge", "Wisdom", "See through the Ruse", "Detection", "Declare the Winner"],
  give: [{ item: "First-Edition Rulebook" }, { clothes: "dealer_visor", name: "Juno's spare dealer's visor" }],
  site: [{ map: "town_north", tx: 24, ty: 31, lid: "card_shop", label: "The Sleeve & Binder: quiz the judge", when: AND(ON(5), IN("14:00", "17:00")) }],
  scene: "c_judge_quiz", status: () => "The Sleeve & Binder, Saturday afternoon." });
scene("c_judge_quiz", { steps: [
  N("Juno has two copies of the tournament rules, two pencils, and a stopwatch, which she starts for no reason."),
  Q("juno", "I ask you three. Then you ask me thirty. That's the deal. Go."),
  { set: { c_quiz_ok: 0 } },
  ...QUIZ.flatMap((q) => [{ say: "juno", alias: ALIAS("juno"), text: q.q }, { prompt: "Your answer:", choice: q.opts.map(o => O(o, [ME(o), ...(o === q.ok ? [{ add: { c_quiz_ok: 1 } }, Q("juno", "Correct.")] : [Q("juno", "No. Page forty-one. Read it tonight.")])])) }]),
  { when: (s) => V(s, "c_quiz_ok") === 3, say: "juno", alias: ALIAS("juno"), text: "\"Three for three. You'd make a judge. Don't. It ruins every game you ever play again.\"" },
  { when: (s) => V(s, "c_quiz_ok") === 3, ...AFF2("juno", "answered every rules question") },
  { when: (s) => V(s, "c_quiz_ok") < 3, ...AFF1("juno", "quizzed her for an hour") },
  N("Then you quiz her for an hour out of the rulebook, picking the strangest rules you can find. She gets every single one right, and the last one before you've finished reading it."),
  { time: 75 },
  Q("juno", "Ten. And my old rulebook, the first edition. I've memorized it. It's annotated. Ignore the swearing in the margins of chapter six."),
  ...J.PAY("c_judge_quiz")
] });

// ═══════════════ Woche 15 ═══════════════
// Ravi: eine Quelle für „The Undercard“
J.add({ id: "c_undercard_tip", color: "green", title: "SOURCES WANTED · THE UNDERCARD", by: "ravi", pay: 10, from: 99,
  place: "Café Cantrip, Main Street (weekends)", hours: "Sat & Sun, 9 AM–5 PM",
  slip: "SOURCES WANTED · 'THE UNDERCARD', THE ISLAND'S ONLY CARD GOSSIP COLUMN · ANONYMITY GUARANTEED (MOSTLY) · 10 SC PER USABLE ITEM · R. The R is drawn with a little cape.",
  need: F("met_ravi"), needText: "Just R. I don't know who writes that column yet.",
  cards: ["Spreading Rumor", "Gather Intel", "Informant", "Enigma, the Seller of Secrets", "Letter of Misinformations"],
  give: [{ item: "Plain Black Notebook" }, { clothes: "press_pass", name: "A press pass from The Undercard" }],
  site: [{ map: "town_north", tx: 21, ty: 12, lid: "cafe", label: "Café Cantrip: meet the gossip columnist", when: AND(ON(5, 6), IN("09:00", "17:00")) }],
  scene: "c_undercard_tip", status: () => "Café Cantrip on Main Street, weekends." });
scene("c_undercard_tip", { steps: [
  N("Ravi is at the corner table of the café in sunglasses, indoors, with a newspaper he isn't reading. He lowers it two inches when you sit down."),
  { say: "ravi", alias: ALIAS("ravi"), text: "Leaning in, very low: \"You came. Nobody saw you come? Good. I need one item for Thursday's column. Card scene. Something true, ideally. Something juicy, essentially.\"" },
  { choice: [
    O("A true, harmless one: the organ stops at St. Brannoc's are labeled with cards.", [MEQ("Every stop on the organ at St. Brannoc's has a Pixel Parties card glued on it instead of a label. The kids shout 'Thunder Trumpet, verse two!'"),
      Q("ravi", "That's ADORABLE. That's a whole paragraph. That's a headline."), N("He writes it down in a tiny notebook with a pencil he pretends not to have."), AFF1("ravi", "gave him a true story")]),
    O("A juicy one about a classmate's losing streak.", [MEQ("One of the First-Years has lost nine games in a row and is pretending it's a strategy."),
      Q("ravi", "Ooh. Ooh. Names?"), N("You don't give a name. He writes it down anyway, and you feel slightly worse than you expected to."), AFF("ravi", -1, "gave him something unkind")]),
    O("\"Trade me one first.\"", [MEQ("You first. Trade me one."), Q("ravi", "A professional!"), N("He leans in and tells you that a rare card went missing from a display case on Main Street last week and came back on its own two days later, in a different sleeve. He looks very pleased with himself. You give him the organ stops in return."), AFF1("ravi", "traded gossip fairly")])
  ] },
  { time: 40 },
  Q("ravi", "Ten. A notebook, black, unremarkable, perfect for sources. And a card. Somebody paid me in cards for keeping their name out of the column. I'm not saying who. I'm saying it was a good card."),
  ...J.PAY("c_undercard_tip")
] });

// Leo & Luz: die Straßenmeisterschaft der Main Street (Kinder)
J.add({ id: "c_street_cup", color: "green", title: "REFEREE WANTED!!! MAIN STREET CHAMPIONSHIP", by: "leo", pay: 5, from: 99,
  place: "The pavement on Main Street, by the bench", hours: "Sat & Sun, 10 AM–5 PM",
  slip: "REFEREE WANTED!!! THE MAIN STREET CHAMPIONSHIP · PAVEMENT DIVISION · PAY: 5 SC AND SWEETS (REAL) · LEO + LUZ RUIZ. In two colors of crayon, two different handwritings, each correcting the other's spelling.",
  cards: ["Cute Familiar", "Cute Dog", "Cute Cat", "Cute Phoenix", "Bunny Bombs"],
  give: [{ item: "Jar of Boiled Sweets" }, { item: "Glass Marble" }, { clothes: "pants_referee", name: "The referee's striped trousers" }],
  site: [{ map: "town_north", tx: 39, ty: 34, lid: "main_street", label: "The pavement: referee the Main Street Championship", when: WEEKEND }],
  scene: "c_street_cup", status: () => "The pavement on Main Street, weekend daytime." });
scene("c_street_cup", { steps: [
  N("On the pavement by the bench a championship is in progress: a chalk-drawn board, two decks held together with hair ties, and an audience of one pigeon."),
  Q("leo", "You're the REFEREE. Luz says her card goes first and I say MY card goes first and..."),
  Q("luz", "...and he's WRONG, because mine is shinier."),
  N("Behind them, [[nell|a skinny girl with a grin]] is kneeling very still on the chalk board. She is kneeling on a card."),
  { prompt: "First ruling: whose card goes first?", choice: [
    O("\"Whoever's turn it is. Shiny doesn't count.\"", [MEQ("Whoever's turn it is goes first. Shiny doesn't count."), Q("luz", "...shiny SHOULD count."), Q("leo", "HA."), AFF1("leo", "ruled by the rules")]),
    O("\"Flip a coin.\"", [MEQ("Flip a coin."), N("You flip a coin. It rolls under the bench. All three of them spend five minutes under the bench, and come out friends.")])
  ] },
  { prompt: "And the card under Nell's knee?", choice: [
    O("\"Nell. Knee.\"", [MEQ("Nell. Knee."), N("Nell lifts her knee without a word. There is a card under it. She looks at you with enormous respect."), Q("nell", "Nobody ever checks the knee."), AFF1("nell", "checked the knee")]),
    O("Pretend not to see.", [N("You pretend not to see. Nell wins the next round, beams at you, and quietly gives the card back to Leo at the end, as if that had been the plan all along.")])
  ] },
  N("The championship ends in a three-way draw, which all three of them declare a victory. The pigeon does not attend the ceremony."),
  { time: 90 },
  Q("luz", "Five coins! From both of us! And the sweets are REAL, we promised..."),
  Q("leo", "...and a marble, and a card, the good one, not the one with the bite."),
  ...J.PAY("c_street_cup")
] });

// Merrick: Inventur im Haus voller Kisten (Kette nach der Marktstimme)
J.add({ id: "c_stockroom", color: "green", title: "STOCKTAKING · DO NOT LOOK INSIDE", by: "merrick", pay: 15, from: 99, up: DONE("c_market_voice"),
  place: "Merrick's house, north side of the Market Square", hours: "Mon, Tue, Thu & Fri, 3–7 PM",
  slip: "STOCKTAKING · MY HOUSE · 300 BOXES TO COUNT AND STACK · DO NOT LOOK INSIDE THE BOXES · DO NOT · 15 SC AND 15 CARDS NOBODY HAS SEEN · M. SLOANE (VOICE RESTORED, THANK YOU). Every DO NOT is in red.",
  cards: ["Mimic", "Mystery Box", "Treasure Chest", "Debt-O-Tron Model Missing Parts", "Treasure Hunter's Backpack"],
  give: [{ bulk: 15 }, { pack: "random" }],
  site: [{ map: "market", tx: 9, ty: 21, lid: "w_market", label: "Merrick's house: help with the stocktaking", when: AND(ON(0, 1, 3, 4), IN("15:00", "19:00")) }],
  scene: "c_stockroom", status: () => "Merrick's house on the Market Square, an afternoon that isn't a market day." });
scene("c_stockroom", { steps: [
  N("Merrick's house is boxes. Boxes in the hall, boxes up the stairs, boxes in the bath. Every one of them is taped shut and has a number on it in marker."),
  Q("merrick", "My friend! My voice! Restored! Now: count, stack, write the number. And whatever you do, do not open a box. A box opened is a box that's just cards. A box closed could be anything."),
  N("Two hours in, on the landing, one box has split along the side. Through the gap you can see the corner of a card with a gold edge."),
  { choice: [
    O("Tape it shut without looking.", [N("You find the tape and seal the split without looking, and write the number on top."),
      N("Merrick, coming up the stairs with three more boxes, sees you do it and stops."),
      { say: "merrick", alias: ALIAS("merrick"), text: "For once he doesn't shout. \"I looked inside a box once. Twenty years ago. Best card I ever saw.\" A pause. \"I sold it anyway, at the box price, to a boy who had saved for a month. Never looked again.\"" },
      AFF2("merrick", "sealed the box without looking")]),
    O("Take a quick peek.", [N("You take a quick peek. It's a Common with a gold-colored coffee stain on one corner."), N("Behind you, Merrick sighs, deeply, like a man whose favorite magic trick has just been explained."),
      Q("merrick", "And now it's just a card. You see? You see what you've done? Tape it, my friend. Tape it.")])
  ] },
  { time: 180 },
  Q("merrick", "Fifteen! Fifteen loose ones from the bottom of the stairs, unlooked-at! A pack, sealed, which is the same thing but shinier! And one card I chose for you myself, which is the closest I ever come to looking!"),
  ...J.PAY("c_stockroom")
] });

// ═══════════════ Woche 16 ═══════════════
// Dot: gefälschte Foils (Kette nach den Fundkarten)
const FAKES = [
  { text: "Foil one: the shine is right, but the back is a slightly different blue.", fake: true },
  { text: "Foil two: heavy, crisp, and the tiny print in the border is sharp under the lens.", fake: false },
  { text: "Foil three: the gold edge comes off on your thumb.", fake: true },
];
J.add({ id: "c_fake_foils", color: "green", title: "COUNTERFEIT FOILS · FORM 12", by: "dot", pay: 18, from: 106, up: DONE("c_found_cards"),
  place: "The constable's station, Main Street", hours: "Mon–Sat, 8 AM–noon",
  slip: "FORM 12 · COUNTERFEIT FOILS SOLD TO CHILDREN ON MAIN STREET · AN EXPERT EYE WANTED · CONSTABLE D. PRYOR. Underneath, smaller: \"The one from Form 7-B. You know who you are.\"",
  cards: ["Fake Legendary Sword", "See through the Ruse", "Truth-Seeing Eye", "Vena, the Bounty Huntress", "Wanted Poster"],
  give: [{ item: "Misprint Card" }, { pack: "random" }],
  site: [{ map: "town_north", tx: 47, ty: 46, lid: "main_street", label: "The constable's station: Form 12", when: AND(MOSA, IN("08:00", "12:00")) }],
  scene: "c_fake_foils", status: () => "The constable's station on Main Street, Monday to Saturday morning." });
scene("c_fake_foils", { steps: [
  N("On the station desk: three foils in evidence bags, a magnifying glass, and Constable Pryor's notebook open at a page headed SUSPECT: MAN IN A BLUE ANORAK (FERRY, SATURDAYS)."),
  Q("dot", "Children bought these off a man on Main Street. Two coins apiece. Some are real, he says. Which?"),
  { set: { c_fake_ok: 0 } },
  ...FAKES.flatMap((f) => [N(f.text), { prompt: "Real or fake?", choice: [
    O("Fake.", f.fake ? [{ add: { c_fake_ok: 1 } }, N("Dot writes FAKE in block capitals.")] : [N("Dot holds it up to the window for a long time, then writes REAL? in pencil.")]),
    O("Real.", !f.fake ? [{ add: { c_fake_ok: 1 } }, N("Dot writes REAL, and underlines it, which means the man in the anorak was telling the truth about exactly one thing.")] : [N("Dot rubs the edge with her thumb. Some of the gold comes off. She says nothing, which says everything.")])
  ] }]),
  { when: (s) => V(s, "c_fake_ok") === 3, say: "dot", alias: ALIAS("dot"), text: "\"Two fakes, one real. Same as mine.\" She closes the notebook. \"Gladys and I will be at the ferry on Saturday.\"" },
  { when: (s) => V(s, "c_fake_ok") === 3, ...AFF2("dot", "spotted the counterfeits") },
  { when: (s) => V(s, "c_fake_ok") < 3, say: "dot", alias: ALIAS("dot"), text: "\"Good enough for Form 12. I'll take them to Dex for a second look. Two pairs of eyes. That's procedure.\"" },
  NOTE("dot", "You helped her spot counterfeit foils sold to children on Main Street. She means to meet the seller at the Saturday ferry, with Gladys."),
  { time: 60 },
  Q("dot", "Eighteen. A misprint card from the evidence locker that's been there since before my time; nobody will ever claim it, it's printed upside down. A pack from the confiscated stock, sealed and genuine, I checked. And a card for your trouble."),
  ...J.PAY("c_fake_foils")
] });

// Farida: ein Tee für jemanden, der nicht mehr kommt (Kette nach der Gewürzmischung, drei Stufen)
J.add({ id: "c_jar_for_ezekiel", color: "green", title: "A DELIVERY · FOR A REGULAR WHO HASN'T COME", by: "farida", pay: 15, from: 106, up: DONE("c_blend_name"),
  place: "Farida's stall on the Market Square, then Church Hill", hours: "stall Tue–Sat 9 AM–5 PM; the churchyard by day",
  slip: "A DELIVERY, MY DEAR · ONE TIN OF TEA FOR A REGULAR WHO HAS NOT COME FOR THREE FRIDAYS · ASK AT THE TEAL STALL · 15 SC · F. HADDAD. The slip smells of black tea and something smoky.",
  cards: ["Secret Golden Spice", "Old Couple", "Reunion", "Salute to the Fallen", "Tea"],
  give: [{ cards: [[["Secret Spice Jar", "Spice Mortar", "Secret Red Spice"], "QUEST"], [["Gravedigger", "Graveyard Gathering", "Skeleton Bard"], "JOB"]] }],
  site: [
    { stage: 0, map: "market", tx: 49, ty: 38, lid: "w_market", label: "Farida's stall: collect the tea for the regular", when: STALL, scene: "c_jar_pick" },
    { stage: 1, map: "church_hill", tx: 25, ty: 18, lid: "w_graveyard", label: "The churchyard: bring Ezekiel his tea", when: IN("08:00", "17:30"), scene: "c_jar_give" },
    { stage: 2, map: "market", tx: 49, ty: 38, lid: "w_market", label: "Farida's stall: tell her about the regular", when: STALL, scene: "c_jar_back" }],
  status: (s) => { const st = J.stage(s, "c_jar_for_ezekiel");
    if (st === 0) return "Collect the tea at Farida's stall on the Market Square (Tue–Sat).";
    if (st === 1) return "Bring the tea to the churchyard on Church Hill.";
    return "Go back to Farida's stall and tell her."; } });
scene("c_jar_pick", { steps: [
  N("Farida has the tin ready, wrapped in brown paper and string, with a sprig of something dried tucked under the knot."),
  Q("farida", "Mr. Marsh. The sexton. Every Friday for nine years: a tin of the smoky black, a twist of cloves, and ten minutes of not talking, which I enjoy very much. Three Fridays now, nothing."),
  Q("farida", "People don't always come when they're unhappy, my dear. Sometimes that's exactly when they don't."),
  { item: "Loose Black Tea" }, J.STAGE("c_jar_for_ezekiel", 1),
  { time: 10 }
] });
scene("c_jar_give", { steps: [
  N("Ezekiel is at the far end of the churchyard, mending the lych-gate with slow, careful hands. He sees the brown paper parcel before he sees you."),
  { when: HAS("Loose Black Tea"), item: "Loose Black Tea", n: -1 },
  Q("ezekiel", "Ah. Farida's. She noticed."),
  N("He turns the tin over in his hands for a long time."),
  Q("ezekiel", "My knee. The hill is long in the wet. I didn't want her to see me take it slowly. Foolish. The dead take everything slowly, and I've never once minded them."),
  { choice: [
    O("\"I'll tell her it's your knee. Nothing else.\"", [MEQ("I'll tell her it's your knee. Nothing else."), Q("ezekiel", "Thank you. And tell her Friday. Slowly, but Friday."), { set: { c_fx_tea: 1 } }, AFF1("ezekiel", "carried his message plainly")]),
    O("\"Play a game with me while you drink it?\"", [MEQ("Have a cup now. I'll play you a hand while it brews."),
      N("He makes tea on a camping stove behind the sexton's cottage and you play one slow hand on the wall. He wins. He enjoys the tea more."),
      Q("ezekiel", "Tell her it was good. Tell her I'll come Friday."), { set: { c_fx_tea: 2 } }, AFF2("ezekiel", "had tea with him at the wall")])
  ] },
  J.STAGE("c_jar_for_ezekiel", 2),
  { time: 30 }
] });
scene("c_jar_back", { steps: [
  N("Farida listens to the whole thing with a jar of cloves in her hands, smelling it from time to time."),
  { when: (s) => V(s, "c_fx_tea") === 2, say: "farida", alias: ALIAS("farida"), text: "\"He made you tea? Mr. Marsh made somebody tea?\" She laughs, delighted. \"Then he's fine, and he'll come Friday, and I'll have a stool for his knee.\"" },
  { when: (s) => V(s, "c_fx_tea") !== 2, say: "farida", alias: ALIAS("farida"), text: "\"His knee. Of course. Proud men and hills.\" She sets a folding stool beside the stall. \"For Fridays.\"" },
  Q("farida", "You noticed a regular who hadn't come. Well, I noticed. You went. That's better."),
  FEEL("farida", "ezekiel", 1, "noticed he hadn't come"), AFF1("farida", "checked on her regular"),
  NOTE("farida", "Noticed when the sexton, Ezekiel Marsh, stopped coming for his Friday tea. You took it up to him: it was his knee."),
  { time: 20 },
  Q("farida", "Fifteen. And from the tin under the stall, two cards: one from Merrick's IOUs, and one Mr. Marsh paid me with years ago and I never had the heart to play."),
  ...J.PAY("c_jar_for_ezekiel")
] });

})(defineWorld, defineScene);
