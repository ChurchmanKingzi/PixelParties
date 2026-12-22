<script>/* 93-talk-sd3-b.js */
// TAGES-DIALOGE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50, GRUPPE B (Pläne: 91u-plans-d3.js; Bausteine: 93-talk-sd.js; Vorlage: 93-talk-sd2-d.js).
// Figuren: dmitri, freddie (nasse Haare, Ufer; Gast, wohnt im Spectral Tower), viktor, rana, mikoto (alle Commons-Küste), freya (Feuerstelle), sunny (Bootshaus), junho (Job Board).
// Jede Szene: eine Erzählzeile, Rede, eine Auswahl über das Thema (Truth or Dare heute Abend / erster Unterricht / Mixer am Freitag bzw. Club-Fair-Flyer), kurzer Abschluss.
// Wissensstand der Figuren: Fiona hat beim Frühstück (bf_3) sieben schwarz geränderte Karten offen den Tisch hinuntergereicht (Hedda, Leona, Maisie, Tobias, Inya, Freya, Sammy);
//   den Rest trägt sie danach aus. Wer nicht im Kreis ist, ist erleichtert, neidisch oder zählt. Nichts von dem, was am Abend selbst geschieht; kein Wort über Roll-Call-Details, Clubs oder Dates.
// Tabu: der Geist der Spuknacht. Rowans Platz in der Rallye nur über SD.RANK(s) (Junho), nie fest.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const PL = (n) => (n ? ORD(n) : "somewhere in the middle");                     // Platz als Wort (Sicherung, falls kein Stand vorliegt)
const RK = (s) => SD.RANK(s) || 0;                                               // Platz von Rowans Team (Herrings)
const FL = (s) => (s && s.flags) || {};
const SPOKE = (id) => (s) => !!((s && s.scenesDone) || {})["sd_" + id + "_2_ev"];   // Rowan hat am Abend von Tag 2 mit der Figur gesprochen

// ═══════════ Dmitri: wach seit drei Uhr, am Wasser ═══════════
SD.scene("dmitri", 3, "fh", [
  { text: "Dmitri walks the waterline at the slow pace of somebody carrying something fragile that happens to be himself. Blanket over both shoulders, thermos swinging from two fingers, hat pulled down to a strip of eye. He stops when your shadow reaches him." },
  T("dmitri", "\"Rowan.\" Both eyes are open. That is unusual, and he knows it. \"I am on my feet in daylight. I am told this is called morning. I have decided to be polite to it.\""),
  T("dmitri", "\"I have been up since three, which is still yesterday for most people. The sea is very good at that hour. It does not ask what you are doing. It goes in, and it goes out.\""),
  { choice: [
    { text: "\"Heard about the black cards?\"", steps: [
      ME("\"Have you heard about the black cards?\""),
      T("dmitri", "\"I am told there is a stack, and a girl with a parasol who guards it. I have not seen one. I do not expect to.\" A sip. \"A fire is best watched from the dark side of the light. That is where I live.\""),
      T("dmitri", "\"The path home, though. People are generous at a fire and careless on the way back. Somebody should be on that path.\" The thermos lifts a degree. \"I know a man with nothing else to do.\""),
    ] },
    { text: "\"Ready for the first lesson?\"", steps: [
      ME("\"Ready for the first lesson?\""),
      T("dmitri", "\"Lore and History.\" He turns it over like a coin. \"Somebody will read names from a paper. Out loud, once, in order. I like that. A name said once in a big room is cheap, and almost always true.\""),
      T("dmitri", "\"The useful part of me will take a seat by the window. It always chooses well. The rest will find the ceiling. It is a good ceiling.\""),
    ] },
    { text: "\"And Friday? The mixer?\"", steps: [
      ME("\"And Friday? The mixer?\""),
      T("dmitri", "\"People who have agreed in advance to enjoy themselves.\" He considers the thought, and then the sand. \"I will bring the thermos and stand where the light gives out. Rafa will cook. Mama will light it. It is a good arrangement. Everyone has a job.\""),
      T("dmitri", "\"If somebody asks me to dance, I will say yes. I have been practicing the face for it.\" He shows you the face. It is, remarkably, almost the same as the other one."),
    ] }
  ] },
  T("dmitri", "\"Go. Mama counts, and the bell is soon.\" The blanket is hitched higher. \"I will walk a little more. The sea has not quite finished with the night.\"")
]);

