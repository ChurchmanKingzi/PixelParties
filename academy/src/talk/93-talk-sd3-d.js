<script>/* 93-talk-sd3-d.js */
// TAGES-DIALOGE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50, GRUPPE D (Pläne: 91u-plans-d3.js; Bausteine: 93-talk-sd.js; Muster: 93-talk-sd2*.js).
// Figuren: victoria, ashton (Quad, Herrings), marit, eloise (Stufen der Bibliothek; Marit probt oben, Eloise sitzt als „die Stalls“ zwei Stufen tiefer),
// eberhart, magnus, georgie (Haupttor; Eberhart geht seine elf Schritte, Magnus lehnt am Torpfosten, Georgie sitzt auf der niedrigen Mauer), inya (Terraces, Aufwärmrunden).
// Einmalige Szenen sd_<figur>_3_fh. Themen: Fionas schwarz geränderte Karten (Truth or Dare heute Abend; wer im Kreis ist, hat Haltung dazu, wer nicht, sah Fiona mit dem Stapel),
// der erste Unterricht (Lore & History 09:00, Table Practicum 12:30), das Bonfire am Freitag (nur Anspielung), die Rallye von gestern aus neuem Blickwinkel.
// Neutral gehalten: Rowans eigene Einladung kann schon da sein oder noch kommen; nichts vom Abend selbst; nichts über den Geist der Spuknacht (nur Eberharts schlechte Nacht, vage).
// Rallye-Plätze nie fest: SD.rank(id, s) (Team der Figur), SD.RANK(s) (Rowans Team); lesbar von Platz 1 bis 12. Eberhart und Magnus bemerken beide, dass Eberhart sich um einen Schritt verzählt.
// Zeitliche Vorsicht: Beim Frühstück (07:10–07:45) reicht Fiona sieben Karten den Tisch hinunter (hier: Inya); Ashton, Marit usw. bekommen sie danach von Hand, nie mit fester Uhrzeit.
// „Candor required / Refusals honored“ vergleichen nur Noor (sd3-c) und Tobias (sd3-a); alle anderen reagieren auf etwas anderes.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const N = (text, o) => Object.assign({ text }, o || {});
const SPOKE = (id) => (s) => !!((s && s.scenesDone) || {})["sd_" + id + "_2_ev"];   // Rowan hat am Abend von Tag 2 mit der Figur gesprochen
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");

// ═══════════ Victoria: Bank am Rand des Quad, Mittwochsband ═══════════
SD.scene("victoria", 3, "fh", [
  N("Victoria sits at the very end of a bench at the edge of the Quad, parasol shut across her knees, a yellow ribbon at her wrist, a timetable folded in exact thirds in her lap. She is counting the people on the paths, and does not mind being seen to."),
  T("victoria", "\"Rowan. Good morning. It is Wednesday, and Wednesday is yellow.\" She lifts her wrist an inch. \"Pippa checked the ribbon twice and then stopped herself, which Pippa says is progress. I have today on the card, with times.\""),
  T("victoria", "\"Nine o'clock, the Lecture Hall, the end of a row. Half past twelve, Table Practicum. The fair at half past two is written as 'perhaps'.\" A pause. \"I did not know that I could write 'perhaps'. It turns out that it fits in the space.\""),
  { choice: [
    { text: "\"What's on the card for tonight?\"", steps: [
      ME("\"What's on the card for tonight?\""),
      T("victoria", "\"A black envelope came for Pippa. It has wax on it, and a rule about candor. There is none for me; I checked, and I was not troubled. She is to be out until late.\""),
      T("victoria", "\"She asked whether I mind being alone in the room. I have never been alone in it. I wrote 'try' on the card.\" She looks at the lawn. \"Nobody corrected it. That is how I know that it stood.\"")
    ] },
    { text: "\"Nervous about class?\"", steps: [
      ME("\"Nervous about class?\""),
      T("victoria", "\"I would use another word. I know the room, and I know the end of the row. I do not know them with names called aloud.\" She turns the timetable a quarter inch. \"I have practiced answering at the correct size. Pippa listened to twelve and said the ninth. I shall use the ninth.\"")
    ] },
    { text: "Sit at the other end of the bench.", steps: [
      N("You sit at the other end. She moves the parasol exactly one inch toward herself, which, you realize, is how she says thank you."),
      T("victoria", "\"That is the correct distance.\" She looks at the Quad again. \"We may both watch it now.\"")
    ] }
  ] },
  T("victoria", "\"Pick-up is at five to nine. I shall be there at ten to. Early is also a color. I have not decided which one.\"")
]);

