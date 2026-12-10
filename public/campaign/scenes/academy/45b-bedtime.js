// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SCHLAFENSZEIT (geschlossenes Modul). Story-Autoren müssen diese Datei NICHT lesen: Wer einen Abend beendet, ruft wie bisher
// { scene: "sleep" } (45-days.js); alles zwischen Abendende und „You sleep“ geschieht hier.
// Spielgestalter 8.12.2026: „Der Übergang vom Ende der ersten Freya-Szene zu ‚You sleep' ist viel zu abrupt. Man sollte zurück in
//   den eigenen Bungalow kommen, vielleicht noch mit Nathan oder Baylee interagieren (falls die noch wach sind), vielleicht den Tag
//   Revue passieren lassen, und dann einschlafen. Actually, Baylee ist ab 10 Uhr ‚useless', also eher nur Nathan.“
//
// SCHNITTSTELLE
//   Szene "bedtime"       sleep ruft sie vor der Abblende (ab der zweiten Nacht). Ablauf:
//                           1. Heimweg, wenn Rowan nicht in Bungalow 7 ist (Wortlaut nach Ort: Freyas Stufen, die Reihe, die übrigen
//                              Commons, Campus/anderswo; nach Mitternacht dunkler), danach goto commons_room. Die Bühne wird geräumt.
//                           2. Baylee: ab 22 Uhr „useless“ (liegt schon, höchstens ein Wort bzw. Schlafreden), davor ein kurzes „Night.“
//                           3. Nathan, wenn er wach ist (zu Hause laut STORY.evening.phase bzw. Tagesplan, vor 23:45, nicht nach Mitternacht): höchstens EIN
//                              Thema je Nacht, jedes nur einmal (Flags bt_n_<k>): Freyas Veranda (Besuch 1), die Rallye (Tag 2), der erste
//                              gestempelte Ranked-Sieg bzw. die erste Ranked-Niederlage, sonst an jedem zweiten Abend eine von vier
//                              Alltagsszenen (Notizbuch, Handtuch, „Best thing today“, seine Mutter). Schläft er, schnarcht er.
//                           4. Rückblick: ein, zwei Gedanken aus dem Tag (Freya, Rallye, Ranked, neue Bekannte, Münzen; sonst ein ruhiger).
//                           5. Hinlegen (Licht aus).
//   STORY.bedtime.wake(s) sleep ruft es nach dem Aufwachen: merkt den Stand des Morgens (Bekannte, Münzen) für den Rückblick (vars.bt_m0,
//                         vars.bt_c0, vars.bt_d0).
// Der Abend eines Tages: TODAY(s) (nach Mitternacht der Vortag). Gelesen (nur gelesen): STORY.freya, flag freya_water
//   (41-freya-evenings.js), STORY.rally.done/rank (97-rally.js), vars.lad_day/lad_w und STORY.ladder.my (50l-ladder.js), STORY.ambient.at.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k];
const LATE = (s) => s.minutes < 330;                                      // nach Mitternacht
const TODAY = (s) => LATE(s) ? s.day - 1 : s.day;                         // der Tag, dessen Abend gerade endet
const AT = (id, s) => { try { return STORY.ambient && STORY.ambient.at ? STORY.ambient.at(id, s) : null; } catch (e) { return null; } };
const HOME = (s) => s.location === "commons_room";
const ROW = (s) => s.location === "commons_beach";
const COMMONS = (s) => ((STORY.days && STORY.days.COMMONS) || []).indexOf(s.location) >= 0;
const FREYA_TONIGHT = (s) => !!(STORY.freya && STORY.freya.tonight(s));
const FVIS = (s) => STORY.freya ? STORY.freya.visits(s) : 0;
// Wer ist im Zimmer? Abends regelt STORY.evening.phase (91-ambient.js) den Aufenthalt: "porch"/"room" wach, "sleep" schläft;
// tagsüber der Tagesplan (STORY.ambient.at). Nach Mitternacht schlafen beide dort.
const PH = (id, s) => { try { return STORY.evening && STORY.evening.phase ? STORY.evening.phase(id, s) : null; } catch (e) { return null; } };
const HOME_ = (id, s) => { const p = PH(id, s); return p === "porch" || p === "room" || AT(id, s) === "room"; };
const NATHAN_IN = (s) => LATE(s) || HOME_("nathan", s) || PH("nathan", s) === "sleep";
const NATHAN_UP = (s) => !LATE(s) && s.minutes < 1425 && HOME_("nathan", s);
const BAYLEE_IN = (s) => LATE(s) || HOME_("baylee", s) || PH("baylee", s) === "sleep";
const BAYLEE_UP = (s) => !LATE(s) && s.minutes < 1320 && HOME_("baylee", s);   // ab 22 Uhr „useless“
// Rallye und Ladder (nur lesen; fehlen die Module, fallen die Zeilen weg)
const RLY = () => STORY.rally || null;
const RALLY_DONE = (s) => TODAY(s) === 2 && !!(RLY() && RLY().done && RLY().done(s));
const RALLY_RANK = (s) => { try { return RLY().rank(s); } catch (e) { return 0; } };
const RANKED = (s) => (V(s).lad_day || 0) === TODAY(s);
const RANKED_WON = (s) => RANKED(s) && (V(s).lad_w || 0) > (V(s).bt_w0 || 0);
const MYROW = (s) => { try { return STORY.ladder && STORY.ladder.my ? STORY.ladder.my(s) : 0; } catch (e) { return 0; } };
const METS = (s) => Object.keys(s.flags || {}).filter(k => k.indexOf("met_") === 0 && s.flags[k]).length;
const FRESH = (s) => (V(s).bt_d0 === TODAY(s));                          // Morgenstand dieses Tages ist gemerkt
const NEW_NAMES = (s) => FRESH(s) ? METS(s) - (V(s).bt_m0 || 0) : 0;
const COIN_DIFF = (s) => FRESH(s) ? (s.coins || 0) - (V(s).bt_c0 || 0) : 0;
const NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const WORD = (n) => NUM[n] || String(n);

