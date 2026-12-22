<script>/* 55-first-friday.js */
// FREYA'S FIRST FRIDAY, TAG 12 (Freitag), Driftwood Cove (Bibel calendar.EVENTS freya_first_friday, AGENDA[12]: ff_fire 20:30,
// ff_swim 21:15, ff_toast 22:00, ff_home 01:00; Plot-Datei plot.QUESTS q_freya_northern_lights). Dabei laut Bibel: Freya, Trixie,
// Hedda, Sunny, Saoirse, Cas; ab sf_stage 3 kommt Sammy (Fiona schickt ihn, „to practice looking glad“, vgl. sf_lesson_glad).
// Vorher brennt das gewöhnliche Freitagsfeuer an der Bonfire Pit der Commons (Bibel RECURRING: „Friday, Evening/Night: bonfire at
// the Commons pit“); „after the bonfire“ zieht die Party über die Landzunge zur Cove.
//
// SO IST ES EINGEHÄNGT:
//   · Einladung (visibleFrom 9): eine Karte unter der Tür von Bungalow 7 (Stelle „A card on the floor“, Tag 9–12, bis gelesen;
//     ff_card), Freya selbst (93-talk-g1.js, week2, Tag 9–12), Saoirse (93-talk-g5.js), Tipps (93-talk-g1.js „firstfriday“),
//     Terminliste (93-talk-g3.js), Kalender (calendar-ui.js, bekannt mit ff_card oder freya_x_cove_party).
//     „Bring a cup“: In Bungalow 7 steht an Tag 12 ab 17:00 Rowans Blechbecher (Stelle „Take your tin cup“, ff_cup).
//   · 19:30–20:25 an der Bonfire Pit (Karte commons): Freya, Hedda, Trixie (ff_pit_<id>); Freyas Regel kann Rowan hier oder früh an der
//     Cove „sober, before a party“ erfragen, wenn er freya_7 weiß (neuer Fakt freya_x_the_rule).
//   · ff_procession (Ereignis 20:15–20:45 in den Commons): Freya führt alle über die Landzunge; mitgehen, später, oder gar nicht.
//   · Cove (Karte tide; nur Türen lösen Ankunftsszenen aus, darum zusätzlich): jede Figur an der Cove und die Stelle „Walk up to the
//     driftwood fire“ spielen zuerst ff_arrive; außerdem Ereignis ff_enter (20:25–23:10) beim nächsten Gespräch/Warten dort.
//   · Ereignisse an der Cove: ff_swim (21:15–21:50), ff_toasts (21:55–22:45), ff_late (22:50–23:29: Rest der Nacht am Stück bis
//     etwa 01:30, weil W.dayEnd um 23:30 greift; danach goto commons_room und sleep, nach Mitternacht ohne Tagesverlust wie
//     Truth or Dare). Hedda geht um 22:30, Cas und Sammy gegen 23:00. Wer fernbleibt, verpasst es; Sunny bringt Freya heim.
//   · Heimweg (ff_walk): Schlüsselszene des Strangs. Freya flirtet ungeheuerlich, nichts passiert (ihre eine Regel); was sie sagt,
//     wenn sie nicht spielt (freya_fear). An der Tür: Regel halten (mit freya_x_the_rule), Wasser und Bett, oder sich hineinziehen
//     lassen (Fehlschlag der Bibel: Hedda in der Tür, Trixie und Hedda sorgen dafür, dass die Reihe es weiß: ff_door_fail).
//     Der Fehlschlag ist ein peinlicher Fehltritt, kein Tribunal (Freya ist am Morgen kühl, weil ihre Regel beinahe gebrochen wäre).
//     Mit freya_slept ist es eine komische Szene ohne Strafen: Freya schläft mitten im Satz auf der Schwelle ein, Hedda erklärt den
//     Abend nach Dienstplan für beendet, Trixie sieht es, die Reihe erfährt nichts (ff_door_hedda, Variable ff_door_how); am Morgen
//     neckt Freya ihn („lost to a flashlight“). Freyas Szenen sind leichtfüßig und flirty (Spielgestalter 9.12.2026).
//     Mit Romance-Route (FF_HOLD) bittet Freya ihn an der Tür nicht herein.
//     Hat Rowan zu viel getrunken (ff_drinks ab 3), bringt Sunny beide heim.
//   · Am Morgen (Tag 13, 07:00–08:30, commons_shore) schwimmt Freya hinter der Reihe, klar (Plot-Schritt 2) → ff_dawn: sie fragt, was
//     sie gesagt hat. Wahrheit und Bleiben (freya_like_7), schonen (freya_like_6) oder Vortrag (Fehlschlag: freya_no_invites).
//   · Folgen in 41-freya-evenings.js: nach ff_door_fail spielt freya_evening zuerst ff_porch_cold (hier), bis ff_mended.
//     93-talk-g1.js: Freya, Hedda und Trixie reagieren in ihrer Freetime (Tag 13–16, einmal) auf ff_door_hedda, ff_door_fail
//     bzw. ff_kept_rule (Flags ff_react_freya, ff_react_hedda, ff_react_trixie).
//     90-people.js: Freyas Verandaplatz ist an Tag 12 ab 20:25 aus (STORY.ffAway).
// Freyas Stand (wie 42-truth-or-dare.js): FF_FS geschlafen (FF_FO offen bekannt) · FF_FK geküsst · FF_FN abgelehnt/Freunde ·
//   FF_FV abends besucht · sonst kaum bekannt. Nichts davon wird erzwungen; alles bleibt dezent, das Nachtschwimmen ohne Beschreibung
//   von Körpern. Alle Beteiligten sind volljährig. Hat Rowan es beendet (freya_ended, freya_end in 41-freya-evenings.js), gilt
//   jeder Stand als FF_FN: Freunde, an der Tür kein Hereinbitten („friend“).
// Flags: ff_card · ff_cup · ff_rule_asked · ff_pit_seen_<id> · ff_proc · ff_skip (bewusst nicht hingegangen) · ff_arrived ·
//   ff_attended · ff_jar (ohne Becher: Freyas Strafglas) · ff_swim_done · ff_swam · ff_swim_guess_right · ff_reckless ·
//   ff_toast_done · ff_lectured · freya_no_invites · ff_water · ff_late_done · ff_left_early · ff_danced · ff_walked · ff_kept_rule ·
//   ff_sat_step · ff_door_fail · ff_door_hedda · ff_sunny_walked · ff_rowan_drunk · ff_freya_home · ff_wake · ff_dawn_done · ff_dawn_truth ·
//   ff_dawn_spared · ff_mended · ff_swing (Saoirses Mutprobe) · ff_t_<id> (Gespräch geführt) · ff_sammy_coached.
// Variablen: ff_drinks (Rowans Gläser), ff_voice (wessen Stimme im Wasser), ff_door_how (lover-Pfad an der Tür: boots/line/charm).
(function(world, scene){
const W = STORY.world, L = W.locations;
const COMMONS = (STORY.days && STORY.days.COMMONS) || ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const MT = (id) => (s) => !!s.flags["met_" + id];
const UN = (id) => (s) => !s.flags["met_" + id];
const AF = (s, id) => s.vars["aff_" + id] || 0;
const SFS = (s) => s.vars.sf_stage || 0;
const DR = (s) => s.vars.ff_drinks || 0;
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const AND = (...f) => (s) => f.every(g => g(s));
const NOT = (f) => (s) => !f(s);
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
const ALIAS = { sunny: "Girl with a towel", saoirse: "Barefoot girl with copper curls", cas: "Boy with a microphone" };
const SAY = (id, text, extra) => Object.assign({ say: id, text }, ALIAS[id] ? { alias: ALIAS[id] } : {}, extra || {});
// Nacht von Tag 12: von a (Minuten an Tag 12) bis b (Minuten nach Mitternacht, also an Tag 13)
const N12 = (a, b) => (s) => (s.day === 12 && s.minutes >= a) || (b != null && s.day === 13 && s.minutes < b);
// Freyas Stand (wie TOD_F* in 42-truth-or-dare.js)
const FF_FS = (s) => !!s.flags.freya_slept && !s.flags.freya_ended;
const FF_FO = (s) => FF_FS(s) && !!s.flags.freya_open_secret;
const FF_FN = (s) => !FF_FS(s) && (!!s.flags.freya_declined || !!s.flags.freya_friends || !!s.flags.freya_ended);
const FF_FE = (s) => FF_FN(s) && !!s.flags.freya_ended;   // hat es beendet (nicht: Nein gesagt)
const FF_FK = (s) => !FF_FS(s) && !FF_FN(s) && !!s.flags.freya_kissed;
const FF_FV = (s) => !FF_FS(s) && !FF_FN(s) && !FF_FK(s) && (s.vars.freya_visits || 0) > 0;
const FF_F0 = (s) => !FF_FS(s) && !FF_FN(s) && !FF_FK(s) && !FF_FV(s);
const RULE = (s) => KNOWS(s, "freya_x_the_rule");
// Romance-Route (42b-romance-route.js; wie FHOLD in 41-freya-evenings.js): mit Route oder offener Kandidatin flirtet Freya leiser
// und wird nie körperlich, auch betrunken nicht: an ihrer Tür bittet sie ihn dann nicht herein (ff_walk, Label „hold“).
const FF_HOLD = (s) => !!(STORY.romance && (STORY.romance.committed(s) || (STORY.romance.candidate(s) && !STORY.romance.none(s))));
const FF_R = (s) => (STORY.romance && STORY.romance.route(s)) || "";
const FF_DATE = (s) => (STORY.romance && STORY.romance.committed(s) && STORY.romance.NAME[STORY.romance.route(s)]) || "somebody";
const SOBER = (s) => (s.day === 12 && s.minutes < 1245);   // Freya ist bis etwa Viertel vor neun nüchtern genug für die Regel

STORY.ffAway = (s) => !!s && s.day === 12 && s.minutes >= 1225;   // 90-people.js: Freyas Verandaplatz an diesem Abend aus

// ── Wer wo steht ──
const PUT = (lid, id, sc, spot, open, tag) => {
  const objs = (L[lid].objects = L[lid].objects || []);
  const mk = (suffix, metNeeded) => {
    const o = { id: "ff_" + tag + "_" + id + suffix, sprite: id, scene: sc, spot, free: true, when: (s) => open(s) && (!!s.flags["met_" + id] === metNeeded) };
    Object.defineProperty(o, "label", { enumerable: true, configurable: true, get() {
      return metNeeded ? ((W.cast[id] && W.cast[id].name) || id) : ((typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || ALIAS[id] || "Somebody"); } });
    return o;
  };
  objs.push(mk("", false), mk("_m", true));
};
// An der Bonfire Pit (Freitagsfeuer), bis die Party aufbricht
const PIT = (s) => s.day === 12 && s.minutes >= 1170 && s.minutes < 1225;
PUT("bonfire_pit", "freya", "ff_pit_freya", ["commons", 45, 37], PIT, "pit");
PUT("bonfire_pit", "hedda", "ff_pit_hedda", ["commons", 44, 36], PIT, "pit");
PUT("bonfire_pit", "trixie", "ff_pit_trixie", ["commons", 48, 35], PIT, "pit");
// An der Cove (Treibholzfeuer etwa bei tide 50/37, Wasser ab Reihe 41)
const HOMEF = (s) => !s.flags.ff_freya_home;
PUT("beach_cove", "freya", "ff_t_freya", ["tide", 49, 36], AND(N12(1225, 100), HOMEF), "cove");
PUT("beach_cove", "trixie", "ff_t_trixie", ["tide", 47, 38], AND(N12(1225, 100), HOMEF), "cove");
PUT("beach_cove", "hedda", "ff_t_hedda", ["tide", 52, 38], (s) => s.day === 12 && s.minutes >= 1225 && s.minutes < 1350, "cove");   // geht um 22:30 ins Bett
PUT("beach_cove", "sunny", "ff_t_sunny", ["tide", 45, 41], AND(N12(1230, 100), HOMEF), "cove");
PUT("beach_cove", "saoirse", "ff_t_saoirse", ["tide", 59, 41], N12(1245, 120), "cove");
PUT("beach_cove", "cas", "ff_t_cas", ["tide", 55, 36], (s) => s.day === 12 && s.minutes >= 1240 && s.minutes < 1380, "cove");
PUT("beach_cove", "sammy", "ff_t_sammy", ["tide", 44, 34], (s) => s.day === 12 && s.minutes >= 1305 && s.minutes < 1380 && SFS(s) >= 3, "cove");
// Am Morgen danach: Freya im Wasser hinter der Reihe
PUT("commons_shore", "freya", "ff_dawn", ["commons", 22, 41], (s) => s.day === 13 && s.minutes >= 390 && s.minutes < 510 && !!s.flags.ff_walked && !s.flags.ff_dawn_done, "dawn");

// ── Stellen: Karte unter der Tür, Becher, Feuer an der Cove ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null, out = [];
    if (!st) return out;
    if (st.day >= 9 && st.day <= 12 && !st.flags.ff_card)
      out.push({ id: "commons_room:ff_card", label: "A card on the floor", map: "commons__6", tx: 7, ty: 8, lid: "commons_room", action: { id: "ff_card", scene: "ff_card" } });
    if (st.day === 12 && st.minutes >= 1020 && st.minutes < 1290 && !st.flags.ff_cup && !st.flags.ff_arrived)
      out.push({ id: "commons_room:ff_cup", label: "Take your tin cup", map: "commons__6", tx: ROWAN_BED(st) === "window" ? 12 : 3, ty: ROWAN_BED(st) === "window" ? 5 : 4, lid: "commons_room", action: { id: "ff_cup", scene: "ff_cup" } });
    if (st.day === 12 && st.minutes >= 1225 && st.minutes < 1390 && !st.flags.ff_arrived)
      out.push({ id: "beach_cove:ff_fire", label: "Walk up to the driftwood fire", map: "tide", tx: 50, ty: 36, lid: "beach_cove", action: { id: "ff_fire", scene: "ff_arrive" } });
    return out;
  });
}

