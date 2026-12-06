// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// ROMANCE-ROUTE IN AKT 1 (Spielgestalter, 6.12.2026)
//   · Fionas Truth or Dare (Tag 3, Pflicht) entscheidet die Route: Wen Rowan in Freyas Truth nennt („who have you thought
//     about kissing“) oder im Dare küsst, der wird Kandidat (s.vars.tod_route). Zur Wahl stehen dort nur Figuren mit
//     angezeigter Zuneigung ≥ 20 (TOD_OK in 42-truth-or-dare.js). Romanceable und im Kreis: Fiona, Hedda, Maisie, Leona, Jessica,
//     Pippa, Marit, Inya. Freya ist casual (keine Route), Ashton ist nicht romanceable; Flasche, „Nobody“, Pass, Nein → keine
//     Route (Flag romance_none).
//   · Der Kandidat lädt Rowan selbst zum Bonfire Mixer (Tag 5) ein: Ereignis pp_mixer_ask, Tag 4 12:00–22:00, sonst Tag 5
//     07:00–17:30, wo Rowan gerade ist → mixer_ask → mixer_ask_<id>. Annehmen = Route committed (s.vars.romance_route,
//     s.vars.mixer_date, Flags romance_committed, romance_<id>, mixer_date_<id>). Ablehnen = keine Romance in Akt 1
//     (romance_none, romance_declined_<id>). Einmalig (mixer_asked).
//   · Ohne Route bleibt Freya als casual Partnerin spielbar. Ist eine Route committed, tritt Freya zurück (freya_step_back,
//     einmal an ihrem Abendplatz; danach Stufe 1, keine Einladungen, kein Nachfragen; 41-freya-evenings.js liest
//     STORY.romance.committed).
//   · Die Date-Szene am Mixer selbst ist noch nicht geschrieben (52-bonfire.js liest s.vars.mixer_date noch nicht).
// Für spätere Stränge: STORY.romance.route(s) (id oder null), .committed(s), .none(s) (für Akt 1 entschieden: keine Romance),
//   .candidate(s) (aus Truth or Dare, noch nicht angenommen), .aff(s, id) (angezeigte Zuneigung).
(function(world, scene){
const W = STORY.world;
const CANDS = ["fiona", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"];
const NAME = { fiona: "Fiona", hedda: "Hedda", maisie: "Maisie", leona: "Leona", jessica: "Jessica", pippa: "Pippa", marit: "Marit", inya: "Inya" };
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
const askDue = (s) => !!R.candidate(s) && !s.flags.mixer_asked && !R.committed(s) && !R.none(s);

W.events.push(
  { id: "pp_mixer_ask", scene: "mixer_ask", day: 4, from: "12:00", to: "22:00", when: askDue },
  { id: "pp_mixer_ask5", scene: "mixer_ask", day: 5, from: "07:00", to: "17:30", when: askDue }
);

scene("mixer_ask", { steps: CANDS.map(id => ({ when: IS(id), scene: "mixer_ask_" + id })) });

// ── Fiona ──
scene("mixer_ask_fiona", { steps: [
  { show: "fiona" },
  { text: "Fiona finds you in broad daylight, which is not her hour. She has brought the parasol, and the air of a person delivering news to the family." },
  { when: NAMED("fiona"), say: "fiona", text: "\"You said my name at my own fire, Rowan Vance. In a truth round. I have spent a day and a half deciding what to do about it.\"" },
  { when: KISSED("fiona"), say: "fiona", text: "\"You kissed my hand at my own fire, Rowan Vance, and correctly. I have spent a day and a half deciding what to do about it.\"" },
  { say: "fiona", text: "\"The Commons has a bonfire on Friday. Mama Odalys calls it a mixer. I call it a wake for the first week.\" A pause. \"I should like to go with somebody. Not with everybody. With somebody.\"" },
  { say: "fiona", text: "\"With you. If you would. You may say no; I shall write you a very good letter about it.\"" },
  { choice: [
    { text: "\"I'd like that. Friday.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"I'd like that. Friday.\"" },
      { say: "fiona", text: "\"Good.\" For one syllable the low voice slips, up into the other one. She clears her throat at it. \"…Good. Eight o'clock. Wear something that will survive smoke.\"" },
      NOTE("fiona", "Asked Rowan to the Commons bonfire mixer, 'with somebody, not with everybody'. He said yes."),
      AFF("fiona", 2, "Said yes to Friday"), YES("fiona") ] },
    { text: "\"I don't think so, Fiona. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"I don't think so, Fiona. I'm sorry.\"" },
      { say: "fiona", text: "\"An honest no, said to my face. You do keep doing that.\" She tilts the parasol, so that you cannot quite see her eyes. \"It is still the best kind. Good afternoon, Rowan Vance.\"" },
      NOTE("fiona", "Asked Rowan to the mixer. He said no, honestly, to her face."),
      NO("fiona") ] }
  ] },
  { time: 6 }
] });

