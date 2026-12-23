<script>/* 55g-victims-weave2.js */
// WER IN AKT 2 MIT DER PARTNERIN FÄLLT, STEHT IN AKT 1 SICHTBAR NEBEN IHR (Spielgestalter 9.12.2026; Bibel plot.HOSTS.pippa.victims,
// plot.HOSTS.inya.victims, HOSTS._common.victims). Alles hier ist Akt-1-Alltag: Freundschaft, Reibung, Komik. Kein Vorzeichen, kein
// Abschied, keine besondere Bedrohung oder Zärtlichkeit um eine Figur; nichts deutet auf Tag 26 und danach.
//
//   PIPPA → GEORGIE (Pippas „kleine Schwester“ seit der Fähre; Pippa prüft, ob sie gegessen hat):
//     · pippa_darkroom (Ereignis pp_pippa_darkroom, Tag 18 = Donnerstag, Pippas zwei Stunden in der Dunkelkammer, 15:30–17:00, nur auf dem
//       Campus): mit Pippa-Route ODER wenn Rowan die Dunkelkammer sehen wollte (talk_pippa_darkroom, 93-talk-g3.js; damit wird der Haken
//       eingelöst). Der Schrank des Fotoklubs hinter der Pinnwand der Student Lounge (dort hängt die Rota, 54-movie-night.js; Pippas
//       eigene Kammer im alten Zählerraum der Tunnel, Bibel, richtet sie sich erst später ein, weil die Klubkammer ausgebucht ist). Georgie ist
//       „die Uhr“ (Belichtung, Entwickler, Stopp, Fixierer in ihrer Tischsprache). Der erste Abzug: Pippa am Strand (Foto pippa_gh_by_rowan
//       aus pippa_golden_hour) oder Georgie am Strandtisch (Tag 6). Georgie geht um halb fünf (Thandis Buch bzw. Donnerstagsanruf, georgie_6);
//       an der Tür sagt sie Rowan, was Pippa über ihn sagt. Danach allein: das versprochene Foto (pippa_photo_promised → pippa_photo_given,
//       PROMISES in profile-ui.js) bzw. Rowan auf der Trockenleine. Flags: pippa_darkroom_done, pippa_photo_given.
//     · pippa_tower_walk (Ereignis pp_pippa_tower_walk, Tag 21–22, 19:00–19:40, nur auf dem Campus): mit Pippa-Route oder Pippa ab Friend
//       (BOND 2). Pippa und Rowan bringen Georgie vor acht zum Spectral Tower; Georgie fragt ein Verb ab (georgie_like_2), Pippa trägt sie in
//       Thandis grünes Buch ein; an der Tür lädt Georgie Rowan selbst wieder ein. Flag pippa_tower_walk_done.
//   INYA → GIDEON (er hat in Woche 2 herausgefunden, wer „Inya Bell“ ist, und kann es nicht lassen, es ihr höflich anzudeuten):
//     Rowan sieht es dreimal; jede Andeutung bleibt für ihn undurchsichtig. Gideon sagt nie einen Namen, nie „Kaboom“, nie „grandfather“;
//     nur Dinge, die stimmen und die Inya treffen (die Insel kennt sie zu gut, ihr Geburtstag steht in einer Akte, eine Organisatorin mit
//     ihren Händen). Was Rowan sicher weiß (inya_x_green_door, „Brochures lie.“), darf er wiedererkennen; mehr nicht. Inya erklärt nichts
//     (Akte: „Sie spricht davon nie mit Rowan“). Eingreifen ist möglich, aber sie hasst es, wenn man für sie spricht (inya_x_be_asked).
//     · inya_gid_terraces (Ereignis pp_inya_gid_terraces, Tag 15–17, 16:00–18:00, Campus): Inya ab Friendly oder Route holt Rowan zu
//       einem Übungsspiel auf die Duel Terraces. Gideon: der Pfad hinter dem Leuchtturm, „summers here“.
//     · inya_gid_bday (Ereignis pp_inya_gid_bday, Tag 18, 16:00–18:30, Campus, nur Inya-Route): Inya flieht vor ihrem Geburtstag
//       (Kuchen um sieben in Mamas Küche, 93-talk-g1.js/93-talk-g3.js; die Kuchenszene selbst: inya_bday_cake/inya_bday_walk in
//       55i-inya-pippa.js); Gideon gratuliert über den Quad: „I read it.“
//     · inya_gid_lunch (Ereignis pp_inya_gid_lunch, Tag 23–25, 12:00–13:30, Campus): Route oder Inya ab Friend. Mittag in der Mess;
//       Gideon über ihre Hand am Bleistift und eine Organisatorin auf dem Festland. Fehlgriff: ihn danach fragen (Inya −2).
//       Liest aus 55j-cup-week.js: inya_e2_done (Rowans Gedanke zu „Miss Bell“); nach einer verpatzten Bucht (vars.cupwk_cove = fail)
//       holt sie ihn nicht zum Mittag. Mit inya_equal (Feuerstelle, inya_just_bell in 55j) eine Zeile zu den Commons.
//     Flags: inya_gid_terraces_done, inya_gid_bday_done, inya_gid_lunch_done; Wahl in vars.inya_gid_t / inya_gid_b / inya_gid_l
//       (step/stand/ask/quiet). Gelesen: knows_inya_name (Freshman-Cup-Liste Tag 19, gesetzt in 55h-freshman-cup.js cup_roster) und
//       inya_told_rowan (sie hat es ihm am Abend ihres Geburtstags selbst gesagt, inya_bday_walk in 55i): nur Rowans Gedanke.
//   MARIT → CAS: Cas steht auf der Route in Probe (Tag 14–18) und Matinee (Tag 21) neben ihr (42c-marit-play.js); dazu lilia_gossip
//     (55e-captains-choice.js, Tag 23–26): Cas erzählt die Rekrutierung als Sendung für Marit.
// Alle Ereignisse warten, solange ein anderes fällig ist oder in der nächsten Stunde ansteht (QUIET, wie 55f-saoirse-fan.js).
// Neue Fakten: data/knowledge/k68-victims-weave2.json.
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NOT = (f) => (s) => !f(s);
const AND = (...f) => (s) => f.every(g => g(s));
const OR = (...f) => (s) => f.some(g => g(s));
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AL = { georgie: "Girl with a plush dragon", gideon: "Boy in white gloves", thandi: "Girl with a green book" };
const SAY = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const MT = (id) => (s) => !!(s.flags || {})["met_" + id], UN = (id) => (s) => !(s.flags || {})["met_" + id];
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const HASPHOTO = (id) => (s) => (s.photos || []).some((p) => p.id === id);
const SET = (k, v) => ({ run: (s) => { V(s)[k] = v; } });
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const MINE = new Set(["pp_pippa_darkroom", "pp_pippa_tower_walk", "pp_inya_gid_terraces", "pp_inya_gid_bday", "pp_inya_gid_lunch"]);
let probing = false;
const QUIET = (s) => {
  if (probing) return false;
  probing = true;
  try {
    for (const ev of (W.events || [])) {
      if (!ev || !ev.scene || MINE.has(ev.id)) continue;
      if (ev.once !== false && s.eventsDone && s.eventsDone[ev.id || ev.scene]) continue;
      if (ev.day != null && ev.day !== s.day) continue;
      if (ev.at && ev.at !== s.location) continue;
      const f = ev.from != null ? HM(ev.from) : 0, t = ev.to != null ? HM(ev.to) : 1440;
      if (t <= s.minutes || f > s.minutes + 60) continue;
      let ok = false;
      try { ok = typeof ev.when === "function" ? !!ev.when(s) : (typeof cmpCond === "function" ? !!cmpCond(s, ev.when) : !ev.when); } catch (e) { ok = true; }
      if (ok) return false;
    }
    return true;
  } finally { probing = false; }
};

