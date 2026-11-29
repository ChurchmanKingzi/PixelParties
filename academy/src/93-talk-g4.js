<script>/* 93-talk-g4.js */
// GESPRÄCHSSTUFEN, GRUPPE 4 (Spectral Tower und drei Höhersemester): georgie, jessica, anni, ashton, gideon, magnus, branden,
//   zeynep, willas, bex. Rahmen: 06-talk.js (Stufen) und 99-talk-route.js (Plätze, Szenenwahl).
// Szenen talk_<id>_<stufe>; beim zweiten Ansprechen derselben Stufe (Flag talk_<id>_<stufe>_seen) nur eine kurze andere Zeile.
//   Kennt Rowan die Figur noch nicht (met_<id> fehlt), spielt vorher eine Kennenlern-Zeile mit MET.
//   Tower-Placements (fest, passend zu 47-placement-afternoon.js und den Bonds der Bibel; Schweizer System über alle Wohnheime, Tabelle
//   im Kopf von 47 bzw. PL_TABLE in 05-helpers.js): Georgie 3–0 (Runde 1 Magnus, 2 Gideon, 3 Branden), vorläufig 107; Branden 2–1 (111); Gideon 2–1 (115); Jessica 2–1 (117, schlug Ashton in Runde 1); Magnus 2–1
//   (121, verlor Runde 1 gegen Georgie); Anni 1–2 (129); Ashton 1–2 (133). Rowans Rang aus PLACEMENT(s) (108–143) fällt nie darauf.
//   Erstes Wochenblatt (Tag 8, Kalender ladder_week_1): Georgie 64, Branden 89, Jessica +9, Ashton +11 (122), Anni +4.
//   Ashton und Sunny (Bibel: „exes“, Tag 2–6): Tag 2 lädt er sie zum Essen ein, Tag 6 beendet sie es beim Schwimmen.
// Truth or Dare: Ashton und Jessica sind im Kreis (eigene talk_*_tod). Für alle anderen spielt talk_<id>_tod einmal eine Zeile
//   über den Abend aus ihrer Sicht (Georgie, Anni, Gideon, Branden, Bex) und danach die Szene der „echten“ Stufe (ohne tod);
//   Magnus, Zeynep und Willas haben keine tod-Szene (99-talk-route.js nimmt dann die Stufe des Tages, STORY.baseEpoch).
// Plätze (STORY.talkAt): Die Bedingungen prüfen die echte Stufe (REAL, ohne tod), damit die Figur am Tag nach Truth or Dare an
//   ihrem Platz bleibt. Erstsemester verschwinden am Truth-or-Dare-Abend ab 21:30 (wie in 91-ambient.js); Branden steht nie
//   gleichzeitig an der Treppe von Bungalow 7 (90-people.js, tod1). Ab Tag 2 gilt sonst der Tagesplan aus 91-ambient.js;
//   die Zeilen hier ergänzen Lücken (Georgie mittags in der Bibliothek, abends auf der Tower-Terrasse; Branden mittags auf dem
//   Quad, bis sieben vor dem Tower; Jessica und Georgie morgens vor dem Tower; Anni mittags in der Bibliothek; Willas sonntags in Mamas Küche; Zeynep
//   samstags beim Tavla am Hafen, montags am Blatt) und die Ereignisse (Board Tag 2/8, Club Fair, Bonfire Mixer, Stadtsamstag,
//   Night Market, Beach Day).
// Neue Flags: talk_<id>_<stufe>_seen, bex_crew_signed.
(function(world,scene){
const EPS = STORY.epochs || [];
const REAL = (s) => STORY.baseEpoch ? STORY.baseEpoch(s) : STORY.epoch(Object.assign({}, s, { flags: Object.assign({}, s.flags, { tod_attended: false }) }));
const PL = (s) => PLACEMENT(s);
const NUMW = ["nothing", "one", "two", "three"];
const RECW = (s) => { const w = PL(s).wins || 0; return NUMW[w] + " and " + NUMW[3 - w]; };
const RANK = (s) => PL(s).rank || 144;
const RANKW = (s) => "a hundred and " + WORDS(RANK(s) - 100);
const W = (n) => (s) => (PL(s).wins || 0) === n;
const MET_ = (id) => (s) => !!s.flags["met_" + id];
const F = (k) => (s) => !!s.flags[k];
const NF = (k) => (s) => !s.flags[k];
const NOTEHAS = (id, re) => (s) => !!(s.notes && s.notes[id] && s.notes[id].some((t) => re.test(t)));
const IF = (c, st) => Object.assign({}, st, { when: c });
const L = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const GE = L("georgie"), JE = L("jessica"), AN = L("anni"), AS = L("ashton"), GI = L("gideon"), MA = L("magnus"), BR = L("branden"),
  ZE = L("zeynep"), WI = L("willas"), BE = L("bex");
const ME = (t) => ({ say: "rowan", text: t });
// Erzählzeilen nennen die Figur erst beim Namen, wenn Rowan sie kennt (sonst eine Beschreibung)
const DESC = { georgie: "a small girl with a violet feather in her hair", jessica: "a girl with dark-chestnut curls and a jewel at her throat",
  anni: "a girl with a tight auburn bun and a red pen", ashton: "a tall boy with a rose in his lapel", gideon: "a boy in white gloves",
  magnus: "a wiry boy with a tablet", branden: "a flame-haired kid", zeynep: "a girl with a ledger and a brass stamp",
  willas: "a red-haired fourth-year with rolled sleeves", bex: "a girl in a cat-eared headset" };
const NAMES = [["Jessica Montclair", "jessica"], ["Gideon Pryce", "gideon"], ["Branden Sunflower", "branden"], ["Bex Calloway", "bex"], ["Willas Tann", "willas"],
  ["Georgie", "georgie"], ["Jessica", "jessica"], ["Anni", "anni"], ["Ashton", "ashton"], ["Gideon", "gideon"], ["Magnus", "magnus"], ["Branden", "branden"],
  ["Zeynep", "zeynep"], ["Willas", "willas"], ["Bex", "bex"], ["Ember", "ember"]];
const UNNAME = (t, s) => { let out = t;
  for (const [nm, id] of NAMES) {
    const known = id === "ember" ? !!s.flags["met_georgie"] : !!s.flags["met_" + id];
    if (known || out.indexOf(nm) < 0) continue;
    const d = id === "ember" ? "a green plush dragon" : DESC[id];
    out = out.replace(new RegExp(nm, "g"), (m, i) => (i === 0 || /[.!?…]\s$/.test(out.slice(Math.max(0, i - 2), i))) ? d.charAt(0).toUpperCase() + d.slice(1) : d);
  }
  return out; };
const N = (t) => ({ text: (s) => UNNAME(t, s) });
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const FULL = { georgie: "Georgie Santa", jessica: "Jessica Montclair", anni: "Anneliese Brandt", ashton: "Ashton Beaumont-Lyle",
  gideon: "Gideon Pryce", magnus: "Magnus Prospero", branden: "Branden Sunflower", zeynep: "Zeynep", willas: "Willas Tann", bex: "Bex Calloway" };
const AL = { georgie: "Girl with the dark-purple feather", jessica: "Girl with the caskets", anni: "Girl with a red pen", ashton: "Boy with a rose",
  gideon: "Boy in white gloves", magnus: "Boy with a tablet", branden: "Flame-haired kid", zeynep: "Girl with a stamp",
  willas: "Red-haired boy with rolled sleeves", bex: "Girl with a cat-eared headset" };
// Kennenlernen, falls Rowan die Figur noch nicht kennt (danach geht es mit dem Hauptteil weiter)
const MEET = {
  georgie: [GE(`"Oh — you're Rowan Vance. They read you out on the Quad." She goes pink to the ears. "I'm Georgie. Georgie Santa. This is Ember." A worn green plush dragon is held up, by way of proof.`, { alias: AL.georgie })],
  jessica: [JE(`"Mr. Vance. You were read out on the Quad, and one does listen. Jessica Montclair. Spectral Tower, Auxiliary track."`, { alias: AL.jessica })],
  anni: [AN(`"Mr. Vance. I heard the roll." A very small, very correct nod. "Brandt, Anneliese. Auxiliary, judging track, Spectral Tower. Anni, if it must be shortened."`, { alias: AL.anni })],
  ashton: [AS(`"Vance! The Wildcard. Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does."`, { alias: AL.ashton })],
  gideon: [GI(`"Mr. Vance." White gloves, folded. "Gideon Pryce. Spectral Tower. We were on the same ferry. I remember everyone on it."`, { alias: AL.gideon }), LEARN("gideon_4")],
  magnus: [MA(`"Vance. Magnus Prospero. Prospero_GG: one row beneath you on the online ladder for two years." A swipe at the tablet. "Forty-one losses to you, on file. You never typed a word to me, so I don't expect the name to mean anything."`, { alias: AL.magnus }), LEARN("magnus_1", "magnus_8"), TELL("magnus", "rowan_x_online_handle")],
  branden: [BR(`"You're the Wildcard! Branden Sunflower. National champion. Ten and under. Two years running. You can write it down, but I won't wait."`, { alias: AL.branden }), LEARN("branden_1")],
  zeynep: [ZE(`"Vance. Zeynep Arslan. I stamp things."`, { alias: AL.zeynep }), LEARN("zeynep_1")],
  willas: [WI(`"You're the Wildcard. You look lost. Everybody looks lost the first week." A beat. "Willas. Fourth year. Sorry, that came out wrong. You don't look lost. You look fine."`, { alias: AL.willas }),
    NOTE("willas", "Fourth year, Battle Team starter. Insults first, apologizes ninety seconds later, carries everybody's luggage."), LEARN("willas_3", "willas_2")],
  bex: [BE(`"BREAKING: Wildcard boy speaks. Chat, he's taller than his avatar. Bex Calloway, The Top Deck. Say something for the stream, Storm."`, { alias: AL.bex }),
    NOTE("bex", "Second year. Runs the campus stream 'The Top Deck' and turns everything into a headline."), LEARN("bex_1", "bex_habit")]
};
// Szene einer Stufe: Hauptteil (einmal je Stufe), danach nur noch again
function TALK(id, ep, o) {
  const key = "talk_" + id + "_" + ep, seen = key + "_seen";
  // einleitende Erzählzeilen (ohne Sprecher) kommen vor dem Kennenlernen
  let k = 0; while (k < o.main.length && o.main[k].text && !o.main[k].say && !o.main[k].jump && !o.main[k].choice) k++;
  const st = [{ when: F(seen), jump: "again" }, ...o.main.slice(0, k), { when: (s) => !s.flags["met_" + id], jump: "meet" }];
  st.push({ label: "main" }, ...o.main.slice(k), { flag: seen }, { time: o.time || 4 }, { end: true });
  st.push({ label: "meet" }, ...(o.meet || MEET[id]), MET(id, FULL[id]), { jump: "main" });
  st.push({ label: "again" }, ...o.again, { time: 1 });
  scene(key, { steps: st });
}
// Truth-or-Dare-Stufe für Figuren, die nicht im Kreis saßen: einmal eine Zeile über den Abend (once), sonst die echte Stufe
function TODPASS(id, once) {
  const key = "talk_" + id + "_tod", seen = key + "_seen", st = [];
  if (once) st.push({ when: (s) => !s.flags[seen] && !!s.flags["met_" + id], jump: "once" });
  const eps = EPS.filter((e) => e !== "arrival" && e !== "tod");
  eps.forEach((e) => st.push({ when: (s) => REAL(s) === e, jump: "r_" + e }));
  st.push({ end: true });
  eps.forEach((e) => { const k = "talk_" + id + "_" + e; if (STORY.scenes[k]) st.push({ label: "r_" + e }, { scene: k }, { end: true }); else st.push({ label: "r_" + e }, { end: true }); });
  if (once) st.push({ label: "once" }, ...once, { flag: seen }, { time: 2 });
  scene(key, { steps: st });
}

// ══════════════════════ GEORGIE ══════════════════════
TALK("georgie", "evening1", {
  main: [
    N("In a corner of the Spectral terrace, under the first lamp to come on, Georgie sits on the step of a white cabana with a workbook on her knees and Ember propped beside her like a tutor."),
    GE(`"Hello." She closes the workbook on her pencil to keep the page. "It's correspondence. School by post. I'm behind in languages. Everybody else in the world is ahead in languages."`),
    NOTE("georgie", "Does her ordinary school lessons by correspondence in the evenings, and is behind in languages."),
    LEARN("georgie_4", "georgie_2"),
    { choice: [
      OPT(`"Want some help with it?"`, [
        GE(`"Would you?" Very quickly; then, more carefully: "Only if you're not busy. It's the past tense. It keeps happening to me."`),
        LEARN("georgie_like_2"),
        N("Ten minutes of irregular verbs. She gets four right, then six, and writes each one out twice in a small, determined hand."),
        AFF("georgie", 1, "Helped with her homework")]),
      OPT(`"Three wins today. Feeling proud yet?"`, [
        GE(`"Ms. Kirishima said proud is for after." She considers the dark windows. "It's quite after now. Maybe a little bit."`),
        LEARN("georgie_x_placement"),
        N("She holds Ember up so he can see the chandelier, as if he had earned it too.")]),
      OPT("Leave her to her verbs.", [N("She has opened the workbook again before you reach the lift. Her lips move very slightly over every word.")])
    ] }
  ],
  again: [GE(`"I've done eleven verbs." A pause. "Ember's done none. He's a dragon."`)]
});

TALK("georgie", "day2", {
  main: [
    N("Georgie has Ember tucked under one arm and the other hand pressed flat to her collar, as if the morning might blow her away."),
    GE(`"It clattered." In a whisper. "At quarter to eight. Mine was the first flap of all of us, right at the top, and the whole Quad turned round to look at it."`),
    LEARN("georgie_x_stared_at"),
    GE((s) => `"A hundred and seven. It's only provisional." ` + (PL(s).wins === 3 ? `A small, shy glance. "You were the next one. I was glad it was you next."` : `A small, shy glance. "Yours came later. I heard it. It's a nice noise when it's somebody you know."`)),
    { choice: [
      OPT(`"Next time I'll stand in front of you, so nobody looks."`, [
        GE(`"…Would you?" She thinks about it seriously. "You're quite tall. That would work."`),
        AFF("georgie", 1, "Offered to stand in front of her"),
        NOTE("georgie", "Hates being stared at; when the ladder board clattered her name first, the whole Quad turned round.")]),
      OPT(`"You earned the clatter."`, [
        GE(`"Everybody says that like it's nice." Barely audible. "It's nice for the board."`)])
    ] }
  ],
  again: [GE(`"It clattered again for a second-year. I didn't look. I was very glad it wasn't me."`)]
});

TALK("georgie", "classes", {
  main: [
    GE(`"Coach Delgado asked a question in Table Practicum, in front of everybody, and I knew it." A small, unhappy pause. "I didn't put my hand up. It's very high, up there, a hand."`),
    GE(`"I eat lunch in the library. The Mess is too loud; it's like a stadium where nobody's playing." She checks quickly whether that was rude. "The librarian lets Ember have a chair."`),
    LEARN("georgie_3", "georgie_dislike_2"),
    NOTE("georgie", "Eats lunch in the library because the Mess is too loud. The librarian lets Ember have a chair."),
    { choice: [
      OPT(`"Next time, put your hand up halfway. Halfway counts."`, [
        GE(`"Halfway." She tries it, a few inches above her knee. "…That's not a rule." Then, very quietly: "I might."`),
        AFF("georgie", 1, "Gave her a halfway")]),
      OPT(`"What was the question?"`, [
        GE(`"Whether you may respond to a response. You may. It resolves last in, first out." It comes out crisp and exact, without a single um.`),
        N("She blinks, as if she had heard somebody else say it.")])
    ] }
  ],
  again: [GE(`"Professor Ashdown says history is only old replays. I liked that. I wrote it down."`)]
});

TALK("georgie", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the Astronomy Club's stall — a folding table, a cardboard telescope and a star chart held down with stones — Georgie stands at the very end, where the crowd is thinnest.")),
    GE(`"They meet on Wednesday nights at the old observatory. On clear nights." She looks at the sign-up sheet. "Thandi says she has to sign me out. She said she'd come too. She's never seen a comet either."`),
    GE(`"Somebody from the swim squad tried to sign me up for swimming. I said I'd think about it." A pause. "I'm still thinking about it. I'll be thinking about it for a long time."`),
    { choice: [
      OPT(`"Sign up. Comets don't come by twice."`, [
        N("She writes G. SANTA in small capitals at the very bottom of the sheet; then, after a moment, she draws a tiny dragon beside it."),
        LEARN("georgie_x_astronomy"),
        GE(`"So they know it's me."`),
        AFF("georgie", 1, "Talked her into the comets"),
        NOTE("georgie", "Signed up for the Astronomy Club. Thandi will sign her out for it, and come too.")]),
      OPT(`"Did anyone try to recruit you for cards?"`, [
        GE(`"Four clubs. I said I already play cards." A pause. "One of them laughed. I don't think I said anything funny."`)])
    ] }
  ],
  again: [GE(`"There's a comet in the spring. The sign said so. I'll be fifteen."`)]
});