// ═══════════ Freddie: Ufer, nasse Haare, kein Team ═══════════
SD.scene("freddie", 3, "fh", [
  { text: "Freddie comes along the tideline with a sandal in each hand and her hair dripping a dotted line down the sand behind her, as if she wanted to be followed. A gull is following. She has not noticed, or has decided not to mind." },
  T("freddie", (s) => "\"" + (FL(s).freddie_held_jacket ? "Jacket man" : "Rowan") + "! Don't step there, that's a crab's front door. I'll introduce you. Mama gave me two rolls AND a look, and I'm taking the rolls as the headline.\""),
  T("freddie", "\"That girl with the black cards at breakfast looked at everyone except me and the toast. So I'm not on it. Nobody told the toast either, so we're in the same boat.\""),
  ME("\"Maybe the toast wasn't her type.\""),
  T("freddie", "\"The toast is everyone's type!\" Offended on its behalf. \"Anyway. It's a secrets thing, I heard. Black cards, a bonfire, tonight. Fourteen versions. I like the one with a skull in it.\""),
  { choice: [
    { text: "\"Would you want a card?\"", steps: [
      ME("\"Would you want one? A card?\""),
      T("freddie", "\"Secrets? Me?\" She laughs, a bit too loud, then stops and thinks. \"I'd be useless. I told everyone my secrets on the ferry, and the rest are on the back of the notebook, in pencil. FACT: a cuttlefish can't lie. Its skin says everything. Same.\""),
      T("freddie", "\"You'll tell me what the darkest one is, though. Not the real one. A decoy! I'll draw it!\""),
    ] },
    { text: "\"Nervous about class?\"", steps: [
      ME("\"Nervous about the first class?\""),
      T("freddie", "\"Lore and History! Sitting! For ages! I've got a plan.\" She counts it off on dripping fingers. \"Window seat. Goggles on my head. Pencil in the hair. If the professor asks anything about fish, I'm in. If not, I'll draw her as a ray.\""),
    ] },
    { text: "\"Dancing on Friday?\"", steps: [
      ME("\"Are you dancing on Friday?\""),
      T("freddie", "\"Dancing is just swimming with a floor!\" She looks at the floor in question, which is sand, and approves. \"I'll be brilliant. A bit wet. Mama's fire is the warmest thing on the island and I'm going to stand in the smoke like a kipper.\""),
    ] }
  ] },
  T("freddie", "\"Right!\" She breaks the second roll in two and holds half out behind her without looking, and the gull wins the whole argument. \"Don't tell Mama. It's the nicest thing I've done all morning.\"")
]);

// ═══════════ Viktor: die Reihe von der Wasserseite ═══════════
SD.scene("viktor", 3, "fh", [
  { text: "Viktor sits on an upturned dinghy at the quiet end of the shore, sketchbook on his knee, drawing the bungalows from the water side. Eight roofs in a straight line, each a little wrong in a way he has decided to keep." },
  T("viktor", "\"Rowan.\" The pencil does not stop. \"Wind's gone round to the north. Clear morning. Cold tonight.\" He tilts the page. \"I put Mulligan on paper. A hundred and eighty-one steps from the harbor to the square. Two flights on no map: fourteen and twenty-two.\""),
  ME("\"The whole of Mulligan?\""),
  T("viktor", "\"The parts it admits to. And the parts it doesn't.\""),
  { choice: [
    { text: "\"Did you see Fiona's cards?\"", steps: [
      ME("\"Did you see Fiona's cards, at breakfast?\""),
      T("viktor", "\"I watched the route, not the cards.\" Flat. \"Down the long side of the table. A turn at the stove. Out by the porch. It never came within a yard of the end of the bench. So not me.\" A pause. \"Mm.\""),
      T("viktor", "\"If anyone asks you to a fire tonight: the tide turns after ten. Sit on the logs, not the sand. Wet sand is how people end up leaving early.\""),
    ] },
    { text: "\"Ready for Lore and History?\"", steps: [
      ME("\"Ready for Lore and History?\""),
      T("viktor", "\"A lesson about what people agreed happened. The ground under the date.\" A pause. \"I'd like to see how much of it is level.\""),
      T("viktor", "\"Two hours of a stranger on a stage. I'll take the seat by the door. I like to know where the floor ends.\""),
    ] },
    { text: "\"Will you come to the mixer?\"", steps: [
      ME("\"Will you come to the mixer on Friday?\""),
      T("viktor", "\"It's a fire on sand.\" Flat. \"Sand shifts. The pit's on the flat part, past the third post, where the ground holds.\" A pause. \"I'll come. I'll stand where it holds.\""),
    ] }
  ] },
  T("viktor", "He blows the eraser dust off the page and still doesn't look up. \"Mind the third dinghy. The tide's been at its rope. That's all the news.\"")
]);