// ═══════════════ Pippa · die Dunkelkammer (Tag 18) ═══════════════
const DR_ASKED = F("talk_pippa_darkroom");
const GH = HASPHOTO("pippa_gh_by_rowan");
scene("pippa_darkroom", { steps: [
  { show: "pippa" },
  N("Pippa finds you with a shoebox under one arm, the camera round her neck and the look of somebody about to be late for her own good news."),
  IF(DR_ASKED, SAY("pippa", "\"Thursday! Darkroom! You said you'd like to see how it works, ages ago. I wrote it down. Two hours, and the second-years aren't allowed in.\"")),
  IF(NOT(DR_ASKED), SAY("pippa", "\"Thursday's my darkroom. Two hours, nobody else allowed in. I've never taken anybody.\" Fast: \"I'm taking you. If you want.\"")),
  SAY("pippa", "\"Georgie's coming too. She's staff.\""),
  { choice: [
    OPT("\"Show me.\"", [
      SAY("pippa", "\"Good. Mind the shoebox. It's a week of my life.\"") ]),
    OPT("\"Not today, Pippa. Sorry.\"", [
      SAY("pippa", "\"No, course. The cupboard'll keep. It's very good at keeping.\" The grin arrives a little late."),
      NOTE("pippa", "Asked Rowan along to her two hours in the photo club's darkroom on a Thursday. He couldn't come."),
      { flag: "pippa_darkroom_done" },
      { time: 3 },
      { end: true } ])
  ] },
  { goto: "student_lounge", travel: 10 },
  N("The photo club's darkroom is a cupboard at the back of the Student Lounge, behind the corkboard with the rota on it. A towel is nailed over the gap under the door. A sign says: KNOCK. THEN WAIT. THEN KNOCK AGAIN."),
  { show: "georgie" },
  N("Inside it smells of vinegar and warm dust. [[georgie|A small girl with a plush dragon]] is already on the only stool, with a darkroom clock the size of a dinner plate in her lap, sitting very straight."),
  IF(MT("georgie"), SAY("georgie", "\"Hello, Rowan. I'm the clock.\" A small pause. \"I mean, I've got the clock. Pippa says it's the same job.\"")),
  IF(UN("georgie"), SAY("georgie", "\"Hello. I'm the clock.\" A small pause. \"I mean, I've got the clock. Pippa says it's the same job.\"")),
  IF(UN("georgie"), SAY("pippa", "\"Georgie, Rowan. Rowan, Georgie. He's come to see how it works. Don't let him near the fixer.\"")),
  IF(UN("georgie"), MET("georgie", "Georgie Santa")),
  SAY("pippa", "\"She had soup at one. I checked.\" To the shelf, not to you: \"I'm only saying it so the room knows.\""),
  SAY("georgie", "\"It was a seven.\" Very quietly. \"The soup.\""),
  LEARN("pippa_2"),
  N("Pippa hangs the camera on a hook by the door. In here, it seems, even she needs both hands."),
  SAY("pippa", "\"Light off. Safelight on. Nobody opens that door, or a week of my life goes gray.\""),
  N("The bulb goes out. A small red lamp comes on over the bench, and the cupboard turns the color of the inside of your eyelids."),
  SAY("pippa", "\"Prints. The first week's rolls, finally. Paper under the enlarger, then the trays.\" She slides a sheet out of a black envelope by feel. \"Georgie?\""),
  SAY("georgie", "\"Exposure eight seconds, on your word. Developer ninety. Stop bath thirty. Fixer five minutes.\" Not one 'um'. \"Agitate every fifteen.\""),
  N("It is the voice she uses at a table. On the stool, in the red light, with the clock in her lap, she sounds like the referee of the cupboard."),
  SAY("pippa", "\"Go.\""),
  SAY("georgie", "\"Eight. Seven. Six. Five —\""),
  N("In the first tray, under Pippa's tongs, a pale sheet goes gray, and the gray becomes somebody. It happens slowly and then all at once."),
  IF(GH, N("It is Pippa, on the Commons Beach at golden hour, at the edge of the wet sand, laughing at herself.")),
  IF(GH, SAY("georgie", "\"That's you.\" Without looking up from the clock. \"You're in one. I said.\"")),
  IF(GH, SAY("pippa", "\"I'm aware, thank you.\" She is pink to the bow tie, which in this light is hard to prove. \"Agitate. We're agitating.\"")),
  IF(NOT(GH), N("It is Georgie, at a towel table on Beach Day, under a borrowed hat much too big for her, laying down a card in front of two third-years.")),
  IF(NOT(GH), SAY("georgie", "\"Pippa. You said you weren't taking pictures of it.\"")),
  IF(NOT(GH), SAY("pippa", "\"I wasn't. I took one. That's different.\" She agitates the tray as if it had started it.")),
  // „A week. Then you'll see.“ (Movie Night, Tag 11: mn_dark_pippa / mn_walk_pippa)
  IF(F("mn_pippa_shot_by_rowan"), N("The next sheet she slides in herself, and for once she doesn't look at the tray. She looks at you, looking at it.")),
  IF(F("mn_pippa_shot_by_rowan"), N("It is Pippa again, gray and silver, in the light of a pirate film: freckles gone to shadow, eyes on a screen you can't see, trying very hard not to look at whoever has the camera.")),
  IF(F("mn_pippa_shot_by_rowan"), SAY("pippa", "\"That's yours. The one you took. I said a week.\" She tips the tray so that it is the right way up for you. \"Nobody's seen it. You're first. That's the rule.\"")),
  IF(F("mn_pippa_shot_by_rowan"), SAY("georgie", "\"I've seen it.\"")),
  IF(F("mn_pippa_shot_by_rowan"), SAY("pippa", "\"You're the clock.\"")),
  IF(F("mn_pippa_shot_rowan"), N("The next sheet stays pale for a long time, and then it is you: blurry at the edges, sharp in the middle, lit gray from the front, at the exact second the captain lost his mask.")),
  IF(F("mn_pippa_shot_rowan"), SAY("pippa", "\"There. A week, I said. That's your face when it isn't doing anything for anybody.\" She pegs it up herself, on the end by the door, where the light will be best. \"I like that one. I'm keeping a print. If that's all right.\"")),
  IF(F("mn_pippa_shot_rowan"), SAY("georgie", "\"His mouth's open.\"")),
  { choice: [
    OPT("Tell her it's a good picture, and say exactly why.", [
      N("You tell her: where the light falls, what the hands are doing, the one thing in the corner you would have cropped."),
      SAY("pippa", "\"You didn't say 'nice'.\" She sounds caught out. \"You never say 'nice'. Georgie, he never says 'nice'.\""),
      SAY("georgie", "\"He said the corner.\" Exact. \"The corner was wrong.\""),
      LEARN("pippa_like_6"),
      AFF("pippa", 1, "Honest about a print") ]),
    OPT("\"Can I do the next one?\"", [
      SAY("pippa", "\"…Yes. Yes! Paper's shiny side up. Georgie counts. You don't touch the enlarger after she says go.\""),
      N("You do the next one. Georgie counts. Somewhere around five you are sure you have heard six, and you take the paper away a beat late."),
      SAY("georgie", "\"Your eight was a nine.\" Not cross; only exact. \"That's why it's dark. Do it again, and count with me, not by yourself.\""),
      N("You do it again, counting with her out loud. It comes up exactly right. Pippa makes a small noise and pretends it was the tray."),
      LEARN("georgie_x_table"),
      AFF("pippa", 1, "Wanted to make a print himself"),
      AFF("georgie", 1, "Counted with me") ]),
    OPT("\"Georgie, how does she know which ones are good?\"", [
      SAY("georgie", "\"She doesn't. Not till the tray.\" She thinks about it. \"That's why she holds her breath.\""),
      SAY("pippa", "\"I do not hold my —\""),
      SAY("georgie", "\"Thirteen seconds. The last one. I had the clock.\""),
      LEARN("georgie_like_5"),
      AFF("georgie", 1, "Asked me, not her") ])
  ] },
  { time: 40 },
  N("Four prints later the drying line across the cupboard is pegged full, and the clock in Georgie's lap says half past four."),
  SAY("georgie", "\"Half past four.\" She gets down off the stool, the clock first and then herself."),
  IF((s) => KNOWS(s, "georgie_6"), SAY("georgie", "\"It's Thursday. I'm not waiting for the telegram.\" A pause. \"I'm just going to be near the mail window.\"")),
  IF((s) => !KNOWS(s, "georgie_6"), SAY("georgie", "\"Thandi's book says half past four. And homework.\" Darkly: \"Verbs.\"")),
  SAY("pippa", "\"Straight up the hill. Apple.\" An apple comes out of the shoebox. \"I know you had soup. Apple.\""),
  N("Georgie takes the apple. At the door she stops with her hand on the towel and looks at you, very straight, the way she looks at a board."),
  SAY("georgie", "\"Pippa says you notice things. She doesn't say that about people. Only about light.\" A small frown. \"Sorry. That was hers to say.\""),
  SAY("pippa", "\"Paper's in the box! Go, go, before the light —\""),
  N("The door opens a hand's width and shuts again, and from outside, with enormous care, the towel is put back over the gap."),
  { exit: "georgie" },
  SAY("pippa", "\"I'm going to put my head in the fixer.\" She doesn't. \"She's fourteen. She says the true thing. It's the worst.\""),
  WITNESS("rowan", "pippa_x_darkroom_georgie"),
  IF(F("pippa_photo_promised"), N("She unpegs a print from the end of the line, already dry, and holds it out by the edges.")),
  IF(F("pippa_photo_promised"), N("It is you, on the first afternoon, by the fountain on the Quad: a crowd of gray collars round you, every one of them looking at the camera except you.")),
  IF(F("pippa_photo_promised"), SAY("pippa", "\"I said you'd get a photograph. A good one. By the end of the week.\" A beat. \"I didn't say which week.\"")),
  IF(F("pippa_photo_promised"), { item: "Pippa's print of the fountain" }),
  IF(F("pippa_photo_promised"), { flag: "pippa_photo_given" }),
  IF(F("pippa_photo_promised"), AFF("pippa", 1, "Kept my promise, finally")),
  IF(NF("pippa_photo_promised"), N("Further along the line, pegged between a gull and the fountain, there is a print of you. Then another. Then, near the end, a third.")),
  IF(NF("pippa_photo_promised"), SAY("pippa", "\"Those are — the light was good. You happened to be in it. A lot.\" She unpegs nothing. \"Don't count them.\"")),
  IF(NOT(ROUTE("pippa")), { choice: [
    OPT("\"Thanks for showing me, Pippa.\"", [
      SAY("pippa", "\"Thanks for coming. Nobody comes into the cupboard. It's a cupboard.\""),
      AFF("pippa", 1, "Came into the cupboard") ]),
    OPT("\"You should have one of you on that line.\"", [
      SAY("pippa", "\"I'm behind it. That's the job.\" Then, quick and light: \"Ask me again when I've got a better nose.\""),
      LEARN("pippa_3") ])
  ] }),
  IF(ROUTE("pippa"), N("For a moment neither of you says anything. The safelight hums. Out in the lounge somebody is losing at cards, loudly, and saying so.")),
  IF(ROUTE("pippa"), SAY("pippa", "\"This is the bit where I'd hide behind the camera.\" She looks at the hook on the wall. \"It's over there. I can't reach it from here.\"")),
  IF(ROUTE("pippa"), { choice: [
    OPT("Kiss her. Ask first.", [
      ME("\"Can I?\""),
      SAY("pippa", "\"…Yes. In the red. Nobody can prove a thing in the red.\""),
      N("You kiss her in the red light, between the drying line and the shelf of brown bottles, and a print of a gull watches the whole thing without comment."),
      AFF("pippa", 2, "Kissed me in the darkroom") ]),
    OPT("Take her hand. Stay where you are.", [
      N("You take her hand. It smells of fixer. She lets you keep it, and does not reach for the hook."),
      AFF("pippa", 1, "Held my hand in the red") ]),
    OPT("\"Show me how the enlarger works.\"", [
      SAY("pippa", "\"…Right. Yes. The enlarger.\" The grin arrives a little late, but it arrives. \"It's very exciting. It has a knob.\"") ])
  ] }),
  { time: 30 },
  SAY("pippa", "\"That's my two hours. Out you go. Mind the towel.\""),
  NOTE("pippa", "Showed Rowan the photo club's darkroom on a Thursday, with Georgie on the stool as the clock."),
  NOTE("georgie", "Kept the darkroom clock for Pippa on a Thursday afternoon while Rowan watched the prints come up."),
  { flag: "pippa_darkroom_done" }
] });

