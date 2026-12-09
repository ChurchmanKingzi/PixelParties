<script>/* 42c-sunny-route.js */
// SUNNY ALS SPÄTE FÜNFTE ROMANCE-OPTION (Spielgestalter 9.12.2026, O-015): „Sunny darf eine fünfte Romance-Option werden, aber nur,
//   wenn man zu der Zeit nicht schon jemanden datet und aktuell nicht (mehr) mit Freya schläft. Dazu Build-Up: Sunny zeigt, dass sie
//   Rowan mag und warum. Gerne subtil, aber vorhanden.“
// Sunny steht NICHT in CANDS (42b-romance-route.js): Sie ist nie Kandidatin in Truth or Dare und lädt nicht zum Mixer ein. Ihre Route
//   entsteht erst am Freshman Cup, über die Bibel-Stufe sunny_e3 „Where do I stand“.
//
// AUFBAU (Akt 1, Tag 9–18; Bibel sunny_e1/e2, secret): warum sie ihn mag — er geht ins Wasser, er fragt, was sie DENKT, und er sieht
//   sie nicht als Gesicht für die Broschüre. Das Geheimnis selbst (die Spiele, die nie kamen) bleibt zu.
//   · talk_sunny_advice (Option in ihrer Gesprächshülle, STORY.talkExtra, ab Tag 9, ab Stufe Friendly, einmal): Rowan fragt sie um Rat
//     zu einem Matchup (sunny_like_3). Befolgt er ihn ausdrücklich → Flag sunny_advice_taken (gelesen: POOL.sunny in 93-talk-g3.js
//     und sunny_stand hier).
//   · talk_sunny_brochure (ebenso, ab Tag 12, ab Stufe Friend, einmal): das Stipendium, „a lifeguard and a face for the brochure“
//     (neuer Fakt sunny_x_brochure). Fragt er, was SIE wollte → Flag sunny_asked_want (gelesen: sunny_stand).
//   · Kleine Zeichen in 93-talk-g3.js (talk_sunny_week2: sie bleibt einen Meter früher stehen; POOL.sunny: „Rowan!“ statt „Wildcard“,
//     die Bahn, das Swim Meet), Dritte: Priya (SMALL5.priya, 93-talk-g5.js), Ashton (SMALL.ashton, 93-talk-g4.js).
//
// ENTSCHEIDUNG (sunny_stand, Tag 20 ab 17:45 nach dem Cup-Finale, sonst Tag 21 07:30–20:30, wo Rowan gerade ist; einmal, Flag
//   sunny_stand_asked; nur ab Stufe Friend, BOND ≥ 2): Sunny fragt geradeheraus, wo sie steht, und sagt zuerst ihr eigenes Warum.
//   Die Romance-Option („The same kind. I like you too.“) gibt es nur, wenn R.lateOpen(s):
//   (a) Rowan datet niemanden: STORY.romance.route(s) ist null. Ein romance_none aus Akt 1 (keine Kandidatin in Truth or Dare oder
//       die Einladung zum Mixer abgelehnt) öffnet hier ausdrücklich wieder; commitLate löscht romance_none (romance_declined_<id>
//       bleibt als Vermerk stehen).
//   (b) Rowan schläft aktuell nicht (mehr) mit Freya: R.freyaNow(s) ist falsch. freyaNow = freya_slept und die letzte gemeinsame Nacht
//       (s.vars.freya_night_day, gesetzt in freya_night/freya_night_again, 41-freya-evenings.js) liegt weniger als FREYA_GAP = 7 Tage
//       zurück. Eine Woche ohne Nacht gilt als „nicht mehr“. Ältere Spielstände mit freya_slept, aber ohne Datum gelten vorsichtig als
//       „aktuell“. Ein eigenes „Rowan beendet es“ gibt es in 41 nicht; Freyas Rückzug (freya_stepped_back) folgt erst auf eine Route.
//   Gilt eins davon nicht, antwortet Rowan ehrlich (die Partnerin beim Namen bzw. „There's Freya“), Sunny nimmt es sportlich, es bleibt
//   Freundschaft; ein Satz hält die Tür für später offen. Daneben immer: „Friend. A real one.“ und das Gemurmel (Fehlgriff).
//   Annehmen → R.commitLate(s, "sunny"): s.vars.romance_route = "sunny", Flags romance_committed und romance_sunny, OHNE Mixer-Variablen
//   (mixer_date, mixer_asked, mixer_date_<id> bleiben, wie sie sind). Damit greift FHOLD/FBACK in 41-freya-evenings.js wie bei den
//   anderen Routen: Freya sagt es einmal (freya_step_back, Wortlaut ohne Mixer, wenn mixer_date fehlt) und wird nie mehr körperlich.
//   Der Name für Freyas Zeilen (FDATE) kommt aus R.NAME.sunny (hier gesetzt). Alle übrigen Leser der Route (52b, 52-bonfire,
//   54-movie-night, 55-first-friday) liegen vor Tag 20 und bleiben unberührt.
// DATE (sunny_swim, Driftwood Cove, 20:45–22:30, ab dem Tag s.vars.sunny_swim_day: am selben Abend, wenn sie vor 20 Uhr gefragt hat,
//   sonst am nächsten; spätestens Tag 25): Nachtschwimmen innerhalb der Felsen, warm, flirty, sportlich, bis zu einem Kuss, nicht weiter;
//   „You right?“ ist ihre Frage, ein Nein wird sofort angenommen. Setzt sunny_swim_done (gelesen: Ereignis, POOL.sunny).
// Flags: sunny_stand_asked · sunny_advice_taken · sunny_asked_want · sunny_swim_done · romance_committed, romance_sunny.
// Variablen: sunny_swim_day. Wissen: data/knowledge/k65-sunny-route.json (sunny_x_brochure, sunny_x_likes_rowan).
(function(world, scene){
const W = STORY.world, R = STORY.romance;
const FREYA_GAP = 7;
R.NAME.sunny = "Sunny";
R.FREYA_GAP = FREYA_GAP;
// Schläft Rowan aktuell mit Freya? (b) oben
R.freyaNow = (s) => { const f = s.flags || {}, v = s.vars || {};
  if (!f.freya_slept) return false;
  if (f.freya_ended && (v.freya_night_day == null || v.freya_night_day <= (v.freya_ended_day || 0))) return false;   // Rowan hat es beendet (41-freya-evenings.js)
  if (v.freya_night_day == null) return true;
  return s.day - v.freya_night_day < FREYA_GAP; };
// Darf eine späte Route jetzt noch entstehen? (a) und (b) oben
R.lateOpen = (s) => !R.route(s) && !R.freyaNow(s);
// Späte Route ohne Mixer (Sunny): öffnet auch nach romance_none
R.commitLate = (s, id) => { s.vars.romance_route = id; s.flags.romance_committed = true; s.flags["romance_" + id] = true;
  delete s.flags.romance_none; };

const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, w) => Object.assign({ text: t }, w ? { when: w } : {});
const SU = (t, w) => Object.assign({ say: "sunny", text: t }, w ? { when: w } : {});
const DONE = (id) => (s) => !!(s.scenesDone || {})[id];
const OPENR = (s) => R.lateOpen(s);
const ROUTE = (id) => (s) => R.route(s) === id;
// Hat Rowan mit ihr im Wasser gesteckt (Bibel sunny_e1)? Rennen am Feuer, Liegestütze im Meer, Swim Squad, Nachtschwimmen am Freitag
const WET = (s) => ["bf_danced_sunny", "bf_duel_sunny", "talk_sunny_squad", "ff_swam"].some(k => !!(s.flags || {})[k]);

// ───────── Aufbau: zwei Momente in ihrer Gesprächshülle ─────────
const ADVICE = "\"Can I ask your advice? A real matchup.\"";
const ADVICE_OK = (s) => s.day >= 9 && !!s.flags.met_sunny && BONDV("sunny", 1)(s) && !DONE("talk_sunny_advice")(s);
scene("talk_sunny_advice", { steps: [
  N("Sunny stops what she is doing, which for her is a whole event."),
  SU("\"Advice. From me.\" The grin comes, and then goes somewhere more careful. \"Go on. Show me.\""),
  N("You show her the deck, and tell her about the player above you on the sheet who keeps making you wait."),
  TELL("sunny", "rowan_deck"),
  SU("\"Storm. Course it is. Storm waits.\" She taps the box. \"So against waiters, you don't. You go first and you go hard. Don't give them a turn to get comfy in.\""),
  SU("\"Against me, you wait. I hate that. Use it.\""),
  N("Then she hears herself, and laughs, too loud, and then doesn't."),
  SU("\"You asked what I *think*. People don't. They ask me where the towels are.\""),
  LEARN("sunny_like_3"),
  { choice: [
    { text: "\"Then I'll play it your way.\"", steps: [ME("\"Then I'll play it your way.\""),
      SU("\"Yeah?\" She looks at you as if you had just signed up for something. \"Tell me how it goes. Don't round it.\""),
      { flag: "sunny_advice_taken" },
      NOTE("sunny", "Gave Rowan advice on a matchup: against waiters, go first and go hard. He said he would play it her way."),
      AFF("sunny", 1, "Asked what I think, and used it")] },
    { text: "\"Against you I'll wait, then.\"", steps: [ME("\"Against you I'll wait, then.\""),
      SU("\"Ha! Cheek.\" A wet shove to the shoulder. \"Good. You were listening. That's the bit people skip.\"")] },
    { text: "\"Bit much deck theory for a lifeguard.\"", steps: [ME("\"Bit much deck theory for a lifeguard.\""),
      N("The grin stays, but goes thinner."),
      SU("\"Yeah. People say that.\" She hands the deck back. \"Mostly the ones I've just beaten.\""),
      LEARN("sunny_dislike_1"), AFF("sunny", -1, "Called me just the lifeguard")] }
  ] },
  { time: 6 }
] });

const BROCHURE = "\"Why did the Academy want you? The scholarship, I mean.\"";
const BROCHURE_OK = (s) => s.day >= 12 && !!s.flags.met_sunny && BONDV("sunny", 2)(s) && !DONE("talk_sunny_brochure")(s);
scene("talk_sunny_brochure", { steps: [
  N("Sunny laughs before you have finished the question, which is how you know it has been asked before."),
  SU("\"Official answer: sports scholarship, lifeguard, great attitude. I'm in the brochure. Page four, in the pool, laughing at nothing.\""),
  SU("\"Real answer: they wanted a lifeguard and a face for the brochure. The man with the camera said 'sunnier' to me twice. My name is Sunny.\""),
  LEARN("sunny_x_brochure"),
  { choice: [
    { text: "\"And what did you want?\"", steps: [ME("\"And what did you want?\""),
      N("That one, she has not been asked. The grin holds, just."),
      SU("\"Me? A pool that wasn't home.\" A beat. \"Long story. Not a brochure one.\""),
      SU("\"You asked the second question, though. Nobody asks the second question.\""),
      { flag: "sunny_asked_want" },
      NOTE("sunny", "Says the Academy wanted 'a lifeguard and a face for the brochure'. When Rowan asked what she had wanted, she said: a pool that wasn't home. Long story."),
      AFF("sunny", 2, "Asked what I wanted")] },
    { text: "\"Well, it's a good face for a brochure.\"", steps: [ME("\"Well, it's a good face for a brochure.\""),
      SU("\"Ha. Thanks.\" The grin, thinner. \"That's what the man with the camera said.\""),
      AFF("sunny", -1, "Talked about the face")] },
    { text: "Say nothing. Let her go on.", steps: [
      SU("\"No dramas. Free pool, free sea, free breakfast. I've had worse deals.\""),
      N("She slings the towel back round her neck, and that is the end of that.")] }
  ] },
  { time: 6 }
] });

STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => id !== "sunny" ? null : [
  { text: ADVICE, when: ADVICE_OK, steps: [ME(ADVICE), { scene: "talk_sunny_advice" }] },
  { text: BROCHURE, when: BROCHURE_OK, steps: [ME(BROCHURE), { scene: "talk_sunny_brochure" }] }
]);

