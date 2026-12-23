<script>/* 71-q-ed.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: ED — „The Last Red Cross“ (QUESTS.md › Ed; Rahmen 70-quests.js; Karte über der Koje und Ring an den Gull Stacks:
// 71-q-ed-map.js, STORY.dangermap). Auf Eds Gefahrenkarte (ed_2) stehen vier Kreuze ohne Haken: drei vom Hörensagen, nie gefunden,
// und eins an den Gull Stacks, das er nie anspricht: der Ort, an den sein Bruder Cody gegangen wäre. Rowan sucht mit ihm die drei
// (Hinweise bei Hob, Tomi und Silas holen, den Ort bei Ed ansagen, mit Seil und Erste-Hilfe-Set hinfahren, die versteckte
// Fundstelle finden) und geht dann mit ihm an die Kletterstelle. Bauweise wie 71-q-ashton.js / 71-q-dmitri.js: Szenen q_ed_…,
// Flags/Vars q_ed_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.dangermap / STORY.weather / STORY.talkHelp.
// KEIN Questlog, keine Toasts, kein Kalender (es gibt keine festen Termine): Ed erinnert im Gespräch („Where are we meeting?“).
//
// WANN (OPEN O-197): Tag 28–75, nicht an START_BLOCK. Erst in Akt 2: Die Akte verbietet in Akt 1 jedes Wort über Cody, Tod oder
//   Unglück, und die Quest erzählt genau das. Anlass: Ed hat den Knall in der Nacht verschlafen, als der Himmel aufleuchtete (ed_6),
//   und will nichts mehr verpassen. In Läufen mit Sunny als Wirt sperrt der Rahmen den Start (Ed ist ihr Opfer) bis memories_back_ed.
// ABLAUF
//   Start q_ed_start: Driftwood Cove (beach_cove), 14:00–17:30, Ed laut Tagesplan dort. Er hat die Karte von der Wand genommen und
//     zeigt die vier Kreuze; drei mit Hörensagen (Quelle nennt er), das vierte übergeht er. Regeln: seine eigene („never alone,
//     daylight“), dazu Rowans: ein richtiges Seil und ein Erste-Hilfe-Set, jedes Mal. Stufe 1.
//   Ausrüstung (OPEN O-198): „Climbing Rope“ bei Hob (Penhallow's Tackle & Hardware, 12 SC), „First-Aid Kit“ bei Dr. Aydın (Mulligan
//     Chemist, 8 SC); Gesprächsoption mit hint „Shop“ (kostet keine Zeit), nur während der Quest und nach town_shops_open.
//   Hinweise (je eine Gesprächsoption, einmal; Wissen): Hob → hob_x_margaret_bell (die Margaret auf dem Point, Glocke unter dem Heck),
//     Tomi → tomi_x_warm_rock (die zweite warme Stelle der Black Flow, unter dem Überhang), Silas → silas_x_cave_organ (hinten in der
//     Singing Cave, wo das Dach gespalten ist).
//   Ansagen q_ed_guess (Option „About the crosses with question marks…“): Kreuz wählen, Ort wählen. Falscher Ort: Ed war dort
//     („Been. Ticked.“). Richtiger Ort ohne Hinweis: Ed war auch dort, hat aber nichts gefunden („Somebody'd have to tell me where
//     to LOOK.“). Richtiger Ort mit Hinweis: Ausflug verabredet (Var q_ed_trip, q_ed_tday). Nie ein Scheitern, nur Gesprächszeit.
//   Ausflug: Ab dem Folgetag wartet Ed jeden Nachmittag 13:00–17:30 am Ort (STORY.stageAt), nicht an BLOCK-Tagen und nicht, wenn
//     es um eins regnet (dann den ganzen Nachmittag nicht; an den Stacks muss der ganze Nachmittag trocken und ohne Nebel sein).
//     Kommt Rowan dann an den Ort: einmal am Tag ein Gedanke (q_ed_rained_off). Rowan reist selbst (zu Fuß, mit Wilfs Karren). Klick auf Ed: q_ed_at_<k>; ohne
//     Seil oder Set schickt Ed ihn zurück („Your rule.“). Sonst sucht jeder eine Seite ab (q_ed_look = k): Die versteckte
//     Fundstelle erscheint (vage Beschriftung), Klick: q_ed_find_<k>, Haken auf der Karte (STORY.dangermap.tick). Nach dem dritten
//     Haken fragt Rowan nach dem vierten; Ed nennt Cody zum ersten Mal, nur „my brother“. Stufe 2, Ausflug „stacks“.
//   Die Kante q_ed_edge (Gull Stacks, Ring, OPEN O-199): Ed bindet das Seil am Ring an, zeigt Rowan das Sichern, setzt sich an die
//     Kante und bricht zusammen: Cody ging immer zuerst, nie verletzt, dann fiel auf einer County Fair ein Bulle auf ihn; seitdem
//     hält Ed nichts mehr für gefährlich. Jetzt will er nichts mehr tun, gar nichts. Rowan:
//       „Then beat me first.“ → normales Duell auf dem flachen Fels (OPEN O-200)
//         gewonnen: „Dare's a dare.“ Ed klettert, Rowan sichert; er ruft herauf, dass er Angst hat, und geht weiter. Unten der
//           Haken, oben die aufgeschürften Knöchel (das Set), dann schneidet er mit Codys Taschenmesser den alten Seilstummel vom
//           Ring (STORY.dangermap.cut) und gibt Rowan das Messer: „Dare ya.“ Gegenstand „Cody's Pocketknife“, QUEST.finish
//           (Skill „Dare Ya“).
//         verloren: Ed geht. Stufe 3. Am selben Tag (ab Ende der Szene) auf seiner Koje (Bühnenplatz) oder beim nächsten Treffen:
//           q_ed_rift, die unangenehme Szene, leise, ohne Großbuchstaben („You made Cody a card game.“). Danach sitzt Ed bis zur
//           Entschuldigung nachmittags und abends auf seinem Bett (q_ed_cold, Entschuldigung gleich möglich); daneben ab dem Folgetag die Option „I'm sorry
//           about the Gull Stacks.“ → q_ed_sorry; Ed: „Ask me again.“ → Stufe 2, Ausflug „stacks“, zweites Mal (q_ed_second).
//       „Okay. Let's go home.“ → Ed geht nach Hause, Stufe 4; ab dem Folgetag Option „The Gull Stacks.“ → zweites Mal.
//     Das zweite Mal an der Kante: kein Duell. Ed hat dieselbe Angst, entscheidet sich aber selbst; Rowan hält das Seil.
// SICHERHEIT: Rowan klettert nicht; Ed klettert nur gesichert, bei Tageslicht, trocken, ohne Nebel, mit Set. Der Erzähler belohnt
//   keinen Leichtsinn; Eds Mut ist hier, dass er Angst hat und es mit Seil trotzdem tut. Gezeiten gibt es im Spiel nicht.
// VERFALL (OPEN O-165, wie 71-q-ashton.js): 14 Tage ohne Fortschritt → still QUEST.fail, Flag q_ed_lapsed; danach einmal die Option
//   „Your map…“ („It's back on the wall.“). Geprüft beim Aufwachen (STORY.earlyWake, liefert nie eine Weckzeit).
// VISITOR: Ed ist nie Wirt, nur Opfer in Sunny-Läufen (dann startet die Quest erst nach memories_back_ed); Hob, Tomi, Silas und
//   Dr. Aydın sind weder Wirt noch Opfer. Keine Visitor-Fassung nötig; gefallene Figuren (<id>_hollowed) sperren ihre Option (UP).
//
// GELESEN: met_ed, met_hob, met_yusuf, met_silas, met_tomi, town_shops_open, <id>_hollowed, memories_back_<id>; Gegenstände
//   „Climbing Rope“, „First-Aid Kit“ (Geschenk-Sprites, sprites-gifts-3.js); STORY.dangermap.*; STORY.weather.wet/is.
// NEUE FLAGS: q_ed_second, q_ed_rift_done, q_ed_sorry, q_ed_cody_asked, q_ed_lapsed, q_ed_lapsed_told, q_ed_after_told,
//   q_ed_rope_hob, q_ed_kit_yusuf; Vars q_ed_rmin (Uhrzeit der Niederlage), q_ed_riftday, q_ed_cday/q_ed_cold_n/q_ed_cmore (stille Tage),
//   q_ed_wxday (Regen-Gedanke), q_ed_d0, q_ed_trip (bell|warm|organ|stacks), q_ed_tday, q_ed_look, q_ed_rday (Tag der
//   Niederlage), q_ed_lday (Tag „Let's go home“), q_ed_rock (won|lost|chose), q_ed_fday, q_ed_sig, q_ed_sigday, q_ed_lapsed (Stufe).
// NEUE FAKTEN: data/knowledge/k81-q-ed.json. NEUER GEGENSTAND: „Cody's Pocketknife“ (sprites-items.js, Pockets › Bag).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, DM = STORY.dangermap;
const ID = "ed";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const AT_LEAST = (h, m) => ({ run: (s) => { const t = h * 60 + (m || 0); if (s.minutes < t) s.minutes = t; }, _h: ["time_set"] });
const ED = (t, o) => SAY("ed", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const KN = (k) => (s) => KNOWS(s, k);
const HAS = (n) => (s) => !!((s.items || {})[n]);
const ROPE = "Climbing Rope", KIT = "First-Aid Kit", KNIFE = "Cody's Pocketknife";
const GEAR = (s) => HAS(ROPE)(s) && HAS(KIT)(s);
const WET = (s) => { try { return !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return false; } };
// Wetter zu einer Uhrzeit des heutigen Tages (STORY.weather.at; ohne Modul: trocken)
const WX = (s, m) => { try { return (STORY.weather && STORY.weather.at) ? STORY.weather.at(s.day, m) : null; } catch (e) { return null; } };
const WET_AT = (s, m) => { const w = WX(s, m); return w === "rain" || w === "storm"; };
const TICK = (k) => (DM && DM.tick) ? DM.tick(k) : { run: () => {} };       // Modul-Schritt (ohne Modul: nichts)
const TICKED = (k) => (s) => !!(DM && DM.ticked && DM.ticked(s, k));
const COUNT3 = (s) => ["bell", "warm", "organ"].filter(k => TICKED(k)(s)).length;

// ═══════════════ Tage ═══════════════
// Sperrtage (Lehren aus den ersten Quests): Ladder-Ruf, Cup, Sturm, die Nacht an der Tür und der Morgen danach, Zwischenprüfungen
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);
const START_OK = (s) => s.day >= 28 && s.day <= 75 && !BLOCK.has(s.day) && UP(ID)(s);
const TRIP = (s) => RUN(s) ? (V(s, "q_ed_trip") || null) : null;
const HOURS = (s) => s.minutes >= MIN(13) && s.minutes < MIN(17, 30);
// Ed entscheidet um eins, ob er losgeht (Gegenlesen 14.12.2026: vorher galt das Wetter der Minute, und Ed verschwand mitten am
// Nachmittag bei jedem Schauer): Regnet es um eins, bleibt er den ganzen Nachmittag weg; sonst wartet er bis halb sechs, auch wenn
// später ein Schauer kommt. An den Stacks (dort wird geklettert) muss der ganze Nachmittag trocken und ohne Nebel sein.
const DRY_DAY = (k) => (s) => { if (WET_AT(s, MIN(13))) return false; if (k !== "stacks") return true;
  for (let m = MIN(13); m < MIN(17, 30); m += 30) if (WET_AT(s, m) || WX(s, m) === "fog") return false; return true; };
const DUE = (k) => (s) => TRIP(s) === k && s.day > (V(s, "q_ed_tday") || 0) && HOURS(s) && !BLOCK.has(s.day) && UP(ID)(s);
// Erster Ausflugstag n Tage nach heute, aber nie an einem Sperrtag (QA 14.12.2026: am Tag 45/46 verabredet fiel er auf die
// Zwischenprüfungen, Tag 47, und Ed kam ohne ein Wort nicht); tday = Tag davor. Ed sagt es dazu (EXAMS).
const NEXT_OK = (d) => { while (BLOCK.has(d)) d++; return d; };
const TDAY = (n) => SET("q_ed_tday", (s) => NEXT_OK(s.day + n) - 1);
const EXAMS = (n) => SAY("ed", `"Not on exam day, though. Nobody climbs anything on exam day, not even me. The day after."`, { when: (s) => NEXT_OK(s.day + n) !== s.day + n });
// Ed wartet am Ort: ab dem Tag nach der Verabredung, nachmittags, wenn es um eins trocken war (Stacks: der ganze Nachmittag)
const WAITING = (k) => (s) => DUE(k)(s) && DRY_DAY(k)(s);
const SITE = {
  bell: { lid: "w_point_wreck", ed: ["point_road", 29, 21], find: ["point_road", 23, 18], label: "Under the stern", place: "the wreck on the Point" },
  warm: { lid: "w_flow_edge", ed: ["black_flow", 26, 24], find: ["black_flow", 55, 30], label: "Under the overhang", place: "the Black Flow" },
  organ: { lid: "sea_cave", ed: ["sea_cave", 26, 24], find: ["sea_cave__0", 12, 2], label: "The back of the cave", place: "the Singing Cave" },
  stacks: { lid: "w_stacks_view", ed: ["gull_stacks", 17, 22], place: "the Gull Stacks" }
};
const WHERE = { bell: "the wreck on the Point", warm: "the Black Flow, by the bench", organ: "the mouth of the Singing Cave", stacks: "the Gull Stacks, past the DANGER sign" };

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Last Red Cross",
  start: "q_ed_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 28) s.day = 30;
    while (!START_OK(s) && s.day < 75) s.day++;
    s.minutes = MIN(14, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_ed = true;
  }
});

// ═══════════════ Bausteine ═══════════════
const GEAR_LINE = [
  ED(`"And you haven't GOT a rope yet. Hob at the harbor sells real rope, by the yard, the kind that doesn't fray when you look at it."`, { when: NOT(HAS(ROPE)) }),
  ED(`"And the kit. The chemist on Main Street's got kits. The nurse has one too, but hers is screwed to the wall."`, { when: NOT(HAS(KIT)) })
];
// Ausflug verabreden
const PLAN = (k) => [SET("q_ed_trip", k), TDAY(1), SET("q_ed_look", null)];

// ═══════════════ Start (Driftwood Cove, nachmittags) ═══════════════
scene("q_ed_start", {
  background: "beach_cove",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_ed_d0", (s) => s.day),
    { show: "ed" },
    N("Ed is sitting on a bleached driftwood trunk at the top of the beach with a sheet of paper spread across his knees. There is curled tape at its corners. It is the big map from over his bunk, the one that's all crosses."),
    N("He has his back to the headland and everything on it you could fall off. He is looking at the map, the way other people look at a hand of cards."),
    ED(`"Rowan! C'mere. Sit. You have to see this, it's the most important piece of paper on the island."`),
    N("Red crosses on everything marked DANGER, and a tick beside nearly every one: the rope bridge, the lava tubes, the cliff path, a dozen places you've never been. Four crosses have no tick."),
    ED(`"I slept through the one night anything HAPPENED on this island." He says it fast, the way you'd rip off a bandage. "The whole sky. Everybody saw it. I was asleep with my boots on."`),
    ED(`"So I'm not sleeping through anything else. Four crosses. Then the map's DONE. Every red cross on Caldera Key with a tick next to it."`),
    N("Three of the four have a question mark and a few words in his capitals. He taps them one at a time."),
    ED(`"THE BELL UNDER THE SEA. Hob told me, the man with the glass eye. Then a kraken came into it and I lost the thread."`),
    ED(`"STILL WARM. That's Tomi. He bet me five coins I'd never find it. He won't say where. He says information is inventory."`),
    ED(`"THE ORGAN. Mr. Grieve. He pulled me off the cliff path by my belt and said, 'You want danger, go and hear the organ.' Then he wouldn't say another word. He's good at that."`),
    N("The fourth cross is on the west coast, at the Gull Stacks. It has no words at all, and the red has been gone over so many times that it has come through on the other side. His thumb passes over it and doesn't stop."),
    { choice: [
      OPT(`"What's the fourth one?"`, [
        ED(`"That one's last." Bright, quick. "Last one's last. That's how lists WORK, Rowan."`),
        N("He folds the corner of the map over it, and smooths it flat.") ]),
      OPT(`"Is that one the dangerous one?"`, [
        ED(`"They're ALL dangerous. That's why they're red." He folds the corner of the map over the Gull Stacks. "That one's last."`) ]),
      OPT(`Say nothing about it.`, [
        N("He sees you see it. For a second his face does nothing at all. Then he grins and points at the bell instead.") ])
    ] },
    ED(`"So. You in? It's a buddy job. My rule: the wild bits only in daylight, and never alone. I made it on the ferry and I've broken it hardly at ALL."`),
    { choice: [
      OPT(`"I'm in. My rule too: a proper rope and a first-aid kit. Every time."`, [
        ED(`"A PROPER rope." He says it like a prayer. "Rowan, I've got eleven feet of rope and a monkey's fist. I've been saving for forty yards since I got here. I'm about two Sundays off a yard."`),
        ED(`"Okay. Deal. Rope and the kit, every time. You sound like my mom." He grins. "She'd LIKE you."`),
        AFF(ID, 2, "Came in on the last crosses") ]),
      OPT(`"Only if we take a rope and a first-aid kit."`, [
        ED(`"Deal! Rope's the important bit. Down's the important bit. You can't go DOWN without rope."`),
        ED(`"I've got eleven feet and a monkey's fist. You need forty yards for anything good. I'm saving."`),
        AFF(ID, 1, "Came in on the last crosses") ])
    ] },
    ...GEAR_LINE,
    ED(`"Find out where one of them is, tell me, and I'll meet you there. Any of the three. I've asked everybody already, so ask BETTER."`),
    N("He rolls the map up very carefully, like something that might bruise."),
    ED(`"It's going back over my bunk tonight. Ticks go on at home. That's the rule. I just wanted to look at it in the daylight."`),
    LEARN("ed_2", "ed_x_q_four_crosses"),
    NOTE(ID, "Four crosses on his map have no tick. Three are hearsay (a bell under the sea from Hob, something still warm from Tomi, an organ from Mr. Grieve). The fourth, at the Gull Stacks, he won't talk about."),
    { time: 15 }
  ]
});

// ═══════════════ Ansagen: welcher Ort? (Gesprächsoption bei Ed) ═══════════════
const OPEN_ = (k) => (s) => !TICKED(k)(s);
const WRONG = (t, place) => OPT(place, [ED(t), { talk: true, time: 2 }], { goto: "out" });
const NOCLUE = (t) => [ED(t), { talk: true, time: 2 }];
scene("q_ed_guess", {
  steps: [
    ED(`"Which one? Pick a cross."`),
    { prompt: "Which cross?", choice: [
      OPT("The bell under the sea.", [], { when: OPEN_("bell"), goto: "bell" }),
      OPT("The thing that's still warm.", [], { when: OPEN_("warm"), goto: "warm" }),
      OPT("The organ.", [], { when: OPEN_("organ"), goto: "organ" }),
      OPT("Never mind.", [ED(`"Okay! Ask better, then come back."`)], { goto: "out" })
    ] },
    // ── Die Glocke: drei Wracks ──
    { label: "bell" },
    ED(`"The bell! Where?"`),
    { prompt: "Where is the bell?", choice: [
      WRONG(`"Been! Ribs sticking out of the stones like a dead steer. No bell. No wheelhouse, even. I sat in it for an hour in case."`, "The old trawler on the North Shore."),
      WRONG(`"Been! A lady in a hat shushed me the whole time. Birds. Lots of birds. No bell."`, "The wreck on the Spit."),
      WRONG(`"There's a bell on the church. It's not under anything. I asked."`, "Somewhere in the harbor."),
      OPT("The wreck on the Point, by the causeway.", [], { goto: "bell_point" }),
      OPT("Never mind.", [], { goto: "out" })
    ] },
    { label: "bell_point" },
    { when: KN("hob_x_margaret_bell"), jump: "bell_yes" },
    ...NOCLUE(`"Been there. Walked all round her twice. If there's a bell, I missed it, and I don't miss stuff. Somebody'd have to tell me where to LOOK."`),
    { jump: "out" },
    { label: "bell_yes" },
    ME(`"She's the Margaret. Her bell's still in her, under the stern, where the sea comes through. Hob says it rings when a big swell goes in."`),
    ED(`"UNDER the stern." He looks like he's been hit with something nice. "I looked at the TOP. I climbed all over the top."`),
    ...PLAN("bell"), { jump: "plan" },
    // ── Noch warm ──
    { label: "warm" },
    ED(`"Still warm! Go on."`),
    { prompt: "Where is it still warm?", choice: [
      WRONG(`"That's warm WATER, Rowan. Tomi said rock. He was very particular. He charged me for the word 'rock'."`, "The hot springs."),
      WRONG(`"Smelly water. Still water. I put my whole arm in. Not rock."`, "The sulfur pools."),
      WRONG(`"That's the SUN. I've waited for those rocks to cool so many afternoons I know them by name. Tomi says it's warm from UNDERNEATH."`, "The black rocks at Driftwood Cove."),
      OPT("The Black Flow.", [], { goto: "warm_flow" }),
      OPT("Never mind.", [], { goto: "out" })
    ] },
    { label: "warm_flow" },
    { when: KN("tomi_x_warm_rock"), jump: "warm_yes" },
    ...NOCLUE(`"The glowy crack with the DANGER sign? That's got a rope round it. Not even me. And Tomi says it's not that one anyway. Somebody'd have to tell me where to LOOK."`),
    { jump: "out" },
    { label: "warm_yes" },
    ME(`"Not the glowing crack. There's a second warm place on the far side of the flow, under the overhang. It doesn't glow. You find it with your hand."`),
    ED(`"With your HAND." He holds his up and looks at it like it's been keeping secrets. "Tomi KNEW. He's known the whole time. He's going to be so annoyed."`),
    ...PLAN("warm"), { jump: "plan" },
    // ── Die Orgel ──
    { label: "organ" },
    ED(`"The organ! Where?"`),
    { prompt: "Where is the organ?", choice: [
      WRONG(`"The pines up by the lodge? They SIGH, Rowan. Sighing's not an organ. I said organ."`, "The pines up by the Pine Lodge."),
      WRONG(`"It sings in the wind! It hums, more. I've been across it forty times. Not an organ. Not even a guitar."`, "The rope bridge."),
      WRONG(`"The wires moan. Moaning's not music. Ask Viktor, he moans."`, "The radio tower."),
      OPT("The Singing Cave.", [], { goto: "organ_cave" }),
      OPT("Never mind.", [], { goto: "out" })
    ] },
    { label: "organ_cave" },
    { when: KN("silas_x_cave_organ"), jump: "organ_yes" },
    ...NOCLUE(`"Been in it! It hums. Humming's not an organ. Unless there's a bit of it I didn't find. Somebody'd have to tell me where to LOOK."`),
    { jump: "out" },
    { label: "organ_yes" },
    ME(`"At the back, where the roof's split. Mr. Grieve says in a westerly the sea pushes the air up through the split, and it plays."`),
    ED(`"It PLAYS." Very quietly, for Ed. "Mr. Grieve told you that? He told me 'go and hear the organ' and walked off."`),
    ...PLAN("organ"), { jump: "plan" },
    // ── Verabredet ──
    { label: "plan" },
    // je Verabredung eine eigene Fassung (QA 14.12.2026: dreimal derselbe Satz); COUNT3 = Haken vor diesem Ausflug
    ED((s) => { const w = WHERE[TRIP(s)] || "the place";
      return [`"Tomorrow, then! Afternoon. From one o'clock I'll be at ${w}, and every afternoon after that till you come. Not if it's raining when I set off. That's your rule, I'm just keeping it for you."`,
        `"Tomorrow! Same as last time: ${w}, from one, every afternoon till you turn up. If it's raining at one, I stay home. Your rule. I'm getting GOOD at your rule."`,
        `"Last question mark, Rowan. Tomorrow afternoon, ${w}, from one o'clock, and every day after till you come. Rain at one means no. I know. I KNOW."`][Math.min(2, COUNT3(s))]; }),
    EXAMS(1),
    ...GEAR_LINE,
    AFF(ID, 1, "Worked out where a cross was"),
    { talk: true, time: 2 },
    { label: "out" }
  ]
});

// ═══════════════ Die drei Ausflüge (Klick auf Ed am Ort) ═══════════════
const NOGEAR = (k) => [
  ED(`"Rowan." He looks at your hands. "Where's the rope? Where's the kit?"`, { when: AND(NOT(HAS(ROPE)), NOT(HAS(KIT))) }),
  ED(`"Rowan." He looks at your hands, and then at the kit. "Where's the rope?"`, { when: AND(NOT(HAS(ROPE)), HAS(KIT)) }),
  ED(`"Rowan." He looks at the rope, and then at your other hand. "Where's the kit?"`, { when: AND(HAS(ROPE), NOT(HAS(KIT))) }),
  // QA 14.12.2026: vorher nur „tomorrow“, obwohl Ed bis halb sechs wartet und Rowan es heute noch holen kann
  ED(`"Your rule. I'm keeping it. Go get it, I'll be right here till half past five. And tomorrow, if you're slow."`, { when: AND(NOT(GEAR), (s) => s.minutes < MIN(16, 30)) }),
  ED(`"Your rule. I'm keeping it. Not enough afternoon left now, anyway. Tomorrow. Same rock."`, { when: AND(NOT(GEAR), (s) => s.minutes >= MIN(16, 30)) }),
  { when: NOT(GEAR), talk: true, time: 1 },
  { when: NOT(GEAR), end: true }
];
const LOOKING = (k) => (s) => V(s, "q_ed_look") === k;
scene("q_ed_at_bell", {
  background: "headland",
  steps: [
    { show: "ed" },
    ...NOGEAR("bell"),
    { when: LOOKING("bell"), jump: "again" },
    N("Ed is standing on a boulder beside the trawler, waving both arms over his head. The hull lies hard against the causeway to the light, gray as driftwood, her wheelhouse leaning like a hat pushed back."),
    ED(`"I brought a stick! For hitting the bell. I'm not going to hit it. I just felt better with a stick."`),
    ED(`"You take that side, I'll take this side. Under the stern, you said. Shout if you find it. Shout LOUD."`),
    SET("q_ed_look", "bell"), { time: 10 }, { end: true },
    { label: "again" },
    ED(`"Still looking! You take that side. Under the stern!"`),
    { talk: true, time: 1 }
  ]
});
scene("q_ed_at_warm", {
  background: "volcano_rim",
  steps: [
    { show: "ed" },
    ...NOGEAR("warm"),
    { when: LOOKING("warm"), jump: "again" },
    N("Ed is on the bench facing the flow, with an egg in each hand. He holds them up as you come, like a man with two trophies."),
    ED(`"Eggs! From Mama. I said it was for science. Tomi bet me I couldn't cook an egg on this island. Today I collect."`),
    N("The flow lies across the slope like something poured and forgotten, black and ropy and dead still. Behind the DANGER sign, the one glowing crack ticks quietly to itself inside its rope."),
    ED(`"Not that one. I know. I'm not even LOOKING at that one." He is looking at it. "The far side. Under the overhang. With our hands."`),
    SET("q_ed_look", "warm"), { time: 10 }, { end: true },
    { label: "again" },
    ED(`"Still looking! Under the overhang. Hands, not eyes!"`),
    { talk: true, time: 1 }
  ]
});
scene("q_ed_at_organ", {
  background: "sea_cave",
  steps: [
    { show: "ed" },
    ...NOGEAR("organ"),
    { when: LOOKING("organ"), jump: "again" },
    N("Ed is standing in the mouth of the Singing Cave with his hat pushed back, listening so hard his whole face is doing it. Inside, the light is green and moving, and the cave hums the way it always does."),
    ED(`"Humming. See? That's what it does. That's ALL it does."`),
    N("He licks a finger and holds it up. Then he looks at it, as if it might have news."),
    ED(`"Wind's off the sea. That's west, right? That's west. Go on, you go first, you know where the back is. I'll be right behind you. I won't touch anything. Much."`),
    SET("q_ed_look", "organ"), { time: 10 }, { end: true },
    { label: "again" },
    ED(`"Still waiting for it! The back of the cave. Where the roof's split."`),
    { talk: true, time: 1 }
  ]
});

// ── Die Fundstellen ──
const AFTER3 = [
  // der dritte Haken: Rowan fragt nach dem vierten Kreuz
  { when: (s) => COUNT3(s) < 3, jump: "home" },
  N("On the way back he walks with the map in his head, ticking things off on his fingers. Three fingers. Then he stops counting."),
  { choice: [
    OPT(`"That's three. There's a fourth."`, [], { goto: "fourth" }),
    OPT(`"The Gull Stacks."`, [], { goto: "fourth" })
  ] },
  { label: "fourth" },
  ED(`"Yeah." No capitals in it. "Yeah, I know."`),
  ED(`"There's a way down at the Gull Stacks. Past the sign, there's an old ring in the rock, and below it the cliff splits like a chimney, all the way down to the ledge where the gulls are. Forty feet, about."`),
  ED(`"Cody'd have gone down it. First day. He'd have been down it before I finished reading the sign. Laughing."`),
  { choice: [
    OPT(`"Who's Cody?"`, [ED(`"My brother." He says it like he's putting something down very carefully. "Older brother."`), N("That's all. He doesn't say anything else, and you don't ask."), { flag: "q_ed_cody_asked" }]),
    OPT(`Wait.`, [N("He doesn't say anything else for a while. You walk. Somewhere behind you a gull laughs at something."), ED(`"My brother," he says eventually. "Cody's my brother. Was. Older."`), { flag: "q_ed_cody_asked" }])
  ] },
  ED(`"Day after tomorrow. Afternoon. I'll be at the Stacks." He tries the grin and gets most of it. "Bring the rope. Bring the kit. Bring all of it."`),
  EXAMS(2),
  QUEST.stage(ID, 2), SET("q_ed_trip", "stacks"), TDAY(2), SET("q_ed_look", null),
  LEARN("ed_x_q_brother"),
  { time: 15 }, { end: true },
  { label: "home" },
  ED((s) => `"${["Three", "Two", "One"][COUNT3(s)] || "One"} to go." He means the question marks. He doesn't mean the fourth one, and you both know it.`),
  { time: 15 }
];
const FOUND = (k, line) => [TICK(k), SET("q_ed_trip", null), SET("q_ed_look", null), AFF(ID, 2, line)];
scene("q_ed_find_bell", {
  background: "headland",
  steps: [
    { show: "ed" },
    N("Under the stern the hull has sprung, and the sea comes in through the gap in long breaths, green and white. You crouch and look up into the dark of her."),
    N("There. On a bracket bolted to a rib, green as a bottle and crusted with shells: a ship's bell, as big as a bucket."),
    N("You shout. Ed comes round the stern so fast he goes in up to the knee."),
    ED(`"Oh. OH. Rowan."`),
    N("A bigger swell comes in. The sea fills the hull to your shins, lifts, and the bell swings on its bracket and speaks: one low, round note, under the water and over it at the same time."),
    ED(`"IT RANG." He grabs your arm. "Did you hear it? It RANG. Hob wasn't lying. Hob was only lying about the kraken."`),
    N("You wait for the next big swell, and the one after. It rings four times before the tide of his excitement goes down enough to walk home."),
    ...FOUND("bell", "Found the bell under the sea"),
    { time: 30 },
    ...AFTER3
  ]
});
scene("q_ed_find_warm", {
  background: "volcano_rim",
  steps: [
    { show: "ed" },
    N("Under the overhang on the far side of the flow the rock folds back into a low hollow. You put your hand flat on it to steady yourself, and take it away again."),
    N("It's warm. Not hot. Warm the way a horse's flank is warm, from somewhere a long way inside."),
    ED(`"Is that — let me — " He puts both hands on it. Then his cheek. "It's ALIVE. Rowan, the island's alive."`),
    N("He sets an egg very gently in the hollow. You both watch it for ten minutes. It does not cook. It gets, if anything, slightly warmer than an egg wants to be."),
    ED(`"Doesn't matter. Doesn't MATTER. Tomi said FIND it. He owes me five." He holds the warm egg against his chest like a chick. "I'm giving this one a name."`),
    ...FOUND("warm", "Found the rock that's still warm"),
    { time: 30 },
    ...AFTER3
  ]
});
scene("q_ed_find_organ", {
  background: "sea_cave",
  steps: [
    { show: "ed" },
    N("At the back of the cave the roof splits into a crack you can see sky through, very far up. The floor there is dry. You sit down under it, and Ed sits down next to you, and for once he doesn't say anything."),
    N("For a long time there is only the hum, and water moving, and Ed breathing through his nose so as not to be loud."),
    N("Then a big wave goes into the cave mouth, and the whole cave pushes its air up the split, and it plays."),
    N("Two notes. Low, then lower. Then a third one, almost too deep to hear, that you feel in the stone through the seat of your jeans."),
    N("Ed doesn't move. When it's gone he keeps sitting there with his mouth a little open."),
    ED(`"That's the best thing on this island," he says, very quietly. "That's the best thing I've ever heard."`),
    N("It plays twice more while you sit there. Neither of you suggests leaving until the patch of light from the split has crawled all the way across the floor."),
    ...FOUND("organ", "Heard the organ"),
    { time: 40 },
    ...AFTER3
  ]
});

// ═══════════════ Die Kante (Gull Stacks) ═══════════════
const DUEL_LINES = {
  greeting: "Okay. Okay! If I win, we go home and you never say Gull Stacks again. Deal?",
  victory: "I won. I won, so we're going. That's the deal.",
  defeat: "That's — okay. Okay. A dare's a dare.",
  heroKilled: "Fine! FINE. Monkeys get back up."
};
const ROCK = (s) => V(s, "q_ed_rock");
const CLIMB = [
  // Ed klettert, Rowan sichert
  N("He stands up. His legs don't look like his own. He checks the knot at his waist, then checks it again, then makes you check it."),
  ED(`"Round your back. Both hands. Don't let go. That's the whole job."`),
  N("He goes over the edge backwards, very slowly, the way you'd get into cold water. The rope runs through the ring and round your back and into your hands, and you feel all of him on the end of it."),
  N("A long time goes by in feet: five, ten. You can't see him. You can feel every move he makes."),
  ED(`"ROWAN." From below, and too high. "I'M SCARED."`),
  { choice: [
    OPT(`"I've got you."`, [N("A pause. Then the rope moves again, down.")]),
    OPT(`"Then come back up. That's allowed."`, [ED(`"NO. Keep holding. I'm SCARED and I'm doing it, that's the — that's the whole THING."`), N("The rope moves again, down.")]),
    OPT(`Hold the rope and say nothing.`, [N("You hold it. After a while it moves again, down.")])
  ] },
  N("Then it goes slack, all at once, and your heart goes with it, and then his voice comes up the chimney, high and cracked and laughing."),
  ED(`"I'M AT THE BOTTOM. I'm at the — there's EGGS, Rowan, I'm not touching them, I'm not TOUCHING them — "`),
  N("He climbs back up slower than he went down. At the top he hauls himself over the edge onto the flat rock and lies on his back with the rope still on him, breathing at the sky."),
  N("His knuckles are scraped raw on both hands. You open the kit."),
  ED(`"No lecture?" he asks, watching you do it.`),
  ME(`"No lecture."`),
  N("He laughs at the sky until it turns into something else, and then back into laughing."),
  N("When he can sit up he takes a pocketknife out of his jacket: an old bone-handled thing, worn smooth as a creek stone. He opens it and cuts the stub of gray rope off the iron ring, close and clean."),
  DM && DM.cut ? DM.cut() : { run: () => {} },
  ED(`"Nobody should find that and think it's an invitation."`),
  ED(`"This was Cody's." He closes the knife and looks at it. "He gave it to me when I was eight. He said, 'Dare ya to keep it sharp.' That's how he gave you anything. Dare ya."`),
  ED(`"I've carried it every day for five years like it was the thing keeping me safe. It wasn't. It's a knife." He holds it out. "Today it was a rope. And you."`),
  ED(`"Dare ya."`),
  N("You take it. It's warm from his pocket."),
  { item: KNIFE },
  N("He ticks the cross on the map that night. Tomi tells you the next day that he did it standing on his bunk, holding his breath, in pencil, and then sat down on the edge of the bunk and didn't say anything for a whole hour."),
  TICK("stacks"),
  AFF(ID, 5, "Held the rope at the Gull Chimney"),
  LEARN("ed_x_q_scared", "ed_x_q_knife"),
  NOTE(ID, "Climbed down the Gull Chimney on your rope, properly frightened for the first time in five years, and did it anyway. Gave you his brother Cody's pocketknife: 'Dare ya.'"),
  SET("q_ed_fday", (s) => s.day), SET("q_ed_trip", null),
  QUEST.finish(ID)
];
scene("q_ed_edge", {
  background: "cliff_path",
  steps: [
    { show: "ed" },
    ...NOGEAR("stacks"),
    { when: F("q_ed_second"), jump: "second" },
    N("Ed is waiting by the DANGER sign with his thumbs in his belt loops. He has the map in his back pocket. He has checked, he tells you, every cloud."),
    N("Past the sign the rock runs out at nothing. The iron ring sits in its lump of rock with its stub of old rope, and below it the cliff splits into the chimney, and down in the chimney the gulls are shouting."),
    N("He takes your rope and does everything right. A bowline round his waist and legs; a knot at the ring you've never seen, tied fast and tested twice; the rest round your back and into your hands."),
    ED(`"Round your back. Both hands. If I slip, you lean back and sit down. You don't pull. You just don't let go. That's the whole job."`),
    N("Then he sits down at the edge with his boots over the chimney. And stops."),
    { time: 15 },
    N("He doesn't move. A minute. Two. The wind comes up the chimney and lifts the brim of his hat, and he puts a hand on it and leaves the hand there."),
    ED(`"Cody went first at everything," he says. Not loud. "Broncs. The hayloft roof. The quarry pool at home, off the top ledge, when he was eleven. I watched him do everything first."`),
    ED(`"He never got hurt. Not once. Not ONCE, Rowan. Everybody said he was born lucky. I said it. I believed it."`),
    ED(`"Then a bull fell on him at the county fair. In front of everybody. He was nineteen. I was thirteen. I was holding his jacket."`),
    N("He's still looking down the chimney. You don't think he's seeing it."),
    ED(`"So I figured that was it. The worst thing. It already happened. Nothing else CAN happen, right? It's used up. So I don't get scared. Five years. Not once."`),
    ED(`"And now I'm sitting here and my legs won't — " His voice goes. It comes back thin. "I'm not doing it. I'm not doing any of it. Not this, not the bridge, not the tubes, not the crater. I'm done. I'm going home and I'm going to sit on my bed like a normal person for the rest of my life."`),
    LEARN("ed_x_q_cody", "ed_x_q_never_scared"),
    { think: "He isn't deciding anything. He's falling apart, and he wants to call it a decision." },
    { choice: [
      OPT(`"Then beat me first."`, [
        ED(`"...What?"`),
        ME(`"You want to quit everything? Fine. Beat me. Here, on the rock. You win, we go home, and I never say the Gull Stacks again."`),
        ED(`"That's a DARE." Something comes back into his face, just a little. "That's a dare, Rowan, you can't just — "`),
        ME(`"Deal or not?"`),
        N("He stares at you. Then he takes his deck out of his jacket, where it lives next to the knife.")
      ], { goto: "duel" }),
      OPT(`"Okay. Let's go home."`, [], { goto: "home" })
    ] },
    { label: "duel" },
    N("You deal on the flat of the rock by the sign, with the rope still running between you and the ring."),
    { duel: "q_ed_rock", opponent: ID, opponentName: "Ed Venture", lines: DUEL_LINES, mustWin: false },
    SET("q_ed_rock", (s) => ((s.duels || {}).q_ed_rock === "won" ? "won" : "lost")),
    { when: (s) => ROCK(s) !== "won", jump: "lost" },
    N("When it's over he looks at the board for a long time. Then he gathers up his Monkees very slowly, one at a time."),
    ED(`"...Okay. Okay." He breathes out. "A dare's a dare."`),
    ...CLIMB,
    { time: 45 }, { end: true },
    // verloren: Ed geht
    { label: "lost" },
    ED(`"I won."`),
    N("He says it without any pleasure at all. He gets up, unties the bowline with fingers that won't quite work, and coils your rope, perfectly, the way his dad taught him. He puts it into your hands."),
    ED(`"That's your rope back."`),
    N("Then he goes back along the cliff path, fast, almost running, and doesn't look round. The rope is still warm where it went round him."),
    QUEST.stage(ID, 3), SET("q_ed_rday", (s) => s.day), SET("q_ed_rmin", (s) => s.minutes), SET("q_ed_trip", null),
    AFF(ID, -3, "Dared me about Cody"),
    { exit: "ed" },
    { time: 20 }, { end: true },
    // nach Hause
    { label: "home" },
    ED(`"Yeah." He gets up off the edge as if it had been holding him. "Yeah. Okay. Thanks."`),
    N("He unties everything and coils your rope and hands it back. On the walk home he talks about Pickles the whole way, loud, the way he always is, and doesn't once look behind him."),
    QUEST.stage(ID, 4), SET("q_ed_lday", (s) => s.day), SET("q_ed_trip", null), SET("q_ed_rock", "chose"),
    { exit: "ed" },
    { time: 30 }, { end: true },
    // das zweite Mal: kein Duell, er entscheidet selbst
    { label: "second" },
    N("Ed is at the DANGER sign again. He hasn't brought his deck. He's checked every cloud again; he tells you which ones."),
    N("He ties everything the way he did before, right and fast, and sits down at the edge, and it happens again. You watch it come up through him, from his boots to his hat."),
    ED(`"Still scared," he says. "Same as last time. Exactly the same."`),
    { choice: [
      OPT(`"I'm not daring you. I'm holding the rope."`, [ED(`"I know." A long breath. "I know. That's why I'm going."`)]),
      OPT(`"We can go home again. I mean it."`, [ED(`"I know you do." He nods at the chimney. "That's why I'm going."`)]),
      OPT(`Take the rope round your back and wait.`, [N("He looks back at you with the rope round your back and both hands on it, and nods, once.")])
    ] },
    SET("q_ed_rock", "chose"),
    ...CLIMB,
    { time: 45 }
  ]
});

// ═══════════════ Nach der Niederlage: die unangenehme Szene ═══════════════
const BUNK = (s) => s.day === V(s, "q_ed_rday");
scene("q_ed_rift", {
  steps: [
    { show: "ed" },
    N("Ed is sitting on the edge of his bunk with his boots still on, exactly as he said he would. The map is back on the wall above him. He doesn't look up at it, or at you.", { when: BUNK }),
    N("He doesn't jump up. He doesn't say your name like it's the best news of the day. That's the first thing, and it's the worst.", { when: BUNK }),
    N("Ed sees you coming and doesn't wave. He doesn't shout your name across the whole place like it's the best news of the day. That's the first thing, and it's the worst.", { when: NOT(BUNK) }),
    ED(`"You don't get to do that."`),
    N("Quiet. Not a single capital letter anywhere in it."),
    ED(`"You made Cody a card game. You put him on a rock and dealt."`),
    { choice: [
      OPT(`"I was trying to help."`, [ED(`"I know. That's the bit that's hard."`)]),
      OPT(`"You'd have climbed if I'd won."`, [ED(`"Maybe." He looks at his hands. "But you didn't. And now it's a thing I won at cards. That's worse."`)]),
      OPT(`Say nothing.`, [N("You say nothing. It doesn't help, and it doesn't make it worse.")])
    ] },
    ED(`"Nobody dares me about Cody. Not my mom. Not my dad. Not Tomi, not Viktor, not anybody. That's the one line. I didn't even know it was there till you were standing on it."`),
    ED(`"I'd like it if you went now. Please."`),
    N("He says please. Ed has never once said please to you like that, like a door."),
    { flag: "q_ed_rift_done" }, SET("q_ed_riftday", (s) => s.day),
    LEARN("ed_x_q_line"),
    NOTE(ID, "When you dared him at the Gull Stacks and lost, he said you had made his brother a card game. Nobody dares him about Cody."),
    { exit: "ed" },
    { time: 10 }
  ]
});

// ═══════════════ Bis zur Entschuldigung: Ed sitzt auf seinem Bett (Bühnenplatz, nachmittags und abends) ═══════════════
// Gegenlesen 14.12.2026: Vorher sprach Ed am Tag nach der Grenze beim Ansprechen seine fröhliche Freetime-Zeile, und erst danach kam
// die Option „I'm sorry about the Gull Stacks.“. Jetzt tut er nach der Grenze nachmittags und abends (13:00–22:00), was er an der
// Kante gesagt hat: Er sitzt auf seinem Bett „like a normal person“ (Bungalow 5, Bühnenplatz unten). Ein Klick auf ihn spielt diese
// Szene statt seiner Freetime; am Tag der Koje-Szene schickt sie Rowan nur weg. Vormittags (Unterricht) bleibt die Gesprächsoption.
const RIFT_TODAY = (s) => V(s, "q_ed_riftday") === s.day;
const COLD = (n) => (s) => !RIFT_TODAY(s) && V(s, "q_ed_cmore") !== 1 && Math.min(4, V(s, "q_ed_cold_n") || 0) === n;
// ab dem vierten stillen Tag (Spiel-QA 14.12.2026: vorher wiederholte sich bis zum Verfall Tag für Tag die dritte Fassung)
const NUMW = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
scene("q_ed_cold", {
  steps: [
    { show: "ed" },
    { when: RIFT_TODAY, jump: "today" },
    // erster Klick des Tages zählt einen stillen Tag; weitere Klicks am selben Tag: kurze Zeile
    { run: (s) => { s.vars = s.vars || {}; const again = s.vars.q_ed_cday === s.day; s.vars.q_ed_cmore = again ? 1 : 0;
      if (!again) { s.vars.q_ed_cday = s.day; s.vars.q_ed_cold_n = (s.vars.q_ed_cold_n || 0) + 1; } }, _h: ["set", "q_ed_cday"] },
    N("Ed is sitting on the edge of his bunk with his hands between his knees. He sees you, and his hand comes up to wave, stops halfway, and goes to the brim of his hat instead.", { when: COLD(1) }),
    N("He doesn't shout your name. He waits, politely, to see what you'll do. You have never seen Ed wait for anything.", { when: COLD(1) }),
    N("Ed is on his bunk again, at an hour when he is never indoors, with his boots on the floor and the map on the wall behind him. It doesn't suit him, and from the way he keeps his eyes on his boots, he knows it doesn't.", { when: COLD(2) }),
    N("Ed looks up from his bunk and gives you a nod, a perfectly friendly nod, the kind you'd give somebody from another dorm. It's the worst thing he has ever done to you.", { when: COLD(3) }),
    N((s) => `Ed is on his bunk, where he has been every afternoon for ${NUMW[Math.min(15, s.day - (V(s, "q_ed_riftday") || s.day) + 1)] || "a lot of"} days now. The map is on the wall behind him. He looks up, and nods, and waits, the way he has learned to.`, { when: COLD(4) }),
    N("Ed is still sitting where he was. He looks up when you come back, and waits.", { when: (s) => V(s, "q_ed_cmore") === 1 }),
    { choice: [
      OPT(`"Ed. I'm sorry about the Gull Stacks."`, [{ scene: "q_ed_sorry" }]),
      OPT(`Leave him be for today.`, [N("You let him be. He lets you."), { talk: true, time: 1 }])
    ] },
    { end: true },
    { label: "today" },
    N("Ed is still on his bunk with his boots on. He doesn't look up. He asked you to go, and he meant it, so you go."),
    { talk: true, time: 1 }
  ]
});
// Regen um eins: Rowan kommt an den verabredeten Ort, Ed nicht (einmal am Tag ein Gedanke, damit niemand umsonst sucht)
scene("q_ed_rained_off", {
  steps: [
    SET("q_ed_wxday", (s) => s.day),
    { when: (s) => TRIP(s) !== "stacks", think: "No Ed. It was raining at one, and that was the deal. He'll be here the next afternoon it's dry." },
    { when: (s) => TRIP(s) === "stacks", think: "No Ed. There's rain about, and he won't go near wet rock. Neither should I. The next dry afternoon, then." }
  ]
});

// ═══════════════ Entschuldigung und das zweite Mal (Gesprächsoptionen) ═══════════════
scene("q_ed_sorry", {
  steps: [
    ED(`"Oh." He looks at you properly for the first time since the Gull Stacks. "Okay."`),
    { choice: [
      OPT(`"I shouldn't have made it a game. It wasn't mine to bet."`, [ED(`"No," he says. "It wasn't." And then, after a moment: "Thanks for saying it like that. Without a 'but'."`), AFF(ID, 2, "Apologized properly")]),
      OPT(`"I'm sorry. I was trying to help, but I did it wrong."`, [ED(`"Yeah." He nods slowly. "Yeah. You did. Both of those."`), AFF(ID, 1, "Apologized")])
    ] },
    N("He pushes his hat back with one finger, then pulls it down again, straight."),
    ED(`"I keep thinking about the ring. And the bottom. There's a ledge down there, I saw it. I want to be on it."`),
    ED(`"Ask me again. Not with cards. Just ask."`),
    { choice: [
      OPT(`"Come back to the Gull Stacks with me."`, [ED(`"Okay." Like a man stepping off something high. "Day after tomorrow. Afternoon. Same rope, same kit."`)]),
      OPT(`"Will you come back to the Stacks? With me holding the rope?"`, [ED(`"Yeah. Day after tomorrow. Afternoon." A ghost of the grin. "Bring the kit. I'm going to need the kit."`)])
    ] },
    EXAMS(2),
    { flag: "q_ed_sorry" }, { flag: "q_ed_second" },
    QUEST.stage(ID, 2), SET("q_ed_trip", "stacks"), TDAY(2),
    // auf der Koje (q_ed_cold; 13–22 Uhr sitzt er nur dort, own-Bühnenplatz): danach steht er auf und geht (QA 14.12.2026: vorher verschwand er wortlos vom Bett)
    N("He stands up, stamps into his boots, and goes out. The door bangs behind him, and somewhere down the row you hear him say hello to somebody, loudly.",
      { when: (s) => s.minutes >= MIN(13) && s.minutes < MIN(22) }),
    { when: (s) => s.minutes >= MIN(13) && s.minutes < MIN(22), exit: "ed" },
    { talk: true, time: 3 }
  ]
});
scene("q_ed_again", {
  steps: [
    ED(`"Still there." He doesn't pretend not to know which one. "It's still there. I looked at it all night. The cross, I mean. On the wall."`),
    ED(`"I want to go back. I don't want to want to. I do, though."`),
    { choice: [
      OPT(`"Then we'll go back. Rope, kit, me."`, [ED(`"Day after tomorrow. Afternoon." He nods hard, as if that settles something. "Don't let me be clever about it."`)]),
      OPT(`"Only if you want to. Not for the map."`, [ED(`"Not for the map." He thinks about it honestly, which takes a while. "For the ledge. And for me. Day after tomorrow."`), AFF(ID, 1, "Asked what I wanted")])
    ] },
    EXAMS(2),
    { flag: "q_ed_second" },
    QUEST.stage(ID, 2), SET("q_ed_trip", "stacks"), TDAY(2),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  // Start: Driftwood Cove, Ed laut Tagesplan dort
  { id: "ev_q_ed_start", scene: "q_ed_start", from: "14:00", to: "17:30",
    when: (s) => START_OK(s) && !WET(s) && s.location === "beach_cove" && PLACE(ID, s) === "beach_cove" && Q.ready(s, ID) },
  // nach der Niederlage, an einem späteren Tag: wo Rowan ihn trifft
  { id: "ev_q_ed_rift", scene: "q_ed_rift", from: "07:00", to: "23:00",
    when: (s) => AT_STAGE(3)(s) && NF("q_ed_rift_done")(s) && s.day > (V(s, "q_ed_rday") || 0) && !!s.location && PLACE(ID, s) === s.location },
  // verabredeter Ort, aber Ed kommt wegen Regen nicht
  { id: "ev_q_ed_rained_off", scene: "q_ed_rained_off", once: false, from: "13:00", to: "17:30",
    when: (s) => { const k = TRIP(s); return !!k && !!SITE[k] && DUE(k)(s) && !DRY_DAY(k)(s) && s.location === SITE[k].lid && V(s, "q_ed_wxday") !== s.day; } }
);

// ═══════════════ Bühnenplätze (06-talk.js / 99-talk-route.js, STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
const stage = (k, scn) => STORY.stageAt.push({ id: ID, lid: SITE[k].lid, spot: SITE[k].ed, tag: "q_ed_" + k, own: true, scene: scn,
  when: (s) => { try { return !!s && WAITING(k)(s); } catch (e) { return false; } } });
stage("bell", "q_ed_at_bell"); stage("warm", "q_ed_at_warm"); stage("organ", "q_ed_at_organ"); stage("stacks", "q_ed_edge");
// am Abend der Niederlage: auf seiner Koje, „like a normal person“ (EVE.C: Bett an Zelle 10/5 in Bungalow 5)
STORY.stageAt.push({ id: ID, lid: "commons_beach", spot: ["commons__4", 10, 5], tag: "q_ed_bunk", own: true, scene: "q_ed_rift",
  // ab dem Ende der Szene an der Kante (er geht „fast, almost running“; vorher stand er bis 16:00 an seinem Tagesplatz und sprach dort fröhlich)
  // an späteren Tagen bis zur Koje-Szene nachmittags und abends ebenfalls dort (sonst fängt ihn ev_q_ed_rift beim Wiedersehen ab)
  when: (s) => { try { if (!AT_STAGE(3)(s) || F("q_ed_rift_done")(s)) return false; const rd = V(s, "q_ed_rday") || 0;
    return s.day === rd ? s.minutes >= (V(s, "q_ed_rmin") || MIN(16)) && s.minutes < MIN(23) : s.day > rd && s.minutes >= MIN(13) && s.minutes < MIN(22); } catch (e) { return false; } } });
// nach der Koje-Szene, bis zur Entschuldigung: nachmittags und abends auf dem Bett, „like a normal person“ (q_ed_cold)
STORY.stageAt.push({ id: ID, lid: "commons_beach", spot: ["commons__4", 10, 5], tag: "q_ed_still", own: true, scene: "q_ed_cold",
  when: (s) => { try { return AT_STAGE(3)(s) && F("q_ed_rift_done")(s) && NF("q_ed_sorry")(s) && s.minutes >= MIN(13) && s.minutes < MIN(22); } catch (e) { return false; } } });

// ═══════════════ Versteckte Fundstellen (nur während der Suche) ═══════════════
if (typeof window !== "undefined") (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = (typeof S !== "undefined" && S) || null; if (!s || !RUN(s)) return [];
  const k = V(s, "q_ed_look"); if (!k || !SITE[k] || !SITE[k].find || TICKED(k)(s) || !WAITING(k)(s)) return [];
  const [map, tx, ty] = SITE[k].find;
  return [{ id: SITE[k].lid + ":q_ed_find_" + k, label: SITE[k].label, map, tx, ty, lid: SITE[k].lid, action: { id: "q_ed_find_" + k, scene: "q_ed_find_" + k } }];
});

// ═══════════════ Verfall (OPEN O-165) ═══════════════
// Kein fester Termin, aber die Quest sperrt alle anderen: 14 Tage ohne Fortschritt (Stufe, Haken, Ausflug, Hinweis, Suche,
// Entschuldigung) → still beendet (QUEST.fail, Flag q_ed_lapsed). Ed nimmt das Seil nicht übel; die Karte hängt wieder an der Wand.
const LAPSE_DAYS = 14;
const CLUES = (s) => ["hob_x_margaret_bell", "tomi_x_warm_rock", "silas_x_cave_organ"].filter(k => KNOWS(s, k)).length;
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, f = s.flags || {};
    const sig = [STG(s), DM ? DM.count(s) : 0, v.q_ed_trip || "-", v.q_ed_look || "-", CLUES(s), f.q_ed_rift_done ? 1 : 0, f.q_ed_sorry ? 1 : 0].join(":");
    if (v.q_ed_sig !== sig) { v.q_ed_sig = sig; v.q_ed_sigday = s.day; return null; }
    if (s.day - (v.q_ed_sigday || s.day) < LAPSE_DAYS) return null;
    v.q_ed_lapsed = STG(s); s.flags.q_ed_lapsed = true; v.q_ed_trip = null;
    QUEST.fail(ID).run(s);
  } catch (e) {}
  return null;
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const SHOPS_OPEN = F("town_shops_open");
const OPEN3 = (s) => ["bell", "warm", "organ"].some(k => !TICKED(k)(s));
const OPTS = {};
OPTS.ed = [
  { text: "\"About the crosses with question marks…\"", when: (s) => AT_STAGE(1)(s) && !TRIP(s) && OPEN3(s),
    steps: [ME("\"About the crosses with question marks…\""), { scene: "q_ed_guess" }] },
  { text: "\"Where are we meeting?\"", when: (s) => !!TRIP(s) && AT_STAGE(1, 2)(s),
    steps: [ME("\"Where are we meeting?\""),
      ED((s) => { const td = V(s, "q_ed_tday") || 0, k = TRIP(s), st = k === "stacks";
        const gap = td + 1 - s.day, from = gap === 1 ? "Starting tomorrow. " : gap === 2 ? "Starting the day after tomorrow. " : gap > 2 ? "Starting after exam day. " : "";
        const rule = st ? "Not if there's any rain about, and not in fog. I'm not stupid." : "Not if it's raining when I set off.";
        const today = s.day > td && s.minutes >= MIN(13) && !BLOCK.has(s.day) && !DRY_DAY(k)(s) ? (st ? " Not today, though. Not with rain about. Tomorrow, if it's dry." : " Not today, though. It was raining at one. Tomorrow!") : "";
        const w = WHERE[k] || "the place";
        return `"${w.charAt(0).toUpperCase() + w.slice(1)}! Any afternoon from one till half past five. ${from}${rule}${today}"`; }),
      ED(`"You still need the rope. Hob, at the harbor. Real rope."`, { when: NOT(HAS(ROPE)) }),
      ED(`"And the kit. The chemist's, on Main Street."`, { when: NOT(HAS(KIT)) }),
      { talk: true, time: 1 }] },
  { text: "\"I'm sorry about the Gull Stacks.\"", when: (s) => AT_STAGE(3)(s) && F("q_ed_rift_done")(s) && s.day > (V(s, "q_ed_rday") || 0),
    steps: [ME("\"I'm sorry about the Gull Stacks.\""), { scene: "q_ed_sorry" }] },
  { text: "\"The Gull Stacks.\"", when: (s) => AT_STAGE(4)(s) && s.day > (V(s, "q_ed_lday") || 0),
    steps: [ME("\"The Gull Stacks.\""), { scene: "q_ed_again" }] },
  { text: "\"Your map…\"", when: AND(F("q_ed_lapsed"), NF("q_ed_lapsed_told")),
    steps: [ME("\"Your map…\""),
      ED(`"It's back on the wall." Cheerful enough. "Some crosses stay crosses, I guess. Mom says that about the hole in the barn roof."`, { when: (s) => V(s, "q_ed_lapsed") !== 3 }),
      ED(`"It's back on the wall." He says it to the wall, more or less. "Some crosses stay crosses, I guess."`, { when: (s) => V(s, "q_ed_lapsed") === 3 }),
      N("He doesn't say which crosses. He doesn't have to."),
      { flag: "q_ed_lapsed_told" }, { talk: true, time: 1 }] },
  { text: "\"The map's finished.\"", when: (s) => Q.done(s, ID) && s.day > (V(s, "q_ed_fday") || 0) && NF("q_ed_after_told")(s),
    steps: [ME("\"The map's finished.\""),
      ED(`"Every cross!" Then, a little quieter: "I keep looking at the last tick. It's the smallest one. It's the one I'm proudest of."`),
      ED(`"I was scared, Rowan. Properly. Like normal people." He sounds amazed by it. "It was AWFUL. I'd do it again."`),
      { flag: "q_ed_after_told" }, { talk: true, time: 1 }] }
];
// Hinweise: Hob, Tomi, Silas (je einmal, solange das Kreuz offen ist)
const CLUE_OK = (k, fact, id) => (s) => AT_STAGE(1)(s) && !TICKED(k)(s) && !KNOWS(s, fact) && UP(id)(s);
OPTS.hob = [
  { text: "\"Ed Venture says you told him about a bell under the sea.\"", when: CLUE_OK("bell", "hob_x_margaret_bell", "hob"),
    steps: [ME("\"Ed Venture says you told him about a bell under the sea.\""),
      SAY("hob", `"The lad in the hat. Asks a question, and he's off before you've got to the good part."`),
      SAY("hob", `"I told him a kraken took her. That's the forty percent. Here's the sixty." He takes the cold pipe out of his mouth, which means it's true.`),
      SAY("hob", `"The Margaret. Trawler. A winter put her up on the Point, hard against the causeway to the light, and she's lain there since. Her bell's still in her. Under the stern, on a bracket, where the sea comes in through her planks."`),
      SAY("hob", `"Big swell goes through her, she rings. I've heard it from my boat. I'll not go closer. Tell the lad to look underneath. Nobody ever looks underneath."`),
      LEARN("hob_x_margaret_bell"),
      NOTE("hob", "The trawler Margaret lies on Mulligan Point against the causeway; her bell is still under the stern and rings when a big swell goes through."),
      { talk: true, time: 2 }] },
  // Seil (Laden)
  { text: "Ask about climbing rope.", hint: "Shop", when: (s) => RUN(s) && !HAS(ROPE)(s) && SHOPS_OPEN(s) && UP("hob")(s),
    steps: [ME("\"Do you sell climbing rope? A proper one.\""),
      SAY("hob", `"For the lad in the hat." Not a question. "He's tried a knot at every rope counter in this town since the ferry, mine twice a week. Saving, he says. Saving for forty yards."`),
      SAY("hob", `"Forty yards of eleven-millimeter, orange with a blue fleck so you can see it on rock. Twelve Smug Coins. That's the price for anybody who's holding the other end of it."`),
      { choice: [
        OPT("Buy the rope. (12 Smug Coins)", [{ coins: -12 }, { item: ROPE }, { flag: "q_ed_rope_hob" },
          SAY("hob", `"Keep it out of the sun and off the sharp edges. And you hold it. You don't tie it off and walk away. Rope's only as good as the one holding it."`)],
          { when: (s) => (s.coins || 0) >= 12 }),
        OPT("\"I'll come back for it.\"", [SAY("hob", `"It'll keep. Rope's patient. More than the lad."`)])
      ] }] }
];
OPTS.yusuf = [
  { text: "Ask for a first-aid kit.", hint: "Shop", when: (s) => RUN(s) && !HAS(KIT)(s) && SHOPS_OPEN(s) && UP("yusuf")(s),
    steps: [ME("\"Do you have a first-aid kit? A proper one.\""),
      SAY("yusuf", `"I have three kinds. Tell me precisely what you are going to do, and I will tell you which."`),
      { choice: [
        OPT("\"A friend is going to climb down a cliff on a rope. I'm holding it.\"", [
          SAY("yusuf", `"Then the red one. Two crepe bandages instead of one, gauze, tape, a foil blanket, something for the eyes." He sets it on the counter. "Eight Smug Coins. The most useful thing in it is that you will have thought about it before."`)]),
        OPT("\"Just in case.\"", [
          SAY("yusuf", `"'Just in case' is not a symptom." He sets the red one on the counter anyway. "Eight Smug Coins. Whatever the case is, it will be glad you came."`)])
      ] },
      { choice: [
        OPT("Buy the kit. (8 Smug Coins)", [{ coins: -8 }, { item: KIT }, { flag: "q_ed_kit_yusuf" },
          SAY("yusuf", `"Open it once tonight and look at everything in it, so that you are not reading labels when it matters."`)],
          { when: (s) => (s.coins || 0) >= 8 }),
        OPT("\"Not today.\"", [SAY("yusuf", `"It will still be here. That is the advantage of a pharmacy over a friend on a rope."`)])
      ] }] }
];
OPTS.tomi = [
  { text: "\"Ed says you've got a bet on with him. Something 'still warm'.\"", when: CLUE_OK("warm", "tomi_x_warm_rock", "tomi"),
    steps: [ME("\"Ed says you've got a bet on with him. Something 'still warm'.\""),
      SAY("tomi", `"Five coins, evens, open-ended. Best line in my book." He licks the pencil. "Information is inventory, Wildcard. But I'll tell you why I'll tell you."`),
      SAY("tomi", `"Because he's been at it since the first week and he keeps getting cooked on the wrong rocks. That's not a bet anymore. That's a man in a desert."`),
      SAY("tomi", `"Black Flow. Everybody finds the glowing crack behind the DANGER sign; you can't touch that, there's a rope round it. There are two. The other one's on the far side, under the overhang. Doesn't glow. You find it with your hand. Viktor showed me. Warm as a radiator."`),
      SAY("tomi", `"He'll never find it on his own, because he never looks UNDER anything. He looks UP." He closes the binder. "Put that in the wrong column and I'll deny it."`),
      LEARN("tomi_x_warm_rock"),
      { talk: true, time: 2 }] }
];
OPTS.silas = [
  { text: "\"Ed Venture says you once told him to 'go and hear the organ'.\"", when: CLUE_OK("organ", "silas_x_cave_organ", "silas"),
    steps: [ME("\"Ed Venture says you once told him to 'go and hear the organ'.\""),
      SAY("silas", `"Did I." It isn't a question. For a while that's all he says.`),
      SAY("silas", `"Back of the Singing Cave, where the roof's split. Westerly running, a big sea goes in at the mouth and pushes the air up the split, and it plays. Two notes. Three, on a good day."`),
      SAY("silas", `"I've heard it four times in forty years. You sit, and you wait, and you don't talk. That's the hard part, for him."`),
      SAY("silas", `"It's no place to climb. There's nothing to climb. That's why I told him."`),
      LEARN("silas_x_cave_organ"),
      { talk: true, time: 2 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);

// Stimmung beim gewöhnlichen Ansprechen (STORY.talkMood, 99-talk-route.js; QA 14.12.2026: vorher kam vor „I'm sorry …“ seine fröhliche
// Alltagszeile). Stufe 3 = nach dem Bruch bis zur Entschuldigung (13–22 Uhr sitzt er ohnehin auf der Koje, q_ed_cold), Stufe 4 = nach
// „Let's go home“ bis zum zweiten Versuch. Danach wieder die gewohnte Stufen-Szene.
scene("q_ed_mood", {
  steps: [
    { show: "ed" },
    { when: AT_STAGE(3), jump: "rift" },
    N("Ed has his deck out and isn't playing it. He looks up when you come over, and says hi at a normal volume. Two people at the next table look round to see what's wrong.", { when: (s) => s.day % 2 === 0 }),
    N("Ed is shuffling the same deck he shuffled yesterday, slowly, and he waves, a small wave, wrist only. \"Hey.\" Then, because it's him: \"I'm fine. Like, FINE fine.\" He doesn't sound it.", { when: (s) => s.day % 2 === 1 }),
    { time: 1, talk: true },
    { jump: "end" },
    { label: "rift" },
    N("Ed sees you before you're close and finds something very interesting about his boots. When you say his name he says, \"Hey,\" to the boots, and that's all.", { when: (s) => (V(s, "q_ed_cold_n") || 0) < 2 }),
    N("Ed gives you the nod again, the one for people from other dorms. Then he goes back to his cards, and you notice he isn't sorting them, he's just holding them.", { when: (s) => (V(s, "q_ed_cold_n") || 0) >= 2 }),
    { time: 1, talk: true },
    { label: "end" }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push({ id: ID, when: (s) => AT_STAGE(3, 4)(s) && UP(ID)(s), scene: "q_ed_mood" });
})(defineWorld, defineScene);
</script>