TALK("georgie", "bonfire", {
  main: [
    GE(`"I saw the fire from the terrace. Before six it was only smoke, and then it was a little orange dot." She holds her finger and thumb apart. "Like a Flaming Dragonegg, before it hatches."`),
    { choice: [
      OPT("Tell her about the bonfire.", [
        N("You tell her what you know of it: the driftwood, the sparks going up into the dark, somebody's marshmallow catching and somebody else cheering it."),
        GE(`"…Thank you." She holds Ember a little tighter. "Now I was nearly there."`),
        AFF("georgie", 1, "Brought the bonfire up the hill for her")]),
      OPT(`"You didn't miss much."`, [
        GE(`"You can say if I did." Not cross; only exact, the way she reports a ruling. "People always say that to me. I'd rather know."`),
        LEARN("georgie_x_tell_me"),
        NOTE("georgie", "Would rather be told what she missed than be told she missed nothing.")])
    ] }
  ],
  again: [GE(`"Branden went. He's ten." Very carefully, without any expression at all. "He told me about the marshmallows four times."`)]
});

TALK("georgie", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    IF((s) => s.minutes >= 630 && s.minutes < 810, N("Georgie has a corner table in Café Cantrip, a mug of hot chocolate bigger than both her hands, and Ember sitting up against the sugar bowl.")),
    GE(`"Jessica brought me on the cart. She's in the dress shop." She checks the clock over the counter. "She said twenty minutes. That was an hour and forty minutes ago. Jessica says a lady is never in a hurry."`),
    LEARN("jessica_x_town_with_georgie", "jessica_8"),
    GE(`"Thandi wrote it in the book: 'Café, with J. Montclair.'" Quietly delighted. "I've never been in the book with somebody before."`),
    { choice: [
      OPT(`"Have you been to the card shop yet?"`, [
        GE(`"The Sleeve & Binder. Yes." Her eyes go bright. "They have sleeves with dragons on. Green ones. I bought two packets with my own money, and one is for Ember, even though he can't play."`),
        LEARN("georgie_like_7"),
        AFF("georgie", 1, "Asked about dragons"),
        NOTE("georgie", "Bought green dragon sleeves at the Sleeve & Binder; one packet is for Ember.")]),
      OPT(`"Want some company until she's back?"`, [
        N("You sit. For a while she says nothing, and neither do you; it is one of the more comfortable silences of the week."),
        GE(`"…That was nice. You didn't ask me anything about being good."`),
        LEARN("georgie_like_1"),
        AFF("georgie", 2, "Just sat with her")])
    ] },
    { jump: "done" },
    { label: "sun" },
    GE(`"Yesterday Jessica took me to town. She tried on eleven hats and bought none of them, and then she bought one for me." She touches the brim of a straw sun hat, far too big.`),
    LEARN("jessica_x_town_with_georgie"),
    GE(`"It's for the beach. I'm going this afternoon, with Pippa." A small, serious nod. "I've packed Ember a towel."`),
    LEARN("georgie_x_beach_with_pippa"),
    { label: "done" }
  ],
  again: [GE(`"It's my second hot chocolate." A careful sip. "I think that's allowed."`, { when: (s) => s.day === 6 }), GE(`"The hat has a ribbon. I didn't know it had a ribbon until this morning."`, { when: (s) => s.day !== 6 })]
});

TALK("georgie", "beach", {
  main: [
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1050, N("Under a sun hat that is far too big for her, Georgie sits cross-legged at a towel table weighted with shells, Ember in the shade of a bucket. An upper-year opposite her is losing, cheerfully, for the third time.")),
    GE(`"Pippa says it's allowed to win at the beach, because it isn't a tournament." She considers this. "So I'm allowed."`),
    LEARN("georgie_x_beach_with_pippa"),
    GE(`"That was a fourth-year. He laughed when I won. It was a nice laugh." Then, much smaller: "Sorry." Not to you; to the fourth-year's back, already halfway to the water.`),
    LEARN("georgie_habit"),
    { choice: [
      OPT(`"Walk me through that last turn."`, [
        GE(`"Oh. Yes." The hesitation goes right out of her. "He had two Heroes up and one answer in hand. I made him spend the answer on the egg, so the dragon was free. Then it was over."`),
        GE(`"Nobody asks how. They only ask how old I am."`),
        LEARN("georgie_like_5", "georgie_dislike_1"),
        AFF("georgie", 2, "Asked her to explain a line of play")]),
      OPT(`"Your nose is going pink."`, [
        GE(`"Pippa put the cream on. Ember's fine; he's in the shade." She pulls the hat down a little further, solemn. "Dragons don't burn. It's a known fact."`)])
    ] }
  ],
  again: [GE(`"Another one wants a game." She looks almost happy about it. "A lifeguard. She says I'm not allowed to beat her in her own cove."`)]
});

TALK("georgie", "week2", {
  main: [
    GE(`"It's printed now. A whole sheet. Zeynep gave me one." She has it folded into a very small square. "I'm sixty-four."`),
    LEARN("georgie_x_week1"),
    GE(`"I said sorry to a fourth-year and a third-year and two second-years." A pause. "Branden says I'm doing it on purpose. I don't know how you'd do it on purpose."`),
    LEARN("georgie_habit"),
    { choice: [
      OPT(`"Will you send the sheet home?"`, [
        IF(AFFV("georgie", 5), GE(`"To my dad. He's an engineer on the long ferries up north. He calls on Thursdays, if the ship's near a mast." She smooths the little square on her knee. "I count the days."`)),
        IF(AFFV("georgie", 5), NOTE("georgie", "Her father is an engineer on the long northern ferry routes. He calls on Thursdays; she counts the days.")),
        Object.assign(LEARN("georgie_6"), { when: AFFV("georgie", 5) }),
        IF(AFFV("georgie", 5), AFF("georgie", 1, "Asked about home")),
        IF((s) => !AFFV("georgie", 5)(s), GE(`"Maybe." She folds it smaller still. "Somebody might like it."`))]),
      OPT(`"Sixty-four. Does the board still clatter for you?"`, [
        GE(`"Every time. I've stopped looking up." Then, with a flash of something small and fierce: "I haven't stopped listening."`),
        AFF("georgie", 1, "Talked to her normally about it")])
    ] }
  ],
  again: [GE(`"Sixty-four." She says it the way other people say a phone number they are trying to keep. "Maybe sixty-three on Thursday."`)]
});

TODPASS("georgie", [
  GE(`"Fiona sent me a letter. To say I couldn't come to her fire, very nicely. It had a wax seal." She has, clearly, kept it. "I've never been not-invited so nicely before."`),
  NOTE("georgie", "Kept the wax-sealed letter in which Fiona told her, kindly, that she could not come to Truth or Dare."), LEARN("georgie_x_fiona_letter"), FEEL("georgie", "fiona", 1, "Not-invited her very nicely, by sealed letter")
]);

// ══════════════════════ JESSICA ══════════════════════
TALK("jessica", "evening1", {
  main: [
    N("Jessica Montclair sits on a cabana chair at the edge of the terrace in an evening dress the color of claret, reading a fourteen-year-old's grammar exercises with a gold pencil and the gravity of a magistrate."),
    JE(`"Mr. Vance. Good evening. I am checking Georgie's past tenses. She makes the same mistake every time, beautifully, and I have not the heart to tell her it is the same one."`),
    LEARN("jessica_3"),
    JE(`"Supper in the Tower is served at seven by a man named Aldous, who pours your water as if it were a confession." A slight lift of the brows. "And yours? I hear the Commons eat at one table, with shouting."`),
    { choice: [
      OPT(`"Come down one evening and see for yourself."`, [
        JE(`"An invitation." She considers it the way she would consider a brooch. "Name a day and a time, Mr. Vance, and I shall consider it properly. Casual offers I only ever forget."`),
        AFF("jessica", 1, "Very nearly invited me properly"),
        NOTE("jessica", "Likes to be invited properly: a day, a time, a plan."), LEARN("jessica_like_1")]),
      OPT(`"That's a lovely brooch."`, [
        JE(`"This is Clémence." She touches the little enamel bird at her collar. "She has been to the opera nineteen times and fallen asleep at every one. Thank you for asking after her."`),
        AFF("jessica", 1, "Noticed Clémence"),
        NOTE("jessica", "Every piece of her jewelry has a name. The enamel bird brooch is Clémence, who sleeps through operas."), LEARN("jessica_6")]),
      OPT(`"Two and one. Congratulations."`, [
        JE(`"Respectable." The word is perfectly pleasant, and quite cold at the edges. "It is what I was sent here to be. I am considering whether to be anything else."`), LEARN("jessica_x_placement", "jessica_x_respectable")])
    ] }
  ],
  again: [JE(`"Thirty-one mistakes, Mr. Vance. All the same one. I have drawn her a little chart."`)]
});

TALK("jessica", "day2", {
  main: [
    JE(`"A hundred and seventeen." She says the number as if it were somebody else's address. "In the middle, which is precisely where nobody looks. I find I don't mind it as much as I was raised to."`),
    JE(`"Georgie's flap went first this morning. The whole Quad turned to look, and she stepped behind me." A small, private smile. "I have never before been chosen as the thing to hide behind. I was honored."`),
    LEARN("georgie_x_hides_behind_jessica", "georgie_x_stared_at"),
    { choice: [
      OPT(`"Anything from orientation worth keeping?"`, [
        JE(`"Ms. Laurent. She said composure on camera is a profession, not a temperament." She writes nothing down; she simply looks as if she has. "I had always been told it was a duty."`),
        NOTE("jessica", "Took Ms. Laurent's line to heart: composure on camera is a profession."), LEARN("jessica_x_composure")]),
      OPT(`"You made a good wall."`, [
        JE(`"How lovely." It is, unmistakably, the amused one of its meanings. "No one has ever called me a wall. I shall have it engraved."`),
        LEARN("jessica_habit"),
        AFF("jessica", 1, "Called me a good wall")])
    ] }
  ],
  again: [JE(`"Mr. Vance. You will forgive me; I am writing a letter, and the lady it is for reads every word for tone."`)]
});

TALK("jessica", "classes", {
  main: [
    JE(`"Casting and Media. Ms. Laurent sat Miss Solberg and me side by side at the commentary desk, which I suspect was an experiment."`),
    JE(`"Miss Solberg announced the register. With feeling. I laughed in public, and I have not done that since I was eleven."`),
    NOTE("jessica", "Shares the commentary desk with Marit Solberg, who makes her laugh in public."),
    LEARN("jessica_x_desk_with_marit"),
    FEEL("jessica", "marit", 1, "Made her laugh in public at the commentary desk"),
    { choice: [
      OPT(`"What does a commentator actually need?"`, [
        JE(`"To say the thing that happened, and then be quiet." A glance toward the nearest loudspeaker. "Our second-year with the 'unbelievable' has not yet mastered the second part."`),
        LEARN("jessica_like_4"),
        AFF("jessica", 1, "Asked my opinion on something serious")]),
      OPT(`"I'd watch the two of you."`, [
        JE(`"You would watch Miss Solberg. Everybody does." Not unkind; accurate. "I should like to be the one people notice they had been listening to."`), LEARN("jessica_x_be_listened_to")])
    ] }
  ],
  again: [JE(`"Ms. Laurent says my vowels are 'expensive'. I am to make them cheaper by Friday."`)]
});

TALK("jessica", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Jessica stands at the edge of the Top Deck's stall, where a cat-eared headset is being waved at passers-by like a net.")),
    JE(`"Miss Calloway has offered me a segment. 'Five minutes of you being posh about the ladder' was the proposal. I declined." The faintest smile. "She is treating my refusal as an opening offer."`),
    LEARN("bex_x_wants_jessica"),
    { choice: [
      OPT(`"Take it. You'd be good."`, [
        JE(`"I should be very good." Simply. "That is the difficulty. One should never be very good at a thing one was only doing to be polite."`),
        AFF("jessica", 1, "Took me seriously")]),
      OPT(`"Make her ask properly."`, [
        JE(`"Mr. Vance." Something warms at once. "You have been listening. A time, a place and a reason. If she comes with all three, I shall say yes."`),
        LEARN("jessica_like_1"),
        AFF("jessica", 1, "Remembered how I like to be asked")])
    ] }
  ],
  again: [JE(`"She has come back twice, with a time and a place. The reason still needs work."`)]
});

TALK("jessica", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Jessica has been given a folding chair at the very edge of the firelight, somebody's idea of a throne. She holds a toasting stick at arm's length, as if it might be introduced to her.")),
    JE(`"I have never held a skewer, Mr. Vance. I have been handed a great many things on sticks, at receptions. Never one that I was expected to cook."`),
    JE(`"The talking shell goes round at nine. Whoever holds it may say one true thing." She regards the dark water. "I am deciding whether I am the kind of person who holds it."`),
    { choice: [
      OPT(`"Hold it. I'll listen."`, [
        JE(`"…You will, too. I can tell." She turns the stick a little toward the fire. "Very well. If the shell comes my way, I shall not pass it on."`),
        AFF("jessica", 1, "Said he would listen"),
        NOTE("jessica", "At the Bonfire Mixer she decided to hold the talking shell, if it came her way.")]),
      OPT("Show her how to toast it.", [
        N("You turn her wrist an inch toward the embers. The marshmallow goes gold, then brown, and does not catch."),
        JE(`"Oh." Real surprise. "It is quite good. I shall not tell my mother."`),
        AFF("jessica", 1, "Taught me the marshmallow")])
    ] },
    { jump: "done" },
    { label: "after" },
    JE(`"I went down to the cove last night for the bonfire. I have sand in a shoe and smoke in my hair, and Georgie says I smell like a campsite."`),
    JE(`"I held the talking shell, in the end, for nearly a minute." A small pause. "I said that I like being asked. Nobody laughed. I had prepared for somebody to laugh."`),
    LEARN("jessica_x_held_shell"),
    { label: "done" }
  ],
  again: [JE(`"The fire, Mr. Vance, is quite unrepentant. Like the loudspeaker."`)]
});

TALK("jessica", "town", {
  main: [
    { when: (s) => s.day === 6 && s.minutes >= 1080, jump: "market" },
    { when: (s) => s.day !== 6, jump: "sun" },
    JE(`"Georgie is in the café with a hot chocolate and a book. I am in here with a decision." Through the boutique window a hat on a stand looks back at her. "I have tried on eleven. I shall buy none of them, and then one for her."`),
    LEARN("jessica_x_town_with_georgie"),
    JE(`"Tonight I have planned the Night Market. Lanterns at six, the last cart at half past nine. I have it written on a card." She shows you the card. It is engraved.`),
    LEARN("jessica_2"),
    { jump: "done" },
    { label: "market" },
    IF((s) => s.minutes >= 1110 && s.minutes < 1290, N("Lanterns hang in strings over the old customs yard. Jessica stands beneath them with a small card in her gloved hand: a timetable, in her own writing.")),
    JE(`"I planned this one. Lanterns at six, skewers at seven, Madame Oru's tent at eight, the last cart at half past nine." She consults the card. "Everything has gone to plan except the skewers, which went to Mr. Beaumont-Lyle."`),
    NOTE("jessica", "Plans outings with the care other people give to deck lists: the times written on a card."),
    LEARN("jessica_2"),
    { choice: [
      OPT(`"Room in the plan for one more?"`, [
        JE(`"Next time, ask by Thursday." But she tilts the card so that you can read it. "Tonight you may have the fortune tent. I was not going to go in. I dislike being told things by strangers."`),
        LEARN("jessica_like_1"),
        AFF("jessica", 1, "Asked to join the plan")]),
      OPT(`"Who's Madame Oru?"`, [
        JE(`"She reads your own deck back to you, for five credits." A pause. "I'm told she is never wrong and never clear. I know several people like that, and none of them charge."`)])
    ] },
    { jump: "done" },
    { label: "sun" },
    JE(`"Yesterday I tried on eleven hats and bought one, for Georgie. She wore it to bed. Thandi had to be told that it was permitted."`),
    LEARN("jessica_x_town_with_georgie"),
    { label: "done" }
  ],
  again: [JE(`"The plan, Mr. Vance, is holding."`)]
});

TALK("jessica", "beach", {
  main: [
    JE(`"The cove is having its beach day. I sent my regards by Georgie, in a very large hat."`),
    JE(`"Sand gets into the clasp of a bracelet and stays for a fortnight. I have lost an afternoon to sand before." A small shrug of one shoulder. "I am told I should lose one again sometime. On purpose."`),
    { choice: [
      OPT(`"Next time I'll come and fetch you. With a time and a place."`, [
        JE(`"And a towel." Dry. "And a chair. Then we shall see."`),
        AFF("jessica", 1, "Offered to fetch me properly")]),
      OPT(`"Georgie's winning down there."`, [
        JE(`"Of course she is." Fondly, entirely without surprise. "Did anyone put cream on her nose?"`),
        N("You tell her Pippa did."),
        TELL("jessica", "georgie_x_beach_with_pippa"),
        JE(`"Good. Then I may stop thinking about it." She will not.`)])
    ] }
  ],
  again: [JE(`"Good afternoon, Mr. Vance. You have sand on your shoe. I mention it only so that you know I noticed."`)]
});

