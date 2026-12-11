// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ROMANCE-ROUTE IN AKT 1 (Spielgestalter, 6.12.2026)
//   · Fionas Truth or Dare (Tag 3, Pflicht) entscheidet die Route: Wen Rowan in Freyas Truth nennt („who have you thought
//     about kissing“) oder im Dare küsst, der wird Kandidat (s.vars.tod_route). Zur Wahl stehen dort nur Figuren mit
//     angezeigter Zuneigung ≥ 20 (TOD_OK in 42-truth-or-dare.js). Romanceable sind in Truth or Dare NUR Fiona, Pippa, Marit und Inya
//     (CANDS). Dazu kommt Sunny als späte fünfte Option (Spielgestalter 9.12.2026): nicht in CANDS, keine Kandidatin, kein Mixer;
//     ihre Route entsteht erst an Tag 20/21 („Where do I stand“, sunny_stand) und nur, wenn Rowan dann niemanden datet und nicht
//     mehr mit Freya schläft (42c-sunny-route.js: R.lateOpen, R.freyaNow, R.commitLate; ein romance_none öffnet dort wieder).
//     Freya ist casual (keine Route), alle anderen sind vorerst nicht romanceable; Flasche, „Nobody“, Pass, Nein → keine
//     Route (Flag romance_none).
//   · Der Kandidat lädt Rowan selbst zum Bonfire Mixer (Tag 5) ein: Ereignis pp_mixer_ask, Tag 4 12:00–22:00, sonst Tag 5
//     07:00–17:30, wo Rowan gerade ist → mixer_ask → mixer_ask_<id>. Annehmen = Route committed (s.vars.romance_route,
//     s.vars.mixer_date, Flags romance_committed, romance_<id>, mixer_date_<id>). Ablehnen = keine Romance in Akt 1
//     (romance_none, romance_declined_<id>). Einmalig (mixer_asked).
//   · Ohne Route bleibt Freya als casual Partnerin spielbar. Mit Route (oder offener Kandidatin) flirtet sie weiter, nur
//     leiser, und wird nie körperlich (41-freya-evenings.js: FHOLD); einmal sagt sie es selbst (freya_step_back).
//   · Das Date am Mixer-Tag (Tag 5) führt die Partnerin; Szenen und Tanz am Feuer in 52b-mixer-dance.js.
// Für spätere Stränge: STORY.romance.route(s) (id oder null; auch "sunny"), .committed(s), .none(s) (für Akt 1 entschieden: keine
//   Romance; nach einer späten Route gelöscht), .candidate(s) (aus Truth or Dare, noch nicht angenommen), .aff(s, id) (angezeigte
//   Zuneigung); aus 42c: .freyaNow(s), .lateOpen(s), .commitLate(s, id), NAME.sunny.
(function(world, scene){
const W = STORY.world;
const CANDS = ["fiona", "pippa", "marit", "inya"];
const NAME = { fiona: "Fiona", pippa: "Pippa", marit: "Marit", inya: "Inya" };
const aff = (s, id) => { const sa = (typeof DATA !== "undefined" && DATA.startAff) || {};
  const b = sa[id] != null ? sa[id] : (sa["default"] != null ? sa["default"] : 8);
  return Math.max(0, Math.min(100, b + ((s.vars && s.vars["aff_" + id]) || 0))); };
const R = {
  CANDS, NAME, aff,
  candidate: (s) => (s.vars && s.vars.tod_route) || null,
  route: (s) => (s.vars && s.vars.romance_route) || null,
  committed: (s) => !!(s.vars && s.vars.romance_route),
  none: (s) => !!(s.flags && s.flags.romance_none),
  // am Ende von tod_night: genannt (Truth) oder geküsst (Dare); im Spiel ist es immer nur eins von beiden
  decide: (s) => {
    if (s.vars.tod_route || s.flags.romance_none) return;
    const id = CANDS.find(c => s.flags["tod_named_" + c] || s.flags["tod_kissed_" + c]);
    if (id) s.vars.tod_route = id; else s.flags.romance_none = true;
  },
  commit: (s, id) => { s.vars.romance_route = id; s.vars.mixer_date = id; s.flags.mixer_asked = true;
    s.flags.romance_committed = true; s.flags["romance_" + id] = true; s.flags["mixer_date_" + id] = true; },
  decline: (s, id) => { s.flags.mixer_asked = true; s.flags.romance_none = true; s.flags["romance_declined_" + id] = true; }
};
STORY.romance = R;
const IS = (id) => (s) => R.candidate(s) === id;
const NAMED = (id) => (s) => !!s.flags["tod_named_" + id], KISSED = (id) => (s) => !!s.flags["tod_kissed_" + id];
const YES = (id) => ({ run: (s) => R.commit(s, id) });
const NO = (id) => ({ run: (s) => R.decline(s, id) });
// Tag 4: „Friday“; Tag 5 (der Mixer-Tag selbst): „tonight“
const FRI = (s, a, b) => s.day >= 5 ? b : a;
const askDue = (s) => !!R.candidate(s) && !s.flags.mixer_asked && !R.committed(s) && !R.none(s);

W.events.push(
  { id: "pp_mixer_ask", scene: "mixer_ask", day: 4, from: "12:00", to: "22:00", when: askDue },
  { id: "pp_mixer_ask5", scene: "mixer_ask", day: 5, from: "07:00", to: "17:30", when: askDue }
);

scene("mixer_ask", { steps: CANDS.map(id => ({ when: IS(id), scene: "mixer_ask_" + id })) });

// ── Fiona ── (Frage Tag 4 12:00–22:00 oder Tag 5 07:00–17:30; Truth or Dare war Tag 3 am späten Abend)
const FI_SPENT = (s) => s.day >= 5 ? "a day and a half" : s.minutes < 1080 ? "a night and a morning" : "a night and a day";
scene("mixer_ask_fiona", { steps: [
  { show: "fiona" },
  { text: (s) => s.minutes >= 1140 ? "Fiona finds you at dusk, which is her hour. She has brought the parasol anyway, and the air of a person delivering news to the family." : "Fiona finds you in broad daylight, which is not her hour. She has brought the parasol, and the air of a person delivering news to the family." },
  { when: NAMED("fiona"), say: "fiona", text: (s) => "\"You said my name at my own fire, Rowan Vance. In a truth round. I have spent " + FI_SPENT(s) + " deciding what to do about it.\"" },
  { when: KISSED("fiona"), say: "fiona", text: (s) => "\"You kissed my hand at my own fire, Rowan Vance, and correctly. I have spent " + FI_SPENT(s) + " deciding what to do about it.\"" },
  { say: "fiona", text: (s) => FRI(s, "\"The Commons has a bonfire on Friday. Mama Odalys calls it a mixer. I call it a wake for the first week.\" A pause. \"I should like to go with somebody. Not with everybody. With somebody.\"", "\"The Commons has a bonfire tonight. Mama Odalys calls it a mixer. I call it a wake for the first week.\" A pause. \"I should like to go with somebody. Not with everybody. With somebody.\"") },
  { say: "fiona", text: "\"With you. If you would. You may say no; I shall write you a very good letter about it.\"" },
  { choice: [
    { text: "\"I'd like that. Very much.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"I'd like that. Very much.\"" },
      { say: "fiona", text: "\"Good.\" For one syllable the low voice slips, up into the other one. She clears her throat at it. \"…Good. I shall come for you at dusk, not a minute before. Wear something that will survive smoke.\"" },
      // Maisie (Mitbewohnerin, Bungalow 4) gehört zu Fionas Alltag und zu ihren Szenen mit Rowan (Spielgestalter 9.12.2026; k68)
      { say: "fiona", text: "\"I shall tell Maisie. She said I should ask you to your face instead of writing you a letter about it.\" A pause. \"She is unbearable when she is right.\"" },
      NOTE("fiona", "Asked Rowan to the Commons bonfire mixer, 'with somebody, not with everybody'. He said yes."),
      AFF("fiona", 2, "Said yes to Friday"), YES("fiona") ] },
    { text: "\"I don't think so, Fiona. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"I don't think so, Fiona. I'm sorry.\"" },
      { say: "fiona", text: (s) => "\"An honest no, said to my face. You do keep doing that.\" She tilts the parasol, so that you cannot quite see her eyes. \"It is still the best kind. " + (s.minutes < 720 ? "Good morning" : s.minutes < 1080 ? "Good afternoon" : "Good evening") + ", Rowan Vance.\"" },
      NOTE("fiona", "Asked Rowan to the mixer. He said no, honestly, to her face."),
      NO("fiona") ] }
  ] },
  { time: 6 }
] });