// ───────── Entscheidung: „Where do I stand“ (Bibel sunny_e3) ─────────
const STAND_DUE = (s) => !!s.flags.met_sunny && !s.flags.sunny_stand_asked && BOND(s, "sunny") >= 2;
const SWIM_DUE = (s) => R.route(s) === "sunny" && !s.flags.sunny_swim_done && s.day >= ((s.vars || {}).sunny_swim_day || 99) && s.day <= 25;
W.events.push(
  { id: "pp_sunny_stand", scene: "sunny_stand", day: 20, from: "17:45", to: "22:00", when: STAND_DUE },
  { id: "pp_sunny_stand21", scene: "sunny_stand", day: 21, from: "07:30", to: "20:30", when: STAND_DUE },
  { id: "pp_sunny_swim", scene: "sunny_swim", at: "beach_cove", from: "20:45", to: "22:30", when: SWIM_DUE }
);

const SINCE = (s) => { const n = Math.max(1, Math.min(9, s.day - 17)), w = WORDS(n); return n === 1 ? "A whole day" : w.charAt(0).toUpperCase() + w.slice(1) + " days"; };
// ehrliche Antwort, wenn Rowan schon mit jemandem geht
const TAKEN = (id, say, react) => ({ text: say, when: ROUTE(id), steps: [ME(say), SU(react),
  SU("\"Good answer. Real one. That's all I wanted. I just hate not knowing where the edge is.\""),
  NOTE("sunny", "Asked Rowan straight out where she stood. He told her he was already seeing somebody; she called it a good answer, a real one."),
  AFF("sunny", 1, "Told me straight")] });