// ═══════════ Rana: das Ende des Strands, Karten auf dem Stein ═══════════
SD.scene("rana", 3, "fh", [
  { text: "Rana is at the last flat rock of the shore with her back to the stone, laying a hand of cards face-down in a row beside her. Each one sits exactly a thumb's width from the next. A sleeve of salt crackers keeps the wind off the end of the row." },
  T("rana", (s) => SPOKE("rana")(s)
    ? "\"…You made it a landmark.\" She doesn't look up. \"I said don't. Sit if you're sitting.\""
    : "\"…This is the end of the beach.\" She doesn't look up. \"People stop before they get here. That's what's good about it. Sit if you're sitting.\""),
  T("rana", "\"Bell's had hers since breakfast. Black edge, wax. She put it under her plate and pretended not to care, like a cat pretending not to see a fish.\" A card moves a thumb's width left. \"Now she reads it out loud. To practice not being nervous. It's loud.\""),
  ME("\"Is she nervous?\""),
  T("rana", "\"She says she's prepared. She's been prepared since the toast. That's a lot of prepared.\""),
  { choice: [
    { text: "\"Are you getting one?\"", steps: [
      ME("\"Are you getting one?\""),
      T("rana", "\"No.\" Fast. Then, flatter: \"Good. 'Candor required.' I've had my candor read out to thirty-eight people already. Off a board. By someone who meant well.\" A cracker slides toward you across the rock. \"Don't make that kind of face.\""),
    ] },
    { text: "\"What's the first class like?\"", steps: [
      ME("\"You've done this. What's the first class like?\""),
      T("rana", (s) => (FL(s).bf3_seat_rana ? "\"Second row, left. I told you.\"" : "\"Second row, left.\"") + " Like reading a timetable. \"The front row gets asked by being there. The very back gets asked because they think they're hiding. Nobody ever looks at second row, left. I've had a year to check.\""),
    ] },
    { text: "\"Going to the mixer Friday?\"", steps: [
      ME("\"Are you going to the mixer on Friday?\""),
      T("rana", "\"It's a fire. On a beach. With music.\" Each one a separate charge. \"Mama said it's voluntary. She looked at me for the whole word.\" A pause. \"So I'm going. Bring crackers. Don't tell anyone they're mine.\""),
    ] }
  ] },
  T("rana", "\"Go on.\" She nudges the last card square. \"You're standing in my light.\"")
]);

// ═══════════ Mikoto: Liste, Möwe, Stand-off ═══════════
SD.scene("mikoto", 3, "fh", [
  { text: "Mikoto sits on the seawall with his notebook open on his knees and the pencil on its string swinging like a tiny pendulum. Mrs. Pemberton stands on a post two feet away with one eye on the notebook and the other on his lunch bag. It is a standoff, and he is losing it politely." },
  T("mikoto", (s) => "\"" + (FL(s).mikoto_rowrow ? "Row-Row" : "Rowan") + "! Sorry — good morning! Don't move. She's deciding. If you stand very still she thinks you're a post. Which is a promotion for you, honestly.\""),
  T("mikoto", "\"I've got a list for today. Nineteen things. Seventeen are bad. Fiona's black cards are on it, and the flyers for the Club Fair, and I haven't decided which column either goes in. Tomi knows who gets a card. He won't say, and he won't take a coin on it. I asked twice. That's worse.\""),
  ME("\"Which column are the cards in?\""),
  T("mikoto", "\"Both. It's a very beautiful black, and I'd like to go nowhere near it. Is that allowed? Sorry. I'm asking the gull.\""),
  { choice: [
    { text: "\"Did you want a card?\"", steps: [
      ME("\"Did you want a card?\""),
      T("mikoto", "\"No!\" Then, mortified, quieter: \"I mean — I'd like to be asked. And then say no. That's the best one. Number six on the list was 'get asked a question in front of people'. It's crossed out.\" He ticks it. \"I feel awful about how good that feels.\""),
    ] },
    { text: "\"The roll call's at nine.\"", steps: [
      ME("\"The roll call's at nine, you know.\""),
      T("mikoto", "\"Number three, number nine and number fourteen.\" He doesn't need to look. \"What if she says 'Yamaguchi' and the middle comes out wrong, and I say 'here' and it's wrong, and — do you say 'here' or 'present'? Rana says 'here'.\""),
      ME("\"'Here.' Say it like you mean the chair.\""),
      T("mikoto", "\"Like I mean the chair.\" He writes it down, slowly. \"That's going on the nice list. Sorry. Thank you. Sorry. Both.\""),
    ] },
    { text: "\"Club Fair's this afternoon.\"", steps: [
      ME("\"The Club Fair's this afternoon.\""),
      T("mikoto", "\"There's a flyer on every post along the wall. Seventeen. Mrs. Pemberton took one. I don't know if that's a review.\" He turns a page. \"I've written 'go' in pencil and 'don't go' in pen, and underlined both. It's the best decision I've made all week.\""),
    ] }
  ] },
  { text: "Mrs. Pemberton makes her move on the lunch bag. Mikoto lets her have the crust with a very small, very sincere nod, and ticks something." }
]);