// ── Nathans Thema des Abends (höchstens eins, jedes einmal) ──
const TOPIC = (s) => {
  if (!NATHAN_UP(s)) return null;
  const f = s.flags || {};
  if (FREYA_TONIGHT(s) && FVIS(s) === 1 && !f.bt_n_porch) return "porch";
  if (RALLY_DONE(s) && !f.bt_n_rally) return "rally";
  if (RANKED(s) && RANKED_WON(s) && !f.bt_n_rkw) return "rkw";
  if (RANKED(s) && !RANKED_WON(s) && !f.bt_n_rkl) return "rkl";
  if (FREYA_TONIGHT(s)) return null;                                       // spätere Besuche: Nathan lässt es (noch) gut sein
  if (TODAY(s) % 2) return null;
  for (const k of ["notebook", "towel", "best", "mom"]) if (!f["bt_n_" + k]) return k;
  return null;
};
const T = (k) => (s) => TOPIC(s) === k;

// ── Rückblick: Gedanken des Tages (höchstens zwei, nach Gewicht) ──
const THOUGHTS = (s) => {
  const out = [];
  if (FREYA_TONIGHT(s) && FVIS(s) === 1) out.push((s.flags || {}).freya_water
    ? "Freya. I asked for water, and she looked at me as if I'd done something clever. \"Bring that face.\" I'll have to, it's the only one I've got."
    : "Freya. Aniseed and bad decisions. \"Bring that face.\" My hands have stopped shaking. Mostly.");
  else if (FREYA_TONIGHT(s)) out.push("The step of bungalow 2. I'm going to be thinking about it for longer than is strictly sensible.");
  if (RALLY_DONE(s)) { const r = RALLY_RANK(s);
    out.push(r === 1 ? "We won the Town Rally. Five marbles, one fish auction, and Ashton is going to write home about it twice."
      : r > 0 && r <= 3 ? "Five marbles and a place near the top of the rally board. Not first. Not bad, for a town I'd never seen this morning."
      : "Five marbles, a fish auction and a town full of strangers. The rally board won't remember us. I think I will."); }
  if (TODAY(s) === 2) out.push("First real day on the island. A tour, a ladder with my name on it somewhere near the bottom, and the whole place still smells of paint.");
  if (RANKED(s)) out.push(RANKED_WON(s) ? "A ranked game, stamped and won. Row " + MYROW(s) + ", as of tonight. I'm going to check the board in the morning like an idiot."
    : "A ranked game, lost. The stamp doesn't care how close it was. Neither, I suspect, does the ladder.");
  const n = NEW_NAMES(s); if (n >= 3) out.push(WORD(n).replace(/^./, c => c.toUpperCase()) + " new names today. I'll have them straight by the weekend. Probably.");
  const c = COIN_DIFF(s);
  if (c >= 15) out.push("More coins in my pocket than this morning. Aunt Dee would want to know how, and then she'd want half.");
  else if (c <= -15) out.push("My pockets are lighter than this morning. Aunt Dee would ask what I've got to show for it. Good question.");
  if (!out.length) out.push(["Another day on Caldera. Under the floor the sea goes on breathing, as if none of it were anything special.",
    "I keep expecting to wake up above the laundromat, with the dryers going downstairs. I keep not.",
    "Somewhere up the hill the ladder board is waiting for its morning clatter. So am I, sort of."][TODAY(s) % 3]);
  return out.slice(0, 2);
};
const TH = (i) => ({ when: (s) => THOUGHTS(s).length > i, think: true, text: (s) => THOUGHTS(s)[i] || "" });