// ═══════════ Ashton: Siegel für Clemmie, schwarze Karte in der Brusttasche ═══════════
SD.scene("ashton", 3, "fh", [
  N("Ashton leans against a lamppost on the Quad with a cream envelope balanced on one forearm, pressing a signet ring into a puddle of red wax with the care of a man defusing something. A black-edged card peeps from his breast pocket, where a rose usually lives."),
  T("ashton", "\"Vance. Don't stand in the light, it's a seal, not a conversation.\" The ring lifts. \"There. Clemmie gets three things from me per letter: news, a drawing, and wax. She marks the wax. It goes on today's boat, so it must be perfect, or at least dignified.\""),
  T("ashton", "\"And before you ask, yes, I'm wearing the card.\" He taps the pocket. \"It came by hand, wax and all, and the girl who delivered it gave me instructions about sunlight. I ignored them. Nothing happened. I was rather disappointed.\""),
  { choice: [
    { text: "\"Are you going?\"", steps: [
      ME("\"Are you going?\""),
      T("ashton", "\"One doesn't decline a card with black edges, Vance. One frames it, or one attends it.\" He smooths the pocket. \"It says to bring something to sit on. I have never in my life been asked to bring a seat. I own four cushions, and none of them has met sand.\""),
      T("ashton", "\"The blue one, I think.\" A small, private smile. \"It has the least to lose.\"")
    ] },
    { text: "\"What's in the letter?\"", steps: [
      ME("\"What's in the letter?\""),
      T("ashton", "\"The first lecture, in full, in advance.\" He seems pleased. \"I've written it from rumor and architecture. If the Professor says otherwise, I shall add a postscript and blame her.\""),
      T("ashton", "\"She'll give it an eight for ambition and a four for facts. It's the usual split.\"")
    ] },
    { text: "\"Anything planned for Friday?\"", steps: [
      ME("\"Anything planned for Friday?\""),
      T("ashton", "\"The Commons bonfire. They're calling it a mixer, which is what one calls a dance when one prefers not to be accused of having planned it.\" He examines the wax. \"I've sent word to the boutique about roses. Strictly as scenery.\"")
    ] }
  ] },
  T("ashton", "\"Now go and be ordinary somewhere else, would you? I have a stamp to find, and I'm told the boat does not wait for the well-prepared.\"")
]);

// ═══════════ Marit: oben auf den Stufen der Bibliothek, die Stimme ist zurück ═══════════
SD.scene("marit", 3, "fh", [
  N("Marit stands on the second step of the library with her notebook held open at arm's length, as if the page were a balcony. Two steps below, Eloise sits drawing the stair rail with a pencil stub and has, it appears, been cast as the stalls."),
  T("marit", (s) => "\"**ROWAN VANCE!** " + (SPOKE("marit")(s) ? "The voice has RETURNED from exile!" : "I lost my voice to a MAGPIE, and I have won it BACK!") + "\" She flings an arm at the pigeons. Ordinary: \"I tested it on a gull at six-fifteen. The gull left. That's a rave. " + (SPOKE("marit")(s) ? "I promised you the whole thing, so: the" : "The") + " front row is that step. Eloise has the left.\""),
  T("marit", "She opens the notebook flat and reads, to the pigeons and to you. \"**THE DARKEST SECRETS OF EVERYONE ON THIS ISLAND.**\" Ordinary: \"Black envelope, wax, a rule about candor. I've read it to them nine times. They stayed for all nine. That's an ovation.\""),
  { choice: [
    { text: "\"Nervous about tonight?\"", steps: [
      ME("\"Nervous about tonight?\""),
      T("marit", "\"**NERVOUS?** I am a PROFESSIONAL!\" A beat; the arm comes down. Ordinary: \"A bit. It's the one stage with no script. I like to know my cue.\""),
      T("marit", "\"**TEN O'CLOCK, BY FIRELIGHT!** That's a cue, at least.\" She shuts the notebook. Ordinary: \"Fiona brought it to the door herself and waited while I read it. She didn't say a word. That's how you do an entrance. I'm taking notes tonight.\"")
    ] },
    { text: "\"Ready for the first lecture?\"", steps: [
      ME("\"Ready for the first lecture?\""),
      T("marit", "\"**ONE WOMAN! ONE STAGE! NO INTERMISSION!**\" Ordinary: \"She had four minutes at Orientation, she spent three of them reading out a book list, and nobody coughed. *Nobody.* I'd kill for that. I'm bringing the notebook for her, not for the history.\"")
    ] },
    { text: "Applaud.", steps: [
      N("You clap, once. Marit bows to the pigeons first, then to you. Below her, Eloise looks up at the sound and says, kindly, \"Orange,\" and goes back to the rail."),
      T("marit", "Ordinary, quick, delighted: \"Orange is a rave. From her, it's a *rave*. Write it down.\"")
    ] }
  ] },
  T("marit", "\"**NOW GO!** I have the steps until the bell, and Eloise has promised not to move.\" Ordinary: \"She promised because she forgot she was sitting. It still counts.\"")
]);