scene("sunny_stand", { steps: [
  { show: "sunny" },
  { flag: "sunny_stand_asked" },
  N((s) => (s.day === 20 ? "The Cup is over, and the whole island is talking about it at once. " : "Sunday, and the island is still talking about the Cup. ")
    + "Sunny finds you at a jog, hair wet, and stops exactly where she means to, which is close."),
  SU((s) => "\"Right. I've been holding this since the swim meet, which for me is a world record. " + SINCE(s) + ". I nearly told Noor, just to put it down somewhere.\""),
  SU("\"Rowan. Where do I stand with you?\" No grin at all, for once. \"Any answer's fine. Except a mumble. Mumbles I can't use.\""),
  SU("\"Mine first, so it's fair. I said I liked you, on the ferry. That was the ferry kind. This is the other kind.\"", F("sunny_said_likes")),
  SU("\"Mine first, so it's fair. I like you. Not the everybody kind; I like everybody. The other kind.\"", NF("sunny_said_likes")),
  LEARN("sunny_x_likes_rowan"),
  SU("\"Because you get in. The sea, the squad, a race you're going to lose. You get in badly and you finish, and you don't make a face about it.\"", WET),
  SU("\"Because you turn up. Six o'clock, the chair, wherever I said. You turn up, and you don't make a face about it.\"", (s) => !WET(s)),
  SU("\"And you asked what I thought about a game, and then you went and played it my way. People want me in the photo. You put me in the plan.\"", F("sunny_advice_taken")),
  SU("\"And you asked what I wanted. Not how I'd look doing it.\"", F("sunny_asked_want")),
  SU("\"So. Your turn.\" A breath. \"Or we can race for it.\""),
  { choice: [
    { text: "\"The same kind. I like you too.\"", when: OPENR, steps: [ME("\"The same kind. I like you too.\""),
      SU("\"Yeah?\" The grin arrives all at once, the whole face, and she has to look away for a second to get it under control."),
      SU("\"Good. Great. Then that's us. Said, done, no waiting.\" She sticks out a hand to shake on it, hears how that sounds, and takes yours instead."),
      { run: (s) => { R.commitLate(s, "sunny"); s.vars.sunny_swim_day = s.minutes < 1200 ? s.day : s.day + 1; } },
      SU((s) => "\"Night swim. Driftwood Cove, " + (s.vars.sunny_swim_day === s.day ? "tonight" : "tomorrow night") + ", nine o'clock. Inside the rocks, flat water, and I'll count us both.\""),
      SU("\"It's a date, in case that wasn't clear. I'm not subtle. Ask anyone.\""),
      NOTE("sunny", "Asked Rowan straight out where she stood, and told him first: she likes him, 'the other kind'. He said the same kind. She asked him on a night swim at Driftwood Cove, inside the rocks."),
      AFF("sunny", 2, "Said it straight back"),
      N("Then she is off at a jog, and turns round twice on the way to make sure you are still standing there."),
      { exit: "sunny" },
      { think: "Nine o'clock. Driftwood Cove. Inside the rocks." }] },
    TAKEN("inya", "\"I'm with Inya. I should have said.\"", "\"Inya!\" A laugh, mid-word, only a little bit rueful. \"Course. She'll keep you honest. She'll keep score, too.\""),
    TAKEN("pippa", "\"I'm with Pippa. I should have said.\"", "\"Pippa!\" A laugh, mid-word, only a little bit rueful. \"Course. Tell her I'm still getting her in front of that camera.\""),
    TAKEN("marit", "\"I'm with Marit. I should have said.\"", "\"Marit!\" A laugh, mid-word, only a little bit rueful. \"Course. Bet she's already written the scene.\""),
    TAKEN("fiona", "\"I'm with Fiona. I should have said.\"", "\"Fiona!\" A laugh, mid-word, only a little bit rueful. \"Course. Can't race a girl with a parasol. Wouldn't be fair on the parasol.\""),
    { text: "\"There's Freya. It's not a love story, but it's not nothing.\"", when: (s) => !R.route(s) && R.freyaNow(s), steps: [
      ME("\"There's Freya. It's not a love story, but it's not nothing.\""),
      SU("\"Yeah. The whole row knows. I was hoping you'd say it anyway, and you did.\"", F("freya_open_secret")),
      SU("\"Freya.\" She takes exactly one second over it, which for her is a long time. \"Okay. Didn't know. Glad I asked.\"", NF("freya_open_secret")),
      TELL("sunny", "rowan_x_slept_with_freya"),
      SU("\"That's honest. Honest I can use.\" The grin comes back, slower than usual, but all of it. \"If it ever changes, tell me straight. Six a.m., the pool. I'm not hard to find.\""),
      NOTE("sunny", "Asked Rowan straight out where she stood. He told her about Freya; she said honest was something she could use, and that he should tell her straight if it ever changed."),
      AFF("sunny", 1, "Told me straight")] },
    { text: "\"Friend. A real one.\"", steps: [ME("\"Friend. A real one.\""),
      SU("\"Good. Great. That's a real answer.\" A breath, and the grin comes back at its own speed. \"You're still my favorite person to beat at swimming. That doesn't change.\""),
      SU("\"And if the other thing ever does, you know where the pool is. Six a.m. I'm not hard to find.\"", OPENR),
      NOTE("sunny", "Asked Rowan straight out where she stood. He said friend, a real one; she called it a real answer."),
      AFF("sunny", 2, "Gave me a straight answer")] },
    { text: "\"I don't know. Maybe? I haven't really thought about it.\"", steps: [ME("\"I don't know. Maybe? I haven't really thought about it.\""),
      SU("\"Mate.\" Not angry. Patient, very, for her. \"That's the one answer I can't use.\""),
      SU("\"Think about it, then. Properly. And when you know, tell me straight away. Not later. Straight away.\""),
      LEARN("sunny_dislike_2"), AFF("sunny", -1, "Mumbled")] }
  ] },
  { time: 8 }
] });