// ═══════════ Freya: die Feuerstelle am Morgen ═══════════
SD.scene("freya", 3, "fh", [
  { text: "Freya has the fire pit to herself. It is cold, with the logs ranged around it like a jury. A battered steel flask stands upright in the sand, and a paperback lies face-down over her eyes. It is not yet nine, and she is behaving accordingly." },
  T("freya", "\"Vance.\" The paperback doesn't move. \"I counted your steps from the dune. Forty-one. A man with nowhere to be takes fifty.\""),
  T("freya", (s) => "\"A fire pit by day is a hole that is waiting. I know the feeling.\" The book lifts one inch, and a pale eye assesses you. " + (SPOKE("freya")(s) ? "\"I said I would be hearing everything today. I have started early. Ask.\"" : "\"One hears everything from under a book. Nobody lowers their voice. Ask.\"")),
  { choice: [
    { text: "\"Fiona's cards. Are you on the list?\"", steps: [
      ME("\"Fiona's black cards. Are you on the list?\""),
      T("freya", "\"She sent mine down the table without once looking at me. That is how I knew it was meant. A courtesy gets looked at.\" The eye closes. \"The hour will be late. Before ten I am a poor sport. After ten I am a hazard. If she chose well, she has done her research.\""),
      T("freya", "\"Sit where I can see you, Vance. It is not an order. It is a seating preference.\""),
    ] },
    { text: "\"Lore and History at nine. Going?\"", steps: [
      ME("\"Lore and History at nine. Are you going?\""),
      T("freya", "\"Nine o'clock is the hour at which warm rooms and long voices find each other. By the second date I will be asleep. By the fourth I will be correcting the professor in my head. That is how I attend.\""),
      ME("\"And in between?\""),
      T("freya", "\"In between I hear everything. At breakfast I learned what a quorum is. That is also how I attend.\""),
    ] },
    { text: "\"Dancing on Friday?\"", steps: [
      ME("\"Are you dancing on Friday?\""),
      T("freya", "\"I danced at a wedding in Frostmark once. An uncle lost a hat. We never found the hat.\" A level look. \"I am assured the sand is softer than a barn floor. I intend to test it.\""),
      ME("\"Even without the hat?\""),
      T("freya", "\"Especially. I do not dance well, Vance. I dance memorably. The difference is the hat.\""),
    ] }
  ] },
  T("freya", "\"Go to your hall.\" The paperback settles back over her face. \"I will be here a little longer, hearing the gulls. They are the only ones on this island who never ask me anything.\"")
]);