// ── Hedda ──
scene("mixer_ask_hedda", { steps: [
  { show: "hedda" },
  { text: "Hedda comes at you at full speed, chin first, with a clipboard held in front of her like a shield." },
  { say: "hedda", text: "\"Right. Friday. The mixer. I'm doing a gull count from the bonfire at dusk, and I need a second counter, and it's going to be you.\"" },
  { say: "rowan", text: "\"Why me?\"" },
  { when: NAMED("hedda"), say: "hedda", text: "\"Because you SAID it. At the fire. And I said I'd think about it properly, with notes, and I have, and the notes say —\"" },
  { when: KISSED("hedda"), say: "hedda", text: "\"Because you ASKED. At the fire. Instead of just — and I registered it as a protest, and I've been thinking about it with notes, and the notes say —\"" },
  { text: "She stops. When she goes on it is very quiet, and furious about it." },
  { say: "hedda", text: "\"The notes say I'd like to go with you. To the mixer. Not as a counter. As the other thing.\"" },
  { choice: [
    { text: "\"Then I'll count gulls with you. And the other thing.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Then I'll count gulls with you. And the other thing.\"" },
      { say: "hedda", text: "\"GOOD.\" Much too loud. She hears it, and goes red up to the wildflowers. \"Good. Half past seven. Bring a pencil. Do NOT bring a sausage.\"" },
      NOTE("hedda", "Asked Rowan to the mixer as 'the other thing', after a great deal of thinking with notes. He said yes."),
      AFF("hedda", 2, "Said yes, didn't laugh"), YES("hedda") ] },
    { text: "\"I'll count gulls, Hedda. But not the other thing. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"I'll count gulls, Hedda. But not the other thing. I'm sorry.\"" },
      { say: "hedda", text: "\"Fine. FINE.\" A pause, much smaller. \"…Thank you for not making it a joke.\" She is gone before you can answer, clipboard first." },
      NOTE("hedda", "Asked Rowan to the mixer. He said no, kindly, and did not make it a joke."),
      NO("hedda") ] }
  ] },
  { time: 6 }
] });

// ── Maisie ──
scene("mixer_ask_maisie", { steps: [
  { show: "maisie" },
  { text: "Maisie turns up at your elbow with a screwdriver in her teeth. She takes it out, puts a small brass thing in your palm, and closes your fingers over it." },
  { say: "maisie", text: "\"Hold that a sec.\" Then, without any run-up at all: \"Right, love. Friday. The mixer. Come with me? Proper, like. Not as a pal holding the torch. Though you can hold the torch.\"" },
  { when: NAMED("maisie"), say: "maisie", text: "\"You said it at the fire, so I'm saying it back. Straight. I'm rubbish at saying things crooked.\"" },
  { when: KISSED("maisie"), say: "maisie", text: "\"Tested and works, I said. Thought I'd better check it works twice.\" A grin. \"I'm rubbish at saying things crooked.\"" },
  { choice: [
    { text: "\"Yes. Properly.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Yes. Properly.\"" },
      { say: "maisie", text: "\"Champion!\" She takes the brass thing back. \"That's a hinge for your deck box. You'll get it Friday, with a bow on. Well. With a bit of wire on.\"" },
      NOTE("maisie", "Asked Rowan to the mixer, 'proper, like'. He said yes. She is making him a hinge for his deck box."),
      AFF("maisie", 2, "Said yes straight"), YES("maisie") ] },
    { text: "\"I'd rather we stayed pals, Maisie.\"", steps: [
      { say: "rowan", text: "\"I'd rather we stayed pals, Maisie.\"" },
      { say: "maisie", text: "\"Fair enough!\" Entirely unbothered, or very nearly. \"Pals it is. You still get the hinge. A hinge doesn't care.\"" },
      NOTE("maisie", "Asked Rowan to the mixer. He said he would rather they stayed pals; she took it cheerfully."),
      NO("maisie") ] }
  ] },
  { time: 6 }
] });