TALK("jessica", "week2", {
  main: [
    JE(`"The printed sheet." She has a copy folded into her book like a pressed flower. "I have moved nine places this week and told nobody. You are the first, which I suppose makes it news."`),
    LEARN("jessica_x_week1_rise"),
    JE(`"I lose gracefully, Mr. Vance. I was trained to. It turns out that I do not lose very often, and nobody trained me for that at all."`),
    NOTE("jessica", "Loses gracefully, and far less often than her rank suggests."),
    LEARN("jessica_5"),
    { choice: [
      OPT(`"Nine places. You should celebrate."`, [
        JE(`"With what, a parade?" Amused. "I shall have a cup of tea at precisely the correct temperature. It is the most dissolute thing I know how to do."`)]),
      OPT(`"Why tell nobody?"`, [
        JE(`"Because it is nobody's business but the ladder's, and the ladder is very discreet." A pause. "And because if I am going to be watched, I should like it to be for something I chose."`),
        AFF("jessica", 1, "Asked why"),
        NOTE("jessica", "Would rather be watched for something she chose than for what she was sent here to be."), LEARN("jessica_x_respectable")])
    ] }
  ],
  again: [JE(`"Mr. Vance. Still nine places. I have checked twice, which is once more than is dignified."`)]
});

// Jessica war im Kreis: der Abend aus ihrer Sicht
TALK("jessica", "tod", {
  main: [
    { when: F("tod_ashton_betrayed"), jump: "ash" },
    { when: F("tod_jessica_sand"), jump: "sand" },
    { when: F("tod_pried_jessica"), jump: "pried" },
    { when: F("tod_asked_jessica"), jump: "asked" },
    JE(`"Agathe has gone back in her casket. She enjoyed the funeral." A glance at you. "Fiona's fire, I mean. It was very nearly one."`),
    { jump: "home" },
    { label: "ash" },
    JE(`"That was unkind of you, Mr. Vance, and of the evening." Quite level. "He has not mentioned it once since. That is how I know."`),
    { jump: "home" },
    { label: "sand" },
    JE(`"I still have sand in my shoes from the fire, Mr. Vance. I have decided to keep it."`),
    JE(`"Silk recovers, I am told. I had not known that I did."`),
    { jump: "home" },
    { label: "pried" },
    JE(`"Mr. Vance." A courtesy, exactly measured. "I enjoyed the fire. I enjoyed some of the questions." Nothing else; it is enough.`),
    { jump: "home" },
    { label: "asked" },
    JE(`"I read the financial pages this morning, as I told you I would have. They were a day late and very dull. I kept thinking about the wax seal."`),
    { label: "home" },
    JE(`"We came up the hill at twenty to one. Miss Brandt was at the top of the Tower stairs with her book open. She wrote something down, very small."`), LEARN("jessica_x_late_from_tod", "anni_1")
  ],
  again: [JE(`"Agathe sends her regards, Mr. Vance. She has asked to go to the next one."`)]
});

// ══════════════════════ ANNI ══════════════════════
TALK("anni", "post_placement", {
  main: [
    N("In the reference section of the library, Anni has a rule booklet open beside an older copy of the same booklet, and is comparing them line by line with the tip of her red pen."),
    LEARN("anni_4"),
    AN(`"One and two." Before you can ask. "My dogs performed adequately. I did not. I hesitated over a ruling I knew, in my own game, which is not an infraction but ought to be."`),
    LEARN("anni_x_placement"),
    AN(`"This edition has moved a paragraph. Four-two used to be four-three. Nobody announced it. Somebody always ought to announce it."`),
    NOTE("anni", "Files her rule booklets by edition, and knows what changed in each."),
    { choice: [
      OPT(`"Did you ask Ms. Kirishima your question?"`, [
        AN(`"Afterwards. She was not busy." The flush starts at the collar. "I asked whether a penalty is a punishment. She said: 'A penalty is information.' Four words. I have been thinking about them for an hour."`),
        LEARN("anni_x_penalty_is_information"),
        AFF("anni", 1, "Remembered my question"),
        NOTE("anni", "Asked Ms. Kirishima whether a penalty is a punishment. The answer: 'A penalty is information.'")]),
      OPT(`"One and two isn't bad for a judge."`, [
        AN(`"It is not bad for a judge. It is not good for a player. Today I am both." She closes the older booklet. "Tomorrow I intend to be mainly a judge."`)])
    ] }
  ],
  again: [AN(`"Paragraph four-two. Formerly four-three." She does not look up. "I am telling you so that somebody knows."`)]
});

TALK("anni", "evening1", {
  main: [
    N("Anni stands at the Tower's great glass doors with her heels together, a sheet of paper in one hand and a roll of tape in the other, waiting for the doors to finish being in the way."),
    AN(`"Lights-out on the first-year floor: half past ten." She tapes the sheet to the inside of the glass, exactly level. "It was not posted. Now it is posted. I walk the corridor at ten."`),
    LEARN("anni_1"),
    AN(`"Supper was at seven. I had eaten earlier." Quickly, the way a person says a thing she has said before.`),
    LEARN("anni_10"),
    { choice: [
      OPT(`"Need a hand with the tape?"`, [
        N("You hold the corner. She smooths the tape down along all four edges, twice."),
        AN(`"Thank you." A pause. "Four people on this floor have already asked me whether I am a prefect. I am not. Nobody asked me to be. That is not the same as nobody needing one."`),
        AFF("anni", 1, "Held the corner"),
        NOTE("anni", "Has appointed herself monitor of the Spectral first-year floor, and walks the corridor at ten each night.")]),
      OPT(`"Half past ten? On the first night?"`, [
        AN(`"Especially on the first night." Crisp. "On the first night people decide what kind of floor it is going to be. Somebody has to decide it on purpose."`)])
    ] }
  ],
  again: [AN(`"The sheet is still level. I checked."`)]
});

TALK("anni", "day2", {
  main: [
    AN(`"A hundred and twenty-nine. Provisional." She has written it at the top of a fresh page. "Challenges within twenty places. I have drawn a line at a hundred and nine and another at the bottom. I shall stay within the lines."`),
    AN(`"At orientation the Charter was read aloud. I followed in my own copy." A beat. "There is a misprint on page nine. I have informed the council, in writing."`),
    LEARN("anni_x_charter_misprint"),
    { choice: [
      OPT(`"What's the misprint?"`, [
        AN(`"'Shall' for 'may'." She watches to see whether you understand how serious that is. You do your best. "It turns a permission into a duty. Somebody could be penalized for not doing a thing they were only allowed to do."`),
        AFF("anni", 1, "Took the misprint seriously")]),
      OPT(`"Does anyone read page nine?"`, [
        AN(`"Now two of us do." Not quite a joke. Very nearly.`)])
    ] }
  ],
  again: [AN(`"The council has acknowledged receipt." She seems more pleased by this than by her rank.`)]
});

TALK("anni", "classes", {
  main: [
    AN(`"Lore and History. Professor Ashdown asked who could date the first organized tournament without looking at the slide. Two hands went up. Mine and Miss Al-Sayed's."`),
    AN(`"She asks what a rule is for. I ask where it is written. We have agreed to check each other's calls." The red pen clicks once. "It is going to be a very long year. I am looking forward to it."`),
    NOTE("anni", "Rivals with Noor, the other judge of the year: they check each other's calls."),
    LEARN("anni_x_noor_calls"),
    REL("anni", "noor"),
    { choice: [
      OPT(`"Which of you won?"`, [
        AN(`"Nobody 'won'. It is a date, not a duel." The flush, faintly. "…Professor Ashdown said mine was more precise and hers more useful. I am still deciding which I would rather have been told."`),
        AFF("anni", 1, "Asked how it went")]),
      OPT(`"Sounds like you've found a friend."`, [
        AN(`"A colleague." Instantly. Then, after a moment, as if checking the paragraph: "It is possible to have both."`)])
    ] }
  ],
  again: [AN(`"The first organized tournament: thirty years ago this spring. To the month." She seems to have been waiting to say it to someone.`)]
});

TALK("anni", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("The Judge Circle's stall is the tidiest on the Quad: one table, one sign, one sign-up sheet in a plastic sleeve. Anni has signed it first, on the top line, and now guards it from rain that is not falling.")),
    AN(`"Mondays, seven o'clock, Seminar Room 2B. 'Bring a ruling you got wrong.'" She reads the sign aloud like a summons. "I have several candidates. That is itself a finding."`),
    LEARN("anni_x_judge_circle"),
    { choice: [
      OPT(`"Bring the one from the ferry."`, [
        AN(`"Which one from the —" She stops. The flush climbs from the collar to the ears. "…I miscounted the collars. By one. It was you, without a jacket. I had not decided whether you counted."`),
        AFF("anni", 1, "Remembered the ferry"),
        NOTE("anni", "Miscounted the collars on the ferry by one: you, without a jacket."), LEARN("anni_x_collar_count"), TELL("anni", "rowan_x_no_jacket")],
        { when: (s) => !!(s.scenesDone && s.scenesDone["ferry_anni"]) }),   // setzt voraus, dass Rowan Anni an Bord beim Zählen erlebt hat
      OPT(`"Joining anything else?"`, [
        AN(`"No." Then, more precisely: "The theater has asked for a prompter. Someone who knows every line and says nothing until it is needed." She looks at the theater stall, and then very firmly away. "I am considering it."`), LEARN("anni_x_prompter")])
    ] }
  ],
  again: [AN(`"Fourteen names on the sheet. Two are illegible. I have written the legible version underneath, in pencil, in case."`)]
});

TALK("anni", "bonfire", {
  main: [
    AN(`"Eleven residents of this tower signed out to the cove for the bonfire." She has a page for it. "Nine were back by half past ten. I have the other two names."`),
    LEARN("anni_x_keeps_count"),
    AN(`"I am not reporting them. I am telling you." She closes the book. "There is a difference, and I should like somebody on this island to know it."`),
    LEARN("anni_2"),
    { choice: [
      OPT(`"Who were the two?"`, [
        AN(`"That is precisely the kind of question that turns a list into gossip." Calmly. "Ask me something else."`)]),
      OPT(`"Why not report them?"`, [
        AN(`"Because they were seeing a first-year from the Commons home first, and that is not in any paragraph." The pen clicks once. "It ought to be. As an exception."`),
        LEARN("anni_2"),
        AFF("anni", 1, "Asked why, not who"),
        NOTE("anni", "Some people she only tells, and does not write up.")])
    ] }
  ],
  again: [AN(`"Two names. Still not reported. Still telling."`)]
});

TALK("anni", "town", {
  main: [
    { when: (s) => !(s.day === 6 && s.minutes >= 1080), jump: "day" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1290, N("At the edge of the Night Market, where the lanterns give out, Anni stands with her book under her arm and watches the clock on the old customs house.")),
    AN(`"The last cart is at half past nine. Seven residents of the Tower are still in this yard. I am not here to collect them." A pause. "I am here in case they need collecting."`),
    LEARN("anni_x_keeps_count"),
    { choice: [
      OPT("Offer her a skewer from the next stall.", [
        AN(`"I ate earlier. Thank you." A shade too quickly. She looks at the lanterns instead.`), LEARN("anni_10")]),
      OPT("Just stand with her and watch the lanterns.", [
        N("You stand with her at the edge of the light. Neither of you says anything about anything. After a while her shoulders come down from where she keeps them."),
        AN(`"…They're paper. I thought they would be glass." She sounds almost pleased to have been wrong.`),
        AFF("anni", 1, "Stayed and watched the lanterns"),
        NOTE("anni", "At the Night Market she watched the lanterns with you instead of the clock, for a little while.")])
    ] },
    { jump: "done" },
    { label: "day" },
    AN(`"The cart register. Somebody has to keep it on a Saturday." She shows you a column of times. "Three people have signed out to 'town' and one to 'elsewhere'. Elsewhere is not a destination."`),
    LEARN("anni_x_cart_register"),
    AN(`"I have asked him to amend it. He has amended it to 'elsewhere, town'." A long breath through the nose. "It is progress."`),
    { label: "done" }
  ],
  again: [AN(`"Twenty-six minutes past. Four minutes to the cart. I shall be on it."`, { when: (s) => s.day === 6 && s.minutes >= 1080 }), AN(`"'Elsewhere, town.'" She has not forgiven it.`, { when: (s) => !(s.day === 6 && s.minutes >= 1080) })]
});

TALK("anni", "beach", {
  main: [
    AN(`"Beach day." She says it as if it were a weather warning. "Sunburn is not an infraction. It ought, at least, to be a caution."`),
    AN(`"Miss Santa signed out for it with Miss Lund, two towels and a hat. I inspected the hat. It was adequate."`),
    LEARN("georgie_x_beach_with_pippa", "anni_6"),
    { choice: [
      OPT(`"Do you ever take a day off?"`, [
        AN(`"Sunday is a day off." She looks down at the open register. "This is what I do on it." The flush, very faint. "It is restful, to know where everyone is."`),
        AFF("anni", 1, "Asked about her Sunday"),
        NOTE("anni", "Finds it restful to know where everyone is."), LEARN("anni_x_keeps_count")]),
      OPT(`"You could come down to the cove."`, [
        AN(`"I could." A pause with a paragraph number in it. "I won't. But I have noted that I could."`)])
    ] }
  ],
  again: [AN(`"Two towels, one hat, one Miss Santa. All accounted for."`)]
});

TALK("anni", "week2", {
  main: [
    AN(`"The first sheet is printed. I have moved four places. Up." She shows you the line, very neatly underscored.`),
    LEARN("anni_x_week1_rise"),
    IF((s) => s.day === 8 && s.minutes < 1140, AN(`"The Judge Circle meets for the first time tonight, at seven. I am bringing a ruling I got wrong. I have chosen the most embarrassing one. It seemed only fair."`)),
    Object.assign(LEARN("anni_x_judge_circle"), { when: (s) => s.day === 8 && s.minutes < 1140 }),
    IF((s) => !(s.day === 8 && s.minutes < 1140), AN(`"The Judge Circle met on Monday. Miss Al-Sayed chaired. Ms. Kirishima sat at the back and said nothing for an hour and three-quarters, which I am told is a compliment."`)),
    Object.assign(LEARN("anni_x_judge_circle"), { when: (s) => !(s.day === 8 && s.minutes < 1140) }),
    { choice: [
      OPT(`"Four places. Well played."`, [
        AN(`"Well judged. I played adequately." Then, after a moment, perfectly seriously: "Thank you."`),
        AFF("anni", 1, "Said well played")]),
      OPT(`"Do you ever get one wrong?"`, [
        AN(`"Yes." At once. "That is what the Circle is for. A judge who has never been wrong is only a judge who has never been checked."`),
        NOTE("anni", "'A judge who has never been wrong is only a judge who has never been checked.'"), LEARN("anni_x_never_checked")])
    ] }
  ],
  again: [AN(`"Four places up. I have mentioned it to nobody but you, the ledger, Ms. Kirishima and my father, by letter."`)]
});

TODPASS("anni", [
  AN(`"Two residents of the Tower came up the hill at twenty to one." She has it on a page. "Mr. Beaumont-Lyle and Miss Montclair. Their shoes were full of sand."`),
  LEARN("jessica_x_late_from_tod"),
  AN(`"It is in the book." A pause. "I wrote it smaller than usual."`)
]);

// ══════════════════════ ASHTON ══════════════════════
TALK("ashton", "evening1", {
  main: [
    N("On the Spectral terrace the pool is lit from below, a long slab of green light above a two-hundred-foot drop. Ashton stands at its edge with a rose and nobody to give it to, which he appears to find restful."),
    AS(`"Vance! Come and look at the sea. It's been doing that all evening and nobody's applauded."`),
    LEARN("ashton_1"),
    AS(`"Supper upstairs was seven courses, and not one of them had a story in it." He turns the rose. "Yours had shouting, I hear. It sounded like the good sort."`),
    { choice: [
      OPT(`"Did you say your eleven words?"`, [
        AS(`"Not yet." The drawl thins. "She was at the next table all evening, and the next table is a very long way, Vance. Further than the Commons."`),
        AFF("ashton", 1, "Asked, and kept it between us")], { when: NOTEHAS("ashton", /eleven words/) }),
      OPT(`"One and two. Still in love with the dull game?"`, [
        AS(`"Desperately." A real grin. "I looked at the cards the whole time. I hardly recognized myself. I shall have to do it again to make sure it wasn't a fluke."`), LEARN("ashton_x_placement")]),
      OPT("Leave him to the sea.", [N("He raises the rose to you, like a glass. The sea goes on, unapplauded.")])
    ] }
  ],
  again: [AS(`"The sea's still at it, Vance. Somebody really ought to say something."`)]
});