// ═══════════════ Pippa · Georgie heimbringen (Tag 21–22) ═══════════════
scene("pippa_tower_walk", { steps: [
  { show: "pippa" },
  { show: "georgie" },
  N("The light is going amber along the avenue. Pippa comes down it toward you with Georgie beside her: Georgie with a workbook and the plush dragon, Pippa with Georgie's book bag over one shoulder as well as her own camera."),
  IF(UN("georgie"), SAY("pippa", "\"Rowan! This is Georgie. Georgie Santa. She's fourteen, she's got till eight, and there's a hill.\"")),
  IF(UN("georgie"), MET("georgie", "Georgie Santa")),
  IF(MT("georgie"), SAY("pippa", "\"Rowan! We're doing the hill. Georgie's got till eight and a workbook she's pretending isn't hers.\"")),
  SAY("pippa", "\"Walk up with us? You don't have to. You'd be the escort. It's a very important role. There's no salary.\""),
  { choice: [
    OPT("\"Lead on.\"", []),
    OPT("\"Not tonight. Good night, Georgie.\"", [
      SAY("georgie", "\"Good night.\" Very quietly. She is already counting."),
      SAY("pippa", "\"Another time!\" Bright, and only a little late. \"She'll hold you to it. She holds everybody to everything.\""),
      { flag: "pippa_tower_walk_done" },
      { time: 2 },
      { end: true } ])
  ] },
  LEARN("georgie_x_bedtime"),
  N("You go up the avenue three abreast. Georgie counts her steps under her breath, the way she does, and Pippa walks on the side nearest the road without making a thing of it."),
  SAY("pippa", "\"Toothbrush?\""),
  SAY("georgie", "\"In the Tower. It lives in the Tower.\""),
  SAY("pippa", "\"Workbook. Pencil. Ember.\""),
  SAY("georgie", "\"Ember isn't a thing you forget.\" Not cross; only exact. \"She's a dragon.\""),
  N("Somewhere around step two hundred Georgie stops counting and looks up at you instead."),
  SAY("georgie", "\"Rowan. Is it 'swam' or 'swum'?\" A small pause. \"The book says both. It can't be both.\""),
  { choice: [
    OPT("\"'Swam' on its own. 'Swum' needs a 'have' in front of it.\"", [
      SAY("georgie", "\"'I swam.' 'I have swum.'\" She tries them both, the way she tries a line of play. \"…Oh. That's a rule. Why didn't the book just say it's a rule?\""),
      LEARN("georgie_like_2"),
      AFF("georgie", 1, "Explained it like a rule") ]),
    OPT("\"What does the book say exactly?\"", [
      N("She reads it to you, walking, word for word. Halfway through she stops, and reads the line again, and her face clears."),
      SAY("georgie", "\"It's 'have swum'. It says it right there. I only read it too fast.\" A beat. \"You didn't tell me. That's better.\""),
      AFF("georgie", 1, "Let me find it myself") ]),
    OPT("\"Champions don't need verbs, Georgie.\"", [
      N("Georgie gives you a small frown, the one she gives a play that has been worked out to please somebody."),
      SAY("georgie", "\"Champions need verbs. Otherwise they can't say what happened.\""),
      SAY("pippa", "\"She's got you there.\""),
      AFF("georgie", -1, "Called me a champion instead") ])
  ] },
  { goto: "spectral_lobby", travel: 10 },
  N("At the Tower door [[thandi|a junior warden]] is waiting with a green book open on her arm and a pencil already out."),
  N("Pippa signs Georgie in herself, in capitals. You can read it upside down: P. LUND. ONE GEORGIE. FED."),
  SAY("georgie", "\"Good night, Pippa.\" Then, to you, quietly, as if it were a ruling: \"You can come up the hill again. I asked her. She said yes too fast, so it's a real yes.\""),
  SAY("pippa", "\"I did not say it too —\""),
  SAY("georgie", "\"You did. I had the clock.\""),
  N("And she goes in, counting again, Ember under one arm and the workbook held a little way from her, as if it might bite."),
  { exit: "georgie" },
  SAY("pippa", "\"She asked about you at lunch.\" On the way back down, to the avenue rather than to you. \"Whether you're a person who keeps promises. I said yes.\""),
  IF(NOT(ROUTE("pippa")), SAY("pippa", "\"So now you have to be. Sorry. That's how it works with Georgie.\"")),
  IF(ROUTE("pippa"), SAY("pippa", "\"So now you have to be. That's how it works with Georgie.\" A beat. \"It's also how it works with me. I just don't write it in a book.\"")),
  IF(ROUTE("pippa"), N("Halfway down the hill her hand finds yours, in the ordinary way, as if it had been there the whole time and had only now been noticed.")),
  NOTE("pippa", "Walked Georgie up to the Spectral Tower before lights-out with Rowan, and signed her in at the door herself."),
  NOTE("georgie", "Let Rowan walk her up the hill with Pippa, and told him he may come again."),
  WITNESS("rowan", "pippa_x_signs_georgie_in"),
  { flag: "pippa_tower_walk_done" },
  { time: 15 }
] });