W.events.push(
  { id: "ff_proc", scene: "ff_procession", day: 12, from: "20:15", to: "20:45", when: (s) => COMMONS.indexOf(s.location) >= 0 && !s.flags.ff_arrived && !s.flags.ff_skip },
  { id: "ff_enter", scene: "ff_arrive", day: 12, at: "beach_cove", from: "20:25", to: "23:10", when: (s) => !s.flags.ff_arrived },
  { id: "ff_swim", scene: "ff_swim", day: 12, at: "beach_cove", from: "21:15", to: "21:50", when: (s) => !!s.flags.ff_arrived && !s.flags.ff_swim_done },
  { id: "ff_toasts", scene: "ff_toasts", day: 12, at: "beach_cove", from: "21:55", to: "22:45", when: (s) => !!s.flags.ff_arrived && !s.flags.ff_toast_done },
  { id: "ff_late", scene: "ff_late", day: 12, at: "beach_cove", from: "22:50", to: "23:29", when: (s) => !!s.flags.ff_arrived && !s.flags.ff_late_done },
  { id: "ff_wake", scene: "ff_wake", day: 13, at: "commons_room", from: "06:00", to: "07:45", when: (s) => !!s.flags.ff_walked && !s.flags.ff_wake }
);

// ───────────────────────── Einladung und Becher ─────────────────────────
scene("ff_card", {
  steps: [
    { text: "Somebody has slid a card under the door of bungalow 7. Stiff and white, folded once, with a drawing of a fire on the front done in three confident lines." },
    { text: "Inside, in a big, upright, slanting hand: FIRST FRIDAY. DRIFTWOOD COVE, AFTER THE FIRE, FROM HALF PAST EIGHT. NIGHT SWIM ABOUT QUARTER PAST NINE. BRING A CUP. — F. NORDLICHT, BUNGALOW 2." },
    { text: "Underneath, smaller, in somebody else's pencil: Water will be provided. — H." },
    { flag: "ff_card" },
    LEARN("freya_x_cove_party"),
    { when: (s) => s.day < 12, think: "Friday. The cove at night. I should probably find a cup." },
    { when: (s) => s.day === 12, think: "Tonight. I should probably find a cup." },
    { time: 1 }
  ]
});
const FF_CUPS = (s) => s.flags.ff_cup ? "twenty cups" : "nineteen cups and a goat jar";   // das Ziegenglas hat nur, wer ohne Becher kam
scene("ff_cup", {
  steps: [
    { text: (s) => "Your tin cup from the ferry is " + (ROWAN_BED(s) === "window" ? "on the windowsill above your bed" : "on the shelf above your bed, under the poster") + ": dented, blue enamel, chipped at the rim where a deck box once landed on it." },
    { flag: "ff_cup" },
    { think: "Bring a cup, she said. Here's a cup." },
    { time: 1 }
  ]
});

// ───────────────────────── Das Freitagsfeuer an der Pit (19:30–20:25) ─────────────────────────
const RULEASK = { text: "\"You said to ask about your rule. Before a party.\"", when: (s) => KNOWS(s, "freya_7") && !RULE(s) && SOBER(s), steps: [
  ME("\"You said to ask about your rule. Before a party. It's before a party.\""),
  { text: "She looks at you for a long moment, sober and level, and something in her face approves." },
  { say: "freya", text: "\"So it is.\" She holds up one finger. \"Never the first time when I am drunk. And never with anyone who is.\" A beat. \"I've kept it since I was fifteen. Tonight I will be very drunk, Vance, and very charming about it, and it will still be the rule.\"" },
  LEARN("freya_x_the_rule"),
  TELL("freya", "rowan_x_asked_the_rule"),
  AFF("freya", 1, "Asked her rule, sober"),
  { flag: "ff_rule_asked" }
] };
scene("ff_pit_freya", {
  steps: [
    { show: "freya" },
    { text: "The Friday fire is going at the Commons pit, a dozen of the row on the logs round it, sausages on sticks and somebody's radio losing to the surf." },
    { text: "Freya stands at the edge of it with a clipboard that is plainly Hedda's, ticking off cups." },
    { when: (s) => !!s.flags.ff_pit_seen_freya, jump: "again" },
    { flag: "ff_pit_seen_freya" },
    WH(FF_F0, { say: "freya", text: "\"Vance.\" Level, faintly amused, quite sober. \"This is the small fire. At half past eight I take everybody over the headland to the big one. Have you a cup?\"" }),
    WH(FF_FV, { say: "freya", text: "\"My porch regular.\" Quite sober, the grin only at the edges. \"This is the small fire. The big one's over the headland. Have you a cup?\"" }),
    WH(FF_FK, { say: "freya", text: "\"There you are.\" Sober; she looks at your mouth for exactly one second longer than is polite, on purpose. \"The small fire. The big one is over the headland at half past eight. Have you a cup?\"" }),
    WH(FF_FS, { say: "freya", text: "\"Vance.\" She doesn't lower her voice at all. \"I'm sober for another forty minutes, so I shall say only: you know where the big fire will be. Have you a cup?\"" }),
    WH(FF_FN, { say: "freya", text: "\"Friend.\" Sober and warm. \"The small fire. The big one's over the headland at half past eight, and you're invited, obviously. Have you a cup?\"" }),
    WH((s) => !!s.flags.ff_cup, ME("\"Tin. Blue. Chipped.\"")),
    WH((s) => !!s.flags.ff_cup, { say: "freya", text: "\"A real cup. From a ferry, by the look of it.\" A tick on the clipboard. \"Good. You'll be magnificent.\"" }),
    WH((s) => !s.flags.ff_cup, { say: "freya", text: "\"No cup. Hedda, a mark.\" She makes the mark herself. \"It's fine. There is a forfeit cup for people who don't listen. You'll love it.\"" }),
    { label: "again" },
    { choice: [
      RULEASK,
      { text: "\"Why a cup?\"", steps: [
        ME("\"Why a cup?\""),
        { say: "freya", text: "\"Because where I come from, if you turn up to a party without a cup, you're not a guest. You're weather.\" A faint smile. \"And because Hedda will not let me use paper.\"" },
        LEARN("freya_x_northern_home")
      ] },
      { text: "\"See you over the headland.\"", steps: [ME("\"See you over the headland.\""), { say: "freya", text: "\"Half past eight. Follow the noise.\"" }] }
    ] },
    { time: 3 }
  ]
});
scene("ff_pit_hedda", {
  steps: [
    { show: "hedda" },
    { text: "Hedda is sitting on the end of a log with a notebook, counting heads round the fire. She counts them twice." },
    { when: (s) => !!s.flags.ff_pit_seen_hedda, jump: "again" },
    { flag: "ff_pit_seen_hedda" },
    { say: "hedda", text: "\"Fourteen. Fourteen.\" She writes it down. \"I count the swimmers out and I count them back. Every one. Somebody has to, and the lifeguard is a guest tonight.\"" },
    LEARN("hedda_x_counts_twice", "hedda_x_counts_cups"),
    { say: "hedda", text: "\"And then I'm going to bed at half past ten. The gulls don't care what day it is.\"" },
    LEARN("hedda_5"),
    { label: "again" },
    { choice: [
      { text: "\"Want me to count with you?\"", steps: [
        ME("\"Want me to count with you?\""),
        { say: "hedda", text: "\"...Yes.\" Surprised into it. \"You do the left side of the fire. Count twice. If we disagree, we're both wrong.\"" },
        AFF("hedda", 1, "Offered to count the swimmers"),
        { flag: "ff_counted" }
      ] },
      { text: "\"It's a party, Hedda.\"", steps: [
        ME("\"It's a party, Hedda.\""),
        { say: "hedda", text: "\"It's fourteen people swimming in the dark after drinking. That's not a party, that's a statistic waiting to happen.\" Then, less sharply: \"It can be both. I'll make sure it's only the first one.\"" },
        LEARN("hedda_dislike_2")
      ] },
      { text: "Leave her to her count.", steps: [{ text: "You leave her to it. Behind you she starts again from one." }] }
    ] },
    { time: 3 }
  ]
});
scene("ff_pit_trixie", {
  steps: [
    { show: "trixie" },
    { text: "Trixie is hopping from one foot to the other at the far side of the fire, two lanterns in each hand and a jar under her arm." },
    { when: (s) => !!s.flags.ff_pit_seen_trixie, jump: "again" },
    { flag: "ff_pit_seen_trixie" },
    { say: "trixie", text: "\"Rowan! Freya says I'm staff tonight. I'm in charge of light and water.\" She lifts the lanterns, then the jar. \"Lanterns for the rocks so nobody falls, and the jar is for anything small that wants rescuing.\"" },
    { say: "trixie", text: "\"And I put a glass of water by her bunk already. Every party. She never remembers, and she always drinks it.\"" },
    LEARN("trixie_x_minds_freya"),
    { label: "again" },
    { choice: [
      { text: "Carry two of the lanterns.", hint: "Help", steps: [
        ME("\"Give me two. I'll carry them over.\""),
        { say: "trixie", text: "\"You're a gem. Mind the handles, they get hot. And don't swing them; moths come to swinging lights and then they're dizzy all night.\"" },
        AFF("trixie", 1, "Carried the lanterns"),
        LEARN("trixie_x_moth_nights")
      ] },
      { text: "\"How are you, Trixie?\"", steps: [
        ME("\"How are you, Trixie?\""),
        { say: "trixie", text: "\"Oh!\" She stops bouncing for a second, pleased. \"Nobody asks the staff. Excited and a bit worried, because of the swimming. And happy. Mostly happy. Thank you for asking it properly.\"" },
        AFF("trixie", 1, "Asked how she was"),
        LEARN("trixie_like_3")
      ] },
      { text: "\"See you over there.\"", steps: [ME("\"See you over there.\"")] }
    ] },
    { time: 3 }
  ]
});