TALK("ashton", "day2", {
  main: [
    AS(`"A hundred and thirty-three. That isn't a rank, Vance, it's an address." He seems delighted. "Somewhere in the hills, with a very good pub."`),
    AS(`"There's a lifeguard at the pool, from Rare Hall, who laughed at my rose. Laughed! Out loud, in the water." He looks genuinely moved. "I've asked her to dinner. She said she'd think about it while she did forty lengths."`),
    NOTE("ashton", "On his second day he asked the Rare Hall lifeguard to dinner; she laughed at his rose."),
    LEARN("ashton_x_asked_sunny"),
    { choice: [
      OPT(`"Forty lengths is a long time to think."`, [
        AS(`"She thinks very fast. That's the alarming part."`)]),
      OPT(`"Do you ever not have a rose?"`, [
        AS(`"Once, for an afternoon. I felt like an actor who's forgotten his only prop." A beat. "I spoke very plainly that afternoon. It was dreadful."`),
        AFF("ashton", 1, "Teased me properly")])
    ] }
  ],
  again: [AS(`"Still an address, Vance. I've had worse ones."`)]
});

TALK("ashton", "classes", {
  main: [
    AS(`"Lore and History. Professor Ashdown says history is only old replays with the commentary missing. Well, I've watched the replays." A modest bow. "Yours included, Vance. Twice."`),
    AS(`"Your opener against Prospero_GG last spring. You held the storm for three turns and he never saw it coming." He lowers his voice. "Don't tell Magnus I've watched it. He'd want my notes."`),
    NOTE("ashton", "Has watched replays of almost everyone in the year, and remembers their openers."),
    LEARN("ashton_4", "magnus_1"),
    TELL("ashton", "rowan_x_online_handle"),
    { choice: [
      OPT(`"I've watched some of yours, too."`, [
        AS(`"Have you!" Enchanted, and for a second entirely unguarded. "Then you know about the Pollution turn. Nobody ever mentions the Pollution turn."`),
        LEARN("ashton_like_2"),
        AFF("ashton", 2, "Had watched my replays")]),
      OPT(`"That's a little creepy, Ashton."`, [
        AS(`"It's research, darling. Creepy is remembering the openers of people you haven't played yet." A pause. "…I do that too. Never mind."`)])
    ] }
  ],
  again: [AS(`"Turn three, Vance. I'm still thinking about turn three."`)]
});

TALK("ashton", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the theater stall Ashton has been handed a script, and holds it the way he holds roses: for effect, with the thorns already off.")),
    AS(`"I've joined the Little Theater. Purely for the lighting. Everybody looks better under a gel." He fans himself with the script. "And they're short of a lead who doesn't mind being upstaged."`),
    LEARN("ashton_x_clubs"),
    AS(`"Somebody at this stall says I'm 'structurally a villain'. I've decided to take it as a compliment to my cheekbones."`),
    { choice: [
      OPT(`"What's the play?"`, [
        AS(`"Something with a duel at the end, a letter nobody reads in time, and a man who says the wrong thing beautifully." A small, crooked pause. "I'm told I won't need much rehearsal."`),
        AFF("ashton", 1, "Asked about the play")]),
      OPT(`"You'll make a wonderful villain."`, [
        AS(`"I'd make a wonderful anything with a cape. Villains simply get the better exits."`)])
    ] }
  ],
  again: [AS(`"Rehearsals are on Thursdays. I intend to be late to every one, in costume."`)]
});

TALK("ashton", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Ashton has come to the Commons bonfire in a cream jacket, which is a decision, and stands well back from the sparks with a rose behind his ear, handing out compliments like canapés.")),
    AS(`"Vance! I've been introduced to a marshmallow. It went badly for both of us." He gestures at the fire. "Somebody's grandmother's recipe on a stick, and I mean that as the highest praise."`),
    AS(`"The talking shell goes round at nine. Whoever holds it says one true thing." He considers his rose. "I've been passed it at parties like this before. I said something charming every time. I wonder whether that counts."`),
    { choice: [
      OPT(`"Say something true this time."`, [
        AS(`"Dangerous advice, Vance." But he takes the rose from behind his ear and turns it over, as if looking for the thorns he removed. "…All right. If it comes round. Don't watch."`),
        AFF("ashton", 1, "Dared me to be honest"),
        NOTE("ashton", "At the Bonfire Mixer he meant to say one true thing with the talking shell.")]),
      OPT(`"Where's your lifeguard?"`, [
        AS(`"Over there, being cheerful at somebody else." He watches for a second too long. "We're having a very modern week."`)])
    ] },
    { jump: "done" },
    { label: "after" },
    AS(`"Last night I wore cream to a bonfire, Vance. I should like that remembered as courage."`),
    AS(`"I held the shell. I said I've never once been the one who was left." He smiles, very brightly. "Everybody laughed. It's a gift."`),
    LEARN("ashton_x_shell_truth", "ashton_7"),
    { label: "done" }
  ],
  again: [AS(`"The jacket survived. I'm less sure about me."`)]
});

TALK("ashton", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    AS(`"I was single by a quarter past nine this morning, Vance. Mid-length. She was doing butterfly, which I thought unnecessary." A gallant sigh. "She laughed. We parted as equals."`),
    NOTE("ashton", "Sunny Aldane ended it with him on Saturday morning, mid-swim, with a laugh. He says they 'parted as equals'."),
    LEARN("ashton_x_sunny_ended"),
    REL("ashton", "sunny"),
    AS(`"So naturally I've come to town for roses. The boutique keeps a standing order for me. I de-thorn them myself, with this." A little silver knife, very sharp, very clean.`),
    LEARN("ashton_1", "ashton_2"),
    { choice: [
      OPT(`"You just tipped her more than the roses cost."`, [
        AS(`"Did I?" He looks at his own hand as if it belonged to an uncle. "Money I didn't earn behaves very strangely in my pockets, Vance. It keeps trying to leave."`),
        AFF("ashton", 1, "Teased me with wit"),
        NOTE("ashton", "Tips absurdly, with money he did not have to earn."), LEARN("ashton_5")]),
      OPT(`"Are you actually all right?"`, [
        AS(`"Vance." The drawl stops. "…Yes. Mostly. Five days is a very good length for a play." Then the smile comes back on like a light. "Matinees only."`),
        AFF("ashton", 1, "Asked properly")])
    ] },
    { jump: "done" },
    { label: "sun" },
    AS(`"Sunday. I've written to my sister. Clemmie's eleven, and she wants to know whether there are pirates here." A small, real smile. "I've told her there's one, and he's me."`),
    NOTE("ashton", "Writes to his little sister Clemmie every day, by hand."),
    LEARN("ashton_6"),
    { label: "done" }
  ],
  again: [AS(`"Eleven roses to go, Vance. The week is young."`)]
});

TALK("ashton", "beach", {
  main: [
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1020, N("Ashton has colonized a deck chair at the dry end of the cove, fully dressed, under a parasol he did not bring, at a careful distance from the sand.")),
    AS(`"I'm here for the volleyball, Vance. Somebody has to lose to Saoirse with dignity, and nobody else has the shoes for it."`),
    LEARN("ashton_dislike_5"),
    AS(`"The lifeguard waved at me. I waved back. We are tremendously civilized." He watches the water. "It's very irritating."`),
    { choice: [
      OPT(`"Take your shoes off. Just once."`, [
        AS(`"And walk in it?" Genuine horror; then consideration. "…To the waterline and back. If anybody photographs it, I shall deny it in court."`),
        AFF("ashton", 1, "Got me barefoot"),
        NOTE("ashton", "Walked to the waterline barefoot on Beach Day, under protest.")]),
      OPT(`"Mind if I take the other chair?"`, [
        AS(`"It's a free chair. That's what's so unnerving about the Commons, Vance. All the chairs are free." He pats it anyway.`),
        AFF("ashton", 1, "Sat with me")])
    ] }
  ],
  again: [AS(`"Still dry, Vance. A triumph of the will."`)]
});

TALK("ashton", "week2", {
  main: [
    AS(`"The first sheet's up. I've climbed eleven places by looking at the cards instead of my opponents." He looks genuinely aggrieved. "It works. I'm furious."`),
    LEARN("ashton_x_week1_rise"),
    IF((s) => s.day === 8, AS(`"Bex has me on her 'ones to watch' for tomorrow's show. I suspect it's a list of people she'd like to watch fall over."`)),
    IF((s) => s.day > 8, AS(`"Bex put me on 'ones to watch' on the stream. Then she added 'for comedy'. I've sent her a rose."`)),
    { choice: [
      OPT(`"Eleven places is real, Ashton."`, [
        AS(`"It is, isn't it?" Quietly. Then, recovering: "Don't tell anyone. I've a reputation for not trying, and it's taken years."`),
        AFF("ashton", 1, "Said it was real"),
        NOTE("ashton", "Is climbing the ladder by actually trying, and would rather nobody knew."), LEARN("ashton_x_secretly_trying")]),
      OPT(`"Did Jessica notice?"`, [
        AS(`"Miss Montclair notices everything and mentions nothing. It's her most devastating quality." A pause. "…She said 'well played'. Two words. I've been living on them since breakfast."`), LEARN("ashton_x_jessica_well_played"), FEEL("ashton", "jessica", 1, "She told him 'well played'")])
    ] }
  ],
  again: [AS(`"Still climbing, Vance. Don't look; it makes me self-conscious."`)]
});

// Ashton war im Kreis
TALK("ashton", "tod", {
  main: [
    { when: F("tod_ashton_betrayed"), jump: "cold" },
    { when: F("tod_named_ashton"), jump: "named" },
    { when: F("tod_dared_ashton"), jump: "dared" },
    { when: F("tod_asked_ashton"), jump: "asked" },
    AS(`"The Princess or the Vessel. I asked, and Miss Blackwood answered something else entirely, beautifully." He twirls the rose. "I shall ask again in spring."`),
    { jump: "home" },
    { label: "named" },
    AS(`"Vance. I've decided you picked me because of the fire. I was very near the fire." He was not. "I'm always very near the fire."`),
    { jump: "home" },
    { label: "dared" },
    AS(`"Last night I had to speak plainly, in public, without a single adjective. I'm told it's very good for a person." A delicate shudder. "I've had a lie-down."`),
    { jump: "home" },
    { label: "asked" },
    AS(`"You asked me a true thing at the fire, and I answered it. I've been checking all morning to see whether anything's fallen off."`),
    { label: "home" },
    AS(`"Miss Brandt was waiting at the top of the Tower stairs at twenty to one with her book open. She wrote me down in very small letters." He considers it. "I think it was a kindness."`),
    LEARN("jessica_x_late_from_tod"),
    { jump: "fin" },
    { label: "cold" },
    AS(`"Vance." Perfectly polite, and nothing else at all. "You have a remarkable memory. I wish, this morning, you had a worse one."`),
    { label: "fin" }
  ],
  again: [AS(`"Vance."`, { when: F("tod_ashton_betrayed") }), AS(`"I'm still recovering from honesty, Vance. It's a slow business."`, { when: NF("tod_ashton_betrayed") })]
});

// ══════════════════════ GIDEON ══════════════════════
TALK("gideon", "post_placement", {
  main: [
    N("Gideon Pryce stands at the foot of the great board on the Quad with his gloved hands folded, reading the hundred and six upper-year names as if checking them against a list of his own."),
    GI(`"Two and one, Mr. Vance. Tomorrow at a quarter to eight they put us up there, in a block at the bottom, in the order we finished. I like to know where the edges of a thing are before I stand in it."`),
    LEARN("gideon_x_placement"),
    GI((s) => `"You finished ` + RECW(s) + `. I have it written down." A glance at his inside pocket, where a small black notebook makes a square. "I write everything down. It saves asking twice."`),
    NOTE("gideon", "Keeps a small black notebook in his inside pocket and writes in it after conversations."),
    LEARN("gideon_8"),
    TELL("gideon", "rowan_x_placement_record"),
    IF(F("gideon_has_georgie_egg"), GI(`"Miss Santa's egg is in my deck box, by the way. In a sleeve of its own. I have not played it." A pause he seems not to have intended. "I find that I can't."`)),
    IF(F("gideon_has_georgie_egg"), NOTE("gideon", "Keeps Georgie's prismatic egg, won from you, in a sleeve of its own, and will not play it.")),
    Object.assign(LEARN("gideon_x_georgie_egg"), { when: F("gideon_has_georgie_egg") }),
    { choice: [
      OPT(`"Anything you'd like to know about the Commons?"`, [
        GI(`"Only where everyone sleeps, and who goes out after dark, and with whom." Lightly, the way one asks after the weather. "I take an interest."`),
        ME(`"Ask them yourself."`),
        GI(`"How resourceful." The thin smile does not reach his eyes. "I shall."`),
        NOTE("gideon", "Asks a great many questions about other students, and remembers every answer."), LEARN("gideon_4", "gideon_habit")]),
      OPT(`"Georgie beat you. Does that sting?"`, [
        GI(`"Being beaten by better play is instructive." Soft, clipped, exact. "Being apologized to is not. I am still deciding what it is."`), LEARN("gideon_like_4", "gideon_dislike_3")])
    ] }
  ],
  again: [GI(`"A quarter to eight, Mr. Vance. One should be there to see who looks surprised."`)]
});

TALK("gideon", "evening1", {
  main: [
    N("On the Spectral terrace the pool glows green from below. Gideon sits at the marble bar with a glass of water he has not touched, his notebook closed beside it, angled so that he can see the whole terrace and the stairs."),
    GI(`"Mr. Vance. Residents and their guests." He lets the word settle. "You are not a guest. Somebody let you up. I should be interested to know who."`),
    { choice: [
      OPT(`"Nobody. The door was open."`, [
        GI(`"How resourceful of the door." He writes one word in the notebook and closes it again.`), LEARN("gideon_8")]),
      OPT(`"How do you like the Tower?"`, [
        GI(`"It's very well run. Everybody here is being evaluated by somebody." He turns the water glass a quarter turn. "I simply prefer to know by whom."`), LEARN("gideon_x_knows_evaluator")])
    ] }
  ],
  again: [GI(`"Good night, Mr. Vance. Mind the cove at low tide."`)]
});

TALK("gideon", "day2", {
  main: [
    GI((s) => `"A hundred and fifteen, Mr. Vance." ` + (RANK(s) < 115 ? `A courteous smile. "You are above me, for now. I shall enjoy watching you discover how little that means."` : `A courteous smile. "You are below me, for now. I won't mention it again. You'll do that for me."`)),
    GI(`"The Charter was read aloud this morning, all of it. People yawned at the parts that matter." He folds his gloves. "I watched who yawned."`),
    { choice: [
      OPT(`"So who yawned?"`, [
        GI(`"Most of the cove. Half of Rare Hall. Nobody on the Council, and none of the judges." The thin smile. "Which tells you where the power on this island sits."`)]),
      OPT(`"Do you ever just enjoy things?"`, [
        GI(`"I enjoy being right." A pause. "It happens often enough to count as a hobby."`), LEARN("gideon_x_enjoys_being_right")])
    ] }
  ],
  again: [GI(`"Mr. Vance." The notebook stays in his pocket. You feel it there anyway.`)]
});

TALK("gideon", "classes", {
  main: [
    GI(`"Lore and History. Professor Ashdown lectures beautifully and answers questions as if they were attempts to pick her pocket." Approvingly. "I've asked her three. I learned more from the deflections."`),
    GI(`"The boy in the long black coat sat three rows behind me and spent the whole lecture watching the back of somebody's head." A thin smile. "Like a hearse following another hearse."`),
    { choice: [
      OPT(`"Whose head?"`, [
        GI(`"I didn't look." Rather quickly. "I don't need to look at a thing to know where it is."`)]),
      OPT(`"Leave Sammy alone."`, [
        GI(`"Loud loyalty. How very cove." But he says nothing more about the coat.`), LEARN("gideon_dislike_5")])
    ] }
  ],
  again: [GI(`"Professor Ashdown has moved my seat to the front. A compliment, or a precaution. I intend to find out which."`)]
});

TALK("gideon", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Gideon stands by the Student Council's table at the edge of the fair, reading a notice pinned to its front with the care of a man reading a contract he has already decided to sign.")),
    GI(`"'First-Year Representative. Nominations open. Ballot in the second week.'" Without inflection. "One seat on the Council for thirty-eight people. Better it is held by somebody who keeps notes."`),
    NOTE("gideon", "Means to stand for first-year representative on the Student Council."),
    LEARN("gideon_x_runs_for_rep"),
    GI(`"I have no use for clubs. A club is a list of people who want to be seen wanting the same thing." A brief glance at the stalls. "Useful, as lists go."`),
    LEARN("gideon_x_no_clubs"),
    { choice: [
      OPT(`"You might get my vote. Maybe."`, [
        GI(`"'Maybe' is the most honest word anyone has said to me today." He inclines his head. "I shall campaign for it."`),
        AFF("gideon", 1, "Was honest with me")]),
      OPT(`"Who's running against you?"`, [
        GI(`"Nobody, yet. There is a boy from Rare Hall with a clipboard who hasn't realized he's going to." The thin smile. "He will."`)])
    ] }
  ],
  again: [GI(`"Nominations close on Friday, Mr. Vance. I have the forms in triplicate."`)]
});