// ── Pippa ──
scene("mixer_ask_pippa", { steps: [
  { show: "pippa" },
  { text: "Pippa is there with the camera half raised. She lowers it. Raises it. Lowers it again and holds it against her chest, with both hands." },
  { say: "pippa", text: (s) => FRI(s, "\"Okay. Okay okay okay.\" A breath. \"So. The mixer. Friday. Would you — do you want to go. With me. As in *with* me. Not as in 'Pippa's there too with her camera'. As in —\"", "\"Okay. Okay okay okay.\" A breath. \"So. The mixer. Tonight. Would you — do you want to go. With me. As in *with* me. Not as in 'Pippa's there too with her camera'. As in —\"") },
  { text: "She runs out of sentence." },
  { when: NAMED("pippa"), say: "pippa", text: "\"You said my name. At the fire. First. I've been the color of a fire about it ever since, so I thought I'd better just ask before I can talk myself out of it.\"" },
  { when: KISSED("pippa"), say: "pippa", text: "\"You kissed my cheek. At the fire. I've been standing very still about it ever since, so I thought I'd better just ask before I can talk myself out of it.\"" },
  { choice: [
    { text: "\"Yes. As in with you.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Yes. As in with you.\"" },
      { text: "The camera comes up and the shutter goes before she can stop it." },
      { say: "pippa", text: "\"Sorry. Reflex.\" She is laughing, and not quite steady. \"That one's not for anybody. That one's for me.\"" },
      NOTE("pippa", "Asked Rowan to the mixer, 'as in with me', before she could talk herself out of it. He said yes, and she took a picture by reflex."),
      AFF("pippa", 2, "Said yes, as in with me"), YES("pippa") ] },
    { text: "\"Pippa — I don't think so. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"Pippa — I don't think so. I'm sorry.\"" },
      { say: "pippa", text: "\"No! No, that's — totally fine. Totally.\" The camera comes up, and the shutter does not go. \"I'm going to go and photograph a gull now. Very normally.\"" },
      NOTE("pippa", "Asked Rowan to the mixer. He said no; she went to photograph a gull, 'very normally'."),
      NO("pippa") ] }
  ] },
  { time: 6 }
] });

