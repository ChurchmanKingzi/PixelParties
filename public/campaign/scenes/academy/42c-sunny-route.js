// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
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
//       „aktuell“. Rowan kann es in freya_again ausdrücklich beenden (Szene freya_end, 41-freya-evenings.js: Flag freya_ended,
//       vars.freya_ended_day); dann ist freyaNow sofort falsch, solange danach keine neue Nacht kam. Freyas eigener Rückzug
//       (freya_stepped_back) folgt erst auf eine Route. Hat Rowan es beendet, sagt Sunny es in sunny_stand mit einem Satz (F("freya_ended")).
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
// NACH DEM DATE (O-066, Spielgestalter 9.12.2026: „sehr aktiv, viel Sport, sie bringt ihm tauchen bei; als Partnerin clingy“), nur mit
//   Route sunny und sunny_swim_done, je ein Schritt pro Tag (vars.sunny_step, vars.sunny_r_day), alles bis Tag 25:
//   · sunny_dawn (Morgen nach dem Date; sie klopft um 05:45, Wecken über STORY.earlyWake in 45-days.js): Becken um sechs, Tauchstunde 1
//     (Atem anhalten am Beckenrand, 34 → 58 Sekunden; „never alone“).
//   · sunny_notes (ab demselben Nachmittag, Commons): vier Zettel an der Tür von Bungalow 7, Nathan liest sie.
//   · sunny_cove (nächster Tag, 16:45–18:15, nicht Tag 23): Baylee schwimmt allein (Bibel sunny_e2), Tauchstunde 2 (Druckausgleich,
//     Flossen, fünf Meter), Sonnenbrand. „Not today“ verschiebt auf morgen.
//   · sunny_hold (nächster Tag, Commons, mit Nathan): es wird zu viel; warum sie festhält („I don't do 'later'“, Geheimnis nur
//     angedeutet, neuer Fakt sunny_x_no_later); neue Regeln: morgens und abends zählen, dazwischen „allowed out of my sight“.
//   · sunny_reef (nächster Morgen, 07:00–09:30): Tauchstunde 3 an der Riffkante (sieben Meter; Regeln „daylight, flat sea, the float,
//     and me“), sie lässt ihm die Kante; Wadenkrampf. „Not today“ verschiebt auf morgen.
//   · sunny_springs (am selben oder einem späteren Nachmittag, 16:00–17:15, nicht Tag 23): Lauf auf dem Cliff Path (aufgeschürftes Knie),
//     Hot Springs, Beine auf seinem Schoß, höchstens ein Kuss; er zählt sie („Two. You forgot yourself.“).
//   vars.sunny_cling zählt Rowans Antworten auf ihr Festhalten (+1 genießen, −1 sanfte Grenze); gelesen in sunny_hold und sunny_springs.
//   Dritte und Vorrat: POOL.sunny, POOL.noor (93-talk-g3.js), SMALL5.priya (93-talk-g5.js), SMALL.ashton (93-talk-g4.js).
//   FREDDIE (Spielgestalter 9.12.2026, Bibel plot.HOSTS.sunny.victims; k68): Sunny zählt Freddies Tauchgänge seit der Fähre. Auf der
//   Route ist Freddie die Dritte im Wasser: sunny_dawn (ein Satz), sunny_cove (taucht als Buddy mit, Sunny zählt sie mit), sunny_reef
//   (schon in der Bucht, „Four things and a Freddie“, zeichnet die Fächerkoralle). Ohne Route: sunfred_count/sunfred_gull
//   (43c-freetime-duos.js), Vorrat POOL.sunny und P_FREDDIE (93-talk-g2.js). REL sunny–freddie.
// Flags: sunny_stand_asked · sunny_advice_taken · sunny_asked_want · sunny_swim_done · romance_committed, romance_sunny.
// Variablen: sunny_swim_day · sunny_step · sunny_r_day · sunny_cling. Wissen: data/knowledge/k65-sunny-route.json (sunny_x_brochure,
//   sunny_x_likes_rowan, sunny_x_no_later).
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
const DONE = (id) => (s) => !!(s.scenesDone || {})[id], NDONE = (id) => (s) => !(s.scenesDone || {})[id];
// Freddie (k68): taucht in sunny_cove und sunny_reef mit; vor met_freddie mit Beschreibung
const FD = (t, w) => Object.assign({ say: "freddie", alias: "Girl with goggles on her head", text: t }, w ? { when: w } : {});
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
  SU("\"And I heard you told Freya it was done. The row hears everything. I waited, so it wouldn't look like pouncing. It's still a bit pouncing.\"", (s) => !!(s.flags || {}).freya_ended && OPENR(s)),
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
    { run: (s) => { s.vars.sunny_r_day = s.day; } },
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

