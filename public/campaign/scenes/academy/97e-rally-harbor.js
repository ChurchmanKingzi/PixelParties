// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// TOWN RALLY: STATIONEN „race“ (Hafen, Captain Abel Stroud, Murmel blau) und „hold“ (Werft, Dunstan Keel, Murmel obsidian).
// Kern und Schnittstelle: 97-rally.js (STORY.rally = RL). Beide Stationen sind Duelle mit ZIEL (game-bridge.js `step.goal`, server.js
// academyGoalWrap); die Rundenanzeige im Duell zeigt es („WIN BY 3/5“ bzw. „HOLD 3/4“), der Server beendet die Partie am Zugbeginn:
//   · race — Spielgestalter 7.12.2026: „Wenn das wirklich ein Rennen sein und Speed etwas bedeuten soll, wäre das Ende des fünften
//     eigenen Zugs für ein zusammengewürfeltes Deck okay.“ Rowan muss mit dem Rallye-Deck bis zum ENDE SEINES RACE_X. EIGENEN ZUGS
//     gewinnen (egal wer anfängt: genau RACE_X eigene Züge); beginnt danach ein weiterer Zug, ist die Zeit um (Grund goal_missed).
//     Abel spielt dafür sein Renndeck „Regatta“ (academy/data/decks/rl_race.txt): leichte Boote — drei Idej Lords mit je 100 HP
//     und 120 Attack (ohne Idej Projections im Deck, also ungeschützt), keine Heilung, kein Schutz, keine Wiederbelebung; dafür Race
//     Boats und Fighting, die schnell zurückrammen (der Whale Race Boat trifft beide Seiten). Mit Hel/Bartas/Beato (850 HP) oder
//     Idej + Hel + Bartas (650 HP) gewann das Rallye-Deck im Test nie vor dem 7./8. eigenen Zug — es macht früh nur ~50 Schaden je
//     Zug. Freundlich, beliebig wiederholbar (RL.open).
//   · hold — Spielgestalter 7.12.2026: Deckstärke allein trägt kein Ausdauerduell. Dunstan spielt sein normales Werkstattdeck
//     „Good Wood Takes Time“ (academy_dunstan), aber mit Spielregeln des Duells: `goal.foe` = { extraAction: true, first: true } —
//     er hat in JEDER Action Phase eine Zusatz-Action und beginnt immer, außer Rowan hat einen Effekt, der ihn anfangen lässt
//     (server.js academyFirstPlayer). Die Plakette zeigt „FOE +1 ACT“, das Action Log jede Zusatz-Action, Dunstan sagt beides an.
//     Rowan muss noch stehen, wenn sein HOLD_N+1. Zug beginnen würde (Grund goal_survived, kein Sieg) — oder gewinnen.
//   Kalibriert CPU gegen CPU (PP_TRAIN, Rallye-Deck „Siege Crew“ als Spieler, Zielregeln im Trainingslauf nachgebildet), siehe unten.
// Belohnung je Station einmal: RL.MARBLE, ...RL.PICK() (1 aus 3), Rally Tokens (race 2, hold 3). Danach kommt man nicht mehr hinein
// (die Figur sagt nur noch ein Wort). Zustand: RL.sst(s, "race"|"hold") = { seen, tries, last: { won, turns, met } }.
// Figuren während der Rallye (RL.npc, verdrängt ihren normalen Platz): Abel am Ende des Hafenstegs (harbour 35/40, dort liegt der Steg
// „jetty“ der Karte), Dunstan an der Helling (shipyard 13/40, sein Platz aus 96-shipyard.js). Victoria (nüchtern, schwach im Spiel) und
// Ashton (eitel, stark im Spiel) kommentieren kurz.
(function (world, scene) {
const RL = STORY.rally;
if (!RL || !RL.station) return;
// Ziele (eigene Züge), gemessen 7.12.2026 CPU gegen CPU mit dem Rallye-Deck „Siege Crew“ (je Versuch):
//   race 5 gegen „Regatta“: 42 % (20 von 48); mit sechs Tempo-Upgrades (Assault Eagle ×2, Bomb Mite, Moonlight Butterfly, Mr. Jiggles,
//     Aggressive Town Guard) 62 %; mit der allgemeinen Ausbaustufe (mehr Alchemy/Summoning Magic, für lange Partien) nur 21 %.
//   hold 4 gegen Dunstans Werkstattdeck mit Zusatz-Action und Anzug: 44 % (21 von 48; 5 Züge wären 17 %, 3 Züge 94 %); mit sechs
//     Verteidigungs-Upgrades (Toughness ×2, Empty Armor, Lamenting Knight ×2, Cannon Tower) 58 %. Ohne die Zusatzregeln überlebte das
//     Rallye-Deck selbst das schwerere alte Stapellauf-Deck (Werkstattdeck + Acid Vial/Elixir of Strength) 4 Züge in 83 % — die
//     Regeln tragen die Überlegenheit, nicht die Deckstärke (Spielgestalter 7.12.2026). Die CPU nutzt die Zusatz-Action in jeder
//     Action Phase (gemessen: 169 von 169), seit _cpu.js den zweiten Platz `_bonusMainActions` in der Combo-Schleife kennt.
//   ACHTUNG 10.12.2026: Dunstan hat seitdem ein eigenes Werkstattdeck (Layn/Kit/Heinz statt der Kopie von „Steam Dwarf Mines“).
//     Stichprobe danach (Zusatz-Action, Anzug, Siege Crew, beide CPU): Rowan überlebt 8 von 11 (alte Liste in derselben Messung 3 von 3);
//     die 44 % oben sind damit überholt, eine Messung mit 48 Versuchen steht aus. HOLD_N = 4 bleibt bis dahin.
const RACE_X = 5, HOLD_N = 4;
const sst = (s, id) => RL.sst(s, id);
const FL = (s) => s.flags || {};
// Ergebnis des eben gespielten Duells (io.lastDuel, game-bridge.js) in den Stationszustand: Texte danach lesen es über last()
const LAST = (id) => ({ run: (s) => { const d = (typeof io !== "undefined" && io && io.lastDuel) || {}; const st = sst(s, id); st.tries = (st.tries || 0) + 1;
  st.last = { won: !!d.won, turns: d.turns == null ? null : d.turns, met: !!d.goalMet, reason: d.reason || "", err: !!d.error }; } });
const last = (s, id) => sst(s, id).last || {};
const ORD = ["zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth",
  "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"];
const ord = (n) => ORD[n] || n + ((n % 100 > 10 && n % 100 < 14) ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const turnWord = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"][n] || String(n);
const Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ═══════════ Stationen (Laufzettel) ═══════════
RL.station({ id: "race", name: "The Harbor Race", place: "harbor", host: "abel", color: "blue",
  clue: "The one who counted you aboard is counting again, at the end of the jetty. Be quick about it.",
  note: "Captain Stroud's race: sink his boats by the end of your " + ord(RACE_X) + " turn." });
RL.station({ id: "hold", name: "Launch Day", place: "w_slip", host: "dunstan", color: "obsidian",
  clue: "Up the slip where a hull has been seasoning for twelve years, someone wants to see whether you float.",
  note: "The shipwright's launch: stay afloat for " + HOLD_N + " turns. The sea goes first and gets two Actions." });

// Figuren nur während der freien Rallye (nicht bei Auktion/Finale)
RL.npc("abel", "harbor", ["harbour", 35, 40], "rl_race", (s) => RL.on(s));
RL.npc("dunstan", "w_slip", ["shipyard", 13, 40], "rl_hold", (s) => RL.on(s));

// ═══════════ Station „race“: Captain Stroud ═══════════
const RACE_LINES = {
  greeting: "Stopwatch is running! " + RACE_X + " turns, and mind the step.",
  victory: "Home first. Joke number five: the sea always wins, eventually.",
  defeat: "Ha! That's a race boat sunk. Head count still correct.",
  heroKilled: "Man overboard! Keep rowing.",
};
const raceDuel = () => RL.DUEL({ duel: "rl_race", opponent: "abel", deckId: "rl_race", opponentName: "Captain Stroud", lines: RACE_LINES, goal: { winBy: RACE_X }, arena: "schiffsdeck", mustWin: false,
  onWin: [LAST("race"),
    { text: (s) => "Captain Stroud clicks the stopwatch and holds it up to the light, squinting. Your " + ord(last(s, "race").turns || RACE_X) + " turn. Inside the line." },
    { say: "abel", text: "\"In before the bell! That's a race, that is. One a year, and this year somebody won it properly.\"" },
    { say: "abel", text: "\"Here.\" He fishes in his coat and presses something cool and round into your palm. \"Blue, like the bay. Don't lose it in the bay.\"" },
    RL.MARBLE("race"),
    { say: "ashton", text: "\"Quick work, Vance. I'd have been quicker, of course, but nobody likes a show-off.\"" },
    { say: "victoria", text: "\"I counted your turns as well. Captain Stroud is correct.\"" },
    { say: "abel", text: "\"And a card from the race purse, because the purse is mine and I say so.\"" },
    ...RL.PICK({ prompt: "Captain Stroud fans three cards out like a winning hand of cribbage." }),
    RL.TOKENS(2, "Captain Stroud's race purse"),
    { say: "abel", text: "\"Off you go. And mind the step!\"" }],
  onLose: [LAST("race"), { when: (s) => !last(s, "race").err, ...RL.MISS("race") },
    { when: (s) => last(s, "race").won, text: (s) => "You win. Captain Stroud looks at the stopwatch, then at you, then at the stopwatch. Your " + ord(last(s, "race").turns || RACE_X + 1) + " turn." },
    { when: (s) => last(s, "race").won, say: "abel", text: "\"Won, yes. Won late. A race boat that gets there tomorrow is a fishing boat.\"" },
    { when: (s) => last(s, "race").won, say: "ashton", text: "\"Victorious and tardy. Charming, Vance, but the sheet doesn't take charm.\"" },
    { when: (s) => last(s, "race").reason === "goal_missed", text: "The stopwatch clicks. Captain Stroud's boats are still afloat, rowing smugly in a circle." },
    { when: (s) => last(s, "race").reason === "goal_missed", say: "abel", text: "\"Bell's gone! Still racing out there, but the race is over. That's the trouble with races.\"" },
    { when: (s) => !last(s, "race").won && !last(s, "race").err && last(s, "race").reason !== "goal_missed", text: "The last of your Heroes goes down. A Whale Race Boat noses past the finish, very pleased with itself." },
    { when: (s) => !last(s, "race").won && !last(s, "race").err && last(s, "race").reason !== "goal_missed", say: "abel", text: "\"Sunk! Don't look like that. Joke number three is about sinking, and nobody laughs at that one either.\"" },
    { when: (s) => (sst(s, "race").tries || 0) === 1, say: "victoria", text: "\"You were still faster than I would have been. I am not certain that helps.\"" },
    { when: (s) => (sst(s, "race").tries || 0) >= 2, say: "victoria", text: "\"His boats do the same thing every time. They go in a line. You might go faster in a line.\"" },
    { say: "abel", text: "\"Stopwatch resets for free. Any time you like. The sea's not going anywhere, and neither am I.\"" }],
});

scene("rl_race", { background: "harbor", steps: [
  { when: (s) => RL.has(s, "race"), jump: "done" },
  { when: (s) => !RL.open(s, "race"), jump: "full" },
  { when: (s) => sst(s, "race").seen, jump: "again" },
  // ── Erster Besuch ──
  { text: "At the very end of the jetty, where the planks smell of tar and old rope, a man in a bowler hat sits on a folding chair with a stopwatch on a string. Behind him a row of little painted boats bobs on the line: a whale, a crocodile, a frog, a snake." },
  { when: (s) => !FL(s).met_abel, text: "It takes you a second without the ship around him: the captain of the ferry that brought you over." },
  { say: "abel", text: "\"Thirty-eight off my boat yesterday, and here come three of them. Team sheet? Good. Hold it out of the spray.\"" },
  { when: (s) => !FL(s).met_abel, say: "abel", alias: "The captain", text: "\"Captain Abel Stroud. Of the Second Chance. You won't remember; everybody's green on the crossing.\"" },
  { when: (s) => !FL(s).met_abel, ...MET("abel", "Captain Abel Stroud") },
  { say: "abel", text: "\"Harbor Race. I play one game a year with my race boats, and this is the day. Rally day.\"" },
  { label: "rules" },
  { say: "abel", text: "\"Rules are simple. You play me, I start the watch. Win before the end of your " + ord(RACE_X) + " turn and the marble's yours. Win after that and you've won a game, which is nice for you, and lost a race, which is nice for me.\"" },
  { say: "abel", text: "\"My race boats are built light. No armor, no lifeboats, nobody bailing. Hit them hard and they go down like stones.\"" },
  { say: "abel", text: "\"Mind you, light means quick. They'll ram you right back. So don't dawdle, and don't play it safe. Safe is for harbors.\"" },
  { when: (s) => !sst(s, "race").seen, say: "ashton", text: "\"A race against bath toys. Vance, I could do this with my eyes closed. Sadly the sheet insists that you play. Do try to be brisk.\"" },
  { when: (s) => !sst(s, "race").seen, say: "victoria", text: "\"" + Cap(turnWord(RACE_X)) + " turns. My last game took nineteen. I shall watch the stopwatch for you.\"" },
  { run: (s) => { sst(s, "race").seen = 1; } },
  { jump: "ask" },
  // ── Wiederholung ──
  { label: "again" },
  { when: (s) => (sst(s, "race").tries || 0) === 0, say: "abel", text: "\"Back again! Head count: three. Stopwatch: ready. Boats: smug.\"" },
  { when: (s) => (sst(s, "race").tries || 0) >= 1, text: (s) => "Captain Stroud has the boats lined up again. He holds up the stopwatch. " + (last(s, "race").won ? "\"So close. A turn or two, that's all.\"" : "\"Rematch? I never say no to a rematch. Joke number one is about a rematch.\"") },
  { label: "ask" },
  { prompt: "The stopwatch hangs from his finger, swinging.", choice: [
    { text: "\"Start the clock.\"", steps: [
      { say: "abel", text: "\"Ready... steady...\" He waits a beat longer than he needs to. \"Row!\"" },
      raceDuel()] },
    { text: "\"How does the race work again?\"", goto: "rules" },
    { text: "\"Not yet. I'll be back.\"", steps: [
      { say: "abel", text: "\"Take your time. Well, not too much of it. That's the whole point.\"" }] }] },
  { end: true },
  // ── Station zu (Murmel schon da, oder fünf Murmeln) ──
  { label: "done" },
  { say: "abel", text: "\"Fastest boat in the harbor! I'll tell the ferry.\" He taps his bowler. \"Mind the step.\"" },
  { end: true },
  { label: "full" },
  { say: "abel", text: "\"Five on the sheet already? Then what are you doing at the end of a jetty? Market Square, quick march!\"" },
  { end: true },
] });

// ═══════════ Station „hold“: Dunstan Keel ═══════════
const HOLD_LINES = {
  greeting: "Launch day. The sea goes first, and it gets two goes at you. Let's see if you're still afloat.",
  victory: "Sunk. Good wood takes time. You'll take a little more.",
  defeat: "Well, I'll be. You've sunk the sea.",
  heroKilled: "Taking water. Bail.",
};
const FIRST_DRINK = () => !!(typeof window !== "undefined" && window.PPDrinks && window.PPDrinks.is("first_round"));
const holdDuel = () => RL.DUEL({ duel: "rl_hold", opponent: "dunstan", opponentName: "Dunstan Keel", lines: HOLD_LINES, goal: { survive: HOLD_N, foe: { extraAction: true, first: true } }, arena: "werkstatt", mustWin: false,
  onWin: [LAST("hold"),
    { when: (s) => last(s, "hold").won, text: "Dunstan stares at the board for a long moment. Then he knocks on the table, twice, and listens." },
    { when: (s) => last(s, "hold").won, say: "dunstan", text: "\"You were meant to float. Not to sink me.\" Something that might be a smile. \"She says that'll do.\"" },
    { when: (s) => !last(s, "hold").won, text: "Dunstan sets his cards face down, very gently, like planks on a trestle. Somehow you are still standing." },
    { when: (s) => !last(s, "hold").won, say: "dunstan", text: "\"" + Cap(turnWord(HOLD_N)) + " turns, and still afloat.\" He knocks on the table, twice. \"Hear that? Rings like a bell. Dry in the heart.\"" },
    { say: "dunstan", text: "\"Here.\" He takes a marble out of his apron pocket, black glass with a slow purple swirl in it, and turns it once in the light before he hands it over. \"Ballast. Every boat needs some.\"" },
    RL.MARBLE("hold"),
    { say: "victoria", text: "\"That was the deck that sank three teams before us. I heard them say so on the road.\"" },
    { say: "ashton", text: "\"Survived, Vance. Not won, survived. I shan't tell anyone the difference.\"" },
    { say: "dunstan", text: "\"Rally box. Take one. Good wood.\"" },
    ...RL.PICK({ prompt: "Dunstan lays three cards on the trestle, squared up like planks." }),
    RL.TOKENS(3, "Dunstan's launch money, in a tin that smells of linseed"),
    { say: "dunstan", text: "\"Go on. She's got twelve years of waiting in her. She can wait for you as well.\"" }],
  onLose: [LAST("hold"), { when: (s) => !last(s, "hold").err, ...RL.MISS("hold") },
    { when: (s) => !last(s, "hold").err, text: (s) => "Your last Hero goes under on your " + ord(Math.max(1, last(s, "hold").turns || 1)) + " turn. Dunstan does not gloat. He sweeps the cards together and taps them square on the trestle." },
    { say: "dunstan", text: (s) => (last(s, "hold").turns || 0) >= HOLD_N - 1 ? "\"Close. Wet in the heart still. Come back when you're dry.\"" : "\"Sank like a sandwich pretending to be a tree.\" He doesn't explain that. \"Again, when you're ready.\"" },
    { when: (s) => (sst(s, "hold").tries || 0) === 1, say: "ashton", text: "\"Defending was never your strength, Vance. Or was it? I wasn't watching closely. I was watching me in the window.\"" },
    { when: (s) => (sst(s, "hold").tries || 0) >= 2, say: "victoria", text: "\"He does two things for every one of yours. You do not have to keep up. You only have to still be there.\"" },
    { say: "dunstan", text: "\"No charge. The sea doesn't keep a tab.\"" }],
});

scene("rl_hold", { steps: [
  { when: (s) => RL.has(s, "hold"), jump: "done" },
  { when: (s) => !RL.open(s, "hold"), jump: "full" },
  { when: (s) => sst(s, "hold").seen, jump: "again" },
  // ── Erster Besuch ──
  { text: "On the slip at the top of the yard sits a boat that isn't one yet: a keel, a forest of ribs, planks up to about her knees, gray with weather. A card table stands beside her on two trestles, and on it a deck in a tin box." },
  { when: (s) => !FL(s).met_dunstan, text: "A broad, sunburnt man in a navy jersey and a leather apron looks up from the deck, then at your team sheet, then at you, measuring." },
  { when: (s) => !FL(s).met_dunstan, say: "dunstan", text: "\"Dunstan Keel. Shipwright.\" He knocks twice on the table with a knuckle and listens, head on one side, as if the wood might have an opinion. \"Good wood takes time.\"" },
  { when: (s) => !FL(s).met_dunstan, ...MET("dunstan", "Dunstan Keel") },
  { when: (s) => !FL(s).met_dunstan, ...LEARN("dunstan_1", "dunstan_habit") },
  { when: (s) => !!FL(s).met_dunstan, say: "dunstan", text: "\"Rally.\" He knocks on the card table twice and listens. \"Thought so.\"" },
  { say: "dunstan", text: "\"Launch day, this is. For the rally, anyway. She's not going anywhere.\" A nod at the hull. \"A hull's not a boat till she's taken a sea. So I'm the sea.\"" },
  { label: "rules" },
  { say: "dunstan", text: "\"You'll play my own deck. The one I play of an evening. But today I'm the sea, and the sea doesn't play fair.\"" },
  { say: "dunstan", text: "\"The sea goes first. And every time it comes at you, it comes twice: two Actions, every Action Phase. You get your one.\"" },
  { say: "dunstan", text: "\"Still standing when your " + ord(HOLD_N + 1) + " turn comes round, and you float. Float, and the marble's yours. Sink before that, and you sink. You'll not beat me, most likely, and you don't need to.\"" },
  { say: "dunstan", text: "\"Don't race. Bail.\"" },
  { when: (s) => !sst(s, "hold").seen, say: "ashton", text: "\"Survive? How terribly defeatist. I shall expect you to win anyway, Vance. It's more becoming.\"" },
  { when: (s) => !sst(s, "hold").seen, say: "victoria", text: "\"Surviving is the part of the game I am best at. I have had a great deal of practice.\"" },
  { run: (s) => { sst(s, "hold").seen = 1; } },
  { jump: "ask" },
  // ── Wiederholung ──
  { label: "again" },
  { text: (s) => (sst(s, "hold").tries || 0) ? "Dunstan has the launch deck squared up on the trestle again. He doesn't ask. He just looks at you, and then at the deck." : "Dunstan is waiting at the card table, planing nothing in particular with his thumb." },
  { label: "ask" },
  { prompt: "The tin box sits open on the trestle.", choice: [
    { text: "\"Launch her.\"", steps: [
      { say: "dunstan", text: "\"Right.\" He knocks once on the hull as he passes, for luck or for listening. \"Bail.\"" },
      { when: (s) => !FIRST_DRINK(), text: "He sets two brass washers beside his deck, one for each Action, and deals himself in first. The sea's turn." },
      // Getränk „First Round“ (drinks.js): Rowan beginnt trotzdem (server.js academyFirstPlayer); die zwei Actions der See bleiben
      { when: () => FIRST_DRINK(), text: "He sets two brass washers beside his deck, reaches to deal himself in first, and stops. He sniffs. \"Sunrise soda. Hamish's flag drink.\" He pushes the deck across to you. \"Fair's fair. You go first. The washers stay.\"" },
      holdDuel()] },
    { text: "\"What do I have to do again?\"", goto: "rules" },
    { text: "\"Not yet.\"", steps: [
      { say: "dunstan", text: "\"She's waited twelve years. She'll wait for you.\"" }] }] },
  { end: true },
  { label: "done" },
  { say: "dunstan", text: "\"Still floating?\" He knocks on the card table, twice. \"Good. Go and float somewhere else.\"" },
  { end: true },
  { label: "full" },
  { say: "dunstan", text: "\"Your sheet's full. Off you go, then. Good wood takes time; rallies don't.\"" },
  { end: true },
] });
})(defineWorld, defineScene);