// ── Marit ──
scene("mixer_ask_marit", { steps: [
  { show: "marit" },
  { say: "marit", text: (s) => FRI(s, "\"ROWAN VANCE!\" From forty yards, and closing. \"Act Two! Scene One! The MIXER! Friday! The brooding stranger and the — the —\"", "\"ROWAN VANCE!\" From forty yards, and closing. \"Act Two! Scene One! The MIXER! TONIGHT! The brooding stranger and the — the —\"") },
  { text: "She loses the word. She stands in front of you with both hands up, the way she held them at the fire, and for once nothing comes to fill them." },
  { when: NAMED("marit"), say: "marit", text: "\"You said 'really'. At the fire. Nobody ever says 'really' to me; they say 'oh, Marit'.\" The ordinary voice, quick and quiet." },
  { when: KISSED("marit"), say: "marit", text: "\"You kissed me and I forgot to perform it. That has never happened. I've been trying to remember how.\" The ordinary voice, quick and quiet." },
  { say: "marit", text: "\"Will you go with me? Not as a bit. I would like you to come with me. That's the whole line. There isn't a second page.\"" },
  { choice: [
    { text: "\"Not as a bit. Yes.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Not as a bit. Yes.\"" },
      { say: "marit", text: (s) => FRI(s, "\"Oh.\" The ordinary voice, and nothing else, for a whole second. Then: \"CURTAIN! — no. No curtain. Just Friday. Rehearsal in the afternoon; I'll come and get you. I'll be on time.\" A pause. \"Probably.\"", "\"Oh.\" The ordinary voice, and nothing else, for a whole second. Then: \"CURTAIN! — no. No curtain. Just tonight. Rehearsal this afternoon; I'll come and get you. I'll be on time.\" A pause. \"Probably.\"") },
      NOTE("marit", "Asked Rowan to the mixer 'not as a bit', in her ordinary voice. He said yes."),
      AFF("marit", 2, "Said yes to the real line"), YES("marit") ] },
    { text: "\"Marit, I can't. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"Marit, I can't. I'm sorry.\"" },
      { say: "marit", text: "\"Then the stranger broods ALONE! A bold choice! The critics will be DIVIDED!\" Loud enough for the whole path. Then, low, to you only: \"…That's okay. Really. I asked properly, and that was the part I wanted to get right.\"" },
      NOTE("marit", "Asked Rowan to the mixer. He said no; she made it a bit for the path, and meant the quiet part."),
      NO("marit") ] }
  ] },
  { time: 6 }
] });