STORY.bedtime = {
  wake(s) { const v = V(s); v.bt_d0 = s.day; v.bt_m0 = METS(s); v.bt_c0 = s.coins || 0; v.bt_w0 = v.lad_w || 0; },
  thoughts: THOUGHTS, topic: TOPIC
};

scene("bedtime", {
  steps: [
    // 1. Heimweg
    { when: (s) => !HOME(s), clear: true },
    { when: (s) => !HOME(s) && ROW(s) && FREYA_TONIGHT(s), text: "You go down the steps of bungalow 2 into the dark. Behind you a glass is lifted, briefly, in salute. Bungalow 7 is three doors along." },
    { when: (s) => !HOME(s) && ROW(s) && !FREYA_TONIGHT(s), text: (s) => LATE(s) ? "The row is dark from end to end. You count the doors to bungalow 7 by feel." : "Bungalow 7 is a few doors along the row. One by one, the porch lamps are going out." },
    { when: (s) => !HOME(s) && !ROW(s) && COMMONS(s), text: "Back across the sand to bungalow 7, shoes in your hand, the sea loud on your left." },
    { when: (s) => !HOME(s) && !COMMONS(s) && !LATE(s), text: "The day is done with you, even if you are not quite done with it. You walk back down to the Commons the long way, past the lamp posts and the sleeping Quad, and the sea gets louder with every step." },
    { when: (s) => !HOME(s) && !COMMONS(s) && LATE(s), text: "It is well past midnight by the time you get back down to the Commons. The row is dark from end to end; only the surf is still up." },
    { when: (s) => !HOME(s), run: (s) => { V(s).bt_walk = 1; } },
    { when: (s) => !HOME(s), sfx: "footstep" },
    { when: (s) => !HOME(s), goto: "commons_room", travel: 0 },
    { bg: "commons_room" },
    { when: (s) => !!V(s).bt_walk, text: (s) => "Bungalow 7. The door sticks, as always, and then gives. " + (NATHAN_UP(s) ? "The bulb is still on." : NATHAN_IN(s) || BAYLEE_IN(s) ? "The bulb is off." : "The room is empty and smells of sunscreen.") },
    { when: (s) => !!V(s).bt_walk, run: (s) => { delete V(s).bt_walk; } },

    // 2. Baylee
    { when: BAYLEE_UP, show: "baylee" },
    { when: BAYLEE_UP, say: "baylee", text: "\"Night.\" He is already sitting on his bunk with his boots lined up, and he means it as the whole conversation." },
    { when: (s) => BAYLEE_IN(s) && !BAYLEE_UP(s) && !LATE(s), text: "Baylee is a long shape under a blanket, face to the wall. After ten, Baylee is furniture, and he would be the first to say so, if he were awake to say anything." },
    { when: (s) => BAYLEE_IN(s) && !BAYLEE_UP(s) && !LATE(s) && TODAY(s) % 3 === 1, text: "He says something into the pillow. It might be \"night\". It might be \"Daisy\"." },
    Object.assign(LEARN("baylee_8"), { when: (s) => BAYLEE_IN(s) && !BAYLEE_UP(s) && !LATE(s) && TODAY(s) % 3 === 1 }),

    // 3. Nathan
    { when: (s) => NATHAN_IN(s) && !NATHAN_UP(s) && !LATE(s), text: "Nathan is asleep, flat on his back, snoring like a friendly chainsaw at a great distance." },
    { when: NATHAN_UP, show: "nathan" },
    { when: (s) => NATHAN_UP(s) && !TOPIC(s), say: "nathan", text: (s) => ["\"Rowan! You're back! Night! I mean: hello, and then night!\"", "\"Night, Rowan.\" He is already under the sheet, with the notebook on his chest like a cat.", "\"Lights in five,\" Nathan announces, to nobody, with great authority. He has never once turned them off himself."][TODAY(s) % 3] },
    { when: T("porch"), jump: "porch" },
    { when: T("rally"), jump: "rally" },
    { when: T("rkw"), jump: "rkw" },
    { when: T("rkl"), jump: "rkl" },
    { when: T("notebook"), jump: "notebook" },
    { when: T("towel"), jump: "towel" },
    { when: T("best"), jump: "best" },
    { when: T("mom"), jump: "mom" },
    { jump: "review" },

    { label: "porch" },
    { flag: "bt_n_porch" },
    { text: "Nathan is kneeling on his bunk with his nose to the shutters, and he turns around so fast he nearly comes off it." },
    { say: "nathan", text: "\"Rowan. ROWAN. There's been a lamp on at bungalow 2 all evening, and Hedda was standing on a CHAIR with a CLIPBOARD, and then the lamp went off, and there were people on the step in the DARK.\"" },
    { say: "nathan", text: "\"I've written it down. I didn't see who. I've left a space.\" He holds up the notebook. There is, in fact, a space." },
    { choice: [
      { text: "\"That was me. On the step. With Freya.\"", steps: [
        { say: "rowan", text: "\"That was me. On the step. With Freya.\"" },
        { say: "nathan", text: "\"With FREYA? The tall one? With the bottle and the —\" He gestures at his own throat, where a loosened tie would be. \"The EYEBROWS?\"" },
        { say: "nathan", text: "\"What did you talk about? Don't tell me. Tell me. Was it about you?\"" },
        { say: "rowan", text: "\"Moths, mostly.\"" },
        { say: "nathan", text: "\"Moths.\" He writes it in the space, slowly, like a man signing for a parcel he did not order. \"Okay. Okay! Moths. I can work with moths.\"" },
        { flag: "bt_nathan_porch_told" },
        AFF("nathan", 1, "Told him the truth")
      ] },
      { text: "\"Couldn't tell you. I was out walking.\"", steps: [
        { say: "rowan", text: "\"Couldn't tell you. I was out walking.\"" },
        { say: "nathan", text: (s) => (s.flags || {}).freya_water ? "\"Walking.\" He sniffs the air like a dog in a film. \"Walking where they have moths. You've got moth dust on your sleeve, Rowan.\"" : "\"Walking.\" He sniffs the air like a dog in a film. \"Walking where they drink aniseed. My grandpa drank aniseed. I'd know it anywhere.\"" },
        { say: "nathan", text: "\"Fine. FINE. I'll find out. I always find out. It's what the notebook is FOR.\"" }
      ] }
    ] },
    { when: BAYLEE_IN, text: "From under Baylee's blanket, one word, perfectly clear: \"Sleep.\"" },
    { say: "nathan", text: "\"…Sleeping. I'm sleeping. Night, Rowan. Night, Baylee.\" A pause. \"Night, bungalow 2.\"" },
    { jump: "review" },

    { label: "rally" },
    { flag: "bt_n_rally" },
    { say: "nathan", text: "\"How did your team DO? Mine got lost twice and the second time it was on purpose, because there was a dog.\"" },
    { when: (s) => RALLY_RANK(s) === 1, say: "rowan", text: "\"We won.\"" },
    { when: (s) => RALLY_RANK(s) === 1, say: "nathan", text: "\"You WON? You won the RALLY? On the FIRST DAY?\" He lies back flat on his bunk as if shot. \"I'm telling my mom. She's going to put it on the fridge. Not you. The fact.\"" },
    { when: (s) => RALLY_RANK(s) !== 1, say: "rowan", text: (s) => "\"" + (RALLY_RANK(s) > 0 && RALLY_RANK(s) <= 3 ? "Near the top. Not first." : "Somewhere in the middle. We got all five marbles.") + "\"" },
    { when: (s) => RALLY_RANK(s) !== 1, say: "nathan", text: "\"All five! We got four and a half. The half was a marble somebody had painted. It counts in my heart.\"" },
    { jump: "review" },

    { label: "rkw" },
    { flag: "bt_n_rkw" },
    { say: "nathan", text: (s) => "\"I heard! Someone in the queue for the showers said a Commons kid got a ranked win STAMPED today, and I said, that's my roommate, and they said, who, and I said ROWAN, and they said, oh.\" A happy sigh. \"Row " + MYROW(s) + ". I checked on the way back.\"" },
    { choice: [
      { text: "\"You checked?\"", steps: [ { say: "rowan", text: "\"You checked?\"" }, { say: "nathan", text: "\"Twice. Once for you and once to be sure.\"" }, AFF("nathan", 1, "Let him be proud") ] },
      { text: "\"It was close. I got lucky.\"", steps: [ { say: "rowan", text: "\"It was close. I got lucky.\"" }, { say: "nathan", text: "\"My mom says luck is just skill that hasn't introduced itself yet. I don't think that's true. I think it's nice, though.\"" } ] }
    ] },
    { jump: "review" },

    { label: "rkl" },
    { flag: "bt_n_rkl" },
    { say: "nathan", text: "\"You played ranked today.\" Carefully, for Nathan. \"And you've got your losing face on. It's very like your winning face, but with less chin.\"" },
    { choice: [
      { text: "\"I'll get them next time.\"", steps: [ { say: "rowan", text: "\"I'll get them next time.\"" }, { say: "nathan", text: "\"YES. That's the spirit. I'm writing that down so you can't take it back.\"" } ] },
      { text: "\"I don't want to talk about it.\"", steps: [ { say: "rowan", text: "\"I don't want to talk about it.\"" }, { say: "nathan", text: "\"Okay.\" And, astonishingly, he doesn't. He just reaches over and turns your trunk lid down so you don't stub your toe on it in the dark." }, AFF("nathan", 1, "He let it be") ] }
    ] },
    { jump: "review" },

    { label: "notebook" },
    { flag: "bt_n_notebook" },
    { text: "Nathan is sitting up in bed with a flashlight, writing in the evidence notebook, lips moving." },
    { say: "nathan", text: "\"Item. The clock on the tower is wrong. Not a bit wrong. Wrong on PURPOSE. Nobody's clock is wrong by the exact same amount every time by accident.\"" },
    { choice: [
      { text: "\"Read me the rest.\"", steps: [ { say: "rowan", text: "\"Read me the rest.\"" }, { say: "nathan", text: "He reads you the rest. It takes eleven minutes and includes a diagram of a seagull. He is happier than you have ever seen anyone." }, LEARN("nathan_like_4"), AFF("nathan", 1, "Listened to the notebook"), { time: 11 } ] },
      { text: "\"Night, Nathan.\"", steps: [ { say: "rowan", text: "\"Night, Nathan.\"" }, { say: "nathan", text: "\"Night.\" The flashlight stays on under the sheet for a long time, like a very small, very determined lighthouse." } ] }
    ] },
    { jump: "review" },

    { label: "towel" },
    { flag: "bt_n_towel" },
    { text: "There is a wet towel on your bed. It is not yours." },
    { say: "nathan", text: "\"Oh! That's mine. Sorry. I put it somewhere sensible and then the somewhere sensible turned out to be you.\"" },
    LEARN("nathan_2"),
    { choice: [
      { text: "Throw it back at him.", steps: [ { text: "It lands on his face with a wet slap. Nathan laughs so hard he has to be shushed by the wall." }, AFF("nathan", 1, "Towel fight") ] },
      { text: "Hang it over the end of his bunk.", steps: [ { say: "nathan", text: "\"You're so ORGANIZED. Is that a city thing? My mom would love you.\"" } ] }
    ] },
    { jump: "review" },

    { label: "best" },
    { flag: "bt_n_best" },
    { say: "nathan", text: "\"Rowan. Best thing today. Go. No thinking.\"" },
    { choice: [
      { text: "\"The food.\"", steps: [ { say: "rowan", text: "\"The food.\"" }, { say: "nathan", text: "\"Mama's food. Correct. That's always a correct answer. Mine was the food too, and then a lizard.\"" } ] },
      { text: "\"Honestly? Right now.\"", steps: [ { say: "rowan", text: "\"Honestly? Right now.\"" }, { say: "nathan", text: "A pause. \"…That's a really nice answer, and I'm going to be weird about it for a minute.\" He is weird about it for a minute." }, AFF("nathan", 1, "Best thing: right now") ] },
      { text: "\"Ask me tomorrow.\"", steps: [ { say: "rowan", text: "\"Ask me tomorrow.\"" }, { say: "nathan", text: "\"I WILL. I'm writing it down. 'Ask Rowan tomorrow.'\" He never does, but he writes it down." } ] }
    ] },
    { jump: "review" },

    { label: "mom" },
    { flag: "bt_n_mom" },
    { say: "nathan", text: "\"My mom says you should never go to sleep angry.\" A pause. \"I'm not angry. I just think about it every night now, because she said it, and I wanted somebody else to have it too.\"" },
    { choice: [
      { text: "\"Thanks. I'll keep it.\"", steps: [ { say: "rowan", text: "\"Thanks. I'll keep it.\"" }, { say: "nathan", text: "\"Good. It's a good one. She's got loads; I'll give you one a week so you don't run out.\"" }, AFF("nathan", 1, "Kept his mom's saying") ] },
      { text: "\"What if you are angry?\"", steps: [ { say: "rowan", text: "\"What if you are angry?\"" }, { say: "nathan", text: "\"Then you stay up and fix it. That's the whole trick. It's why she's always so tired.\"" } ] }
    ] },
    { jump: "review" },

    // 4. Rückblick, 5. hinlegen
    { label: "review" },
    TH(0),
    TH(1),
    { when: NATHAN_UP, text: "Nathan clicks off the bulb. \"Night, Rowan. Night, Baylee. Night, fan.\" The fan, being a fan, says nothing." },
    { when: (s) => !NATHAN_UP(s), text: "You kick off your shoes and lie down. The fan goes on ticking." }
  ]
});

})(defineWorld, defineScene);