// ═══════════ Eloise: drei Stufen tiefer, „die Stalls“ ═══════════
SD.scene("eloise", 3, "fh", [
  N("Eloise sits on the third step below the library doors with a sketchbook on her knees and a pencil stub behind each ear, drawing the stair rail one baluster at a time. On her left palm a few orange letters are still fading: ANCHOV. From above, a voice is addressing the pigeons."),
  T("eloise", "\"Oh — the berry. Rowan.\" She doesn't look up. \"Stand there. No, a little left. You're holding the light up.\" The pencil keeps moving. \"Marit has been reading me a black envelope since it came. It has a wet kind of edge, like the inside of a pen.\""),
  T("eloise", "\"She reads it in her big voice and in her small one, and they're different colors. The big one's orange. The small one's —\" She frowns at the rail. \"Gray-green. Nearly the sea, early. I like the small one better, but I don't say so. It might go quiet.\""),
  { choice: [
    { text: "\"Are you going to the fire tonight?\"", steps: [
      ME("\"Are you going to the fire tonight?\""),
      T("eloise", "\"No, honey. I wasn't asked, and I'm glad. I'd say yes, and then forget, and sit in the dark at the wrong fire.\" She tilts the page. \"A fire from a window is better. It's the best orange there is, and it stays where you put it.\"")
    ] },
    { text: "\"Do you know what's on today?\"", steps: [
      ME("\"Do you know what's on today?\""),
      T("eloise", "\"I have a nine on this hand.\" She holds up her right palm, where a blue 9 is smudged beside the word HALL. \"I think it means the Hall. I couldn't tell you which. There are several.\""),
      ME("\"The Lecture Hall. Nine. There's a bell first.\""),
      T("eloise", "\"Thank you.\" She writes it on the other palm, in blue: BELL — 9. \"You said it like weather. That's the right way.\"")
    ] },
    { text: "\"What are you drawing?\"", steps: [
      ME("\"What are you drawing?\""),
      T("eloise", "\"The rail. It's only a rail.\" The pencil taps one baluster. \"But every one is leaning a different amount, and that's how you can tell people have used it. Old things lean toward wherever the people went.\"")
    ] }
  ] },
  T("eloise", "\"Friday there's a fire down at the Commons. Marit says. I asked whether I should bring the turpentine, to see it by. She said no, with her whole face.\" She considers that. \"That seems fair to the fire.\"")
]);

// ═══════════ Eberhart: am Haupttor, elf Schritte, eine schlechte Nacht (nur vage) ═══════════
SD.scene("eberhart", 3, "fh", [
  N("Eberhart paces the flagstones inside the main gate: eleven steps up, a square turn, eleven back. Between turns he shuffles, ten riffles and a cut. At the third turn one card escapes and lands face up on the stone. He looks at it for rather longer than a card requires."),
  T("eberhart", "\"Vance.\" He picks it up, squares it into the deck, and only then looks at you. \"That has not happened since I was nine.\""),
  T("eberhart", "\"I slept poorly. I do not know why, which is the part that disagrees with me. A bad night one can account for. This one declines to be accounted for.\" A pause. \"It is not important. It is only noticeable.\""),
  { choice: [
    { text: "\"Want to sit down for a minute?\"", steps: [
      ME("\"Want to sit down for a minute?\""),
      T("eberhart", "\"Sitting is in the regimen at half past twelve. I will stand until then.\" He looks at the deck in his hand. \"Standing is not nothing. It is only slower.\"")
    ] },
    { text: "\"Did Fiona send you one of those black envelopes?\"", steps: [
      ME("\"Did Fiona send you one of those black envelopes?\""),
      T("eberhart", "\"No. I saw the delivery from the road: a black parasol, a stack of cards, a very straight line from door to door.\" He nods, as at good footwork. \"I would have declined. One is owed the asking. I have not decided whether being spared it is a slight or a courtesy.\"")
    ] },
    { text: "\"Ready for the first lecture?\"", steps: [
      ME("\"Ready for the first lecture?\""),
      T("eberhart", "\"Lore and History at nine. Table Practicum at half past twelve.\" The deck taps once against his palm. \"If the chairs are as low as the ones in the Domes, I shall fold my coat. I wrote to the Floor Judge. The Floor Judge has not replied. That is also a reply.\"")
    ] }
  ] },
  T("eberhart", "\"Eleven.\" He says it to the flagstone, and squares his shoulders to the line. \"…Eleven.\"")
]);