// ── Inya (fängt nicht an; sie steigert, was schon da ist) ──
scene("mixer_ask_inya", { steps: [
  { show: "inya" },
  { text: "Inya plants herself in front of you with her deck box under one arm and her chin up, like somebody calling a match." },
  { when: (s) => !!s.flags["tod_inya_tomorrow"], say: "inya", text: (s) => s.day <= 4 ? "\"You said tomorrow. It's tomorrow. This counts.\"" : "\"You said tomorrow. That was yesterday. I'm counting it anyway.\"" },
  { say: "inya", text: (s) => FRI(s, "\"Friday. The mixer. There's a plank by the fire, winner stays. I'm going to hold it all night.\"", "\"Tonight. The mixer. There's a plank by the fire, winner stays. I'm going to hold it all night.\"") },
  { say: "inya", text: "\"I want you there. Not just to play me. Well — to play me. And then sit with me after.\" Her ears go scarlet; her voice does not budge. \"That's a date. I'm asking you on a date. Don't make it weird. Answer.\"" },
  { when: (s) => !!s.flags["inya_cocoa_owed"], say: "inya", text: "\"And you can buy the cocoa there. Two birds.\"" },
  { choice: [
    { text: "\"It's a date. And I'm not letting you win.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"It's a date. And I'm not letting you win.\"" },
      { say: "inya", text: (s) => FRI(s, "\"Obviously.\" Then a grin she cannot hold down, however hard she tries, and she tries very hard. \"Friday. Don't be late. I'll know.\"", "\"Obviously.\" Then a grin she cannot hold down, however hard she tries, and she tries very hard. \"Tonight. Don't be late. I'll know.\"") },
      NOTE("inya", "Asked Rowan to the mixer: a game on the plank, and then sitting together after. 'That's a date.' He said yes."),
      AFF("inya", 2, "Said yes, no easy wins"), YES("inya") ] },
    { text: "\"I'll play you, Inya. But not a date. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"I'll play you, Inya. But not a date. I'm sorry.\"" },
      { text: "She sulks for about four seconds. The sulk does not finish." },
      { say: "inya", text: "\"Fine. Then I'll beat you on the plank instead. Properly.\" A pause. \"Don't let me win because you feel bad. I'll know.\"" },
      NOTE("inya", "Asked Rowan to the mixer as a date. He said no; she said she would beat him on the plank instead."),
      NO("inya") ] }
  ] },
  { time: 6 }
] });

// ── Freya, sobald eine Route committed ist (einmal, an ihrem Abendplatz; 41-freya-evenings.js) ──
// Vorgabe: Sie flirtet weiter (ihre Natur), nur leiser, und wird nie körperlich, solange ein anderes Mädchen im Spiel ist.
scene("freya_step_back", {
  background: "commons_beach",
  steps: [
    { show: "freya" },
    { flag: "freya_stepped_back" },
    { text: "Freya is on the porch step with her glass, and she watches you come up the row the way she watches weather." },
    // mixer_date fehlt bei der späten Route (Sunny, 42c-sunny-route.js)
    { say: "freya", text: (s) => "\"So. " + (NAME[R.route(s)] || "Somebody") + (s.vars.mixer_date ? ", for the mixer." : ".") + "\" Not a question. \"The row talks. Hedda talks loudest, and she has never once been the news.\"" },
    { say: "freya", text: "\"Sit. I am going to tell you how it is, once, sober, so that nobody has to wonder.\"" },
    { say: "freya", text: "\"I shall go on flirting with you. I flirt with everybody I like and with several people I do not; it is how I say good evening. Stopping would be rude, and also impossible.\"" },
    { say: "freya", text: "\"But that is all it is now. No hands, no kisses, no doors. I do not borrow other people's people. Not even for a dance that goes on too long.\"" },
    { when: (s) => !!s.flags["freya_slept"], say: "freya", text: "\"My door is shut for you while she is in the picture, Rowan. Kindly. I told you I do not do love stories. I never said I would stand in the way of one.\"" },
    { say: "freya", text: "\"The step is still yours. Friends sit on steps. It is what steps are for.\"" },
    { choice: [
      { text: "\"Thank you. For being decent about it.\"", steps: [
        { say: "rowan", text: "\"Thank you. For being decent about it.\"" },
        { say: "freya", text: "\"I am always decent. It is my most shocking quality.\" The glass goes up an inch, to you. \"Also, you have lovely ears. That was the flirting. You see? Harmless.\"" },
        AFF("freya", 1, "Thanked me for being decent") ] },
      { text: "\"You're not angry?\"", steps: [
        { say: "rowan", text: "\"You're not angry?\"" },
        { say: "freya", text: "\"Angry? I am delighted. I like you, and I like a happy ending, as long as it is somebody else's.\"" } ] }
    ] },
    { when: (s) => !!s.vars.mixer_date, ...NOTE("freya", "Once Rowan had a date for the mixer, she told him straight: she will go on flirting, because that is how she says good evening, but no hands, no kisses, no doors while somebody else is in the picture.") },
    { when: (s) => !s.vars.mixer_date, ...NOTE("freya", "Once Rowan was seeing somebody, she told him straight: she will go on flirting, because that is how she says good evening, but no hands, no kisses, no doors while somebody else is in the picture.") },
    { time: 10 }
  ]
});

})(defineWorld, defineScene);
