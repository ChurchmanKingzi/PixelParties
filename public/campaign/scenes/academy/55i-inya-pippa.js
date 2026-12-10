// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ZWEI AUSBAU-SZENEN AUS OPEN.md (O-133, O-134). Akt-1-Alltag: kein Vorzeichen, kein Abschied, nichts deutet auf Tag 26 und danach.
//
//   INYAS GEBURTSTAG, TAG 18 (Donnerstag; Bibel calendar.EVENTS „Inya's birthday“, AGENDA[18] bi_cake 19:00, bi_parcel 19:30,
//   bi_walk 20:15). Angekündigt in inya_gid_bday (55g, Route: „Cake's at seven, in Mama's kitchen. If you sing, I leave.“), im
//   Gerüchtevorrat (93-talk-g1.js UPS „inya“) und im Kalender (93-talk-g3.js EVX). Mama Odalys kennt den Geburtstag (die Liste
//   des Büros: Geburtstage und Allergien), NICHT den Namen.
//     · inya_bday_cake (Ereignis pp_inya_bday_cake, commons_kitchen, Tag 18, 19:00–20:15, wer Inya kennt; wie trixie_cake in
//       43c-freetime-duos.js): Tres leches mit einem streng blickenden Hasen (Nathan: „Why is he ANGRY?“ – Inya: „He's
//       concentrating.“). Mama verrät, woher sie es weiß (odalys_x_birthday_list); Livvie schenkt Batterien fürs Radio (inya_4),
//       Rana einen Bleistift an einer Schnur. Singen trotz Verbot / schweigen / summen (vars.inya_bday_sang), Geschenk aus der Tasche
//       (Trinket über give_inya, 48-finds.js; am Geburtstag +1 obendrauf). Nathan findet das Paket an der Hintertür: ein alter,
//       handgeschnitzter Holzhase, „from home“ (inya_x_wooden_rabbit; NICHT erklären, von wem). Rowan schaut nur, lobt den Hasen oder
//       fragt, von wem (−1; vars.inya_bday_rabbit). Danach leert sich die Küche; Inya geht auf den Boardwalk. Mit Route oder ab
//       Friend (BOND 2) kann Rowan ihr nachgehen (→ inya_bday_walk) oder Mama beim Abtrocknen helfen. Flags inya_bday_cake,
//       inya_bday_walk_done (auch bei „bleiben“ und ohne Nähe).
//     · inya_bday_walk (aus der Küche oder Ereignis pp_inya_bday_walk, Tag 18, 20:15–21:30 in den Commons, Route oder BOND 2, wer
//       nicht beim Kuchen war): Inya läuft den Boardwalk ab und mischt, ohne auszuteilen. Wer eingeladen war und nicht kam
//       (inya_gid_bday_done ohne inya_bday_cake): −1 („I said I'd know.“). Wahl: ein echtes Duell auf den Planken (DP_ASK/DP_PAY,
//       Tischpreis wie 55f; Duell-Id bday_inya, vars.inya_bday_duel), schweigend mitgehen, oder sie ins Bett schicken (−1, „Don't
//       manage me.“; sie geht früh hinein). VERTRAUT sie ihm (Route und BOND 2, sonst BOND 3; nicht nach „ins Bett“), sagt sie es
//       ihm selbst (Bibel AGENDA bi_walk): „Bell is my mom's name … Mine's Kaboom.“ → LEARN inya_secret, Flag inya_told_rowan
//       (gelesen: inya_gid_lunch in 55g; für die Cup-Szene Tag 19). Antwort: „Okay.“ / Cup-Necken (+2) oder nach ihm fragen /
//       Ehrfurcht (−2; vars.inya_bday_t). Sonst redet sie über den Cup und geht früh hinein. inya_name_out setzt erst die Cup-Szene.
//
//   PIPPAS EIGENE DUNKELKAMMER, TAG 23–25 (Bibel places.maintenance_tunnels: „The darkroom in the old meter room is Pippa's“,
//   things „Find the disused meter room …“, CAST.pippa traits pippa_7; Durchsuchung um Tag 70). Die Klubkammer (pippa_darkroom, 55g)
//   haben die Zweitjahre bis Ende des Terms für ihre Ausstellung.
//     · pippa_meter_room (Ereignis pp_pippa_meter_room, Tag 23–25 = Di–Do, 14:00–16:15, Campus, Route oder BOND 2; once: false,
//       „Not today“ verschiebt auf den nächsten Tag, ein festes Nein beendet es: pippa_meter_no). Pippa hat Mr. Grieve drei Montage
//       lang hinter der Mess in den Heizraum gehen sehen. Entscheidungen: Weg (warmes Rohr / Pfeil KITCHEN → falsche Luke in die
//       Küche der Mess, +15 Min. / Pippa führt), Licht (Abzweig-Lampen einschalten / Taschenlampe / im Dunkeln am Rohr entlang;
//       vars.pmr_light), Mithilfe beim Einrichten, der Dunkeltest (Lichtleck finden: das Lüftungsgitter; vars.pmr_leak), Silas an der
//       Tür (fragen +1 silas_like_3 / still sein / „We got lost“ −1; vars.pmr_silas). Silas duldet die Kammer zu seinen Bedingungen
//       (silas_x_darkroom_terms). Georgie kommt NICHT mit hinunter (vierzehn, verboten). Flag pippa_own_darkroom (gelesen: Pippas
//       Vorrat in 93-talk-g3.js). Fakten pippa_7, pippa_6, pippa_x_meter_room.
//   Nichts Unheimliches in den Tunneln (Akt 1): kein Gitter nach Umbra, keine Anlage unter den Domes, keine übermalten Pfeile lesen.
// Alle Ereignisse warten, solange ein anderes fällig ist oder in der nächsten Stunde ansteht (QUIET, wie 55g).
// Neue Fakten: data/knowledge/k69-inya-pippa.json.
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NOT = (f) => (s) => !f(s);
const AND = (...f) => (s) => f.every(g => g(s));
const OR = (...f) => (s) => f.some(g => g(s));
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const SET = (k, v) => ({ run: (s) => { V(s)[k] = v; } });
const VIS = (k, v) => (s) => V(s)[k] === v;
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const IN_COMMONS = (s) => ((STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"]).indexOf(s.location) >= 0;
const MINE = new Set(["pp_inya_bday_cake", "pp_inya_bday_walk", "pp_pippa_meter_room"]);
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

// ═══════════════ Inya · der Kuchen in Mamas Küche (Tag 18, 19:00) ═══════════════
const INVITED = F("inya_gid_bday_done");
const CLOSE = (s) => ROUTE("inya")(s) || BOND(s, "inya") >= 2;
const GIVE = "give_inya";   // legt 99-talk-route.js an (48-finds giveScene); hier nicht selbst anlegen, sonst zählt sync.js sie als Szene dieser Datei
const GAVE = (s) => V(s).gift_day_inya === s.day;   // die Option erscheint nur, wenn heute noch nichts geschenkt wurde (canGive)
scene("inya_bday_cake", { background: "commons_kitchen", steps: [
  N((s) => (s.minutes < 1150 ? "Seven o'clock in Mama's kitchen" : "Mama's kitchen after supper") + ", the windows steamed and the big lamp on. Over the stove hangs a paper banner: HAPPY BIRTHDAY in Mama's capitals, and INYA underneath in somebody's very neat print."),
  { show: ["inya", "odalys", "nathan"] },
  N("Inya sits at the end of the bench with her hood up and her knees pulled in, guarding a fork. The row has come anyway, in the usual order: loud first, then hungry, then Baylee."),
  IF(INVITED, SAY("inya", "\"Vance. You came.\" Flat. \"You know the rule.\"")),
  IF(NOT(INVITED), SAY("inya", "\"Vance.\" Accusing. \"Don't. I know. It's on the calendar. Everybody knows. The *gulls* know.\"")),
  SAY("odalys", "\"Sit! Everybody sit. Elbows in. It is a small kitchen and a big cake.\""),
  N("Mama carries it in on the good plate: a tres leches the size of a hubcap, soaked and shining, with a rabbit piped on top in white cream. By some accident of the nozzle, the rabbit has a very stern face."),
  SAY("nathan", "\"Why is he ANGRY? Mama. Mama, the rabbit's ANGRY.\""),
  N("The hood comes down."),
  SAY("inya", "\"He's concentrating.\" Very fast. \"He's got a match on. He's three turns from lethal. Leave him alone.\""),
  SAY("odalys", "\"A serious rabbit, for a serious girl.\" She points the spoon at Nathan. \"You. Be nice to the rabbit.\""),
  SAY("inya", "\"Mama. Who told you? I've asked eleven people. I've got a list.\""),
  SAY("odalys", "\"The office.\" She cuts the first slice without looking. \"Every year they send me a paper with the birthdays and the allergies. I read the birthdays. The allergies I know from your faces.\""),
  N("Inya opens her notebook and crosses out a whole column, slowly, one name at a time."),
  SAY("inya", "\"Eleven people owe me an apology.\" A beat. \"I'm not collecting. It's my birthday.\""),
  LEARN("inya_x_birthday", "odalys_x_birthday_list"),
  { show: ["livvie", "rana"] },
  N("Livvie comes in from the porch with a paper bag folded very small. Rana is already in the far corner, at the very end of the bench, with her back to the wall."),
  SAY("livvie", "\"Batteries. For the radio.\" Eyes on the bag, not on Inya. \"I've lost that argument every night since we got here. I might as well lose it properly.\""),
  SAY("inya", "\"…These are the long ones. The expensive ones.\""),
  SAY("livvie", "\"They were the ones there were. Don't do the sum. It's your birthday, the sums are off till midnight.\""),
  LEARN("inya_4"),
  SAY("rana", "\"Bell.\" Something slides down the table toward Inya: a pencil, tied to a length of string. \"For behind your ear. So you stop losing the first one.\""),
  SAY("inya", "\"…Rude.\" She ties it on at once."),
  N("Mama lights the candles end to end from a single match, faster than seems safe. The whole kitchen draws breath."),
  SAY("inya", "\"Nobody sing.\" To the room. \"I mean it. I've got a fork.\""),
  { choice: [
    OPT("Sing anyway, as loud as Nathan.", [
      SET("inya_bday_sang", "sang"),
      N("You sing. So does everybody, at the speed of Mama's spoon, and Nathan takes a high note nobody asked for."),
      N("Inya does not leave. She sits through every word with the hood back up, glaring at the rabbit, going steadily pink from the ears down."),
      IF(INVITED, SAY("inya", "\"You sang.\" Darkly, once it is over. \"I said I'd leave.\" A beat. \"I'll leave later. You were flat on 'dear'.\"")),
      IF(NOT(INVITED), SAY("inya", "\"Flat on 'dear'.\" To you, specifically. \"I'm writing it down.\""))
    ], { hint: "Sing" }),
    OPT("Keep your mouth shut and watch her.", [
      SET("inya_bday_sang", "quiet"),
      N("The row sings without you. Halfway through, Inya finds the one mouth in the kitchen that isn't moving, and gives it a single nod, the way she nods at a correct play."),
      AFF("inya", 1, "Didn't sing, like I said")
    ]),
    OPT("Hum it. Technically, that isn't singing.", [
      SET("inya_bday_sang", "hum"),
      N("You hum. Under the singing it is nearly invisible, and she hears it anyway."),
      SAY("inya", "\"That's singing.\""),
      ME("\"It's humming.\""),
      SAY("inya", "\"It's a loophole.\" Grudging. \"I respect a loophole. I'm still writing it down.\""),
      AFF("inya", 1, "Found a loophole")
    ], { hint: "Loophole" })
  ] },
  N("She blows the candles out in one breath, writes a single line in the front of the notebook before anybody can read it, and cuts the rabbit's face out whole for her own plate."),
  SAY("inya", "\"He's mine. He's still concentrating.\""),
  { choice: [
    OPT("\"Happy birthday, Inya.\"", [
      SAY("inya", "\"…Thanks.\" Grudging, which from her is the warm kind. \"That's one. You're allowed one.\""),
      AFF("inya", 1, "Said it once, at the cake")
    ]),
    OPT("Give her something from your pocket.", [
      { scene: GIVE },
      IF(GAVE, SAY("inya", "\"On my birthday.\" She turns it over twice. \"That counts double. I don't make the rules.\" A beat. \"I do, actually. It counts double.\"")),
      IF(GAVE, AFF("inya", 1, "A present, on the day"))
    ], { hint: "Gift", when: (s) => !!STORY.scenes[GIVE] && !!(STORY.finds && STORY.finds.canGive && STORY.finds.canGive(s, "inya")) }),
    OPT("Eat your cake.", [
      N("You eat your cake. It is very wet and very good, and nobody makes a speech, which seems to be exactly the present she wanted.")
    ])
  ] },
  { time: 20 },
  N("Somewhere between the second slice and the third argument about the rabbit, Nathan takes the bin out to the back step and comes straight back in without it."),
  SAY("nathan", "\"There's a PARCEL! On the step! It's got your NAME on it!\" He holds it up. \"Just your name. No stamp. That's ILLEGAL, probably.\""),
  N("Brown paper, string, no stamp. On the front, in pencil: INYA. Nothing else."),
  N("She unties the string. Inside, in a nest of old newspaper, is a rabbit carved out of wood, no longer than her hand. It is old. The paint has worn off its ears where thumbs have held it."),
  N("For one second, Inya does not move at all."),
  SAY("inya", "\"It's from home.\" Quick and level, to the whole table. \"From home. It's fine.\""),
  N("She puts it in the front pocket of her hoodie and keeps her hand there, on it."),
  SAY("nathan", "\"From your MOM?\""),
  SAY("inya", "\"From home.\" A shut door of a voice. \"Who wants a foot? He's got four. Mama, can I have the knife?\""),
  WITNESS("rowan", "inya_x_wooden_rabbit"),
  { choice: [
    OPT("Watch her, and say nothing.", [
      SET("inya_bday_rabbit", "watch"),
      N("You watch her cut the feet off the stern rabbit one-handed. The other hand never comes out of the pocket."),
      TH("She's holding it like a card she's never going to play.")
    ]),
    OPT("\"It's a good rabbit.\"", [
      SET("inya_bday_rabbit", "good"),
      SAY("inya", "\"It's the best rabbit.\" Too fast. Then, at half the speed: \"It's old. It's older than me.\""),
      AFF("inya", 1, "Said the right thing about the rabbit")
    ]),
    OPT("\"Who's it from, really?\"", [
      SET("inya_bday_rabbit", "ask"),
      SAY("inya", "\"Home. I said.\" Not loud. The hand stays where it is. \"Eat your cake, Vance.\""),
      AFF("inya", -1, "Asked who the rabbit was from")
    ])
  ] },
  { flag: "inya_bday_cake" },
  AFF("inya", 2, "Came to my cake"),
  NOTE("inya", "Had her birthday cake in Mama's kitchen: a tres leches with a stern rabbit piped on top. A parcel with no stamp came to the back step for her; she said it was 'from home'."),
  NOTE("odalys", "Bakes a cake for every birthday on the office's list. She reads the birthdays; the allergies, she says, she knows from your faces."),
  { time: 20 },
  N("When the cake is down to the rabbit's ears, the kitchen empties the way it filled: all at once, in the wrong order, arguing about the washing-up."),
  { exit: "nathan" },
  { exit: "livvie" },
  { exit: "rana" },
  N("Inya goes out first, onto the porch and down to the boardwalk, with her hand still in her pocket."),
  { exit: "inya" },
  IF(CLOSE, { choice: [
    OPT("Go out after her.", [
      { scene: "inya_bday_walk" }
    ]),
    OPT("Stay, and help Mama dry the plates.", [
      SAY("odalys", "\"Good. Take the towel.\" She hands it to you and looks at the door. \"Some people walk when they are full of something. Some people dry. Both are fine.\""),
      { flag: "inya_bday_walk_done" },
      { time: 15 }
    ])
  ] }),
  IF(NOT(CLOSE), N("Through the steamed window you see her walk the boardwalk once, end to end, shuffling a deck she never deals. Then the door of bungalow 3 closes, early.")),
  IF(NOT(CLOSE), { flag: "inya_bday_walk_done" })
] });

// ═══════════════ Inya · danach, auf dem Boardwalk (Tag 18, 20:15) ═══════════════
const KD = "bday_inya";
const TRUST = (s) => V(s).inya_bday_w !== "bed" && ((ROUTE("inya")(s) && BOND(s, "inya") >= 2) || BOND(s, "inya") >= 3);
const GOODT = (s) => V(s).inya_bday_t === "okay" || V(s).inya_bday_t === "cup";
scene("inya_bday_walk", { background: "commons_beach", steps: [
  N("Dark on the row. The porch lamps are on, one to each bungalow, and the tide has gone a long way out."),
  { show: "inya" },
  N("Inya is walking the boardwalk from bungalow 1 to the laundry and back, shuffling as she goes. She does not deal. She does not sit. At every turn she shuffles a little faster."),
  IF(F("inya_bday_cake"), SAY("inya", "\"You came out.\" Not a complaint. \"Walk, then. Don't sit. I can't sit tonight.\"")),
  IF(AND(NF("inya_bday_cake"), INVITED), SAY("inya", "\"You didn't come to the cake.\" Flat. \"I said I'd know.\" A beat. \"Mama saved a foot. Walk, if you're walking. I can't sit tonight.\"")),
  IF(AND(NF("inya_bday_cake"), INVITED), AFF("inya", -1, "Didn't come to the cake")),
  IF(AND(NF("inya_bday_cake"), NOT(INVITED)), SAY("inya", "\"Vance. It's my birthday, and you missed the rabbit. He was very serious.\" She doesn't stop. \"Walk, if you're walking. I can't sit tonight.\"")),
  LEARN("inya_x_birthday"),
  SAY("inya", "\"Tomorrow at eight they pin the Cup list on the arena doors. Thirty-eight names.\" Shuffle. \"I want it to be eight o'clock now. I also want it never to be eight o'clock. That's stupid. Don't say it isn't.\""),
  { choice: [
    OPT("\"Play me. Right here, on the boards.\"", [
      SET("inya_bday_w", "duel")
    ], { hint: "Duel", goto: "duel" }),
    OPT("Walk with her, and say nothing.", [
      SET("inya_bday_w", "walk"),
      N("You walk. Bungalow 1, turn, the laundry, turn. On the third length she stops shuffling long enough to bump your shoulder with hers, hard, on purpose."),
      AFF("inya", 1, "Walked and didn't talk")
    ], { goto: "talk" }),
    OPT("\"You should get some sleep. Big day tomorrow.\"", [
      SET("inya_bday_w", "bed"),
      SAY("inya", "\"Don't manage me.\" Fast. \"Everybody's going to manage me tomorrow. I'm not starting tonight.\""),
      AFF("inya", -1, "Told me to go to bed")
    ], { goto: "early" })
  ] },
  { label: "duel" },
  SAY("inya", "\"On the boards.\" She is already kneeling. \"Best idea anybody's had all day. Don't you dare go easy. It's my birthday, I'll know twice as fast.\""),
  ...DP_ASK("inya", KD, [], {}),
  { when: (s) => V(s).dp_back === 1, jump: "back" },
  N("You play on the planks under the porch lamp of bungalow 3, kneeling, because she will not sit. The cards go down between the cracks. A moth attends."),
  { duel: KD, opponent: "inya", opponentName: "Inya Bell", mustWin: false,
    onWin: [SET("inya_bday_duel", "won"), ...DP_PAY("inya", true)],
    onLose: [SET("inya_bday_duel", "lost"), ...DP_PAY("inya", false)] },
  { run: (s) => { V(s).duelw_day_inya = s.day; } },
  { time: 30 },
  IF(VIS("inya_bday_duel", "won"), SAY("inya", "\"Good.\" She stares at the planks. \"You didn't hold back. I'd have known. That goes in the front: Vance didn't hold back on my birthday.\"")),
  IF(VIS("inya_bday_duel", "lost"), SAY("inya", "\"You played properly and I still won.\" She gathers the cards, slower than she dealt them. \"Best present today. Don't tell anybody who bought me one.\"")),
  N("Her hands have stopped. For the first time tonight she sits down, on the top step of bungalow 3, with her knees up."),
  AFF("inya", 1, "Played me properly on my birthday"),
  NOTE("inya", "Played Rowan on the boardwalk planks on the night of her birthday, kneeling under the porch lamp, because she couldn't sit still."),
  { jump: "talk" },
  { label: "back" },
  { run: (s) => { delete V(s).dp_back; } },
  SAY("inya", "\"Fine. Walk, then.\" She shuffles. \"You're allowed to be scared of me. It's my birthday.\""),
  { label: "talk" },
  { when: TRUST, jump: "tell" },
  { label: "early" },
  SAY("inya", "\"Four rounds tomorrow. I'll win three and lose one to somebody I'll hate.\" She squares the deck. \"Then the top eight. Then we'll see.\""),
  SAY("inya", "\"I'm going in. Early night. Professionals sleep before a tournament.\""),
  N("She goes up the steps of bungalow 3 and in. A moment later a little radio comes on behind the door, very low."),
  { exit: "inya" },
  NOTE("inya", "Walked the boardwalk on the night of her birthday, shuffling, talking about the Cup, and went in early."),
  { flag: "inya_bday_walk_done" },
  { time: 10 },
  { end: true },
  { label: "tell" },
  N("At the end of the boardwalk, where the planks give out and the sand starts, she stops. Her hand goes into the hoodie pocket and stays there."),
  SAY("inya", "\"The list tomorrow. It's legal names. Not the ones you enroll with.\""),
  SAY("inya", "\"Bell is my mom's name. I enrolled with it.\" She says it to the sea, not to you. \"Mine's Kaboom.\""),
  N("Somewhere behind you a porch lamp ticks. She keeps going before anything else can happen."),
  SAY("inya", "\"Yes. That one. Him. The workshop, the cards, the stories.\" Fast now. \"I've got about twelve hours left of being Inya Bell, and I wanted one person who already knew when the doors open. Not finds out. Knows.\""),
  SAY("inya", "\"So don't be weird about it. That's it. That's the whole present.\""),
  LEARN("inya_secret"),
  { flag: "inya_told_rowan" },
  { choice: [
    OPT("\"Okay.\"", [
      SET("inya_bday_t", "okay"),
      SAY("inya", "\"Okay?\""),
      ME("\"Okay.\""),
      N("She looks at you for a long time. You let her."),
      SAY("inya", "\"You said it like 'your turn'.\" A breath goes out of her. \"Do that tomorrow. Do it every day.\""),
      AFF("inya", 2, "Said okay. Just okay")
    ], { hint: "Same as yesterday" }),
    OPT("\"You're still not beating me at the Cup.\"", [
      SET("inya_bday_t", "cup"),
      SAY("inya", "\"I am, though.\" Instantly. Then she hears what you did, and the corner of her mouth goes. \"…That was the right thing to say. Don't do it on purpose again. I'll notice.\""),
      AFF("inya", 2, "Talked about the Cup, not about him")
    ], { hint: "Tease" }),
    OPT("\"What's he like?\"", [
      SET("inya_bday_t", "ask"),
      SAY("inya", "\"No.\" The hood goes up. \"Not tonight. I said don't be weird, and that's the first weird thing.\""),
      AFF("inya", -2, "Asked about him first thing"),
      FEEL("inya", "rowan", -1, "Asked about him the minute I told him")
    ]),
    OPT("\"Inya. That's — wow.\"", [
      SET("inya_bday_t", "wow"),
      SAY("inya", "\"That voice.\" Very flat. \"Don't use that voice. Everybody's going to use that voice tomorrow. I wanted one person who didn't.\""),
      AFF("inya", -2, "Used the voice")
    ])
  ] },
  IF(AND(GOODT, ROUTE("inya")), N("She takes your hand with the one that isn't holding the rabbit, and walks you the length of the boardwalk once more, slowly, the way you would walk somebody home.")),
  IF(AND(GOODT, NOT(ROUTE("inya"))), N("She bumps your shoulder with hers, hard, on purpose, and leaves it there a second longer than a bump.")),
  IF(GOODT, SAY("inya", "\"Tomorrow. Eight o'clock.\" At the steps of bungalow 3 she turns round. \"Be exactly this.\"")),
  IF(NOT(GOODT), SAY("inya", "\"Night, Vance.\" Already on the steps. \"Tomorrow, try being the same as yesterday. It's not hard. Everybody else is going to find it hard.\"")),
  N("The door of bungalow 3 closes behind her. A moment later a little radio comes on, low."),
  { exit: "inya" },
  NOTE("inya", "On the night of her birthday, before the Cup list went up, told Rowan herself that her name is Kaboom, not Bell, and asked him not to be weird about it."),
  { flag: "inya_bday_walk_done" },
  { time: 15 }
] });

// ═══════════════ Pippa · der alte Zählerraum unter dem Campus (Tag 23–25) ═══════════════
const WDAY = (s) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][(((s.day || 1) - 1) % 7 + 7) % 7];
const CUPB = F("pippa_darkroom_done");
scene("pippa_meter_room", { steps: [
  { show: "pippa" },
  N("Pippa finds you in the middle of the afternoon with a canvas bag over each shoulder, a flashlight in her jacket pocket, and the face of somebody who has had an idea and slept on it, badly."),
  IF(CUPB, SAY("pippa", "\"Rowan! The cupboard's gone. You've seen the cupboard. The second-years have got it for their exhibition till the end of term. Thursdays and all.\"")),
  IF(NOT(CUPB), SAY("pippa", "\"Rowan! The club's darkroom's gone. It's a cupboard, and the second-years have got it for their exhibition till the end of term. Thursdays and all.\"")),
  SAY("pippa", "\"So I've found another one. Underneath.\" She points at the ground. \"Mr. Grieve goes in behind the Mess every Monday at two with a lamp, and comes out at four with cobwebs on his hat. I've got him three Mondays running.\""),
  SAY("pippa", (s) => "\"Today's " + WDAY(s) + ". So he's not down there.\" A beat. \"The tunnels. There's an old meter room off the boiler line with nobody in it. I'm going to put a darkroom in it.\""),
  SAY("pippa", "\"And I don't go down holes on my own. That's a rule. I made it at breakfast, but it's a rule.\""),
  { choice: [
    OPT("\"Show me the hole.\"", [
      SET("pmr_ask", "go")
    ]),
    OPT("\"The tunnels are off limits, Pippa.\"", [
      SET("pmr_ask", "rules"),
      SAY("pippa", "\"I know. Ms. Kirishima said, at Orientation. Staff rooms and the tunnels.\" She hitches a bag higher. \"That's why I asked you and not Nathan. Nathan would bring a pan.\"")
    ], { hint: "Rules" }),
    OPT("\"Not today.\"", [], { goto: "later" })
  ] },
  IF(VIS("pmr_ask", "rules"), { choice: [
    OPT("\"Fine. Show me the hole.\"", []),
    OPT("\"No. I'm not going down there.\"", [], { goto: "never" })
  ] }),
  { goto: "cafeteria", travel: 8 },
  N("Behind the Mess, past the bins, a green door says BOILER in stencil. Behind the boiler, which ticks like something thinking, there is a second door nobody has painted since it was a door."),
  N("Pippa has a hairpin ready. She does not need it. The second door opens on a stair going down."),
  SAY("pippa", "\"It's not even locked. I tried it last week. I was so disappointed.\""),
  { bg: "maintenance_tunnels" },
  N("At the bottom: brick vaults, warm and dim, lagged pipes along both walls, bare bulbs in wire cages making a chain of yellow islands into the distance. Somewhere water drips with great patience."),
  N("Stenciled arrows on the brick point four ways: ARENA, DOMES, LIBRARY, KITCHEN. Pippa unfolds a sheet of paper. It is a map, drawn in pencil, mostly of arrows and question marks."),
  SAY("pippa", "\"I copied it off an old plan in the library. The plan's from before the domes, so half of it's lies. The meter room's off the old boiler line, wherever that's gone.\""),
  { choice: [
    OPT("Follow the warm pipe. The boiler line would be the warm one.", [
      SET("pmr_way", "pipe"),
      N("You lay a hand on the pipes, one after another. Most are lukewarm. One, lagged in old gray cloth, is warm as a cat. You follow it."),
      SAY("pippa", "\"Oh, that's *clever*. You read the pipes. I've been reading the walls like an idiot.\""),
      AFF("pippa", 1, "Read the pipes")
    ], { hint: "Read the pipes" }),
    OPT("Follow the arrow that says KITCHEN.", [
      SET("pmr_way", "kitchen"),
      N("The KITCHEN arrow leads to a short iron ladder and a square hatch. You push it up, and two heads rise through the floor of the Mess kitchen, between a sack of onions and a cook in a hairnet."),
      N("She is peeling potatoes into a bucket. She looks at your two heads in her floor for a long moment."),
      N("\"Wrong hatch,\" she says, and goes on peeling."),
      SAY("pippa", "\"She didn't even ask.\" Back at the bottom of the ladder, scarlet. \"Think how many people must come up that hatch.\""),
      { time: 15 }
    ]),
    OPT("Let Pippa lead. It's her map.", [
      SET("pmr_way", "pippa"),
      N("Pippa leads, counting doors under her breath against the pencil map. The fourth door is a cupboard of mops. The fifth is the right corridor."),
      SAY("pippa", "\"Four out of five. That's a very good map, for a liar.\""),
      { time: 5 }
    ])
  ] },
  N("The old boiler line turns off down a short branch. The bulbs stop at the turn. Beyond them the corridor goes on into proper dark, the warm pipe running along the wall at hip height."),
  { choice: [
    OPT("Find the switch for the branch lights.", [
      SET("pmr_light", "switch"),
      N("There is a fuse box at the corner with a big brass switch. You throw it. Six bulbs come on down the branch, one after another, with a sound like somebody clearing his throat.")
    ]),
    OPT("Use Pippa's flashlight.", [
      SET("pmr_light", "torch"),
      N("Pippa's flashlight makes a small yellow circle on the brick and keeps it there. She holds it very steady. It is, she points out, a professional skill.")
    ]),
    OPT("Go by feel, one hand on the warm pipe.", [
      SET("pmr_light", "dark"),
      N("You go by feel, one hand on the warm pipe. Pippa holds the back of your jacket. Twice your shin meets a bracket; the second time, she apologizes to it."),
      IF(ROUTE("pippa"), N("Somewhere along the way she lets go of the jacket and takes your hand instead, which is easier, she says, for navigation."))
    ], { hint: "No light" })
  ] },
  N("At the end of the branch stands a door painted the green of old hospitals. Inside: a board of dead meters with glass faces, every needle stopped at a different number; a stone sink with a tap; one bulb socket on a chain; a drain in the floor. Dust. Nothing else."),
  N("It is dry and warm, and exactly big enough for two people standing still."),
  SAY("pippa", "\"Oh.\" The camera comes up, and goes down again without a picture. \"Oh, it's *perfect*. It's horrible. It's perfect.\""),
  N("She tries the tap. It coughs twice, runs brown, thinks about it, and runs clear."),
  SAY("pippa", "\"Running water. I could cry. I'm not going to. There's dust.\""),
  N("Out of the canvas bags come three plastic trays, brown bottles, a box of pegs, a roll of string, a bath towel, and a red bulb still in its box."),
  SAY("pippa", "\"Trays are from the club's spare shelf. I left a note. The bulb's from town, out of the film money. I'm very poor and very well documented.\""),
  { choice: [
    OPT("Rig the drying line.", [
      SET("pmr_help", "line"),
      N("You run the string from a meter bracket to a pipe clamp and pull it tight. Pippa tests it with one peg, then three, then hangs her whole weight off it by one finger."),
      SAY("pippa", "\"That'll hold. That'll hold a week of my life.\""),
      AFF("pippa", 1, "Strung my line")
    ]),
    OPT("Put in the red bulb.", [
      SET("pmr_help", "bulb"),
      N("You unscrew a dead bulb furred with dust and screw in the red one. When Pippa pulls the chain, the room goes the dark red of a cherry stone."),
      SAY("pippa", "\"Safelight.\" Quietly, as if introducing somebody. \"Now it's a darkroom. Before, it was just a room.\""),
      AFF("pippa", 1, "Gave the room its light")
    ]),
    OPT("\"What did the meters used to measure?\"", [
      SET("pmr_help", "ask"),
      SAY("pippa", "\"No idea. Electricity. Water. How many people came down here to have a little cry.\" She taps a glass face. \"Mr. Grieve would know. He knows every meter down here.\" A beat. \"That's a joke. It's a meter room.\"")
    ])
  ] },
  N("While you work she sits on an upturned tray and writes on a stack of thin paper sleeves, one after another, in small square capitals: a date on each."),
  SAY("pippa", "\"Every roll gets its day. And I never cut a bad frame out. Not one. The bad ones are where you find out what the good ones cost.\""),
  LEARN("pippa_7"),
  SAY("pippa", "\"Georgie can't come down here.\" She says it to the sleeves. \"She's fourteen, and it's against the rules, and I'm meant to be the rules. When the cupboard's free again, she can be the clock up there.\""),
  { time: 30 },
  SAY("pippa", "\"Last thing. The dark test. Every light off, door shut, two minutes, and we look. If there's a pinprick anywhere, the paper sees it before we do.\""),
  N("She jams the towel along the bottom of the door and pulls the chain. The dark is total, and warm, and smells of brick. Somewhere a pipe ticks. Pippa counts under her breath and loses her place at forty."),
  IF(ROUTE("pippa"), N("Around sixty her hand finds your sleeve. It stays there, which in the dark counts as a decision.")),
  SAY("pippa", "\"There. Do you see it? There's one.\""),
  { prompt: "Where?", choice: [
    OPT("The keyhole.", [
      SET("pmr_leak", "keyhole"),
      N("You put your thumb over the keyhole. Nothing changes."),
      SAY("pippa", "\"Not that. Up. Up and left. The grille.\"")
    ]),
    OPT("The gap under the door.", [
      SET("pmr_leak", "door"),
      N("You run your fingers along the towel. It is doing its job."),
      SAY("pippa", "\"No, the towel's good. Up. Up and left. The grille.\"")
    ]),
    OPT("The old vent, up by the ceiling.", [
      SET("pmr_leak", "yes"),
      N("A faint gray star sits in the vent grille near the ceiling, where a cable comes through from the corridor."),
      SAY("pippa", "\"You saw it first.\" Surprised, in the dark. \"Nobody sees it before me.\""),
      AFF("pippa", 1, "Found the leak first")
    ])
  ] },
  N("Pippa climbs onto the upturned tray and stuffs a lens cloth into the vent. The gray star goes out. The dark is perfect."),
  IF(VIS("pmr_light", "switch"), N("Out in the corridor, a slow, uneven step comes down the branch, under six bulbs somebody has switched on.")),
  IF(NOT(VIS("pmr_light", "switch")), N("Out in the corridor, a slow, uneven step comes down the branch and stops outside the door.")),
  IF(VIS("pmr_light", "switch"), SAY("silas", "\"Branch lights on, on a weekday.\" Through the door, unhurried. \"Only one man puts those on. And I'm standing out here.\"")),
  IF(NOT(VIS("pmr_light", "switch")), SAY("silas", "\"I can hear two folk not breathing.\" Through the door, unhurried. \"You'd best start again before you fall over.\"")),
  { choice: [
    OPT("Open the door. Ask him if she can keep the room.", [
      SET("pmr_silas", "ask"),
      N("You pull the chain on the red bulb and open the door. Mr. Grieve stands in the corridor with a lamp and a cobweb on his hat."),
      ME("\"Mr. Grieve. Can she keep this room?\""),
      SAY("silas", "\"Asked. Not told.\" A pause that isn't unfriendly. \"That's a start.\""),
      LEARN("silas_like_3"),
      AFF("silas", 1, "Asked me, not told me")
    ], { hint: "Ask" }),
    OPT("Keep still in the dark. Say nothing.", [
      SET("pmr_silas", "hide"),
      N("Neither of you moves. After a while, a key goes into the lock from outside, and turns."),
      SAY("silas", "\"The both of you, then.\" He stands in the doorway with a lamp and a cobweb on his hat. \"Hiding from the man with every key on the island. I've a word for that, and it's not clever.\"")
    ]),
    OPT("\"Just us, Mr. Grieve! We got lost!\"", [
      SET("pmr_silas", "lie"),
      N("A key goes into the lock from outside, and turns. He stands in the doorway with a lamp and a cobweb on his hat, and looks at the trays, the bottles and the line of pegs."),
      SAY("silas", "\"Lost.\" He lets the word sit. \"With three trays and a red bulb. You'd not get lost that tidy.\""),
      AFF("silas", -1, "Told me a story")
    ], { hint: "Bluff" })
  ] },
  SAY("pippa", "\"It's a darkroom. It will be. I'll keep it clean, I'll keep it quiet, I won't bring anybody, I've got a shoebox of rolls and nowhere —\" She stops. \"Please.\""),
  SAY("silas", "\"Meters went out when they built your domes. Room's been dry since.\" He runs a thumb along the sink. \"Drier than it's been in years.\""),
  SAY("silas", "\"What you hang on a line down here is not my business.\" A pause. \"The drain is. Fixer goes in a bottle and up the stairs with you. Not down my drain.\""),
  SAY("silas", "\"No candles. No smoking. Out by six. And you'll not bring the whole of Rare Hall down to see it.\""),
  SAY("silas", "\"I'll not lock that door this week. Nor next.\" He settles his hat. \"Mark you, that's not the same as allowed. It's the same as I didn't see a red light under it.\""),
  IF(VIS("pmr_silas", "lie"), SAY("silas", "\"And the next story you tell me, lad, make it a better one.\"")),
  WITNESS("rowan", "silas_x_darkroom_terms"),
  N("Pippa has the camera halfway up, and stops it there."),
  SAY("pippa", "\"Could I — first picture for the wall. You don't have to.\""),
  SAY("silas", "\"I'll not have my face on a wall.\" A long pause. \"From the back, if you must. With the lamp.\""),
  N("He turns and goes off down the branch with his lamp, and Pippa photographs him going: an oilskin back, a hat, a limp, and the yellow islands taking him one at a time."),
  PHOTO("pmr_silas_back", "Mr. Grieve from behind, going off down a maintenance tunnel with his lamp"),
  { exit: "silas" },
  SAY("pippa", "\"My own darkroom.\" She says it to the meters. \"I've never had a room that was only mine. At home there were always brothers in it.\""),
  LEARN("pippa_6"),
  IF(ROUTE("pippa"), { choice: [
    OPT("Kiss her. Ask first.", [
      ME("\"Can I?\""),
      SAY("pippa", "\"…Yes. Quick. Before the tap does the brown thing again.\""),
      N("You kiss her between the dead meters and the drying line. Far above, somebody in the Mess drops a tray, and neither of you counts it."),
      AFF("pippa", 1, "Kissed me in my own darkroom")
    ]),
    OPT("Pick up the empty bags. Let her have the last look.", [
      N("You pick up the empty bags. She pulls the chain once more to see the room go red, then once more to see it go dark, and comes out last."),
      AFF("pippa", 1, "Let me have the last look")
    ])
  ] }),
  IF(NOT(ROUTE("pippa")), { choice: [
    OPT("\"It suits you.\"", [
      SAY("pippa", "\"It's a cupboard under a kitchen, Rowan.\" Then she goes pink to the bow tie. \"…It does, though. Doesn't it.\""),
      AFF("pippa", 1, "Said the room suits me")
    ]),
    OPT("\"I won't tell anyone.\"", [
      SAY("pippa", "\"I know.\" Simply. \"That's why it was you.\"")
    ])
  ] }),
  N("On the way out she wedges a card into the door frame, in square capitals: P.L. · DARKROOM · KNOCK, THEN SAY WHO."),
  { time: 15 },
  { bg: "cafeteria" },
  N("You come up through the boiler room and out past the bins of the Mess into the ordinary afternoon, blinking. There is a cobweb in your hair. Pippa looks at it and lifts the camera, and stops."),
  SAY("pippa", "\"Can I? It's a very good cobweb.\""),
  { choice: [
    OPT("\"Go on.\"", [
      PHOTO("pmr_rowan_cobweb", "Rowan coming up out of the boiler room behind the Mess, a cobweb in his hair", { who: ["rowan"] }),
      SAY("pippa", "\"First roll for the new room. You're frame one.\" She winds on. \"Don't let it go to your head. It's already in your hair.\"")
    ]),
    OPT("\"Not with the cobweb.\"", [
      SAY("pippa", "\"Your loss. History's loss.\" She picks it out of your hair herself, very carefully, and lets it go on the wind.")
    ])
  ] },
  LEARN("pippa_x_meter_room"),
  NOTE("pippa", "Set up her own darkroom in the old meter room under the campus, through the boiler room behind the Mess. Rowan helped. Mr. Grieve did not see the red light."),
  NOTE("silas", "Found Pippa and Rowan in the old meter room under the campus. Lets her keep it as a darkroom: fixer in a bottle, no candles, out by six."),
  { flag: "pippa_own_darkroom" },
  { time: 5 },
  { end: true },
  { label: "later" },
  SAY("pippa", "\"No, course.\" She hitches the bags up. \"I'll ask again. I'm very persistent, for somebody so nice.\""),
  { run: (s) => { V(s).pmr_no_day = s.day; } },
  { time: 2 },
  { end: true },
  { label: "never" },
  SAY("pippa", "\"That's fair. That's a real answer.\" She looks down at the bags. \"I'll find somebody braver. Or I'll be braver. One of those.\""),
  NOTE("pippa", "Asked Rowan to come down into the tunnels with her to find a room for a darkroom. He said no, and meant it."),
  { flag: "pippa_meter_no" },
  { time: 2 }
] });

// ═══════════════ Ereignisse ═══════════════
const INYA_OK = (s) => { const f = s.flags || {}; return !!f.met_inya && !(f.inya_shut_out && !f.inya_forgave); };
const PIPPA_OK = (s) => !!(s.flags || {}).met_pippa;
W.events = W.events || [];
W.events.push(
  { id: "pp_inya_bday_cake", scene: "inya_bday_cake", at: "commons_kitchen", day: 18, from: "19:00", to: "20:15",
    when: (s) => INYA_OK(s) && !(s.flags || {}).inya_bday_cake },
  { id: "pp_inya_bday_walk", scene: "inya_bday_walk", day: 18, from: "20:15", to: "21:30",
    when: (s) => INYA_OK(s) && CLOSE(s) && !(s.flags || {}).inya_bday_walk_done && IN_COMMONS(s) && QUIET(s) },
  { id: "pp_pippa_meter_room", scene: "pippa_meter_room", from: "14:00", to: "16:15", once: false,
    when: (s) => { const f = s.flags || {}; return s.day >= 23 && s.day <= 25 && PIPPA_OK(s) && (ROUTE("pippa")(s) || BOND(s, "pippa") >= 2)
      && !f.pippa_own_darkroom && !f.pippa_meter_no && V(s).pmr_no_day !== s.day && ON_CAMPUS(s) && QUIET(s); } }
);
})(defineWorld, defineScene);