// ═══════════════ Inya · Gideon misst (Tag 15–17, Duel Terraces) ═══════════════
const TOLD = F("inya_told_rowan");
const KNOWN = OR(F("knows_inya_name"), TOLD);
scene("inya_gid_terraces", { steps: [
  { show: "inya" },
  N("Inya arrives at a fast walk with her deck box under one arm and a carrot in the other hand, already halfway into the sentence."),
  SAY("inya", "\"Vance. Practice game. Terraces. Rana's behind her sheet and Livvie says I'm 'a lot'.\" A bite of carrot. \"You're a lot too. Come on.\""),
  { choice: [
    OPT("\"Lead on.\"", []),
    OPT("\"Not today.\"", [
      SAY("inya", "\"Fine. Your loss.\" A beat. \"Literally. I'd have won.\""),
      { flag: "inya_gid_terraces_done" },
      { time: 2 },
      { end: true } ])
  ] },
  { goto: "duel_terraces", travel: 10 },
  N("The Duel Terraces at four in the afternoon: stone steps cut into the hill, a table on every step, ranked games murmuring on the high ones. Inya takes a low table by the rail and sits cross-legged on the chair."),
  N("She plays the way she talks: short, in order, and faster than is strictly polite. By turn five there are three bunnies on her side, and every one of them is asking to be killed."),
  { show: "gideon" },
  N("[[gideon|A boy in white gloves]] comes down the steps from the high tables, stops by your table and reads the board without being asked."),
  IF(MT("gideon"), SAY("gideon", "\"Miss Bell. Mr. Vance.\" A small nod to each, exactly the same size.")),
  IF(UN("gideon"), SAY("gideon", "\"Miss Bell.\" A small nod. Then, to you, the same size: \"And the Wildcard.\"")),
  IF(UN("gideon"), SAY("inya", "\"Pryce.\" Without looking up. \"Gideon Pryce. Don't shake his hand, he doesn't.\"")),
  IF(UN("gideon"), MET("gideon", "Gideon Pryce")),
  SAY("gideon", "\"You came up the cliff path this morning, Miss Bell. The one behind the lighthouse that isn't on any map.\" A courteous pause. \"I had to ask a gardener. You didn't.\""),
  SAY("gideon", "\"You know the island remarkably well, for two weeks.\" Softly, as if it were a compliment. \"One might almost think you'd had summers here.\""),
  N("Inya's hand stops over her deck. Then her hood goes up, in one movement, as if somebody had pulled a cord."),
  SAY("inya", "\"Brochures.\" Flat. \"Go and read one, Pryce.\""),
  SAY("gideon", "\"I've read all of them.\" Pleasantly. \"That's rather the point.\""),
  LEARN("inya_x_green_door"),
  TH("That was about something. I don't know what."),
  { choice: [
    OPT("\"She's busy, Gideon. So am I.\"", [
      SET("inya_gid_t", "step"),
      SAY("gideon", "\"Of course.\" Not offended in the least. \"Mr. Vance keeps the door. How very loyal.\""),
      FEEL("gideon", "rowan", -1, "Spoke for Miss Bell at the Terraces")
    ], { hint: "Step in" }),
    OPT("Stay where you are, and look at Gideon until he goes.", [
      SET("inya_gid_t", "stand"),
      N("You say nothing. You look at him, pleasantly, for exactly as long as he looked at the board."),
      SAY("gideon", "\"Ah.\" He adjusts the left glove. \"Well. I shan't keep you from your bunnies.\"")
    ], { hint: "Stand by her" }),
    OPT("\"Which gardener?\"", [
      SET("inya_gid_t", "ask"),
      SAY("gideon", "\"The one with the —\" He stops. For a second he looks as if somebody had moved his chair. \"Well asked, Mr. Vance. I'll remember it.\""),
      AFF("gideon", 1, "Answered my question with a question"),
      LEARN("gideon_4")
    ], { hint: "Question for question" }),
    OPT("Say nothing. Play your card.", [
      SET("inya_gid_t", "quiet"),
      N("You play your card. It is not a good card, but it is on the table, and the table is where everybody's eyes go."),
      SAY("inya", "\"Your turn's over, Vance.\" Not to Gideon. To the table. \"Mine.\"")
    ])
  ] },
  N("Gideon inclines his head to the board, not to either of you, and goes on down the steps toward the harbor road. He does not hurry. He never seems to."),
  { exit: "gideon" },
  IF((s) => V(s).inya_gid_t === "step", SAY("inya", "\"Don't do that.\" She is not looking at you. \"I don't need a fence. I've got a hood.\"")),
  IF((s) => V(s).inya_gid_t === "step", AFF("inya", -1, "Spoke for me to Pryce")),
  IF((s) => V(s).inya_gid_t === "stand", SAY("inya", "\"That was good. The looking.\" A beat. \"Don't tell me how long you can do it. I'll want to beat it.\"")),
  IF((s) => V(s).inya_gid_t === "stand", AFF("inya", 1, "Stood there and let me")),
  IF((s) => V(s).inya_gid_t === "ask", SAY("inya", "\"'Which gardener.'\" The hood comes down an inch. \"He didn't have one. Rude.\" It is, for her, nearly a laugh.")),
  IF((s) => V(s).inya_gid_t === "ask", AFF("inya", 1, "Made Pryce stop mid-sentence")),
  IF((s) => V(s).inya_gid_t === "quiet", SAY("inya", "\"Thanks for not making it a thing.\" Quickly, before it can count: \"It isn't a thing.\"")),
  IF((s) => V(s).inya_gid_t === "quiet", AFF("inya", 1, "Didn't make it a thing")),
  SAY("inya", "\"Don't ask.\" Before you have. \"It's a Tower boy with a library card. Play.\""),
  IF(ROUTE("inya"), N("Under the table, her sneaker finds your ankle and stays there for the rest of the game, as if it had always been the plan.")),
  N("She wins by two bunnies and a Haressassin, and does not say sorry, and buys you nothing, and seems a good deal better for it."),
  WITNESS("rowan", "gideon_x_measures_inya"),
  FEEL("inya", "gideon", -1, "Measured me at the Terraces in front of Vance"),
  NOTE("inya", "Played Rowan a practice game on the Duel Terraces. Gideon stopped at the table and remarked how well she knew the island."),
  NOTE("gideon", "Stopped at Miss Bell's table on the Terraces and remarked, politely, how well she knows the island."),
  { flag: "inya_gid_terraces_done" },
  { time: 45 }
] });