// ───────── Das Date: Nachtschwimmen an der Driftwood Cove ─────────
scene("sunny_swim", {
  background: "beach_cove",
  steps: [
    { show: "sunny" },
    { flag: "sunny_swim_done" },
    N((s) => (s.minutes < 1275 ? "Nine o'clock" : "Late") + " at Driftwood Cove. Inside the rocks the sea is flat and black and very quiet, and there is one towel folded on the driftwood. It is for you."),
    SU("\"One!\" She is already in to the knees, counting. \"That's the count. Easiest count I've ever done.\"", (s) => s.day <= s.vars.sunny_swim_day),
    SU((s) => "\"There you are! " + (s.day - s.vars.sunny_swim_day === 1 ? "A day late" : "Late") + ". I counted anyway, every night. One.\" She is already in to the knees. \"Easiest count I've ever done.\"", (s) => s.day > s.vars.sunny_swim_day),
    SU("\"Rules: inside the rocks. I'll know where you are the whole time; can't help it. Then we race to the little buoy, and you lose, and it's great.\""),
    { choice: [
      { text: "Race her to the buoy.", steps: [
        N("You race. She beats you by four lengths, swims back, and loses the last two meters so badly that it is obviously on purpose."),
        SU("\"Oh no. Beaten. Disgraceful.\" She is laughing too hard to stay up, and has to hold on to you to manage it.")] },
      { text: "\"Or we could just float.\"", steps: [ME("\"Or we could just float.\""),
        SU("\"Float.\" As if you had suggested a new sport. \"Go on, then. Teach me. I've never once done it on purpose.\""),
        N("You lie back side by side in the black water. After a while her hand finds yours, so that neither of you drifts off without the other.")] }
    ] },
    N("Her wet hair drips on your shoulder. She doesn't move it, and neither do you."),
    SU("\"You right?\" Close, and quiet, and she means it. She waits for the real answer."),
    { choice: [
      { text: "\"Yeah. I'm right.\"", steps: [ME("\"Yeah. I'm right.\""),
        N("She kisses you the way she does everything: at once, laughing halfway through it, salt on both of you."),
        N("Afterwards she goes quiet, which you would never have bet on, and holds on, and doesn't say anything for nearly a whole minute."),
        NOTE("sunny", "Kissed Rowan on their night swim at Driftwood Cove, laughing halfway through it, and then went quiet and held on."),
        AFF("sunny", 1, "Kissed me back")] },
      { text: "\"Can we just swim tonight?\"", steps: [ME("\"Can we just swim tonight?\""),
        SU("\"Course.\" No hesitation, not even half a second of it. \"Swimming's my favorite thing anyway. Second favorite. Shut up.\""),
        N("So you swim, slowly, the length of the cove and back, and she stays exactly as close as you let her."),
        NOTE("sunny", "On their night swim Rowan asked to just swim; she said 'course' and meant it."),
        AFF("sunny", 1, "Said what he wanted")] }
    ] },
    N("Later she walks you out of the water and counts you onto the sand. One."),
    SU("\"All in. Night, Rowan.\" She jogs off up the beach toward Rare Hall, towel flying, and turns round once to wave."),
    { time: 50 }
  ]
});

})(defineWorld, defineScene);
</script>