// ───────────────────────── Aufbruch über die Landzunge (20:15–20:45) ─────────────────────────
scene("ff_procession", {
  background: "bonfire_pit",
  steps: [
    { flag: "ff_proc" },
    { show: "freya" },
    { text: "Down at the pit the Friday fire has burned to a red heap. Freya climbs onto a log, puts two fingers in her mouth and whistles, and the whole row turns round." },
    { say: "freya", text: "\"Fire's done! Cups up! Over the headland, all of you, and mind the rocks. Trixie has the lanterns. Hedda has the list.\"" },
    { show: ["hedda", "trixie"] },
    { text: "Trixie lifts her lanterns. Hedda lifts her notebook. A straggle of people with cups in their hands starts off west along the sand, toward the black shoulder of rock between the Commons and Driftwood Cove." },
    { choice: [
      { text: "Go with them.", steps: [
        { text: "You fall in behind a lantern. The path goes up over the headland in a scramble of rock and roots, and on the far side the cove opens below: a pale crescent of sand, a driftwood fire already lit, and the sea going green wherever the surf breaks." },
        { time: 12 },
        { goto: "beach_cove", travel: 0 },
        { scene: "ff_arrive" }
      ] },
      { text: "\"I'll come on later.\"", steps: [{ think: "Later. The party isn't going anywhere; it's going over the headland." }] },
      { text: "Not tonight.", steps: [
        { flag: "ff_skip" },
        { think: "Not tonight. I'll hear all about it tomorrow, whether I want to or not." }
      ] }
    ] }
  ]
});

// ───────────────────────── Ankunft am Treibholzfeuer ─────────────────────────
scene("ff_arrive", {
  background: "beach_cove",
  steps: [
    { when: (s) => !!s.flags.ff_arrived, end: true },
    { run: (s) => { s.flags.ff_arrived = true; s.flags.ff_attended = true; if (s.day === 12 && s.minutes < 1230) s.minutes = 1230; } },
    LEARN("freya_x_first_friday"),
    { when: (s) => s.minutes >= 1335, jump: "late" },
    { when: (s) => s.minutes >= 1275 && s.minutes < 1300, jump: "swimming" },
    { text: "Driftwood Cove by night is silver and black. The fire is a pyramid of bleached trunks as tall as a man, roaring, and the sparks go straight up into more stars than you knew there were." },
    { show: "freya" },
    { text: "Freya stands between the fire and the path like a head of state receiving an embassy, and every arrival is inspected." },
    { label: "cup" },
    { when: (s) => !!s.flags.ff_cup, say: "freya", text: "\"Cup.\" You hold up the tin. She inspects it in the firelight as if it were a passport. \"Accepted. Enter.\"" },
    WH((s) => !!s.flags.ff_cup, AFF("freya", 1, "Brought a cup")),
    { when: (s) => !s.flags.ff_cup, say: "freya", text: "\"No cup.\" Delighted. \"Trixie! The forfeit!\"" },
    { when: (s) => !s.flags.ff_cup, text: "Trixie presents you with a jam jar that has a goat painted on it, badly, in white. Somebody cheers. You are, apparently, the first." },
    { when: (s) => !s.flags.ff_cup, say: "freya", text: "\"The goat jar. There is a very long song about that goat. If you are lucky, you will hear it.\"" },
    WH((s) => !s.flags.ff_cup, { flag: "ff_jar" }),
    WH((s) => !s.flags.ff_cup, LEARN("freya_x_sings_loud")),
    // Freyas Begrüßung nach Stand
    WH(FF_F0, { say: "freya", text: "\"Twelve days on the island and I am running its calendar.\" She fills your cup from a stone bottle. \"Drink, or don't. Nobody here asks twice.\"" }),
    WH(FF_FV, { say: "freya", text: "\"Here's my porch.\" To the fire at large: \"He comes up my path, sits on the splinter end on purpose and goes red. Be nice to him.\" She fills your cup. \"Drink, or don't. Nobody asks twice.\"" }),
    WH(FF_FK, { say: "freya", text: "\"Vance.\" She kisses the air a careful inch from your cheek, for the benefit of anyone watching, and grins when you notice. She fills your cup. \"Drink, or don't. Nobody asks twice.\"" }),
    WH(FF_FO, { say: "freya", text: "\"My Vance!\" Loud enough for the whole cove. Somebody whoops. She does not care at all, and fills your cup. \"Drink, or don't. Nobody asks twice.\"" }),
    WH(AND(FF_FS, NOT(FF_FO)), { say: "freya", text: "\"Vance.\" Just that, very warmly, and a look that goes on a moment too long for anyone who knows how to read it. Hedda does. She fills your cup. \"Drink, or don't. Nobody asks twice.\"" }),
    WH(AND(FF_FN, NOT(FF_FE)), { say: "freya", text: "\"My friend from the porch who says no and means it. My favorite kind.\" She fills your cup. \"Drink, or don't. Nobody here asks twice.\"" }),
    WH(FF_FE, { say: "freya", text: "\"My friend from the porch.\" She fills your cup right to the brim. \"He finished with me, to my face, and then he came to my party. Do you know how few people can do both?\" To the cup: \"Drink, or don't. Nobody here asks twice.\"" }),
    { choice: [
      { text: "Drink.", steps: [{ add: { ff_drinks: 1 } }, { text: "It is clear, cold, tastes of licorice and bad decisions, and goes down like a lit match." }, LEARN("freya_x_aniseed_spirit")] },
      { text: "\"Water for me, for now.\"", steps: [ME("\"Water for me, for now.\""), { say: "freya", text: "\"Good. People who say when they're done are my second favorite kind.\" She pours it out on the sand, without a flicker, and Hedda fills the cup from a jug." }, LEARN("freya_like_2"), { flag: "ff_water" }] }
    ] },
    WH((s) => SOBER(s) && KNOWS(s, "freya_7") && !RULE(s), { choice: [RULEASK, { text: "Go and find the fire.", steps: [] }] }),
    // Partnerin (STORY.romance): warum sie heute nicht hier ist, sagt Trixie an den Laternen (Sunny ist da)
    WH((s) => ["inya", "fiona", "marit", "pippa"].indexOf(FF_R(s)) >= 0, { show: "trixie" }),
    WH((s) => FF_R(s) === "inya", { say: "trixie", text: "\"Your Inya's not coming!\" Trixie, with a lantern in each hand. \"She says it's sand, and it gets in her deck box. I said there's a SWIM as well, and then she said it again, only faster.\"" }),
    WH((s) => FF_R(s) === "fiona", { say: "trixie", text: "\"Fiona sent regrets!\" Trixie has them in her apron, in an envelope with a black edge. DRIFTWOOD: YES. SINGING: NO. TELL ROWAN VANCE THE CANDLE IS LIT UNTIL ONE. — F. B. \"Isn't it LOVELY? I'm keeping the envelope.\"" }),
    WH((s) => FF_R(s) === "marit", { say: "trixie", text: "\"Marit's lost her voice!\" Trixie holds up a lantern to see how you take it. \"From the pirates! She told me so herself. She told me for ten MINUTES. She's in bed with a scarf on, and she says you're to remember all of it. With gestures.\"" }),
    WH((s) => FF_R(s) === "pippa", { say: "trixie", text: "\"Pippa says sorry!\" Trixie, with a lantern in each hand. \"Everybody's HERE, so the darkroom's empty, so she's in it! She says it isn't you, it's the fixer. And could you look at everything twice, once for her.\"" }),
    { text: "Twelve days into term, and it is the first party on the island that nobody has a sign-up sheet for. Hedda, who has brought one, is going round with it anyway." },
    { time: 5 },
    { end: true },
    // Ankunft mitten im Schwimmen
    { label: "swimming" },
    { text: "You come over the headland to a cove full of shouting and splashing: the fire roaring on its own, and half the party in the black water, which lights up green wherever anybody moves." },
    { show: "freya" },
    { text: "Freya is in the shallows up to her waist, braid gleaming." },
    { say: "freya", text: "\"Late! Cup on the sand, Vance, and come in or stay dry, I don't mind which!\"" },
    { time: 2 },
    { end: true },
    // spät: nach den Trinksprüchen
    { label: "late" },
    { text: "You come over the headland late. The fire is lower now, the party thinner, and Freya is in the middle of it all with a bottle conducting a song only half the cove knows the words to." },
    { show: "freya" },
    { say: "freya", text: "\"Vance! You missed the swimming and all my toasts. I'll do them again later. Louder.\"" },
    { time: 2 }
  ]
});

// ───────────────────────── Gespräche an der Cove ─────────────────────────
const ARR = { when: (s) => !s.flags.ff_arrived, scene: "ff_arrive" };
const PHASE = (s) => s.minutes < 1275 ? "fire" : s.minutes < 1320 ? "swim" : "toast";

scene("ff_t_freya", {
  steps: [
    ARR,
    { show: "freya" },
    { when: (s) => s.minutes >= 1320, jump: "loud" },
    { say: "freya", text: "\"I've had one,\" she says, before you can ask. \"For the fire. One is for the fire. The next ones are for the people.\"" },
    { choice: [
      RULEASK,
      { text: "\"You did all this in twelve days?\"", steps: [
        ME("\"You did all this in twelve days?\""),
        { say: "freya", text: "\"Ten. The first two I was learning where the bottles are.\" She looks round the cove, the fire, the people. \"Where I come from it is dark for months. You learn to make the summer yourself, or you don't get one.\"" },
        LEARN("freya_x_dark_winters"),
        AFF("freya", 1, "Admired the party")
      ] },
      { text: "\"Where's Dmitri? I thought he'd come.\"", when: MT("dmitri"), steps: [
        ME("\"Where's Dmitri? I thought he'd come.\""),
        { say: "freya", text: "\"Dmitri doesn't do beaches. He does porches.\" Easily. \"He'll be on one at one o'clock, I expect, waiting to see which bungalow is mine.\" She does not seem to find that remarkable at all." }
      ] },
      { text: "\"Great party.\"", steps: [ME("\"Great party.\""), { say: "freya", text: "\"It's not a party yet. It's a fire with people round it. Wait.\"" }] }
    ] },
    { time: 3 },
    { end: true },
    { label: "loud" },
    { text: "Freya is loud now: generous, funny, an arm round whoever is nearest, a bottle in the other hand like a scepter." },
    { say: "freya", text: "\"VANCE. Are you happy? Say yes. It's a rule. Not the rule. A different rule. I make them up as I go.\"" },
    { choice: [
      { text: "\"Yes.\"", steps: [ME("\"Yes.\""), { say: "freya", text: "\"Good. Correct answer.\" She toasts you with the bottle." }] },
      { text: "\"Don't you think you've had enough?\"", hint: "Lecture her", when: (s) => !s.flags.ff_lectured, steps: [ME("\"Don't you think you've had enough, Freya?\""), { scene: "ff_lecture" }] }
    ] },
    { time: 2 }
  ]
});
// Vortrag über das Trinken: Fehlschlag laut Plot-Datei („she laughs, kisses the top of his head and stops inviting him“)
// Rowans Satz steht an der Aufrufstelle; nach ff_dawn_done die nüchterne Morgenfassung am Strand (ohne Zeugen).
scene("ff_lecture", {
  steps: [
    WH((s) => !s.flags.ff_dawn_done, { text: "She laughs: a big, warm, genuinely amused laugh. Then she leans over, takes your head in both hands and kisses the top of it, very firmly, like a grandmother." }),
    WH((s) => !s.flags.ff_dawn_done, { say: "freya", text: "\"Darling. No.\" And she lets go and turns to someone else, still laughing, and that is the end of that." }),
    WH((s) => !!s.flags.ff_dawn_done, { text: "She looks at you for a long, level moment. Then she laughs, sober and genuinely amused, leans over and kisses the top of your head, very firmly, like a grandmother." }),
    WH((s) => !!s.flags.ff_dawn_done, { say: "freya", text: "\"Darling. No.\" She drops the towel on the step, walks back into the sea, and does not look back." }),
    { flag: "ff_lectured" }, { flag: "freya_no_invites" },
    AFF("freya", -2, "Lectured her about drinking at her own party"),
    LEARN("freya_dislike_1"),
    TELL("freya", "rowan_x_ff_lectured"),
    WH((s) => !s.flags.ff_dawn_done, WITNESS(["trixie", "hedda"], "rowan_x_ff_lectured"))
  ]
});