TALK("gideon", "bonfire", {
  main: [
    GI(`"I'm told the cove held a bonfire. From the terrace it looks like a dropped cigarette." He says "cove" like the name of a minor ailment. "I have never set foot in the cove. I don't intend to start for marshmallows."`),
    NOTE("gideon", "Calls the Commons 'the cove', and has never set foot in it."),
    LEARN("gideon_2"),
    GI(`"Who was there?" Lightly. "Only so that I know."`),
    LEARN("gideon_4"),
    { choice: [
      OPT("Tell him: half the island.", [
        GI(`"Half the island is a number, not an answer." He writes it down anyway.`)]),
      OPT(`"Come and see for yourself next Friday."`, [
        GI(`"How resourceful." Something almost like amusement. "Perhaps I'll send Mr. Beaumont-Lyle. He reports back in adjectives."`)])
    ] }
  ],
  again: [GI(`"The cove has gone quiet again. I prefer it quiet. One hears more."`)]
});

TALK("gideon", "town", {
  main: [
    IF((s) => s.day === 6 && s.minutes >= 840 && s.minutes < 1080, N("At the back of the Sleeve & Binder, Gideon watches the Saturday Sanctioned from a stool, gloves on, a sleeved deck untouched at his elbow.")),
    GI(`"Eight players, single elimination. Mr. Prospero is in the semifinal, and talks to his tablet between games. I believe it finds him encouraging."`),
    LEARN("magnus_x_saturday_sanctioned"),
    N("On the wall behind him hang row upon row of card sleeves, each pack with the same small print along its foot: PRYCE & HALLAM."),
    LEARN("gideon_6"),
    { choice: [
      OPT(`"Pryce. Any relation?"`, [
        GI(`"My family's firm. Twenty years of sleeves and deck boxes." Stiff, careful, very correct. "Half this school uses my surname without knowing it. I find that suits me."`),
        NOTE("gideon", "His family's firm, Pryce & Hallam, makes licensed sleeves and deck boxes."), LEARN("gideon_6")]),
      OPT("Say nothing about the small print.", [
        GI(`"You read the wall and said nothing." He looks at you properly, perhaps for the first time. "Discretion. How unexpected."`),
        LEARN("gideon_like_6"),
        AFF("gideon", 1, "Was discreet")])
    ] }
  ],
  again: [GI(`"Mr. Prospero lost the final. He has already written down why."`)]
});

TALK("gideon", "beach", {
  main: [
    GI(`"Beach day." The faintest wrinkle of distaste. "I'm told there is volleyball, and that Miss Santa is beating upper-years at a towel table. I'll read about both."`),
    GI(`"Sundays are for letters. I write one every week."`),
    { choice: [
      OPT(`"Who do you write to?"`, [
        GI(`"My father." The voice stiffens into something very careful and very correct. "He is well. He likes to know how I'm placed. I tell him precisely."`),
        AFF("gideon", 1, "Asked kindly"),
        NOTE("gideon", "Writes to his father every Sunday with his rank, and speaks of him stiffly, carefully."), LEARN("gideon_7")]),
      OPT(`"You should see the cove sometime."`, [
        GI(`"I have seen it. From above." A courteous smile. "That is the correct distance for most things."`)])
    ] }
  ],
  again: [GI(`"Mr. Vance. You have sand in your cuffs. I'm told it's a Sunday tradition."`)]
});

TALK("gideon", "week2", {
  main: [
    GI(`"The printed sheet, Mr. Vance." He has three copies: one to keep, one to mark, one to send. "Miss Santa is in the sixties and climbing like damp. Mr. Prospero has charted everyone. I have merely remembered them."`),
    LEARN("georgie_x_week1", "gideon_5"),
    GI(`"Nominations for representative have closed. Two names: mine, and the boy with the clipboard." The thin smile. "I did tell you he would realize."`),
    LEARN("gideon_x_runs_for_rep"),
    { choice: [
      OPT(`"Good luck."`, [
        GI(`"Luck is for people who haven't counted." But he inclines his head. "Thank you."`),
        AFF("gideon", 1, "Wished me luck plainly")]),
      OPT(`"Why do you want it so badly?"`, [
        GI(`"Because the person who holds the file is never the one in it." Quietly, before he can stop it. Then, smoothly: "And the Council has very good stationery."`), LEARN("gideon_want")])
    ] }
  ],
  again: [GI(`"I have drafted my acceptance, Mr. Vance, and my concession. The concession is better written."`)]
});

TODPASS("gideon", [
  GI(`"I'm told the cove had a fire last night, with a bottle in it, and that Miss Blackwood presided." He says her name to the far wall, and does not once look toward the Commons. "I hope it was suitably dreadful."`)
]);

// ══════════════════════ MAGNUS ══════════════════════
TALK("magnus", "post_placement", {
  main: [
    N("Magnus paces a short line in front of the Spectral Tower, tablet in the crook of his arm, swiping at something on it with his thumb as if trying to rub it out."),
    MA(`"Two and one. Lost round one to Santa in fourteen turns. I have the turn I lost it on: turn six." A swipe. "I'd have lost it on turn six against anyone. She simply noticed."`),
    LEARN("magnus_x_placement", "magnus_like_2"),
    { when: (s) => RANK(s) > 121, jump: "above" },
    MA((s) => `"Provisionally a hundred and twenty-one. You're ` + RANKW(s) + `. Above me. As usual." He makes a note. "'As usual' is a pattern. Patterns break."`),
    TELL("magnus", "rowan_x_placement_record"),
    { jump: "ch" },
    { label: "above" },
    MA((s) => `"Provisionally a hundred and twenty-one. You're ` + RANKW(s) + `." He looks at the two numbers for a long moment. "Above you. First time in two years." A pause. "Nobody was watching. It doesn't count yet."`),
    TELL("magnus", "rowan_x_placement_record"),
    NOTE("magnus", "After the placements he was ranked above you for the first time in two years: 'Nobody was watching. It doesn't count yet.'"),
    LEARN("magnus_want"),
    { label: "ch" },
    { choice: [
      OPT(`"Ask her for a rematch. Nicely."`, [
        MA(`"I intend to. And I'll tell her exactly where she got lucky." He frowns at the tablet. "…She didn't get lucky. I'll tell her anyway. It's polite."`),
        AFF("magnus", 1, "Told me to ask nicely")]),
      OPT(`"So, forty-two losses to me now?"`, [
        MA(`"Forty-one. We didn't play today." Very precise. "I'd have noticed if we had."`), LEARN("magnus_8")])
    ] }
  ],
  again: [MA(`"Turn six. I've watched it eleven times. It's still turn six."`)]
});

TALK("magnus", "evening1", {
  main: [
    N("Under the great board on the Quad, Magnus stands with his head tipped back, looking at the empty rows at the bottom where the first year will go tomorrow."),
    MA(`"A quarter to eight. The whole block clatters through: a hundred and forty-four flaps." He does not look away. "Online a rank only blinks. Here it makes a noise. I want to be the reason it makes the noise."`),
    LEARN("magnus_x_make_noise"),
    { choice: [
      OPT(`"Then let's both be loud."`, [
        MA(`"…That's the first thing you've ever said to me that sounded like a challenge, Vance. In two years." He sounds almost offended by how much he minds. "I accept."`),
        AFF("magnus", 1, "Took me on")]),
      OPT(`"Go to bed, Magnus."`, [
        MA(`"In a minute." He checks the tablet. "The flaps reset at midnight. I want to hear what that sounds like."`)])
    ] }
  ],
  again: [MA(`"Still blank. It won't be for long."`)]
});

TALK("magnus", "day2", {
  main: [
    MA(`"It clattered at seven forty-five and eleven seconds. Santa first. Then the three-and-nothings. Then the rest of us." He already has a graph. "I recorded it. Audio. For the archive."`),
    LEARN("magnus_like_2"),
    IF(F("magnus_ranked_owed"), MA(`"And you still owe me a ranked game, Vance. From the ferry. Now there's a ladder to put it on."`)),
    IF(F("magnus_ranked_owed"), NOTE("magnus", "You owe him a ranked ladder game from the ferry. From Day 2 the ladder counts.")),
    MA(`"Ranked counts from today. Twenty places either way. We're in range." A quick glance at your line. "We'll be in range all term, if I have anything to do with it."`),
    { choice: [
      OPT(`"When, then?"`, [
        MA(`"When I've modeled it." He taps the tablet. "Soon. I'm nearly at the part where you surprise me."`),
        AFF("magnus", 1, "Asked when")]),
      OPT(`"It's only a ladder, Magnus."`, [
        MA(`"Don't." Sharp. Then, with a tight, careful politeness: "Sorry. Please don't say that one. It's the thing everybody says to me."`),
        LEARN("magnus_dislike_2"),
        AFF("magnus", -1, "Said it's only a ladder")])
    ] }
  ],
  again: [MA(`"Seven forty-five and eleven seconds. I'll be there tomorrow to see whether it's punctual."`)]
});

TALK("magnus", "classes", {
  main: [
    MA(`"Table Practicum. Win rate of first-years against the practice decks: forty-nine point two percent. Mine is sixty-one point five." He frowns. "Santa's is a hundred. Sample size of four, but still."`),
    LEARN("magnus_like_2"),
    MA(`"Coach Delgado asked me to stop tapping during a game. I wasn't tapping; I was logging." A pause. "I log more quietly now."`),
    { choice: [
      OPT(`"Do you have a favorite card?"`, [
        N("He looks at you as if you had asked for his blood type in a language he does not speak."),
        MA(`"…A favorite?" A long pause. "I have a card with the highest win rate. Is that what you mean?"`),
        NOTE("magnus", "Has never had a favorite card, and looked blank when asked."), LEARN("magnus_7")]),
      OPT(`"What's my win rate?"`, [
        MA(`"Insufficient sample." Instantly. Then, unable to help himself: "Fifty-eight point three, extrapolated. Don't let it go to your head. It's mostly the storm."`)])
    ] }
  ],
  again: [MA(`"Forty-nine point two. Everybody's average. Nobody wants to be."`)]
});

TALK("magnus", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Between the Chess Club and the Swim Squad there is a gap in the row of folding tables, just wide enough for one more. Magnus is standing in it with his tablet, looking at the grass as if a sign-up sheet might grow out of it.")),
    MA(`"The Battle Team hasn't got a table. Every club on this island has a table. I've walked the whole Quad twice."`),
    MA(`"The vice-captain has a number for everyone. Everyone. It's a spreadsheet." He looks at the empty grass as if the spreadsheet might be underneath it. "I don't want a team place yet. I want to see the column I'm in."`),
    MA(`"There's no sheet because the captain picks. No tryouts. One person decides." He sounds genuinely pained. "It isn't even a ranked system. It's a hat."`),
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      OPT(`"Maybe the captain's watching the ladder."`, [
        MA(`"Rank one is always watching the ladder. She's on it." He brightens a little. "Then the ladder is the tryout. Good. I can chart a ladder."`),
        AFF("magnus", 1, "Gave me something to chart")]),
      OPT(`"Sign up for something else."`, [
        MA(`"I've signed up for the Astronomy Club. Orbits are a ladder that goes round." He appears to mean it.`), LEARN("magnus_x_astronomy")])
    ] }
  ],
  again: [MA(`"Still no sheet. I checked under the trophy."`)]
});

TALK("magnus", "bonfire", {
  main: [
    MA(`"Friday Night Draft at the Sleeve & Binder. Eight boosters, three rounds, expected value six percent lower than on the mainland." He is slightly hoarse. "I went two and one. Somebody had a fire at the Commons, I'm told. I was drafting."`),
    LEARN("magnus_x_friday_draft"),
    { choice: [
      OPT(`"You could've come to the bonfire."`, [
        MA(`"And done what? There's no ladder at a bonfire." A beat. "…Is there? Somebody said firelight duels."`),
        N("You tell him they don't count."),
        MA(`"Then I was right to draft." He looks less certain than he sounds.`)]),
      OPT(`"Two and one. Same as the placements."`, [
        MA(`"Pattern." Satisfied. "I'm a two-and-one player, consistently. Now I need to be a three-and-nothing player inconsistently, and then consistently."`)])
    ] }
  ],
  again: [MA(`"Six percent. I've written to the distributor."`)]
});

TALK("magnus", "town", {
  main: [
    { when: (s) => s.day === 6 && s.minutes < 900, jump: "early" },
    MA(`"Lost the final." Very carefully polite. "To a net-mender from the harbor with a deck older than me. He played a card I have never seen in any database." A pause. "I'm going to find it. It'll take me a week."`),
    NOTE("magnus", "Lost the Saturday Sanctioned final to an old harbor man with a deck he could not chart."),
    LEARN("magnus_x_saturday_sanctioned", "magnus_dislike_6"),
    { jump: "ch" },
    { label: "early" },
    IF((s) => s.minutes >= 720, N("At a table in the back of the Sleeve & Binder, Magnus sits over a game with his tablet face down beside him, which, for Magnus, is a sign of extreme seriousness.")),
    MA(`"Saturday Sanctioned. Eight players, single elimination, a real event win if I take it." He does not look up. "Quarterfinal at one. Semifinal at three. Don't talk to me after a quarter to three."`),
    LEARN("magnus_x_saturday_sanctioned"),
    { label: "ch" },
    { choice: [
      OPT(`"Prospero. Like the magician?"`, [
        MA(`"My father." Flat. "The Great Prospero. Saws people in half twice nightly. I was the one in the box until I was fourteen." He picks up the tablet again. "That's the last card trick you'll hear about from me."`),
        NOTE("magnus", "His father is the stage magician 'The Great Prospero'; Magnus was his assistant until he was fourteen."), LEARN("magnus_6", "magnus_dislike_5")]),
      OPT(`"Good luck, Magnus."`, [
        MA(`"Luck is variance." But he nods, once, without checking anything. "Thank you."`),
        AFF("magnus", 1, "Wished me luck")])
    ] }
  ],
  again: [MA(`"Nothing in any database. The harbor man says the card is 'from before'. Before what, he won't tell me."`)]
});

TALK("magnus", "beach", {
  main: [
    MA(`"Beach day at the cove. I was invited. I computed a sixty percent chance of somebody cannonballing onto a playmat." He checks something. "It happened at three-oh-four. I've had a report."`),
    LEARN("magnus_like_2"),
    { choice: [
      OPT(`"Come next time. It's not a ranked game."`, [
        MA(`"That's exactly the problem." But he considers it. "…If Santa's there. She owes me a rematch. Sand would be a fair variable for both of us."`),
        AFF("magnus", 1, "Invited me")]),
      OPT(`"Who sent you a report?"`, [
        MA(`"Nobody sent it. I follow the Top Deck's chat. It's eighty percent noise and twenty percent the only accurate information on this island."`)])
    ] }
  ],
  again: [MA(`"Three-oh-four. The playmat survived. The report didn't say whose it was."`)]
});

TALK("magnus", "week2", {
  main: [
    MA(`"I've charted everybody, Vance. A hundred and forty-four lines on one graph, the first-years in their own color." He turns the tablet: a tangle of lines, one of them traced over twice in red.`),
    MA(`"Santa's in the sixties. Pryce is climbing by never attacking first, which shouldn't work and does. Beaumont-Lyle has started trying, which I had no model for." A pause. "And you're the red one."`),
    NOTE("magnus", "Has charted all 144 ladder lines on one graph. Yours is the one in red."),
    LEARN("magnus_3", "gideon_5", "ashton_x_secretly_trying"),
    { choice: [
      OPT(`"Why is mine red?"`, [
        MA(`"Because it's the one I'm going to be above." Fast, flat, certain. Then, with the careful politeness he keeps for losses: "Eventually. I'd like you to be watching."`),
        LEARN("magnus_want"),
        AFF("magnus", 1, "Asked about the red line")]),
      OPT(`"Show me yours."`, [
        N("He hesitates, then taps: a line that climbs in small, precise steps, and never once goes down."),
        MA(`"Seven ranked wins this week, all within the model." He does not sound happy. "It's very boring, being right."`), LEARN("magnus_x_week1")])
    ] }
  ],
  again: [MA(`"The red line moved, Vance. I saw it at seven forty-five."`)]
});


// ══════════════════════ BRANDEN ══════════════════════
TALK("branden", "evening1", {
  main: [
    N("On the steps outside the Spectral Tower, Branden Sunflower is timing how long a pebble takes to bounce from the top step to the bottom, with a stopwatch, while being told by nobody to stop."),
    BR(`"Thandi says ten-year-olds are INDOORS after seven." He drops another pebble. "That's not a rule. …It's a rule. It's HER rule."`),
    LEARN("branden_like_2", "branden_habit"),
    BR(`"Two and one. Did you hear? Two and ONE. For somebody ancient that'd be amazing." He considers the pebble. "Tomorrow, when the board clatters, I'm going to be the loudest flap."`),
    LEARN("branden_x_placement"),
    { choice: [
      OPT("Time the next pebble for him.", [
        N("You count. He drops. \"One point four seconds,\" you announce, which may even be true."),
        BR(`"ONE POINT FOUR! That's a step RECORD!" Then, seriously: "Do it again. Records need witnesses."`),
        AFF("branden", 1, "Timed the pebble")]),
      OPT(`"She's said sorry ten times now?"`, [
        BR(`"TEN." Sudden, total despair. "And this one COUNTED. Next year they ALL count." Then he goes very small and very quick: "Don't write that down."`), LEARN("branden_4", "branden_5", "georgie_habit")])
    ] }
  ],
  again: [BR(`"One point three! New record! You missed it!"`)]
});