// ── Leona ──
scene("mixer_ask_leona", { steps: [
  { show: "leona" },
  { text: "You turn round, and Leona is there. You have no idea how long she has been there." },
  { say: "leona", text: "\"The mixer is on Friday.\" Mild. \"I'll be on the end of the third log from the water. From eight.\"" },
  { when: NAMED("leona"), say: "leona", text: "\"I'm telling you because you said my name at the fire. People don't, as a rule. They say the name of the person next to me.\"" },
  { when: KISSED("leona"), say: "leona", text: "\"I'm telling you because you were sure you meant me. I've thought about that more than is reasonable.\"" },
  { say: "leona", text: "\"I'd like it if you came and sat on the end of the third log. With me. That was the question. I've never asked one like it before, so I put it at the end, where it could do least harm.\"" },
  { choice: [
    { text: "\"Third log. Eight. I'll be there.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Third log. Eight. I'll be there.\"" },
      { say: "leona", text: "\"You'll remember which log.\" It is not a question. And then, very small, so small you might miss it if you were anyone else: a smile." },
      NOTE("leona", "Asked Rowan to sit with her at the mixer, on the end of the third log from the water, from eight. He said yes."),
      AFF("leona", 2, "Will remember the log"), YES("leona") ] },
    { text: "\"Leona, I don't think I should. I'm sorry.\"", steps: [
      { say: "rowan", text: "\"Leona, I don't think I should. I'm sorry.\"" },
      { say: "leona", text: "\"That's all right.\" Mild, quite even, like a door closed very carefully so as not to wake anybody. \"Thank you for saying it, rather than not turning up.\"" },
      NOTE("leona", "Asked Rowan to the mixer. He said no; she thanked him for saying so rather than not turning up."),
      NO("leona") ] }
  ] },
  { time: 6 }
] });

// ── Jessica (lädt auf ihre Art ein: sie öffnet die Tür und wartet) ──
scene("mixer_ask_jessica", { steps: [
  { show: "jessica" },
  { text: "Jessica is standing at the edge of the path as though she had stopped there to admire the view, and you were part of it." },
  { say: "jessica", text: "\"Rowan. Friday is the Commons bonfire. I am told it is a mixer.\" She lets the silence sit for a while. \"I shall be there at eight, and I find I have nobody to arrive with. I mention it purely as a fact.\"" },
  { when: NAMED("jessica"), say: "jessica", text: "\"You said my name at Miss Blackwood's fire. I have been thinking about it, as I said I would. In peace, mostly.\"" },
  { when: KISSED("jessica"), say: "jessica", text: "\"You crossed the room at Miss Blackwood's fire. I told you to ask me for somewhere other than a beach. A bonfire is technically on a beach. I am prepared to overlook it.\"" },
  { choice: [
    { text: "\"Then arrive with me. I'll be at the Tower door at a quarter to eight.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Then arrive with me. I'll be at the Tower door at a quarter to eight.\"" },
      { text: "A time, and a place. For a second the composure goes entirely, and she looks about seventeen and astonished." },
      { say: "jessica", text: "\"…How lovely.\" She means it the first way. \"A quarter to eight. I shall be ready at half past seven, and pretend otherwise.\"" },
      NOTE("jessica", "Mentioned, 'purely as a fact', that she had nobody to arrive with at the mixer. Rowan named a time and a place, and she was astonished."),
      AFF("jessica", 2, "Named a time and a place"), YES("jessica") ] },
    { text: "\"I think somebody else should have that fact, Jessica.\"", steps: [
      { say: "rowan", text: "\"I think somebody else should have that fact, Jessica.\"" },
      { say: "jessica", text: "\"Then somebody shall.\" A slight cooling, beautifully done. \"Thank you for not pretending you hadn't heard it.\"" },
      NOTE("jessica", "Offered Rowan the mixer, as a fact. He passed it on, politely."),
      NO("jessica") ] }
  ] },
  { time: 6 }
] });