// ═══════════ Magnus: am Torpfosten, das Modell hat ein Loch ═══════════
SD.scene("magnus", 3, "fh", [
  N("Magnus leans on the gatepost with the tablet propped on his forearm and a paper cup of coffee balanced on top of the post, untouched. He is looking at the screen the way one looks at a person who has owed one an apology since yesterday."),
  T("magnus", "\"Vance.\" He doesn't look up. \"Refit the model overnight on the Rally. Correlation between first-round time and final place: point two. That is not a skill. That is a coin with opinions.\""),
  T("magnus", "\"Two years of work, and a coin has opinions.\" A swipe, harder than needed. \"I'd like it noted that I'm not upset. I'm adding a variable. I'll call it Tuesday.\""),
  { choice: [
    { text: "\"Did Fiona send you a black card?\"", steps: [
      ME("\"Did Fiona send you a black card?\""),
      T("magnus", "\"No.\" Fast. \"Beaumont-Lyle got one. He read it aloud in the elevator. Twice. It isn't a long ride.\""),
      T("magnus", "\"I'd put my odds of being asked at point three.\" The tablet lowers an inch. \"So the model was right. I'm calibrating how I feel about that.\"")
    ] },
    { text: "\"Ready for the first lecture?\"", steps: [
      ME("\"Ready for the first lecture?\""),
      T("magnus", "\"Lore and History is a lecture. One-way channel. Nothing to model.\" A swipe. \"Table Practicum at half past twelve is the interesting one. Somebody gets watched, and I'll know who's nervous from their hands.\""),
      N("He does not glance at yours. It is a very exact way of not glancing.")
    ] },
    { text: "\"What does the tablet say about this gate?\"", steps: [
      ME("\"What does the tablet say about this gate?\""),
      T("magnus", "\"That Eberhart is a metronome. Eleven steps up, eleven back, since ten to eight.\" A glance, quick. \"He turned a step early twice in the last minute. Outliers happen. I've logged it. I don't like logging him. He's the most reliable thing on the island.\"")
    ] }
  ] },
  T("magnus", "\"That's enough sample for one morning. Go and be a data point somewhere else, Vance.\"")
]);