// ═══════════════ Inya · Geburtstag, und Gideon hat gelesen (Tag 18, Route) ═══════════════
scene("inya_gid_bday", { background: "quad", steps: [
  { show: "inya" },
  N("Inya comes across the Quad at speed with her hood up, like somebody being followed. She is being followed. By a cake."),
  SAY("inya", "\"Vance. Walk with me. Look normal.\" She falls in beside you without slowing down. \"Mama's put my birthday on the calendar, and now people keep saying it *at* me.\""),
  LEARN("inya_x_birthday"),
  { choice: [
    OPT("\"Happy birthday.\"", [
      SAY("inya", "\"…Rude.\" But the ears go red, and she walks a fraction closer."),
      AFF("inya", 1, "Said it anyway, once") ]),
    OPT("Walk beside her and say nothing at all about it.", [
      N("You walk beside her and say nothing about it. Halfway across the Quad she gives you a look of deep professional respect."),
      AFF("inya", 1, "Didn't say it") ]),
    OPT("\"Who told Mama?\"", [
      SAY("inya", "\"That's what I'm finding out.\" Darkly. \"I've got a list. You're not on it. Yet.\"") ])
  ] },
  { show: "gideon" },
  N("Halfway to the fountain [[gideon|a boy in white gloves]] crosses your path toward the library, a book under his arm. He sees you both. He changes course by exactly enough."),
  SAY("gideon", "\"Miss Bell. Many happy returns.\" A small bow, very correct. \"Mr. Vance.\""),
  IF(UN("gideon"), SAY("inya", "\"Pryce.\" Under her breath, the way you would name a rash. \"Gideon Pryce.\"")),
  IF(UN("gideon"), MET("gideon", "Gideon Pryce")),
  N("Inya stops dead in the middle of the Quad."),
  SAY("inya", "\"Who told you.\" It is not a question."),
  SAY("gideon", "\"Nobody told me, Miss Bell. I read it.\" A courteous pause, the length of a page turning. \"Registrars keep such interesting files.\""),
  TH("Her birthday. On a file. That shouldn't make her go that color."),
  { choice: [
    OPT("\"Read something else, Pryce.\"", [
      SET("inya_gid_b", "step"),
      SAY("gideon", "\"I do, Mr. Vance. Constantly.\" Mild as milk. \"It's a habit. I'm told it's my worst.\""),
      FEEL("gideon", "rowan", -1, "Told me what to read")
    ], { hint: "Step in" }),
    OPT("\"Happy birthday from me too. Mine's not on a file.\"", [
      SET("inya_gid_b", "mine"),
      N("You say it to Inya, not to him, as if he had already gone."),
      SAY("inya", "\"…Yours is the one that counts.\" She says it to the fountain, fast. \"His was paperwork.\"")
    ], { hint: "Take it back off him" }),
    OPT("Let her answer him.", [
      SET("inya_gid_b", "quiet"),
      SAY("inya", "\"Thanks, Pryce.\" Flat. \"I'll file it.\""),
      SAY("gideon", "\"How resourceful.\" And, very slightly, he smiles.")
    ])
  ] },
  N("He goes on toward the library with his book, unhurried, and does not look back. He does not need to. Inya watches him all the way to the door."),
  { exit: "gideon" },
  IF((s) => V(s).inya_gid_b === "step", SAY("inya", "\"Don't do my talking.\" A beat. \"…It was a good line, though. I'm keeping it.\"")),
  IF((s) => V(s).inya_gid_b === "mine", AFF("inya", 2, "Took my birthday back off him")),
  IF((s) => V(s).inya_gid_b === "quiet", AFF("inya", 1, "Let me answer him")),
  SAY("inya", "\"It's a birthday. It's on a file. That's all it is.\" She says it twice more under her breath, as if checking the sum."),
  SAY("inya", "\"Cake's at seven, in Mama's kitchen.\" The hood comes down. \"If you sing, I leave. If you don't come, I'll know.\""),
  WITNESS("rowan", "gideon_x_measures_inya"),
  FEEL("inya", "gideon", -1, "Read my birthday off a file and said so"),
  NOTE("inya", "Fled her own birthday across the Quad with Rowan. Gideon wished her many happy returns: he had read the date on a file."),
  NOTE("gideon", "Wished Miss Bell many happy returns on the Quad. He had the date from a registrar's file, and said so."),
  { flag: "inya_gid_bday_done" },
  { time: 15 }
] });

