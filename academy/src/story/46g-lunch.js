<script>/* 46g-lunch.js */
// MITTAGESSEN AN WOCHENTAGEN (Tag 3–5, Mi–Fr, 11:00–12:15), geschlossenes Teilstück des Wochentags-Gerüsts (writing/WEEKDAYS.md, §7).
// Eine Cutscene je Tag: lunch_3 / lunch_4 / lunch_5, Schauplatz die Mess („The Mess“, Ort cafeteria). Zwischen den zwei Unterrichtsstunden
// (Stunde 1 endet gegen 10:30, Stunde 2 beginnt 12:30). Rowan wählt EINEN von vier Plätzen:
//   1) Nathan und Baylee (lt<N>_nathan, immer)
//   2) der Tisch des aktiven Love Interests (lt<N>_love): Tag 3 noch keiner (Bungalow 3: Inya, Livvie, Rana); Tag 4 die Kandidatin aus
//      Truth or Dare (STORY.romance.candidate) samt Mixer-Frage (Szene mixer_ask, 42b-romance-route.js), sonst Bungalow 4; Tag 5 die
//      angenommene Route (STORY.romance.route), sonst Bungalow 3
//   3) ein wechselnder anderer Commons-Tisch (lt<N>_commons): Tag 3 Bungalow 6, Tag 4 Bungalow 2, Tag 5 Bungalow 5
//   4) Rare-/Spectral-Grüppchen (lt<N>_far): Tag 3 Rare Hall, Tag 4 Tower, Tag 5 Mixer-Ausschuss aus Rare und Tower
// Die gewählte Stelle steht in s.vars.wd_lunch_table = "nathan" | "love" | "commons" | "far". Kein Mittag-Flag hier (das setzt der Wrapper
// des Wochentags-Moduls 46c); die Szene endet in der Mess (endAt), Unterricht 2 beginnt 12:30.
// Jede Tischszene hat mindestens eine Wahl und ein Detail, das es nur an diesem Tisch gibt. Gags von Tag 2 (51-orientation-tours.js, or_lt_*)
// kommen nicht wieder. Wissen: Einträge in data/knowledge/k46g.json. Kein Gruselvorzeichen (Akt 1); Truth-or-Dare-Abend (Tag 3, 21:45)
// nur als Vorfreude (Tag 3) und Nachklang (Tag 4, nur wer dabei war: tod_attended).
// Eigene Flags (alle lt<N>_…, siehe Szenenkarten lunch_N_tables): lt3_nathan_promise (Rowan versprach Nathan „alles“ vom Feuer),
//   lt3_rana_pushed, lt3_rafa_plate, lt4_nathan_told, lt4_gideon_told, lt5_noor_clause usw.
(function (world, scene) {
const W = STORY.world;
const F = (s, k) => !!(s && s.flags && s.flags[k]);
const V = (s, k) => (s && s.vars) ? s.vars[k] : undefined;
// Bezeichnungen, solange Rowan den Namen nicht kennt (wie 51-orientation-tours.js; 90-people.js läuft erst später)
const AL = { nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", inya: "Girl with the bunny clip",
  rana: "Scowling girl", freya: "Girl under a book", fiona: "Girl in black lace", tobias: "Boy with a broken nose", livvie: "Girl with a clipboard",
  hedda: "Girl with a petition", trixie: "Girl in a striped shirt", leona: "Girl with a satchel", dmitri: "Boy under a blanket", maisie: "Girl in welding goggles",
  viktor: "Man with a compass", tomi: "Boy in a yellow bandana", sammy: "Boy in a long black coat", eberhart: "Boy with a scar", mikoto: "Apologetic boy",
  teobalt: "Boy with a clipboard", junho: "Boy with a stylus", cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", marit: "Girl with orange bows",
  eloise: "Girl in a red beret", noor: "Girl with a rulebook", sunny: "Sun-browned girl", pippa: "Girl with a camera", victoria: "Girl with a parasol",
  georgie: "Girl with a plush dragon", jessica: "Girl with the caskets", anni: "Girl with a red pen", ashton: "Boy with a rose", gideon: "Boy in white gloves",
  magnus: "Boy with a tablet", freddie: "Girl with goggles on her head", branden: "Flame-haired kid" };
const T = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const TH = (text) => ({ think: text });
const ME = (text) => ({ say: "rowan", text });
const WHEN = (w, step) => Object.assign({}, step, { when: w });
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AT = (t) => ({ run: (s) => { if (s.minutes < HM(t)) s.minutes = HM(t); } });
const setLoc = (s, lid) => { s.location = lid; s.visited = s.visited || {}; s.visited[lid] = (s.visited[lid] || 0) + 1; if (s.known && s.known.indexOf(lid) < 0) s.known.push(lid); };
const R = () => STORY.romance;
const LOVERS = ["inya", "fiona", "marit", "pippa"];
const TABLE = (key, scn) => ({ run: (s) => { s.vars.wd_lunch_table = key; }, scene: scn });
const SEAT = (text, key, scn) => ({ text, steps: [TABLE(key, scn)] });

// ════════════════════════════════════════════════════════════════════════════
// TAG 3 · MITTWOCH
// ════════════════════════════════════════════════════════════════════════════
scene("lunch_3", { background: "cafeteria", endAt: "cafeteria", steps: [
  { goto: "cafeteria", travel: 0 },
  { run: (s) => { setLoc(s, "cafeteria"); } }, AT("11:00"),
  N("Wednesday in the Mess is a different animal from Tuesday. The tour groups are gone, the council's banner is gone, and what is left is a hall full of people who have just come out of a lecture and are hungry in four different accents."),
  N("The board over the till says WEDNESDAY: FISH PIE · LENTIL STEW · CHEF'S GAMBLE (YESTERDAY'S, WITH A HAT ON)."),
  WHEN((s) => F(s, "umb_lore_attended") && F(s, "umb_rc_viktor"), TH("Lore and History. A paper register, a pencil stopped over one name, and the boy at the back who never looked up. I keep seeing the pencil.")),
  WHEN((s) => F(s, "umb_lore_attended") && F(s, "umb_rc_ashdown"), TH("Lore and History. Ashdown read every name off her paper register, and for one of them she read the next one too fast. I'm almost sure.")),
  WHEN((s) => F(s, "umb_lore_attended") && F(s, "umb_rc_notes"), TH("Lore and History. Four pages of handwriting, and a professor who noticed the pencil. 'Flavor text is evidence.' I wrote that down twice.")),
  WHEN((s) => F(s, "umb_lore_attended") && !F(s, "umb_rc_viktor") && !F(s, "umb_rc_ashdown") && !F(s, "umb_rc_notes"), TH("Lore and History, done. A paper register, a lot of clouds and cruel mages, and a slide of mosaics that were 'probably decorative'.")),
  WHEN((s) => !F(s, "umb_lore_attended"), TH("I missed Lore. Somebody in this room will be glad to tell me exactly what I missed.")),
  N("At three tables somebody is reading a black-bordered card under the edge of a tray. Fiona's invitation: BONFIRE PIT, TEN O'CLOCK TONIGHT. Candor required. Refusals honored. Adults only. Bring something to sit on."),
  N("[[tomi|The boy in the yellow bandana]] works the aisle with a pencil behind his ear, looking like a man who has been handed a gift by the universe. Somebody will say \"Dare\" first tonight. He has already got an opinion on who."),
  { prompt: "Where do you sit?", choice: [
    SEAT("[[nathan|The spiky-haired boy]] is waving a fork at you from the end by the doors. [[baylee|Baylee]] has saved the other half of the bench.", "nathan", "lt3_nathan"),
    SEAT("The window table: [[inya|the girl with the bunny clip]], [[livvie|the girl with the clipboard]] and [[rana|the scowling girl]], and something black and shiny spread out over half of it.", "love", "lt3_love"),
    SEAT("The far corner, where [[sammy|the boy in the long black coat]], [[tobias|the boy with the broken nose]] and [[dmitri|the boy under the blanket]] have made an island out of the shade.", "commons", "lt3_commons"),
    SEAT("The Rare Hall bench along the wall, where a chef's bandana, a microphone and a very round pair of glasses are waving you over.", "far", "lt3_far") ] },
  N("The fish pie turns out to be what the board promised. The noise is a living thing. Somewhere above it, the clock tower bell works its way up to twelve, and nobody in the room notices but the pigeons."),
  AT("12:10"),
  N("At ten past twelve the till bell goes, three times, and the Mess starts to empty in pieces: a bench here, a whole bungalow there. Table Practicum is at half past, in the Trial Domes. Coach Rox does not do late.")
] });

scene("lt3_nathan", { steps: [
  N("[[nathan|The spiky-haired boy]] has built a wall out of trays. Inside it: his plate, a pencil, and a sheet of paper ruled into a bracket like the one on the Freshman Cup board. At the end of the bench [[baylee|Baylee]] is already eating, slowly, watching the paper the way he watches weather."),
  T("nathan", `"Rowan! Sit! You're the tiebreaker. Eight dishes, three rounds, seven days of the week. I've been in this Mess for two meals and it's already the best decision of my life."`),
  T("nathan", `He swings the paper round. At the top, in capitals: THE MESS BRACKET. "Fish pie against Chef's Gamble. Final round. Baylee abstained. Baylee abstains from EVERYTHING."`),
  T("baylee", `"Pie's fine." A long pause, and a forkful. "Gamble's yesterday's."`),
  T("nathan", `"He says that like it's a THREAT. It is a threat! It's a gamble BECAUSE it's yesterday's!"`),
  { choice: [
    { text: "Vote for the fish pie.", steps: [ME(`"Fish pie."`), T("nathan", `"FISH PIE!" He crosses out the Gamble so hard the pencil goes through the paper. "Fish pie takes the Mess. Somebody write it down. I'm writing it down."`), AFF("nathan", 1, "Cast the deciding vote")] },
    { text: "Vote for the Chef's Gamble.", steps: [ME(`"The Gamble. Respect the hat."`), T("nathan", `A silence. Then he puts both fists in the air. "A MAN OF PRINCIPLES. I'd have gone with the pie and I'd have been WRONG."`), AFF("nathan", 1, "Cast the deciding vote")] },
    { text: "\"Whichever one doesn't need a bracket.\"", steps: [ME(`"Whichever one doesn't need a bracket."`), T("nathan", `"That's the stupidest thing anyone's said to me this week." Delighted. "It's a draw! A DRAW! I've never had a draw!"`), T("baylee", `"Pie's still fine."`)] } ] },
  N("A forkful of pie later, Nathan remembers the napkin in his pocket and slaps it on the table like evidence. It is covered in his own handwriting."),
  T("nathan", `"That's Fiona's card. The WHOLE card. I copied it off Tobias's while he was chewing. 'Candor required.' I read it out loud on the porch. To the whole porch. Twice."`),
  T("nathan", `Quieter, and very nearly casual: "I didn't get one. It's fine. What would I even do there? I haven't got any secrets. I've told every one I ever had to somebody inside an hour. 'Truth!' 'Yeah, I told you that on Tuesday.' Shortest game in history."`), LEARN("nathan_x_no_secrets_left"),
  T("nathan", `"So you go. And tomorrow you tell me EVERYTHING. Who said what, who kissed who, who jumped in the sea. Everything. Promise."`),
  { choice: [
    { text: "\"Every word. Tomorrow at lunch.\"", steps: [ME(`"Every word. Tomorrow at lunch."`), T("nathan", `"YES. Baylee, you heard that? He swore. On a tray."`), T("baylee", `"Heard."`), { flag: "lt3_nathan_promise" }, AFF("nathan", 1, "Promised him the whole story")] },
    { text: "\"Depends what's said.\"", steps: [ME(`"Depends what's said."`), T("nathan", `He considers this like a card he's never seen. "That's a weird rule. It's a good one, though. Maybe. I'll still ask."`)] } ] },
  N("When Nathan goes to argue with the till about the bracket, Baylee takes a napkin from the dispenser and begins, very carefully, to wrap half his roll and a wedge of his pie."),
  { choice: [
    { text: "Ask who it's for.", steps: [ME(`"Who's that for?"`), T("baylee", `A pause the length of a long field. "Branden." He tips his head towards the Tower end, where a small flame-haired kid is dealing cards across a tray instead of eating. "Skips lunch. For cards."`), LEARN("baylee_x_saves_lunch"), AFF("baylee", 1, "Asked, and meant it")] },
    { text: "Slide him your own roll for the parcel.", steps: [N("He weighs the roll in one hand, puts it down, and goes back to the counter for butter. \"Likes butter,\" he says. The napkin gets heavier by exactly a roll and a thumb of butter."), LEARN("baylee_x_saves_lunch"), AFF("baylee", 1, "Added to the parcel")] },
    { text: "Say nothing and let him.", steps: [N("He carries it across the hall himself. Across the Mess, a small flame-haired kid takes the parcel, looks at it with deep suspicion, and eats it in four bites without looking up from his cards.")] } ] }
] });

scene("lt3_love", { steps: [
  N("The girls from Bungalow 3 have taken over the window table and covered half of it with squares of black oilcloth, each the size of a doormat, each with a number in marker pen."),
  N("[[livvie|The girl with the clipboard]] is cutting a fourteenth out of a bolt with the Mess's bread knife, which she has borrowed, and signed for."),
  T("livvie", `"Sit-upons." Not looking up. "The card says bring something to sit on. The sand's cold by ten and everybody's going to realize it at five past. Fiona said thirteen. I cut a spare."`),
  T("inya", `[[inya|The girl with the bunny clip]], sitting on number four already, as a test: "She's not charging."`), T("livvie", `"Repeat business."`),
  T("rana", `[[rana|The scowling girl]], flat, over her tray: "She's charging in goodwill. Thana, that's worse."`),
  T("livvie", `A small sideways look. "Goodwill compounds."`), LEARN("livvie_x_sit_upon"),
  T("inya", `"I'm going. Obviously. Somebody has to check the bottle's fair." She turns the oilcloth over and reads the number on the back like a score. "You're going."`),
  { choice: [
    { text: "\"I'm going.\"", steps: [ME(`"I'm going."`), T("inya", `"Good. I've put you down for number seven." She has not written it anywhere. She has simply decided, and the decision is as good as ink.`)] },
    { text: "\"I'm thinking about it.\"", steps: [ME(`"I'm thinking about it."`), T("inya", `"Think faster." A beat, and her ears go a shade pinker than the sentence. "It's not for winning. It's for being there."`)] } ] },
  T("inya", `She nods across the table. "Rana's not going."`), T("rana", `"Rana's not going."`),
  N("It is said so flatly that you could set a plate on it."),
  { choice: [
    { text: "\"Come anyway. Nobody has to say a word.\"", steps: [ME(`"Come anyway. Nobody has to say a word."`),
      T("rana", `A very long look at her tray. "No." Then, lower: "It's circles. People looking at each other in a circle on purpose. I don't do circles."`), { flag: "lt3_rana_pushed" },
      T("inya", `"Told you."`), T("rana", `"Don't."`), LEARN("rana_x_no_circles")] },
    { text: "\"Fair enough.\"", steps: [ME(`"Fair enough."`), T("rana", `She looks up for the first time. Waits for the rest of the sentence. There isn't one. "…That's it?"`), ME(`"That's it."`),
      T("rana", `"Right." And, studying her bread: "Somebody should keep an eye on Bell. Not me. Somebody."`), AFF("rana", 1, "Took her no as an answer"), LEARN("rana_x_no_circles")] } ] },
  N("Livvie stacks the oilcloth into a pile, squares the edges, and hands you number seven without a word. It is warm from the sun through the window, and smells faintly of the bread knife."),
  T("livvie", `"Bring it back. Or don't." A flat look, one corner of the mouth very slightly up. "I'll know either way. It's written down."`)
] });

scene("lt3_commons", { steps: [
  N("The Bungalow 6 end of the long table is a closed shop. [[tobias|The boy with the broken nose]] has the seat against the wall with a view of both doors, and eats like somebody who learned to count meals."),
  N("[[sammy|The boy in the long black coat]] sits in the one patch of shade, coat buttoned, in a hall that is, by any reading of the thermometer, hot."),
  N("[[dmitri|The boy under the blanket]] is asleep upright over a steel thermos."),
  T("sammy", `"Rowan Vance." Low, and slow, as if you had walked in on a ritual. Then, ordinary: "Sorry. Sit. I've been saving that since the doors."`),
  T("dmitri", `Eyes closed. "Lunch."`), T("tobias", `"Woke up for it. He reckons that counts as a morning, mate."`),
  T("dmitri", `"It counts."`),
  T("sammy", `Over his plate, very low: "Number forty-one. 'The fire remembers what the mouth forgets.'" A pause. Ordinary, and urgent: "It's for tonight. Is that too much? Did that land? I'd say it at the start, so it sets the —"`),
  T("tobias", `"Ain't a speech, Sammy. It's a bottle and a bunch of people on a beach."`),
  { choice: [
    { text: "\"Keep it. It's a good opener.\"", steps: [ME(`"Keep it. It's a good opener."`), T("sammy", `A very careful breath. Low: "Good." Then, in the other voice, all at once: "Good. You mean that? I'll — good."`), AFF("sammy", 1, "Said the line landed"), LEARN("sammy_x_fire_line")] },
    { text: "\"Maybe save it for when somebody's actually scared.\"", steps: [ME(`"Maybe save it for when somebody's actually scared."`), T("sammy", `He opens his notebook, writes something, looks at it, and shuts it. "That's better," Ordinary, quietly. "That's much better. That's — thank you."`), LEARN("sammy_x_fire_line")] } ] },
  T("sammy", `Another low thought, hardly more than breath: "…And the coat. Is the coat too much? For a fire? It'll be warm. By the fire."`),
  T("tobias", `"It's a coat. Ain't a crime." A beat. "Saw worse in the Home. Fella wore a bin liner to his own birthday."`),
  { choice: [
    { text: "\"The coat's part of the fire.\"", steps: [ME(`"The coat's part of the fire."`), T("sammy", `He goes very pink under the fringe. "Thank you." Ordinary. Then, low, with immense dignity: "It was always going to be."`), AFF("sammy", 1, "Stood up for the coat")] },
    { text: "\"You'll cook in it. Take it off for an hour.\"", steps: [ME(`"You'll cook in it. Take it off for an hour."`), T("sammy", `Stricken. "An hour." Ordinary, small: "I don't know what I'd do with my hands."`), T("tobias", `"Hold a cup."`), T("sammy", `"…A cup."`)] } ] },
  N("Under the table, a hand in a striped blanket pushes a lidless cup of something black and steaming across the bench to your tray. A single spoon stands in it, without help."),
  T("dmitri", `One eye, barely open: "Tea. Nine minutes."`),
  { choice: [
    { text: "Drink it.", steps: [N("It is the strongest thing you have ever put in your mouth, and it does not have the decency to be bitter. It is simply, enormously, awake."), T("dmitri", `"Mm." Both eyes closed again. "Useful."`), AFF("dmitri", 1, "Drank the tea"), LEARN("dmitri_x_nine_minute_tea")] },
    { text: "Push it back politely.", steps: [T("dmitri", `Without opening his eyes, he pulls it back, tips it into the thermos lid and drinks it himself. "Sleep later."`), T("tobias", `"He never lost a night yet."`)] } ] },
  T("dmitri", `As the bell goes: "Ten to midnight. Be on your porch. Somebody should be on theirs."`), LEARN("dmitri_x_porch_after_fire")
] });

scene("lt3_far", { steps: [
  N("The Rare Hall bench is laid out like a small restaurant: a paper napkin as a tablecloth, a salt cellar borrowed from the tower table, and a chef's bandana presiding at the head. [[rafa|The boy in the chef's bandana]] has already put a plate at your place. There is a second one behind it."),
  T("rafa", `Warm, slow: "Sit. Eat. That one's for after." He nods at the second. "You counted the coins in your pocket on the way to the till. I saw you. Take both."`),
  { choice: [
    { text: "Take both.", steps: [N("You do. It is the best fish pie on the island, which the board does not mention."), T("rafa", `"Okay." The slow, quiet kind of satisfaction. "Next time taste before you decide you aren't hungry."`), { flag: "lt3_rafa_plate" }, AFF("rafa", 1, "Let him feed him"), LEARN("rafa_x_second_plate")] },
    { text: "\"I'm fine. Honestly.\"", steps: [ME(`"I'm fine. Honestly."`), T("rafa", `"Fine." He says it the way he'd say 'raw'. "Hunger looks like fine. I'll leave it there. You can wash up Friday."`), N("The second plate stays where it is, steaming a little, like an offer that has not made up its mind."), LEARN("rafa_x_second_plate")] } ] },
  T("cas", `Across the bench, [[cas|the boy with the microphone]] has clearly been mid-sentence for some time, in a baritone built for stadiums: "And here comes the roll call! The professor takes the register! The name — 'Abernathy'! — is read! 'Present and accounted for!' A strong entry, folks —"`),
  T("cas", `A beat. He drops to a much smaller voice, with no microphone in it at all. "…here."`),
  WHEN((s) => F(s, "umb_lore_attended"), N("You remember it: the announcer's voice, then the tiny one tacked on behind it like a footnote.")),
  WHEN((s) => F(s, "umb_lore_attended"), { choice: [
    { text: "\"Both halves sounded good.\"", steps: [ME(`"Both halves sounded good."`), T("cas", `The announcer goes quiet. Then, in the real voice, surprised: "…Yeah?" And, a notch bigger: "That's a good review. Unforced error, withdrawn."`), LEARN("cas_x_quiet_here"), AFF("cas", 1, "Liked the quiet half")] },
    { text: "Keep your head in your tray.", steps: [N("Cas finishes the commentary for the table's benefit, bows to a plate of lentils, and puts the microphone down in the shape of his fork.")] } ] }),
  T("junho", `[[junho|The boy with the stylus]], precise, glancing at your tray: "An observation: three-quarters of your lunch is unsalted. A proposed adjustment: salt." He slides the cellar over with one finger. "It is not a criticism. It is a patch."`),
  N("[[mikoto|The apologetic boy]] is writing very small in a notebook, and apologizing, at intervals, to the spoon he dropped."),
  T("mikoto", `"Sorry — it's — it's a list. For Friday. The Mixer. Things that can go wrong at a fire, in order of probability." He holds it out. "One: sand in the sandwiches. Two: somebody falls in. Fourteen: the wind turns round. Nineteen: nothing goes wrong. That one's the least likely."`),
  T("mikoto", `"There's a smaller one. On the back. The nice things." He turns it over. It has two lines. "Somebody shares a blanket. Somebody laughs and nobody minds."`),
  { choice: [
    { text: "Add a third nice thing.", steps: [N("You borrow his pencil. \"Somebody says the thing they were scared to say, and the fire doesn't care.\" He reads it twice, very still, and does not apologize for anything for nearly a minute."), LEARN("mikoto_x_nice_list"), AFF("mikoto", 1, "Added to the nice list")] },
    { text: "\"Nineteen's wrong. Nineteen's the nice list.\"", steps: [ME(`"Nineteen's wrong. Nineteen's already on the nice list."`), T("mikoto", `"Oh." A giggle, then a real silence. "…Can I move it? Is that allowed? It's allowed. Sorry. Thank you."`), LEARN("mikoto_x_nice_list")] } ] },
  T("eloise", `[[eloise|The girl in the red beret]] sits down at the very end with a tray she doesn't seem to have noticed she was carrying. "Is it Tuesday?" "Wednesday." "Mm." She studies the room. "Wednesday's a gray-yellow. Like old paper. Tuesday was nicer."`),
  T("eloise", `She looks at you for a while, as if you were a window. "You have a green mouth. It's the pie. I'd keep it, it suits you." She picks up her fork, puts it down, and begins to draw on the napkin with the other end of it.`)
] });

// ════════════════════════════════════════════════════════════════════════════
// TAG 4 · DONNERSTAG
// ════════════════════════════════════════════════════════════════════════════
// Kandidatin aus Truth or Dare, solange die Mixer-Frage noch aussteht (42b-romance-route.js: askDue)
const ASK = (s) => { const c = R().candidate(s); return (c && LOVERS.indexOf(c) >= 0 && !F(s, "mixer_asked") && !R().committed(s) && !R().none(s)) ? c : null; };
const ASKIS = (id) => (s) => ASK(s) === id;
const NOASK = (s) => !ASK(s);
const SAT = (s) => !!F(s, "tod_attended");

scene("lunch_4", { background: "cafeteria", endAt: "cafeteria", steps: [
  { goto: "cafeteria", travel: 0 },
  { run: (s) => { setLoc(s, "cafeteria"); } }, AT("11:00"),
  T("tomi", `"It's the pie. Two coins says it's Wednesday's pie." [[tomi|The boy in the yellow bandana]] is behind you in the line with his pencil out, and he isn't talking to you, he's talking to everybody. "They've turned it orange. That's how they get you."`),
  N("He means the board over the till: CURRY OF THE DAY (ASK AT YOUR PERIL) · FISH PIE (AGAIN) · CHEF'S GAMBLE (THE CURRY, REDUCED). Somebody has crossed out PERIL and written RISK, and somebody else has crossed out RISK and written PERIL again."),
  TH("Tempo and Resource. Santángel never said a first name once, not even to the people he plainly knew. 'A turn is a transaction.' Then the ledger: one line for every game you play this term, and he'll ask to see it."),
  WHEN(SAT, N("There's still sand in one shoe from the Bonfire Pit. Across the Mess, a few people from last night catch each other's eye, and look away at the same moment, with the particular face of people who agreed to something by a fire.")),
  WHEN((s) => !SAT(s), N("Half the Mess is wearing the same private expression this morning, like people who've all been somewhere you haven't. Nobody's saying where. The word \"bottle\" goes round one table and gets a laugh.")),
  N("You pick up a tray. Everyone around you is comparing ledger columns, and the only quiet one in the queue is the girl at the till, who has seen four hundred ledger columns today and none of them was paid."),
  { prompt: "Where do you sit?", choice: [
    SEAT("[[nathan|The spiky-haired boy]] is standing on a bench with both arms up. [[baylee|Baylee]] is sitting beside the bench, eating, with the air of someone who would like it noted that he did not climb up.", "nathan", "lt4_nathan"),
    { text: "[[fiona|Fiona]] has the parasol furled across the Bungalow 4 table like a drawn sword, with [[maisie|Maisie]] and [[leona|Leona]] on the same bench. Fiona catches your eye and looks at her plate.", when: ASKIS("fiona"), steps: [TABLE("love", "lt4_love")] },
    { text: "[[inya|Inya]] has the Bungalow 3 table by the window, with [[livvie|Livvie]] and [[rana|Rana]]. She sees you and stops mid-sentence.", when: ASKIS("inya"), steps: [TABLE("love", "lt4_love")] },
    { text: "[[marit|Marit]] is holding court at the Rare Hall bench, standing, with a fork as a scepter. [[eloise|The girl in the red beret]] and [[noor|Noor]] are the audience.", when: ASKIS("marit"), steps: [TABLE("love", "lt4_love")] },
    { text: "[[pippa|Pippa]] is at the end of the Rare Hall bench with the camera in her lap and [[victoria|the girl with the parasol]] beside her, who is eating one thing at a time.", when: ASKIS("pippa"), steps: [TABLE("love", "lt4_love")] },
    { text: "The Bungalow 4 table: [[fiona|Fiona]], [[maisie|Maisie]] and [[leona|Leona]], with a ledger open between the plates.", when: NOASK, steps: [TABLE("love", "lt4_love")] },
    SEAT("The Bungalow 2 table by the pillar: [[freya|the tall girl with the pale braid]] under a paperback, [[hedda|Hedda]] on her feet with a sheet of paper, [[trixie|Trixie]] looking into her tray with great tenderness.", "commons", "lt4_commons"),
    SEAT("The far end, the Tower end, where the napkins are linen. [[anni|The girl with the red pen]] is at the head, [[jessica|Jessica]] and [[ashton|Ashton]] are facing each other down, and [[georgie|Georgie]] has been given the seat nearest the wall.", "far", "lt4_far") ] },
  N("By the end of the hour half the Mess has found a fish spine in the curry, and the other half a drumstick, and Tomi is explaining to both halves why nobody has won. Nobody can prove anything. A great many people try."),
  AT("12:10"),
  N("At ten past twelve, before the till bell can get a word in, [[noor|the girl with the rulebook]] stands up at the Rare Hall bench and squares her tray."),
  T("noor", `"Rules and Judging. Ms. Kirishima, Classroom 2B, half past twelve." She says it to nobody in particular, and half the first year gets to its feet. "The first rule is the time."`)
] });

scene("lt4_nathan", { steps: [
  WHEN((s) => SAT(s) && F(s, "lt3_nathan_promise"), T("nathan", `"YOU PROMISED." He is on the bench, and he is not coming down. "On a tray! In front of a witness! 'Every word.' I've been awake since FIVE waiting to be told."`)),
  WHEN((s) => SAT(s) && !F(s, "lt3_nathan_promise"), T("nathan", `"WHAT HAPPENED." He is standing on the bench, and he is not coming down. "Baylee won't say. Baylee slept in sentences. Tell me ONE thing."`)),
  WHEN((s) => !SAT(s), T("nathan", `"You didn't go either! The only two on the whole row! We should start our own fire." He comes down off the bench in one go. "It'd be called Tuesday. No. It's Thursday. We'll call it Thursday."`)),
  WHEN(SAT, T("baylee", `"Slept fine." Eating. "Said some things, I'm told."`)),
  WHEN(SAT, T("nathan", `"You got the cow at breakfast. The cow was only the HEADLINE. I've written up the rest, with TIMES." He holds up one finger, and puts the list away. It costs him something. "Later. You first. Who said what?"`)),
  WHEN(SAT, { choice: [
    { text: "\"What's said at the fire stays at the fire.\"", steps: [ME(`"What's said at the fire stays at the fire."`),
      WHEN((s) => F(s, "lt3_nathan_promise"), T("nathan", `Both arms drop. "But I — you — " He stops. For once he has stopped himself. "That's a rule. They had a RULE." A long breath. "Okay. Okay. That's a better promise. I'll swap. I'll take the better one."`)),
      WHEN((s) => !F(s, "lt3_nathan_promise"), T("nathan", `"A RULE. They had a rule." He sits down on the bench, hard. "Okay. That's — okay. That's a good one. I'd have broken it by now."`)),
      WHEN((s) => F(s, "bf4_fiona_blurted"), T("nathan", `Then his head comes round. "Hang on. You said half of it at BREAKFAST."`)),
      WHEN((s) => F(s, "bf4_fiona_blurted"), T("baylee", `"Then he's learned." He goes on eating. "Fire's fire."`)),
      WHEN((s) => !F(s, "bf4_fiona_blurted"), T("baylee", `"Fire's fire."`)), TELL("nathan", "rowan_x_kept_fire_rule"), AFF("baylee", 1, "Kept the rule"), AFF("nathan", 1, "Kept the rule, kindly")] },
    { text: "Tell him the loud, public parts: the bottle, the sea, the megaphone.", steps: [N("You give him Freya and the black water, Sammy going over the log, Marit's silent minute, Hedda's megaphone in its coffin. You leave the quiet parts out. Nathan listens with his entire face and, at the end, gives a long shuddering sigh."),
      T("nathan", `"I'd give a kidney to have been there." Then, quietly, because he's Nathan and cannot help it: "That's not all of it, is it? You left bits out."`), ME(`"Some."`), T("nathan", `"Good. That's — yeah. Good."`), AFF("nathan", 1, "Told the funny parts and kept the rest")] },
    { text: "Tell him everything. Including Fiona's secret.", steps: [N("You tell him all of it, in order, the way you promised. Every name. Every dare. Fiona's candle."),
      WHEN((s) => !F(s, "bf4_fiona_blurted"), T("nathan", `For once he does not shout. He puts his fork down. "She misses her mom," he says, small. "And I've been on a bench going 'tell me! tell me!' like a —" He doesn't finish.`)),
      WHEN((s) => F(s, "bf4_fiona_blurted"), T("nathan", `For once he does not shout. He puts his fork down. "So that was breakfast. 'So you miss home.' She put her cup down, and I put my HAND up. I said, is it me?" He looks at the hand. "It was her."`)),
      T("nathan", `"I won't say. Not to anyone. Not even Baylee." A beat. "I'll go to the Bungalow 4 porch and I'll ask if they want a cup of something. I'm good at cups of something."`),
      T("baylee", `A long, level look, over the rim of his glass. "Not yours to tell."`), { flag: "lt4_spilled_fire" }, AFF("baylee", -1, "Passed on what was said at the fire")] } ] }),
  N("The curry arrives on a tray the size of a door, ladled by somebody who has stopped believing in the word \"portion\". [[baylee|Baylee]] looks at it for a long time."),
  T("baylee", `"Chicken."`), T("nathan", `"It's CURRY."`), T("baylee", `"Chicken curry. Chicken's a theropod." A pause, because he is about to say more words than he has all week. "Bipedal. Hollow bones. Wishbone's a furcula. Same as a — " He holds up a drumstick, unwillingly, like a very small exhibit. "Same as him."`),
  T("nathan", `"THE CHICKEN HAS A WISHBONE BECAUSE OF A DINOSAUR?"`), T("baylee", `"Yup."`),
  LEARN("baylee_x_theropods"),
  { choice: [
    { text: "\"So we're eating a dinosaur.\"", steps: [ME(`"So we're eating a dinosaur."`), T("baylee", `"Small one." Very gravely, and with, you could swear, the beginnings of a smile. "Respect the small ones."`), AFF("baylee", 1, "Took the dinosaur seriously")] },
    { text: "\"Does it taste like a dinosaur?\"", steps: [ME(`"Does it taste like a dinosaur?"`), T("baylee", `He considers the drumstick as if it might answer. "Don't know." A pause. "Never had one of the big ones."`), T("nathan", `"HE'S TRIED TO FIND A TIME MACHINE. I'VE SEEN THE SEARCH HISTORY."`)] } ] },
  T("nathan", `Mouth full, urgent, between mouthfuls: "Also — what do you put on the first line of the ledger? Don't tell Baylee, he'll put FARM. You put WILDCARD."`)
] });

scene("lt4_love", { steps: [
  WHEN(ASKIS("fiona"), { scene: "lt4_love_fiona" }),
  WHEN(ASKIS("inya"), { scene: "lt4_love_inya" }),
  WHEN(ASKIS("marit"), { scene: "lt4_love_marit" }),
  WHEN(ASKIS("pippa"), { scene: "lt4_love_pippa" }),
  WHEN(NOASK, { scene: "lt4_love_none" })
] });

scene("lt4_love_fiona", { steps: [
  N("The Bungalow 4 table has a ledger open between the plates. [[leona|Leona]] has ruled it, in pencil, with a ruler; [[maisie|Maisie]] is trying to talk her out of the ruler and into a spring."),
  T("maisie", `"It wants a bit of give, love. A line that's too straight snaps."`), T("leona", `Mild. "That is not how lines work." A small pause. "That's fair, though."`),
  T("fiona", `[[fiona|Fiona]] has not touched her plate. She turns her fork a quarter-turn, over and over, like a minute hand. "One keeps a ledger of the deceased," she says, in the low voice, a half-beat late. "One column for what was spent. One for what was owed."`),
  T("fiona", `"One has never found the second column had an end."`),
  N("It is, for Fiona, an extraordinary amount to say at lunch. Leona writes nothing down. Maisie stares at her tray, very carefully not looking at anybody."),
  { choice: [
    { text: "\"Two columns, then. That's already better than Santángel's.\"", steps: [ME(`"Two columns, then. That's already better than Santángel's."`), T("fiona", `"I shall take that as a compliment." The corner of her mouth twitches at the ceiling. "Santángel would not."`), AFF("fiona", 1, "Liked her ledger")] },
    { text: "Say nothing. Pass her the salt.", steps: [N("You pass the salt. She takes it as if it were a ceremonial object. She does not use it. She keeps it, in both hands, for the rest of the course.")] } ] },
  N("Then she stands. She closes the parasol — which was already closed — and puts it under her arm."),
  T("fiona", `"I shall take some air." To the table, to nobody, to you. "The Mess is far too bright. Please excuse me."`),
  T("maisie", `Under her breath, to Leona, in a voice like a spanner being set down: "She's been up since five, that one. Don't say owt."`), T("leona", `"I wasn't going to."`),
  N("You give it a decent minute, and then you take your tray to the rack. At the door, under a sun the Mess has never once been warm enough to forgive, a figure in black lace is waiting, with a parasol and the air of somebody about to deliver family news."),
  { scene: "mixer_ask" }
] });

scene("lt4_love_inya", { steps: [
  N("The Bungalow 3 table is in the middle of a lecture of its own. [[livvie|Livvie]] has the ledger open, and she looks like somebody who has been given a reason."),
  T("livvie", `Very softly, to the page: "One line for every game. Every game, for the whole term. Rowan, he gave me a reason to write everything down."`),
  T("rana", `"It's a diary for people who like losing." Flat. Then, not flat: "I'd put the matchup in the margin. And the sequence. Not the result. The result's the least useful column."`),
  T("inya", `[[inya|Inya]], who has been strangely quiet, flips her own notebook round to show the back page: a tidy column of losses, one line each. "I've got one already. Since I was nine. This one's for what I should've done."`), LEARN("inya_3"),
  T("livvie", `"You mean you've been keeping a ledger since you were nine."`), T("inya", `"Since I was nine and a half."`),
  N("Rana looks at the notebook for a second longer than she meant to, and for the first time all week does not have a single word to say about it."),
  { choice: [
    { text: "\"What's the first line say?\"", steps: [ME(`"What's the first line say?"`), T("inya", `A beat. Her chin comes up. "'Should have counted the cards in the discard pile.' It was a tournament in a hotel. I was nine and a half."`), AFF("inya", 1, "Asked about the first line")] },
    { text: "\"Put today in the front, not the back.\"", steps: [ME(`"Put today in the front, not the back."`), T("inya", `She stares at you for a moment. Then, very slowly, she turns to the front of the notebook and writes a date, and one short word, with the expression of somebody signing a treaty.`)] } ] },
  T("inya", `She snaps the notebook shut. "Thana. Rana. Trays."`), T("rana", `"We're not done."`), T("inya", `"Trays."`), T("rana", `A look at Inya, a look at you, a very short exhale. "Subtle."`),
  N("They go, trays and all, taking the ledger with them, and for a moment the bench is yours and a chair's worth of warm sun. Then Inya, who has not left at all, walks around the end of it and plants herself in front of you with her chin up, like somebody calling a match."),
  { scene: "mixer_ask" }
] });

scene("lt4_love_marit", { steps: [
  T("marit", `"TEMPO AND RESOURCE! A TRAGEDY IN THREE CURRENCIES!" [[marit|Marit]] is on her feet at the Rare Hall bench, fork aloft, and the tables on both sides have gone quiet to watch."`),
  T("marit", `"Act One: the hero has three actions, a handful of Gold and a hand of cards! The audience knows he is going to spend all of them! He is going to spend ALL of them!"`),
  T("noor", `"The lecture was ninety minutes," says [[noor|Noor]], dry as a ruled line. "The tragedy is considerably shorter."`),
  T("marit", `"I'M CUTTING FOR TIME!"`),
  T("eloise", `[[eloise|The girl in the red beret]] draws on the napkin without looking up. "She's very orange today. It goes up and down."`),
  N("Marit takes a bow to a bench of people who clap, because it is easier than not. She sits. Then, quietly, with the ordinary voice, as if nobody else had spoken at all:"),
  T("marit", `"Did you see the ledger? He gave us one line per game. One. I've got a hundred and fourteen lines I'd like to put in the first one."`),
  { choice: [
    { text: "\"Put the first one down as 'Debut.'\"", steps: [ME(`"Put the first one down as 'Debut.'"`), T("marit", `A beat. The ordinary voice, very quick. "That's the best title I've ever had given to me." Then the big one, overcorrecting, and slightly too loud: "AND THE HOUSE ROSE TO ITS FEET!"`), AFF("marit", 1, "Gave her the title")] },
    { text: "\"Your first line should be the real one.\"", steps: [ME(`"Your first line should be the real one."`), N("She looks at you for a second. She doesn't make anything of it. She writes one line in the margin of the ledger, quite small, and covers it with her sleeve."), AFF("marit", 1, "Asked for the real one")] } ] },
  N("Marit gets up to take her tray back, which means crossing the whole hall: she does it in a single long, theatrical run, as she does everything, and sets it down on a stranger's table by mistake."),
  T("marit", `Over her shoulder, from half the room away, turning, unable to help it: "Oh — NO. Wait. Hold that thought —"`),
  { scene: "mixer_ask" }
] });

scene("lt4_love_pippa", { steps: [
  N("[[pippa|Pippa]] has the camera in her lap and is not looking at it, which is a first. [[victoria|The girl with the parasol]] has set out her lunch in the order she will eat it. Pippa keeps starting a sentence and putting it down."),
  T("victoria", `"I have observed," says [[victoria|Victoria]], precisely, "that Pippa has lowered the camera four times in ten minutes and raised it three. It is a pattern. I do not understand the pattern. I shall be glad to when it is finished."`),
  T("pippa", `"It is NOT a pattern." Bright, too fast. "It's a — I'm — Victoria, eat your potatoes. In order. Please."`), T("victoria", `"I am eating the fish."`),
  T("pippa", `To you, with a laugh that arrives a little late: "Okay! The ledger. Did you see? One line for every game. Whoever invented that must never have taken a picture in their life. One frame per game. I'd have run out by Tuesday."`),
  { choice: [
    { text: "\"What would you put in your first line?\"", steps: [ME(`"What would you put in your first line?"`), T("pippa", `A real pause, which for her is a great event. "Soft round the edges. The bit where somebody forgets I'm there." She laughs; it doesn't land. "That's not a result."`), AFF("pippa", 1, "Asked about her first frame")] },
    { text: "Hand Victoria the salt, and let Pippa get to the end of a sentence.", when: (s) => !F(s, "tod_pippa_golden_hour"), steps: [N("You pass the salt. Pippa looks at the gap where you didn't say anything, takes a breath, and walks straight into it."), T("pippa", `"I like it when you do that. The not-talking. It's very —" She winds the film on, which it doesn't need. "It's very good light, is what it is."`), AFF("pippa", 1, "Let her finish")] },
    { text: "\"You've got golden hour at six, haven't you?\"", when: (s) => F(s, "tod_pippa_golden_hour"), steps: [ME(`"You've got golden hour at six, haven't you?"`), T("pippa", `Wide-eyed: "You REMEMBERED. Yes. By the — I'll find you. You don't have to do anything, you just have to be standing somewhere. Standing's great." She raises the camera, lowers it, raises it.`), AFF("pippa", 1, "Remembered golden hour")] } ] },
  T("victoria", `After one more long study of the camera: "Pippa. One thing at a time. You have a question. Ask it, and then you may photograph the answer."`),
  T("pippa", `"VICTORIA."`), T("victoria", `"I only said what was in front of me."`),
  N("Pippa puts the camera down on the bench for the first time since the ferry, very deliberately, as if setting a glass of water on a shelf. She gets up. She walks round the end of the table and stops in front of you with both hands pressed flat to her chest, as if the camera were still in them."),
  { scene: "mixer_ask" }
] });

scene("lt4_love_none", { steps: [
  N("A ledger lies open between the plates at the Bungalow 4 table. [[leona|Leona]] has ruled it in pencil with a ruler. [[maisie|Maisie]] has taken the salt cellar apart and is putting it back together in a different order, which is how she thinks. [[fiona|Fiona]] is turning a fork a quarter-turn at a time."),
  T("maisie", `"Santángel's ledger wants a bit of give, love. A line that's straight can't take a knock."`), T("leona", `Mild. "That is not how lines work." A small pause. "That's fair, though."`),
  T("fiona", `"One keeps a ledger of the deceased," says Fiona, in the low voice. "One column for what was spent. One for what was owed. The second column has never once had an end."`),
  WHEN(SAT, T("leona", `Quietly, aside, to the pencil: "The candle's still lit in our window. It's a third of an inch from the bottom." She doesn't look at Fiona. "I thought somebody should know the number."`)),
  WHEN(SAT, N("Fiona has gone very still, in the way people do when something they were embarrassed about turns out to have been held carefully. She takes a long sip of water.")),
  { choice: [
    { text: "Pick Fiona's two-column ledger.", steps: [ME(`"I'm using Fiona's. What was spent, what was owed."`), T("fiona", `Very slowly, without looking up: "One's flattered."`), { flag: "lt4_ledger_fiona" }, AFF("fiona", 1, "Chose her ledger")] },
    { text: "Pick Leona's: date, time, place, who saw.", steps: [ME(`"Leona's. Date, time, place, who saw."`), T("leona", `Mild. "Witnesses are optional." She considers it. "I'd keep them."`), { flag: "lt4_ledger_leona" }, AFF("leona", 1, "Chose her ledger")] },
    { text: "Pick Maisie's: a spring.", steps: [ME(`"Maisie's. With a spring."`), T("maisie", `She lights up like a bulb on a good connection. "He's got it! Aye — he's got it. Give it a month and it'll bounce to the right page by itself."`), { flag: "lt4_ledger_maisie" }, AFF("maisie", 1, "Chose her ledger")] } ] },
  T("fiona", `"I observe," says Fiona, "that nobody has said anything about Santángel's hands. He turned the ring when he spoke of the second currency. One does not do that unless one has lost something to it."`), T("leona", `"Mild. The ring is a World Championship finalist's." A pause. "You're probably right."`),
  LEARN("fiona_x_ring_theory")
] });

scene("lt4_commons", { steps: [
  N("[[hedda|Hedda]] is standing on the bench seat, which the Mess has a rule against, holding a sheet of paper at arm's length like a summons."),
  N("[[freya|The tall girl with the pale braid]] sits under her paperback without having moved since yesterday. [[trixie|Trixie]] is looking into her tray with great tenderness."),
  T("hedda", `"Petition. Label the curry. 'Curry of the Day' is not a LABEL. It's a RUMOR." She turns the sheet to you. "It's got four signatures and one of them's a bee."`),
  T("trixie", `"It's not a bee, it's a drawing of a bee. It's a drawing of a solitary one." Gently, to the tray: "Hello. You're very orange. You don't have to be."`),
  T("freya", `Turning a page: "It is not a mystery. It is Tuesday's fish, and it has been to the Orient." Level. "I recognize the spine."`), LEARN("freya_x_curry_verdict"),
  T("hedda", `"THAT is a statement I can put in the petition." She writes it down, in her own clear capitals. "'Per a reliable palate.' Freya. Sign."`), T("freya", `"No."`),
  { choice: [
    { text: "Sign the petition.", steps: [N("You sign. Your name goes under the bee. Hedda counts, her lips moving, to five, and looks as if somebody has handed her a trophy."), T("hedda", `"FIVE. That's a trend." The volume drops, abruptly, to something nearly private: "Thank you. Nobody signs the first time."`), AFF("hedda", 1, "Signed on the first ask"), LEARN("hedda_x_curry_petition")] },
    { text: "Taste the curry and report.", steps: [N("You take a forkful, chew, and swallow with the gravity of a man giving evidence. \"Fish,\" you say. \"Definitely fish. With cinnamon.\""), T("hedda", `A silence like a held flag. "It's FISH."`), T("freya", `The page she was about to turn stays where it is. "With cinnamon," she says, to the book, with deep satisfaction. "They panicked."`), T("hedda", `"I'm going to have a word with somebody. I'm going to have six words."`), AFF("freya", 1, "Confirmed her verdict")] },
    { text: "\"Why not just ask the cook?\"", steps: [ME(`"Why not just ask the cook?"`), T("hedda", `"I DID." A pause for effect. "He said 'it's a gamble.' I said 'what's in it.' He said 'that's the gamble.'"`), T("trixie", `"He seemed lovely, actually. Very tired, but lovely."`)] } ] },
  WHEN(SAT, N("Across the table, Freya has put the book down for the first time. She looks at you with the level, weather-reporting look, a faint line of black water still in her braid.")),
  WHEN(SAT, T("freya", `"I swam. You watched. We do not discuss it." A pause. "It was not cold. I know colder."`)),
  WHEN(SAT, { choice: [
    { text: "\"What's colder?\"", steps: [ME(`"What's colder?"`), T("freya", `"A bay at home in January, with the lamp out." Flat, plainly, like weather. "Four minutes. Then you are very, very awake." She lifts the book again. "Eat your fish."`), AFF("freya", 1, "Asked about the cold"), LEARN("freya_x_january_bay")] },
    { text: "\"Thanks for jumping in. It was the best bit.\"", steps: [ME(`"Thanks for jumping in. It was the best bit."`), T("freya", `The corner of her mouth moves a quarter of a centimeter. "I know."`)] } ] }),
  T("trixie", `To nobody in particular, with great concentration: "There's a fly on the window. She's very small. She's been trying that pane all through lunch." She looks at you. "Are you all right, though? Properly? You've got your tired face on."`),
  { choice: [
    { text: "\"Tired. But good tired.\"", steps: [ME(`"Tired. But good tired."`), T("trixie", `She nods, slowly, as if listening to a hive. "That's the best kind." She turns back to the window. "You see? He's good tired. Take your time, my lovely."`), AFF("trixie", 1, "Told her honestly")] },
    { text: "\"Fine.\"", steps: [ME(`"Fine."`), T("trixie", `A pause the length of a lecture. "All right," she says gently, and does not believe it, and lets it be. She slides her own dessert across, a small custard. "That's for fine."`)] } ] }
] });

scene("lt4_far", { steps: [
  N("Everything at the Tower end is a degree better than it needs to be: linen napkins, a silver jug of water, a menu on a card."),
  N("[[anni|The girl with the red pen]] has a notebook beside her tray. [[jessica|Jessica]] and [[ashton|Ashton]] sit opposite each other in a silence you could ice a drink in."),
  N("Next to the wall, [[georgie|Georgie]] has been given the seat nearest the exit, and has not moved from it."),
  T("anni", `"Ten past midnight," says Anni, to the table in general, in a voice with a ruler in it. "Two first-years signed out for a quarter to ten. Two came through the gate at ten past twelve. I am not noting it." A pause, exact as a stamp. "I am telling you."`), LEARN("anni_x_midnight_count"),
  T("ashton", `"Worth every minute," says [[ashton|Ashton]], lightly, to his water, and is plainly working very hard to look unmoved. "I'd say it again, if I could think of how to make it a speech."`),
  T("jessica", `[[jessica|Jessica]] does not look up. The room goes one degree cooler. "One does not discuss one's evenings at a table, Ashton. One lets the table assume the worst. It's so much more flattering."`),
  WHEN((s) => SAT(s) && !F(s, "tod_bottle_named"), T("jessica", `A glance at you, brief, level, and something like conspiracy in it. "The bottle," she says, to nobody, with great composure, "is the only guest who has kept quiet about it."`)),
  WHEN((s) => SAT(s) && F(s, "tod_bottle_named"), T("jessica", `A glance at you, brief, level, and something like conspiracy in it. "Bertrand," she says, to nobody, with great composure. "Is a terrible gossip. And he has never once been wrong."`)),
  WHEN(SAT, N("Ashton makes a small noise, quickly turned into a cough. Anni writes nothing down, deliberately, with the pen in the air.")),
  T("georgie", `Small, careful, to the table and to nobody: "Is it all right if I ask a question? It isn't about the — it's about the bottle."`),
  T("georgie", `"If you spin a bottle on sand, it doesn't land uniformly. It prefers some directions. Friction's not even, so some angles are — are more probable. So I wondered whether it was a fair draw. Because if it isn't, the game isn't random. It just looks random."`),
  { choice: [
    { text: "\"It felt fair. It picked who it picked.\"", steps: [ME(`"It felt fair. It picked who it picked."`), T("georgie", `A small pause, a small nod, like somebody entering a number. "That's a good answer. It doesn't tell me the angle, but it's a good answer."`), LEARN("georgie_x_bottle_odds"), AFF("georgie", 1, "Answered her question seriously")] },
    { text: "\"You'd have spotted the favorite in two spins.\"", steps: [ME(`"You'd have spotted the favorite in two spins."`), T("georgie", `A flush of real delight, very quickly hidden. "Three. Maybe four. I'd need to see the sand." And, softer, to her plate: "I'd have liked to see the sand."`), LEARN("georgie_x_bottle_odds"), AFF("georgie", 1, "Believed she'd have solved it")] },
    { text: "\"What's said at the fire stays at the fire, sorry.\"", steps: [ME(`"What's said at the fire stays at the fire. Sorry, Georgie."`), T("georgie", `"Oh." No offense in it at all, only the beginning of a nod. "That's a good rule. It's a rule. I understand rules."`)] } ] },
  N("A small hand slaps something on the linen. [[branden|The flame-haired kid]] has climbed onto a chair, which has been explicitly forbidden by Anni's notebook, and is holding up a note in a fist."),
  T("branden", `"REMATCH." He says it as if reading a decree. "Dated YESTERDAY! I was TIRED! Technically it was a draw and I'd have won on the second turn! I'm putting it in writing!"`),
  T("anni", `"Chair."`), T("branden", `"It's a TEMPORARY chair."`),
  { choice: [
    { text: "\"I'll tell Baylee.\"", steps: [ME(`"I'll tell Baylee."`), T("branden", `"GOOD. Tell him it's a draw and he's SLOW." He gets down off the chair. Slowly. As if it were his idea. "Tell him I'm very generous."`), { flag: "lt4_branden_message" }, AFF("branden", 1, "Carried the rematch note")] },
    { text: "\"Maybe eat something first.\"", steps: [ME(`"Maybe eat something first."`), T("branden", `"I'm not HUNGRY. I'm a CHAMPION." A very long pause. Quieter: "…Is there any more of the curry?" He eats it, at speed, with the entire lunch hall watching, and does not look at anyone.`)] } ] },
  T("anni", `"You have eaten, Branden. I have seen it. I am not noting it." She gives the ghost of a smile, quickly folded away. "I am remembering it. It is a different shelf."`)
] });

// ════════════════════════════════════════════════════════════════════════════
// TAG 5 · FREITAG (Mixer-Tag)
// ════════════════════════════════════════════════════════════════════════════
// angenommene Route (Partnerin des Mixers), nur die vier Romance-Kandidatinnen
const ROUTE = (s) => { const r = R().route(s); return LOVERS.indexOf(r) >= 0 ? r : null; };
const ROUTEIS = (id) => (s) => ROUTE(s) === id;
const NOROUTE = (s) => !ROUTE(s) && !ASK(s);

scene("lunch_5", { background: "cafeteria", endAt: "cafeteria", steps: [
  { goto: "cafeteria", travel: 0 },
  { run: (s) => { setLoc(s, "cafeteria"); } }, AT("11:00"),
  N("Friday, and the Mess has put on a bit of paper bunting. The board says FRIDAY: FISH (OF COURSE) · MIXER SPECIAL: CELEBRATION PUDDING (SEE CHEF) · CHEF'S GAMBLE (A SURPRISE TO US ALL). Somebody has underlined SURPRISE twice."),
  WHEN((s) => F(s, "umb_design_attended"), TH("Card Design Basics. Mr. Kaboom taught a whole lesson off a napkin and made every one of us promise something. 'Look at a card you love and ask it why.' Not him. The card.")),
  WHEN((s) => !F(s, "umb_design_attended"), TH("I missed Card Design. Everyone is talking about a napkin and a promise, and a homework about asking a card why.")),
  N("Tonight is the Commons bonfire. Nobody in the hall is talking about anything else. A few people have even brought homework to lunch, which is the first sign of the end of the world."),
  N("Cards are out on half the tables, propped against jugs and water glasses, face-up and being stared at: a week-one homework on show, a roomful of people interrogating pieces of cardboard."),
  { prompt: "Where do you sit?", choice: [
    SEAT("[[nathan|The spiky-haired boy]] is holding a card at arm's length, glaring at it. [[baylee|Baylee]], beside him, is holding another, and looking at it very gently.", "nathan", "lt5_nathan"),
    { text: "[[inya|Inya]] has the Bungalow 3 table by the window, with [[livvie|Livvie]] and [[rana|Rana]]. A napkin is being passed round the table and Inya is trying, with one hand, to get it back.", when: ROUTEIS("inya"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[fiona|Fiona]] has the Bungalow 4 table, with [[maisie|Maisie]] and [[leona|Leona]]. The parasol is furled. She is very still, and holds her glass with both hands.", when: ROUTEIS("fiona"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[marit|Marit]] is at the Rare Hall bench, muttering lines at a plate of fish. [[rafa|The boy in the chef's bandana]] sits across from her with a spoon, and the air of a man who is not going away.", when: ROUTEIS("marit"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[pippa|Pippa]] is at the Rare Hall bench with the camera in her lap, and [[victoria|Victoria]] beside her, who has laid out a small map on a napkin.", when: ROUTEIS("pippa"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[fiona|Fiona]] is standing at the end of the Bungalow 4 bench, trying to look as though she isn't waiting.", when: ASKIS("fiona"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[inya|Inya]] is standing at the end of the Bungalow 3 bench, trying to look as though she isn't waiting.", when: ASKIS("inya"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[marit|Marit]] is standing at the end of the Rare Hall bench, trying to look as though she isn't waiting.", when: ASKIS("marit"), steps: [TABLE("love", "lt5_love")] },
    { text: "[[pippa|Pippa]] is standing at the end of the Rare Hall bench, trying to look as though she isn't waiting.", when: ASKIS("pippa"), steps: [TABLE("love", "lt5_love")] },
    { text: "The Bungalow 3 table by the window: [[inya|Inya]], [[livvie|Livvie]] and [[rana|Rana]], with a small mountain of crepe paper, a clipboard and a pair of scissors.", when: NOROUTE, steps: [TABLE("love", "lt5_love")] },
    SEAT("[[tomi|The boy in the yellow bandana]] has a ledger open on the Bungalow 5 table, [[ed|the boy in the battered hat]] is leaning over it, and [[viktor|the man with the compass]] has the end seat and a frame propped against his tray.", "commons", "lt5_commons"),
    SEAT("The Rare Hall bench has become a committee: [[teobalt|the boy with the clipboard]] at the head, [[noor|the girl with the rulebook]] across from him, and [[sunny|Sunny]], [[victoria|the girl with the parasol]] and [[junho|the boy with the stylus]] in a row, all talking at once.", "far", "lt5_far") ] },
  N("The celebration pudding is the color of a sunset. People go back for seconds with their homework still in the other hand, and at least one Hero is asked why by somebody with custard on their chin."),
  AT("12:10"),
  N("When the till bell goes, for once nobody needs it. Half the hall is on its feet already, as if the fire would come any sooner for getting to Table Practicum early.")
] });

scene("lt5_nathan", { steps: [
  T("nathan", `"I've asked it why." He holds the card up to the light. "It won't say. I've asked it nine times."`),
  T("nathan", `"It's loud and it's stupid and it comes out on turn two and does a bit of damage and then somebody blocks it. I love it. I don't know why. WHY, Mr. Kaboom?"`),
  N("[[baylee|Baylee]] sets his own card on the tray, very gently, face-up. It's a Gigantisaur: a huge, gray-green thing in a swamp, all head and tail."),
  T("baylee", `A long pause. Then, all in a rush for him: "Arms are wrong." He points. "Always wrong. Everyone draws them wrong. This one's closer." Another pause. "That's why."`),
  T("nathan", `"That's WHY?"`), T("baylee", `"Somebody got it nearly right." A pause. "Makes you want to be careful with the rest."`), LEARN("baylee_x_card_arms"),
  T("nathan", `Staring at Baylee with something close to awe. "First the chicken, now this. That's TWO dinosaurs in two days. He's opening UP."`),
  N("They both look at you."),
  { choice: [
    { text: "A card that does one small thing, exactly.", steps: [ME(`"One that does one small thing exactly. I like it when nothing's wasted."`), T("baylee", `A slow nod. "Tidy."`), T("nathan", `"Boring! I love it!" He hesitates. "I'd never have thought of that. Is that good? Is that a good reason? I've got 'it's loud.'"`), AFF("baylee", 1, "Gave an honest answer")] },
    { text: "The one that nearly lost me a game.", steps: [ME(`"The one that nearly lost me a game. It taught me more than the ones I won with."`), T("nathan", `Very quiet, for him: "Oh. That's… yeah. That's a better reason than mine."`), T("baylee", `"Mm." And then, very gravely, a little glance: "Yup."`), AFF("nathan", 1, "Told the truth about a hard card")] },
    { text: "\"I haven't got one yet.\"", steps: [ME(`"I haven't got one yet."`), T("nathan", `"You've got a WEEK!" He claps you across the back of the head, quite hard, with affection. "Mr. Kaboom said so. Or he said a thing about a boat. I wasn't sure."`)] } ] },
  WHEN((s) => F(s, "lt4_branden_message"), T("baylee", `After a moment, to you: "What you told me. From Branden. That it was a draw." A forkful. "Tell him yes. It was a draw."`)),
  WHEN((s) => F(s, "lt4_branden_message"), T("nathan", `"WAS it?!"`)),
  WHEN((s) => F(s, "lt4_branden_message"), T("baylee", `"No."`)),
  T("nathan", `Back to the card, and to you, and to the whole hall, which he addresses with both arms: "Tonight! A BONFIRE! Everyone! Mama's making the — I don't know what she's making but she's SMILING about it! Baylee's coming! Say it, Baylee!"`),
  T("baylee", `"Fire's near the water."`),
  WHEN((s) => KNOWS(s, "baylee_5"), { choice: [
    { text: "\"I'll stay between you and the water.\"", steps: [ME(`"I'll stay between you and the water."`), T("baylee", `A long, level look. Then a very small nod, as if setting down something heavy. "Thanks."`), T("nathan", `"I'll stand on the OTHER side. We'll make a tunnel."`), AFF("baylee", 1, "Offered to stand by him"), LEARN("baylee_x_water_at_night")] },
    { text: "\"You'll be fine. It's a beach.\"", steps: [ME(`"You'll be fine. It's a beach."`), T("baylee", `"Yup." He doesn't sound as though he believes it.`)] } ] }),
  WHEN((s) => !KNOWS(s, "baylee_5"), { choice: [
    { text: "\"Then we'll sit on the dry side.\"", steps: [ME(`"Then we'll sit on the dry side."`), T("baylee", `"Dry side." He nods, as if a plan had been agreed. "Good."`)] },
    { text: "\"What about the fire?\"", steps: [ME(`"What about the fire?"`), T("baylee", `"Fire's fine." A pause. "Water's the thing."`), LEARN("baylee_x_water_at_night")] } ] })
] });

scene("lt5_commons", { steps: [
  N("The Bungalow 5 table has two kinds of person. One kind is [[tomi|Tomi]], who has a ledger open and a pencil behind his ear and the expression of a man at a casino with a free pass. The other kind is [[ed|Ed]], who has the third thing in view: a hand-drawn map, held up to the window so the light comes through."),
  T("tomi", `"Wildcard! Tonight. The plank by the fire, winner stays." He taps the ledger. "Book's open. Not on anybody's feelings. On games. Number of wins in a row before the first loss."`),
  T("ed", `"What's the plank?" Bright, wide: "Is it dangerous? Like, properly?"`), T("tomi", `"It's a plank. It's got a loser's side. Nobody's ever died of a plank."`), T("ed", `"Hm." Disappointed, but trying.`),
  { choice: [
    { text: "Put your name on a line, not money.", steps: [N("Tomi writes WILDCARD in the margin, under a column headed MYSTERY, and puts a small question mark after it."), T("tomi", `"Friend price. First one free. Two for the book." He blows on the page. "I'm writing you as an unknown quantity. It's the best price I do."`), AFF("tomi", 1, "Took the friend price"), LEARN("tomi_x_plank_book")] },
    { text: "\"Take the book off the plank. Games should just be games.\"", steps: [ME(`"Take the book off the plank. Games should just be games."`), T("tomi", `The pencil stops. It's a pencil that very seldom stops. "…It's not on anybody's feelings. It's on wins." A beat, ordinary and a bit stung. "I keep it clean. That's the whole job."`), T("tomi", `"I'll put it in the back, then. For the people who ask."`), LEARN("tomi_x_plank_book")] } ] },
  T("viktor", `[[viktor|The man with the compass]] has said nothing, on a seat at the end. He has a frame propped against his tray, and a pencil going on the corner of it without his looking.`),
  WHEN((s) => F(s, "umb_design_attended"), N("You know the frame. It's the one from the lab: a waterfall, in the corner, drawn three hundred meters from where Mr. Kaboom put it.")),
  { choice: [
    { text: "Ask Viktor about the drawing.", steps: [ME(`"The falls. Mr. Kaboom put them somewhere else."`), T("viktor", `"Mm." A pause. "He puts them where the story needs them." Another. "The falls are where the stream drops. Three hundred meters on, past the bend."`), N("He does not look up. The pencil does not stop. It adds a bend you hadn't seen."), LEARN("viktor_x_falls_measure"), AFF("viktor", 1, "Asked about the drawing")] },
    { text: "Ask Ed about the map.", steps: [ME(`"Ed, the map. What's the red?"`), T("ed", `"OH. Yeah! Come look." The map goes flat on the table, over the ledger, over Tomi's hand. "Red's where there's a fence. Blue's where I've been. Purple's where somebody told me not to go, and I went, and it was fine."`), T("ed", `"There's one red I haven't got a blue for yet. It's up on the ridge." He looks at you, shining. "It's an hour."`), LEARN("ed_x_map_colours"), AFF("ed", 1, "Looked at the map")] },
    { text: "Eat. Let them get on with it.", steps: [N("Tomi converts the Mess pudding into a market, in the time it takes to eat it. Ed reroutes the whole island through the window. Viktor adds a bend to the stream. A good half hour goes by like that, and you've said nothing and been very comfortable.")] } ] },
  T("tomi", `As the bell goes, closing the ledger with one thumb, brisk, in the voice that means business: "Tonight, Wildcard. Bring a log. Mama says everybody carries one."`)
] });

scene("lt5_far", { steps: [
  N("The Rare Hall bench has become a committee. [[teobalt|The boy with the clipboard]] has a list that runs over two sheets."),
  N("[[noor|The girl with the rulebook]] has the rulebook open to a blank page, and is writing in it with a pencil sharpened to a surgical point."),
  N("[[sunny|Sunny]], [[victoria|Victoria]] and [[junho|Jun-ho]] are in a row at the end, all talking at once, in three different registers."),
  T("teobalt", `"Item: three cords of driftwood. Item: one plank. Item: forty-one logs for forty-one people, because Mama's rule is that everybody carries one." He turns the list over. "Item: Eberhart will carry two. I have already budgeted for it."`), LEARN("teobalt_x_wood_count"),
  T("noor", `"I am drafting a clause for the plank." Very precise. "A winner-stays rule rewards stamina over skill. A fair rule needs a limit. I propose a cap on consecutive wins."`),
  WHEN((s) => ROUTE(s) === "inya", T("noor", `A level look in your direction, over the rim of the pencil. "I am told that one competitor intends to hold the plank all night. I am drafting for the possibility, not the person."`)),
  T("noor", `"The question is the number. Five consecutive wins, then the holder sits. Or seven. Or none, and we rely on goodwill."`),
  { choice: [
    { text: "\"Five.\"", steps: [ME(`"Five. After five, you've proved it."`), T("noor", `She writes it, in a hand so neat it looks typeset, and underlines it. "Five. Thank you. I shall present it to the plank's keeper." She considers. "I shall find out who that is."`), { run: (s) => { s.vars.lt5_noor_clause = 5; } }, { flag: "lt5_noor_clause" }, AFF("noor", 1, "Helped with the plank clause"), LEARN("noor_x_plank_clause")] },
    { text: "\"Seven. Let people have a run.\"", steps: [ME(`"Seven. Let people have a run."`), T("noor", `A pause, a small frown. "Seven is defensible. It is above the median." She writes it. "I shall note that the dissent was recorded."`), { run: (s) => { s.vars.lt5_noor_clause = 7; } }, { flag: "lt5_noor_clause" }, LEARN("noor_x_plank_clause")] },
    { text: "\"No cap. Goodwill's the whole point.\"", steps: [ME(`"No cap. Goodwill's the whole point."`), T("noor", `A very long silence. "That," says Noor, "is the single most optimistic sentence I have heard this week." She does not write it down. She does not cross anything out either.`), { run: (s) => { s.vars.lt5_noor_clause = 0; } }] } ] },
  T("victoria", `"I have read of bonfires," says [[victoria|Victoria]], one thing at a time, "in fourteen novels. In twelve of them, somebody is kissed. In two, somebody is rescued from the sea. I shall prepare for both."`),
  T("sunny", `[[sunny|Sunny]] is already laughing, in the middle of the sentence, before she's finished it: "Well, I can do the sea one!`),
  T("sunny", `"Knee-deep and no further after dark, that's the rule, and it's not mine, it's the one from the Coralhaven beach where I learned to — knee-deep!" She holds a hand flat at her own knee. "Past that, it's me you answer to."`),
  T("victoria", `"I shall remember the knee."`),
  T("junho", `[[junho|Jun-ho]], very evenly, to the napkin: "An observation: no one has specified the dancing. A proposed adjustment: a count. Three beats, then three beats, then a turn. Version zero point two."`),
  T("teobalt", `"I will add it to the list." And he does, in a very small hand, under ITEM: DANCING (COUNT OF THREE, PENDING).`)
] });

scene("lt5_love", { steps: [
  WHEN(ROUTEIS("inya"), { scene: "lt5_love_inya" }),
  WHEN(ROUTEIS("fiona"), { scene: "lt5_love_fiona" }),
  WHEN(ROUTEIS("marit"), { scene: "lt5_love_marit" }),
  WHEN(ROUTEIS("pippa"), { scene: "lt5_love_pippa" }),
  WHEN((s) => !!ASK(s), { scene: "lt5_love_ask" }),
  WHEN(NOROUTE, { scene: "lt5_love_none" })
] });

scene("lt5_love_inya", { steps: [
  N("The napkin is going round the Bungalow 3 table, and [[inya|Inya]], who has never in her life allowed anything to go anywhere without a note, is trying to get it back with one hand, while holding down a cold plate of fish with the other."),
  T("rana", `[[rana|Rana]] has it, flat, and reads without any expression at all: "Item four's a carrot."`), T("inya", `"A carrot is a perfectly reasonable item."`),
  T("livvie", `"Arcade's four SC a game," says [[livvie|Livvie]], to the margin of her clipboard, with a small sideways look. "I've put a budget on it. Nine. At most. It's in your interest."`),
  T("inya", `"It's a LIST." She finally gets hold of the napkin, folds it in four, and sits on it. Her ears are scarlet. Her voice is level as a table. "It's tonight. It's not just tonight. It's all of Friday."`),
  WHEN((s) => F(s, "inya_cocoa_owed"), T("inya", `"And you owe me cocoa. That's also on the list. It's at the bottom."`)),
  T("inya", `To you, firmly, with her chin up: "After Practicum. Free time starts at two. I'll find you. Don't wander."`),
  { choice: [
    { text: "\"What do I get to pick?\"", steps: [ME(`"What do I get to pick?"`), T("inya", `"One thing." She holds up one finger. "The snack. I get the veto. You get the snack." A pause. "That's the system. It's fair."`), T("rana", `"It's not fair. It's a monarchy."`), T("inya", `"A fair monarchy."`), AFF("inya", 1, "Accepted the rules")] },
    { text: "\"I'll be there at two.\"", steps: [ME(`"I'll be there at two."`), T("inya", `"Five to. Early's on time." She says it the way a person states a law of physics. "Don't be late. I'll know."`)] } ] },
  T("rana", `Not looking up, in a lower voice, just for you: "She's been in the Practicum rooms at six every morning since Tuesday, and she won't say why. She's not nervous. She's early for nothing."`), LEARN("rana_x_inya_practice"),
  N("Inya, very pink, gets up, takes her tray to the rack, and comes back for the napkin, which has not moved.")
] });

scene("lt5_love_fiona", { steps: [
  N("[[fiona|Fiona]] sits with the glass in both hands as if it were a candle, and has not taken a sip. [[maisie|Maisie]] and [[leona|Leona]] are across from her, both looking elsewhere with great purpose."),
  T("maisie", `"I've hidden the matches, love." To Fiona, kindly, from the other side of a fork. "Not tonight. You won't need 'em."`), T("fiona", `"I shall be somewhere else entirely, Maisie. The curtains are safe."`), T("maisie", `"They'd best be."`),
  T("leona", `Mild. "She's asked me three times when dusk is." She doesn't look at Fiona. "Six forty-nine." Then, without looking up: "I'll tell you the fourth time, too."`),
  T("fiona", `"One merely wishes to be exact," says Fiona, to the glass, in the low voice that a quarter-tone's slip has already taken up an octave. She clears her throat. "I should like to be exact."`),
  { choice: [
    { text: "\"My shirt will survive smoke.\"", steps: [ME(`"My shirt will survive smoke. I made sure."`), T("fiona", `A very long pause, and then the corner of her mouth, at last, goes. "One is relieved. One has had a terrible morning on the subject of smoke."`), AFF("fiona", 1, "Took her smoke instruction seriously")] },
    { text: "\"I'm looking forward to it. Really.\"", steps: [ME(`"I'm looking forward to it. Really."`), T("fiona", `She puts the glass down at last. "…Thank you." The low voice has gone altogether. "That is — very good to hear."`), AFF("fiona", 1, "Said it plainly")] } ] },
  N("The bell is the one thing in the room that is not in a hurry. Fiona takes out a small black notebook, writes one short line, and turns it face-down on the table, like somebody leaving a card at a door."),
  T("leona", `Mild, after a while, aside: "She wrote down the time."`)
] });

scene("lt5_love_marit", { steps: [
  T("marit", `"BEHOLD, THE COMMONS FIRE!" [[marit|Marit]] is saying it at her fish, in a stage whisper that could be heard on the Quad, and then, glancing about, in a very different voice: "Sorry. Rehearsing."`),
  T("rafa", `[[rafa|Rafa]] does not look up. He pushes a bowl across the bench with one finger. "Eat."`), T("marit", `"I don't eat before I perform."`), T("rafa", `"It's not a performance. It's lunch." Warm, slow, immovable. "Eat."`),
  T("eloise", `[[eloise|The girl in the red beret]], at the end, draws on her napkin: "She's very orange. It's gone up the scale since Tuesday." She looks at you for a while, kindly, like a landscape. "It's better, I think. Orange with a bit of gold in it."`),
  T("marit", `Over her spoon, in the ordinary voice, quick and low, just for you: "Half past two. The Little Theater. We've got a lot to get through. It's eleven times." She winces. "I said eleven. I meant eleven. It's a lot."`),
  { choice: [
    { text: "\"I'll be on time.\"", steps: [ME(`"I'll be on time. Half past two."`), T("marit", `"You will?" The ordinary voice, startled. Then bigger, instantly, and a notch too loud: "HE WILL! THE HERO ARRIVES ON TIME! A THEATRICAL FIRST!"`), AFF("marit", 1, "Promised to be on time")] },
    { text: "\"What do I say, in the scene?\"", steps: [ME(`"What's my line, in the scene?"`), T("marit", `"I haven't decided." Quick, quiet. "It's — that's honest. I haven't decided. I want it to be yours." A beat. "I want it to be the right one."`), AFF("marit", 1, "Asked about the line")] } ] },
  T("rafa", `Mildly, as she picks up the spoon at last: "There." He watches until it has gone in. "Okay."`), LEARN("rafa_x_feeds_marit"),
  T("marit", `With her mouth full, appalled, to the table: "I'm FINE."`), T("rafa", `"Mm."`)
] });

scene("lt5_love_pippa", { steps: [
  N("[[pippa|Pippa]] has the camera in her lap with the cap on, and both elbows on the table, like somebody with nowhere to be until a quarter past four. It is [[victoria|Victoria]] who keeps looking at the door. She has laid a napkin out flat and is drawing on it with a very straight back."),
  T("victoria", `"Here is the Mess. Here is the path to the Commons. Here is the fire." She taps each one. "At half past seven I shall walk from here to here. Pippa will be otherwise engaged. I have not walked it in the evening. I do not know what it sounds like."`),
  T("pippa", `"Like Hedda, mostly." No hurry in it at all. "It's all on your card for tonight. With times. Down the steps, toward the noise, and stop at the first log that's dry. You'll like it. It's orange."`),
  T("victoria", `"I like orange." She looks at the napkin, and adds the steps. "I should like it noted that I am nervous. I am going all the same."`), T("pippa", `"Noted. I'll write it on the card."`),
  T("pippa", `To you: "Okay. You and me. Quarter past four. We go early because the pools are far, you carry the reflector, and I carry the camera." A breath, and no laugh after it. "I've been rehearsing that for two days. It went better than I thought."`),
  { choice: [
    { text: "\"Quarter past four. I'll carry the reflector.\"", steps: [ME(`"Quarter past four. I'll carry the reflector."`), T("pippa", `"It's silver. It folds. It's — you'll look like you're carrying a very small, very flat moon." She is absolutely radiant about it.`), AFF("pippa", 1, "Said yes to the reflector")] },
    { text: "\"Is it the light, or the pictures?\"", steps: [ME(`"What's it really about? The light, or the pictures?"`), T("pippa", `"The pictures." It is out before she can wind the film on, and it surprises her more than it does you. "Nobody's ever been in one with me. On purpose." The smile wobbles slightly, and holds. "That's a big sentence for lunch."`),
      T("victoria", `After a considered silence, with a nod to you: "Thank you for asking it correctly. One thing at a time."`), AFF("pippa", 1, "Asked the real question")] } ] },
  T("victoria", `She turns the napkin over and slides it across to Pippa. "On the back is the way to the Tide Pools. I drew that one first, because you leave first. It is finished."`), LEARN("victoria_x_gave_map")
] });

scene("lt5_love_ask", { steps: [
  N((s) => "It is now or never, and everybody at the table can tell: the way she is standing, " + ({ pippa: "the way the camera is held", inya: "the way the deck box is held", fiona: "the way the parasol is held", marit: "the way she has nothing whatever to say" }[ASK(s)] || "the way she is holding her breath") + ", the way the whole bench has just suddenly found its plates interesting. She takes a breath, and steps in front of you."),
  { scene: "mixer_ask" }
] });

scene("lt5_love_none", { steps: [
  N("A mountain of crepe paper has taken over most of the Bungalow 3 table. [[livvie|Livvie]] has a clipboard and a pair of scissors, and is cutting the stuff into strips of an exact width."),
  N("[[inya|Inya]] is doing the same thing, badly, with a fork. [[rana|Rana]] has her tray, and her arms folded over it, and is watching."),
  T("livvie", `"Eighty-one strips. Garland. For the fire. The Student Council sent a note: 'decorations are encouraged.'" A flat look. "I read it as a contract. I priced it. It comes to nothing, if I do it myself."`),
  T("inya", `"I'm helping."`), T("rana", `"You're eating the paper."`), T("inya", `"It's FOOD-GRADE paper."`), T("livvie", `"It is crepe paper, Inya." Dry, to the margin. "It is a hazard of the trade."`),
  T("rana", `To you, abruptly, as if the table had asked: "Are you going? Tonight."`),
  { choice: [
    { text: "\"I'm going. I'd like you to come.\"", steps: [ME(`"I'm going. I'd like you to come."`), T("rana", `The longest look at her tray. "Circles are bad. Fires are — fine. Fires I can do." A pause. "From the dune. I'm not sitting in a ring."`), AFF("rana", 1, "Asked her to the fire")] },
    { text: "\"Probably. Depends how the day goes.\"", steps: [ME(`"Probably. Depends how the day goes."`), T("rana", `"Same." And she looks — for one second — almost relieved to have been matched.`)] } ] },
  T("livvie", `A small sideways look, a ruler in the air. "Strip. Cut. Don't ask what it's for." She hands you a pair of scissors. "It's for the garland, but it'll be better if you don't ask."`),
  N("You cut three strips, which is all anyone gets in the time, and Livvie writes your name in the margin of the clipboard: ROWAN — 3 STRIPS — PAID IN FULL."), LEARN("livvie_x_garland_strips"),
  T("inya", `"You're welcome," Inya says, to nobody, with her mouth full of paper.`)
] });

})(defineWorld, defineScene);</script>