// ── Pippa ──
scene("mixer_ask_pippa", { steps: [
  { show: "pippa" },
  { text: "Pippa is there with the camera half raised. She lowers it. Raises it. Lowers it again and holds it against her chest, with both hands." },
  { say: "pippa", text: "\"Okay. Okay okay okay.\" A breath. \"So. The mixer. Friday. Would you — do you want to go. With me. As in *with* me. Not as in 'Pippa's there too with her camera'. As in —\"" },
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
  { say: "marit", text: "\"ROWAN VANCE!\" From forty yards, and closing. \"Act Two! Scene One! The MIXER! Friday! The brooding stranger and the — the —\"" },
  { text: "She loses the word. She stands in front of you with both hands up, the way she held them at the fire, and for once nothing comes to fill them." },
  { when: NAMED("marit"), say: "marit", text: "\"You said 'really'. At the fire. Nobody ever says 'really' to me; they say 'oh, Marit'.\" The ordinary voice, quick and quiet." },
  { when: KISSED("marit"), say: "marit", text: "\"You kissed me and I forgot to perform it. That has never happened. I've been trying to remember how.\" The ordinary voice, quick and quiet." },
  { say: "marit", text: "\"Will you go with me? Not as a bit. I would like you to come with me. That's the whole line. There isn't a second page.\"" },
  { choice: [
    { text: "\"Not as a bit. Yes.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"Not as a bit. Yes.\"" },
      { say: "marit", text: "\"Oh.\" The ordinary voice, and nothing else, for a whole second. Then: \"CURTAIN! — no. No curtain. Just Friday. Eight. I'll be on time.\" A pause. \"Probably.\"" },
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
  { when: (s) => !!s.flags["tod_inya_tomorrow"], say: "inya", text: "\"You said tomorrow. It's tomorrow. This counts.\"" },
  { say: "inya", text: "\"Friday. The mixer. There's a plank by the fire, winner stays. I'm going to hold it all night.\"" },
  { say: "inya", text: "\"I want you there. Not just to play me. Well — to play me. And then sit with me after.\" Her ears go scarlet; her voice does not budge. \"That's a date. I'm asking you on a date. Don't make it weird. Answer.\"" },
  { when: (s) => !!s.flags["inya_cocoa_owed"], say: "inya", text: "\"And you can buy the cocoa there. Two birds.\"" },
  { choice: [
    { text: "\"It's a date. And I'm not letting you win.\"", hint: "Mixer date", steps: [
      { say: "rowan", text: "\"It's a date. And I'm not letting you win.\"" },
      { say: "inya", text: "\"Obviously.\" Then a grin she cannot hold down, however hard she tries, and she tries very hard. \"Eight. Don't be late. I'll know.\"" },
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

// ── Freya tritt zurück, sobald eine Route committed ist (einmal, an ihrem Abendplatz; 41-freya-evenings.js) ──
scene("freya_step_back", {
  background: "commons_beach",
  steps: [
    { show: "freya" },
    { flag: "freya_stepped_back" },
    { text: "Freya is on the porch step with her glass, and she watches you come up the row the way she watches weather." },
    { say: "freya", text: (s) => "\"So. " + (NAME[R.route(s)] || "Somebody") + ", for the mixer.\" Not a question. \"The row talks. Hedda talks loudest, even when she is the news.\"" },
    { when: (s) => !!s.flags["freya_slept"], say: "freya", text: "\"Then my door is shut for you, Rowan. Kindly. I told you I do not do love stories. I never said I would stand in the way of one.\"" },
    { when: (s) => !s.flags["freya_slept"], say: "freya", text: "\"Good. Then I shall stop flirting with you. Mostly. It was only ever weather.\"" },
    { say: "freya", text: "\"The step is still yours. Friends sit on steps. It is what steps are for.\"" },
    { choice: [
      { text: "\"Thank you. For being decent about it.\"", steps: [
        { say: "rowan", text: "\"Thank you. For being decent about it.\"" },
        { say: "freya", text: "\"I am always decent. It is my most shocking quality.\" The glass goes up an inch, to you." },
        AFF("freya", 1, "Thanked me for stepping back") ] },
      { text: "\"You're not angry?\"", steps: [
        { say: "rowan", text: "\"You're not angry?\"" },
        { say: "freya", text: "\"Angry? I am delighted. I like you, and I like a happy ending, as long as it is somebody else's.\"" } ] }
    ] },
    NOTE("freya", "Stepped back once Rowan had a date for the mixer: 'I never said I would stand in the way of a love story.' The step is still his, as a friend's."),
    { time: 10 }
  ]
});

})(defineWorld, defineScene);