// ═══════════════ Inya · Mittag, und Gideon über Hände (Tag 23–25) ═══════════════
scene("inya_gid_lunch", { steps: [
  { show: "inya" },
  N("Inya finds you just before noon with her notebook under her arm and a pencil behind each ear, which means she has lost the first one and found it again."),
  SAY("inya", "\"Vance. Lunch. The Mess has the crunchy salad on today. I'm buying, I owe you nothing, it's just efficient.\""),
  { choice: [
    OPT("\"Lead on.\"", []),
    OPT("\"Not today.\"", [
      SAY("inya", "\"More crunch for me.\" She is already walking."),
      { flag: "inya_gid_lunch_done" },
      { time: 2 },
      { end: true } ])
  ] },
  { goto: "cafeteria", travel: 8 },
  N("The Mess at noon is loud and smells of fried onions. Inya takes the end of a long table, pulls her tray close, opens the notebook beside it and writes while she eats, a word at a time."),
  { show: "gideon" },
  N("[[gideon|A boy in white gloves]] does not queue. He comes past the end of the table on his way to somewhere better, with nothing in his gloved hands, and stops behind Inya's shoulder."),
  IF(UN("gideon"), SAY("inya", "\"Pryce.\" Without turning round. \"Gideon Pryce. He doesn't eat, he just inspects.\"")),
  IF(UN("gideon"), MET("gideon", "Gideon Pryce")),
  SAY("gideon", "\"Miss Bell. Mr. Vance.\" He looks at the notebook without reading it, which is somehow worse. \"You hold your pencil very particularly, Miss Bell.\""),
  SAY("gideon", "\"I once met a woman on the mainland, at a registration desk, who held hers exactly like that.\" A small, considerate pause. \"Organizers have such particular hands.\""),
  N("Inya puts the pencil down. She lines it up with the edge of the notebook, very straight, and does not look round."),
  SAY("inya", "\"Lots of people hold pencils, Pryce.\""),
  SAY("gideon", "\"So they do.\" He seems pleased with the answer, as if it had come out to the right sum."),
  IF(F("inya_e2_done"), TH("'Miss Bell.' From him it sounds like a receipt. Down in the cove it was just Bell. Just her name.")),
  IF(NOT(KNOWN), TH("Whatever that was, it wasn't about pencils.")),
  IF(AND(KNOWN, NOT(TOLD)), TH("Kaboom, Inya. Printed on the arena doors. He's known for weeks, and he's been saying it to her a word at a time.")),
  IF(TOLD, TH("Kaboom. She told me herself, on the boardwalk, before the doors did. He's known for weeks, and he's been saying it to her a word at a time.")),
  { choice: [
    OPT("\"You're in her light, Gideon.\"", [
      SET("inya_gid_l", "step"),
      SAY("gideon", "\"So I am.\" He moves one foot to the left, exactly. \"Better?\""),
      FEEL("gideon", "rowan", -1, "Moved me out of the light")
    ], { hint: "Step in" }),
    OPT("Slide the crunchiest thing on your tray over to her, and ignore him.", [
      SET("inya_gid_l", "stand"),
      N("You slide your radishes across the table to her side. She eats one without looking at you, loudly, while he is still standing there.")
    ], { hint: "Ignore him" }),
    OPT("\"What did she organize?\"", [
      SET("inya_gid_l", "ask"),
      SAY("gideon", "\"Ask Miss Bell.\" A very small smile. \"I'm sure she'd know.\""),
      N("Inya's head comes up. She looks at you, not at him, and something closes in her face like a notebook.")
    ], { hint: "Ask him" }),
    OPT("Say nothing. Eat.", [
      SET("inya_gid_l", "quiet") ])
  ] },
  N("Gideon inclines his head to the notebook, as if it were the one he had been talking to, and goes on through the Mess and out the far door without having eaten anything at all."),
  { exit: "gideon" },
  IF((s) => V(s).inya_gid_l === "step", SAY("inya", "\"He moved one foot.\" Grudging. \"One. I counted.\" A beat. \"Next time let me do it. I'd have got two.\"")),
  IF((s) => V(s).inya_gid_l === "stand", SAY("inya", "\"Radishes.\" She takes another. \"That's the correct response to Pryce. Write it down somewhere.\"")),
  IF((s) => V(s).inya_gid_l === "stand", AFF("inya", 1, "Radishes, not words")),
  IF((s) => V(s).inya_gid_l === "ask", SAY("inya", "\"Don't.\" Very quiet, which is worse than loud. \"Not you. Don't ask him things about me. Ask me, or don't.\"")),
  IF((s) => V(s).inya_gid_l === "ask", AFF("inya", -2, "Asked Pryce about me")),
  IF((s) => V(s).inya_gid_l === "ask", FEEL("inya", "rowan", -1, "Asked Pryce about me instead of me")),
  IF((s) => V(s).inya_gid_l === "quiet", SAY("inya", "\"Good. You ate.\" She picks the pencil back up. \"That's the whole trick with him. You eat.\"")),
  IF((s) => V(s).inya_gid_l === "quiet", AFF("inya", 1, "Just ate")),
  // inya_equal (Feuerstelle, inya_just_bell in 55j): Rowan weiß, warum sie in den Commons wohnt
  IF(AND(F("inya_equal"), (s) => V(s).inya_gid_l !== "ask"), SAY("inya", "\"He'd love to know why I'm in the Commons.\" She eats a radish, loudly. \"You know. That's one more person than I planned on. It's fine.\"")),
  IF((s) => V(s).inya_gid_l !== "ask", SAY("inya", "\"Ask me about the bunnies instead.\" Before you can ask anything else. \"Colonel's learned a door.\"")),
  IF(AND(ROUTE("inya"), (s) => V(s).inya_gid_l !== "ask"), N("Under the table her knee settles against yours and stays there, which in the Mess, at noon, is practically a declaration.")),
  WITNESS("rowan", "gideon_x_measures_inya"),
  FEEL("inya", "gideon", -1, "Talked about hands and organizers at my table"),
  NOTE("inya", "Had lunch with Rowan in the Mess. Gideon stopped behind her and talked about the way she holds a pencil."),
  NOTE("gideon", "Stopped behind Miss Bell in the Mess and mentioned an organizer on the mainland who held a pencil the same way."),
  { flag: "inya_gid_lunch_done" },
  { time: 35 }
] });

