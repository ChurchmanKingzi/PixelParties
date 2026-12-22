<script>/* 71-q-viktor.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: VIKTOR — „A Face from Life“ (QUESTS.md › Viktor; Rahmen 70-quests.js; die Zeichnung, das Blatt an der Kritikwand und
// die Studie: 71-q-viktor-likeness.js, STORY.likeness). Viktor kann kein Gesicht zeichnen: In Felix Okoros Studio (GD140) gibt er
// jedes Mal einen fertigen, metergenau vermessenen Hintergrund mit einem leeren Oval ab. Felix' letzte Frist: ein Gesicht nach dem
// Leben, bis Donnerstag vor den Prüfungen (Tag 95, 17 Uhr) an der Kritikwand. Rowan sitzt ihm Modell.
// Bauweise wie 71-q-ed.js: Szenen q_viktor_…, Flags/Vars q_viktor_…, nur die Schnittstellen STORY.quest / QUEST.* / STORY.likeness /
// STORY.weather / STORY.talkHelp. KEIN Questlog; Kalender nur für die Frist, den Fototermin und Felix' Blick auf das Bild.
//
// KENNTNISSTAND VATER (Spielgestalter 10.12.2026, streng): Keine Option und keine Zeile fragt nach dem Vater, dem Tagebuch, der Höhle
//   oder Umbra House. Einzige Ausnahme ist Viktors Satz in q_viktor_father (nur Trusted UND viktor_journal_seen), ohne Frage als Antwort.
//   Der Rückschritt heißt „fragen, was er auf der Insel sucht“.
//
// WANN (OPEN O-330): Tag 62–84, nicht 66, 74, 75, 79; 16:30–18:30, Rowan an einem Ort auf dem Campus (START_LOCS). Viktor sitzt dann
//   allein im Design Lab unter der einen Lampe (Szene mit Hintergrund design_lab, Rowan bleibt im Lab).
// ABLAUF
//   Start q_viktor_start: leeres Oval, Felix' Zettel an der Mappe (viktor_13), „Mm.“, dann „You'd have to sit still. And I'd have to
//     look at you.“ Viktor nennt die erste Sitzung; Rowan darf einen eigenen Ort vorschlagen (Fährsteg, Stufen von Bungalow 7, Duel
//     Terraces), der dann für alle Sitzungen gilt und Viktors Boden wird. Sonst werktags der Klippenpfad (15:00), am Wochenende der
//     Wasserfall (10:00; die Wildnis ist werktags zu).
//   Sitzungen q_viktor_sit: jeden zweiten Tag (nicht 66, 89–91, 93; zuletzt Tag 94), Viktor wartet am Ort 15:00–16:45 bzw. 10:00–11:45
//     (Bühnenplatz, Klick). Regen (Klippen, Fall, Steg; Sturm überall) streicht die Sitzung im Freien: Rowan schlägt das Design Lab vor
//     (dort meist der Durchbruch, +1) oder verschiebt auf morgen; mit Eds Plane (gewonnene Wette) findet sie einmal trotzdem statt.
//     Thema je Sitzung: Tante Dee, Waschsalon, erstes Deck (je einmal, +2), still sitzen (+1), einen Fall zu Ende gedacht zurückgeben
//     (einmal, +2), fragen, was er sucht (Sitzung endet früh, −1), drängen (−1). Grundwert +1. Stufen bei 4/8/12 Punkten (STORY.likeness).
//   Helfer (je ein Besuch, Gesprächsoption bei der Figur, kommt zur nächsten Sitzung): Eloise (+2, Farbe), Felix (+1, danach redet
//     Viktor beim Zeichnen, +1 je Sitzung), Leona (+2, Viktor lacht). Ed kommt von selbst (ab der zweiten Sitzung im Freien) und wettet:
//     Duell mit seinem Deck; gewinnt Ed, zeichnet Viktor ihn zuerst (die nächste Sitzung rückt einen Tag, Affe mit Hut), gewinnt Rowan,
//     trägt Ed Staffelei und Kocher und hält einmal bei Regen die Plane; ablehnen geht, dann passiert nichts.
//   Vatersatz (einmal, Trusted + viktor_journal_seen, ab Stufe 2, ohne Helfer): q_viktor_father.
//   Foto (Option „What if Greta Holm took a photograph of me?“): erst ab Tag 83 („wenn die Frist drückt“), Samstag 83 oder 90 um
//     16:30 vor dem Schaufenster von Holm Photographic (der Laden hat noch keinen Innenraum, O-339); danach keine Sitzungen mehr, Abgabe am Mittwoch darauf. Verpasst Rowan den Termin, geht es weiter.
//   Abgabe q_viktor_hand (Stufe 4 oder Foto): am nächsten möglichen Tag 16:00–17:30 im Design Lab mit Felix. A (nach dem Leben):
//     „First face you've drawn. It's still a survey. It's also him.“, Auszeichnung, Studie an Rowan, Viktor sieht ihn an. B (Foto):
//     „This is a photograph's face.“, knapp bestanden, Viktor gibt das Foto zurück: „Mm.“
//   C (nicht fertig): Tag 95 ab 17:00 auf dem Campus (q_viktor_oval): das leere Oval über Rowans Boden, sein zweites F (GD140 ist einer
//     der zwei Kurse aus viktor_5; Bibel: zwei F = Probezeit); ohne eine einzige Sitzung hängt sein altes Blatt (Klippenpfad) mit eigenen,
//     kürzeren Zeilen („The old sheet. The cliff path.“ … „Not your F.“ „My oval.“; O-340); ab Tag 99 die Anhörung
//     bei der Kanzlerin als Gesprächsoption („Mm.“ … „Probation.“ … „I'm still here.“; OPEN O-331).
// VERFALL/STILLE ENDEN (STORY.earlyWake): verpasste Sitzung → nächster möglicher Tag (in der nächsten Sitzung eine Zeile: „Thursday. I was
//   on the jetty.“ … „The ground held still. It always does.“, O-338); verpasste Abgabe → Viktor gibt allein ab (A/B,
//   Option „Did Felix see it?“); 14 Tage ohne Sitzung oder die Frist vorbei → C ohne Szene (Option „Your sheet…“).
// VISITOR: Viktor ist weder Wirt noch Opfer; gefallene Helfer (<id>_hollowed) fehlen (UP).
//
// GELESEN: met_felix, met_eloise, met_leona, met_ed, met_greta, viktor_journal_seen, viktor_case_ferry/strand/brackwater/ashbeck,
//   <id>_hollowed, Eds Quest-Stufe (Bruch: kein Auftritt); STORY.weather.at; STORY.likeness.*.
// NEUE FLAGS: q_viktor_note, q_viktor_t_dee/_laund/_deck, q_viktor_case, q_viktor_father, q_viktor_talks, q_viktor_h_eloise/_felix/_leona,
//   q_viktor_tarp, q_viktor_ed_carry, q_viktor_ed_hand (Eds Bild bei der Abgabe), q_viktor_lab1, q_viktor_alone, q_viktor_alone_told, q_viktor_c_quiet, q_viktor_lapsed,
//   q_viktor_c_told, q_viktor_hearing_told; Vars q_viktor_d0, q_viktor_own, q_viktor_next, q_viktor_where, q_viktor_sday, q_viktor_swhere,
//   q_viktor_n, q_viktor_miss, q_viktor_help, q_viktor_ed (won|lost|declined; aus Rowans Sicht), q_viktor_photo (agreed|taken|missed),
//   q_viktor_pday, q_viktor_hand, q_viktor_end (A|B|C), q_viktor_st0, q_viktor_mode (early|push), q_viktor_hnow (Helfer dieser Sitzung),
//   q_viktor_tday (Felix-Tag), q_viktor_edgap (Eds Tag ist verbraucht), q_viktor_mday/q_viktor_mwhere (zuletzt verpasste Sitzung),
//   q_viktor_miss_said (verpasste Sitzungen, die Viktor schon angesprochen hat; O-338).
// NEUE FAKTEN: data/knowledge/k91-q-viktor.json. NEUE GEGENSTÄNDE: „Viktor's Survey“, „Holm Portrait“ (sprites-items.js).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, LK = STORY.likeness;
const ID = "viktor";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const VK = (t, o) => SAY("viktor", t, o);
const RUN = (s) => Q.running(s, ID);
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const MET_ = (id) => F("met_" + id);
const MAPID = () => { try { return (typeof CMAP !== "undefined" && CMAP && CMAP.A) ? String(CMAP.A.id).split("__")[0] : null; } catch (e) { return null; } };
const WX = (s) => { try { return (STORY.weather && STORY.weather.at) ? STORY.weather.at(s.day, s.minutes) : null; } catch (e) { return null; } };
const STAGE = (s) => (LK ? LK.stage(s) : 1);
const GROUND = (s) => (LK ? LK.ground(s) : "") || V(s, "q_viktor_where") || "cliffs";

// ═══════════════ Tage ═══════════════
const DOWN = (d) => (d - 1) % 7;                          // 0 = Montag (Tag 1 ist ein Montag)
const WEEKEND = (d) => DOWN(d) >= 5;
const DAYN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DEADLINE = 95, LAST_SIT = 94;
// Sperrtage: 66 (Vorfall Akt 2/3), 74/75 (Wettbewerbsnacht und Abgabe im Lab), 79 (Maisies Geburtstag im Lab), 89–91 (Promotion
// Duels), 93 (Viktors Geburtstag, Windbreak Campsite)
const START_BLOCK = new Set([66, 74, 75, 79]);
const SIT_BLOCK = new Set([66, 89, 90, 91, 93]);
const LAB_BUSY = new Set([74, 75, 79, 82]);                // das Lab ist an diesen Nachmittagen voll (Wettbewerb, Geburtstag, Preise)
const HAND_BLOCK = new Set([89, 90, 91, 93]);
const PHOTO_DAYS = [83, 90];                              // Samstage vor der Frist, an denen das Foto noch rechtzeitig fertig wird
const START_OK = (s) => s.day >= 62 && s.day <= 84 && !START_BLOCK.has(s.day) && UP(ID)(s);
const START_LOCS = ["design_lab", "student_lounge", "theatre", "broadcast_studio", "greenhouse", "chuck_workshop", "quad", "library", "cafeteria", "clock_tower", "lecture_hall", "faculty_wing"];
const nextSit = (from) => { for (let d = from; d <= LAST_SIT; d++) if (!SIT_BLOCK.has(d)) return d; return null; };
const handDay = (from) => { for (let d = from; d <= DEADLINE; d++) if (!HAND_BLOCK.has(d)) return d; return DEADLINE; };
// Abgabe bei Felix um 16:00; am Tag 94 laufen bis 17:15 die Review Clinics, dann 17:30
const HAND_AT = (d) => d === 94 ? MIN(17, 30) : MIN(16);
const HAND_NOW = (s) => s.minutes >= HAND_AT(s.day) - 30 && s.minutes < HAND_AT(s.day) + 90;
const HAND_SAY = (d) => d === 94 ? "Five thirty" : "Four";
const WIN = (d) => WEEKEND(d) ? [MIN(10), MIN(11, 45)] : [MIN(15), MIN(16, 45)];
const PLACES = {
  cliffs: { lid: "cliff_path", spot: ["spectral", 24, 11], say: "The cliff path, below the tower.", at: "on the cliff path" },
  falls: { lid: "waterfall", spot: ["falls", 23, 22], say: "The falls.", at: "at the falls" },          // am Sandrand des Beckens
  dock: { lid: "ferry_dock", spot: ["gate", 36, 42], say: "The jetty.", at: "on the jetty" },           // halb den Steg hinunter
  porch: { lid: "commons_beach", spot: ["commons", 47, 25], say: "Your steps.", at: "on the steps of Bungalow 7" },
  terraces: { lid: "duel_terraces", spot: ["campus_west", 57, 46], say: "The Terraces.", at: "on the Terraces" },
  lab: { lid: "design_lab", spot: ["campus_east__0", 18, 8], say: "The Lab.", at: "in the Design Lab" }
};
// Abgabe an der Kritikwand (Pinbretter links oben im Lab, Viktors Blatt am mittleren): Felix und Viktor stehen davor
const WALL_SPOT = { viktor: ["campus_east__0", 5, 4], felix: ["campus_east__0", 3, 4] };
// Nur Wände halten Regen ab (Gegenlesen 15.12.2026: Viktor sitzt an den Stufen von Bungalow 7 und auf den Terrassen im Freien)
const SHELTER = { lab: 1 };
const OWN = (s) => V(s, "q_viktor_own") || null;
const placeFor = (s, d) => OWN(s) || (WEEKEND(d) ? "falls" : "cliffs");
const SCHED = (gap) => ({ run: (s) => { s.vars = s.vars || {}; const d = nextSit(s.day + gap); s.vars.q_viktor_next = d; s.vars.q_viktor_where = d ? placeFor(s, d) : null; }, _h: ["set", "q_viktor_next"] });
const WHENW = (s, d) => d === s.day ? "Today" : d === s.day + 1 ? "Tomorrow" : d === s.day + 2 ? "Day after tomorrow" : DAYN[DOWN(d)];
const WHENL = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : d === s.day + 2 ? "the day after tomorrow" : "on " + DAYN[DOWN(d)];
const NEXT_SAY = (s) => { const d = V(s, "q_viktor_next"), k = V(s, "q_viktor_where");
  if (!d) return "\"That was the last one before Thursday.\" A pause. \"There aren't any more days.\"";
  const t = WEEKEND(d) ? "Ten" : "Three", pl = PLACES[k].say;
  return "\"" + WHENW(s, d) + ". " + t + ". " + pl + "\""; };
const PHOTO = (s) => V(s, "q_viktor_photo");
const HAND = (s) => V(s, "q_viktor_hand") || 0;
const BUSY = (s) => !!HAND(s) || PHOTO(s) === "agreed" || PHOTO(s) === "taken";
const SAT_TODAY = (s) => V(s, "q_viktor_sday") === s.day;
const IN_WIN = (s) => { const [a, b] = WIN(s.day); return s.minutes >= a && s.minutes < b; };
const SIT_NOW = (k) => (s) => RUN(s) && !BUSY(s) && V(s, "q_viktor_next") === s.day && V(s, "q_viktor_where") === k && IN_WIN(s) && UP(ID)(s);
// nach der Sitzung bleibt er noch etwas am Ort (packt, zeichnet den Boden nach)
const STAYS = (k) => (s) => RUN(s) && SAT_TODAY(s) && V(s, "q_viktor_swhere") === k && s.minutes < WIN(s.day)[1] + 90 && UP(ID)(s);
const HERE = (s) => V(s, "q_viktor_swhere") || V(s, "q_viktor_where") || "cliffs";
const IN_LAB = (s) => HERE(s) === "lab";
const WET_WX = { rain: 1, snow: 1, storm: 1, hail: 1 };
const RAINY = (s) => { const w = WX(s), k = HERE(s); return !SHELTER[k] && !!WET_WX[w]; };
const PLAIN_RAIN = (s) => { const w = WX(s); return w === "rain" || w === "snow"; };   // Eds Plane hält Regen ab, kein Gewitter und keinen Hagel
const ED_WON = (s) => V(s, "q_viktor_ed") === "won";      // Rowan hat die Wette gewonnen
const ED_LOST = (s) => V(s, "q_viktor_ed") === "lost";
const TARP_OK = (s) => ED_WON(s) && NF("q_viktor_tarp")(s) && PLAIN_RAIN(s) && UP("ed")(s);
const TARP_NOW = (s) => V(s, "q_viktor_tarpday") === s.day;
// Eloise hat an Tag 84 Geburtstag (15:00, Theater) und an Tag 87 ihre Ausstellung (14:00–17:30): sie kommt zur Sitzung danach
const HELP_AWAY = { eloise: [84, 87] };
const HELP = (id) => (s) => V(s, "q_viktor_help") === id && UP(id)(s) && (HELP_AWAY[id] || []).indexOf(s.day) < 0;
const NO_HELP = (s) => !V(s, "q_viktor_help");
const ALONE = (s) => !V(s, "q_viktor_hnow");                // in dieser Sitzung kam kein Helfer
const ED_COLD = (s) => { try { return Q.running(s, "ed") && [3, 4].indexOf(Q.stage(s, "ed")) >= 0; } catch (e) { return false; } };
const ED_BET = (s) => !V(s, "q_viktor_ed") && (V(s, "q_viktor_n") || 0) >= 2 && !IN_LAB(s) && ALONE(s) && UP("ed")(s) && MET_("ed")(s) && !ED_COLD(s);
const ED_PIC = (s) => ED_LOST(s) && !(s.vars.likeness || {}).ed && UP("ed")(s);
const FATHER = (s) => NF("q_viktor_father")(s) && F("viktor_journal_seen")(s) && BONDV("viktor", 3)(s) && STAGE(s) >= 2 && ALONE(s) && (V(s, "q_viktor_n") || 0) >= 3
  && V(s, "q_viktor_edday") !== s.day && !TARP_NOW(s);
// nächste Sitzung: jeden zweiten Tag; hat Ed die Wette gewonnen, rückt die erste danach einen Tag (Viktor zeichnet zuerst ihn)
const NEXT_SIT = { run: (s) => { if (ED_LOST(s) && !V(s, "q_viktor_edgap")) { s.vars.q_viktor_edgap = 1; SCHED(3).run(s); } else SCHED(2).run(s); }, _h: ["set", "q_viktor_next"] };
const CASES = ["ferry", "strand", "brackwater", "ashbeck"];
const CASE_K = (s) => { if (F("q_viktor_case")(s)) return null; for (const k of CASES) if ((s.flags || {})["viktor_case_" + k]) return k; return null; };
const GNAME = (s) => (LK && LK.GROUNDS[GROUND(s)] || {}).name || "the cliff path";

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "A Face from Life",
  start: "q_viktor_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 62) s.day = 62;
    while (!START_OK(s) && s.day < 84) s.day++;
    s.minutes = MIN(17);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_viktor = true;
  }
});

// ═══════════════ Start: das leere Oval ═══════════════
const OWN_PICK = (k, line) => [SET("q_viktor_own", k), VK(line), AFF(ID, 2, "Brought him a ground of my own")];
scene("q_viktor_start", {
  background: "design_lab", endAt: "design_lab",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_viktor_d0", (s) => s.day),
    N("On your way across campus you notice one window of the Design Lab still lit, low down at the far end.", { when: (s) => s.location !== "design_lab" }),
    N("The Design Lab has nearly emptied for the evening, and it's dim, which it always is by this hour. The cutting mats are bare. Somebody's noodles have gone cold on a windowsill."),
    N("At the far end, over the last table, one lamp is on, like a ship's light on a dark quay."),
    { show: "viktor" },
    N("Viktor sits under it in front of a board with a single sheet pinned to it, the one that usually hangs on the critique wall. It's a card background, finished: the cliff path below the Spectral Tower, every ledge and nesting hole where it really is, the sea ruled flat behind."),
    N("In the middle, where a Hero's face would go, there's an oval in pencil. Nothing in it. He has a pencil in his hand. He isn't using it."),
    VK(`"Rowan."` + " He doesn't look round."),
    { choice: [
      OPT(`"That's the cliff path."`, [VK(`"Twenty-two meters of it. The goat track's half a meter wide at the narrow end. I paced it twice."`), VK(`A pause. "That part's easy."`)]),
      OPT(`"What goes in the oval?"`, [VK(`"A face."`), VK(`A pause. "Doesn't."`)]),
      OPT(`Pull up the next stool and wait.`, [N("You sit. The lamp hums. After a while he moves the board a few centimeters, so that you can see it properly."), AFF(ID, 1, "Sat and waited")])
    ] },
    N("There's a card-stock folder by his elbow with a note clipped to the front, in round, generous handwriting and orange pencil."),
    { choice: [
      OPT(`Read the note.`, []),
      OPT(`"What does the note say?"`, [VK(`"Read it. It isn't private."`), VK(`A pause. "It's worse than private. It's a deadline."`)])
    ] },
    N("V. — One face. FROM LIFE: not a photograph, not from memory. On the critique wall by five o'clock on the Thursday before finals. After that I grade whatever is pinned up. You can do this. — F."),
    { flag: "q_viktor_note" },
    VK(`"Felix runs the studio. GD140. Visual Language of a Card."`),
    VK(`A pause. "The one I go to."`),
    VK(`"Every Hero has a face. I hand in the ground and an oval. Three times now."`),
    LEARN("viktor_9", "viktor_13"),
    { choice: [
      OPT(`"What happens if the oval's still empty by finals?"`, [VK(`"An F. My second this term."`), VK(`A pause. "Two's probation. A name on a list in the Chancellor's office."`),
        { think: "He says it the way he'd say the tide's out." }, LEARN("viktor_5")]),
      OPT(`"Why can't you draw faces?"`, [VK(`"Faces move."` + " He looks at the window, where there's nothing to see but his own lamp."), VK(`"Ground holds still. That's the trick."`)])
    ] },
    VK(`"Mm."`),
    N("The lamp hums. Somewhere below, a door. He turns the pencil end over end, slowly, the way you'd count something."),
    // Bruch aus Akt 1 (59-arc1-door.js): einmal ausgesprochen, dann die Bitte
    { when: AND(F("viktor_cut_off"), F("umb_told_tavita")), ...VK(`"You told Tavita."` + " He says it the way he'd read a height off a map.") },
    { when: AND(F("viktor_cut_off"), F("umb_told_tavita")), ...VK(`A pause. "I haven't looked at you since."`) },
    { when: AND(F("viktor_cut_off"), NF("umb_told_tavita")), ...VK(`"I stopped taking you along." He frowns at the pencil. "This isn't that. There's no rope in it."`) },
    VK(`"You'd have to sit still."`),
    VK(`A pause. "And I'd have to look at you."`),
    { think: "That isn't an answer to anything I asked. Or it's the answer to the thing before." },
    { choice: [
      OPT(`"I can sit still."`, [AFF(ID, 1, "Said yes")]),
      OPT(`"I've been looked at before. Mostly across a table."`, [VK(`"Not like this."`)])
    ] },
    SCHED(1),
    VK((s) => NEXT_SAY(s).replace(/"$/, " I like the light there.\"")),
    { choice: [
      OPT(`"Could we do it somewhere else? Somewhere that's mine?"`, [
        VK(`"Where."`),
        { choice: [
          OPT(`"The ferry dock. Where I came in."`, OWN_PICK("dock", `"Jetty's on piles. Forty-one of them, I counted from the boat." A pause. "Good ground."`)),
          OPT(`"The steps of Bungalow 7."`, OWN_PICK("porch", `"Three steps and a rail. The second step's two centimeters lower than the others." A pause. "Good ground."`)),
          OPT(`"The Duel Terraces. That's where I play."`, OWN_PICK("terraces", `"Five terraces, sixty centimeters apart. Built by somebody who liked stairs." A pause. "Good ground."`))
        ] },
        SCHED(1),
        VK((s) => NEXT_SAY(s))
      ]),
      OPT(`"I'll be there."`, [])
    ] },
    VK(`"Don't tell Ed."`),
    N("He turns back to the oval. When you look back from the door, the lamp is still on and he's still looking at it, as if it were a place he hasn't got to yet."),
    NOTE("viktor", "Can't draw faces: hands in a finished background and an empty oval. Felix gave him a last deadline, the Thursday before finals. I'm sitting for him."),
    { time: 25 }
  ]
});
// Am Starttag bleibt er unter der Lampe
scene("q_viktor_idle", {
  steps: [
    { show: "viktor" },
    N("Viktor is still under the lamp, looking at the oval. He doesn't look round."),
    VK((s) => NEXT_SAY(s)),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Sitzungen ═══════════════
const INTRO = {
  cliffs: "Viktor has set up on the cliff path below the tower, on the one shelf of rock wide enough for a folding stool and an easel. He has put the stool with its back to the sea. For you.",
  falls: "Viktor is on the sand at the edge of the pool below the falls, easel planted, the spray drifting past him in slow sheets. He points you to a flat stone with the falls behind it.",
  dock: "Viktor is halfway down the jetty with his easel lashed to a pile, as if he expected the jetty to leave. He puts you on an upturned crate, with the planks and the sea behind you.",
  porch: "Viktor is sitting on the boardwalk below Bungalow 7 with his easel planted on the boards. He points with the pencil: the steps. You sit on the second one.",
  terraces: "Viktor has set up at the top of the steps on the Terraces, easel planted between two tables. He puts you on the step below, with the terraces falling away behind you."
};
const TALKS = (s) => F("q_viktor_talks")(s) && V(s, "q_viktor_tday") !== s.day && !V(s, "q_viktor_mode");
const TALKLINES = [
  `"There's a desert in the south where the ground moves about a meter a year. You survey it twice and both maps are right."`,
  `"The ice was white in nine ways. The crew had names for four."`,
  `"Coffee's better on a camp stove. It's the wind. Nobody believes me."`,
  `"I failed handwriting at school. Twice. Now I letter maps."`
];
// verpasste Sitzung, noch nicht angesprochen
const MISSED = (s) => (V(s, "q_viktor_miss") || 0) > (V(s, "q_viktor_miss_said") || 0) && !!V(s, "q_viktor_mday");
const MISS_AT = { cliffs: "on the cliff path", falls: "at the falls", dock: "on the jetty", porch: "on your steps", terraces: "on the Terraces" };
const CASE_OPT = (k, text, reply) => OPT(text, [].concat(reply, [{ flag: "q_viktor_case" }, LK.add(2), AFF(ID, 1, "Finished one of his cases")]), { when: (s) => CASE_K(s) === k });
scene("q_viktor_sit", {
  steps: [
    { show: "viktor" },
    { when: SAT_TODAY, jump: "again" },
    { run: (s) => { s.vars = s.vars || {}; s.vars.q_viktor_swhere = s.vars.q_viktor_where || "cliffs"; s.vars.q_viktor_mode = null; }, _h: ["set", "q_viktor_swhere"] },
    { when: RAINY, jump: "rain" },
    { label: "go" },
    SET("q_viktor_sday", (s) => s.day), SET("q_viktor_st0", (s) => STAGE(s)), { run: (s) => { const h = V(s, "q_viktor_help"); s.vars.q_viktor_hnow = h && HELP(h)(s) ? h : null; if (h && !UP(h)(s)) s.vars.q_viktor_help = null; }, _h: ["set", "q_viktor_hnow"] }, SET("q_viktor_n", (s) => (V(s, "q_viktor_n") || 0) + 1),
    { run: (s) => { if (!LK) return; LK.setGround(V(s, "q_viktor_where") || "cliffs").run(s); }, _h: ["likeness_ground"] },
    // Ort und Anfang
    N((s) => INTRO[HERE(s)] || INTRO.cliffs, { when: (s) => !IN_LAB(s) && V(s, "q_viktor_n") === 1 }),
    N((s) => "Viktor is " + PLACES[HERE(s)].at + " already, pencils laid out in order of hardness. He nods at your place. You take it.", { when: (s) => !IN_LAB(s) && V(s, "q_viktor_n") > 1 && !TARP_NOW(s) && V(s, "q_viktor_n") % 2 === 0 }),
    N((s) => "He's " + PLACES[HERE(s)].at + " before you, as always. The board, the stool, the folding easel; the same three things in the same three places.", { when: (s) => !IN_LAB(s) && V(s, "q_viktor_n") > 1 && !TARP_NOW(s) && V(s, "q_viktor_n") % 2 === 1 }),
    N("In the Lab, he pulls the board to the end of the last table and puts you on a stool against the wall. There's no window behind you. You watch him notice that.", { when: IN_LAB }),
    // OPEN O-338 (Spielgestalter 18.12.2026): nach einer verpassten Sitzung eine Zeile, ohne Vorwurf (q_viktor_mday/_mwhere setzt earlyWake)
    VK((s) => "\"" + (V(s, "q_viktor_mday") === s.day - 1 ? "Yesterday" : DAYN[DOWN(V(s, "q_viktor_mday"))]) + ". I was " + (MISS_AT[V(s, "q_viktor_mwhere")] || "there") + ".\" A pause. \"The ground held still. It always does.\"", { when: MISSED }),
    SET("q_viktor_miss_said", (s) => V(s, "q_viktor_miss") || 0),
    N("The note from Felix is still clipped to his folder. The orange pencil has smudged a little at THURSDAY.", { when: AND(IN_LAB, F("q_viktor_note")) }),
    // Eds Wettschuld: er trägt
    { when: (s) => ED_WON(s) && !IN_LAB(s) && !TARP_NOW(s) && NF("q_viktor_ed_carry")(s) && UP("ed")(s), jump: "carry" },
    N("The stove is already lit when you arrive. Ed waves from somewhere higher than he should be, and stays there.", { when: (s) => ED_WON(s) && !IN_LAB(s) && !TARP_NOW(s) && F("q_viktor_ed_carry")(s) && (V(s, "q_viktor_n") || 0) % 2 === 0 && UP("ed")(s) }),
    { jump: "helpers" },
    { label: "carry" },
    { show: "ed" },
    N("Ed has carried the easel and the stove and, for reasons of his own, a second stool nobody asked for. He sets it all down very carefully, as instructed, and goes off to climb something until he's needed."),
    { exit: "ed" },
    { flag: "q_viktor_ed_carry" },
    { label: "helpers" },
    // Eds Bild (er hat die Wette gewonnen)
    { when: ED_PIC, scene: "q_viktor_monkey" },
    // Helfer
    { when: HELP("eloise"), scene: "q_viktor_eloise" },
    { when: HELP("felix"), scene: "q_viktor_felix" },
    { when: HELP("leona"), scene: "q_viktor_leona" },
    { when: ED_BET, scene: "q_viktor_ed" },
    { when: FATHER, scene: "q_viktor_father" },
    // Thema
    N("He sharpens the pencil with a knife, the shavings going into his palm and from there into his pocket. Then he looks up, which is the signal."),
    { prompt: "What do you talk about?", choice: [
      OPT(`Tell him about Aunt Dee.`, [
        ME(`"My aunt Dee raised me. She laughs like a car that won't start, and then it starts. Bad knees the whole time I've known her, and she still carried the laundry baskets upstairs, because I was nine and she said I'd drop them."`),
        N("He looks at you while you talk. Not at the horizon. At you."),
        VK(`"Stairs or ladder."`), ME(`"Stairs. Fourteen of them."`),
        VK(`"Fourteen."` + " He writes it in the margin, as if it were a height."),
        TELL("viktor", "rowan_1", "rowan_x_aunt_dee"), { flag: "q_viktor_t_dee" }, LK.add(2)
      ], { when: NF("q_viktor_t_dee") }),
      OPT(`Tell him about the laundromat.`, [
        ME(`"When I'm out, she leaves the light on in the laundromat. Always. You can see it from the end of the street, the only lit window, with the dryers going round behind it."`),
        VK(`"A fixed light."` + " A pause. " + `"You take a bearing on it."`),
        N("He draws the line of your jaw while he says it, and doesn't seem to notice that he has."),
        TELL("viktor", "rowan_x_laundromat_light"), { flag: "q_viktor_t_laund" }, LK.add(2)
      ], { when: NF("q_viktor_t_laund") }),
      OPT(`Tell him about your first deck.`, [
        ME(`"My first deck lived on a phone with a crack across the screen. I built it between folding shifts, one card a break. I've never held most of it."`),
        VK(`"Your hands."` + " A pause. " + `"They fold something when you talk about it."`),
        N("You look down. They are. He draws them, quickly, in the corner of the sheet, and then goes back to your face as if the hands had told him where to look."),
        TELL("viktor", "rowan_2"), { flag: "q_viktor_t_deck" }, LK.add(2)
      ], { when: NF("q_viktor_t_deck") }),
      OPT(`Sit still and let him look.`, [
        N("You don't say anything. He doesn't either. The pencil goes, stops, goes. Every time you think he's looking past you, he isn't.", { when: NOT(IN_LAB) }),
        N("There's no horizon in here, so he has to look at you, and after a while he stops pretending he'd rather not.", { when: IN_LAB }),
        LK.add(1)
      ]),
      CASE_OPT("ferry", `"I worked out the Saltwren girl."`, [
        ME(`"Forty people remembered the yellow coat, and nobody remembered her face. So the coat was the point. She wanted to be remembered as a coat. She left it on a bench and walked down the gangway as a face nobody had looked at."`),
        N("The pencil stops."), VK(`"Nobody looked for a girl without a coat."` + " He looks at you for a long moment, as if checking a measurement."), VK(`"That's where it ends."`)]),
      CASE_OPT("strand", `"I worked out Pennick Strand."`, [
        ME(`"One line of prints out to the rock, none back, not his size. Because they weren't his. The other man walked out in his own boots and walked back in his own prints. Backwards. One line, used twice."`),
        N("The pencil stops."), VK(`"Twice."` + " He looks at you for a long moment, as if checking a measurement."), VK(`"That's where it ends."`)]),
      CASE_OPT("brackwater", `"I worked out Brackwater Sound."`, [
        ME(`"The rock was under water from one. So the sixth swimmer wasn't on it at one. Somebody rowed him out after the tide dropped and put him there for dusk. Whoever found him knew the tide better than the five who swam back."`),
        N("The pencil stops."), VK(`"Nobody asked who rowed."` + " He looks at you for a long moment, as if checking a measurement."), VK(`"That's where it ends."`)]),
      CASE_OPT("ashbeck", `"I worked out the Ashbeck footbridge."`, [
        ME(`"Four walkers, five sets of boots. One of the four carried a second pair across and walked the far bank twice. Somebody wanted there to have been a fifth."`),
        N("The pencil stops."), VK(`"A fifth who never was."` + " He looks at you for a long moment, as if checking a measurement."), VK(`"That's where it ends."`)]),
      OPT(`"What are you actually looking for out here? Everyone can see you're looking for something."`, [
        N("The pencil stops."),
        VK(`"Bearings."`, { when: NOT(IN_LAB) }), N("He looks at the horizon, hard, as if it might have moved while he wasn't watching.", { when: NOT(IN_LAB) }),
        VK(`"Light."`, { when: IN_LAB }), N("He looks at the window across the room, hard, as if there were something out there besides the dark.", { when: IN_LAB }),
        VK(`"It's going. The light."`), N("It isn't. He's already putting the pencils away, hardest first."),
        LK.add(-1), AFF(ID, -1, "Asked what he's looking for"), SET("q_viktor_mode", "early")
      ]),
      OPT(`"Can't you just draw what's in front of you?"`, [
        VK(`"That's what I do."`),
        N("He turns the pencil and draws the ground behind your shoulder, every crack and seam of it, and not one more line of you."),
        LK.add(-1), AFF(ID, -1, "Pushed him"), SET("q_viktor_mode", "push")
      ])
    ] },
    { when: (s) => V(s, "q_viktor_mode") === "early", jump: "early" },
    // Felix' Satz umgedreht: er redet beim Zeichnen
    { when: TALKS, think: "He talks while he draws, now. Not much. One thing a sitting, like a coin he's decided to spend." },
    VK((s) => TALKLINES[(V(s, "q_viktor_n") || 0) % TALKLINES.length], { when: TALKS }),
    { when: TALKS, run: (s) => LK.add(1).run(s), _h: ["likeness_add", 1] },
    // Grundwert, im Lab der Durchbruch
    { when: (s) => !V(s, "q_viktor_mode"), run: (s) => LK.add(1).run(s), _h: ["likeness_add", 1] },
    N("No horizon in here. Every time his eyes go looking for one, they come back to you. Around the second hour something gives; you see it in his shoulders before you see it on the paper.", { when: AND(IN_LAB, NF("q_viktor_lab1"), (s) => !V(s, "q_viktor_mode")) }),
    // Durchbruch nur ohne push/early: sonst stünde er neben "You are where you were."
    { when: IN_LAB, run: (s) => { if (!V(s, "q_viktor_mode")) { LK.add(1).run(s); s.flags.q_viktor_lab1 = true; } }, _h: ["likeness_add", 1] },
    { time: 90 },
    N("When the light changes, he turns the board round so you can see."),
    { fx: async (C, S) => LK.open(S, { grow: true }) }, LK.seen(),
    // Stufe erreicht
    { when: (s) => V(s, "q_viktor_st0") < 2 && STAGE(s) >= 2, jump: "s2" },
    { when: (s) => V(s, "q_viktor_st0") < 3 && STAGE(s) >= 3, jump: "s3" },
    { when: (s) => V(s, "q_viktor_st0") < 4 && STAGE(s) === 4, jump: "s4" },
    N("A little more of you than last time. Not much. Enough that you can tell where he was looking.", { when: (s) => !V(s, "q_viktor_mode") && V(s, "q_viktor_n") > 1 }),
    N("Not much of you yet. A few light lines where a face will go. Enough that you can tell where he was looking.", { when: (s) => !V(s, "q_viktor_mode") && V(s, "q_viktor_n") === 1 }),
    N("The ground behind you is beautiful. You are where you were.", { when: (s) => V(s, "q_viktor_mode") === "push" }),
    { jump: "next" },
    { label: "s2" },
    N("It's you, but not the way a mirror has you: rings closing in on the tip of your nose, the hollows of your eyes drawn as two small valleys, your brow a ridge with the ground falling away below it. A survey of a face."),
    VK(`"Contours."`), VK(`A pause. "It's the only way in I could find."`),
    LEARN("viktor_x_q_contours"),
    { when: (s) => STAGE(s) >= 3, jump: "s3" },
    { jump: "next" },
    { label: "s3" },
    N("Over the rings, now, there are features. Eyes in the valleys. A mouth where the ground flattens. Your hair, outlined like the edge of a wood on a map."),
    VK(`"Eyes."`), VK(`A pause. "I've never got as far as eyes."`),
    { when: (s) => STAGE(s) >= 4, jump: "s4" },
    { jump: "next" },
    { label: "s4" },
    N((s) => "He stops, and looks at the paper, and then at you, and doesn't go back to the paper. It's you, as a Hero: your face, your hair the way you're wearing it this week, and behind you, measured to the meter, " + GNAME(s) + "."),
    VK(`"Done."`),
    // Ed hat heute die Wette gewonnen: morgen zeichnet Viktor zuerst ihn, Felix sieht Rowans Blatt erst danach (Eds Bild dann bei der Abgabe)
    VK(`A pause. "Ed's tomorrow."`, { when: ED_PIC }),
    SET("q_viktor_hand", (s) => handDay(s.day + (ED_PIC(s) ? 2 : 1))), QUEST.stage(ID, 2),
    VK((s) => "\"Felix sees it " + WHENL(s, HAND(s)) + ". " + HAND_SAY(HAND(s)) + ". The Lab.\" A pause. \"Come. He'll want to look at both.\""),
    { end: true },
    { label: "next" },
    NEXT_SIT,
    VK((s) => NEXT_SAY(s)),
    { end: true },
    // früh vorbei (gefragt, was er sucht)
    { label: "early" },
    { time: 30 },
    NEXT_SIT,
    N("He packs up in four minutes flat and doesn't show you the board."),
    VK((s) => NEXT_SAY(s)),
    { end: true },
    // Regen
    { label: "rain" },
    N((s) => HERE(s) === "falls" ? "The pool at the falls is pocked all over with rain. Viktor is under the trees at the edge of the clearing with the board wrapped in oilcloth against his chest."
      : HERE(s) === "dock" ? "Rain is coming down the jetty in gray sheets. Viktor stands with his back to it, the board wrapped in oilcloth against his chest."
      : HERE(s) === "cliffs" ? "Rain is blowing up the cliff path off the sea. Viktor is pressed under the overhang with the board wrapped in oilcloth against his chest."
      : HERE(s) === "porch" ? "Rain is drumming on the boardwalk and running off the steps of Bungalow 7. Viktor stands under the eaves with the board wrapped in oilcloth against his chest."
      : HERE(s) === "terraces" ? "The Terraces are empty, every umbrella streaming. Viktor stands under the nearest one with the board wrapped in oilcloth against his chest."
      : "It's coming down too hard to draw. Viktor stands with the board wrapped in oilcloth against his chest."),
    { when: TARP_OK, jump: "tarp" },
    VK(`"Rain."`), VK(`A pause. "Paper won't take it."`),
    { choice: [
      OPT(`"The Design Lab, then. It's dry."`, [
        VK(`"Walls."` + " He looks at the rain as if it had been unfair on purpose."), VK(`"Fine."`),
        N("You go up through the wet together, him with the board under his coat, you with the stool."),
        { time: 20 }, { goto: "design_lab", travel: 0 }, { mapTo: ["campus_east__0", 17, 9] }, { show: "viktor" }
      ], { when: (s) => !LAB_BUSY.has(s.day), goto: "labgo" }),
      OPT(`"The Design Lab? It's dry."`, [
        VK(`"Full today."` + " A pause. " + `"Everybody and their card."`),
        SCHED(1), VK((s) => NEXT_SAY(s)), { time: 5 }
      ], { when: (s) => LAB_BUSY.has(s.day) }),
      OPT(`"Another day, then."`, [SCHED(1), VK((s) => NEXT_SAY(s)), { time: 5 }])
    ] },
    N("He goes off with the board under his coat, head down into the weather."),
    { exit: "viktor" },
    { end: true },
    { label: "labgo" },
    SET("q_viktor_swhere", "lab"), { jump: "go" },
    { label: "tarp" },
    { show: "ed" },
    N("Ed is there too, soaked and delighted. He has a green tarp the size of a tent and is holding two corners of it up on a pair of fishing rods, grinning, with rain running off his hat brim in a little waterfall of its own."),
    SAY("ed", `"I FOUND a tarp! Viktor said bring the tarp. Get under, get under, I've got it."`),
    VK(`"He's got it."` + " Under the tarp it's dry and green-lit and loud with rain. Viktor unwraps the board."),
    { flag: "q_viktor_tarp" }, SET("q_viktor_tarpday", (s) => s.day), AFF("ed", 1, "Held the tarp"),
    { jump: "go" },
    // schon gesessen
    { label: "again" },
    N("Viktor is going over the ground on the sheet, line by line, the way you'd check a knot. He doesn't look up."),
    VK((s) => NEXT_SAY(s)),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Ed und die Wette ═══════════════
const DUEL_LINES = {
  greeting: "Okay! Okay. Winner gets drawn first. That's me. That's gonna be me.",
  victory: "I WON! Me first! Viktor! VIKTOR!",
  defeat: "Aw. AW. Okay. Where's the stove? I'm carrying the stove.",
  heroKilled: "Fine! Monkeys get back up."
};
scene("q_viktor_ed", {
  steps: [
    { show: "ed" },
    N("Ed arrives the way weather arrives on the plains: you see him coming a long way off, and then he's everywhere."),
    SAY("ed", `"Viktor's DRAWING you? He won't draw ME. I asked. I asked like nine times."`),
    VK(`"Eleven."`),
    SAY("ed", `"ELEVEN times. Rowan. Okay. Here's the thing."` + " He crouches beside the easel until his hat brim is nearly on the paper, and Viktor moves it away with one finger."),
    SAY("ed", `"A bet. You and me, one game, my deck. I win, he draws me first. Before you. FIRST."`),
    { choice: [
      OPT(`"And if I win?"`, [
        SAY("ed", `"Then I carry stuff! The easel. His stove. Everything, every time, till it's done. I'm GREAT at carrying stuff."`),
        VK(`"He is."`), VK(`A pause. "It's the putting down he's bad at."`)
      ]),
      OPT(`"Not today, Ed."`, [], { goto: "no" })
    ] },
    { choice: [
      OPT(`"Deal."`, []),
      OPT(`"Not today, Ed."`, [], { goto: "no" })
    ] },
    { label: "duel" },
    VK(`"One game."` + " He sets the pencil down. " + `"I'll draw the rocks."`),
    N("You deal on whatever is flattest, with Ed's hat brim nodding over his cards like a second, smaller audience."),
    SET("q_viktor_edday", (s) => s.day),
    { duel: "q_viktor_ed", opponent: "ed", opponentName: "Ed Venture", lines: DUEL_LINES, mustWin: false },
    SET("q_viktor_ed", (s) => ((s.duels || {}).q_viktor_ed === "won" ? "won" : "lost")),
    { when: ED_LOST, jump: "edwins" },
    SAY("ed", `"AW."` + " Then, at once, with total sincerity: " + `"Best bet I ever lost! Where's the stove? Where does the stove GO?"`),
    AFF("ed", 2, "Best bet he ever lost"),
    VK(`"Bungalow five. Under my bunk."`), VK(`A pause. "Bring the tarp too."`),
    SAY("ed", `"What tarp?"` + " A beat. " + `"THE tarp. Okay. I'll find a tarp."`),
    N("He goes off at a run to find a tarp, and possibly a stove, and very possibly something to climb on the way."),
    { exit: "ed" },
    LEARN("ed_x_q_carried"),
    { jump: "end" },
    { label: "edwins" },
    SAY("ed", `"I WON. Viktor. VIKTOR. Me first."`),
    VK(`"Tomorrow, then. You."`), VK(`A pause, to you. "Yours moves a day."`),
    SAY("ed", `"I'm gonna sit SO still. You won't believe how still. I'm gonna be a ROCK."`),
    N("He goes off to tell Tomi, at a speed that suggests he'll tell several other people on the way."),
    { exit: "ed" },
    { jump: "end" },
    { label: "no" },
    SET("q_viktor_ed", "declined"), SET("q_viktor_edday", (s) => s.day),
    SAY("ed", `"Okay! Okay. That's fair. I'll ask him again. Twelve."`),
    N("He goes off along the path, already looking at something higher."),
    { exit: "ed" },
    { label: "end" }
  ]
});
scene("q_viktor_monkey", {
  steps: [
    { show: "ed" },
    N("Ed is there before either of you, with a rolled sheet under his arm and the face of somebody holding a winning ticket."),
    SAY("ed", `"LOOK at it."`),
    { fx: async (C, S) => LK.open(S, { mode: "ed", caption: "A monkey in a cowboy hat, drawn with enormous care. Every whisker is where it belongs. The brim sits at exactly the angle Ed wears it." }) },
    LK.monkey(), SET("q_viktor_edday", (s) => s.day),
    SAY("ed", `"It's ME. It's SO me. He got the HAT."`),
    VK(`"Hats hold still."`),
    N("Ed goes off to show it to somebody, at a run, holding it out in front of him like a flag."),
    { exit: "ed" },
    LEARN("ed_x_q_monkey")
  ]
});

// ═══════════════ Helfer ═══════════════
scene("q_viktor_eloise", {
  steps: [
    { show: "eloise" },
    N("Eloise comes along with a paintbox under one arm and her other hand held up, palm out, reading it: VIKTOR — ROWAN in green, and a time in blue."),
    SAY("eloise", `"Oh. Here. I'm here."`),
    N("She sits down beside Viktor's stool, cross-legged, opens the box, and says nothing else for a long while."),
    N("She paints you the way she paints everyone: not a face, but stripes. A brown-red, a strip of something paler, a blue that comes and goes. Viktor watches her brush more than he watches his own pencil."),
    N("After a while she holds her sheet out to him without looking up."),
    SAY("eloise", `"You're drawing where he stops. Look where the color changes instead."` + " She stops, and looks at you. " + `"Under the eye it goes... violet. A little violet. Nobody's lines are where their color is."`),
    N("Viktor looks at the stripes, then at you, for longer than he has ever looked at you. Then he picks up a different pencil."),
    N("When she's finished she packs the box at her own speed and goes, and leaves the stripes on his knee."),
    { exit: "eloise" },
    LK.color(), LK.add(2), LEARN("eloise_x_q_stripes"), AFF("eloise", 1, "Asked her to sit with us"),
    SET("q_viktor_help", null), { flag: "q_viktor_h_eloise" }
  ]
});
scene("q_viktor_felix", {
  steps: [
    { show: "felix" },
    N("Felix Okoro wanders up with his hands in his jacket pockets and a streak of cadmium on his jaw, and stands behind Viktor's shoulder for a long, comfortable time without saying anything.", { when: MET_("felix") }),
    N("A second-year in a gold jacket with a blue collar wanders up, locs held back with an orange headband, a streak of cadmium along his jaw. He stands behind Viktor's shoulder for a long, comfortable time.", { when: NOT(MET_("felix")) }),
    SAY("felix", `"Felix."` + " He nods at you, as if you were part of the assignment. " + `"I run the studio he never misses. You must be the face."`, { when: NOT(MET_("felix")) }),
    { when: NOT(MET_("felix")), run: (s, io) => MET("felix", "Felix Okoro").run(s, io), _h: ["met", "felix", "Felix Okoro"] },
    SAY("felix", `"Don't mind me. I'm furniture."`),
    N("He watches Viktor. Then he watches you, a beat longer than is usual, as though he were coloring you in."),
    SAY("felix", `"You know the trick, Viktor. People will tell you anything if you're drawing while they talk."` + " A slow pause. " + `"You've got it the wrong way round. You're the one drawing. So you're the one who has to talk."`),
    VK(`"I don't."`),
    SAY("felix", `"I know. That's the assignment under the assignment."` + " He smiles, slowly. " + `"What color is the ground today?"`),
    N("Viktor draws for a while. Then, without looking up, as if it costs him exactly one coin:"),
    VK(`"Gray. Gray-green where it's wet."` + " A pause. " + `"I spent four months on an ice sheet with a survey crew. Nobody's face out there. Everybody's in a hood."` + " A pause. " + `"I got good at boots."`),
    LEARN("viktor_4"),
    SAY("felix", `"There it is."`),
    N("He doesn't help. He doesn't touch the pencil. When he goes, he puts a hand on Viktor's shoulder for a second, and Viktor lets him."),
    { exit: "felix" },
    LK.add(1), { flag: "q_viktor_talks" }, SET("q_viktor_tday", (s) => s.day), LEARN("felix_x_q_drawing_talk"), AFF("felix", 1, "Asked him to come and watch"),
    SET("q_viktor_help", null), { flag: "q_viktor_h_felix" }
  ]
});
scene("q_viktor_leona", {
  steps: [
    { show: "leona" },
    N("Leona is there before you are. You didn't see her arrive; she's simply at the edge of things with a book closed on one finger, as if she had always been part of the view."),
    SAY("leona", `"Rowan."` + " Mild. " + `"Viktor. Rowan said you needed a case. I brought one."`),
    SAY("leona", `"An old one, from a book of trials. A witness. Market day, a man with a parcel; the parcel turned out to matter. She couldn't describe his face. Not the eyes, not the hair, not whether he had a beard."`),
    SAY("leona", `"She could walk his route, though. Every step. Which side of each stall he passed, where he stopped to tie a lace, the puddle he went round. They walked it behind her with a tape measure. She was right to the half meter."`),
    N("The pencil has stopped."),
    VK(`"Where was she looking?"`),
    SAY("leona", `"At the ground. The whole time."` + " Flat. " + `"Like you."`),
    N("Viktor laughs. It's short and it surprises him more than anybody; it comes out of him like something knocked loose. He puts the back of his wrist against his mouth, too late."),
    { think: "I've known him since the ferry. I've never heard that." },
    SAY("leona", `"Rule eight, nearly. Everything you needed was on the ground."` + " Mild. " + `"Nobody thought to look there for a face."`),
    N("He draws faster after that. When you look round, later, Leona has gone, and you didn't see that either."),
    { exit: "leona" },
    LK.add(2), LEARN("leona_x_q_witness", "viktor_x_q_laughed"), AFF("leona", 1, "Asked her for a case"),
    SET("q_viktor_help", null), { flag: "q_viktor_h_leona" }
  ]
});

// ═══════════════ Der eine Satz (Trusted, nur wenn Rowan weiß, wessen Jacke das ist) ═══════════════
scene("q_viktor_father", {
  steps: [
    N("Partway through he stops. Not to sharpen the pencil. He just stops, and looks at the paper, not at you."),
    VK(`"I drew my father once. After."`),
    VK(`A pause. "Got the nose wrong."`),
    VK(`A pause. "Didn't do faces after that."`),
    { choice: [
      OPT(`Sit still.`, [N((s) => IN_LAB(s) ? "You sit still. The lamp hums. After a while the pencil starts again, slower than before." : "You sit still. The wind does what it does. After a while the pencil starts again, slower than before.")]),
      OPT(`"Mm."`, [N("He looks up at that. At you, not past you, for about as long as it takes a wave to come in. Then back to the paper.")])
    ] },
    { flag: "q_viktor_father" }, LEARN("viktor_x_q_father_nose")
  ]
});

// ═══════════════ Das Foto (Holm Photographic) ═══════════════
scene("q_viktor_photo", {
  steps: [
    { show: "viktor" },
    N("Viktor is outside Holm Photographic with his hands in his jacket pockets, reading the window display as if it were a tide table."),
    VK(`"She said half past four."` + " He looks at the door, not at you. " + `"She won't wait."`),
    // OPEN O-339 (Spielgestalter 18.12.2026, wie empfohlen): Der Laden hat noch keinen Innenraum; die Szene spielt vor dem Schaufenster
    { show: "greta" },
    N("Greta Holm is on the step by her door with a camera on a strap round her neck and fixer on her fingers, as if she'd been told the time too.", { when: MET_("greta") }),
    N("On the step by the door stands a slender woman with a white bob, a camera on a strap round her neck and a loupe on a cord, with fixer on her fingers, as if she'd been told the time too.", { when: NOT(MET_("greta")) }),
    SAY("greta", `"Greta Holm. You are the face, I think."`, { when: NOT(MET_("greta")) }),
    { when: NOT(MET_("greta")), run: (s, io) => MET("greta", "Greta Holm").run(s, io), _h: ["met", "greta", "Greta Holm"] },
    N("She takes the slip Viktor gives her and holds it up to the sky before she reads it."),
    SAY("greta", `"A face to copy."` + " She looks at him over the loupe. " + `"You want me to do the looking for you."`),
    VK(`"Yes."`),
    SAY("greta", `"Honest. Good."` + " To you: " + `"Stand there, young man. Against the window, out of the wind. No flash. Never flash."`),
    N("You stand with your back to the glass and her photographs behind you. She takes four frames. Each time she waits until you've stopped arranging your face, which takes longer than you'd like, and then a little longer."),
    SAY("greta", `"Two days. Not one. Film does not hurry."`),
    N("Viktor pays in Smug Coins, counted out along the window ledge in a straight line. She sweeps them into her palm without counting them."),
    SET("q_viktor_photo", "taken"), SET("q_viktor_hand", (s) => handDay(s.day + 4)), QUEST.stage(ID, 3),
    VK((s) => "\"" + DAYN[DOWN(HAND(s))] + ". " + HAND_SAY(HAND(s)) + ". The Lab.\" A pause. \"Felix.\""),
    LEARN("greta_x_q_portrait"),
    { time: 20 }
  ]
});

// ═══════════════ Abgabe bei Felix (A oder B) ═══════════════
const VERDICT_A = [
  N("Viktor turns the board round."),
  { fx: async (C, S) => LK.open(S, { caption: "Your face, from life, as a Hero. Under the features, very faintly, the contour lines are still there." }) }, LK.seen(),
  N("Felix looks at the drawing. Then at you. Then at the drawing. He does it three times, slowly, as if he were checking one against the other, which he is."),
  SAY("felix", `"First face you've drawn."` + " A pause. " + `"It's still a survey."` + " He touches the corner of the paper, not the face. " + `"It's also him."`),
  SAY("felix", `"Somebody's been talking to Eloise."`, { when: (s) => LK.hasColor(s) }),
  SAY("felix", `"Distinction. I'm writing it down before I can change my mind, and I won't."`),
  N("He pins it on the critique wall himself, where Viktor's empty oval used to be, between somebody's dragon and somebody's Hero in armor."),
  N("Viktor takes a folded sheet out of his folder and holds it out to you. And for once, while he does it, he's looking at you. Not at the window. Not at the horizon. You."),
  VK(`"The contours. Yours."`),
  { item: "Viktor's Survey" },
  LK.end("A"), SET("q_viktor_end", "A"), LEARN("felix_x_q_verdict"), AFF(ID, 3, "Sat for his first face"),
  NOTE("viktor", "Drew his first face from life: mine. Felix gave it a distinction. He gave me the contour study.")
];
const VERDICT_B = [
  LK.photo(),
  N("Viktor turns the board round without a word."),
  { fx: async (C, S) => LK.open(S, { caption: "Your face, from the photograph: clean, even, and very, very still." }) }, LK.seen(),
  N("Felix looks at it for a long time. Then at you, the way he does, a beat longer than is usual. Then at it again."),
  SAY("felix", `"This is a photograph's face."` + " Gently, the way you'd name a color."),
  SAY("felix", `"Everything's where it is. Nothing's where it was going."` + " A pause. " + `"It passes. Just. The ground is the best thing in this room, and the face is honest about where it came from."`),
  N("Viktor nods once, as if a bearing he already knew had been confirmed."),
  N("At the door he gives you back the photograph."),
  VK(`"Mm."`),
  { item: "Holm Portrait" },
  N("Behind it, folded once, there's a second sheet.", { when: (s) => !!LK.study(s) }),
  { when: (s) => !!LK.study(s), item: "Viktor's Survey" },
  LK.end("B"), SET("q_viktor_end", "B"), LEARN("felix_x_q_photograph"), AFF(ID, 1, "Went to Greta's with him"),
  NOTE("viktor", "Drew my face from Greta's photograph. Felix saw it at once. It passed, just.")
];
scene("q_viktor_hand", {
  background: "design_lab", endAt: "design_lab",
  steps: [
    { show: ["viktor", "felix"] },
    N("Felix is already at the critique wall when you come up, with Viktor beside him and the board turned face-in against the table leg."),
    SAY("felix", `"Felix. I run the studio."` + " He looks at you a beat longer than is usual. " + `"Ah. The face."`, { when: NOT(MET_("felix")) }),
    { when: NOT(MET_("felix")), run: (s, io) => MET("felix", "Felix Okoro").run(s, io), _h: ["met", "felix", "Felix Okoro"] },
    SAY("felix", `"Stand there, would you. By the wall. I want both of you in the same light."`),
    // Eds Bild, wenn Rowans Blatt am Tag von Eds Wettsieg fertig wurde (sonst zeigt Ed es in der nächsten Sitzung)
    { when: ED_PIC, show: "ed" },
    N("Ed is there too, by the window, with a rolled sheet under his arm and the face of somebody holding a winning ticket.", { when: ED_PIC }),
    SAY("ed", `"Before Felix looks at yours. LOOK at mine."`, { when: ED_PIC }),
    { when: ED_PIC, fx: async (C, S) => LK.open(S, { mode: "ed", caption: "A monkey in a cowboy hat, drawn with enormous care. Every whisker is where it belongs. The brim sits at exactly the angle Ed wears it." }) },
    { when: ED_PIC, run: (s) => { LK.monkey().run(s); s.flags.q_viktor_ed_hand = true; }, _h: ["likeness_monkey"] },
    SAY("ed", `"It's ME. It's SO me. He got the HAT."`, { when: F("q_viktor_ed_hand") }),
    VK(`"Hats hold still."`, { when: F("q_viktor_ed_hand") }),
    N("Ed goes off to show it to somebody, at a run, holding it out in front of him like a flag.", { when: F("q_viktor_ed_hand") }),
    { when: F("q_viktor_ed_hand"), exit: "ed" },
    Object.assign(LEARN("ed_x_q_monkey"), { when: F("q_viktor_ed_hand") }),
    { when: (s) => PHOTO(s) === "taken", jump: "b" },
    ...VERDICT_A,
    { jump: "done" },
    { label: "b" },
    ...VERDICT_B,
    { label: "done" },
    SET("q_viktor_hand", null), QUEST.finish(ID),
    { time: 30 }
  ]
});

// ═══════════════ Ende C: die Frist (Tag 95) ═══════════════
// OPEN O-340 (Spielgestalter 18.12.2026, wie empfohlen): Hat Rowan nie gesessen (q_viktor_n = 0), hängt Viktors altes Blatt (Klippenpfad,
// rückwirkend schon an der Wand, likeness zeigt ohne Boden den Klippenpfad); eigene, kürzere Zeilen statt „The ground's yours“.
const NEVER_SAT = (s) => !(V(s, "q_viktor_n") || 0);
scene("q_viktor_oval", {
  steps: [
    { show: "viktor" },
    N("Viktor finds you. He has his folder under his arm, and it's flat; there's nothing in it now."),
    VK(`"Pinned. Five o'clock."`),
    VK((s) => "A pause. \"The ground's yours. " + GNAME(s).charAt(0).toUpperCase() + GNAME(s).slice(1) + ". Every meter.\"", { when: NOT(NEVER_SAT) }),
    VK(`A pause. "The old sheet. The cliff path."`, { when: NEVER_SAT }),
    LK.end("C"), SET("q_viktor_end", "C"),
    { when: NOT(NEVER_SAT), fx: async (C, S) => LK.open(S, { mode: "wall", title: "On the critique wall", caption: "Your ground, measured to the meter. In the middle, the oval. Nothing in it." }) },
    { when: NEVER_SAT, fx: async (C, S) => LK.open(S, { mode: "wall", title: "On the critique wall", caption: "The cliff path below the Spectral Tower, the same sheet as always. In the middle, the oval. Nothing in it." }) },
    VK(`"The oval's empty."`), VK(`A pause. "Second F. The grades go up on Monday."`),
    { choice: [
      OPT(`"I'm sorry."`, [
        VK(`"You sat. I didn't draw."`, { when: NOT(NEVER_SAT) }), VK(`A pause. "That's mine."`, { when: NOT(NEVER_SAT) }),
        VK(`"Not your F."`, { when: NEVER_SAT }), VK(`A pause. "My oval."`, { when: NEVER_SAT })]),
      OPT(`Say nothing, and stand there with him.`, [N("He stands next to you for a while. Neither of you is waiting for anything."), AFF(ID, 1, "Stood with him")])
    ] },
    N("He takes a folded sheet out of the flat folder and gives it to you.", { when: (s) => !!LK.study(s) }),
    VK(`"Keep this. It's the part I could do."`, { when: (s) => !!LK.study(s) }),
    { when: (s) => !!LK.study(s), item: "Viktor's Survey" },
    { flag: "q_viktor_c_told" },
    Object.assign(NOTE("viktor", "Handed in the empty oval over my ground. His second F this term; that means probation, and the Chancellor's office on Monday."), { when: NOT(NEVER_SAT) }),
    Object.assign(NOTE("viktor", "Handed in his old sheet with the empty oval. I never sat for him. His second F this term; that means probation, and the Chancellor's office on Monday."), { when: NEVER_SAT }),
    QUEST.finish(ID),
    { talk: true, time: 3 }
  ]
});

// ═══════════════ Das Blatt an der Kritikwand (Klick, 71-q-viktor-likeness.js) ═══════════════
scene("q_viktor_wall", {
  steps: [
    { when: (s) => !LK.ended(s), jump: "old" },
    { fx: async (C, S) => LK.open(S, { mode: "wall" }) },
    { when: (s) => LK.ended(s) === "A", think: "My face, on the critique wall, between a dragon and somebody's Hero in armor. Under the features, if you know where to look, the contour lines are still there." },
    { when: (s) => LK.ended(s) === "B", think: "My face, from the photograph. Everything where it is. Even I can see it doesn't move." },
    { when: (s) => LK.ended(s) === "C" && !NEVER_SAT(s), think: "My ground, every meter of it. And the oval, with nothing in it." },
    { when: (s) => LK.ended(s) === "C" && NEVER_SAT(s), think: "His old sheet, the cliff path. I never sat for it. The oval's still empty." },
    { end: true },
    { label: "old" },
    { fx: async (C, S) => LK.open(S, { mode: "wall", caption: "A card background, finished to the last ledge: the cliff path below the Spectral Tower. In the middle, where the face should be, an oval with nothing in it. In the corner: V. HALE." }) },
    { when: (s) => !RUN(s), think: "Every ledge of the cliff path is in it. The face isn't." },
    { when: RUN, think: "His old sheet. The Thursday before finals, Felix said." }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  { id: "ev_q_viktor_start", scene: "q_viktor_start", from: "16:30", to: "18:30",
    when: (s) => START_OK(s) && START_LOCS.indexOf(s.location) >= 0 && Q.ready(s, ID) },
  { id: "ev_q_viktor_hand", scene: "q_viktor_hand", from: "15:30", to: "19:00",
    when: (s) => RUN(s) && HAND(s) === s.day && HAND_NOW(s) && s.location === "design_lab" && UP(ID)(s) },
  { id: "ev_q_viktor_oval", scene: "q_viktor_oval", from: "17:00", to: "20:00",
    when: (s) => RUN(s) && s.day === DEADLINE && !HAND(s) && (STORY.weekday && STORY.weekday.CAMPUS || []).indexOf(MAPID()) >= 0 && UP(ID)(s) }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
for (const k of Object.keys(PLACES)) {
  if (k === "lab") continue;
  STORY.stageAt.push({ id: ID, lid: PLACES[k].lid, spot: PLACES[k].spot, tag: "q_viktor_" + k, own: true, scene: "q_viktor_sit",
    when: (s) => { try { return !!s && (SIT_NOW(k)(s) || STAYS(k)(s)); } catch (e) { return false; } } });
}
// im Lab: nach einer verregneten Sitzung, am Starttag und zur Abgabe
STORY.stageAt.push({ id: ID, lid: "design_lab", spot: PLACES.lab.spot, tag: "q_viktor_lab", own: true, scene: "q_viktor_sit",
  when: (s) => { try { return !!s && STAYS("lab")(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "design_lab", spot: PLACES.lab.spot, tag: "q_viktor_lamp", own: true, scene: "q_viktor_idle",
  when: (s) => { try { return !!s && RUN(s) && V(s, "q_viktor_d0") === s.day && s.minutes < MIN(19, 30) && !SAT_TODAY(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "design_lab", spot: WALL_SPOT.viktor, tag: "q_viktor_hand", own: true, scene: "q_viktor_hand",
  when: (s) => { try { return !!s && RUN(s) && HAND(s) === s.day && HAND_NOW(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: "felix", lid: "design_lab", spot: WALL_SPOT.felix, tag: "q_viktor_felix", own: true, scene: "q_viktor_hand",
  when: (s) => { try { return !!s && RUN(s) && HAND(s) === s.day && HAND_NOW(s) && UP("felix")(s); } catch (e) { return false; } } });
// Fototermin: Samstag vor Holm Photographic (Greta steht laut Tagesplan davor)
STORY.stageAt.push({ id: ID, lid: "harbor", spot: ["harbour", 59, 14], tag: "q_viktor_photo", own: true, scene: "q_viktor_photo",
  when: (s) => { try { return !!s && RUN(s) && PHOTO(s) === "agreed" && V(s, "q_viktor_pday") === s.day && s.minutes >= MIN(16) && s.minutes < MIN(16, 40); } catch (e) { return false; } } });

// ═══════════════ Kalender (nur feste Innen- und Ladentermine; Sitzungen nicht, sie hängen am Wetter) ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => RUN(s) && !HAND(s) ? DEADLINE : null, at: "17:00", short: "Viktor's deadline", title: "Viktor's face from life on the critique wall", place: "design_lab" },
  { day: (s) => RUN(s) && HAND(s) && HAND(s) !== 94 ? HAND(s) : null, at: "16:00", short: "Felix (Viktor)", title: "Felix looks at Viktor's drawing", place: "design_lab" },
  { day: (s) => RUN(s) && HAND(s) === 94 ? 94 : null, at: "17:30", short: "Felix (Viktor)", title: "Felix looks at Viktor's drawing", place: "design_lab" },
  { day: (s) => RUN(s) && PHOTO(s) === "agreed" ? V(s, "q_viktor_pday") : null, at: "16:30", short: "Holm Photographic", title: "Holm Photographic: your photograph for Viktor", place: "harbor" }
);

// ═══════════════ Morgens: verpasste Termine, stille Enden (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const LAPSE_DAYS = 14;
const quietEnd = (s, k, flag) => { s.flags[flag] = true; s.vars.q_viktor_end = k; if (k === "B") LK.photo().run(s); LK.end(k).run(s); s.vars.q_viktor_hand = null; QUEST.finish(ID).run(s); };
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars;
    // Abgabe verpasst: Viktor war mit Felix allein (A oder B)
    if (v.q_viktor_hand && v.q_viktor_hand < s.day) { quietEnd(s, v.q_viktor_photo === "taken" ? "B" : "A", "q_viktor_alone"); return null; }
    // Fototermin verpasst: weiter mit Sitzungen
    if (v.q_viktor_photo === "agreed" && (v.q_viktor_pday || 0) < s.day) { v.q_viktor_photo = "missed"; SCHED(0).run(s); }
    // Frist vorbei
    if (s.day > DEADLINE) { quietEnd(s, "C", "q_viktor_c_quiet"); return null; }
    if (BUSY(s)) return null;
    // Sitzung verpasst: nächster möglicher Tag
    if (v.q_viktor_next && v.q_viktor_next < s.day && v.q_viktor_sday !== v.q_viktor_next) { v.q_viktor_miss = (v.q_viktor_miss || 0) + 1;
      v.q_viktor_mday = v.q_viktor_next; v.q_viktor_mwhere = v.q_viktor_where; SCHED(0).run(s); }
    // zu lange nichts: Viktor hört auf zu warten
    const last = Math.max(v.q_viktor_sday || 0, v.q_viktor_d0 || s.day);
    if (s.day - last >= LAPSE_DAYS) quietEnd(s, "C", "q_viktor_lapsed");
  } catch (e) {}
  return null;
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const HELP_ASK = (id) => (s) => RUN(s) && !BUSY(s) && NO_HELP(s) && NF("q_viktor_h_" + id)(s) && !!V(s, "q_viktor_next") && UP(id)(s);
const PHOTO_ASK = (s) => RUN(s) && !BUSY(s) && STAGE(s) < 4;
const PHOTO_DAY = (s) => PHOTO_DAYS.find((d) => d > s.day || (d === s.day && s.minutes < MIN(16))) || null;
scene("q_viktor_photo_ask", {
  steps: [ME((s) => MET_("greta")(s) ? "\"What if Greta Holm took a photograph of me? You could draw from that.\"" : "\"What if somebody at Holm Photographic took a photograph of me? You could draw from that.\""),
      { when: (s) => s.day < 83, jump: "no" },
      { when: (s) => !PHOTO_DAY(s), jump: "late" },
      N("He doesn't answer for a while. He looks at the folder, where Felix's note is."),
      VK(`"Felix said from life."`), VK(`A pause. "Felix also said Thursday."`),
      SET("q_viktor_photo", "agreed"), SET("q_viktor_pday", (s) => PHOTO_DAY(s)),
      VK((s) => "\"" + (V(s, "q_viktor_pday") === s.day ? "Today" : DOWN(s.day) === 5 ? "Next Saturday" : "Saturday") + ". Half past four. Holm's, on the harbor.\" A pause. \"No more sittings, then. I'll draw from the paper.\""),
      { talk: true, time: 2 }, { end: true },
      { label: "no" },
      VK(`"Felix said from life."`), VK(`A pause. "There's time."`),
      { talk: true, time: 1 }, { end: true },
      { label: "late" },
      VK(`"No Saturday left before Thursday."`), VK(`A pause. "We sit."`),
      { talk: true, time: 1 }
  ]
});
scene("q_viktor_alone_ask", {
  steps: [ME("\"Did Felix see the drawing? I missed it.\""),
      { when: (s) => V(s, "q_viktor_end") === "B", jump: "b" },
      VK(`"He saw it."` + " A pause. " + `"Distinction."` + " He says it like the name of a minor road."),
      VK(`"He said it's still a survey. And that it's also you."`),
      N("He takes a folded sheet out of his folder and gives it to you, and looks at you while he does it."),
      { item: "Viktor's Survey" }, AFF(ID, 1, "Sat for his first face"),
      { flag: "q_viktor_alone_told" }, { talk: true, time: 2 }, { end: true },
      { label: "b" },
      VK(`"He saw it. 'A photograph's face.'"` + " A pause. " + `"It passed."`),
      N("He gives you back the photograph."),
      { item: "Holm Portrait" },
      { when: (s) => !!LK.study(s), item: "Viktor's Survey" },
      { flag: "q_viktor_alone_told" }, { talk: true, time: 2 }
  ]
});
const OPTS = {};
OPTS.viktor = [
  { text: "\"When are we sitting next?\"", when: (s) => RUN(s) && !BUSY(s),
    steps: [ME("\"When are we sitting next?\""), VK((s) => NEXT_SAY(s)),
      VK(`"If it rains, it's off."` + " A pause. " + `"Unless you think of something."`, { when: (s) => !!V(s, "q_viktor_next") && !SHELTER[V(s, "q_viktor_where")] }),
      { talk: true, time: 1 }] },
  { text: "\"Saturday at Holm's?\"", when: (s) => RUN(s) && PHOTO(s) === "agreed",
    steps: [ME("\"Saturday at Holm's?\""), VK(`"Half past four. She closes at five. She won't wait."`), { talk: true, time: 1 }] },
  { text: "\"When does Felix see it?\"", when: (s) => RUN(s) && !!HAND(s),
    steps: [ME("\"When does Felix see it?\""), VK((s) => "\"" + (HAND(s) === s.day ? "Today" : WHENW(s, HAND(s))) + ". " + HAND_SAY(HAND(s)) + ". The Lab.\""), { talk: true, time: 1 }] },
  { text: "\"What if Greta Holm took a photograph of me?\"", when: AND(PHOTO_ASK, MET_("greta")), steps: [{ scene: "q_viktor_photo_ask" }] },
  { text: "\"What if Holm Photographic took a photograph of me?\"", when: AND(PHOTO_ASK, NOT(MET_("greta"))), steps: [{ scene: "q_viktor_photo_ask" }] },
  { text: "\"Did Felix see the drawing?\"", when: AND(F("q_viktor_alone"), NF("q_viktor_alone_told")), steps: [{ scene: "q_viktor_alone_ask" }] },
  { text: "\"Your sheet. On the critique wall.\"", when: (s) => (F("q_viktor_c_quiet")(s) || F("q_viktor_lapsed")(s)) && NF("q_viktor_c_told")(s),
    steps: [ME("\"Your sheet. On the critique wall.\""),
      VK(`"Nobody sat. So I pinned what I had."` + " A pause. " + `"Saves Felix the walk."`, { when: F("q_viktor_lapsed") }),
      VK(`"The oval's empty."` + " A pause. " + `"The ground's yours."`, { when: NOT(NEVER_SAT) }),
      VK(`"The old sheet. The oval's empty."`, { when: NEVER_SAT }),
      { when: (s) => !!LK.study(s), item: "Viktor's Survey" },
      VK(`"Keep that. It's the part I could do."`, { when: (s) => !!LK.study(s) }),
      { flag: "q_viktor_c_told" }, { talk: true, time: 1 }] },
  { text: "\"How did it go at the Chancellor's office?\"", when: (s) => V(s, "q_viktor_end") === "C" && (s.day > 99 || (s.day === 99 && s.minutes >= MIN(15, 30))) && NF("q_viktor_hearing_told")(s),
    steps: [ME("\"How did it go at the Chancellor's office?\""),
      VK(`"Mm."`), VK(`A pause. "Probation."`), VK(`A pause. "I'm still here."`),
      LEARN("viktor_x_q_probation"), { flag: "q_viktor_hearing_told" }, { talk: true, time: 1 }] }
];
OPTS.eloise = [
  { text: "\"Viktor's drawing me. Would you come and sit with us, once?\"", when: AND(HELP_ASK("eloise"), MET_("eloise")),
    steps: [ME("\"Viktor's drawing me. Would you come and sit with us, once?\""),
      SAY("eloise", `"Oh. He's doing a face."` + " She looks at you, the berry-colored look. " + `"Yes. I'll come. I'll put it on my hand."`),
      N("She writes VIKTOR — ROWAN on her palm in green, and then, after some thought, the time in blue."),
      SET("q_viktor_help", "eloise"), { talk: true, time: 2 }] }
];
OPTS.felix = [
  { text: "\"Viktor's drawing me for your deadline. Would you come and watch?\"", when: AND(HELP_ASK("felix"), MET_("felix")),
    steps: [{ scene: "q_viktor_felix_ask" }] },
  { text: "\"Are you Felix? From the studio? Viktor's drawing me for your deadline.\"", when: AND(HELP_ASK("felix"), NOT(MET_("felix"))),
    steps: [{ scene: "q_viktor_felix_ask" }] }
];
scene("q_viktor_felix_ask", {
  steps: [ME((s) => MET_("felix")(s) ? "\"Viktor's drawing me for your deadline. Would you come and watch?\"" : "\"Are you Felix? From the studio? Viktor's drawing me for your deadline.\""),
      SAY("felix", `"Felix."` + " He holds out a hand with paint on two knuckles. " + `"And you'd be the face."`, { when: NOT(MET_("felix")) }),
      { when: NOT(MET_("felix")), run: (s, io) => MET("felix", "Felix Okoro").run(s, io), _h: ["met", "felix", "Felix Okoro"] },
      SAY("felix", `"He's drawing you."` + " A slow smile. " + `"From life. I'll come and be furniture. I won't help; he'd hate it, and he'd be right."`),
      SET("q_viktor_help", "felix"), { talk: true, time: 2 }]
});
OPTS.leona = [
  { text: "\"Viktor's trying to draw a face. Have you got a case for him?\"", when: AND(HELP_ASK("leona"), MET_("leona")),
    steps: [ME("\"Viktor's trying to draw a face. Have you got a case for him?\""),
      SAY("leona", `"A face."` + " Mild. " + `"I have exactly one. I'll bring it to the next sitting."`),
      SAY("leona", `"Don't tell him which one. He'll try to guess, and then he'll be listening for the wrong thing."`),
      SET("q_viktor_help", "leona"), { talk: true, time: 2 }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
