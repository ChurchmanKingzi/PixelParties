// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// LILIAS „CAPTAIN'S CHOICE“ UND ROWANS AUFNAHME INS BATTLE TEAM (Pflicht, Akt 1; Spielgestalter 9.12.2026; Bibel lilia_e1 mit STAGING,
//   lilia.presence/away/faces, FLAGS lilia_due, lilia_met, lilia_recruited, team_pick). Lilia holt Rowan IMMER vor der Nacht von Tag 26
//   ins Team, egal welchen Rang er hat. Ihr erster Auftritt überhaupt: Woche 1–3 war sie nicht auf der Insel (Turnier im
//   Ausland, dann Eröffnungstour der Pro League; zurück mit dem späten Launch Sonntag, Tag 21), die Rekrutierung ist einer ihrer ersten
//   Abende zurück. Er soll der größte Moment von Akt 1 vor Tag 26 sein.
//   · AUSLÖSER (lilia_due, Haken in STORY.afterMutate, bis Tag 24, solange nicht rekrutiert; das Erste zählt, vars.lilia_why):
//       "cup"    Flag freshman_cup_won (Bibel-Flag; gesetzt von 55h-freshman-cup.js, Cup-Sieg)
//       "ranked" ein gewonnenes Ranked-Duell gegen Dom, Kenji, Saoirse oder Willas: Eintrag in vars.lad_sw mit Sieger "rowan"
//                (50l-ladder.js; vars.lilia_why_id = Gegner). Ein verteidigtes Spiel von oben (kein Tausch) zählt nicht; praktisch belanglos.
//       "top30"  ab Tag 21 STORY.ladder.my(s) <= 30
//     vars.lilia_due_day = Tag des Auslösers.
//   · REKRUTIERUNGSTAG RDAY: mit lilia_due vor Tag 24 der erste Werktag danach, frühestens Tag 22 (Mo); sonst Mittwoch, Tag 24 (Captain's
//     Choice auf Grund der Game Sheets). Ein Auslöser AM Rekrutierungstag ändert nichts mehr (Fassung „sheets“).
//   · lilia_herald (RDAY, 07:30–13:00, Campus/Commons, überspringbar): Zeynep sagt es ihm als Vorschrift („When a player's sheets leave the
//     registry, the player is told“), Willas im Vorbeilaufen: „She's coming to look at you. Don't be weird about it.“
//   · lilia_recruit (PFLICHT; ab RDAY, Tag 22–25 werktags, 18:30–21:00, an Tag 23 wegen der Bö 17:30–18:40; wo Rowan gerade ist):
//     in den Commons die volle Bibel-Inszenierung am Fuß der Stufen von Bungalow 7 (Stille wie eine Welle, die Reihe auf den Stufen,
//     Leute vom Quad, Hedda zählt die zwei Jahre, Bex ohne Kamera, Pippa ohne Bild, Nathan verstummt, Mama holt Brot); anderswo kommt
//     sie zu ihm (Keoni hat es ihr gesagt), die halbe Reihe hinterher. Zwei Gesichter: Idol für alle, die Augen für Rowan. Sie nennt die
//     eine Sache (cup/ranked/top30/sheets), zeigt einmal, woher sie von ihm weiß („Saoirse doesn't rate people. She rates you.“,
//     Bibel saoirse.rowanFan; Saoirse sitzt in der Commons-Fassung am Ende der Reihe; saoirse_fan wird NICHT vorausgesetzt), fragt „What were you afraid of?“, hört ganz zu. Ehrlich → lilia_e1_done (Bibel-Stufe
//     lilia_e1), „Good.“; Glück/Nerven → Lilia −1; Ausweichen → neutral. Dann das Angebot (Bibelwortlaut), „Why me?“ optional.
//     Setzt lilia_met, lilia_recruited, vars.lilia_rec_day, vars.lilia_rc (1 = Commons-Fassung). Läuft es an RDAY nicht (lange Szene
//     über das ganze Fenster), am nächsten Abend; spätestens Tag 25 („I'm on the boat tomorrow“).
//   · lilia_gossip (Morgen danach, 07:30–13:00, Campus, überspringbar): Tomis Fassung ist an drei Stellen falsch.
//   · bt_induction (PFLICHT; Tag nach der Rekrutierung, Great Arena, Training 15–18 Uhr): Kommt Rowan bis 15:15 nicht selbst
//     (Ereignis am Ort ab 14:40), holt ihn Willas, wo immer er ist (bt_ind_fetch, auch in der Stadt). Rox steckt die Nadel an,
//     schief; Drill wie für alle; Willas, Dom, Kenji, Saoirse, Priya; Lilia die letzten zwanzig Minuten, EIN Satz (liest
//     lilia_e1_done), geht. Setzt team_pick. Verpasst (nur bei Szenen über das ganze Fenster): am nächsten Tag, spätestens Tag 26.
// Gelesen: freshman_cup_won, vars.lad_sw, STORY.ladder.my, lilia_due, lilia_recruited, lilia_e1_done, team_pick, bt_practice_seen, met_*.
// Wissen: data/knowledge/k67-captains-choice.json.
(function (world, scene) {
const W = STORY.world;
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const V = (s) => s.vars || (s.vars = {});
const HM = (h, m) => h * 60 + (m || 0);
const AT_ = (m) => ({ run: (s) => { s.minutes = Math.max(s.minutes, m); } });
const ALI = { willas: "Stocky fourth-year", kenji: "Boy with headphones", priya: "Archer with a braid", saoirse: "Barefoot girl",
  bex: "Girl with a headset", pippa: "Girl with a camera", keoni: "Boy with the keys", hedda: "Girl with wildflowers", tomi: "Boy in a yellow bandana" };
const SAY = (id, text, o) => Object.assign({ say: id, text }, ALI[id] ? { alias: ALI[id] } : {}, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const COMMONS = () => (STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const IN_C = (s) => COMMONS().indexOf(s.location) >= 0;
// Rowan auf dem Campus-Gelände (wie 51c-bt-practice.js)
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const CLOCK = (s) => { const m = Math.round(s.minutes / 15) * 15, h = Math.floor(m / 60) % 12 || 12, q = m % 60, nh = (Math.floor(m / 60) + 1) % 12 || 12;
  return q === 0 ? CAP(WORDS(h)) + " o'clock" : q === 15 ? "A quarter past " + WORDS(h) : q === 30 ? "Half past " + WORDS(h) : "A quarter to " + WORDS(nh); };

// ═══════════════ Auslöser: lilia_due ═══════════════
const RIVALS = ["dom", "kenji", "saoirse", "willas"];
const RNAME = { dom: "Dom", kenji: "Kenji", saoirse: "Saoirse", willas: "Willas" };
function dueCheck(s) {
  if (!s || !s.flags || s.flags.lilia_due || s.flags.lilia_recruited || !(s.day <= 24)) return;
  let why = null, id = null;
  if (s.flags.freshman_cup_won) why = "cup";
  if (!why) for (const p of ((s.vars || {}).lad_sw || [])) if (p && p[3] === "rowan" && RIVALS.indexOf(p[4]) >= 0) { why = "ranked"; id = p[4]; break; }
  if (!why && s.day >= 21) { let r = null; try { r = STORY.ladder && STORY.ladder.my ? STORY.ladder.my(s) : null; } catch (e) { r = null; } if (r && r <= 30) why = "top30"; }
  if (!why) return;
  s.flags.lilia_due = true; const v = V(s); v.lilia_due_day = s.day; v.lilia_why = why; if (id) v.lilia_why_id = id;
}
STORY.afterMutate = STORY.afterMutate || [];
STORY.afterMutate.push(dueCheck);

const RDAY = (s) => { const v = s.vars || {}; return (s.flags || {}).lilia_due && v.lilia_due_day != null && v.lilia_due_day < 24 ? Math.max(22, v.lilia_due_day + 1) : 24; };
// Was sie nennt: nur ein Auslöser VOR dem Rekrutierungstag; sonst die Game Sheets
const WHY = (s) => { const v = s.vars || {}; return (s.flags || {}).lilia_due && v.lilia_due_day != null && v.lilia_due_day < RDAY(s) ? (v.lilia_why || "sheets") : "sheets"; };
const IS = (k) => (s) => WHY(s) === k;
const REC = F("lilia_recruited");
const REC_WIN = (s) => s.day === 23 ? s.minutes >= HM(17, 30) && s.minutes < HM(18, 40) : s.minutes >= HM(18, 30) && s.minutes < HM(21);
const REC_OPEN = (s) => !REC(s) && s.day >= RDAY(s) && s.day <= 25 && REC_WIN(s);
const RC = (s) => V(s).lilia_rc === 1;
const IND_DAY = (s) => (V(s).lilia_rec_day || 99) + 1;
const IND_OPEN = (s) => REC(s) && !(s.flags || {}).team_pick && s.day >= IND_DAY(s) && s.day <= 26;
const HONEST = F("lilia_e1_done");
STORY.lilia = { due: dueCheck, rday: RDAY, why: WHY };

// ═══════════════ lilia_herald · der Morgen ═══════════════
scene("lilia_herald", { background: "@view", steps: [
  IF(IN_C, N("[[zeynep|Zeynep]] finds you before the first bell, on the boardwalk of the row, the black ledger flat against her side. She has plainly never been down to the Commons before, and minds.")),
  IF((s) => !IN_C(s), N("[[zeynep|Zeynep]] finds you before the first bell, the black ledger flat against her side. She looks like someone who has walked further than she meant to, and minds.")),
  SAY("zeynep", "\"For the record. When a player's sheets leave the registry, the player is told.\" She does not open the ledger. \"The captain sent down for yours this morning. All of them.\""),
  LEARN("lilia_x_sent_for_sheets"),
  { choice: [
    OPT("\"Why?\"", [SAY("zeynep", "\"She did not say. She does not say.\" A pause, filed carefully. \"I copied them myself. They were in order.\"")]),
    OPT("\"Is that bad?\"", [SAY("zeynep", "\"It is unusual. Unusual is not a category in the ledger.\" She tucks it back under her arm. \"I checked.\"")]),
    OPT("Nod and say nothing.", [N("Zeynep nods back, exactly as far.")])
  ] },
  N("She goes, at the pace of someone with a ledger to open at nine."),
  { exit: "zeynep" },
  N("A minute later [[willas|a stocky fourth-year with a red crest]] passes you the other way at a jog, kit bag over his shoulder, sleeves rolled to the elbow. He doesn't stop."),
  SAY("willas", "\"She's coming to look at you,\" he says, over his shoulder. \"Don't be weird about it.\""),
  N("He is round the corner before you can ask who."),
  { exit: "willas" },
  TH("There's exactly one person on this island people say 'she' about like that."),
  N("By lunch it is all over the row. By supper it is all over the island. Nobody knows when."),
  { time: 6 }
] });

// ═══════════════ lilia_recruit · Captain's Choice ═══════════════
scene("lilia_recruit", { background: "@view", steps: [
  { run: (s) => { const v = V(s); v.lilia_rec_day = s.day; v.lilia_rc = IN_C(s) ? 1 : 0; } },
  { when: RC, jump: "row" },

  // ── Anderswo: sie kommt zu ihm ──
  N((s) => CLOCK(s) + ". It starts behind you: a quiet, coming toward you faster than anybody walks. Everybody it reaches turns round to see what it is."),
  { show: "lilia" },
  N("A tall girl in a red jacket is coming toward you. Alone, a kit bag over one shoulder. Long dark-blue hair under a thin gold circlet; a white collar edged in gold; the captain's armband pushed up over the sleeve."),
  N("Somebody near you says the name, very softly: Lilia Mann."),
  MET("lilia", "Lilia Mann"),
  N("Behind her, at a careful distance, half the Commons row has followed her all the way from the boardwalk and is pretending it hasn't: Nathan in front, Tomi with his binder, Baylee because Nathan went."),
  SAY("keoni", "\"She asked where you were,\" [[keoni|Keoni]] says, at the back, to you, apologetically. \"You don't lie to that. I tried it in my head and it didn't work.\""),
  SAY("hedda", "\"Two years,\" [[hedda|Hedda]] says, under her breath, the way she counts gulls. \"Two full years at line one. Every Monday sheet.\""),
  N("Feet on the path: a knot of Rare and Tower students has come running from the Quad. At the front of them [[bex|a girl in a cat-eared headset]] has her phone held out in front of her, recording."),
  SAY("bex", "\"Chat, we are LIVE, and you will not BELIEVE who has just —\""),
  SAY("lilia", "\"Bex. Not tonight, please.\" Warm, without turning her head. \"Thank you so much.\""),
  N("[[bex|The girl in the headset]] lowers the phone. Nobody present has ever seen her lower the phone."),
  SAY("lilia", "\"I'm so sorry to interrupt everybody's evening. I won't be a minute.\" The smile, warm and even, for all of them. \"Nathan, isn't it? You asked Professor Santángel about me on the Quad. I'm sorry I wasn't there to answer.\""),
  N("Nathan makes a sound. It isn't a word. He will have told everybody about it by breakfast."),
  N("[[pippa|Pippa]] has her camera up. Lilia turns her head a fraction toward the lens and gives it the smile from the poster, exact and perfect, and Pippa lets the camera drop on its strap without taking the shot."),
  SAY("pippa", "\"No,\" Pippa says, to nobody. \"She's already a photograph.\" She turns round and takes one of the crowd instead."),
  N("Then Lilia stops in front of you."),
  { jump: "face" },

  // ── Die Reihe: die volle Inszenierung ──
  { label: "row" },
  { bg: "commons_beach" },
  { run: (s) => { s.location = "commons_beach"; } },
  IF((s) => s.day === 23, N((s) => CLOCK(s) + ", and the sky to the south-west has gone the color of a slate roof. Keoni is going down the row with a ladder, closing shutters ahead of the squall, and the row has come out on its steps to watch him do it.")),
  IF((s) => s.day !== 23 && s.minutes < HM(19, 30), N((s) => CLOCK(s) + " on the row. Supper is out on the long table under the kitchen awning, and the row has drifted onto its steps with its plates, the way it does when the evening is warm.")),
  IF((s) => s.day !== 23 && s.minutes >= HM(19, 30), N((s) => CLOCK(s) + " on the row. Supper is over, the porch lamps are coming on, and the row is out on its steps with whatever it took away from the table.")),
  N("It starts at the top of the row, where the avenue comes down from the Tower. A quiet. It comes down the boardwalk from step to step like a wave up a beach, and everybody it reaches turns round to see what it is."),
  { show: "lilia" },
  N("A tall girl in a red jacket is walking down the row. Alone, on foot, a kit bag over one shoulder. Long dark-blue hair under a thin gold circlet; a white collar edged in gold; the captain's armband pushed up over the sleeve."),
  N("Somebody on the steps of bungalow 3 says the name, very softly: Lilia Mann."),
  MET("lilia", "Lilia Mann"),
  N("Doors open all along the row. People come out onto their steps and pretend they haven't. Trixie comes out holding a moth jar. On the porch of bungalow 2, Freya leans on the post with her glass, delighted."),
  SAY("hedda", "\"Two years,\" [[hedda|Hedda]] says, on the steps of bungalow 2, under her breath, the way she counts gulls. \"Two full years at line one. Every Monday sheet.\""),
  N("Feet on the avenue behind her: a knot of Rare and Tower students has come down from the Quad at a run and stopped dead at the gate, where the gray collars start, as if somebody had painted a line."),
  N("At the front of them [[bex|a girl in a cat-eared headset]] has her phone held out in front of her, recording."),
  SAY("bex", "\"Chat, we are LIVE from the bungalow row, and you will not BELIEVE who —\""),
  SAY("lilia", "\"Bex. Not tonight, please.\" Warm, without turning her head. \"Thank you so much.\""),
  N("[[bex|The girl in the headset]] lowers the phone. Nobody on the row has ever seen her lower the phone."),
  N("Halfway down, [[keoni|Keoni]] is kneeling at a loose board with his tool roll. Lilia says something to him. He takes the pencil out of his mouth and points it, without a word, at bungalow 7."),
  N("On the steps of bungalow 7, Nathan is telling Baylee something about a crab."),
  SAY("nathan", "\"— and the THING is, Baylee, the thing about the CLAW is —\""),
  N("He stops. In the middle of the sentence, with his mouth still open on the next word. As far as anybody on the row can remember, it is the first time. Baylee looks at him, then at the boardwalk, and puts his plate down."),
  N("Mama Odalys comes to the kitchen door with the wooden spoon, ready for whatever it is. She sees who it is. She goes back inside, and comes out again with a loaf wrapped in a cloth."),
  SAY("tomi", "\"Book's closed,\" Tomi says, very quietly, to his binder, on the steps of bungalow 5. \"I don't know the odds on this. Nobody knows the odds on this.\""),
  N("[[pippa|Pippa]], among the ones from the Quad, has her camera up. Lilia turns her head a fraction toward the lens and gives it the smile from the poster, exact and perfect, and Pippa lets the camera drop on its strap without taking the shot."),
  SAY("pippa", "\"No,\" Pippa says, to nobody. \"She's already a photograph.\" She turns round and takes one of the row instead."),
  SAY("lilia", "\"Mrs. Fuentes. Thank you, truly.\" She takes the loaf in both hands. \"Willas says nobody on this island bakes like you, and he is very hard to please about bread.\""),
  SAY("odalys", "\"Eat it warm, mija.\" Mama looks her up and down, unimpressed by rank, and taps her arm with the spoon. \"You are too thin.\" She goes back in."),
  { exit: "odalys" },
  SAY("lilia", "\"And you must be Nathan.\" The smile, warm and even. \"You asked Professor Santángel about me on the Quad, the first week. I'm sorry I wasn't there to answer.\""),
  N("Nathan makes a sound. It isn't a word. He will have told everybody about it by breakfast."),
  N("She lifts a hand to the steps on both sides, the whole row at once, and the whole row, to its own surprise, waves back."),
  N("At the far end of the row, sitting barefoot on the boardwalk rail with an apple, [[saoirse|a girl with salt-stiff copper curls]] is watching all of it and looking extremely pleased with herself."),
  N("Then Lilia stops at the bottom of the steps of bungalow 7, where you are, and does not come up them."),

  // ── Zwei Gesichter ──
  { label: "face" },
  N("Up close the smile is exactly the one on the poster over the job board. It doesn't move. Her eyes, ice-blue, stop playing along with it. They settle on you, and stay."),
  LEARN("lilia_10"),
  SAY("lilia", "\"Rowan Vance.\" Low and level, for you and nobody else. \"Lilia Mann.\""),
  { when: IS("cup"), jump: "w_cup" },
  { when: IS("ranked"), jump: "w_ranked" },
  { when: IS("top30"), jump: "w_top" },
  { jump: "w_sheets" },
  { label: "w_cup" },
  SAY("lilia", "\"Turn six of the Cup final. You held the counter and it cost you the game.\" Not a question yet. \"Kenji tapes the arena stage for me. I watched that turn four times.\""),
  LEARN("lilia_3"),
  { jump: "ask" },
  { label: "w_ranked" },
  SAY("lilia", "\"Dom writes me one page on every first-year who plays a ranked game.\" Not a question yet."),
  LEARN("lilia_3"),
  IF((s) => V(s).lilia_why_id === "dom", SAY("lilia", "\"This week he wrote one about losing to you. He has never written one of those. Turn four. You saw the line and didn't take it, and you won two turns later anyway.\"")),
  IF((s) => V(s).lilia_why_id !== "dom", SAY("lilia", (s) => "\"Yours has your game against " + (RNAME[V(s).lilia_why_id] || "Dom") + " on it. Turn four. You saw the line and didn't take it, and you won two turns later anyway.\"")),
  { jump: "ask" },
  { label: "w_top" },
  SAY("lilia", (s) => { let r = 30; try { r = STORY.ladder.my(s) || 30; } catch (e) {} return "\"Line " + (r >= 100 ? String(r) : WORDS(r)) + ". That's a number. Dom brings me numbers every morning.\" A beat. \"I didn't come about the number.\""; }),
  { label: "w_sheets" },
  SAY("lilia", "\"I sent for your game sheets. Ms. Kirishima writes the time of every turn in the margin, and nobody reads the margins.\""),
  SAY("lilia", "\"Placement, round one, the feature table. Your first turn took longer than the rest of the game put together.\""),
  LEARN("lilia_x_reads_margins"),
  { label: "ask" },
  // Wie sie von ihm gehört hat (Bibel lilia_e1 „WHY ROWAN“, saoirse.rowanFan; fest in jedem Durchgang, setzt saoirse_fan NICHT voraus)
  IF(F("met_saoirse"), SAY("lilia", "\"Saoirse doesn't rate people.\" A beat. \"She rates you.\"")),
  IF(NF("met_saoirse"), SAY("lilia", "\"Saoirse Flynn. My number two. She's been on the phone to me about you for three weeks.\" A beat. \"Saoirse doesn't rate people. She rates you.\"")),
  LEARN("lilia_x_saoirse_rates_you"),
  N("The smile is still there. It has nothing to do with what she says next."),
  SAY("lilia", "\"What were you afraid of?\""),
  N("She waits. She doesn't help. Behind her, nobody so much as moves a plate."),
  { choice: [
    OPT("\"Being watched. Getting it wrong where people could see.\"", [
      N("She listens to the whole of it. When you stop, she waits a moment longer, in case there is more."),
      N("Then, for one word, the smile is simply gone."),
      SAY("lilia", "\"Good.\""),
      { flag: "lilia_e1_done" }, LEARN("lilia_like_6", "lilia_habit"), TELL("lilia", "rowan_x_told_lilia_fear"),
      AFF("lilia", 2, "Answered my one question honestly")
    ], { hint: "Honest" }),
    OPT("\"Nerves. And the draw was bad.\"", [
      SAY("lilia", "\"Everybody's draw is bad.\" Pleasant, even, and very slightly bored. \"That isn't what I asked.\""),
      LEARN("lilia_dislike_3"), AFF("lilia", -1, "Blamed luck and nerves")
    ]),
    OPT("\"Why do you want to know?\"", [
      SAY("lilia", "\"Because nobody else will ask you.\" She waits. When nothing comes, she nods, as if that were an answer too. \"Keep it, then. I'll ask again.\"")
    ])
  ] },
  SAY("lilia", "\"I get one pick a year that doesn't go through tryouts. Captain's Choice. I've never used it.\""),
  SAY("lilia", (s) => "\"Practice is in the arena tomorrow. Come or don't. I'm on the boat " + (s.day >= 25 ? "tomorrow" : "on Friday") + ".\""),
  LEARN("lilia_x_captains_choice", "rowan_x_lilia_offer"),
  WITNESS(["nathan", "baylee", "tomi", "hedda", "pippa", "bex", "keoni"], "rowan_x_lilia_offer"),
  N("She doesn't sell it, and she doesn't wait to be thanked. She is already settling the kit bag on her shoulder."),
  { choice: [
    OPT("\"Why me?\"", [
      SAY("lilia", "\"Because I don't know how you'll play next week.\" A beat. \"Everybody else, I do.\""),
      LEARN("lilia_x_why_rowan")
    ]),
    OPT("\"I'll be there.\"", [SAY("lilia", "\"Then you'll be there.\"")]),
    OPT("Say nothing. Nod.", [N("She nods back, once, as if that settles something.")])
  ] },
  { flag: "lilia_met" }, { flag: "lilia_recruited" },
  N("Then the smile is the whole of her again. She turns to everybody at once."),
  SAY("lilia", (s) => RC(s) ? "\"Thank you all so much for having me. I'm sorry about your evening. Please don't let anything get cold.\"" : "\"Thank you all so much. I'm sorry for the interruption. Please, go on with your evening.\""),
  N("She walks back the way she came, the kit bag on her shoulder, and doesn't look round once."),
  { exit: "lilia" },
  IF(RC, N("The row stays on its steps until she is through the gate at the top. Nobody moves. A gull lands on the boardwalk, looks at everybody, and leaves.")),
  IF((s) => !RC(s), N("Nobody moves until she is out of sight.")),
  N("Then everybody talks at once."),
  SAY("nathan", (s) => "\"ROWAN. The CAPTAIN. " + (RC(s) ? "On our ROW. " : "She came DOWN. ") + "She knew my NAME, Rowan, she knew my NAME, and I said —\" He stops. \"What did I say?\""),
  SAY("baylee", "\"Nothing.\""),
  SAY("tomi", "\"Okay. Okay okay okay.\" Tomi's pencil is moving again. \"Book is open. Does he show at three tomorrow. Friend price on yes, because it's a stupid bet.\""),
  SAY("bex", "\"I didn't film it,\" [[bex|the headset girl]] says, to everybody and nobody, betrayed by herself. \"Why didn't I FILM it.\""),
  IF(RC, N("Somewhere up the avenue, Mama's loaf is going home to the Tower under the captain's arm. The whole of bungalow 7 is looking at you.")),
  IF(HONEST, TH("She asked one question and listened to the whole answer. Nobody does that.")),
  IF(NF("lilia_e1_done"), TH("Tomorrow. The arena. Come or don't.")),
  { time: 25 }
] });

// ═══════════════ lilia_gossip · Tomis Fassung ═══════════════
scene("lilia_gossip", { background: "@view", steps: [
  N("By breakfast the whole island knows. By the time you have found somewhere to stand, you have heard it four ways, and one of them was Tomi's."),
  N("He is telling it to a ring of first-years, with gestures, the binder under his arm."),
  SAY("tomi", "\"— golf cart, straight down from the Tower, the Chancellor's own. Offers him a starter's jacket on the spot. And he goes, cool as anything, 'I'll think about it,' and she LAUGHS.\""),
  SAY("tomi", "\"Here he is! Tell them. Golf cart, jacket, laugh. Tell them.\""),
  { choice: [
    OPT("\"She walked. It's a pick, not a jacket. And she didn't laugh.\"", [
      SAY("tomi", "\"Three for three.\" He licks his pencil and makes the corrections, unbothered. \"Accurate is good business. Worse story, though.\""),
      AFF("tomi", 1, "Corrected me to my face, all three")
    ], { hint: "Correct him" }),
    OPT("\"Sounds about right.\"", [
      SAY("tomi", "\"From the man himself.\" The ring of first-years sighs happily. Tomi winks at you, very slightly. \"Better story. Everybody wins.\"")
    ], { hint: "Let it stand" }),
    OPT("\"What are the odds I turn up at three?\"", [
      SAY("tomi", "\"Closed the book.\" Sadly. \"Everybody's on yes. You can't run a book where everybody's on yes. That's just a list.\"")
    ])
  ] },
  // Cas und Marit (Spielgestalter 9.12.2026, Bibel HOSTS.marit.victims: Cas ist der, der am häufigsten neben Marit steht)
  N("A few yards off, [[cas|a boy with a microphone clipped to his collar]] is giving the same story as a broadcast, to an audience of one. Marit is taking it as a tragedy."),
  SAY("cas", "\"And the captain walks in, folks. On foot. No cart, no jacket. She asks her question, and she's gone.\" A beat. \"I'd have given a year of my life to call that live.\"", { alias: "Boy with a microphone" }),
  SAY("marit", "\"**ALAS!** She walked *right past* the Little Theater!\" Ordinary: \"He's done it four times since breakfast. It gets better every time, and it's still all true.\""),
  { time: 10 }
] });

// ═══════════════ bt_ind_fetch · Willas sorgt dafür ═══════════════
scene("bt_ind_fetch", { background: "@view", steps: [
  { run: (s) => { const v = V(s); v.bt_ind_f = 1; v.bt_ind_far = ON_CAMPUS(s) ? 0 : 1; } },
  IF((s) => !V(s).bt_ind_far, N((s) => CLOCK(s) + ". [[willas|A stocky fourth-year with a red crest]] comes round the corner at a jog, in his red jacket, sleeves rolled, a towel round his neck. He has come straight from the arena, and he would like you to know it.")),
  IF((s) => !!V(s).bt_ind_far, N((s) => CLOCK(s) + ". [[willas|A stocky fourth-year with a red crest]] comes up the street at a jog, red in the face, a towel round his neck. He has come all the way down the hill for this, and he would like you to know it.")),
  SAY("willas", "\"There you are.\" He stops in front of you, breathing hard. \"She said you'd come. I said I'd make sure.\""),
  IF(NF("met_willas"), SAY("willas", "\"Willas. Tann. Starter. Commons, once.\" He jerks a thumb back the way he came. \"Practice started at three.\"")),
  MET("willas", "Willas Tann"),
  { choice: [
    OPT("\"I was coming.\"", [SAY("willas", "\"Course you were. Now you're coming faster.\"")]),
    OPT("\"I wasn't sure I was going to.\"", [
      SAY("willas", "\"Yeah. Nobody's sure. That's not a reason.\" Then, quieter than you'd have thought he could manage: \"Come on. It's all right. I'll walk you in.\""),
      AFF("willas", 1, "Said straight out he wasn't sure")
    ], { hint: "Honest" }),
    OPT("\"I've got something on.\"", [
      SAY("willas", "\"No you haven't.\" He lifts your bag off your shoulder and slings it on his own, next to his. \"There. Now you haven't got a bag either. Walk.\"")
    ])
  ] },
  LEARN("willas_x_made_sure"),
  { run: (s) => { s.minutes += V(s).bt_ind_far ? 30 : 8; s.location = "great_arena"; } },
  IF((s) => !V(s).bt_ind_far, N("He talks the whole way to the arena, about nothing, loudly, and holds the door.")),
  IF((s) => !!V(s).bt_ind_far, N("It is a long walk back up the hill. He talks the whole way, about nothing, loudly, and holds the door at the top.")),
  { scene: "bt_induction" }
] });

// ═══════════════ bt_induction · Die Nadel ═══════════════
const TEAM = ["rox", "willas", "dom", "kenji", "saoirse", "priya", "lilia"];
scene("bt_induction", { background: "great_arena", steps: [
  { run: (s) => { s.location = "great_arena"; } },
  AT_(HM(15, 0)),
  N("No show today. The house lights are up, the hologram rig is dark, and the stage has been broken down into four plain tables. In the stands, a few Rare kids doing homework and a Tower boy asleep."),
  N("Down on the floor the Battle Team are at their tables in their red jackets, arguing over deck boxes. They stop when you come down the steps. All of them, at once."),
  IF(NF("bt_practice_seen"), N("Above the far end of the bench there is an empty chair, and a camera on a tripod beside it, recording nothing in particular.")),
  SAY("rox", "\"Vance.\" Coach Delgado doesn't need a microphone. \"Down here. Captain's orders, apparently.\""),
  N("She has something small in her fist: a Battle Team pin. She pins it to your jacket herself, quick and hard, and steps back to look at it. It's crooked."),
  SAY("rox", "\"Crooked.\" She considers it. \"Leave it. Gives you something to fix.\" Then, very quietly, for you alone: \"Nobody gets picked by her. You got picked. Now you work like you didn't.\""),
  { flag: "team_pick" },
  WITNESS(["rowan"].concat(TEAM), "rowan_x_captains_pick"),
  SAY("rox", "\"Team, Vance. Vance, team. Learn the names, I'm not doing it twice.\""),
  MET("willas", "Willas Tann"), MET("kenji", "Kenji Watanabe"), MET("saoirse", "Saoirse Flynn"), MET("priya", "Priya Raman"),

  // ── Das Team ──
  IF((s) => !V(s).bt_ind_f, SAY("willas", "\"About time.\" Willas jerks his head at the bench. \"Sit there. Not there, that's Kenji's, he'll sulk. There.\" He punches your shoulder, not hard, and goes back to his table looking pleased with something.")),
  IF((s) => !!V(s).bt_ind_f, SAY("willas", "\"Delivered.\" Willas drops onto the bench. \"Sit there. Not there, that's Kenji's, he'll sulk. There.\" He punches your shoulder, not hard, and looks pleased with something.")),
  N("Dom looks at the pin, not at you. His hand moves, very slightly, toward it. He puts the hand behind his back."),
  SAY("dom", (s) => "\"I have a page on you. One page. I write one on every first-year who plays a ranked game.\" He adjusts his glasses. \"I would like it to be two by " + (s.day >= 26 ? "Monday" : "Friday") + ".\""),
  LEARN("dom_x_page_on_rowan"),
  SAY("kenji", "\"How many games a day?\" Kenji has his headphones round his neck and is already counting something on his fingers. \"Online counts. Roughly.\""),
  N("Whatever you tell him, he does a sum, looks appalled, and then delighted."),
  SAY("kenji", "\"Okay. Okay. We'll fix that.\""),
  N("Saoirse is lying on the bench by the tunnel with her feet up and her shoes nowhere. She opens one eye."),
  SAY("saoirse", "\"You're the wildcard, so. Storm deck.\" The eye closes again. \"I like a man who brings his own weather.\""),
  N("Priya comes over last. She holds out her hand, and you shake it, and her grip is exactly as firm as it needs to be."),
  SAY("priya", "\"Welcome to the team.\" A breath, before it. \"Congratulations. It's a good pick.\""),
  N("She means it. She goes back to her lane and doesn't look at the pin again."),
  SAY("saoirse", (s) => "\"She's asked three times for a seat, pet,\" Saoirse says, without opening her eyes. \"Asked properly, to play Willas for it at a table. Lilia said no three times. You got yours " + (RC(s) ? "on a boardwalk" : "standing up, on a weeknight") + ".\""),
  LEARN("priya_x_challenge_declined"),
  { choice: [
    OPT("Go after Priya.", [
      N("You catch her at the end of her table. She doesn't stop shuffling."),
      SAY("priya", "\"Don't.\" Not unkind. \"I want the seat because I beat someone for it. You didn't take anything from me.\" She breathes. \"Not yet.\""),
      AFF("priya", 1, "Came to say it to my face")
    ]),
    OPT("\"Did I take her seat?\"", [
      SAY("saoirse", "\"No. Different chair. Lilia made a new one.\" A yawn. \"That's worse, in a way. Don't ever ask her about it.\"")
    ]),
    OPT("Leave it alone.", [
      N("You leave it alone. Across the floor Priya is dealing hand after hand from a practice deck, very fast, very straight.")
    ])
  ] },

  // ── Der Drill ──
  SAY("rox", "\"Right. Drill. Same as everybody.\" The whistle, once. \"Walk to the table.\""),
  N("You walk to the table. She clicks the stopwatch."),
  SAY("rox", "\"Slow. Your legs are thinking about it.\" She resets the watch. \"Again.\""),
  N("Then it's the same as everybody: laps of the floor, hands dealt and dealt again, Dom calling turn counts in a voice like a metronome, Willas swearing at his own shuffle."),
  { choice: [
    OPT("Run it without a word.", [
      N("You run it without a word. On the fourth lap Coach Delgado looks at her stopwatch, then at you, and writes something down."),
      AFF("rox", 1, "Ran the drill without arguing")
    ]),
    OPT("\"What are the laps for, Coach?\"", [
      SAY("rox", "\"Your hands shake because your legs are weak.\" No hesitation at all. \"Don't argue, it's science.\""),
      LEARN("rox_x_weak_legs")
    ]),
    OPT("\"I'm here for cards, Coach, not laps.\"", [
      SAY("rox", "\"You're here for whatever I say you're here for, rookie.\" Not loud. \"Three more. Go.\""),
      AFF("rox", -1, "Argued with the drill")
    ])
  ] },
  N("The afternoon goes. Your legs go before it does."),
  AT_(HM(17, 40)),

  // ── Die letzten zwanzig Minuten ──
  N("At twenty to six the doors at the top of the stands open."),
  { show: "lilia" },
  N("Nobody announces her. Nobody has to. Kenji takes his headphones off. Willas stops in the middle of an insult. Dom sits up half an inch, which on Dom is a standing ovation. Saoirse doesn't move at all, except to smile at the roof."),
  N("Lilia comes down the steps with her kit bag on her shoulder and walks the floor, table by table, watching hands. She says nothing. Every game in the room gets better while she is standing next to it."),
  N("Willas's tea is on the bench. She picks it up on her way past, drinks some, and puts it back. He doesn't even look round."),
  N("Then she stops at your table, and watches you play out a turn, and the smile is not there at all."),
  IF(HONEST, SAY("lilia", "\"Next time you're afraid at a table, play the turn anyway, and tell me about it after.\"")),
  IF(NF("lilia_e1_done"), SAY("lilia", (s) => "\"I asked you a question " + (s.day - (V(s).lilia_rec_day || s.day) <= 1 ? "last night" : "the other night") + ", and I'd still like the answer.\"")),
  N("That is all. She moves on, watches Kenji finish a turn, says nothing to him either, and goes back up the steps the way she came."),
  { exit: "lilia" },
  N("The doors swing shut behind her. The room goes back to being a room."),
  AT_(HM(18, 0)),
  SAY("rox", (s) => "\"That's six.\" The whistle. \"" + (s.day >= 26 ? "Monday, three o'clock" : "Three o'clock tomorrow") + ". Flynn, shoes.\""),
  IF(F("bt_practice_seen"), TH("Five people and a hologram of the sixth, the first time I sat up there. The hologram has a face now. I've got a pin.")),
  IF(NF("bt_practice_seen"), TH("I'm on the Battle Team. The pin's crooked. I'm leaving it.")),
  { time: 5 }
] });

W.events = W.events || [];
W.events.push(
  { id: "lilia_herald", scene: "lilia_herald", from: "07:30", to: "13:00",
    when: (s) => !REC(s) && s.day === RDAY(s) && ON_CAMPUS(s) },
  { id: "lilia_recruit", scene: "lilia_recruit", from: "17:30", to: "21:00", when: REC_OPEN },
  { id: "lilia_gossip", scene: "lilia_gossip", from: "07:30", to: "13:00",
    when: (s) => REC(s) && s.day === IND_DAY(s) && ON_CAMPUS(s) },
  // Training 15–18 Uhr (51c-bt-practice.js); wer selbst kommt, sieht die Aufnahme ohne Begleitung
  { id: "bt_induction", scene: "bt_induction", at: "great_arena", from: "14:40", to: "17:50", when: IND_OPEN },
  // kommt Rowan nicht von selbst, holt ihn Willas, wo immer er ist
  { id: "bt_ind_fetch", scene: "bt_ind_fetch", from: "15:15", to: "17:50", when: (s) => IND_OPEN(s) && s.location !== "great_arena" }
);
})(defineWorld, defineScene);