// ═══════════════ Ereignisse ═══════════════
const PIPPA_OK = (s) => !!(s.flags || {}).met_pippa;
const INYA_OK = (s) => { const f = s.flags || {}; return !!f.met_inya && !(f.inya_shut_out && !f.inya_forgave); };
W.events = W.events || [];
W.events.push(
  { id: "pp_pippa_darkroom", scene: "pippa_darkroom", day: 18, from: "15:30", to: "17:00",
    when: (s) => PIPPA_OK(s) && (ROUTE("pippa")(s) || !!(s.flags || {}).talk_pippa_darkroom) && !(s.flags || {}).pippa_darkroom_done && ON_CAMPUS(s) && QUIET(s) },
  { id: "pp_pippa_tower_walk", scene: "pippa_tower_walk", from: "19:10", to: "19:40",
    when: (s) => s.day >= 21 && s.day <= 22 && PIPPA_OK(s) && (ROUTE("pippa")(s) || BOND(s, "pippa") >= 2)
      && !(s.flags || {}).pippa_tower_walk_done && ON_CAMPUS(s) && QUIET(s) },
  { id: "pp_inya_gid_terraces", scene: "inya_gid_terraces", from: "16:00", to: "18:00",
    when: (s) => s.day >= 15 && s.day <= 17 && INYA_OK(s) && (ROUTE("inya")(s) || BOND(s, "inya") >= 1)
      && !(s.flags || {}).inya_gid_terraces_done && ON_CAMPUS(s) && QUIET(s) },
  { id: "pp_inya_gid_bday", scene: "inya_gid_bday", day: 18, from: "16:00", to: "18:30",
    when: (s) => INYA_OK(s) && ROUTE("inya")(s) && !(s.flags || {}).inya_gid_bday_done && ON_CAMPUS(s) && QUIET(s) },
  { id: "pp_inya_gid_lunch", scene: "inya_gid_lunch", from: "12:00", to: "13:30",
    when: (s) => s.day >= 23 && s.day <= 25 && INYA_OK(s) && (ROUTE("inya")(s) || BOND(s, "inya") >= 2)
      && V(s).cupwk_cove !== "fail" && !(s.flags || {}).inya_gid_lunch_done && ON_CAMPUS(s) && QUIET(s) }
);
})(defineWorld, defineScene);
</script>