TALK("branden", "day2", {
  main: [
    BR(`"A hundred and ELEVEN!" At full volume. "She's a hundred and seven. FOUR places. That's NOTHING. That's one good week."`),
    BR(`"And it COUNTS now. Ranked. I can challenge her and it's not a friendly." He thinks about this with his whole face. "…She'll say yes. She always says yes. That's the WORST part."`),
    LEARN("branden_want"),
    { choice: [
      OPT(`"Prepare first. Don't just throw yourself at her."`, [
        BR(`"I've prepared NINE TIMES." A beat. "…Ten. I'll prepare ten. Ten's a round number."`),
        AFF("branden", 1, "Took the rivalry seriously")]),
      OPT(`"Does she even know you're her rival?"`, [
        BR(`"Course she does. Everybody does." A suspicious pause. "…She told Mikoto I like her dragons." He looks betrayed by the universe. "I DO like her dragons. That's not the POINT, Rowan."`),
        NOTE("branden", "Georgie thinks he likes her dragons. He does. That is not the point."), LEARN("branden_x_likes_georgies_dragons")])
    ] }
  ],
  again: [BR(`"Four places. I measured it on the board with my hand. It's one hand."`)]
});

TALK("branden", "classes", {
  main: [
    BR(`"Classes are just sitting still with extra steps." He is sitting on the back of a bench, which is a compromise. "I timed Professor Ashdown. Forty-one minutes without blinking. She gave me a detention for timing. I said that's not a rule. She said it is now."`),
    LEARN("branden_dislike_6", "branden_x_detention", "branden_like_2"),
    BR(`"Practicum was good, though. I burned a third-year's whole board on turn five. He said 'oh no' like a grandad."`),
    { choice: [
      OPT(`"Turn five? Show me."`, [
        N("He shows you, with two salt shakers and a pencil, at tremendous speed. It is genuinely clever."),
        BR(`"See? SEE? Nobody ever asks to see."`),
        AFF("branden", 2, "Asked to see the play")]),
      OPT(`"Professor Ashdown has a rule for everything."`, [
        BR(`"So I'm making up my own back. Rule one: no detentions on Fridays." Proudly. "That's a rule. It's MY rule."`), LEARN("branden_habit")])
    ] }
  ],
  again: [BR(`"Detention's in the library. I'm allowed to bring a deck. Technically that's not a detention, it's a holiday."`)]
});

TALK("branden", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("At the Outdoor Club's stall Branden has climbed onto an upturned crate to be level with the map of the island, and is jabbing at the volcano.")),
    BR(`"Do they go UP it? The caldera? Can you toast a marshmallow on it?" To the stall, to you, to the world. "Nobody will SAY."`),
    LEARN("branden_3"),
    IF(F("branden_marshmallow_pact"), BR(`"And you promised. The marshmallow thing, on the ferry. I've got it written down. Well, remembered, which is better."`)),
    { choice: [
      OPT(`"Sign up and find out."`, [
        BR(`"I signed up THREE times." He shows you: SUNFLOWER, B. at the top, the middle and the bottom of the sheet. "So they can't lose me."`),
        LEARN("branden_x_outdoor_club"),
        AFF("branden", 1, "Told me to find out")]),
      OPT(`"You'd need a grown-up with you."`, [
        BR(`"Everybody's grown-up. That's the whole island." His face falls all at once; then, quickly: "You're ancient. You'd count."`),
        NOTE("branden", "Wants somebody to find things out with him: can you toast a marshmallow on the volcano?"), LEARN("branden_like_6")])
    ] }
  ],
  again: [BR(`"The volcano's only asleep. That's what the man said. ASLEEP. Like Dmitri."`)]
});

TALK("branden", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1230, N("At the bonfire Branden has a stick in each hand and a marshmallow on each stick, and holds both in the flames with the concentration of somebody defusing something.")),
    BR(`"Mama Odalys said three. I've had three. These are a DIFFERENT three." He blows one out. It is black right through. "Perfect. That's the best kind."`),
    LEARN("branden_like_4"),
    BR(`"Thandi's coming for me at half past eight. She's got the book." Wistfully. "The duels start at quarter past. That's NOT FAIR. That's fifteen minutes of duels."`),
    { choice: [
      OPT(`"Fifteen minutes is enough for one game."`, [
        BR(`"…Firelight duels don't count." He thinks. "Unless I WIN. Then they count a bit."`),
        AFF("branden", 1, "Found me a game")]),
      OPT(`"Save me a marshmallow."`, [
        N("He hands you the black one, with ceremony."),
        BR(`"That's the champion's one. Don't tell anybody I gave it to you."`),
        AFF("branden", 1, "Accepted the champion's marshmallow")])
    ] },
    { jump: "done" },
    { label: "after" },
    BR(`"I had SEVEN marshmallows last night and Thandi only counted three." Enormously pleased. "The other four were technically a different bonfire."`),
    LEARN("branden_like_4"),
    { label: "done" }
  ],
  again: [BR(`"My fingers smell of fire. It's the best smell. Georgie says it smells like her deck."`)]
});

TALK("branden", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    IF((s) => s.minutes >= 600 && s.minutes < 930, N("In Coin-Op Cove, Branden stands on the footrest of a fighting-game cabinet to reach the buttons, against a fisherman roughly six times his age.")),
    BR(`"Thandi signed me out till five. I'm with Jessica. Jessica's in the dress shop, and Georgie's in the café, and I'm in the café too, technically. The café is in this town."`),
    BR(`"I bought sleeves with FLAMES on. Real flames. Well, drawings. But angry ones."`),
    LEARN("branden_like_1"),
    { choice: [
      OPT(`"What's the best prank you've ever pulled?"`, [
        BR(`"Every shoe in my school gym. On the roof. Everybody went home in socks together." Fondly. "Nobody was cross for a whole hour. Then they were VERY cross."`),
        AFF("branden", 1, "Asked about the shoes"),
        NOTE("branden", "Once put every shoe in his school gym on the roof, 'because then everybody went home in socks together'."), LEARN("branden_2")]),
      OPT("Take the second controller.", [
        N("You take the other side. He beats the fisherman, then you, then the fisherman again, and narrates all of it."),
        BR(`"Again! Best of eleven! I've decided it's best of eleven!"`),
        LEARN("branden_habit"),
        AFF("branden", 1, "Played along")])
    ] },
    { jump: "done" },
    { label: "sun" },
    BR(`"Yesterday I beat a fisherman seven times and he gave me a cockle. It's in my pocket." Deeply satisfied. "It's starting to smell."`),
    { label: "done" }
  ],
  again: [BR(`"The fisherman says I'm a menace. That's a compliment at the harbor. I asked."`)]
});

TALK("branden", "beach", {
  main: [
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1050, N("Branden is building a volcano out of wet sand at the waterline: a very large one, with a moat, a crater and a ditch for the lava that the sea keeps filling in.")),
    BR(`"Georgie's over THERE beating a FOURTH-YEAR." He does not look. He is very carefully not looking. "She said sorry to him. To a FOURTH-YEAR. And he LAUGHED."`),
    LEARN("branden_dislike_4"),
    { choice: [
      OPT("Help him dig the lava ditch.", [
        N("You dig. The sea fills it. You dig again. On the third try the ditch holds, just, and he leaps up with both fists in the air."),
        BR(`"ERUPTION!" Then, a little shy: "You stayed. Most people say 'that's nice' and go."`),
        AFF("branden", 2, "Stayed and dug"),
        NOTE("branden", "Builds sand volcanoes, and loves it when somebody stays to find things out with him."), LEARN("branden_like_6")]),
      OPT(`"Play her again. One day it'll count."`, [
        BR(`"Next year they ALL count." Small and quick. "Every single one." Then, louder: "Which is GOOD. Because then I'll win one that counts."`), LEARN("branden_5")])
    ] }
  ],
  again: [BR(`"The sea ate the volcano. That's allowed. Volcanoes and seas are natural enemies. It's a rule."`)]
});

TALK("branden", "week2", {
  main: [
    BR(`"EIGHTY-NINE!" From the far side of the Quad, and then at your elbow. "I passed THIRTY ancient people! THIRTY! On the PRINTED sheet!"`),
    LEARN("branden_x_week1"),
    BR(`"She's sixty-four." The volume drops by half. "She's still twenty-five in front. I did the sum. It's not even a hard sum."`),
    { choice: [
      OPT(`"Twenty-five is one good month."`, [
        BR(`"…One good month." He tries it out like a new rule. "That's a good number. I'm writing it on my hand."`),
        AFF("branden", 1, "Gave me a number")]),
      OPT(`"Do you even like her?"`, [
        BR(`"She's my NEMESIS." A pause. "…That's not the point, Rowan." He kicks at the gravel. "She lent me a sleeve. A dragon one. I'm keeping it so she has to ask for it back."`), LEARN("branden_x_dragon_sleeve")])
    ] }
  ],
  again: [BR(`"Eighty-nine! Still eighty-nine! Tomorrow eighty-eight!"`)]
});

TODPASS("branden", [
  BR(`"Baylee played me cards till nine and then walked me up the hill. He walks REALLY slowly. On PURPOSE." Indignant. "He let me win one game. I could tell. That doesn't count."`),
  LEARN("baylee_x_walked_branden"),
  BR(`"I wasn't even allowed at the fire." Small, quick. "It's because I'm small. It's ALWAYS because I'm small."`), LEARN("branden_dislike_5")
]);

// ══════════════════════ ZEYNEP ══════════════════════
TALK("zeynep", "evening1", {
  main: [
    N("On the Duel Terraces the lamps have come on in a long, uneven row. Zeynep sits on the top step with the black ledger open across her knees and her glasses on, which means she is writing."),
    ZE(`"Vance. Thirty-eight lines today, every one checked three times. That is one hundred and fourteen checks." She turns a page. "I am on one hundred and twelve."`),
    LEARN("zeynep_1", "zeynep_3"),
    { choice: [
      OPT(`"Did you check mine?"`, [
        ZE(`"Four times." A pause before anything she is unsure of. "For the record, that is not a compliment. It was a long day."`),
        AFF("zeynep", 1, "Asked about the ledger, not the rank"),
        NOTE("zeynep", "Entered your placement line in the ledger herself, and checked it four times."), LEARN("zeynep_10", "zeynep_habit")]),
      OPT(`"Need a hand?"`, [
        ZE(`"No." Immediately. Then, because it was too quick: "Thank you. Nobody touches the ledger. Not because of you. Because of the ledger."`), LEARN("zeynep_dislike_6")])
    ] }
  ],
  again: [ZE(`"One hundred and fourteen. Done." She takes off her glasses. "Now I run."`)]
});

TALK("zeynep", "day2", {
  main: [
    IF((s) => s.day === 2 && s.minutes >= 450 && s.minutes < 540, N("Zeynep stands under the board with the ledger flat against her side and the stamp on its reel, watching the flaps settle as if they might yet try something.")),
    ZE(`"Seven forty-five, all one hundred and forty-four. No flap stuck. I was ready for one to stick." She sounds faintly disappointed.`),
    ZE(`"From today it counts. Ranked games are signed at my table: the domes at midday, the Arena in the afternoon, the Terraces in the evening. Winner signs first."`),
    NOTE("zeynep", "Every ranked result is signed at her table: the domes at midday, the Arena in the afternoon, the Terraces in the evening."),
    LEARN("zeynep_1"),
    { choice: [
      OPT(`"Which line does the loser sign?"`, [
        ZE(`"The other one." Deadpan; it is, you realize, a joke. "Below. People always try the top. It is not a metaphor. It is a ledger."`),
        AFF("zeynep", 1, "Asked precisely")]),
      OPT(`"Can't you just stamp it without the signatures?"`, [
        ZE(`"No." She waits. "'Can't you just' is the most expensive sentence on this island. Please do not say it to me before nine."`),
        LEARN("zeynep_dislike_1"),
        AFF("zeynep", -1, "Said 'can't you just'")])
    ] }
  ],
  again: [ZE(`"Result, please." A beat. "Oh. You are not reporting one. Then: good morning."`)]
});

TALK("zeynep", "classes", {
  main: [
    ZE(`"First week of classes. The domes are full of first-years trying the ladder before lunch." She looks tired in a very exact way. "Forty-one results yesterday. Two people signed on the wrong line. One of them twice."`),
    ZE(`"Ms. Kirishima returns my rulings unmarked. That is the highest mark she gives." A pause. "I am telling you because nobody else asked what she gives."`),
    LEARN("zeynep_x_unmarked_rulings"),
    { choice: [
      OPT(`"How does a ruling come back unmarked?"`, [
        ZE(`"You answer the question that was asked, then the one that should have been." She seems to like being asked how rather than whether. "Then you stop. Stopping is most of it."`),
        AFF("zeynep", 1, "Asked how a ruling works"),
        NOTE("zeynep", "Answers the rules question asked, then the one that should have been, and then stops."), LEARN("zeynep_like_3")]),
      OPT(`"Who signed twice on the wrong line?"`, [
        ZE(`"Discretion is also most of it." Her mouth shuts on a remark.`)])
    ] }
  ],
  again: [ZE(`"Forty-four today. Nobody on the wrong line. I am suspicious."`)]
});

TALK("zeynep", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Beside the Judge Circle's stall, not quite part of it, Zeynep stands with the ledger under her arm, answering rules questions for anybody who stops, one at a time, in order.")),
    ZE(`"I am not a club. I am a table." She nods at the stall. "The Circle meets on Mondays. I go when the ledger lets me. It rarely lets me."`),
    IF(MET_("anni"), ZE(`"Your floor monitor from the Tower signed first. In red ink." A pause. "Red is for corrections. Somebody should explain the difference to her. I may."`)),
    Object.assign(LEARN("anni_x_judge_circle", "anni_2"), { when: MET_("anni") }),
    { choice: [
      OPT(`"Can I ask you a rules question?"`, [
        ZE(`"Ask it precisely." You try. She listens all the way to the end, which almost nobody does. "Yes. It resolves." A beat. "You don't have to like it. I don't like it either."`),
        LEARN("zeynep_like_1"),
        AFF("zeynep", 1, "Asked a real question")]),
      OPT(`"Do you ever do anything for fun?"`, [
        ZE(`"Tavla. Running. Coffee." She counts them on the ledger's brass corner. "In that order. On Saturdays, at the harbor. Loudly."`),
        NOTE("zeynep", "Plays tavla with the net-menders at the harbor on Saturdays, loudly, for fish."), LEARN("zeynep_4", "zeynep_like_4")])
    ] }
  ],
  again: [ZE(`"Next, please." Then, seeing it is you: "Ah. You are not next. You are Vance."`)]
});

TALK("zeynep", "bonfire", {
  main: [
    IF((s) => s.day === 5, ZE(`"Firelight duels do not count. I was asked eleven times tonight to come down to the Commons and stamp them. I said no eleven times." A pause. "It is not personal. It is firelight."`)),
    IF((s) => s.day !== 5, ZE(`"The firelight duels at the Commons last night: forty-one games, I am told, and no results. A very peaceful night for the ledger."`)),
    { choice: [
      OPT(`"You could come and watch. Not stamp."`, [
        ZE(`"Watch." She tries the word, a little doubtfully. "…I would want to stamp them. That is the problem with watching."`),
        AFF("zeynep", 1, "Invited me without the ledger")]),
      OPT("Leave her to the ledger.", [N("She has already turned the page.")])
    ] }
  ],
  again: [ZE(`"No results. I find it restful. Don't tell anyone."`)]
});

TALK("zeynep", "town", {
  main: [
    { when: (s) => !(s.day === 6 && s.minutes >= 750 && s.minutes < 1020), jump: "after" },
    N("On an upturned crate at the harbor, Zeynep slams a stone down onto a tavla board opposite an old net-mender and shouts something at him in her own language that makes the whole quay laugh."),
    ZE(`"Vance!" Loud, quick, a different person entirely. "This man has cheated four times since noon, openly, and I respect him enormously. We play for fish."`),
    LEARN("zeynep_4", "zeynep_like_6"),
    ZE(`"Sit. Watch the dice. The dice are luck. What you do after is your own fault."`),
    { choice: [
      OPT(`"Teach me."`, [
        N("She teaches you, fast and loud and with her hands, and the net-mender corrects her twice and is wrong both times."),
        ZE(`"You learn quickly. Do not tell him. He will want to play you for fish."`),
        AFF("zeynep", 2, "Wanted to learn tavla")]),
      OPT(`"Who's winning?"`, [
        ZE(`"He is. He is also cheating." With enormous satisfaction. "That is how I know it is a good game."`)])
    ] },
    { jump: "done" },
    { label: "after" },
    ZE(`"Saturday I play tavla at the harbor, for fish." A rare, small smile. "This week I won two. One was very small. It still counts. I wrote it down."`),
    LEARN("zeynep_4"),
    { label: "done" }
  ],
  again: [ZE(`"Two fish. The small one is in the ledger, in pencil. It is not a ranked fish."`)]
});