// ═══════════ Sunny: Rettungswesten und die Bucht ═══════════
SD.scene("sunny", 3, "fh", [
  { text: "Sunny is at the boathouse slip with a rope over one shoulder and a stopwatch round her neck, hanging life jackets on a row of pegs by size. Each peg gets a pat as she passes. Out beyond the slip, Lighthouse Rock stands up out of the bay, small and sharp." },
  T("sunny", "\"Wildcard!\" The grin arrives with the rest of her. \"Eleven jackets. There were twelve at nine last night. Somebody's wearing one home or the sea has it. I'm betting on home.\""),
  T("sunny", "\"That's the Bay Crossing.\" The stopwatch points at the rock. \"Lighthouse Rock to this slip. I've looked at it every morning since Monday. Looking's free.\""),
  ME("\"What's on the board in there?\""),
  T("sunny", "\"Names, times, chalk. Somebody wrote ON A DARE after theirs. I respect it.\""),
  { choice: [
    { text: "\"Heard about the black cards?\"", steps: [
      ME("\"Heard about the black cards? Fiona's?\""),
      T("sunny", "\"I've heard six versions, all different.\" Cheerful. \"'Adults only, candor required.' I'm half of those. A fire and a bottle, near the tide.\" The grin goes flat and easy. \"If anybody's down by the water after dark, they get a buddy. I'm saying it to the air.\""),
    ] },
    { text: "\"First proper class today.\"", steps: [
      ME("\"First proper class today.\""),
      T("sunny", "\"Two hours of sitting.\" Pained. \"My knees filed a complaint at six, in advance. Noor says treat the chair like a lane: pick a line, keep breathing, don't stop till the wall.\""),
    ] },
    { text: "\"Are you dancing on Friday?\"", steps: [
      ME("\"Are you dancing on Friday?\""),
      T("sunny", "\"Dancing's treading water with music!\" The grin. \"I'll come straight from the sea. Wet hair, no whistle. The thing I'm actually counting down is Rafa's skewers.\""),
    ] }
  ] },
  T("sunny", "\"Go on. Hill's longer than it looks.\" She turns back to the pegs, one pat each. \"Ten. Eleven. Eleven.\"")
]);

// ═══════════ Junho: der Aushang am Job Board ═══════════
SD.scene("junho", 3, "fh", [
  { text: "Junho stands in front of the Job Board with his tablet level at his chest, reading the slips left to right, top to bottom, like a man proofing one very long sentence. A Club Fair flyer is pinned slightly crooked in the top corner. He is not touching it. You can tell what that costs." },
  T("junho", "\"Rowan.\" No greeting for the board, none for the tablet. \"Nothing new here until Monday. I am reading it again for the typography.\""),
  T("junho", (s) => {
    const r = RK(s);
    const t = r === 1 ? "first. I wrote 'one sample' beside it and underlined 'one'." : r && r <= 3 ? ORD(r) + ". I wrote 'one sample' beside it." : r && r <= 9 ? ORD(r) + ". With no adjectives, which I find restful." : r ? ORD(r) + ". With no adjectives. It is a measurement, not a verdict." : "in the middle, with no adjectives.";
    return (SPOKE("junho")(s) ? "\"The Rally patch notes now have" : "\"I have written patch notes for the Rally. They have") + " three lines under 'Things That Went Well'. Maisie contributed the third: 'Nobody got lost.' I put the Herrings in the appendix: " + t + "\"";
  }),
  ME("\"Three lines is progress.\""),
  T("junho", "\"It is. I asked her for a fourth. She said 'we'll see, love.' I have no patch for that.\""),
  { choice: [
    { text: "\"What do you think of the flyer?\"", steps: [
      ME("\"What do you think of the flyer?\""),
      T("junho", "\"Four typefaces. Two are decorative, one is a mistake, and the fourth is carrying the other three.\" The ears go even. \"The sign for Friday calls it a 'mixer'. It lists no ratio. I am told the ingredient is people.\""),
    ] },
    { text: "\"Heard about Fiona's cards?\"", steps: [
      ME("\"Heard about Fiona's black cards?\""),
      T("junho", "\"Mikoto reported a rumor. His source was Tomi, who declined to comment. Mikoto regards that as confirmation.\" A beat. \"I rated it plausible. A black border and black ink is a contrast problem. A candle solves it. I am told that is the point.\""),
      T("junho", "\"I was not named. Observation: this is a relief. Proposed adjustment: none.\""),
    ] },
    { text: "\"Ready for the first lesson?\"", steps: [
      ME("\"Ready for the first lesson?\""),
      T("junho", "\"I am told there will be slides.\" The tablet tilts one degree. \"I have promised Teobalt not to raise my hand about the typefaces. He asked for the whole term.\" A beat. \"We settled on one lecture.\""),
    ] }
  ] },
  T("junho", "\"I would like to finish proofing this before the bell.\" A pause, and a very careful correction: \"It is not an eviction. It is a statement of schedule.\"")
]);
})(defineWorld, defineScene);
</script>