scene("ff_t_trixie", {
  steps: [
    ARR,
    { show: "trixie" },
    { when: (s) => !!s.flags.ff_t_trixie, jump: "again" },
    { flag: "ff_t_trixie" },
    { text: "Trixie is crouching at the edge of the water with her jar, watching every wave come in green and go out black." },
    { say: "trixie", text: "\"Look! Every time it moves, it lights up! They're tiny, tiny animals and they glow when they're bothered. They're the sea's moths. I'm going to put them in a deck one day.\"" },
    LEARN("trixie_x_plankton", "trixie_x_moth_court"),
    { choice: [
      { text: "Crouch down and watch with her.", steps: [
        { text: "You crouch beside her and trail a hand in the water. Green fire runs off your fingers and goes out." },
        { say: "trixie", text: "\"See? You're gentle with them. I can always tell.\"" },
        AFF("trixie", 1, "Watched the glow with her"),
        LEARN("trixie_like_8")
      ] },
      { text: "\"It's just plankton.\"", steps: [
        ME("\"It's just plankton.\""),
        { say: "trixie", text: "\"Just!\" Indignant, then forgiving. \"Nothing's just. Bees are just bees and they run the whole world.\"" }
      ] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "trixie", text: (s) => s.minutes >= 1320 ? "\"I'm keeping an eye on her.\" She nods at Freya, without stopping smiling. \"Water at eleven, water at twelve. Hedda wrote it on my hand.\"" : "\"Still glowing! Every wave!\"" },
    { time: 2 }
  ]
});

scene("ff_t_hedda", {
  steps: [
    ARR,
    { show: "hedda" },
    { text: "Hedda sits on a driftwood trunk at a careful distance from the fire with a jug of water at her feet and her notebook on her knee." },
    { when: (s) => !!s.flags.ff_t_hedda, jump: "again" },
    { flag: "ff_t_hedda" },
    { say: "hedda", text: "\"Water.\" She fills your cup without asking. \"One for every one of those. I've told everybody. Most of them have even listened.\"" },
    LEARN("hedda_x_minds_freya"),
    { say: "hedda", text: (s) => "\"I counted the cups. " + (s.flags.ff_cup ? "Twenty, and nobody had to have the jar." : "Nineteen, one jam jar.") + " I'll count everybody out of the water and back in. Then I'm going to bed at half past ten, and Trixie is in charge.\"" },
    LEARN("hedda_x_counts_cups"),
    { choice: [
      { text: "\"You're a good friend to her.\"", steps: [
        ME("\"You're a good friend to her.\""),
        { say: "hedda", text: "\"I'm a good roommate. It's different. Friends let you do things.\" A pause. \"I let her do things too. I just count them.\"" },
        AFF("hedda", 1, "Saw what she does for Freya")
      ] },
      { text: "\"Lighten up, it's Friday.\"", steps: [
        ME("\"Lighten up, it's Friday.\""),
        { say: "hedda", text: "\"I'm perfectly light. I'm the lightest person here. I'm the only one who'll remember it.\"" },
        AFF("hedda", -1, "Told her to lighten up"),
        LEARN("hedda_dislike_7")
      ] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "hedda", text: (s) => "\"" + (s.minutes < 1275 ? "Twenty here, with you. I counted twice." : s.minutes < 1305 ? "Sixteen in the water at the last count. Sixteen." : "Everybody's out. Everybody. I counted twice.") + "\"" },
    { time: 1 }
  ]
});

scene("ff_t_sunny", {
  steps: [
    ARR,
    { show: "sunny" },
    { when: (s) => !!s.flags.ff_t_sunny, jump: "again" },
    { flag: "ff_t_sunny" },
    { text: (s) => "[[sunny|A tall girl with a towel round her neck]] stands at the waterline with her feet in the surf, a plastic cup of lemonade in her hand. She is watching the water, all of it at once." },
    WH(UN("sunny"), SAY("sunny", "\"Sunny. Aldane. Rare Hall. I'm a guest tonight, apparently. No whistle.\" She shows you both empty hands, flat. \"I'll count heads anyway. Can't help it.\"")),
    WH(MT("sunny"), SAY("sunny", "\"Wildcard. No whistle tonight.\" She shows you both empty hands, flat. \"I'll count heads anyway. Can't help it.\"")),
    MET("sunny", "Sunny Aldane"),
    LEARN("sunny_x_counts_heads", "sunny_x_hands_visible"),
    { choice: [
      { text: "\"Want company? I'll count the left side.\"", steps: [
        ME("\"Want company? I'll count the left side.\""),
        SAY("sunny", "\"Yeah?\" Pleased, and not hiding it. \"Say it out loud when you lose one. Don't wait. Waiting's the worst thing you can do near water.\""),
        AFF("sunny", 1, "Offered to watch the water with her"),
        LEARN("sunny_like_2")
      ] },
      { text: "\"Relax. You're off duty.\"", steps: [
        ME("\"Relax. You're off duty.\""),
        SAY("sunny", "\"Nobody's off duty near the sea at night.\" Not unkind, just certain. \"Have fun. I'll be here.\"")
      ] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    SAY("sunny", "", { text: (s) => s.minutes >= 1305 ? "\"Everyone's out of the water. Fine. No dramas.\" She is still watching it anyway." : s.minutes >= 1275 ? "\"Sixteen in. Sixteen. Good.\"" : "\"Nineteen. Twenty with you.\"" }),
    { time: 1 }
  ]
});

scene("ff_t_saoirse", {
  steps: [
    ARR,
    { show: "saoirse" },
    { when: (s) => !!s.flags.ff_t_saoirse, jump: "again" },
    { flag: "ff_t_saoirse" },
    { text: (s) => "[[saoirse|A barefoot girl with copper curls]] is sitting on the sand at the very edge of the firelight, wet hair in a rope down her back, a flask in her hand." },
    WH(UN("saoirse"), SAY("saoirse", "\"Saoirse. Third year. I live in the boathouse, so this is practically my front garden.\" She raises the flask. \"Freya's friends with me. She swims out with me at dawn. Grand lass.\"")),
    WH(MT("saoirse"), SAY("saoirse", "\"Wildcard. Welcome to my front garden.\" She raises the flask. \"Freya's grand. She swims out with me at dawn.\"")),
    MET("saoirse", "Saoirse Flynn"),
    LEARN("saoirse_1"),
    REL("freya", "saoirse"),
    { when: (s) => !!s.flags.ff_swing, jump: "post" },
    SAY("saoirse", "\"You know what this party needs, pet? Somebody off the rope swing. In the dark. Into the black.\" She points the flask at the leaning palm. \"Dare.\""),
    LEARN("saoirse_x_always_dare", "saoirse_habit"),
    { choice: [
      { text: "Take the dare.", hint: "Dare", steps: [
        { text: "You climb the leaning palm by its notches, take the rope, and swing out over the water. At the top of the arc there is no sea and no sky, only black, and then you let go." },
        { text: "The water closes over your head, cold as a slap, and lights up green all round you like a thrown handful of sparks. You come up gasping. The whole cove is cheering." },
        SAY("saoirse", "\"Ah, he's GRAND!\" She is on her feet. \"That's the way. No running in it, and still a dare.\""),
        { text: "When you come out, dripping, she presses a card into your hand from somewhere in her jacket." },
        SAY("saoirse", "\"For the swing. It's only a common one. It's the thought.\""),
        { card: "Deepsea Pirate", rarity: "common", from: "saoirse" },
        AFF("saoirse", 1, "Took her dare"),
        LEARN("saoirse_like_4"),
        { flag: "ff_swing" },
        { time: 5 }
      ] },
      { text: "\"Not into water I can't see.\"", steps: [
        ME("\"Not into water I can't see.\""),
        SAY("saoirse", "\"Sensible.\" She doesn't mean it as a compliment, and doesn't mean it as an insult either. \"The sea likes sensible. It lets them grow old.\"")
      ] }
    ] },
    { time: 2 },
    { end: true },
    { label: "post" },
    SAY("saoirse", "\"There's the rope-swing man.\" She toasts you with the flask. \"Sit, if you like. You don't have to talk. I like people who don't have to.\""),
    LEARN("saoirse_like_3"),
    { time: 2 },
    { end: true },
    { label: "again" },
    SAY("saoirse", "\"Still here. I'm always still here. That's the joy of living on the beach.\""),
    { time: 1 }
  ]
});

scene("ff_t_cas", {
  steps: [
    ARR,
    { show: "cas" },
    { when: (s) => !!s.flags.ff_t_cas, jump: "again" },
    { flag: "ff_t_cas" },
    { text: (s) => "[[cas|A boy with a clip-on microphone]] sits cross-legged on a towel with his back to a driftwood trunk, describing the party to the dark, in a low, rich, professional voice." },
    WH(UN("cas"), SAY("cas", "\"— and a new arrival on the sand, folks: the Wildcard himself.\" He breaks off. \"Cas. Abernathy. Commentary. The microphone isn't plugged into anything. It's emotional support.\"")),
    WH(MT("cas"), SAY("cas", "\"— and the Wildcard is on the sand, folks, cup in hand, and the box can confirm: he looks like a man who came to watch.\"")),
    MET("cas", "Cas Abernathy"),
    LEARN("cas_1", "cas_2", "cas_x_the_box"),
    { choice: [
      { text: "Co-commentate with him.", steps: [
        ME("\"And over by the fire, Freya Nordlicht has just refilled four cups with one pour. A personal best.\""),
        SAY("cas", "\"A PERSONAL BEST, folks!\" Delighted. \"And the timing, ladies and gentlemen, the timing of the second voice! He lets the first man finish!\""),
        AFF("cas", 1, "Co-commentated with good timing"),
        LEARN("cas_like_2"),
        TELL("cas", "rowan_x_cas_cocommentary")
      ] },
      { text: "\"Do you ever switch off?\"", steps: [
        ME("\"Do you ever switch off?\""),
        { text: "There is a very small pause, the length of a breath, in which the voice is not there." },
        SAY("cas", "\"The box is always on,\" he says, slowly, in an ordinary voice that seems to cost him something, and then the commentary is back, a little louder than before."),
        AFF("cas", -1, "Asked if he ever switches off"),
        LEARN("cas_dislike_5", "cas_7")
      ] },
      { text: "Leave him to his broadcast.", steps: [] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    SAY("cas", "", { text: (s) => s.minutes < 1320 ? "\"The box is calling the swim from right here, folks. The box is staying dry. The box has its principles.\"" : "\"And the toasts are getting grander, folks. We're up to continents.\"" }),
    LEARN("cas_x_towel_commentary"),
    { time: 1 }
  ]
});

scene("ff_t_sammy", {
  steps: [
    ARR,
    { show: "sammy" },
    { when: (s) => !!s.flags.ff_t_sammy, jump: "again" },
    { flag: "ff_t_sammy" },
    { text: "At the very edge of the firelight, in his long black coat, Sammy is standing in the attitude of someone being mysterious at nobody. On closer inspection he is trying to smile." },
    { say: "sammy", text: "\"Fiona sent me.\" In the deep voice, then, quickly, in his ordinary one: \"To practice looking glad. Somewhere loud. She says I've got the brooding and the pause, and now I need the other thing.\"" },
    LEARN("sammy_x_practice_glad"),
    WH((s) => !!s.flags.sf_lesson_glad, { say: "sammy", text: "\"You were there when she said it. 'Look glad.' I've been practicing on the gulls.\"" }),
    { choice: [
      { text: "\"Stop trying. Come and stand by the fire. It happens on its own.\"", steps: [
        ME("\"Stop trying. Come and stand by the fire. It happens on its own.\""),
        { text: "He comes into the light, coat and all, and Trixie hands him a lantern to hold, and Cas describes his coat to the cove, and about a minute later he is grinning without having decided to." },
        AFF("sammy", 1, "Got him into the light"),
        { flag: "ff_sammy_coached" }
      ] },
      { text: "\"You look glad. In a haunted sort of way.\"", steps: [
        ME("\"You look glad. In a haunted sort of way.\""),
        { say: "sammy", text: "\"Haunted is good. Fiona will accept haunted.\" He is visibly pleased." }
      ] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "sammy", text: (s) => s.flags.ff_sammy_coached ? "\"I'm glad,\" he says, in his ordinary voice, holding the lantern. He seems surprised to be telling the truth." : "\"Still practicing.\" He shows you the expression. It needs work." },
    { time: 1 }
  ]
});

// ───────────────────────── Nachtschwimmen (21:15) ─────────────────────────
// Wessen Stimme Rowan im Wasser hört: wer ihm am nächsten steht
const VOICE = (s) => (FF_FS(s) || FF_FK(s) || (s.vars.freya_visits || 0) >= 2) ? "freya" : s.flags.met_saoirse ? "saoirse" : "sunny";
scene("ff_swim", {
  background: "beach_cove",
  steps: [
    { flag: "ff_swim_done" },
    TO(1275),
    { show: "freya" },
    { text: "Nobody announces it. Somebody runs at the water with a shriek, and then everybody does: shoes kicked off on the sand, jackets over the driftwood, cups left in a row like a congregation." },
    { show: "sunny" },
    { text: (s) => "[[sunny|A tall girl]] wades in to her knees and stays there, counting heads out loud. [[saoirse|A copper-haired girl]] is already far out beyond the break, floating on her back and talking to the sky." },
    { show: "cas" },
    { text: (s) => "On his towel, [[cas|the boy with the microphone]] does not move an inch. \"And they're OFF, folks. The box will be calling this from dry land.\"" },
    { choice: [
      { text: "Go in.", steps: [
        { flag: "ff_swam" },
        { text: "The water is black and cold enough to stop your breath, cold to the ribs, and wherever you move it lights up: green sparks off your hands, a green wake behind you, a whole cove of people outlined in faint green fire and nothing else." },
        { text: "You can't see faces. Only shapes, and voices on the water." },
        { run: (s) => { s.vars.ff_voice = VOICE(s); } },
        { when: (s) => s.vars.ff_voice === "freya", text: "Very close by, a voice, low, with a lilt from somewhere a long way north: \"Colder past the rocks. Ten strokes of it. The best thing on this island.\"" },
        { when: (s) => s.vars.ff_voice === "saoirse", text: "Very close by, a lazy voice from someone floating on her back: \"Don't fight it, so. Lie back. The sea holds you up if you let it.\"" },
        { when: (s) => s.vars.ff_voice === "sunny", text: "Very close by, a voice, quick and certain: \"Fifteen. Sixteen. And you. Seventeen. Stay where I can hear you.\"" },
        { prompt: "Whose voice is that?", choice: [
          { text: "[[freya|The girl from bungalow 2]]?", steps: [{ run: (s) => { s.vars.ff_guess = "freya"; } }] },
          { text: "[[saoirse|The girl from the boathouse]]?", when: MT("saoirse"), steps: [{ run: (s) => { s.vars.ff_guess = "saoirse"; } }] },
          { text: "[[sunny|The lifeguard]]?", steps: [{ run: (s) => { s.vars.ff_guess = "sunny"; } }] },
          { text: "Say nothing. Just float.", steps: [{ run: (s) => { s.vars.ff_guess = ""; } }] }
        ] },
        { when: (s) => !!s.vars.ff_guess && s.vars.ff_guess === s.vars.ff_voice, flag: "ff_swim_guess_right" },
        { when: (s) => !!s.vars.ff_guess && s.vars.ff_guess !== s.vars.ff_voice, text: "\"Wrong,\" says the voice, amused. \"But close enough to count.\"" }
      ], goto: "voices" },
      { text: "Stay dry by the fire.", steps: [], goto: "dry" }
    ] },
    // die eine stille Begegnung draußen
    { label: "voices" },
    { when: (s) => s.vars.ff_voice === "freya", jump: "v_freya" },
    { when: (s) => s.vars.ff_voice === "saoirse", jump: "v_saoirse" },
    { jump: "v_sunny" },
    { label: "v_freya" },
    { when: (s) => !!s.flags.ff_swim_guess_right, say: "freya", text: "\"You knew me in the dark.\" Something in her voice is pleased beyond what the moment needs. \"Most people only know me in a room.\"" },
    WH((s) => !!s.flags.ff_swim_guess_right, AFF("freya", 1, "Knew her voice in the dark")),
    { say: "freya", text: "\"In the cold I can hear myself think.\" Quietly, out there, no audience. \"That's why I come in. Then I go back to the fire, so I don't have to.\"" },
    LEARN("freya_like_3"),
    { choice: [
      { text: "\"What do you hear?\"", steps: [ME("\"What do you hear?\""), { say: "freya", text: "\"Snow.\" And she laughs, and ducks under, and comes up somewhere else entirely, and the conversation is over." }] },
      { text: "Say nothing. Float beside her a while.", steps: [{ text: "You float beside her for a while, saying nothing. Nobody watching. Green fire on the water between you." }, AFF("freya", 1, "Shared the quiet in the water")] }
    ] },
    { jump: "after" },
    { label: "v_saoirse" },
    { when: (s) => !!s.flags.ff_swim_guess_right, say: "saoirse", text: "\"There he is, knowing his people.\"" },
    WH((s) => !!s.flags.ff_swim_guess_right, AFF("saoirse", 1, "Knew her voice in the dark")),
    SAY("saoirse", "\"I learned to play on a lifeboat-station table. Spindrift Bay. Wild western coast, wet all year.\" On her back, to the stars. \"Every time the bell went, the game stopped mid-turn, and nobody ever touched the cards till they came back.\""),
    LEARN("saoirse_5"),
    SAY("saoirse", "\"Out here's the only place I ever tell anybody that. Don't know why.\""),
    { choice: [
      { text: "Lie back beside her and let the sea hold you up.", steps: [{ text: "You lie back. The sea holds you up. Above you there are more stars than dark." }, AFF("saoirse", 1, "Came out on the water with her"), LEARN("saoirse_like_1")] },
      { text: "\"Race you to the rocks.\"", steps: [ME("\"Race you to the rocks.\"")], goto: "reckless" }
    ] },
    { jump: "after" },
    { label: "v_sunny" },
    { when: (s) => !!s.flags.ff_swim_guess_right, say: "sunny", alias: "Girl with a towel", text: "\"Good ears.\" A grin you can hear." },
    WH((s) => !!s.flags.ff_swim_guess_right, AFF("sunny", 1, "Knew her voice in the dark")),
    SAY("sunny", "\"I count. At the pool, in the sea, in the bath. Out of habit.\" Up to her waist, both hands flat on the water where you can see them. \"Somebody has to know where everybody is.\""),
    LEARN("sunny_x_counts_heads", "sunny_x_never_looks_away"),
    { choice: [
      { text: "\"I'll stay inside your count.\"", steps: [ME("\"I'll stay inside your count.\""), SAY("sunny", "\"Best thing anybody's said to me all night.\" She means it."), AFF("sunny", 1, "Stayed where she could see him"), LEARN("sunny_like_1")] },
      { text: "Swim out past the rocks, toward the point.", steps: [], goto: "reckless" }
    ] },
    { jump: "after" },
    // leichtsinnig: hinaus zu den Felsen, im Dunkeln
    { label: "reckless" },
    { flag: "ff_reckless" },
    { text: "You strike out for the black line of the rocks at the point. Ten strokes, twenty. The cold gets serious, the green gets thin, and the noise of the cove falls away behind you." },
    { show: "sunny" },
    SAY("sunny", "\"OI.\" A voice like a whistle, from much closer than you expected; she is already halfway out after you. \"BACK. Inside the line. Now.\""),
    { text: "You come back. She doesn't say anything else until you're in your depth. Then she says, very quietly, which is worse:" },
    SAY("sunny", "\"Not in the dark. Not after drink. Not near me.\""),
    AFF("sunny", -2, "Swam out past the rocks in the dark"),
    LEARN("sunny_dislike_4"),
    WITNESS(["sunny", "saoirse", "hedda"], "rowan_x_ff_swam_out"),
    FEEL("hedda", "rowan", -1, "Swam out past the rocks after drinking"),
    { jump: "after" },
    // trocken am Feuer
    { label: "dry" },
    { text: "You stay by the fire with the people who stayed dry: the boy on the towel, Hedda with her notebook, Trixie with her jar at the water's edge." },
    { show: "hedda" },
    { say: "hedda", text: "\"Sixteen in. I'll count them out. Twice.\" She doesn't look up. \"Thank you for being one fewer.\"" },
    LEARN("hedda_x_counts_twice"),
    { show: "cas" },
    SAY("cas", "\"And from the dry seats, folks, a fine view of the whole cove lighting up like a switchboard. The box recommends it.\""),
    LEARN("cas_x_towel_commentary"),
    { label: "after" },
    { time: 15 },
    TO(1305),
    { text: "One by one they come out, steaming, laughing, wrapping themselves in jackets, and Hedda counts every one of them and then counts them again." },
    { time: 5 }
  ]
});

// ───────────────────────── Trinksprüche (22:00) ─────────────────────────
const TOAST = (n, intro, line) => [
  { text: intro },
  { say: "freya", text: line },
  { when: (s) => !s.flags.ff_water, choice: [
    { text: "Drink.", steps: [{ add: { ff_drinks: 1 } }, { text: "Licorice and fire." }] },
    { text: "Raise the cup and don't drink.", steps: [{ text: "You raise it with everybody, and tip it quietly into the sand behind the log. Nobody says anything. Hedda, across the fire, very slightly nods." }] },
    { text: "\"I'm done. Water.\"", steps: [ME("\"I'm done. Water.\""), { flag: "ff_water" }, { say: "freya", text: "\"Then water, and no shame in it!\" She toasts you with the bottle. \"To the man who knows his number!\"" }, AFF("freya", 1, "Said when he was done"), LEARN("freya_like_2")] }
  ] },
  { when: (s) => !!s.flags.ff_water, text: "You raise your water. Nobody asks twice." }
];
scene("ff_toasts", {
  background: "beach_cove",
  steps: [
    { flag: "ff_toast_done" },
    TO(1320),
    { show: "freya" },
    { text: "Ten o'clock. Freya climbs onto the biggest driftwood trunk, a bottle in one hand and a cup in the other, and the whole cove turns to her like flowers to the sun." },
    { text: "She is magnificent. There is no other word for it. She is funny and exact and very loud, and the fire is the center of the cove and she is the center of the fire." },
    LEARN("freya_1"),
    ...TOAST(1, "The first toast is modest.", "\"To the row! Eight bungalows, all of them leaking, and the best beds in the world!\""),
    ...TOAST(2, "The second is bigger.", "\"To the north! Where the sun goes away for months and we make our own!\" Half the cove shouts 'THE NORTH!' back without knowing why."),
    ...TOAST(3, "The third is enormous.", "\"To everyone whose name I have now definitely learned!\" She points round the fire with the bottle and gets four of them wrong, with total confidence, and is corrected by Cas each time."),
    LEARN("freya_habit"),
    { text: "Bottles go round faster than is wise. Somebody starts the song about the fisherman and the goat, and Freya takes it over, all nineteen verses." },
    { when: (s) => !s.flags.ff_lectured, choice: [
      { text: "Sing along.", steps: [{ text: "You don't know the words. Nobody knows the words except Freya. It doesn't matter at all." }, AFF("freya", 1, "Sang the goat song with her")] },
      { text: "\"Freya, don't you think you've had enough?\"", hint: "Lecture her", steps: [ME("\"Freya, don't you think you've had enough?\""), { scene: "ff_lecture" }] },
      { text: "Just listen.", steps: [{ text: "You just listen. The sparks go up, the song goes on, the sea keeps time." }] }
    ] },
    { time: 20 }, TO(1350),
    { show: "hedda" },
    { text: "At half past ten Hedda closes her notebook, stands up, and announces to the fire that she is going to bed, because the gulls do not care what day it is. Some people go home about now, in pairs." },
    { when: (s) => DR(s) >= 3, think: "The fire is very warm. The sand is moving slightly. That's probably the sand." },
    { time: 5 }
  ]
});

// ───────────────────────── Spät: der Rest der Nacht am Stück (22:50 bis gegen 01:30) ─────────────────────────
scene("ff_late", {
  background: "beach_cove",
  steps: [
    { flag: "ff_late_done" },
    TO(1370),
    { text: "The night thins out by itself. The fire is lower now, a red heart in a ring of black. Cas has packed up his towel and gone back to Rare Hall, still commentating, quieter, into the dark." },
    { when: (s) => SFS(s) >= 3, text: "Sammy went with him, holding Trixie's lantern, and looking, unmistakably, glad." },
    { text: "Those who are left have pulled closer to the fire: Freya, Trixie, Sunny, Saoirse with her flask, a few of the row asleep on jackets." },
    { choice: [
      { text: "Stay.", steps: [] },
      { text: "Head home now.", steps: [
        { flag: "ff_left_early" },
        { text: "You say good night round the fire. Freya blows you a kiss with the bottle. Sunny lifts a hand without taking her eyes off the water." },
        { text: "Back over the headland by the light of a lantern Trixie insists you take, and along the sand to the row." },
        { time: 20 },
        { goto: "commons_room", travel: 0 },
        { run: (s) => { s.flags.ff_sunny_walked = true; } },
        { scene: "sleep" },
        { end: true }
      ] }
    ] },
    // 23:30: Freya tanzt
    { time: 25 },
    { show: "freya" },
    { text: "Toward midnight Freya decides there must be dancing. There is no music, so Saoirse hums and Trixie claps, and Freya dances barefoot in the sand by the fire, braid flying, as though she has been waiting all evening to be allowed." },
    { choice: [
      { text: "Dance with her.", steps: [
        { text: "You get up. She grabs both your hands and spins you round the fire, badly and brilliantly, laughing so hard she has to stop twice." },
        { say: "freya", text: "\"You CAN'T dance!\" Delighted. \"Good! Neither can I! Again!\"" },
        AFF("freya", 1, "Danced with her by the fire"),
        LEARN("freya_like_8"),
        { flag: "ff_danced" }
      ] },
      { text: "Clap along with Trixie.", steps: [{ text: "You clap along. Trixie claps on every beat and on several that don't exist." }, AFF("trixie", 1, "Clapped along")] },
      { text: "Sit back and watch.", steps: [{ text: "You sit back and watch her dance. It is worth watching." }] }
    ] },
    // nach Mitternacht: Tag 13
    { time: 25 },
    { text: "Midnight goes past without anybody noticing it. The fire is embers. The sea is quiet, and every wave that comes in lights up a thin green line along the whole length of the beach." },
    { prompt: "Who do you sit with, while the fire burns down?", choice: [
      { text: "[[saoirse|The girl with the flask]], at the water's edge.", steps: [
        { show: "saoirse" },
        { text: "She hands you the flask without a word. It is tea, gone cold, very sweet. You sit and watch the green line come and go." },
        SAY("saoirse", "\"Early mornings and late fires.\" After a long time. \"Everything good happens at one or the other. Nothing good ever happened at noon.\""),
        LEARN("saoirse_like_8"),
        AFF("saoirse", 1, "Sat with her and didn't fill it")
      ] },
      { text: "Trixie, with her jar.", steps: [
        { show: "trixie" },
        { text: "Trixie has a moth in her jar, small and gray and very calm. She is telling it the plan for the night, which is mostly to let it go." },
        { say: "trixie", text: "\"There's only one moth in the whole game, did you know? One. A squire. All on his own.\" She lifts the lid. The moth stays on the rim, thinking about it. \"I'm going to give him a whole court. A queen and a lantern and everything.\"" },
        LEARN("trixie_11", "trixie_x_moth_court"),
        AFF("trixie", 1, "Listened all the way to the end")
      ] },
      { text: "[[sunny|The lifeguard]], who is still watching the water.", steps: [
        { show: "sunny" },
        SAY("sunny", "\"Everyone's out. Everyone's fine. I know.\" She still doesn't look away from the sea. \"I'll stop when the last one's home. That's just how I'm built.\""),
        LEARN("sunny_x_never_leaves_post"),
        AFF("sunny", 1, "Kept her company on watch")
      ] }
    ] },
    // gegen eins: Freya muss nach Hause
    { time: 25 },
    TO(60),
    { show: "freya" },
    { text: "About one o'clock the magnificence stops, quite suddenly, like a tap turned off. Freya sits down in the sand, very upright, with great care, and looks at the headland." },
    { say: "freya", text: "\"The headland,\" she announces, \"has become steeper. While I wasn't looking. I'd like that noted.\"" },
    LEARN("freya_3", "freya_x_steep_headland"),
    { show: "trixie" },
    { text: "Trixie tries to lift her by one arm and gets nowhere; Freya is a great deal of person. Sunny is on her feet, looking at you." },
    { when: (s) => DR(s) >= 3, jump: "drunk" },
    { prompt: "Somebody has to walk her home.", choice: [
      { text: "\"I'll take her.\"", steps: [{ scene: "ff_walk" }, { end: true }] },
      { text: "\"Sunny, can you? I'll carry the cups.\"", steps: [
        ME("\"Sunny, can you? I'll carry the cups.\""),
        SAY("sunny", "\"Course. No dramas.\" She gets Freya up in one practiced movement, an arm round her waist, the way you'd bring a swimmer out of the surf."),
        { text: (s) => "You and Trixie carry " + FF_CUPS(s) + " over the headland behind them. Freya sings the whole way. Sunny does not let go once." },
        AFF("sunny", 1, "Trusted her with it"),
        { flag: "ff_sunny_walked" },
        { time: 30 },
        { goto: "commons_room", travel: 0 },
        { scene: "sleep" },
        { end: true }
      ] }
    ] },
    { end: true },
    // zu viel getrunken: Sunny bringt beide heim
    { label: "drunk" },
    { text: "You get up to help, and the beach tilts, politely but firmly, to the left." },
    SAY("sunny", "\"Nope.\" She has Freya up with one arm round her waist before you have finished standing. \"You're both going home, and I'm walking you both. You first, then her.\""),
    { text: "It is a long way over the headland. Freya sings the song about the goat. You sing the parts you remember, which are mostly the goat. Sunny steers you both like a lifeguard bringing in two swimmers at once, and does not let go of either." },
    { text: "At bungalow 7 she sits you on the step, takes your cup off you, and puts a glass of water into your hand instead." },
    SAY("sunny", "\"Drink that. All of it. I'll take her the rest of the way.\""),
    AFF("sunny", 1, "Got walked home"),
    { flag: "ff_sunny_walked" },
    { run: (s) => { s.flags.ff_rowan_drunk = true; } },
    TELL("sunny", "rowan_x_ff_drunk"),
    { time: 30 },
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// ───────────────────────── Der Heimweg (Schlüsselszene) ─────────────────────────
scene("ff_walk", {
  background: "beach_cove",
  steps: [
    { flag: "ff_walked" },
    { show: "freya" },
    { text: "You get her up. She is taller than you remembered and leans on you entirely, an arm round your neck, the bottle still in her other hand until you take it off her, which she allows." },
    { bg: "headland" },
    { text: "Trixie lights you to the top of the headland with a lantern and then goes back for the cups. After that it is just the two of you, the rocks, and the stars." },
    { when: (s) => !!s.flags.bf_walked_freya, say: "freya", text: "\"Hedda says you're the one who didn't try anything after the bonfire.\" With great dignity, to the stars. \"I said I'd buy you a drink. I've bought you nineteen. Nineteen cups.\"" },
    // sie flirtet, ungeheuerlich, nach Stand
    WH(FF_F0, { say: "freya", text: "\"You have very good shoulders, Vance. I am telling you now, drunk, so that you can't trust it. Remind me to tell you sober.\"" }),
    WH(FF_FV, { say: "freya", text: "\"My porch boy. Carrying me home. You'll be insufferable about this.\" She tightens the arm round your neck. \"I'll allow it. You go red so well.\"" }),
    WH(FF_FK, { say: "freya", text: "\"You kissed me once on my step, you know. I remember. I'm VERY drunk and I remember.\" A loud whisper. \"It was a good one.\"" }),
    WH(FF_FS, { say: "freya", text: "\"You know the way.\" Into your ear, very pleased with herself. \"You know the way to my door very well. Don't you. Don't you, Vance.\"" }),
    WH(FF_FE, { say: "freya", text: "\"My friend.\" With great dignity. \"We're finished, you and I, and here you are, carrying me. That's what friends are. I've decided.\"" }),
    WH(AND(FF_FN, NOT(FF_FE)), { say: "freya", text: "\"My friend.\" With great dignity. \"My friend who says no. You're carrying me anyway. That's what friends are. I've decided.\"" }),
    LEARN("freya_x_flirts_for_fun"),
    { time: 15 },
    { goto: "commons_beach", travel: 0 },
    { text: "On the rocks she has to concentrate on her feet and stops talking. Over the sand she starts again: about the fire, the cups, the goat, the man who tried to sell her a hat in Port Mulligan." },
    { text: "And then, halfway along the dark row, she stops in the middle of a sentence and doesn't start the next one." },
    { text: "When she speaks again it isn't the party voice. It is low and slow and has nobody to perform for." },
    { say: "freya", text: "\"Don't let me sit down. If I sit down it gets quiet.\" A long breath. \"My father sits in a chair all winter. Four months. With a bottle and the radio off. Very quiet. Very nice man. Never says a word.\"" },
    { say: "freya", text: "\"I'm not going to sit in the chair, Vance.\" Almost conversational. \"That's why there's a party. Every Friday.\"" },
    LEARN("freya_fear"),
    NOTE("freya", "Walking home drunk from her First Friday: her father sits in a chair all winter with a bottle, very quiet. 'I'm not going to sit in the chair.'"),
    { choice: [
      { text: "\"You won't. Keep walking.\"", steps: [ME("\"You won't. Keep walking.\""), { say: "freya", text: "\"Keep walking.\" She does, with great determination. \"Good advice. You're full of good advice.\"" }] },
      { text: "Say nothing. Keep her walking.", steps: [{ text: "You don't say anything. You keep her walking, and she lets you." }] }
    ] },
    // an der Tür von Bungalow 2
    { time: 10 },
    { text: "Bungalow 2. The porch lamp is off; Hedda's doing. There is a row of empty bottles along the step like trophies, and Freya counts them out loud and gets a different number twice." },
    LEARN("freya_2"),
    { when: FF_FN, jump: "friend" },
    { when: FF_HOLD, jump: "hold" },
    { text: "She turns round on the top step, which puts her face level with yours, and takes hold of your tie, or your collar, or whatever is there." },
    { say: "freya", text: "\"Come in,\" she says, outrageously, beautifully, swaying. \"I'll be magnificent.\"" },
    { choice: [
      { text: "\"Not tonight. You've got a rule.\"", when: RULE, steps: [
        ME("\"Not tonight. You've got a rule.\""),
        { text: "She stares at you. Then she laughs, so hard she has to hold on to the door frame." },
        { say: "freya", text: "\"I HAVE got a rule. You remembered my rule.\" She pats your face, clumsily, with enormous affection. \"Sober me is going to be unbearable about this. Absolutely unbearable.\"" },
        AFF("freya", 3, "Kept her rule for her"),
        LEARN("freya_like_4"),
        TELL("freya", "rowan_x_ff_walked_freya", "rowan_x_kept_the_rule"),
        { flag: "ff_kept_rule" }
      ], goto: "inside" },
      { text: "\"Water first. Then bed. Yours, on your own.\"", steps: [
        ME("\"Water first. Then bed. Yours, on your own.\""),
        { say: "freya", text: "\"Spoilsport.\" With enormous affection. \"Water. Bed. Mine. On my own. Very well.\" A pause. \"You're the kind that walks you home and doesn't paw. I like that kind. I'll forget I said it.\"" },
        AFF("freya", 2, "Walked her home and didn't take advantage"),
        LEARN("freya_like_4"),
        TELL("freya", "rowan_x_ff_walked_freya")
      ], goto: "inside" },
      { text: "Let her pull you in by the tie.", steps: [{ scene: "ff_door_fail" }, { end: true }] }
    ] },
    // Route oder offene Kandidatin: kein Griff nach der Krawatte, keine Einladung (FF_HOLD)
    { label: "hold" },
    { text: "She turns round on the top step, which puts her face level with yours, and looks at you for a long, swaying moment. Her hands stay on the rail." },
    { say: "freya", text: (s) => "\"I'd ask you in.\" Solemn, swaying. \"I'm not going to. You've got " + FF_DATE(s) + ", and I've got manners. Drunk manners. They're the loudest kind.\"" },
    { choice: [
      { text: "\"Good manners. Water, then bed.\"", steps: [
        ME("\"Good manners. Water, then bed.\""),
        { say: "freya", text: "\"Water. Bed. Manners.\" Very solemnly. \"You're the kind that walks you home and doesn't paw. I like that kind. I'll forget I said it.\"" },
        AFF("freya", 2, "Walked her home"),
        LEARN("freya_like_4"),
        TELL("freya", "rowan_x_ff_walked_freya")
      ], goto: "inside" },
      { text: "Say nothing. Get the door for her.", steps: [
        { text: "You get the door. She goes through it with enormous dignity and only a little help." },
        AFF("freya", 1, "Walked her home"),
        LEARN("freya_like_4"),
        TELL("freya", "rowan_x_ff_walked_freya")
      ], goto: "inside" }
    ] },
    { label: "friend" },
    { text: "She turns round on the top step and looks at you, swaying gently, entirely friendly." },
    WH(FF_FE, { say: "freya", text: "\"You finished it sober. And to my face. I liked that.\" She pats your cheek. \"Most people just stop coming up the steps. Good night, friend. Thank you for the walk.\"" }),
    { when: NOT(FF_FE), say: "freya", text: "\"You said no sober, once. And meant it. I liked that.\" She pats your cheek. \"Good night, friend. Thank you for the walk.\"" },
    AFF("freya", 2, "Walked her home"),
    LEARN("freya_like_4"),
    TELL("freya", "rowan_x_ff_walked_freya"),
    { label: "inside" },
    { text: "Inside, in the dark, Hedda is asleep with a pillow over her head. There is already a glass of water on the crate by Freya's bunk, with a bee drawn on a note under it." },
    LEARN("trixie_x_water_for_freya"),
    { text: "You get her boots off. She lies down in her shirt and her red jacket, on top of the blanket, and is asleep before her head has finished landing. You fill a second glass at the pump and leave it on the top step, where she'll find it in the morning." },
    { flag: "ff_freya_home" },
    { choice: [
      { text: "Sit on the step a while, till she's breathing slow.", steps: [
        { text: "You sit on the top step in the dark, with the second glass beside you and the sea breathing under the stilts. Behind you she turns over once and says something in her own language, and then her breathing goes long and slow." },
        { think: "She said she can't stand a quiet room. It's not quiet if somebody's on the step." },
        LEARN("freya_9"),
        AFF("freya", 1, "Stayed on the step till she slept"),
        { flag: "ff_sat_step" },
        { time: 15 }
      ] },
      { text: "Go home.", steps: [] }
    ] },
    { text: (s) => "You walk back along the boardwalk to bungalow 7. Somewhere behind you Trixie is coming down the row with " + FF_CUPS(s) + ", humming." },
    { time: 15 },
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// Fehlschlag laut Plot-Datei: „Take advantage of her when she is blind drunk and Trixie and Hedda make sure the row knows.“
// Grundpfad (noch keine gemeinsame Nacht): ein peinlicher Fehltritt vor der ganzen Reihe, kein Tribunal. Hedda hält Freyas eigene Regel
// („never the first time when I am drunk“) für sie fest, Trixie ruft es laut genug, dass die Lampen angehen; Folgen: ff_door_fail,
// Zuneigung runter, die Reihe weiß es (TELL), am Morgen ist Freya kühl (ff_dawn „cold“), abends die kalte Veranda bis ff_mended.
// Hat Rowan schon mit Freya geschlafen (FF_FS, Label „lover“; Spielgestalter 9.12.2026: Freyas Szenen sind leichtfüßig und flirty,
// kein Konsensdrama): eine komische Szene ohne Strafen. Freya schläft mitten im Satz auf der Schwelle ein, Hedda erklärt den Abend
// nach Dienstplan für beendet, Rowan hilft mit den Stiefeln, verabschiedet sich mit einem Flirtsatz oder versucht, Hedda zu bezirzen
// (sie schreibt es auf: vier von zehn). Trixie kommt mit den Bechern dazu und sieht es. Flag ff_door_hedda, Variable ff_door_how
// ("boots" | "line" | "charm"; gelesen in den Folgezeilen in 93-talk-g1.js). Die Reihe erfährt nichts, keine kalte Veranda.
scene("ff_door_fail", {
  steps: [
    { text: "She pulls. You let her. The door bangs open against the wall —" },
    { show: "hedda" },
    { text: "— and Hedda is standing in the dark doorway in a nightshirt with a flashlight in her fist, wide awake, pointing it at your face." },
    { when: FF_FS, jump: "lover" },
    { say: "hedda", text: "\"No.\"" },
    { text: "Just that. She does not raise her voice. She takes Freya by the other arm, steers her past you to her bunk, and comes back to the door." },
    { say: "hedda", text: "\"She has ONE rule, and tonight she's in no state to keep it. So I'm keeping it for her.\" The flashlight doesn't move. \"That's what roommates are for.\"" },
    { show: "trixie" },
    { text: (s) => "Behind you on the boardwalk Trixie has stopped dead, with " + (s.flags.ff_cup ? "twenty cups in her arms." : "nineteen cups in her arms and the goat jar on top.") },
    { say: "trixie", text: "\"Rowan!\" Trixie has never said anything quietly in her life, and she does not start now. \"She's ever so drunk! She couldn't get up the HEADLAND!\"" },
    { text: "Down the row a porch lamp comes on. Then another. Somewhere in bungalow 4 a shutter opens, to hear better." },
    { say: "hedda", text: "\"Go home, Rowan. Drink a glass of water.\" Perfectly level. \"We'll discuss it at breakfast. Everybody will.\"" },
    { flag: "ff_door_fail" }, { flag: "ff_freya_home" },
    AFF("hedda", -3, "Let Freya pull him in when she was too drunk to keep her rule"),
    AFF("trixie", -2, "Went in with Freya when she couldn't get up the headland"),
    AFF("freya", -3, "Nearly broke her rule for her"),
    LEARN("freya_dislike_4"),
    WITNESS(["hedda", "trixie"], "rowan_x_ff_door"),
    TELL("freya", "rowan_x_ff_door"),
    // „make sure the row knows“: am nächsten Tag weiß es die Reihe
    TELL("nathan", "rowan_x_ff_door"), TELL("baylee", "rowan_x_ff_door"), TELL("inya", "rowan_x_ff_door"), TELL("livvie", "rowan_x_ff_door"),
    TELL("rana", "rowan_x_ff_door"), TELL("maisie", "rowan_x_ff_door"), TELL("fiona", "rowan_x_ff_door"), TELL("leona", "rowan_x_ff_door"),
    TELL("tomi", "rowan_x_ff_door"), TELL("ed", "rowan_x_ff_door"), TELL("viktor", "rowan_x_ff_door"), TELL("sammy", "rowan_x_ff_door"),
    TELL("tobias", "rowan_x_ff_door"), TELL("dmitri", "rowan_x_ff_door"), TELL("odalys", "rowan_x_ff_door"),
    FEEL("hedda", "rowan", -3, "Let Freya pull him in when she was too drunk to keep her rule"),
    FEEL("trixie", "rowan", -2, "Went in with Freya when she couldn't get up the headland"),
    { think: "By breakfast the whole row will know. By lunch Nathan will have drawn a diagram." },
    { time: 15 },
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" },
    { end: true },
    // schon gemeinsame Nächte: Hedda kennt ihn (sie hat ihn nach der ersten Nacht bei den Möwen mitgezählt, freya_night)
    { label: "lover" },
    { say: "hedda", text: "\"Oh. It's you.\" The flashlight stays exactly where it is. \"I've had you down with the gulls for a while now, so this isn't news. It's just late.\"" },
    { say: "freya", text: "\"Hedda.\" With tremendous dignity, from the doorway. \"Darling. Rowan and I are going to be extremely —\"" },
    { text: "And she falls asleep. Standing up, on the threshold, in the middle of the sentence, with her forehead against the door frame and your tie still in her fist." },
    { say: "hedda", text: "\"Right. That's the evening.\" She checks her watch by torchlight. \"After one o'clock this bunk is for sleeping in. It's on the rota by the kettle. Freya signed it. She signs everything.\"" },
    { flag: "ff_door_hedda" }, { flag: "ff_freya_home" },
    { choice: [
      { text: "\"Then let's get her boots off.\"", steps: [
        ME("\"Then let's get her boots off.\""),
        { set: { ff_door_how: "boots" } },
        { text: "Hedda considers this for one whole second. You can practically hear it being put to a vote. Then she turns the flashlight onto the bunk." },
        { text: "Between you, you steer Freya the last four steps without waking her. You take the boots. Hedda takes a bottle out of the jacket pocket. Freya informs you both, eyes shut, that you are her favorite staff." },
        { text: "There is already a glass of water on the crate, with a bee drawn on a note under it." },
        LEARN("trixie_x_water_for_freya"),
        { say: "hedda", text: "\"Boots: you. Water: Trixie. Torch: me.\" The volume goes right out of her voice. \"That's a good rota. I'm keeping it.\"" },
        AFF("hedda", 1, "Took the boots, as per the rota")
      ] },
      { text: "\"Good night, Freya. You were magnificent.\"", steps: [
        ME("\"Good night, Freya. You were magnificent.\""),
        { set: { ff_door_how: "line" } },
        { say: "freya", text: "\"I KNOW.\" To the door frame, and without waking up at all." },
        { say: "hedda", text: "\"I'll tell her you said that. Word for word.\" She takes Freya's other arm. \"I'm not paraphrasing 'magnificent'. I haven't got the training.\"" }
      ] },
      { text: "\"That flashlight really suits you, Hedda.\"", hint: "Charm", steps: [
        ME("\"That flashlight really suits you, Hedda.\""),
        { set: { ff_door_how: "charm" } },
        { text: "Hedda looks at you for a long moment over the flashlight. Then she takes a pencil from behind her ear and a notebook from the pocket of her nightshirt, and writes something down." },
        { say: "hedda", text: "\"Attempted charm. Six minutes past one. Doorway.\" She underlines it. \"Four out of ten. The flashlight was a good choice. The delivery was tired.\"" },
        { say: "hedda", text: "\"Now hold her up while I find her feet.\"" }
      ] }
    ] },
    { show: "trixie" },
    { text: (s) => "Up the boardwalk comes Trixie, " + (s.flags.ff_cup ? "twenty cups stacked in her arms, the top one blue and chipped." : "nineteen cups stacked in her arms and the goat jar on top.") + " At the bottom of the steps she stops and takes it all in: the flashlight, the nightshirt, you, and Freya, fast asleep." },
    { say: "trixie", text: "\"Ooh. Did she fall asleep in the middle of a sentence? She does that.\" Delighted, and whispering, for once. \"Which sentence was it?\"" },
    { say: "hedda", text: "\"A long one. Cups on the step, Trixie. Bed.\"" },
    WITNESS(["hedda", "trixie"], "rowan_x_ff_door_hedda"),
    TELL("freya", "rowan_x_ff_door_hedda"),   // Hedda liest ihr am Morgen das Protokoll vor; der Reihe erzählt es niemand
    { text: "You walk back along the boardwalk to bungalow 7. Behind you the flashlight clicks off, and Trixie's whisper starts telling Freya all about the cups." },
    { think: "Not the ending she had planned. Hedda's was better organized." },
    { time: 15 },
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// ───────────────────────── Der Morgen danach (Tag 13) ─────────────────────────
scene("ff_wake", {
  background: "commons_room",
  steps: [
    { flag: "ff_wake" },
    { when: (s) => !!s.flags.ff_door_fail, think: "Morning. Hedda's flashlight, Trixie's voice, and every porch lamp on the row." },
    { when: (s) => !s.flags.ff_door_fail, text: "Through the shutter, behind the row, somebody is swimming: long, slow strokes along the shore, a pale braid, in the gray light before the sun." },
    { when: (s) => !s.flags.ff_door_fail && !s.flags.ff_door_hedda, think: "Four hours ago she couldn't climb a headland. Of course she's in the sea." },
    { when: (s) => !!s.flags.ff_door_hedda, think: "She fell asleep on her own doorstep, mid-sentence. I'd like to know how it ended." }
  ]
});
scene("ff_dawn", {
  background: "commons_shore",   // Strand hinter der Reihe, Freya kommt aus dem Meer
  steps: [
    { flag: "ff_dawn_done" },
    { show: "freya" },
    { when: (s) => !!s.flags.ff_door_fail, jump: "cold" },
    { when: (s) => !!s.flags.ff_door_hedda, jump: "lover" },
    { text: "She walks out of the sea as you come down the steps, wrings out her braid, and wraps herself in a towel. Her eyes are perfectly clear. She looks like an ice sculpture at breakfast, which is what she looks like at every breakfast." },
    { say: "freya", text: "\"Vance.\" Level, sparing, faintly amused, entirely sober. \"Trixie says you walked me home. Hedda says nothing, which from Hedda is a medal.\"" },
    WH((s) => !!s.flags.ff_kept_rule, { say: "freya", text: "\"And Trixie says that at my door you said the word 'rule'.\" A long, level look. \"Thank you. I mean it. I'm saying it sober so you know it isn't the aquavit.\"" }),
    { label: "ask" },
    { text: "A pause. Then, quite lightly:" },
    { say: "freya", text: "\"What did I say?\"" },
    { choice: [
      { text: "Tell her. \"You talked about your father. The chair.\"", steps: [
        ME("\"You talked about your father. The chair. Four months, and the radio off.\""),
        { text: "For a long moment she says nothing at all. She looks at the sea. The towel is very still." },
        { say: "freya", text: "\"Four months of dark.\" Lightly, as if reading it off a weather report. \"Where I come from, you either sit in the chair or you make it summer. I drink to make it summer.\" She shrugs, the towel going up and down. \"That's all. It's not a diagnosis. Don't make it one.\"" },
        LEARN("freya_x_make_it_summer"),
        { choice: [
          { text: "Don't make it one. Just stay.", steps: [
            { text: "You don't say anything clever. You sit down on the step at the bottom of the row, and after a while she sits down beside you, in the towel, and you watch the sun come up over the cove together, not talking about last night at all." },
            { say: "freya", text: "\"Huh.\" After a long time, faintly surprised. \"You're still here.\"" },
            LEARN("freya_like_7", "freya_want"),
            AFF("freya", 2, "Told her the truth and stayed"),
            TELL("freya", "rowan_x_stayed_morning"),
            { flag: "ff_dawn_truth" }
          ] },
          { text: "\"You should cut down, Freya.\"", hint: "Lecture her", when: (s) => !s.flags.ff_lectured, steps: [ME("\"You should cut down, Freya.\""), { scene: "ff_lecture" }] }
        ] }
      ] },
      { text: "\"You sang. Mostly the goat.\"", steps: [
        ME("\"You sang. Mostly the goat.\""),
        { say: "freya", text: "\"Liar.\" Not unkind. She looks at you for a moment, knowing exactly what you've left out. \"Thank you. A very good kind of liar.\"" },
        { text: "She sits down on the bottom step, in the towel, and lets you sit beside her, and nobody says anything about last night at all." },
        LEARN("freya_like_6"),
        AFF("freya", 1, "Spared her, and didn't talk about last night"),
        { flag: "ff_dawn_spared" }
      ] },
      { text: "\"Freya, you can't keep drinking like that.\"", hint: "Lecture her", when: (s) => !s.flags.ff_lectured, steps: [ME("\"Freya, you can't keep drinking like that.\""), { scene: "ff_lecture" }] }
    ] },
    { time: 15 },
    { end: true },
    // nach ff_door_fail: kühl, weil ihre Regel beinahe gebrochen worden wäre (kein Tribunal); abends ff_porch_cold bis ff_mended
    { label: "cold" },
    { text: "She walks out of the sea as you come down the steps and wraps herself in a towel. Her eyes are perfectly clear, and they go straight through you." },
    WH(RULE, { say: "freya", text: "\"Hedda told me. Trixie told me louder.\" Level, sober, without any heat at all. \"You knew my rule, Vance. You asked me for it, sober. And then you very nearly broke it for me.\"" }),
    WH(NOT(RULE), { say: "freya", text: "\"Hedda told me. Trixie told me louder.\" Level, sober, without any heat at all. \"I have one rule, Vance. Never the first time when I am drunk, and never with anyone who is. Last night you very nearly broke it for me.\"" }),
    LEARN("freya_x_the_rule"),
    { say: "freya", text: "\"I have kept it since I was fifteen. I was rather proud of the streak.\" She tucks the towel in. \"Don't come up my path for a while.\"" },
    { text: "She walks past you up the beach, and does not look back." },
    { exit: "freya" },
    { time: 5 },
    { end: true },
    // nach ff_door_hedda (schon gemeinsame Nächte; sie ist mitten im Satz auf der Schwelle eingeschlafen): Freya neckt ihn, flirty und
    // amüsiert, mit einem Augenzwinkern zu ihrer Regel und Heddas neuer Regel am Wasserkessel; danach weiter mit „What did I say?“
    { label: "lover" },
    { text: "She walks out of the sea as you come down the steps, wrings out her braid, and wraps herself in a towel. Her eyes are perfectly clear, and very amused." },
    { say: "freya", text: "\"Rowan.\" Sober, and enjoying herself enormously. \"I hear I tried to carry you off and lost to a flashlight.\"" },
    { say: "freya", text: "\"Hedda read me the minutes over the kettle. I fell asleep in my own doorway in the middle of a sentence.\" A pause. \"'Rowan and I are going to be extremely —' Extremely WHAT? I've been guessing for six lengths.\"" },
    { choice: [
      { text: "\"Extremely quiet?\"", steps: [
        ME("\"Extremely quiet?\""),
        { say: "freya", text: "\"Never once in my life.\" The faintest gleam. \"Guess again some evening. I'll be sober for the whole sentence.\"" }
      ] },
      { text: "\"Extremely magnificent. You promised.\"", steps: [
        ME("\"Extremely magnificent. You promised.\""),
        { say: "freya", text: "\"Then I was right, and asleep.\" Very pleased. \"Those are my two best states.\"" }
      ] },
      { text: "Say nothing. Just grin.", steps: [
        { text: "You grin. She points a dripping finger at you." },
        { say: "freya", text: "\"That face. That is the face of a man who knows the end of the sentence and is keeping it.\"" }
      ] }
    ] },
    WH(RULE, { say: "freya", text: "\"And you know my rule.\" A long, level, delighted look. \"It is about first times. This was not one, so my rule kept quiet. Hedda's did not.\"" }),
    WH(NOT(RULE), { say: "freya", text: "\"I have one rule, you know. Never the first time when I am drunk, and never with anyone who is.\" A long, level, delighted look. \"This was not a first time. My rule kept quiet. Hedda's did not.\"" }),
    LEARN("freya_x_the_rule"),
    { say: "freya", text: "\"Hers is on the kettle: not after one o'clock, and not across her doorway. I signed it, apparently.\" She wrings out her braid. \"It is a fair rule. I sign all the fair ones.\"" },
    AFF("freya", 1, "Laughed with her about the flashlight"),
    { jump: "ask" }
  ]
});

// Folge in 41-freya-evenings.js: nach ff_door_fail spielt freya_evening zuerst diese Szene, bis ff_mended
scene("ff_porch_cold", {
  steps: [
    { run: (s) => { s.vars.ff_cold_day = s.day; } },   // freya_evening endet danach (heute kein gewöhnlicher Besuch mehr)
    { show: "freya" },
    { when: (s) => !!s.flags.ff_porch_apology, jump: "again" },
    { text: "Freya is on her porch with her book. She lowers it when she sees who is on the path, and doesn't pick it up again." },
    { say: "freya", text: "\"I said a while.\" Level, sober. \"Say what you came to say, then.\"" },
    { choice: [
      { text: "\"I'm sorry. No excuses. It was wrong.\"", steps: [
        ME("\"I'm sorry. No excuses. It was wrong.\""),
        { text: "She looks at you for a long moment, the way she looks at a board before the first card." },
        { say: "freya", text: "\"Good. That's the right shape for it.\" She nods once. \"Then we start again from the step. Not from the door.\" She moves her bottle a little, to make room on the step. The splinter end." },
        { flag: "ff_mended" },
        { run: (s) => { s.vars.freya_cap = 1; } },
        AFF("freya", 1, "Apologized properly")
      ] },
      { text: "\"I'd had a few too. It wasn't —\"", steps: [
        ME("\"I'd had a few too. It wasn't —\""),
        { say: "freya", text: "\"Then you broke it twice.\" She picks the book up again. \"Good night, Vance.\"" },
        { flag: "ff_porch_apology" }
      ] }
    ] },
    { time: 3 },
    { end: true },
    { label: "again" },
    { text: "Freya is on her porch with her book over her face. She doesn't move it." },
    { say: "freya", text: "\"Not tonight.\"" },
    { choice: [
      { text: "\"I'm sorry. No excuses this time.\"", steps: [
        ME("\"I'm sorry. No excuses this time.\""),
        { text: "The book comes down." },
        { say: "freya", text: "\"This time.\" She considers it. \"All right. From the step, then. Not from the door.\"" },
        { flag: "ff_mended" },
        { run: (s) => { s.vars.freya_cap = 1; } }
      ] },
      { text: "Leave her be.", steps: [] }
    ] },
    { time: 2 }
  ]
});

})(defineWorld, defineScene);</script>