TALK("zeynep", "beach", {
  main: [
    ZE(`"Sunday. No ranked results." She has the ledger anyway. "The ledger rests. I check last week's pages. It is nearly the same as resting."`),
    LEARN("zeynep_3"),
    ZE(`"I hear the cove has volleyball, and that the fourteen-year-old is beating the volleyball team at cards in between." The faintest approval. "Nothing at a towel table goes in the ledger. I asked."`),
    { choice: [
      OPT(`"You asked?"`, [
        ZE(`"Somebody had to." Gravely. "Now it is settled. For the record."`),
        AFF("zeynep", 1, "Laughed at the right thing")]),
      OPT("Leave her to her pages.", [N("\"Page forty,\" she says, to nobody, and turns it.")])
    ] }
  ],
  again: [ZE(`"Page forty. Still correct."`)]
});

TALK("zeynep", "week2", {
  main: [
    IF((s) => s.minutes >= 450 && s.minutes < 525 && ((s.day - 1) % 7) === 0, N("Zeynep is pinning the printed sheet to the frame of the board, one pin per corner, and handing out copies to the first-years in the order they reach her.")),
    ZE(`"The first weekly sheet. Every line from the ledger, printed." She hands you a copy. "I proofread it for an hour. I found nothing. I did not enjoy finding nothing; I enjoyed looking."`),
    N("Your line is on page three. She does not say where on page three. You suspect she knows exactly."),
    { choice: [
      OPT(`"Your handwriting's nicer on my line in the ledger."`, [
        ZE(`"It is the same handwriting." Too fast. She looks at the ledger. "…I had a good pen that day. For the record."`),
        AFF("zeynep", 1, "Noticed the handwriting"),
        NOTE("zeynep", "Your line in the ledger is in her best handwriting. She says she had a good pen that day."), LEARN("zeynep_10")]),
      OPT(`"Thanks. See you at the table."`, [
        ZE(`"Winner signs first." The smallest nod. "Try to be the one."`)])
    ] }
  ],
  again: [ZE(`"Page three. Unchanged since seven forty-five. I checked."`)]
});


// ══════════════════════ WILLAS ══════════════════════
TALK("willas", "post_placement", {
  main: [
    N("At the main gate Willas Tann has a first-year's trunk on one shoulder and another under his arm, and is arguing with neither of them."),
    LEARN("willas_2"),
    IF(W(3), WI(`"Three and nothing? Don't get a big head, there's no room for one on the hill." Ninety seconds later, over his shoulder: "Sorry. That was good. That was really good."`)),
    Object.assign(LEARN("willas_3"), { when: W(3) }),
    IF(W(2), WI(`"Two and one. Fine. Middle of the pack, fat and happy." He winces. "That came out wrong. It's a good start. Most of us started worse."`)),
    Object.assign(LEARN("willas_3"), { when: W(2) }),
    IF(W(1), WI(`"One and two? Rubbish." The trunk goes down, and so does his voice. "Sorry. Sorry. That came out wrong. I went one and two, first year. Look at me now. I'm carrying luggage."`)),
    Object.assign(LEARN("willas_x_first_year", "willas_3"), { when: W(1) }),
    IF(W(0), WI(`"Nothing and three." He sets the trunk down very carefully. "Right. Listen. Nobody remembers placements by spring. I've checked. I asked everyone. Nobody."`)),
    TELL("willas", "rowan_x_placement_record"),
    { choice: [
      OPT(`"Need a hand?"`, [
        WI(`"Do I look like I need a —" He stops. "Yeah. Go on. Take that end. Not that end, you absolute teaspoon."`),
        LEARN("willas_habit"),
        N("You carry it up the hill together. At the top he apologizes for the teaspoon."),
        AFF("willas", 1, "Grabbed the other end")]),
      OPT(`"Why do you carry everyone's trunks?"`, [
        WI(`"Punishment detail." Instantly. "From first year. It never ended. Very sad story." He is, quite obviously, lying.`),
        NOTE("willas", "Carries first-years' trunks on arrival day every year, and calls it a punishment detail."), LEARN("willas_2")])
    ] }
  ],
  again: [WI(`"Last one. Then tea. Then I'm a person again."`)]
});

TALK("willas", "evening1", {
  main: [
    N("Outside The Mulligan the harbor smells of fried fish and rope. Willas sits on an upturned crate by the door with a mug of tea strong enough to stand a spoon in, and his jacket tied round his waist."),
    WI(`"First night. You should be asleep, you absolute —" He stops. "Sorry. You should be asleep. Big day tomorrow. The board."`),
    WI(`"The Mulligan's not open to first-years till tomorrow. Josie lets me sit out here. If anyone asks, I'm on tea. I'm always on tea in season." He taps the mug. "Coach knows. The captain knows. The captain knows everything about two days before it happens."`),
    { choice: [
      OPT(`"Tea with too much sugar?"`, [
        WI(`"Four. Don't look at me like that, it's medicinal." He pushes the sugar bowl over without being asked. "Have one. You've had a day."`),
        LEARN("willas_like_3"),
        AFF("willas", 1, "Took the sugar")]),
      OPT(`"What was your first night like?"`, [
        WI(`"Commons. Bungalow five. Bunk bed." He touches the scar through his eyebrow. "Fell out of it at two in the morning. Mama Odalys stitched it in her kitchen and gave me a biscuit."`),
        NOTE("willas", "Started in the Commons, bungalow five. The scar through his eyebrow is from a bunk bed on his first night."), LEARN("willas_1", "willas_x_eyebrow_scar")])
    ] }
  ],
  again: [WI(`"Go to bed, Wildcard. That's not an insult. It's advice."`)]
});

TALK("willas", "day2", {
  main: [
    WI(`"Saw your name go up. Clattered like a trash-can lid." Pleased; then appalled. "That's a compliment. Lids are loud. Loud's good."`),
    WI(`"Orientation. They made us stand at the back in team jackets, so the first-years have someone to be scared of." He snorts. "I've never been less scary. A girl asked me where the toilets were."`),
    { choice: [
      OPT(`"Were you scared, your first day?"`, [
        WI(`"Terrified." No hesitation at all. "Loud's mostly the same thing as scared. Just facing the other way."`),
        LEARN("willas_x_loud_is_scared"),
        AFF("willas", 1, "Asked a real question")]),
      OPT(`"So where are the toilets?"`, [
        WI(`"Behind the clock tower. Don't use the left one. Nobody knows why. Tradition."`)])
    ] }
  ],
  again: [WI(`"Trash-can lid. Compliment. I stand by it."`)]
});

TALK("willas", "classes", {
  main: [
    WI(`"Conditioning before dawn, every day. Coach runs us up the gym stairs till Kenji goes a funny color." He stretches; something cracks. "Then breakfast. Then class. Then the Arena. Then I'm a puddle."`),
    WI(`"What've they got you on, Practicum? Don't let anybody tell you the practice decks are easy. They are easy. Don't let anybody tell you that either."`),
    { choice: [
      OPT(`"Can I watch the team train sometime?"`, [
        WI(`"Doors are shut till you're on it." A pause, and something kinder. "The window on the west side's got a broken blind, though. Not that I said."`),
        AFF("willas", 1, "Wanted to watch the team"),
        NOTE("willas", "Told you the Great Arena's west window has a broken blind. 'Not that I said.'"), LEARN("willas_x_west_window")]),
      OPT(`"Before dawn? Every single day?"`, [
        WI(`"Every day." Then, quieter, as if it slipped out: "And a bit after midnight. Don't ask."`), LEARN("willas_7")])
    ] }
  ],
  again: [WI(`"Puddle. Talk to me tomorrow."`)]
});

TALK("willas", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("Willas stands at the edge of the Quad with his arms folded and a Battle Team pin on his red jacket, which makes him, as far as the first-years can tell, the Battle Team's stall. They keep coming up to ask him where the queue is.")),
    WI(`"There's no table. There's no sheet. There's no tryouts. It's invite-only. She picks." He says it for the hundredth time today, not unkindly. "Every red jacket on this island wants in. Can't blame them. I wanted in."`),
    LEARN("lilia_x_invite_only"),
    LEARN("lilia_x_no_tryouts"),
    WI(`"And your Tower lad with the tablet's asked me for Dom's spreadsheet three times. I haven't GOT Dom's spreadsheet. Nobody's got Dom's spreadsheet. I'm not sure Dom's got it."`),
    { choice: [
      OPT(`"So how does anyone get picked?"`, [
        WI(`"Make a noise she can hear from the mainland." He looks at the empty chair beside him, once. "She'll hear it. She always does."`),
        AFF("willas", 1, "Asked straight"),
        NOTE("lilia", "There are no tryouts for the Battle Team: the captain picks. 'Make a noise she can hear from the mainland.'")]),
      OPT(`"Is the captain here?"`, [
        WI(`"Mainland. Playing the pros." Fast, proud, and a little lonely. "Back Monday. She always is."`), LEARN("lilia_9")])
    ] }
  ],
  again: [WI(`"Still no sheet. Still a nice table."`)]
});

TALK("willas", "bonfire", {
  main: [
    { when: (s) => s.day !== 5, jump: "after" },
    IF((s) => s.minutes >= 1140 && s.minutes < 1320, N("Willas has been put in charge of the grill, half an oil drum on bricks, and defends it from Commons first-years with a pair of tongs.")),
    WI(`"Mama trusts me with the grill. One year. Nobody else gets the grill." He flips something. "Firelight duels at quarter past eight, if you want one. They don't count. Never count. Best games of the year."`),
    LEARN("willas_x_bonfire_grill"),
    { choice: [
      OPT(`"Play me. Firelight rules."`, [
        WI(`"After the shell." He points the tongs at you. "I'll go easy on you. That's a lie. I can't go easy. I've tried."`),
        AFF("willas", 1, "Asked for a game")]),
      OPT(`"You're good at this."`, [
        WI(`"At sausages?" Startled, then oddly pleased. "Dad fixes buses. I fix sausages. Family trade."`),
        NOTE("willas", "His father is a bus mechanic; Willas can fix nearly anything, sausages included."), LEARN("willas_5")])
    ] },
    { jump: "done" },
    { label: "after" },
    WI(`"Burned my thumb on the grill last night. Worth it. Mama called me a good boy in front of a second-year."`),
    LEARN("willas_x_bonfire_grill"),
    { label: "done" }
  ],
  again: [WI(`"Sausage? No? More for the Commons."`)]
});

TALK("willas", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    IF((s) => s.minutes >= 660 && s.minutes < 960, N("Down at the harbor, Willas carries crates of something clinking from a cart to the back door of The Mulligan, two at a time, for no money at all.")),
    WI(`"Saturday. Captain's on the mainland, playing the pros. I'm here, lifting things." He stacks another crate. "Everybody's where they're good."`),
    LEARN("lilia_9"),
    { choice: [
      OPT(`"You're good at more than lifting."`, [
        N("He stops. Puts the crate down."),
        WI(`"…Yeah, well." Gruff, clumsy, and twice as sincere. "Say that in a team meeting sometime. Loud."`),
        AFF("willas", 2, "Said I'm good at more than lifting")]),
      OPT("Pick up a crate.", [
        N("You pick up a crate. It is much heavier than his looked."),
        WI(`"Lift with your legs, you absolute coat hanger. Sorry. Legs. Like that."`),
        LEARN("willas_habit"),
        AFF("willas", 1, "Picked up a crate")])
    ] },
    { jump: "done" },
    { label: "sun" },
    WI(`"Josie paid me in fries for yesterday's crates. Best wage I've had all year."`),
    { label: "done" }
  ],
  again: [WI(`"Last crate. Then tea. You know the drill."`)]
});

TALK("willas", "beach", {
  main: [
    IF((s) => (s.day - 1) % 7 === 6 && s.minutes >= 900 && s.minutes < 1080, N("In Mama Odalys's kitchen, Willas sits on the end of the bench peeling a mountain of plantains with a knife too small for his hands, and does not look like a fourth-year at all.")),
    WI(`"Sundays I come home." He nods at the stove. "Started here. Bungalow five. She still makes me peel."`),
    NOTE("willas", "Started in the Commons, and comes back to Mama Odalys's kitchen most Sundays."),
    LEARN("willas_1"),
    WI(`"Heard the cove's mad today. Beach day. Volleyball, a rope swing, Nathan Whisper landing on a playmat from a height." A grin. "Every year. There's always a Nathan."`),
    { choice: [
      OPT("Take a knife and help peel.", [
        N("You take the second knife. He shows you the trick with the thumb without being asked, and then pretends he didn't."),
        AFF("willas", 1, "Helped peel")]),
      OPT(`"Does the captain ever come down here?"`, [
        WI(`"Once. Ate three plates and said it was the best food on the island." He looks at the plantain. "Mama's never forgiven her for only coming once."`)])
    ] }
  ],
  again: [WI(`"Peel. Don't talk. She can hear us."`)]
});

TALK("willas", "week2", {
  main: [
    WI(`"First sheet's up. Read it, don't marry it." He leans on the railing with a paper cup of tea. "My first sheet I was a hundred and thirty-something. Look at me now. Fourth year, Battle Team, carrying everybody's luggage."`),
    LEARN("willas_x_first_year"),
    WI(`"First team match of the season's coming. There'll be threads about me by Friday." A shrug, too hard. "Let 'em. I read them first. Nothing they say is worse than what I've already read."`),
    LEARN("willas_4"),
    { choice: [
      OPT(`"Then don't read them."`, [
        WI(`"Can't help it. It's like a scab." Then, grudgingly: "…Thanks. That's a nice thing to say. Don't say it again, I'll go soft."`)]),
      OPT(`"You're on that team for a reason."`, [
        WI(`"Yeah? Name one." You do. He goes red to the ears.`),
        WI(`"…Right. Well. Don't spread it about."`),
        AFF("willas", 1, "Named a reason")])
    ] }
  ],
  again: [WI(`"Sheet, tea, Arena. Monday's a good day. Don't tell anyone."`)]
});


// ══════════════════════ BEX ══════════════════════
TALK("bex", "post_placement", {
  main: [
    N("Outside the Broadcast Studio, Bex Calloway talks into her cat-eared headset while walking a tight circle, the way some people pace and some people orbit."),
    IF(W(3), BE(`"BREAKING: Wildcard goes three for three. Chat, he's not even pretending to be humble about it."`)),
    Object.assign(LEARN("bex_habit"), { when: W(3) }),
    IF(W(2), BE(`"BREAKING: Wildcard goes two and one. Solid. Boring. Chat hates solid." To you, off the side of her mouth: "I love it."`)),
    IF(W(1), BE(`"BREAKING: Wildcard one and two. Chat's saying 'overrated'." Off the side of her mouth: "Chat says that about everyone on day one, Storm. It's a reflex."`)),
    IF(W(0), BE(`"Off-mic." She taps the headset; the little light goes dark. "Nothing and three. Chat doesn't need that today. Tomorrow, maybe. Today, no."`)),
    TELL("bex", "rowan_x_placement_record"),
    { choice: [
      OPT(`"Off the record: my hands shook."`, [
        BE(`"Off the record means off." The light stays dark. "I keep bargains. That one's yours. Bring me something better sometime and we're square."`),
        TELL("bex", "rowan_x_hands_shake"),
        LEARN("bex_6"),
        AFF("bex", 1, "Trusted me off the record"),
        NOTE("bex", "Keeps her bargains: off the record means off.")]),
      OPT(`"Give chat a quote: 'Ask me again in spring.'"`, [
        BE(`"Ooh. Ominous." She types it with one thumb. "Chat's losing its mind. Good quote, Storm."`),
        AFF("bex", 1, "Gave me a quote")])
    ] }
  ],
  again: [BE(`"Arrival day's the best day, Storm. Nobody's got a reputation yet. By Friday everybody will."`)]
});

TALK("bex", "evening1", {
  main: [
    N("On the steps of the Broadcast Studio, Bex sits with a laptop on her knees, her headset round her neck and a slice of cold pizza beside her, cutting today together: the ferry coming in, the Quad, the domes."),
    BE(`"Arrival-day package. Thirty-eight faces, three minutes, no reputations." She scrubs back and forth. "That's the fun bit. Next week they'll all have nicknames. Some of them will even be mine."`),
    LEARN("bex_2"),
    BE(`"The kid from the Tower, three and nothing? Not going on air." Flat, final, not for discussion. "She's fourteen. She gets to be a person first. I've got rules too, Storm. I just don't print them."`),
    NOTE("bex", "Will not put Georgie on air: 'She's fourteen. She gets to be a person first.'"),
    LEARN("bex_x_protects_georgie"),
    { choice: [
      OPT(`"You look tired."`, [
        N("She blinks. Off-mic and tired, she is slower, and wryer."),
        BE(`"…Yeah. Thanks for noticing. Nobody notices the one holding the camera." A half-smile. "Sit. Don't touch the red button."`),
        LEARN("bex_like_6"),
        AFF("bex", 2, "Said I look tired")]),
      OPT(`"Who gets the worst nickname?"`, [
        BE(`"Whoever asks for a good one." A grin. "Never ask. Fatal."`)])
    ] }
  ],
  again: [BE(`"Three minutes and eleven seconds, Storm. The eleven seconds are Nathan."`)]
});