// ═══════════ Georgie: niedrige Mauer am Tor, der Brief mit dem Nein ═══════════
SD.scene("georgie", 3, "fh", [
  N("Georgie sits on the low wall by the gate with Ember in her lap and a cream envelope open on top of the dragon, as if Ember were holding it for her. The wax seal is black, and it has cracked cleanly in half."),
  T("georgie", "\"Oh. Hello, Rowan. Sorry, it's open. It isn't private. It's only polite to read it twice.\" She holds it up. \"It's from Fiona. It says no. It says no in four paragraphs, and every one is kind. I counted the kind sentences. There are nine.\""),
  T("georgie", "\"I asked to come. Through a friend, properly. I wanted to see what a dark secret looks like when somebody says it out loud.\" A small breath. \"She wrote that it's a game for grown-ups. I'm fourteen. I think that's the real no, and the rest is manners.\""),
  { choice: [
    { text: "\"Are you upset?\"", steps: [
      ME("\"Are you upset?\""),
      T("georgie", "\"A bit. It's the good kind of no, though. It has a reason in it, and the reason is true.\" Ember gets a pat. \"Ember says it's rude to have a reason about age. Ember is a dragon and has strong views about bedtimes. I'm keeping it in the box with the others.\"")
    ] },
    { text: "\"How did the Crabs do, in the end?\"", steps: [
      ME("\"How did the Crabs do, in the end?\""),
      T("georgie", (s) => {
        const g = SD.rank("georgie", s), r = SD.RANK(s);
        const cmp = !g || !r ? "" : g < r ? " The Crabs were ahead of the Herrings. Sorry." : " The Herrings were ahead of us, though. I checked it twice. It stays.";
        return "\"The Crabs came " + (g ? ORD(g) : "somewhere on the sheet") + ". Three boards, three wins at the Gauntlet.\"" + cmp + " She frowns. \"The sheet says the place and not 'won', so I haven't written 'won'. Ember wrote it, in dragon.\"";
      })
    ] },
    { text: "\"Walking to the Lecture Hall with someone?\"", steps: [
      ME("\"Walking to the Lecture Hall with someone?\""),
      T("georgie", "\"Miss Thandi, at ten to nine. It's eight hundred and six steps from the Tower gate. I counted twice.\" She considers the envelope. \"At home it was me, a tutor and a very large globe. Thirty-eight people is a number I've only seen at finals.\"")
    ] }
  ] },
  T("georgie", "\"Friday there's a bonfire, down at the Commons. I asked Miss Thandi. She says bonfires are allowed if she brings a book.\" A beat. \"Ember's allowed too, if she stays in the pocket. She's only polite to people she knows.\"")
]);

// ═══════════ Inya: Terraces, Aufwärmrunden vor dem Unterricht ═══════════
SD.scene("inya", 3, "fh", [
  N("Inya comes round the corner of the Terraces at a steady jog, hoodie sleeves shoved to the elbows for once, lips moving. At the far end of the lap she slows to a bounce on the spot, three feet from you, and holds up five fingers. Lap five of eight."),
  T("inya", "\"Vance. Five of eight. You may stand there, or you may run, but you may not stand on the line.\" She is not out of breath, and wants that noted. \"Today I challenge up. Twenty places, if somebody's willing.\""),
  T("inya", (s) => {
    const i = SD.rank("inya", s), r = SD.RANK(s);
    if (i && r && i < r) return "\"I looked at the Rally sheet again at six.\" The bounce continues. \"The Gulls came ahead of the Herrings. Don't take it hard. It's one board. It counts as a rumor.\"";
    if (i && r && i > r) return "\"I looked at the Rally sheet again at six.\" The bounce continues. \"The Herrings came ahead of the Gulls. I accepted it. It's in the back of the notebook, with the line about what I should have done.\"";
    return "\"I looked at the Rally sheet again at six.\" The bounce continues. \"I've read it enough that the numbers are bored of me.\"";
  }),
  { choice: [
    { text: "\"Are you going to Fiona's thing tonight?\"", steps: [
      ME("\"Are you going to Fiona's thing tonight?\""),
      T("inya", "\"Ten o'clock. I'd put ten o'clock down for sleeping.\" She counts on her fingers without noticing. \"If it ends at midnight, that's two hours I don't get back. It's in the notebook under 'things that will cost something'. It's a long list tonight.\""),
      T("inya", "\"I'm going. I'm not nervous.\" Her ears have gone slightly red. \"That's the lap. Not me.\"")
    ] },
    { text: "\"Ready for the first class?\"", steps: [
      ME("\"Ready for the first class?\""),
      T("inya", "\"History has dates. Dates are numbers. I'll manage.\" The bounce quickens. \"Practicum's the one I want. They watch you play and somebody writes it down. Nobody's ever written me down who wasn't rude about it.\"")
    ] },
    { text: "Jog the last three laps with her.", steps: [
      N("You fall in beside her. She sets the pace without announcing it, and it is exactly slightly faster than the one you would have picked."),
      T("inya", "\"Three left. Don't talk, it wastes air.\" And then, one lap later, fast and flat: \"Friday there's a bonfire with Rafa's food. I'm going for the food. I'm leaving before it turns into an event.\" A sideways look. \"Livvie says that's how every event starts.\"")
    ] }
  ] },
  T("inya", "\"Eight.\" She stops dead, one hand on her knee, and straightens exactly one second later. \"Class, then the fair, then I take my twenty. Don't get in the way of the twenty.\"")
]);
})(defineWorld, defineScene);
</script>