// ═══════════ Nach dem Date: die Sunny-Route bis zum Ende von Akt 1 (O-066) ═══════════
// Fortschritt in vars.sunny_step (0 → 5), vars.sunny_r_day = Tag des letzten Schritts (auch eines „Not today“), vars.sunny_cling
// zählt, wie Rowan auf ihr Festhalten antwortet (+1 genießen, −1 sanfte Grenze, 0 necken). Alles nur mit Route und nach sunny_swim,
// höchstens bis Tag 25 (Tag 26 ist Planung, ab Tag 27 Akt 2).
const RS = (s) => R.route(s) === "sunny" && !!(s.flags || {}).sunny_swim_done;
const RD = (s) => (s.vars || {}).sunny_r_day || 0;
const STEP = (s) => (s.vars || {}).sunny_step || 0;
const CL = (s) => (s.vars || {}).sunny_cling || 0;
const DUE = (n) => (s) => RS(s) && STEP(s) === n && s.day > RD(s) && s.day <= 25;
const MARK = { run: (s) => { s.vars.sunny_r_day = s.day; } };
const CLING = (n) => ({ add: { sunny_cling: n } });
const EARLY = (s) => s.minutes < 390, LATE = (s) => s.minutes >= 390;
const WEEKDAY = (s) => (s.day - 1) % 7 < 5;
const KNOCKED = (s) => s.location === "commons_room";
const IN_COMMONS = (s) => ((STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"]).indexOf(s.location) >= 0;
// Rowan auf dem Campus (wie 42c-marit-play.js): nur dort holt Sunny ihn ab
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const NA = (t, w) => Object.assign({ say: "nathan", text: t }, w ? { when: w } : {});
const BA = (t, w) => Object.assign({ say: "baylee", text: t }, w ? { when: w } : {});

// ── 1 · Sechs Uhr: das Becken und die erste Tauchstunde (Atem anhalten) ── (Morgen nach dem Date; Wecken 05:45 über STORY.earlyWake)
scene("sunny_dawn", { steps: [
  { show: "sunny" },
  MARK,
  N("A quarter to six, and the row is still gray. Somebody is knocking on the door of bungalow 7: three knocks, a pause, and three more, very cheerfully.", EARLY),
  N("Nathan snores straight through it. Baylee is already up, lacing his boots. He opens the door, looks at who is there, looks at you, and goes back to his boots.", EARLY),
  SU("\"Morning! Pool. Six. I said I'd count us both, and now I get the mornings. That's how it works. I've checked.\"", EARLY),
  N("Sunny is sitting on the top step of bungalow 7 in her red jacket, with her chin on her knees. Her hair has had time to dry at the ends.", LATE),
  SU("\"I came at six. Baylee said you sleep till seven, and he said it very firmly, so I waited. I counted the boats. Eleven.\"", LATE),
  SU("\"Pool! Now. Tomorrow I'm knocking.\"", LATE),
  { choice: [
    { text: "\"Give me two minutes.\"", steps: [ME("\"Give me two minutes.\""),
      SU("\"Two minutes. I'm counting.\" She counts out loud through the door, and you are out at ninety-one."),
      CLING(1), AFF("sunny", 1, "Came straight out")] },
    { text: "\"Not every morning, Sunny. Some mornings I sleep.\"", steps: [ME("\"Not every morning, Sunny. Some mornings I sleep.\""),
      SU("\"Some mornings.\" She weighs it like a split time. \"Fine. Not every morning. Most mornings. Today's a most.\""),
      CLING(-1), AFF("sunny", 1, "Told me straight")] },
    { text: "\"Is this what dating a lifeguard is like?\"", steps: [ME("\"Is this what dating a lifeguard is like?\""),
      SU("\"Dating a lifeguard is mostly being counted.\" The grin. \"You'll get used to it. Nobody has yet. You might.\""),
      AFF("sunny", 1, "Played along")] }
  ] },
  { goto: "pool", travel: 12 },
  N((s) => (s.minutes < 400 ? "Six o'clock at the pool." : "The pool, before the day has properly begun.") + " The water is flat and blue, and nobody has touched it yet. The line on the bottom runs away from you in one long piece."),
  N("Sunny lets you both in with the lifeguard's key and is in the water before the gate has finished swinging. She does her two kilometers. You do what you can in the next lane."),
  LEARN("sunny_2"),
  SU("\"Right. Lesson one. I'm teaching you to dive, properly. Today's the bit nobody likes: you, the wall, and holding your breath.\""),
  SU("\"Rule one, forever: never alone. Not in the sea, not in the bath. Somebody counts you. Today that's me.\""),
  N("She has you hang on the wall at the deep end with your face in the water. Her hand lies flat between your shoulder blades, and her count reaches you through the water as a hum."),
  N("At thirty seconds your chest starts to argue. At thirty-four you come up all at once, gasping, as if somebody had pulled a plug."),
  SU("\"Thirty-four! Good. Now the trick: you're fighting it. Don't. Breathe out slow, twice as long as in. Go floppy. Think about something boring.\""),
  { choice: [
    { text: "Think about the ladder sheet.", steps: [
      N("You think about the ladder sheet, line by line, from the top. Somewhere in the forties your shoulders come down from round your ears.")] },
    { text: "Listen to her count.", steps: [
      N("You listen to her count instead. It is a very steady count, and it does not hurry for anybody. Somewhere in the forties your shoulders come down from round your ears.")] }
  ] },
  N("When you come up, the count is at fifty-eight. You did not notice it go past fifty."),
  SU("\"Fifty-eight! From thirty-four, in one morning! That's not luck. That's you going floppy. Best thing you've ever done in water.\""),
  SU("\"Freddie does five minutes and change, before you ask. Don't make that face. Freddie's a fish. Fifty-eight's a person's number, and it's a good one.\"", F("met_freddie")),
  { think: "Fifty-eight. I didn't even want to come up." },
  SU("\"Next time, the sea. Ears and fins. Your ears are going to hate me.\""),
  N("She climbs out, sits on the edge with her feet in the water, and gives you a hand up. Then she keeps it, all the way to the gate."),
  SU("\"One.\" She means you. \"Same time tomorrow?\""),
  { choice: [
    { text: "\"Same time tomorrow.\"", steps: [ME("\"Same time tomorrow.\""),
      SU("\"Yes!\" Both fists. \"I'll knock. Nicely. Three and three.\""),
      CLING(1), AFF("sunny", 1, "Said yes to the mornings")] },
    { text: "\"Every other day. I need the sleep.\"", steps: [ME("\"Every other day. I need the sleep.\""),
      SU("\"Every other day.\" For one second she hates it, visibly. \"That's a real answer. Fine. Every other.\" She is already doing sums on her fingers."),
      CLING(-1), AFF("sunny", 1, "Gave me a real answer")] },
    { text: "\"Only if you bring breakfast.\"", steps: [ME("\"Only if you bring breakfast.\""),
      SU("\"Deal! Mangoes. I know a stall at the fish market. I'll buy the good ones and eat one on the way.\""),
      AFF("sunny", 1, "Drove a bargain")] }
  ] },
  { set: { sunny_step: 1 } },
  NOTE("sunny", "Fetched Rowan for a dawn swim the morning after their night swim, and taught him to hold his breath on the wall at the deep end: thirty-four seconds, then fifty-eight. Rule one: never alone."),
  { time: 70 }
] });

// ── 2 · Zettel an der Tür (Clingy, mit Nathan) ── (am Tag der ersten Stunde oder später, nachmittags in den Commons)
scene("sunny_notes", { steps: [
  { show: "nathan" },
  N("There are four notes pinned to the door of bungalow 7, one under the other, in blue ballpoint that has run a little. Nathan stands in front of them with his EVIDENCE notebook."),
  NA("\"ROWAN. You've got MAIL. Door mail! I didn't read it.\" A beat. \"I read all of it. It was on a DOOR.\""),
  N("The first says: Breakfast? I'm at Mama's. S. The second says: Not at Mama's. Checked the Quad. Not worried. Counting."),
  N("The third says: Saw you. Didn't stop you. Growth. The fourth is only a large number one, drawn with great care and underlined twice."),
  NA("\"What's the ONE? Is it a code? Is it a score?\" He lowers his voice to merely loud. \"Rowan. Is it YOU?\""),
  { choice: [
    { text: "\"It's a lifeguard thing. She counts people.\"", steps: [ME("\"It's a lifeguard thing. She counts people.\""),
      NA("\"She COUNTS you?\" He writes it down. \"That's either the most romantic thing I've ever heard or a census. I'm putting it under both.\"")] },
    { text: "Say nothing. Go slightly red.", steps: [
      N("You say nothing, which Nathan takes as a full confession. He writes for some time.")] }
  ] },
  { show: "sunny" },
  N("Then Sunny comes down the boardwalk at a jog, sees the notes, sees Nathan reading them, and does not slow down in the least."),
  SU("\"You found them! Good. I was going to do a fifth, but I ran out of door.\""),
  SU("\"I'm not checking up on you. I'm checking *in*. Different thing. Ask Noor.\""),
  { choice: [
    { text: "Take the notes down and keep them.", steps: [
      N("You unpin all four and put them in your pocket, in order. Sunny watches you do it and goes slowly red under the tan."),
      SU("\"Don't keep them. They're terrible.\" A beat. \"Keep them.\""),
      CLING(1), AFF("sunny", 1, "Kept my notes")] },
    { text: "\"One note's plenty. I'll find you; I know where the pool is.\"", steps: [ME("\"One note's plenty. I'll find you; I know where the pool is.\""),
      SU("\"One note.\" She looks at the four on the door and winces. \"Yeah. Fair. I'll do one. It'll be a long one.\""),
      CLING(-1), AFF("sunny", 1, "Said it kindly")] },
    { text: "\"Four by lunchtime. What happens by supper?\"", hint: "Tease", steps: [ME("\"Four by lunchtime. What happens by supper?\""),
      SU("\"By supper I'm doing posters.\" She bumps you with her shoulder. \"Missing: one Wildcard. Swims like a deckchair. Answers to 'Rowan'.\""),
      AFF("sunny", 1, "Teased me back")] },
    { text: "\"Do you ever give anybody a minute off?\"", steps: [ME("\"Do you ever give anybody a minute off?\""),
      N("The grin goes thinner."),
      SU("\"Not the ones I like.\" She pulls the top note off the door herself. \"Noted, though.\""),
      CLING(-1), AFF("sunny", -1, "Snapped at me")] }
  ] },
  NA("\"I'm putting this under ROMANCE.\" He turns a page. \"I didn't have a romance page. I've made one.\""),
  N("Sunny sets off up the row toward her shift. At the end of the boardwalk she turns round, points at you, and holds up one finger."),
  { exit: "sunny" },
  NOTE("sunny", "Left four notes on the door of bungalow 7 in a single morning ('Not worried. Counting.'), the last one only a large number one."),
  { time: 8 }
] });

// ── 3 · Die Bucht: Baylee schwimmt, zweite Tauchstunde (Druckausgleich, Flossen) ── (nachmittags, Driftwood Cove)
scene("sunny_cove", { steps: [
  { show: "sunny" },
  MARK,
  N("Sunny finds you at a run, with two pairs of fins over one shoulder and a mask round her neck."),
  SU("\"Lesson two! The sea! Baraka's got the chair; I swapped him my Sunday for it. Baylee first, though. He's having a lesson, and you're helping.\""),
  { choice: [
    { text: "\"Lead the way.\"", steps: [ME("\"Lead the way.\"")] },
    { text: "\"Not today, Sunny.\"", steps: [ME("\"Not today, Sunny.\""),
      SU("\"Course.\" Not even half a second. \"Baylee and I'll manage. Lesson two keeps. The sea's not going anywhere.\""),
      N("She is off at a run, the fins flapping on her shoulder."),
      { exit: "sunny" },
      { time: 4 }, { end: true }] }
  ] },
  { goto: "beach_cove", travel: 15 },
  { show: "baylee" },
  N("Driftwood Cove in the late afternoon. Inside the rocks the water is green and clear down to the sand. Baylee stands in it up to his waist, very still, holding his elbows."),
  SU("\"Baylee! Floating today. On your back. Rowan's got your shoulders, I've got your feet, and nobody lets go till I say.\""),
  BA("\"…Yup.\""),
  { choice: [
    { text: "Hold his shoulders, and talk to him about nothing.", steps: [
      N("You hold him under the shoulders and talk about nothing: Mama's stew, the fan in bungalow 7, the gull that steals Nathan's toast. Baylee lies back on the water and listens with his eyes shut.")] },
    { text: "Lie back on the water beside him, so he can see how.", steps: [
      N("You lie back on the water beside him. Baylee watches you out of the corner of his eye, then copies you exactly, with the face of a man reading furniture instructions.")] }
  ] },
  N("Sunny takes her hands away from his feet. After a long look at you, you take yours away from his shoulders. Baylee floats. Five seconds. Eight. Twelve."),
  SU("\"TWELVE! On his own! Baylee, you're *floating!*\" Her eyes are wet, and she does nothing about it. \"Nobody tell him I cried.\""),
  BA("\"Floating.\" He says it to the sky, very quietly, as if it might hear him and stop."),
  LEARN("sunny_like_7"),
  FEEL("baylee", "rowan", 1, "Held him up in the water"),
  AFF("sunny", 2, "Helped with Baylee"),
  N("Baylee wades out, picks up his towel, and walks off up the beach toward the row, dripping, with great dignity."),
  { exit: "baylee" },
  // Freddie taucht mit (Bibel HOSTS.sunny.victims: Sunny zählt ihre Tauchgänge seit der Fähre; Spielgestalter 9.12.2026; k68)
  N("Out by the little buoy something red-haired surfaces, blows like a seal, and waves with both arms.", NF("met_freddie")),
  N("Out by the little buoy Freddie surfaces, blows like a seal, and waves with both arms.", F("met_freddie")),
  { show: "freddie" },
  FD("\"Did Baylee FLOAT? I saw from the rocks! Twelve! I counted with my whole body!\""),
  SU("\"That's Freddie. Tower. Basically a seal.\"", NF("met_freddie")),
  MET("freddie", "Freddie Camara"),
  SU("\"Freddie! Aren't you on the till at five?\""),
  FD("\"Tills wait. That's what they're FOR. Is it a lesson? Can I be in the lesson?\""),
  SU("\"You can be his buddy. Nobody dives alone. Not even you.\""),
  SU("\"Your turn. Ears first.\" She taps her nose. \"Down there the water squeezes your ears. Pinch your nose and blow, gently, into your own head. Early and often.\""),
  SU("\"Before it hurts, not after. After's no good. Then you're up, and the dive's gone.\""),
  SU("\"Then fins. Long kicks, from the hip, nice and slow. That lazy kick of yours? Fins love a lazy kick. First time in your life it's an advantage.\""),
  N("You go down the anchor line of the little buoy, a hand at a time. At two meters your ears ache. You pinch and blow, something clicks, and the ache is gone."),
  N("At four meters the light goes green and quiet. At five there is sand under your hand, ribbed like a roof, and a small flat fish that disapproves of you."),
  N("Freddie is already down there, flat on the sand beside you, pointing at the fish as if she had arranged it."),
  N("Above you Sunny hangs on the surface with her face in the water. One up, one down. She does not take her eyes off you once."),
  { think: "Thirty-four seconds on a wall. Now there's sand in my hand." },
  N("When you come up, Freddie is still on the bottom. Sunny is counting her under her breath, and still watching you."),
  SU("\"She does this. Every time I count her, she stays down a bit longer. I think it's to keep me interested.\"", NDONE("sunfred_count")),
  Object.assign(LEARN("sunny_x_counts_freddie"), { when: NDONE("sunfred_count") }),
  SU("\"She's on a streak. Don't tell her I said so, or she'll stay down till Thursday.\"", DONE("sunfred_count")),
  FD("\"How long? No. Don't tell me. I've got a till.\""),
  N("Freddie swims off round the point toward the store, flat out, without once lifting her head."),
  { exit: "freddie" },
  REL("sunny", "freddie"),
  N("On the second dive she comes down with you. Her hand closes round the heel of your fin, and stays there."),
  { choice: [
    { text: "Let her keep hold.", steps: [
      N("You let her. You go down together on one line, slowly, and when you touch the sand she laughs and loses half her air in a rush of silver."),
      CLING(1), AFF("sunny", 1, "Let me hold on")] },
    { text: "Tap her hand, gently, and go down on your own.", steps: [
      N("You tap her fingers and point down. She lets go. You go down alone, the way she showed you, and when you look up she is exactly where she said she would be."),
      SU("\"You went on your own.\" She is very pleased and a little cross about it. \"Good. That's the point. I hate it. Good.\""),
      CLING(-1), AFF("sunny", 1, "Did it on his own")] },
    { text: "Grab her ankle back.", steps: [
      N("You grab her ankle. She shrieks underwater, which makes a great many bubbles and no sound at all, and you both come up laughing too hard to dive."),
      AFF("sunny", 1, "Played back")] }
  ] },
  N("Afterwards you lie on the warm sand to dry. Sunny sits up, looks at your back, and makes a short, professional noise."),
  SU("\"You're burning. I forgot you're from somewhere with weather.\""),
  N("She rubs sunscreen into your shoulders with great energy and no tenderness at all, and then, right at the end, with some."),
  SU("\"Lesson three's the reef edge. You'll know you're ready when you stop asking me if you're ready.\""),
  { set: { sunny_step: 2 } },
  NOTE("sunny", "Taught Rowan to equalize and dive with fins at Driftwood Cove, after Baylee floated on his own for the first time with both of them helping. Next: the reef edge."),
  { time: 95 }
] });

// ── 4 · Zu viel: warum sie so festhält ── (Commons, auf den Stufen von Bungalow 7, mit Nathan)
scene("sunny_hold", { steps: [
  { show: "nathan" },
  MARK,
  N((s) => "It is the third time Sunny has turned up today. At breakfast she sat on the end of your bench. " + (WEEKDAY(s) ? "Before class she jogged past the Lecture Hall windows, twice." : "Before lunch she jogged past you on the Quad, twice.")),
  N("Now you are on the steps of bungalow 7 with Nathan and a game between you, and he is winning, loudly. Sunny comes along the boardwalk at a jog."),
  { show: "sunny" },
  SU("\"Hi! Just checking. One.\" She sits down on the step below you and leans back against your knees. \"Carry on. I'm not here.\""),
  NA("\"Sunny! You're ALWAYS here!\" Delighted, and very loud. \"Rowan, is she part of the bungalow now? Does she get a bed? Do we get a FOURTH?\""),
  N("Sunny laughs with him. Then she stops, a beat early, and looks at the game, and then up at you."),
  SU("\"You've said yes to every knock. Every note. Every count.\" She says it the way she reads out a time.", (s) => CL(s) >= 2),
  SU("\"You've told me, nicely. More than once. I heard you every time, and I've still been doing it.\"", (s) => CL(s) <= -2),
  { choice: [
    { text: "\"It's a lot, Sunny. I'd like a bit of the day to myself.\"", hint: "Honest", steps: [ME("\"It's a lot, Sunny. I'd like a bit of the day to myself.\""),
      SU("\"Yeah.\" No grin at all, for once. \"Yeah. It is. Thanks for saying it straight. I'd rather that than find you hiding in the library.\""),
      AFF("sunny", 1, "Said it straight")] },
    { text: "Say nothing. Wait and see whether she says it first.", steps: [
      N("You say nothing. Sunny looks at your face, which she reads the way other people read a scoreboard."),
      SU("\"It's a lot.\" She says it for you. \"I'm a lot. Somebody had to say it, and it wasn't going to be you, was it.\"")] },
    { text: "\"I like it when you turn up.\"", steps: [ME("\"I like it when you turn up.\""),
      SU("\"I know. You never once said stop.\" She twists the end of her towel. \"That's lovely. It's also how I end up somewhere I shouldn't be. So I'll say it: it's a lot.\""),
      CLING(1)] },
    { text: "\"Nathan's right. Haven't you got a pool to sit on?\"", steps: [ME("\"Nathan's right. Haven't you got a pool to sit on?\""),
      N("Nathan stops being loud at once, which is how you know it landed."),
      SU("\"Yeah. I have.\" The grin goes thin, and then goes altogether. \"Fair. I'll take that one. I earned it.\""),
      AFF("sunny", -1, "Shoved me off")] }
  ] },
  N("Nathan looks from one of you to the other, gathers up the cards with enormous dignity, and goes inside."),
  { exit: "nathan" },
  SU("\"I count people. You know that. I've always done it. You, I count more.\""),
  SU("\"It's not that I think you'll go off with somebody. I'm not jealous. I just… I don't do 'later'. If I've got something good, I hold on to it now.\""),
  SU("\"You know about the shoulder. That's one thing that was there one day and gone the next. There's another one. It's not today's.\"", (s) => KNOWS(s, "sunny_x_shoulder")),
  SU("\"Things go, sometimes. Not people walking off. Just there one day and gone the next. Long story. Not today's.\"", (s) => !KNOWS(s, "sunny_x_shoulder")),
  LEARN("sunny_x_no_later"),
  { choice: [
    { text: "Stay with her, and don't try to fix it.", steps: [
      N("You don't say anything clever. You move down a step, next to her, and wait, the way she waits by the water. After a while she leans on you, all of her weight."),
      SU("\"Thanks for not telling me it's fine.\""),
      AFF("sunny", 2, "Stayed and didn't fix it")] },
    { text: "\"Hold on, then. Just not so hard. I'm at the pool most mornings.\"", steps: [ME("\"Hold on, then. Just not so hard. I'm at the pool most mornings.\""),
      SU("\"Most mornings.\" A laugh with water in it. \"Fine. Most mornings, and one note a day. Not four.\""),
      AFF("sunny", 2, "Gave me a real deal")] },
    { text: "\"Tell me the long story whenever you want.\"", steps: [ME("\"Tell me the long story whenever you want.\""),
      SU("\"Whenever.\" She tries the word like water that might be cold. \"Not today. But you're on the list for it. It's a short list.\""),
      AFF("sunny", 1, "Didn't push")] }
  ] },
  SU("\"New rules, then. I count you in the morning and I count you at night, and in between you're allowed out of my sight.\" A beat. \"Allowed. Not encouraged.\""),
  N((s) => "She kisses you once on the way up, quick and salty, and jogs off up the row. " + (DONE("sunny_notes")(s) ? "At the end of the boardwalk she turns round, lifts one finger, and very visibly puts it away again." : "At the end of the boardwalk she turns round, and then, very visibly, does not count you.")),
  { exit: "sunny" },
  { set: { sunny_step: 3 } },
  NOTE("sunny", "Told Rowan why she holds on so tight: she doesn't do 'later'. Things have gone before, from one day to the next; the long story is 'not today's'. New rules: she counts him morning and night, and in between he's allowed out of her sight."),
  { time: 20 }
] });

// ── 5 · Die Riffkante: dritte Tauchstunde ── (morgens; sie klopft einmal, wie vereinbart)
scene("sunny_reef", { steps: [
  { show: "sunny" },
  MARK,
  N("One knock on the door of bungalow 7, at seven exactly. One. Then nothing at all, which for Sunny is a feat of engineering.", KNOCKED),
  N("Sunny finds you a little after seven, with the fins over one shoulder and an orange float under her arm.", (s) => !KNOCKED(s)),
  SU("\"One knock! Did you hear how much I didn't knock? Lesson three. The reef edge. Today's the day; the water says so.\"", KNOCKED),
  SU("\"Lesson three. The reef edge. Today's the day; the water says so.\"", (s) => !KNOCKED(s)),
  SU("\"The squall's blown itself out. Sea's flat and clean, best water of the month.\"", (s) => s.day === 24),
  SU("\"Squall tonight, they're saying. So we go now, and we're out of the water by ten.\"", (s) => s.day === 23),
  { choice: [
    { text: "\"Lead the way.\"", steps: [ME("\"Lead the way.\"")] },
    { text: "\"Am I ready?\"", steps: [ME("\"Am I ready?\""),
      SU("\"You just asked. So, no.\" The grin. \"Come anyway. I'll tell you at the edge.\"")] },
    { text: "\"Not today, Sunny.\"", steps: [ME("\"Not today, Sunny.\""),
      SU("\"Course.\" Straight away, and no face about it. \"The reef keeps. I'll ask again tomorrow. Once.\""),
      { time: 3 }, { end: true }] }
  ] },
  { goto: "beach_cove", travel: 15 },
  // Freddie ist die Dritte in der Bucht und taucht mit (Bibel HOSTS.sunny.victims; Spielgestalter 9.12.2026; k68)
  N("Freddie is already in the water inside the rocks, done with her morning lengths and in no hurry to be anywhere else.", F("met_freddie")),
  N("A red-haired girl in goggles is already in the water inside the rocks, in no hurry to be anywhere else.", NF("met_freddie")),
  { show: "freddie" },
  FD("\"The REEF? You're doing the reef? I'm coming. I'll be the float's float.\""),
  SU("\"That's Freddie. Basically a seal. She can be our third.\"", NF("met_freddie")),
  MET("freddie", "Freddie Camara"),
  N("Out past the inner rocks the sand runs on, pale and ribbed, and then, all at once, it stops. Beyond it the water goes from green to a blue so deep it looks solid."),
  SU("\"Rules. Daylight, flat sea, the float, and me. Four things. One's missing, we turn round.\" She clips the float to her belt. \"Not a joke. Say it back.\""),
  { choice: [
    { text: "\"Daylight, flat sea, the float, and you.\"", steps: [ME("\"Daylight, flat sea, the float, and you.\""),
      SU("\"Good.\" No grin at all. Then all of it. \"Now we go.\""),
      AFF("sunny", 1, "Said the rules back")] },
    { text: "\"I know, I know.\"", steps: [ME("\"I know, I know.\""),
      SU("\"Say it back, mate.\" Short and calm."),
      N("You say it back. She nods once, and only then turns toward the blue.")] }
  ] },
  FD("\"And me! Five things!\""),
  SU("\"Four things and a Freddie.\""),
  N("You follow the edge down a hand at a time. Pinch, blow, click. Three meters. Five. At seven the reef wall is beside you, all fans and ledges, with small bright fish going about their business in it."),
  N("Below you Freddie drifts along the foot of the wall with her rubber notebook, drawing a fan coral in six lines."),
  N("You are not counting. You notice that you are not counting, that nothing in your chest is arguing, and that you could stay a while longer."),
  { think: "Thirty-four seconds on a wall. That was this week." },
  N("When you look round, Sunny is not right above you. She is three meters off along the wall, watching from the side, and has left you the reef to yourself."),
  N("At the surface she pushes her mask up and lets out a long breath, as though she had done the dive herself."),
  SU("\"I let you have the edge. Did you see me letting you? That was so hard. That was the hardest thing I've done all week.\""),
  { choice: [
    { text: "\"I saw. Thank you.\"", steps: [ME("\"I saw. Thank you.\""),
      SU("\"Yeah?\" She ducks under and comes up again, grinning, having got nothing under control at all."),
      AFF("sunny", 1, "Noticed")] },
    { text: "\"Next time, come closer. I like you there too.\"", steps: [ME("\"Next time, come closer. I like you there too.\""),
      SU("\"Closer. Right.\" She thinks about it very seriously. \"You'll have to show me where. I'm hopeless at the middle.\""),
      CLING(1), AFF("sunny", 1, "Wanted me closer")] },
    { text: "Splash her.", steps: [
      N("You splash her. It is a mistake. She has spent her whole life in water and is extremely good at splashing back."),
      AFF("sunny", 1, "Started a war")] }
  ] },
  N("Freddie comes up last, a long while after both of you. Sunny has been counting her the whole time, under her breath."),
  FD("\"The fan coral's got a COST now. One breath. I drew it at the bottom, so it's official.\""),
  N("Halfway back to the beach your calf cramps, all at once and hard, and you swear into your snorkel."),
  SU("\"Float. Toes to your nose. Breathe.\" Short and calm, and nothing else in her voice at all. Her hand is under your back before you have finished swearing."),
  FD("\"Don't help, Rowan. Let her tow you. Helping's how people drown.\""),
  N("The cramp lets go after a minute. She tows you the last bit anyway, on your back, while you look at the sky."),
  N("Freddie heads off toward the tide pools by water, one arm held up to keep the notebook dry."),
  { exit: "freddie" },
  REL("sunny", "freddie"),
  SU("\"Cramp. No dramas. Bananas and water. Mama's got bananas.\""),
  SU((s) => "\"And that's you. You can dive now. Not well, but properly.\" A beat. \"Hot springs " + (s.day === 23 ? "tomorrow, when the squall's gone" : "this afternoon") + ". We run there, we soak, we walk back.\""),
  { set: { sunny_step: 4 } },
  NOTE("sunny", "Took Rowan down the reef edge off Driftwood Cove to seven meters, and made herself hang back and leave him the reef. Rules: daylight, flat sea, the float, and her."),
  { time: 110 }
] });

// ── 6 · Cliff Path und Hot Springs ── (nachmittags; am Tag der Riffkante oder später)
scene("sunny_springs", { steps: [
  { show: "sunny" },
  MARK,
  { when: (s) => s.minutes >= 900, text: "Late in the afternoon Sunny comes at you already running, on the spot, in a pair of old running shoes with the laces tied twice." },
  { when: (s) => s.minutes < 900, text: "Just after lunch Sunny comes at you already running, on the spot, in a pair of old running shoes with the laces tied twice." },
  SU("\"Cliff path! Top of the path to the springs. Loser carries both towels. You're carrying both towels.\""),
  { choice: [
    { text: "\"You're on.\"", steps: [ME("\"You're on.\""), AFF("sunny", 1, "Raced me")] },
    { text: "\"Head start?\"", steps: [ME("\"Head start?\""),
      SU("\"Ten seconds. I'll count them out loud, slowly, and I'll still catch you.\"")] },
    { text: "\"Can we walk it?\"", steps: [ME("\"Can we walk it?\""),
      SU("\"Walk.\" She tries the word on. \"Fine. A fast walk. I'm counting it as a run.\"")] }
  ] },
  { goto: "cliff_path", travel: 10 },
  N("The cliff path runs along the top of the island with the sea on one side, and nothing between you and it but a rope rail and a great deal of wind."),
  N("Sunny takes the lead at the first bend, then turns round and goes backwards in front of you, so that she can watch you come."),
  N("On the loose stretch above the steps your foot goes. You come down hard on one knee, on the gravel."),
  SU("\"Sit. Let me see.\" She is beside you before the gravel has stopped moving. Short and calm, and nothing else in her voice."),
  N("It is a graze, ugly and harmless. She cleans it with water from her bottle, puts on a dressing from the tiny kit on her belt, and only then breathes out."),
  SU("\"Grazed knee. Clean. You'll be showing that to everybody for a week.\""),
  N("She holds your hand for the rest of the way. It is for the knee, she says."),
  { goto: "hot_springs", travel: 10 },
  N("The wild hot springs sit in a fold of black rock below the path: three pools, steaming, each hotter than the last, with the sea booming somewhere underneath."),
  N("Sunny gets into the hottest one first, with a noise of pure happiness. Then, without ceremony, she puts her legs across your lap."),
  SU("\"This is the best bit. Run hard, sit in hot water, somebody you like in reach. That's nearly the whole of life.\""),
  { choice: [
    { text: "\"What's the rest of it?\"", steps: [ME("\"What's the rest of it?\""),
      SU("\"Breakfast.\" Instantly. Then, slower: \"And somebody asking what I think. You keep doing that. I keep waiting for it to wear off.\""),
      AFF("sunny", 1, "Asked about the rest")] },
    { text: "Kiss her.", steps: [
      N("You kiss her. She laughs in the middle of it, as she does, and then stops laughing, and for a while neither of you is in any hurry at all."),
      AFF("sunny", 1, "Kissed me")] },
    { text: "Lean back, and say nothing.", steps: [
      N("You lean back against the warm rock and say nothing. She hooks an ankle round yours and does the same. It is the longest she has ever been quiet in front of you.")] }
  ] },
  SU("\"One.\" Hardly more than a breath, into your shoulder. \"Sorry. Habit.\""),
  { choice: [
    { text: "\"Count me as often as you like.\"", steps: [ME("\"Count me as often as you like.\""),
      SU("\"Careful. I'll hold you to that.\""),
      CLING(1)] },
    { text: "\"Two. You forgot yourself.\"", steps: [ME("\"Two. You forgot yourself.\""),
      N("She goes very still. Then she laughs, properly, the whole face, and has to put her forehead against your shoulder to stop."),
      SU("\"Two. Nobody's ever counted me.\" A sniff, which she will deny. \"That's going on the medal table.\""),
      AFF("sunny", 1, "Counted me")] }
  ] },
  { goto: "commons_beach", travel: 25 },
  N("You walk back along the cliff path in the late light, slowly, because of the knee. At the steps of bungalow 7 she stops exactly where she means to, which is close."),
  SU((s) => CL(s) >= 2 ? "\"Night count: one. Morning count: six o'clock, three knocks.\" A grin. \"You never once said no. I've noticed. I'm keeping it.\""
    : CL(s) <= -2 ? "\"Night count: one. Morning count: whenever you're up. I'll knock once. Once.\""
    : "\"Night count: one. Morning count: six o'clock, if you want it. You can say no. I'll still knock once.\""),
  N("Then she sets off up the row at a jog and does not turn round, because she promised. At the very end of the boardwalk she turns round anyway."),
  { exit: "sunny" },
  { set: { sunny_step: 5 } },
  NOTE("sunny", "Raced Rowan along the cliff path to the hot springs; he grazed a knee and she patched it. In the springs she counted him, 'one', and he counted her back."),
  { time: 60 }
] });

// Talk-Vorrat und Dritte: POOL.sunny und POOL.noor (93-talk-g3.js), SMALL5.priya (93-talk-g5.js), SMALL.ashton (93-talk-g4.js)
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.push((s) => DUE(0)(s) ? 345 : null);
const NOT25LATE = (s, hm) => s.day !== 25 || s.minutes < hm;
// Tag der Battle-Team-Aufnahme (Pflicht, 55e-captains-choice.js, 14:40–17:50, oft Tag 25): Bucht und Quellen sind dann schon
// mittags zu haben, sonst verdrängt die Aufnahme den Schritt (an Tag 25 endgültig).
const IND_TODAY = (s) => { const v = s.vars || {}, f = s.flags || {}; return !!f.lilia_recruited && !f.team_pick && v.lilia_rec_day != null && s.day === v.lilia_rec_day + 1; };
W.events.push(
  { id: "pp_sunny_dawn", scene: "sunny_dawn", from: "05:30", to: "10:00", when: DUE(0) },
  { id: "pp_sunny_notes", scene: "sunny_notes", from: "12:30", to: "18:30",
    when: (s) => RS(s) && STEP(s) >= 1 && s.day <= 25 && IN_COMMONS(s) && !(s.day === 23 && s.minutes >= 1080) },
  // „Not today“ verschiebt auf den nächsten Tag: once: false, geschützt durch sunny_step und sunny_r_day
  { id: "pp_sunny_cove", scene: "sunny_cove", from: "16:45", to: "18:15", once: false, when: (s) => DUE(1)(s) && s.day !== 23 && ON_CAMPUS(s) },
  { id: "pp_sunny_hold", scene: "sunny_hold", from: "11:00", to: "19:30",
    when: (s) => DUE(2)(s) && IN_COMMONS(s) && !(s.day === 23 && s.minutes >= 1050) && NOT25LATE(s, 1110) },
  { id: "pp_sunny_reef", scene: "sunny_reef", from: "07:00", to: "09:30", once: false, when: (s) => DUE(3)(s) && ON_CAMPUS(s) },
  { id: "pp_sunny_springs", scene: "sunny_springs", from: "16:00", to: "17:15",
    when: (s) => RS(s) && STEP(s) === 4 && s.day <= 25 && s.day !== 23 && NOT25LATE(s, 1005) && ON_CAMPUS(s) },
  { id: "pp_sunny_cove_ind", scene: "sunny_cove", from: "12:30", to: "14:30", once: false, when: (s) => DUE(1)(s) && s.day !== 23 && IND_TODAY(s) && ON_CAMPUS(s) },
  { id: "pp_sunny_springs_ind", scene: "sunny_springs", from: "12:30", to: "14:30",
    when: (s) => RS(s) && STEP(s) === 4 && s.day <= 25 && s.day !== 23 && IND_TODAY(s) && ON_CAMPUS(s) }
);

})(defineWorld, defineScene);