TALK("bex", "day2", {
  main: [
    BE(`"Clatter day! I had the board on three mics. The first-years go clack-clack-clack, and then one long ugly rattle at the bottom, like a shopping cart down a staircase."`),
    BE(`"The Top Deck goes out Tuesdays and Fridays, but the season premiere's next Tuesday. Tonight's a rehearsal for an audience of one: me." She clicks her pen. "Tough crowd."`),
    LEARN("bex_x_premiere"),
    { choice: [
      OPT(`"Can I come to the premiere?"`, [
        BE(`"Doors at six-thirty, on air at seven. Studio audience." Her eyes narrow. "If you come, I might pull you on for thirty seconds. Live. Nerves of steel?"`),
        N("You say something noncommittal."),
        BE(`"That's a yes. Chat'll love it."`),
        NOTE("bex", "The Top Deck's season premiere is on Day 9: doors at 18:30, on air at 19:00. She may pull you on air.")]),
      OPT(`"Who's on your ones to watch?"`, [
        BE(`"Can't tell you. It's the show." A beat. "Gideon Pryce. Ashton Beaumont-Lyle. And somebody with an online handle and a storm deck." She winks. "Joke. Mostly."`)])
    ] }
  ],
  again: [BE(`"Rehearsal went great. My audience of one gave it a standing ovation. I was standing anyway."`)]
});

TALK("bex", "classes", {
  main: [
    BE(`"Ms. Laurent made me read the weather today. I made it sound like a scandal. 'Light winds from the west — and they're not alone.'"`),
    BE(`"Casting's the only class where shouting is the homework." She taps a cat ear. "First-years keep asking if I'll commentate their ranked games. Babe, I commentate everything. That's the whole problem."`),
    { choice: [
      OPT(`"Do me a commentary, then."`, [
        BE(`"And here's the Wildcard, tall, worried, hands in pockets because they're shaking — he looks at the commentator — he's going to ask her something — he does!" A grin. "Free sample."`),
        TELL("bex", "rowan_x_hands_shake"),
        AFF("bex", 1, "Asked for a sample")]),
      OPT(`"What happens when you're off-mic?"`, [
        BE(`"Off-mic I'm boring." A shrug, a little too quick. "Nobody wants that segment."`),
        NOTE("bex", "Has never broadcast a single thing about herself."), LEARN("bex_8")])
    ] }
  ],
  again: [BE(`"'Light winds from the west, and they're not alone.' Laurent gave me a B. She was laughing."`)]
});

TALK("bex", "club_fair", {
  main: [
    IF((s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020, N("The Top Deck's stall is a card table, a hand-painted banner and three monitors running last year's best moments on a loop. Bex stands on a chair with a megaphone she does not need.")),
    BE(`"Crew shifts! Camera, cables, running for coffee! Glamour, babe, pure glamour!" She hops down. "Storm! Come to sign up? No. You're talent, not crew. I can tell by the shoes."`),
    IF(MET_("jessica"), BE(`"Your Miss Montclair turned me down for a segment. Politely. Like a duchess returning a gift." Delighted. "I'm going to get her. I've never wanted a booking so much."`)),
    Object.assign(LEARN("bex_x_wants_jessica"), { when: MET_("jessica") }),
    { choice: [
      OPT(`"Sign me up anyway."`, [
        BE(`"For what, cables?" She considers you. "…Fine. Crew shifts start at the premiere. Bring tape. Everyone forgets tape."`),
        { flag: "bex_crew_signed" },
        AFF("bex", 1, "Signed up for crew"),
        NOTE("bex", "Signed you up for crew shifts on the Top Deck, from the premiere on."), TELL("bex", "rowan_x_top_deck_crew")]),
      OPT(`"What's the best thing you've ever streamed?"`, [
        BE(`"Two weeks on the summer circuit with a boy in a cravat." Instantly. "I dumped him live on air. Highest-rated segment of the year. He sent me a rose afterwards. A rose, Storm."`),
        NOTE("bex", "Dated Ashton Beaumont-Lyle for two weeks on the summer circuit, and ended it live on air."),
        LEARN("bex_4"),
        REL("ashton", "bex")])
    ] }
  ],
  again: [BE(`"Fourteen crew sign-ups! Nine of them want to be talent. Classic."`)]
});

TALK("bex", "bonfire", {
  main: [
    IF((s) => s.day === 5, BE(`"Covered the bonfire from the cliff with a long lens. Very moody. Very 'the first-years discover fire'." She scrubs through footage. "Spill. Who did something stupid?"`)),
    IF((s) => s.day !== 5, BE(`"Last night's bonfire is trending in a chat of four hundred people, three hundred of whom were there." She yawns. "Peak Commons. Spill anyway. Who did something stupid?"`)),
    { choice: [
      OPT("Give her something harmless.", [
        N("You give her the marshmallow that caught fire and the second-year who shrieked about it."),
        BE(`"Weak, but sourced. I'll take it."`),
        AFF("bex", 1, "Brought me something sourced")]),
      OPT(`"Nothing's news tonight."`, [
        BE(`"Ooh. Loyalty to sources." Approvingly. "That's a good look on you, Storm. Annoying. But good."`),
        LEARN("bex_like_8"),
        AFF("bex", 1, "Kept faith with his sources")])
    ] }
  ],
  again: [BE(`"Long lens, moody, done. The fire looks great. Nobody's face does. Perfect."`)]
});

TALK("bex", "town", {
  main: [
    { when: (s) => s.day !== 6, jump: "sun" },
    BE(`"Market day! I come for the gossip and stay for the fried dough." She drops her voice by one notch, which is a lot for her. "BREAKING, off the record: Beaumont-Lyle, single by a quarter past nine. Mid-length. The lifeguard laughed."`),
    LEARN("ashton_x_sunny_ended", "bex_3"),
    BE(`"I'm not running it. Too easy. And he'd enjoy it."`),
    { choice: [
      OPT(`"Going to the Night Market tonight?"`, [
        BE(`"Lanterns at six. I'll be at the fortune tent, asking Madame Oru to read my rivals' decks instead of mine." A grin. "She won't. I ask every time."`)]),
      OPT(`"Do you ever stop working?"`, [
        BE(`"Gossip is what other people do. I'm infrastructure." Then, unexpectedly, off-mic: "…No. Not really. It's fine. Infrastructure doesn't get tired."`),
        AFF("bex", 1, "Asked about me")])
    ] },
    { jump: "done" },
    { label: "sun" },
    BE(`"Night Market last night. Madame Oru wouldn't read my rivals' decks. She read mine." A pause, very unlike her. "I'm not telling you what she said. I'm not telling ANYONE what she said."`),
    LEARN("bex_x_oru_reading"),
    { label: "done" }
  ],
  again: [BE(`"Fried dough number three, Storm. Don't put that in the show."`)]
});

TALK("bex", "beach", {
  main: [
    IF((s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1020, N("Bex has set up a tripod at the top of the cove and is filming everything below it with the expression of somebody watching a nature documentary she is personally producing.")),
    BE(`"Pippa's shooting stills, I'm shooting chaos. Nathan just cannonballed onto somebody's playmat. I've got it from two angles." Pure joy. "The premiere's opening with that. Sorry, Nathan."`),
    LEARN("nathan_x_cannonball"),
    BE(`"Not the kid at the towel table, though." The lens swings carefully away from a very large sun hat. "She's off-limits. Everyone in chat knows. Anyone who forgets gets reminded."`),
    LEARN("bex_x_protects_georgie"),
    { choice: [
      OPT(`"Want a hand with the tripod?"`, [
        BE(`"Hold that leg. It wobbles. I built this rig myself out of three dead ones." Proud, quick. "Everything in the studio's second-hand. Including me, on a Monday."`),
        AFF("bex", 1, "Held the tripod"),
        NOTE("bex", "Built the Top Deck's whole rig herself, from second-hand gear."), LEARN("bex_5")]),
      OPT(`"You're careful with Georgie."`, [
        BE(`"Rule one." Flat. "Some things aren't content, Storm."`),
        LEARN("bex_x_protects_georgie"),
        AFF("bex", 1, "Noticed rule one")])
    ] }
  ],
  again: [BE(`"Two angles of Nathan. A masterpiece."`)]
});

TALK("bex", "week2", {
  main: [
    IF((s) => s.day === 8, BE(`"Premiere tomorrow! Ladder predictions, ones to watch, rules quiz. I've written eleven jokes and two of them are legal."`)),
    IF((s) => s.day > 8, BE(`"The premiere went out! Ratings were great. I'm told I said 'Storm' eleven times." Not remotely sorry. "It's stuck, babe. You're Storm now."`)),
    IF((s) => s.day === 8, BE(`"Chat's already calling you Storm, by the way. I may have started that."`)),
    NOTE("bex", "Gave you your nickname: 'Storm'. It stuck."),
    LEARN("rowan_x_storm", "bex_2"),
    TELL("bex", "rowan_x_storm"),
    { choice: [
      OPT(`"Storm's fine. I like it."`, [
        BE(`"Good, because it's done. My nicknames are like tattoos: permanent, and nobody asked."`),
        AFF("bex", 1, "Took the nickname well")]),
      OPT(`"Can I pick my own nickname?"`, [
        BE(`"Nobody picks their own. That's the rule. The second you pick one, it's a brand, and brands are boring." A beat. "Storm's good, though. You're welcome."`)])
    ] }
  ],
  again: [BE(`"Storm! Stay interesting!"`)]
});

TODPASS("bex", [
  BE(`"Whatever happened at Fiona's fire last night, I wasn't there and it isn't news." She taps the headset; the light is dark. "I keep a list of things that aren't news. It's longer than you'd think."`), LEARN("bex_x_not_news")
]);

// ══════════════════════ PLÄTZE ══════════════════════
// Zeitfenster in Stunden (dezimal); Bedingungen nach der echten Stufe (REAL) bzw. Tag und Wochentag (Tag 1 = Montag).
const H = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
const EP = (...e) => (s) => e.indexOf(REAL(s)) >= 0;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const FROM = (d) => (s) => s.day >= d;
const DOW = (...w) => (s) => w.indexOf(((s.day - 1) % 7 + 7) % 7) >= 0;   // 0 = Montag … 5 = Samstag, 6 = Sonntag
const NOT = (f) => (s) => !f(s);
const ALL = (...f) => (s) => f.every((g) => g(s));
const FIRSTY = new Set(["georgie", "jessica", "anni", "ashton", "gideon", "magnus", "branden"]);
const TODLATE = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) && s.minutes >= 1290;
const BR_TOD1 = (s) => s.day >= 5 && s.day <= 7 && s.minutes >= 960 && s.minutes < 1050 && !s.flags["tod_invited"];   // 90-people.js, tod1
let seq = 0;
const SPOT = (id, lid, spot, ...cond) => {
  const c = ALL(...cond), tag = "g4_" + (seq++);
  STORY.talkAt.push({ id, lid, spot, tag, when: (s) => { try {
    if (FIRSTY.has(id) && TODLATE(s)) return false;
    if (id === "branden" && BR_TOD1(s)) return false;
    return !!c(s); } catch (e) { return false; } } });
};
const BOARD2 = DAY(2), BOARD8 = DAY(8), FAIR = ALL(DAY(3), H(14.5, 17));
const Q = "campus_core";
// Das Atrium (spectral__0) ist für Rowan immer zu (91-ambient.js, LOCKS); alle Tower-Plätze stehen draußen: vor dem Eingang oder auf der Terrasse.
// Georgie: abends auf der Terrasse (zählt laut Thandi nicht als „draußen“), morgens mit Jessica vor dem Eingang, mittags in der Bibliothek
SPOT("georgie", "spectral_terrace", ["spectral", 20, 43], EP("evening1"), H(18, 21));
SPOT("georgie", "spectral_lobby", ["spectral", 35, 32], FROM(2), H(7, 8), (s) => !((s.day === 2 || s.day === 8) && s.minutes >= 450));
SPOT("georgie", "quad", [Q, 44, 33], DAY(2, 8), H(7.5, 9));
SPOT("georgie", "library", ["campus_core__0", 27, 12], FROM(2), H(11.5, 14), NOT(DAY(6)));
SPOT("georgie", "spectral_terrace", ["spectral", 22, 44], FROM(2), H(18, 20.5));
SPOT("georgie", "quad", [Q, 21, 28], FAIR);
SPOT("georgie", "cafe", ["town_north__0", 2, 11], DAY(6), H(10.5, 13.5));
SPOT("georgie", "beach_cove", ["tide", 45, 31], DAY(7), H(14, 17.5));
// Jessica
SPOT("jessica", "spectral_terrace", ["spectral", 21, 42], EP("evening1"), H(18, 21.5));
SPOT("jessica", "spectral_lobby", ["spectral", 34, 32], FROM(2), H(7, 8));
SPOT("jessica", "quad", [Q, 43, 25], FAIR);
SPOT("jessica", "bonfire_pit", ["commons", 43, 32], DAY(5), H(19, 22));
SPOT("jessica", "night_market", ["harbour", 38, 17], DAY(6), H(18.5, 21.5));
SPOT("jessica", "main_street", ["town_north", 42, 17], FROM(7), DOW(6), H(11, 14));   // sonntags (im Tagesplan stand sie dort auf Bex' Kachel)
// Anni
SPOT("anni", "library", ["campus_core__0", 11, 12], EP("post_placement"));
SPOT("anni", "spectral_lobby", ["spectral", 39, 31], EP("evening1"), H(18, 22));
SPOT("anni", "library", ["campus_core__0", 11, 12], FROM(2), H(12, 14), NOT(DAY(6, 7)));   // mittags (Lücke im Tagesplan): Regelhefte nach Ausgabe
SPOT("anni", "quad", [Q, 23, 33], FAIR);
SPOT("anni", "night_market", ["harbour", 30, 17], DAY(6), H(19, 21.5));
// Ashton
SPOT("ashton", "spectral_terrace", ["spectral", 26, 42], EP("evening1"), H(18, 23));
SPOT("ashton", "quad", [Q, 27, 35], FAIR);
SPOT("ashton", "bonfire_pit", ["commons", 48, 32], DAY(5), H(19, 22));
SPOT("ashton", "main_street", ["town_north", 44, 16], DAY(6), H(13, 17));
SPOT("ashton", "beach_cove", ["tide", 52, 28], DAY(7), H(14, 17));
// Gideon
SPOT("gideon", "quad", [Q, 42, 31], EP("post_placement"));
SPOT("gideon", "spectral_terrace", ["spectral", 33, 42], EP("evening1"), H(18, 22.5));
SPOT("gideon", "quad", [Q, 21, 37], FAIR);
// Magnus
SPOT("magnus", "spectral_lobby", ["spectral", 31, 27], EP("post_placement"));
SPOT("magnus", "quad", [Q, 44, 32], EP("evening1"), H(18, 22));
SPOT("magnus", "quad", [Q, 45, 32], DAY(2, 8), H(7.5, 9));
SPOT("magnus", "quad", [Q, 45, 28], FAIR);
SPOT("magnus", "card_shop", ["town_north__2", 7, 13], DAY(6), H(12, 17.5));
// Branden (ab sieben muss er drinnen sein; am Bonfire-Abend bis halb neun, dann holt ihn Thandi)
SPOT("branden", "spectral_lobby", ["spectral", 36, 35], EP("evening1"), H(18, 19));
SPOT("branden", "spectral_lobby", ["spectral", 36, 35], FROM(2), H(18, 19));
SPOT("branden", "quad", [Q, 46, 29], FROM(2), H(11, 14), NOT(DAY(6)));
SPOT("branden", "quad", [Q, 47, 33], FAIR);
SPOT("branden", "bonfire_pit", ["commons", 44, 36], DAY(5), H(19, 20.5));
SPOT("branden", "arcade", ["harbour__2", 6, 10], DAY(6), H(12, 15.5));
SPOT("branden", "beach_cove", ["tide", 50, 32], DAY(7), H(14, 17.5));
// Zeynep (Tag 1 bis ~17:45 im Dome, 90-people.js)
SPOT("zeynep", "duel_terraces", ["campus_west", 54, 46], EP("evening1"), H(18, 22));
SPOT("zeynep", "quad", [Q, 42, 32], DAY(2), H(7.5, 9));
SPOT("zeynep", "quad", [Q, 42, 32], FROM(8), DOW(0), H(7.5, 8.75));
SPOT("zeynep", "quad", [Q, 24, 31], FAIR);
SPOT("zeynep", "harbor", ["harbour", 38, 36], FROM(6), DOW(5), H(12.5, 17));
// Willas (Tag 1 bis 18:00 am Tor, 91-ambient.js)
SPOT("willas", "bar", ["harbour", 49, 16], EP("evening1"), H(18, 23));
SPOT("willas", "quad", [Q, 46, 27], FAIR);
SPOT("willas", "bonfire_pit", ["commons", 49, 34], DAY(5), H(19, 22));
SPOT("willas", "harbor", ["harbour", 24, 19], DAY(6), H(11, 16));
SPOT("willas", "commons_kitchen", ["commons__0", 7, 5], FROM(7), DOW(6), H(15, 18));
// Bex (Tag 1 bis 18:00 vor dem Studio, 91-ambient.js)
SPOT("bex", "broadcast_studio", ["campus_east", 34, 17], EP("evening1"), H(18, 23));
SPOT("bex", "quad", [Q, 41, 25], FAIR);
SPOT("bex", "beach_cove", ["tide", 40, 29], DAY(7), H(14, 17));
})(defineWorld,defineScene);
</script>
