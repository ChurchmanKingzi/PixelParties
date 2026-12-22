<script>/* 57-arc1-rope.js */
// ARC 1 „KEEP OFF“, BEWEGUNG II „ROPE“ (Tag 7–20; Planung: scratchpad/arc1_umbra.md, Abschnitt 4 S12–S19, Abschnitt 5).
// Viktor braucht jemanden, der ein Seil hält und keine Fragen stellt. Wer es tut, gewinnt sein Vertrauen (viktor_trust) und sieht
// das Tagebuch seines Vaters. Akt-1-Grenzen (plot.ACTS[0].mustNotHint): nichts Kosmisches, niemandem geschieht etwas (Ausnahme:
// Viktors verstauchtes Handgelenk im Hook-Fallback), die Mosaike sind „old ruins“, kein Stiefel-Detail, kein Tor, kein „kept them“.
//
// Szenen (Auslöser, Ort, Zeit):
//   S12 umb_rope        Hook h_viktor_rope: Tag 7–8, 18:30–20:00. Viktor wickelt auf der Veranda von Bungalow 5 Seil (Figur commons
//                        35/23) und fragt ins Leere; als Ereignis auch, wenn Rowan an der Reihe, der Feuerstelle oder am Strand dahinter ist
//                        (einmal je Abend). „What for?“ hält das Angebot einmal offen; ein zweites Nachfragen schließt es (umb_rope_closed).
//   S13 umb_gorge       Tag 8, 21:00 hinter Bungalow 5 (Ereignis 20:40–21:45, nur mit umb_rope_yes). Nachtgang über den Jungle Trail
//                        zur Hängebrücke; Rowan hält das Seil am Ankerbaum, ein Brett bricht. Viktor geht allein zum Ruinenfeld weiter.
//                        Rückweg allein (Quad mit Tavita oder der lange Bogen), Rückkehr nach Mitternacht (Nachtregel: Zeitsprung,
//                        Bungalow 7, sleep; am Morgen eine Zeile Müdigkeit, umb_tired). Wer um neun nicht kommt: umb_rope_stood_up.
//                        Tavita auf dem Quad: freie Warnung (umb_tavita_free), Lüge (umb_lied_tavita; Folge: umb_field an der Loge,
//                        umb_stargazing „Tell Tavita“), ehrlich (umb_tavita_wrote; Folge: umb_field), oder, wenn die freie Warnung
//                        schon weg ist (Tour ort_free_used, Night Market nm_gate_warned), Tee mit Mama (umb_tavita_tea → umb_tea).
//   umb_tea             Tag 11 (Do) 15:30–17:25 in den Commons: Tavita holt Rowan in Mamas Küche, eine Frage, keine Strafe.
//                        Verpasst: Tag 12–14 morgens auf der Reihe die Kekse (umb_tea_done).
//   Fallback (ohne Seil) umb_wrist: Viktor quert in der Nacht von Tag 8 allein und verstaucht sich das linke Handgelenk. Ab Tag 9
//                        Flag umb_viktor_wrist (nachts gesetzt, siehe sleep-Einhängung unten); Tag 9–14 morgens in den Commons die Szene
//                        mit dem verbundenen Arm („fell out of bed“) und der verlorenen Wette gegen Tomi (Tomi spielt nie selbst).
//                        Folgen laut Hook: Expedition (S20) verschiebt sich auf Tag 17, Tagebuch (S17) nicht vor Tag 20.
//   S14 umb_slip / umb_lamp / umb_locks  Gelber Zettel am Job Board (ab Tag 8, gate__2), Linse und Logbuch am Leuchtturm (16–18 Uhr,
//                        Stelle neben Mr. Grieve), an einem späteren Nachmittag (16–17 Uhr) der Eisenring und die Schlösser von Umbra
//                        House von außen mit der Lügen-Probe („The boy in five. With the rope.“). Lohn bar (12 SC).
//   S15 umb_cover       Tag 10 (Mi), Lore & History 09:00 (Stelle vor der Lecture Hall 08:30–09:15). Viktor fehlt; Rowan deckt ihn
//                        (Ruinenfeld, halbwahr; oder Handgelenk, wahr) oder schweigt, und Ed verplappert sich. Leseliste mit „Imogen
//                        Ashdown“ (setzt ashdown_first_name, K18). Morgens vorher ein Hinweis von Ed auf der Reihe (umb_lore_hint).
//   Einladung umb_invite Sobald viktor_trust steht: Tag 10 an Eds Blowhole (tide_pools, 15:00–16:45) oder abends in den Commons:
//                        „Thursday. Dusk. The falls.“ (vars.umb_journal_day; im Handgelenk-Fall frühestens Tag 20).
//   S16 umb_second_walk Tag 9–14 abends (19:30–21:00, Commons), nur mit umb_rope_held + umb_wants_more und ohne viktor_trust: Riffgang
//                        unter dem Cliff Path; schweigend mitgehen ist die zweite Unternehmung (viktor_trust). Rückkehr 23:40, Schlaf.
//   S17 umb_journal     Ab vars.umb_journal_day, Dämmerung (17:30–20:30) am Felssims über dem Wasserfall (Figur falls 31/20, Ereignis
//                        an waterfall). Das Tagebuch, der Name Aleksander, der Brief, die Flinch-Liste; Rowan bringt Funde mit
//                        (Courier-Index, Fährschein, Jahrbuch) und tauscht ein Geheimnis. Verpasst: am Morgen danach ein Hinweis.
//   S18 umb_inquest     „The inquest“ (Hook h_case_table): Leona und Viktor am Ende von Mamas Tafel, Mo/Mi/Fr ab Tag 3 bis 20
//                        (nicht Tag 5, 8, 10, 18), 19:30–21:00 (Figuren commons__0). Umbra-Fall öffentlich, anderer Fall, oder später
//                        unter vier Augen.
//   S19 umb_field       Field Section Tag 13 (Sa): Appell am Haupttor 11:00 (Stelle 10:30–11:10 und Ereignis am main_gate), Brücke
//                        (kleine Mutprobe), Ruinenfeld, zurück 16:30. Kein Stiefel-Detail, „to a rock face“, Narbe, ashdown_e1 mit
//                        der strengen Akt-1-Zeile („They loved their game more than their gods“).
//
// VERTRAUENSSTUFEN (Abschnitt 5.2; Flags maßgeblich, Zuneigung nur Gatter): STORY.umbra.stage(s) → 0 Bearing, 1 Rope, 2 Trust,
//   3 Ground plan, 4 Door. viktor_trust = zwei Unternehmungen (umb_rope_held, umb_second_walk, umb_ruins_night aus S20) oder eine
//   plus Decken bei einer Lehrkraft (umb_covered_viktor), dazu aff_viktor ≥ 5 + vars.umb_trust_extra (je +2 nach einem Fehltritt aus 5.3:
//   Umbra-Fall öffentlich, Hale-Frage vor Ashdown, persönliche Frage beim Riffgang). Geprüft in S13/S15/S16/S18/S19 und jede Nacht
//   (Einhängung in sleep, ohne 45-days.js zu ändern). Andere Dateien: STORY.umbra.trustStep als Schritt. viktor_cut_off sperrt alles.
//   Ungefragt folgen (viktor_dislike_5): vars.umb_followed; ab 2 kein Nachtgang mehr.
//
// Gelesene Flags anderer Szenen (nur gelesen): umb_fence_seen, umb_rattled (S06), umb_yearbook_seen, umb_yearbook_copied,
//   umb_yearbook_exact (S07: Band exakt zurückgestellt), umb_courier_index (S07), umb_ferry_stub (S11), umb_ruins_night (S20),
//   ort_free_used (Tour), nm_gate_warned (Night Market), ashdown_first_name (K18), talk_ashdown_field (Anmeldung, 93-talk-g7.js), talk_ed_expedition_yes.
// Gesetzte Flags: umb_rope_yes, umb_rope_whatfor, umb_rope_closed, umb_rope_stood_up, umb_gorge_done, umb_gorge_late, umb_rope_held,
//   umb_asked_once, umb_wants_more, umb_slack_ok, umb_tavita_free, umb_tavita_wrote, umb_tavita_tea, umb_tea_done, umb_lied_tavita, umb_viktor_wrist,
//   umb_wrist_seen, umb_lamp_slip, umb_lamp_honest, umb_lamp_done, umb_ridge_said, umb_silas_rows (Silas rudert nach Gull Rock, S33), umb_locks_done, umb_lied_silas (dazu umb_lied_silas_lock / umb_lied_silas_boy: welche Lüge; liest umb_door), umb_reached_ring, umb_owned_rattle, umb_covered_viktor,
//   umb_covered_wrist, ashdown_first_name, umb_journal_invite, umb_second_walk, umb_walk_early, viktor_trust, viktor_journal_seen,
//   viktor_cut_off (nur gelesen; gesetzt in anderen Fail-Ästen), umb_viktor_has_courier, umb_viktor_has_stub, umb_viktor_has_yearbook, umb_owes_secret, umb_journal_nudged,
//   umb_journal_promise, umb_inquest_public, umb_inquest_private, umb_inquest_other, umb_inq (vars), umb_ashdown_hale, umb_field_done, umb_field_took,
//   umb_ashdown_e1, field_section_1_done.  Vars: umb_rope_day, umb_tired_day, umb_lamp_day, umb_journal_day, umb_trust_extra,
//   umb_followed, umb_walk_day, umb_trust_day.
// Neue Fakten: data/knowledge/k48.json.
(function(world, scene){
const W = STORY.world, L = W.locations;
const HM = (h, m) => h * 60 + (m || 0);
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => ((s.vars || {})[k]) || 0;
const MT = (id) => F("met_" + id);
const T = (a, b) => (s) => s.minutes >= a && s.minutes < b;
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                    // 0 = Montag (Tag 1 ist ein Montag)
const DAYNAME = (d) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][((d - 1) % 7 + 7) % 7];
const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const INC = (s) => COMMONS.indexOf(s.location) >= 0;
const AT = (...l) => (s) => l.indexOf(s.location) >= 0;
const AL = { viktor: "Man with a compass", silas: "Old man with a ring of keys", ashdown: "Woman in a field vest", leona: "Girl with a satchel",
  tavita: "Huge boy with a lantern badge", tomi: "Boy in a yellow bandana", ed: "Boy in a battered hat", pippa: "Girl with a camera",
  noor: "Girl with a rulebook", felix: "Boy with paint on his jaw", nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat",
  odalys: "Woman with a wooden spoon" };
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL[id], text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
// OPT(text, [steps], {when …}): eine gesprochene Option (in Anführungszeichen) wiederholt Rowan als erste Zeile
const OPT = (t, a, o) => { const x = (a && !Array.isArray(a)) ? a : Object.assign({}, o || {}, { steps: a });
  return Object.assign({}, x, { text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(x.steps || []) }); };
const WH = (c, st) => { const w = st.when; return Object.assign({}, st, { when: w ? (s) => c(s) && (typeof w === "function" ? !!w(s) : true) : c }); };
const CUT = NF("viktor_cut_off");
const NOFOLLOW = (s) => V(s, "umb_followed") < 2;

// ── Vertrauen (Abschnitt 5.2/5.3) ──
const OUTINGS = (s) => (s.flags.umb_rope_held ? 1 : 0) + (s.flags.umb_second_walk ? 1 : 0) + (s.flags.umb_ruins_night ? 1 : 0);
const NEED = (s) => 5 + V(s, "umb_trust_extra");
const TRUST_OK = (s) => !s.flags.viktor_cut_off && (OUTINGS(s) >= 2 || (OUTINGS(s) >= 1 && !!s.flags.umb_covered_viktor)) && V(s, "aff_viktor") >= NEED(s);
const trustRun = (s) => { if (!s.flags.viktor_trust && TRUST_OK(s)) { s.flags.viktor_trust = true; s.vars.umb_trust_day = s.day; } };
const TRUST = { run: trustRun, _h: ["umb_trust"] };
const MISSTEP = { run: (s) => { s.vars.umb_trust_extra = V(s, "umb_trust_extra") + 2; }, _h: ["umb_misstep"] };
// Hook-Fallback: Viktor ist in der Nacht von Tag 8 ohne Seil allein über die Brücke gegangen
const WRIST = (s) => !!s.flags.umb_viktor_wrist || (s.day >= 9 && !s.flags.umb_rope_held);
const stage = (s) => {
  const f = s.flags || {}, a = V(s, "aff_viktor");
  if (f.umbra_entered && f.umb_lamp_seen && a >= 12) return 4;
  if (f.viktor_journal_seen && (f.umb_ruins_night || f.umbra_entered) && a >= 9) return 3;
  if (f.viktor_trust) return 2;
  if (f.umb_rope_held || WRIST(s)) return 1;
  return 0;
};
// Hat Rowan „Imogen“ gehört? (MEET-Zeilen in 91-ambient.js/93-talk-g7.js lernen ashdown_1 direkt mit dem Vornamen; die Gesprächsstufe
// week2 lernt ashdown_1 ohne ihn, aber erst zusammen mit ashdown_x_field_section, darum der Vergleich der Lerntage; K18)
const IMOGEN = (s) => { if ((s.flags || {}).ashdown_first_name) return true; const r = (s.know && s.know.r) || {};
  return r.ashdown_1 != null && (r.ashdown_x_field_section == null || r.ashdown_1 < r.ashdown_x_field_section); };
// Bowline (Ed, talk_ed_evening1: „Teach me the knot.“) – die Zeile setzt kein Flag, nur die Zuneigung mit diesem Grund
const KNOT = (s) => !!(s.flags || {}).umb_knot || (s.affLog || []).some(a => a && a.id === "ed" && a.why === "Wanted to learn the knot");
// Nachtregel (Brief): Rückkehrzeit setzen; nach Mitternacht gilt schon der nächste Kalendertag
const RETURN = (m) => ({ run: (s) => { if (m < 720 && s.minutes >= 720) s.day += 1; s.minutes = m; }, _h: ["umb_return", m] });
// Samstage, an denen Viktor abends in der Mulligan sitzt (S10 in 56-arc1-closed.js: Tag 6 18:00–18:30, Tag 13 und 20 18:00–21:30)
const MULLIGAN = (s) => (s.day === 13 || s.day === 20) && s.minutes >= HM(17, 30) && s.minutes < HM(21, 45);
const JDAY = (d) => (d === 13 || d === 20) ? d + 1 : d;   // Tagebuch nie an einem Mulligan-Samstag
const TIRED = { run: (s) => { s.vars.umb_tired_day = s.day; s.vars.umb_tired_rope = 1; }, _h: ["umb_tired"] };
const UMBRA_SEEN = (s) => !!(s.flags.umb_fence_seen || s.flags.umb_yearbook_seen || KNOWS(s, "baylee_x_roof_straight"));
const HALE_KNOWN = (s) => !!(s.flags.umb_yearbook_seen || s.flags.viktor_journal_seen);

STORY.umbra = Object.assign(STORY.umbra || {}, { stage, trustOk: TRUST_OK, trustStep: TRUST, wrist: WRIST, imogen: IMOGEN, outings: OUTINGS });

// Faktentexte, die vom Verlauf abhängen
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_covered_viktor = (s) => (s.flags || {}).umb_covered_wrist
  ? "At the Lore roll call he told Professor Ashdown that Viktor was at the infirmary with his wrist, which was true." : null;

// ═══════════════ S12 · Das Seil (Hook h_viktor_rope, Tag 7–8, Dämmerung) ═══════════════
const ROPE_WIN = (s) => (s.day === 7 || s.day === 8) && s.minutes >= HM(18, 30) && s.minutes < HM(20) && !s.flags.umb_rope_closed && CUT(s);
const MEET_TXT = (s) => s.day === 8 ? "\"Tonight. Nine. Behind five. Boots.\"" : "\"Monday. Nine. Behind five. Boots.\"";
scene("umb_rope", {
  background: "commons_beach",
  steps: [
    { when: F("umb_rope_yes"), jump: "booked" },
    { when: (s) => V(s, "umb_rope_day") === s.day && !s.flags.umb_rope_whatfor, jump: "again_same" },
    { when: (s) => !!s.flags.umb_rope_whatfor, jump: "again" },
    { run: (s) => { s.vars.umb_rope_day = s.day; } },
    N("Dusk on the row. The sea has gone the color of pewter, and the porch lamps come on one by one down the boardwalk."),
    { show: "viktor" },
    N("On the top step of bungalow five sits [[viktor|the man with the compass]], a coil of rope across his knees, flaking it down in long even loops, the way other people knit."),
    SAY("viktor", "\"Anyone here not afraid of heights,\" he says, to nobody, to the rope, \"and bad at asking questions?\""),
    N("Nobody else is in earshot. A gull on the rail considers it and declines."),
    { label: "ask" },
    { choice: [
      OPT("\"I'm not afraid of heights.\"", [
        SAY("viktor", "\"Good.\" He doesn't look up. Loop, loop. \"The other half?\"")], { goto: "half" }),
      OPT("\"What for?\"", [
        SAY("viktor", "\"That's a question.\" He goes back to the rope. Loop, loop, loop, as even as a clock."),
        { flag: "umb_rope_whatfor" },
        N("The offer, you suspect, is still on the step. It just isn't talking to you right now.")]),
      OPT("\"Ed would go.\"", [
        SAY("viktor", "\"Ed is why I'm asking somebody else.\""),
        N("He lets that sit. Then, for the first time, he looks up: a short look, the kind you take of a sky before deciding about a hat."),
        SAY("viktor", "\"Heights?\"")], { goto: "heights" }),
      { text: "Nod, once.", steps: [
        N("You nod. Once. You don't make anything of it."),
        SAY("viktor", "\"Mm.\" One more loop, and the coil is done. \"Monday. Nine. Boots.\"", { when: (s) => s.day !== 8 }),
        SAY("viktor", "\"Mm.\" One more loop, and the coil is done. \"Tonight. Nine. Boots.\"", { when: (s) => s.day === 8 }),
        AFF("viktor", 2, "Didn't make a speech of it"),
        { flag: "umb_rope_yes" }], goto: "yes" },
      { text: "Keep walking.", steps: [
        N("You keep walking. Behind you the loops go on, even as a clock, and nobody else on the row looks up.")] }
    ] },
    { jump: "out" },
    { label: "heights" },
    { choice: [
      OPT("\"Don't mind them.\"", [SAY("viktor", "\"Good. The other half?\"")], { goto: "half" }),
      OPT("\"I'd rather not.\"", [SAY("viktor", "\"Then no.\" Not unkindly. Loop, loop."), { flag: "umb_rope_closed" }])
    ] },
    { jump: "out" },
    { label: "half" },
    { choice: [
      OPT("\"I don't ask questions.\"", [
        SAY("viktor", "\"You just did.\" A pause long enough to count the loops in. Then, flat as a tide table:"),
        SAY("viktor", MEET_TXT),
        SAY("viktor", "\"Don't tell Ed.\""),
        AFF("viktor", 1, "Took the rope"),
        { flag: "umb_rope_yes" }], { goto: "yes" }),
      OPT("\"What's the other half?\"", [
        SAY("viktor", "\"That.\" He goes back to the rope."),
        { flag: "umb_rope_whatfor" }]),
      { text: "Say nothing. Wait.", steps: [
        N("You wait. He coils. A minute goes by, then most of another."),
        SAY("viktor", "\"Mm. That'll do.\""),
        SAY("viktor", MEET_TXT),
        AFF("viktor", 1, "Took the rope"),
        { flag: "umb_rope_yes" }], goto: "yes" }
    ] },
    { jump: "out" },
    { label: "yes" },
    { when: NF("met_viktor"), say: "viktor", text: "\"Viktor.\" He checks the compass at his belt, not you. \"Wear something with a grip.\"" },
    MET("viktor", "Viktor Hale"),
    NOTE("viktor", "Asked on his porch who wasn't afraid of heights and bad at asking questions. Meeting behind bungalow five at nine on Monday night, with boots."),
    { think: "I don't know where we're going. I think that was the point of the question." },
    { jump: "out" },
    { label: "again_same" },
    { show: "viktor" },
    N("Viktor is still on the step. The coil has become a second coil, neater than the first."),
    SAY("viktor", "\"Still not a question?\""),
    { jump: "ask" },
    { label: "again" },
    { run: (s) => { s.vars.umb_rope_day = s.day; } },
    { show: "viktor" },
    N("Viktor is on the step of bungalow five again, the rope across his knees, as if he had never got up."),
    SAY("viktor", "\"Same offer.\" A loop. \"Without the question this time.\""),
    { choice: [
      OPT("\"No questions. I'm in.\"", [
        SAY("viktor", "\"Mm.\""), SAY("viktor", MEET_TXT), SAY("viktor", "\"Don't tell Ed.\""),
        AFF("viktor", 1, "Came back without a question"), { flag: "umb_rope_yes" }], { goto: "yes" }),
      OPT("\"I'd still like to know what for.\"", [
        SAY("viktor", "\"Then it's no.\" He says it to the rope, not to you, and there is nothing in it at all."),
        { flag: "umb_rope_closed" }]),
      { text: "Keep walking.", steps: [N("You keep walking. The loops go on behind you.")] }
    ] },
    { jump: "out" },
    { label: "booked" },
    { show: "viktor" },
    SAY("viktor", (s) => s.day === 8 && s.minutes < HM(21) ? "\"Nine.\" He doesn't look up from the rope. \"Boots.\"" : "\"Boots.\""),
    { label: "out" },
    { time: 5 }
  ]
});

// ═══════════════ S13 · Die Schlucht (Tag 8, Nacht; Bibel t_viktor_gorge, viktor_e2 Teil 1) ═══════════════
scene("umb_gorge", {
  steps: [
    { flag: "umb_gorge_done" },
    { when: (s) => !INC(s), jump: "far" },
    { jump: "meet" },
    { label: "far" },
    { think: "Nine o'clock. Monday. Behind bungalow five, with boots." },
    { choice: [
      { text: "Run for the row.", steps: [
        { goto: "commons_beach", travel: 12 },
        { bg: "commons_shore" },   // hinter Bungalow 5
        N("You come round the back of bungalow five twelve minutes late and out of breath. Viktor is sitting on an upturned crate with the rope over his shoulder."),
        { show: "viktor" },
        SAY("viktor", "\"Twelve minutes.\" He doesn't sound annoyed. He sounds like a man writing it down."),
        { flag: "umb_gorge_late" }], goto: "go" },
      { text: "Let it go.", steps: [
        N("You let it go. Somewhere behind the row a man with a rope waits ten minutes, by his own count, and then does not wait any longer."),
        { flag: "umb_rope_stood_up" },
        { end: true }] }
    ] },
    { label: "meet" },
    { bg: "commons_shore" },   // hinter Bungalow 5
    { run: (s) => { if (s.minutes < HM(21)) s.minutes = HM(21); } },
    N("Nine o'clock behind bungalow five. The row is all porch lamps and somebody's radio, and the dark starts a yard behind the last stilt."),
    { show: "viktor" },
    N("Viktor is there already, the rope over one shoulder and two head torches in his hand. He holds one out. It is switched off."),
    { label: "go" },
    SAY("viktor", "\"On till the last lamp. Off after. Your eyes'll come.\""),
    { when: (s) => !!s.flags.umb_gorge_late, ...AFF("viktor", -1, "Twelve minutes late") },
    N("Through the open window of bungalow five comes Ed's voice, asleep and talking: something about a horse, and a hat. Viktor waits until it stops, as if it were traffic."),
    { bg: "jungle_trail" },
    { time: 25 },
    N("The trail goes up behind the campus into the green. Past the last lamp he clicks his flashlight off, and so do you, and for a minute the world is a black wall."),
    N("Then it comes, the way he said. Starlight through the gaps in the canopy, the pale blazes on the trunks, the path as a lighter stripe. Things in the trees go quiet as you pass and start up again behind you."),
    { think: "He walks like he can see the ground through his boots. I walk like someone who can't." },
    N("He doesn't talk. Once he stops, puts a hand back flat against your chest without looking, and you stop; a root as thick as a leg crosses the path at shin height. Then he walks on."),
    { bg: "rope_bridge" },
    { time: 20 },
    N("The trail ends at a lip of rock and goes on as planks and cable over nothing. Sixty meters of bridge sag into the dark. Somewhere far below, the river is a sound rather than a thing."),
    N("The bridge sings in the wind: a low note, then a higher one, like somebody tuning a very large instrument and never finishing."),
    N("A tin sign on the anchor post says ONE AT A TIME. Under it somebody has scratched: STACK LIMIT 1. NO RESPONSES."),
    N("Viktor takes the rope off his shoulder. He passes the end twice round the trunk of the anchor tree, ties it off without looking, and puts the standing part into your hands."),
    SAY("viktor", "\"Your job is the rope. My job is the planks.\""),
    SAY("viktor", "\"You don't hold me up. You hold the slack out of it. If I go, you sit down hard and let the tree do the work.\""),
    SAY("viktor", "\"The Hollin Gill crossing, sixty-eight.\" Flat, as if reading a weather report. \"Two surveyors on a bridge like this, at night. One rope. In the morning the rope was coiled at the top, neat as a shop.\""),
    SAY("viktor", "\"Nobody could say who'd coiled it.\" He checks the knot on his own belt. \"So we coil our own.\""),
    { show: "viktor", for: 3 },
    N("He steps out. The bridge takes his weight with a creak and a lower note. Plank. Plank. The rope pays out through your hands, warm and rough and steady."),
    N("You count his steps without meaning to. At about the middle, where the bridge sags lowest, there is a crack like a stick under a boot, and the rope leaps in your hands."),
    N("It tears through your palms. Out in the dark Viktor has dropped a leg's length, one arm hooked over the cable, and the rope is the only thing in the world that is tight."),
    { run: (s) => { s.vars.umb_slack_roll = Math.random() < 0.5 ? 1 : 2; } },
    { choice: [
      { text: "Brace and hold.", steps: [
        N("You sit down hard, heels in the dirt, the rope round your back the way he showed you without showing you. The tree creaks. You hold."),
        N("Out on the bridge, a shape climbs back onto the planks, one handhold at a time. The rope goes slack in your hands because he has made it slack."),
        AFF("viktor", 2, "Held the rope")] },
      { text: "Shout his name.", steps: [
        ME("\"VIKTOR —\""),
        N("It goes out across the gorge and comes back off the far wall, twice. Then, from the dark, quite calm:"),
        SAY("viktor", "\"Don't. Sound carries.\""),
        N("The rope stays tight. You hold it because you are holding it. After a while it goes slack again, and you hear planks."),
        AFF("viktor", 1, "Held on, loudly")] },
      { text: "Let a little slack out, carefully.", steps: [
        { when: (s) => KNOT(s) || V(s, "umb_slack_roll") === 1, jump: "slack_ok" },
        N("You let some out. Too much; the rope runs, and you clamp down again with both fists, and out in the dark something swears in a language that is mostly vowels."),
        N("Then the line steadies. A shape gets an elbow onto the planks, then a knee."),
        SAY("viktor", "\"Less.\" From the dark, almost conversational. \"Next time, less.\""),
        AFF("viktor", 1, "Held on"),
        { jump: "slack_end" },
        { label: "slack_ok" },
        N("Rabbit, tree, hole: Ed's knot comes back into your hands from nowhere. You give him a hand's width, no more, so he can swing a foot back onto the planks, and take it in again as he climbs.", { when: KNOT }),
        N("You give him a hand's width, no more, so he can swing a foot back onto the planks, and take it in again as he climbs. You don't know where you learned that. Your hands seem to.", { when: NOT(KNOT) }),
        SAY("viktor", "\"Good.\" From the dark, very low. It may be the most he has said to anybody all week."),
        AFF("viktor", 3, "Knew what to do with a rope"),
        LEARN("viktor_like_4"),
        { flag: "umb_slack_ok" },
        { label: "slack_end" }] }
    ] },
    { time: 15 },
    N("Plank. Plank. The rope pays out to its end, and then there is a tug, two short and one long, from the far side: across."),
    N("When your eyes find him again he is sitting on the far lip with his legs over the gorge, as easily as on the step of bungalow five, his face a pale smudge turned toward you."),
    SAY("viktor", "\"You didn't ask.\" A pause, long enough for the bridge to sing twice. \"Thank you.\""),
    { flag: "umb_rope_held" },
    LEARN("viktor_x_rope_bridge_night", "rowan_x_held_rope"),
    TELL("viktor", "rowan_x_held_rope"),
    TRUST,
    SAY("viktor", "\"Leave the rope tied. I'll want it coming back.\" He stands. \"Go back. Tell nobody. Not Ed.\""),
    { choice: [
      OPT("\"Why the ruins at night?\"", [
        SAY("viktor", "\"Mm.\""),
        N("That is the whole answer. He doesn't seem to hold it against you."),
        { flag: "umb_asked_once" }]),
      OPT("\"Same time next week?\"", [
        SAY("viktor", "\"Maybe.\" Across sixty meters of dark you would swear he is almost smiling. Almost."),
        AFF("viktor", 1, "Wanted to come again"),
        { flag: "umb_wants_more" }]),
      { text: "Raise a hand. Go.", steps: [
        N("You raise a hand. A pale smudge of a hand comes up on the far side, and then he turns, and the dark on the north side of the gorge takes him.")] },
      { text: "Step onto the bridge after him.", steps: [
        N("You put a foot on the first plank. From the far side, without hurry:"),
        SAY("viktor", "\"Rope. Planks. Go back.\""),
        N("You take the foot off the plank."),
        { run: (s) => { s.vars.umb_followed = V(s, "umb_followed") + 1; } },
        AFF("viktor", -2, "Tried to follow me")] }
    ] },
    N("Then it's just you, the tree, a rope going out into the dark, and a bridge singing to nobody."),
    { bg: "jungle_trail" },
    { time: 50 },
    N("The trail is longer going down. You keep the flashlight off out of pride for nearly ten minutes, and then you put it on. Your palms sting where the rope went through them."),
    N("Where the trail comes out behind the library you have a choice: across the Quad, which is quick, or the long way round, behind the library and down the beach steps."),
    { choice: [
      { text: "Cut across the Quad.", goto: "quad" },
      { text: "The long way round.", steps: [
        { time: 25 },
        N("Behind the library, down the beach steps, along the tide line. It takes twice as long and nobody sees you at all, except a crab, which disapproves.")], goto: "home" }
    ] },
    { label: "quad" },
    { bg: "quad" },
    { show: "tavita" },
    N("Halfway across the Quad a lantern swings round the fountain, and behind it, very large and in no hurry, comes [[tavita|the Head Proctor]] on his last round."),
    SAY("tavita", "\"Out late, bro?\" The lantern goes down to your boots and back up. \"That's not beach on those. That's trail.\""),
    // Die freie Warnung ist schon weg: auf der Tour (ort_free_used), nach dem Night Market (nm_gate_warned: „I remember who has had theirs“)
    { when: (s) => !!(s.flags.ort_free_used || s.flags.umb_tavita_free || s.flags.nm_gate_warned), jump: "second" },
    { choice: [
      OPT("\"Walking.\"", [
        SAY("tavita", "\"Walking.\" He considers it from every side, the way he considers everything, and finds it true as far as it goes."),
        SAY("tavita", "\"First one's free. Bed.\""),
        { flag: "umb_tavita_free" }]),
      OPT("\"Couldn't sleep. I went down to look at the sea.\"", [
        N("Tavita goes very still. Not angry: quiet, the way a big room goes quiet."),
        SAY("tavita", "\"Okay.\" He says it gently, and it is much worse than a slip. \"Bed, bro.\""),
        { flag: "umb_lied_tavita" },
        AFF("tavita", -2, "Lied to me")]),
      OPT("\"Up the trail. The rope bridge.\"", [
        SAY("tavita", "\"In the dark.\" He takes out a little book and a pencil and writes, kindly, the way other people tuck in a blanket."),
        SAY("tavita", "\"Daylight only on the bridge, bro. Now it's on the list. Thanks for telling me straight. Bed.\""),
        { flag: "umb_tavita_wrote" },
        AFF("tavita", 1, "Told me straight")])
    ] },
    { jump: "home" },
    { label: "second" },
    SAY("tavita", "\"And that's two.\" He doesn't raise his voice; he never does. \"Two's a cup of tea with Mama. Thursday. I'll bring the biscuits.\""),
    { flag: "umb_tavita_tea" },
    AFF("tavita", -1, "Out late again"),
    { label: "home" },
    { bg: "commons_beach" },
    N("You get back to the row at twenty to one. Bungalow five is dark, and through its window comes the sound of Ed asleep in his hat. Nobody is in Viktor's bed. The rope that usually lies coiled on it is gone."),
    { think: "Back at four, I'd guess. I won't hear him. I don't think anybody ever does." },
    RETURN(40), TIRED,
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" }
  ]
});

// Folge von S13, zweiter Abschnitt „second“: Tavitas Tee mit Mama am Donnerstag (Tag 11, vor Movie Night und vor der Dämmerung am
// Wasserfall) in Mamas Küche; keine Strafe, nur die eine Frage. Verpasst: am Morgen danach eine Zeile auf der Reihe (Tag 12–14).
scene("umb_tea", {
  background: "@view",
  steps: [
    { flag: "umb_tea_done" },
    { when: (s) => s.day > 11, jump: "missed" },
    { show: "tavita" },
    N("Thursday afternoon. [[tavita|The Head Proctor]] finds you with a paper bag held in both hands, the way you carry something that might break."),
    SAY("tavita", "\"Thursday, bro.\" He lifts the bag an inch. \"Biscuits. Come on.\""),
    { goto: "commons_kitchen", travel: 0 },
    { bg: "commons_kitchen" },
    { show: ["tavita", "odalys"] },
    N("Mama's kitchen in the dead hour between lunch and supper: the radio low, forty plantains waiting on the board, three cups already out on the long table."),
    SAY("odalys", "\"Sit.\" She pours before you have finished sitting. \"Tavita says there is a cup of tea. So. There is a cup of tea.\""),
    N("Tavita lays the biscuits out on a saucer in a careful ring. Nobody takes one. It is, you realize, a great deal worse than a slip."),
    SAY("tavita", "\"No slip. No list.\" He turns his cup a quarter turn. \"One question. Where were you, bro?\""),
    { choice: [
      OPT("\"Up the trail. I'm not saying who with.\"", [
        SAY("tavita", "\"That's an answer.\" He nods slowly, as if it weighed about what he expected."),
        SAY("odalys", "\"Who with, I don't ask.\" Her voice has gone quite soft. \"I ask: did you eat first?\""),
        AFF("tavita", 1, "Answered straight at the tea")]),
      OPT("\"Walking.\"", [
        SAY("odalys", "\"Walking.\" Very soft. \"At midnight. In trail boots.\""),
        SAY("tavita", "\"He's allowed to say walking, Mama.\" A pause. \"I'm allowed to hear it.\""),
        AFF("odalys", -1, "Said 'walking' at my table")]),
      { text: "Say nothing. Take a biscuit.", steps: [
        N("You take a biscuit. It is still faintly warm."),
        SAY("odalys", "\"You don't have to tell me.\" She sits down across from you. \"But you sit there until you want to.\""),
        N("You sit. The radio gets through a whole bolero. Then she gets up, because the plantains will not peel themselves, and that is apparently enough.")] }
    ] },
    SAY("tavita", "\"That's the tea.\" He stands, and the bench creaks with relief. \"Nobody enjoyed it. Good. Next one, I write down.\""),
    SAY("odalys", "\"Take the biscuits. Supper is at six. Be hungry.\""),
    NOTE("tavita", "Kept his word after your second late night: a cup of tea with Mama on Thursday. No slip, one question. 'Next one, I write down.'"),
    { time: 30 },
    { end: true },
    { label: "missed" },
    { show: "tavita" },
    N("In the morning Tavita finds you on the row and puts a paper bag in your hands. Four biscuits, a little soft now."),
    SAY("tavita", "\"Thursday, bro. Mama kept the cups out till supper.\" He doesn't stay. \"She's not angry. She went quiet. That's worse.\""),
    AFF("tavita", -1, "Missed the tea"), AFF("odalys", -1, "Missed my tea"),
    NOTE("tavita", "Asked you to tea with Mama after your second late night. You didn't come; he brought you the biscuits anyway."),
    { time: 3 }
  ]
});

// Fallback ohne Seil: der verbundene Arm (Hook-ifIgnored und -returns, Tag 9–14)
scene("umb_wrist", {
  background: "@view",
  steps: [
    { flag: "umb_wrist_seen" }, { flag: "umb_viktor_wrist" },
    { when: AT("commons_kitchen"), text: "Breakfast at Mama's: coffee, fried plantain, and the radio. At the end of the bench Viktor is trying to shuffle a deck one-handed between mouthfuls, because his left wrist is strapped from the knuckles to halfway up the arm." },
    { when: NOT(AT("commons_kitchen")), bg: "commons_beach", text: "On the steps of bungalow five Viktor sits with a mug, his left wrist strapped from the knuckles to halfway up the arm, shuffling a deck with one hand and losing about a third of it." },
    { show: ["viktor", "tomi"] },
    SAY("ed", "\"He says he fell out of BED.\" Ed, delighted, to everyone. \"Our beds are a foot off the floor! I've fallen out of mine four times and I've never even bruised!\""),
    SAY("viktor", "\"Mm. Long way down.\""),
    SAY("tomi", "\"Ten coins says you can't riffle one-handed, my friend.\" [[tomi|The boy in the bandana]] doesn't play; he only holds the book. \"House is generous. House is me.\""),
    N("Viktor tries. Half the deck goes on the floor. He picks it up with the good hand, counts out ten Smug Coins without a word, and puts them in Tomi's palm."),
    FEEL("tomi", "viktor", 1, "Paid up without complaint"),
    LEARN("viktor_x_sprained_wrist"),
    NOTE("viktor", "Turned up in the second week with his left wrist strapped; says he fell out of bed. Lost ten coins to Tomi trying to shuffle one-handed."),
    { when: F("umb_rope_stood_up"), jump: "stood" },
    { when: F("umb_rope_yes"), jump: "stood" },
    { choice: [
      OPT("\"Fell out of bed. Sure.\"", [SAY("viktor", "\"Sure.\" He doesn't look up from the cards. That is the end of it.")]),
      { text: "Pick up the cards that went under the bench.", steps: [
        N("You fish the strays out from under the bench and square them on the step beside him."),
        SAY("viktor", "\"Mm.\" A nod at the deck, not at you. It is, you think, a thank-you."),
        AFF("viktor", 1, "Picked up the cards")] },
      { text: "Leave him to it.", steps: [N("You leave him to it. A one-handed shuffle follows you down the boardwalk, and another card hits the planks.")] }
    ] },
    { jump: "out" },
    { label: "stood" },
    N("When Tomi has gone, Viktor looks at you for the first time: a short, level look."),
    SAY("viktor", "\"Nine o'clock came.\" A pause. \"You didn't.\""),
    { choice: [
      OPT("\"I'm sorry. I should have been there.\"", [
        SAY("viktor", "\"Mm.\" He looks at the strapped wrist as if it belonged to somebody else. \"Yes.\""),
        AFF("viktor", -1, "Stood me up at the gorge")]),
      { text: "Say nothing.", steps: [
        N("You say nothing. He goes back to the cards, and so, in a way, does the morning."),
        AFF("viktor", -2, "Stood me up at the gorge")] }
    ] },
    { label: "out" },
    { time: 10 }
  ]
});

// Am Morgen nach der Nacht: eine Zeile Müdigkeit (Nachtregel)
scene("umb_tired", {
  steps: [
    // Seilnacht (TIRED hier) oder eine andere späte Nacht (BACK in 58-arc1-inside.js: Ruinen, Spülküche, Geisterwache)
    // umb_tired_h: Stunde der Rückkehr (BACK); umb_sock_n: wie oft Nathan den Sockensatz schon gesagt hat
    { run: (s) => { s.vars.umb_tired_day = 0; s.vars.umb_tired_x = s.vars.umb_tired_rope ? 1 : 0; s.vars.umb_tired_rope = 0;
      if (s.vars.umb_sock_n == null) s.vars.umb_sock_n = !s.vars.umb_tired_x && s.flags.umb_rope_held ? 1 : 0;
      if (s.vars.umb_tired_x || s.day % 2 === 0) s.vars.umb_sock_n++; } },
    { when: (s) => !!s.vars.umb_tired_x || s.day % 2 === 0, show: "nathan" },
    { when: (s) => !!s.vars.umb_tired_x, say: "nathan", text: "\"You look like a sock.\" Nathan, from the doorway, with real concern. \"A used one. Did you sleep on the BEACH?\"" },
    { when: (s) => !!s.vars.umb_tired_x, think: "My hands still smell of rope. I'll be yawning in everything today." },
    { when: (s) => !s.vars.umb_tired_x && s.day % 2 === 0 && s.vars.umb_sock_n <= 1, say: "nathan", text: "\"You look like a sock.\" Nathan, from the top of a heap of blanket. \"A sock somebody WORE.\"" },
    { when: (s) => !s.vars.umb_tired_x && s.day % 2 === 0 && s.vars.umb_sock_n === 2, say: "nathan", text: "\"You're the SOCK again!\" Nathan, from the top of a heap of blanket. He holds up two fingers. \"That's two. That's a PAIR.\"" },
    { when: (s) => !s.vars.umb_tired_x && s.day % 2 === 0 && s.vars.umb_sock_n > 2, say: "nathan", text: "Nathan looks at you for a while from the top of a heap of blanket. \"I'm not even going to say it,\" he says. \"You know what you look like.\"" },
    { when: (s) => !s.vars.umb_tired_x && s.day % 2 === 1, text: "Baylee puts a mug of coffee on your trunk without a word. Then, after some thought, a second one beside it." },
    { when: (s) => !s.vars.umb_tired_x && s.vars.umb_tired_h !== 1, think: "An hour and a bit of sleep. It feels like less, and it is going to feel like less all day." },
    { when: (s) => !s.vars.umb_tired_x && s.vars.umb_tired_h === 1 && !!s.flags.umbra_entered, think: "Not enough sleep. And my sweater smells of nine-year-old dust. And, very faintly, of marmalade." },
    { when: (s) => !s.vars.umb_tired_x && s.vars.umb_tired_h === 1 && !s.flags.umbra_entered, think: "Not enough sleep, and pine needles in both socks. Keeping watch is mostly standing." }
  ]
});

// ═══════════════ S14 · Lampenöl und Linse (silas_e1, q_lighthouse_lamp Schritt 1–3) ═══════════════
scene("umb_slip", {
  steps: [
    N("Among the slips on the cork wall, one is yellow and written in pencil in square, careful capitals:"),
    N("LAMP OIL & LENS · ASK MR. GRIEVE · THE LIGHT, AFTERNOONS · PAYS CASH, SAME DAY."),
    { choice: [
      { text: "Tear off a tab.", steps: [N("The tab comes away with MR. GRIEVE on it and a little pencil drawing of a lighthouse, quite good. You put it in your pocket.")] },
      { text: "Remember it and leave the tabs for somebody else.", steps: [N("You read it twice and leave the tabs where they are. There are seven. Nobody has taken one.")] }
    ] },
    { flag: "umb_lamp_slip" },
    NOTE("silas", "Has a job on the board: lamp oil and the lighthouse lens, afternoons. Pays cash the same day."),
    { time: 2 }
  ]
});

scene("umb_lamp", {
  background: "lighthouse",
  steps: [
    { show: "silas" },
    N("At the foot of the lighthouse [[silas|an old man in an oilskin]] is splicing a rope with his back to the wind. He looks at the sky before he looks at you, and then at the yellow tab in your hand."),
    { when: NF("met_silas"), say: "silas", text: "\"Grieve. Grounds, and the light.\" A pause that isn't unfriendly. \"You'll be the slip.\"" },
    { when: MT("silas"), say: "silas", text: "\"You'll be the slip.\" A pause that isn't unfriendly. \"Lens wants doing. Knee doesn't want the stair.\"" },
    MET("silas", "Mr. Grieve"),
    LEARN("silas_4"),
    N("He unlocks the door with a key from the ring at his belt, takes a can of paraffin and a bundle of rags off a hook inside, and puts both into your arms."),
    { bg: "lighthouse_lamp_room" },
    N("Up the iron stair, round and round, through the smell of brass polish and paraffin, until the stair stops at a great glass lens like a beehive made of ice, and the whole south of the island lies in the windows."),
    SAY("silas", "\"Rag, not your sleeve.\" He says it from the top step, already turning back down. \"Every prism. The back as well as the front. I'll be at the kettle.\""),
    N("And he goes. He doesn't stay to watch, and he doesn't say he'll come back to check."),
    { time: 60 },
    N("It takes an hour. The prisms nearest the window are easy. The ones at the back, against the wall, you have to reach round to, blind, wiping by feel, and nobody would ever see whether you did."),
    { choice: [
      { text: "Do the back as carefully as the front.", steps: [
        N("You do the back as carefully as the front. By the end your arm aches and the lens is so clean that when the sun comes round it throws a rainbow across the whole gallery."),
        { flag: "umb_lamp_honest" }] },
      { text: "Do the front properly. The back can wait.", steps: [
        N("You do the front until it shines, and give the back a lick and a promise. From the window, nobody could tell.")] }
    ] },
    { bg: "keeper_cottage" },
    N("In the keeper's cottage the kettle has boiled, and the tea he pours is the color of the boat shed."),
    SAY("silas", "\"All of it?\""),
    { when: F("umb_lamp_honest"), jump: "honest" },
    { choice: [
      OPT("\"The front. I skimped on the back.\"", [
        SAY("silas", "\"Then you'll do the back.\" He sounds, if anything, pleased. \"After your tea.\""),
        N("You do the back after your tea. It takes twenty minutes. Nobody checks that either."),
        { time: 20 },
        AFF("silas", 1, "Owned up and did the back")]),
      OPT("\"All of it.\"", [
        N("He looks at you for a moment, the way he looked at the sky outside. Then he drinks his tea."),
        SAY("silas", "\"Mm.\""),
        { flag: "umb_lied_silas" },
        AFF("silas", -1, "Said it was all done")])
    ] },
    { jump: "log" },
    { label: "honest" },
    ME("\"All of it. The back too.\""),
    SAY("silas", "\"Yes. I saw the rainbow.\" A nod, small and final. \"That'll hold.\""),
    AFF("silas", 1, "Did the job without being checked"),
    { label: "log" },
    N("While he sees to the stove you look along the shelf of logbooks: forty-odd years of weather, ships and wrecks in the same square hand, and below them older volumes, in older hands. One of the old spines is more worn than all the others."),
    { choice: [
      { text: "Ask before you touch it.", steps: [
        ME("\"May I?\""),
        SAY("silas", "\"Asking's half of it.\" He doesn't turn round. \"Go on.\""),
        AFF("silas", 1, "Asked first")] },
      { text: "Take it down.", steps: [
        N("You take it down. He hears it come off the shelf; you can tell by his back. He lets you.")] }
    ] },
    N("Most of a page is weather, in a big round hand that isn't his. Then, no bigger than the rest: Took off one man, N shore, eleven weeks ashore by his count. Would not let go of a sack of notebooks. Did not charge him."),
    N("On the wall over the shelf hangs a photograph: a boy of thirteen at the oars of a small boat, and in the stern a much thinner man wrapped in a blanket, with a shock of dark hair and heavy, bushy eyebrows."),
    LEARN("silas_x_log_north_shore"),
    { choice: [
      OPT("\"Is that you, at the oars?\"", [
        SAY("silas", "\"Thirteen.\" He looks at the photograph the way he looks at weather. \"My father did the writing. I did the rowing.\"")]),
      OPT("\"Who was he? The man in the blanket.\"", [
        SAY("silas", "\"A man we took off the north shore.\" A pause. \"He's done well since.\" That is all.")]),
      { text: "Put the log back exactly where it was.", steps: [
        N("You put it back exactly where it was, worn spine out. When you look round he is watching the shelf, not you, and he nods once.")] }
    ] },
    N("He counts the money out onto the table, coin by coin, and signs your slip with a pencil stub: S. GRIEVE, in the same square capitals."),
    { coins: 12 },
    SAY("silas", "\"Twelve. Counted.\" He pushes it across. \"Take the slip to the lady at the table if she wants her paperwork. The money's done.\""),
    SAY("silas", "\"There's locks up on the ridge want oiling. The men on the scaffold knock off at three; I go up after, and see what they've left open.\" A pause. \"Come an afternoon. Before five. Not after.\""),
    { flag: "umb_lamp_done" },
    { run: (s) => { s.vars.umb_lamp_day = s.day; } },
    NOTE("silas", "Paid twelve coins for polishing the lighthouse lens, same day, counted out. Goes up the ridge after the building crew knocks off at three; wants help oiling the locks there, before five."),
    { time: 30 }
  ]
});

// Teil 3: der Eisenring an der Leuchtturmtür und die Schlösser von Umbra House, von außen (c_m6_silas_keys, c_m6_no_damage)
scene("umb_locks", {
  background: "lighthouse",
  steps: [
    { show: "silas" },
    SAY("silas", "\"Ridge, then.\" He looks at the sky. \"Light's good till six. We'll be down by then.\""),
    N("Inside the lighthouse door, on its own hook, hangs a big iron ring: a dozen keys, old and dull, and two that are not."),
    N("One is brass, polished bright by handling, with a paper tag: 9. The other is not metal at all: a short black key of stone, square in section, that looks as if it would fit nothing made in the last thousand years."),
    N("Silas sees you looking and moves, without hurry, to stand between you and the ring."),
    SAY("silas", "\"Them's for the house on the ridge.\" He lifts the ring off its hook. \"The crew's got the outside. The inside's locked, and the locks are mine.\""),
    LEARN("silas_x_key_nine"),
    { choice: [
      OPT("\"What's the nine for?\"", [SAY("silas", "\"A room.\" Which is true, and all of it.")]),
      OPT("\"And the black one?\"", [SAY("silas", "\"Found it.\" Nothing else. He hangs a can of oil on his finger.")]),
      { text: "Reach for the ring.", steps: [
        N("You put a hand out. He doesn't snatch; he just turns, so that his shoulder is where the ring was, and your hand is touching oilskin."),
        SAY("silas", "\"No.\""),
        { flag: "umb_reached_ring" },
        AFF("silas", -1, "Reached for the keys")] },
      { text: "Pick up the oil can and wait.", steps: [
        N("You pick up the oil can and wait by the door. He looks at that, and at you, and puts the ring in his coat pocket."),
        AFF("silas", 1, "Carried the can and didn't ask")] }
    ] },
    { bg: "umbra_house" },
    { time: 50 },
    N("Up past the observatory, where the path says keep-off on a little enamel sign he walks past as if it were a tree, and on along the ridge through pine and then jungle."),
    { when: NF("umb_fence_seen"), text: "Umbra House from close to. Scaffolding up the whole south front, empty now: the crew's van has gone down the back track, and a cement mixer sits under a tarp. A builder's board: RIDGE PROPERTY · RESTORATION WORKS." },
    { when: NF("umb_fence_seen"), text: "On the old gate, the old notice: STRUCTURAL DAMAGE. But the roofline is dead straight. The walls are plumb. There is not one crack in the mortar, and nobody has touched the stone. The men have been sanding window frames." },
    { when: NF("umb_fence_seen"), text: "Round the side without scaffolding the windows are still boarded from outside, in neat rows. In an upstairs gap between two boards hangs a curtain. It is still tied back." },
    { when: F("umb_fence_seen"), text: "Umbra House again, from close to: the empty scaffold, the mixer under its tarp, the straight roof, the plumb walls, the curtain upstairs still tied back. It looks no more damaged with a groundskeeper beside you than it did without." },
    N("He tries the crew's new gate first, the steel one: shut, chained, fine. Then he walks past it to the old gate in the old fence, goes down on his good knee, a little stiffly, and works oil into the old black padlock and every link of the chain, slowly, the way you'd see to a horse."),
    N("He never once looks up at the house. He looks at his hands."),
    LEARN("silas_x_oils_umbra_locks"),
    { when: F("umb_rattled"), say: "silas", text: "\"Somebody had their hands on this gate a while back.\" Oil, wipe. \"Rattled it. Not my business.\"" },
    { when: F("umb_rattled"), choice: [
      OPT("\"That was me.\"", [
        SAY("silas", "\"Mm.\" As if he'd known all along, which he probably had. \"Don't.\""),
        { flag: "umb_owned_rattle" }, AFF("silas", 1, "Owned up to the padlock")]),
      OPT("\"Not me.\"", [
        N("He stops oiling for exactly as long as it takes to hear it. Then he goes on."),
        { flag: "umb_lied_silas" }, { flag: "umb_lied_silas_lock" }, AFF("silas", -1, "Lied about the padlock")]),
      { text: "Say nothing.", steps: [N("You say nothing. Oil, wipe. He doesn't ask twice.")] }
    ] },
    SAY("silas", "\"The boy in five.\" Oil, wipe, not looking up. \"With the rope. You go out with him?\""),
    { when: F("umb_rope_held"), choice: [
      OPT("\"Once.\"", [SAY("silas", "\"Mm.\" Nothing else. It sounds, for him, like approval of something."), AFF("silas", 1, "Told me straight about the boy")]),
      OPT("\"No.\"", [
        N("He hears it. You can see him hear it: the oil can stops, and then goes on, and he says nothing at all for a long time."),
        N("The chain shines. Somewhere down the ridge a bird says one thing over and over."),
        SAY("silas", "\"Tell him the north ridge is rotten after dark.\""),
        { flag: "umb_ridge_said" }, { flag: "umb_lied_silas" }, { flag: "umb_lied_silas_boy" }, AFF("silas", -1, "Lied about the boy")])
    ] },
    { when: NF("umb_rope_held"), choice: [
      OPT("\"No.\"", [SAY("silas", "\"Mm.\" It is true, and he seems to know it is.")]),
      OPT("\"Ask him.\"", [SAY("silas", "\"I might.\"")])
    ] },
    { when: NF("umb_ridge_said"), say: "silas", text: "\"Tell him the north ridge is rotten after dark.\" He wipes his hands on a rag. \"Tell anybody.\"" },
    LEARN("silas_7"),
    N("Then he gets up off the knee, puts the ring away, and walks back down the ridge without once looking over his shoulder at the house."),
    { time: 45 },
    { goto: "old_observatory", travel: 0 },
    N("At the observatory he stops, looks at the sky, and nods to you the way he nods to the weather when it does what he said it would."),
    SAY("silas", "\"Light's going.\" He turns for the town. \"Mind you're off the ridge when it does.\""),
    // S33-Schnittstelle (59-arc1-door.js): Silas als Ruderer nach Gull Rock, nur wer ihn nicht belogen und nicht nach dem Ring gegriffen hat
    { when: AND(NF("umb_lied_silas"), NF("umb_reached_ring")), say: "silas", text: "\"You carry a can without asking what's in it.\" Two steps on, without turning: \"I row out to Gull Rock some Sundays, when the sea's flat. Seals. There's room in the boat.\"" },
    WH(AND(NF("umb_lied_silas"), NF("umb_reached_ring")), { flag: "umb_silas_rows" }),
    WH(AND(NF("umb_lied_silas"), NF("umb_reached_ring")), NOTE("silas", "Rows out to Gull Rock some Sundays when the sea is flat, to see the seals; said there's room in the boat.")),
    { flag: "umb_locks_done" },
    NOTE("silas", "Keeps the Umbra House keys on an old iron ring inside the lighthouse door, apart from the ring on his belt: a brass key tagged 9, worn bright, and a key of black stone. Oils the locks on the ridge."),
    { time: 10 }
  ]
});

// ═══════════════ S15 · Decken in Lore (Tag 10, Mittwoch, 09:00) ═══════════════
scene("umb_lore_hint", {
  background: "commons_beach",   // Ed auf dem Steg vor Bungalow 5
  steps: [
    { show: "ed" },
    N("Ed is on the boardwalk outside bungalow five with two pencils behind each ear, looking at Viktor's window."),
    SAY("ed", "\"His bed's empty. AGAIN.\" Very cheerful about it. \"Lore's at nine. If Professor Ashdown asks, I'm going to say something. I don't know what yet. Something GOOD.\""),
    { when: WRIST, say: "ed", text: "\"He went to get his wrist looked at. Or that's what his note says. His note just says 'wrist'.\"" },
    { time: 3 }
  ]
});

// Glocke um 08:40 (wie umb_lore_bell an Tag 3 in 56-arc1-closed.js): hingehen oder schwänzen
const NEAR_HALL = (s) => ["quad", "clock_tower", "library", "lecture_hall", "faculty_wing", "classroom"].indexOf(s.location) >= 0;
scene("umb_lore10_bell", {
  steps: [
    { think: "Twenty to nine, Wednesday: the bell from up the hill. Lore and History at nine, in the Lecture Hall." },
    { choice: [
      { text: "Go up to the Lecture Hall.", steps: [
        N("Up the path, past the lamp posts, in at the tall doors with the rest of the first year."),
        { run: (s) => { s.minutes = Math.max(HM(8, 55), s.minutes + (NEAR_HALL(s) ? 2 : 8)); s.location = "lecture_hall"; } },
        { scene: "umb_cover" }] },
      { text: "Skip it this week.", steps: [{ think: "One week without the Cuteness Wars. They'll still be cute next Wednesday." }] }
    ] }
  ]
});
scene("umb_cover", {
  background: "lecture_hall",
  steps: [
    { run: (s) => { s.location = "lecture_hall"; if (s.minutes < HM(9)) s.minutes = HM(9); } },
    { mapTo: ["campus_core__1", 12, 14] },
    N("Lore and History, second week. The Lecture Hall smells of floor polish and old projector, and the first years sit in the same seats as last Wednesday, because people do."),
    { show: "ed" },
    N("You end up near the back beside Ed, who has saved the seat on his other side with his hat. The seat stays empty."),
    N("A stack of handouts comes along the rows. READING FOR WEEK TWO, it says at the top, and under that, typed small: compiled by Imogen Ashdown. Somebody in front of you has already drawn a volcano on theirs."),
    { flag: "ashdown_first_name" },
    { show: "ashdown" },
    { when: NF("met_ashdown"), text: "At the lectern [[ashdown|the professor in the field vest]] has a pencil through the knot of her hair and the list in her hand." },
    MET("ashdown", "Prof. Ashdown"),
    SAY("ashdown", "\"Register. Quickly. We have eleven centuries to cover and I have promised to stop at half past ten.\""),
    N("Names, in her brisk, dry voice, and here, here, here. Then:"),
    SAY("ashdown", "\"Mr. Hale?\""),
    N("Silence from the empty seat. Beside you, Ed takes the kind of breath people take before jumping into cold water."),
    { choice: [
      { text: "\"He's walking the ruins field for your class, Professor.\"", when: F("umb_rope_held"), steps: [
        ME("\"He's walking the ruins field for your class, Professor.\""),
        N("It is half true. You know which half."),
        N("Professor Ashdown looks at you over the list, a pause too long for a register."),
        SAY("ashdown", "\"Is he.\""),
        N("Then she ticks something, without saying what, and reads the next name."),
        { flag: "umb_covered_viktor" }] },
      { text: "\"Infirmary, Professor. His wrist.\"", when: WRIST, steps: [
        ME("\"Infirmary, Professor. His wrist.\""),
        SAY("ashdown", "\"Then he's excused.\" Brisk, at once. Her pencil moves. \"Thank you, Mr. Vance.\""),
        N("It is true, which makes it the easiest thing you have said all week."),
        { flag: "umb_covered_viktor" }, { flag: "umb_covered_wrist" }] },
      { text: "Say nothing.", steps: [
        N("You say nothing. Ed says everything."),
        SAY("ed", "\"He's ASLEEP! He was out till fou—\"", { when: NOT(WRIST) }),
        SAY("ed", "\"He's at the INFIRMARY! He fell out of b— he fell. Over. Down. He fell.\"", { when: WRIST }),
        N("He hears himself about a syllable too late. The whole hall turns to look at the hat."),
        SAY("ashdown", "\"Thank you, Mr. Venture.\" She makes a mark that is clearly not a tick, and moves on.")], goto: "lecture" }
    ] },
    LEARN("rowan_x_covered_viktor"),
    TELL("ashdown", "rowan_x_covered_viktor"), TELL("ed", "rowan_x_covered_viktor"), TELL("viktor", "rowan_x_covered_viktor"),
    N("Ed looks at you sideways with enormous, silent admiration, and mouths something that is probably WOW and might be COWBOY."),
    { label: "lecture" },
    SAY("ashdown", "\"The surface mosaics are decorative. Probably.\" A slide: a field of small square tiles under grass. \"That's the published view, and it's the one in the exam.\""),
    N("For an hour and a half she reads the Founder's episodes in the voice of a warranty, and twice, when she forgets herself, she talks about the tile-makers as if she'd liked them."),
    { time: 85 },
    { when: F("umb_covered_viktor"), text: "On the way out Ed walks you all the way to the fountain, telling you what you did, twice: once excitedly, and once in order." },
    WH(F("umb_covered_viktor"), AFF("viktor", 2, "Covered for me with her")),
    TRUST,
    { when: NF("umb_covered_viktor"), text: "On the way out Ed walks beside you with his hat over his face. \"I said SLEEPING,\" he says from under it. \"Why did I say sleeping?\"" },
    { run: (s) => { if (s.minutes < HM(10, 30)) s.minutes = HM(10, 30); } },
    { goto: "quad" },
    { run: (s) => { s.location = "quad"; s.minutes = Math.max(s.minutes, HM(10, 31)); } },
    { mapTo: ["campus_core", 15, 14] }
  ]
});

// Einladung zum Tagebuch, sobald viktor_trust steht (S15-Fortsetzung „Ed says you covered.“; nach S16 direkt dort)
scene("umb_invite", {
  background: "@view",
  steps: [
    { flag: "umb_journal_invite" },
    { run: (s) => { let d = s.day + 1; if (WRIST(s) && d < 20) d = 20; s.vars.umb_journal_day = JDAY(d); } },
    { when: AT("tide_pools", "beach_cove"), jump: "blowhole" },
    { show: "viktor", bg: "commons_beach" },   // an der Reihe
    N("Viktor comes along the row with his boots in his hand and stops by you, not quite facing you, the way he stops by a view."),
    { jump: "say" },
    { label: "blowhole" },
    N("Past the tide pools Ed is explaining the blowhole to Tomi, Trixie and the sea. On the third explanation the rock goes WHOOM and soaks everybody standing where he told them to stand."),
    { show: "viktor" },
    N("Viktor, who was standing exactly where he wasn't told to, is perfectly dry. On his way past he stops beside you."),
    { label: "say" },
    SAY("viktor", "\"Ed says you covered.\"", { when: F("umb_covered_viktor") }),
    SAY("viktor", "\"Twice. Once in order.\"", { when: F("umb_covered_viktor") }),
    SAY("viktor", "\"You held the lamp.\"", { when: AND(F("umb_ruins_night"), NF("umb_covered_viktor")) }),
    SAY("viktor", "\"You keep quiet well.\"", { when: AND(NF("umb_ruins_night"), NF("umb_covered_viktor")) }),
    N("A pause, measured out like rope."),
    SAY("viktor", (s) => "\"" + (s.vars.umb_journal_day === s.day + 1 ? "Tomorrow" : DAYNAME(s.vars.umb_journal_day)) + ". Dusk. The falls.\" A glance up the trail. \"The ledge over the water. You know it.\""),
    { when: NOT(WRIST), text: "And then he walks on, as if he'd said something about the tide." },
    { when: WRIST, text: "He walks on, the strapped wrist held against his chest, as if he'd said something about the tide." },
    NOTE("viktor", "Asked Rowan to the ledge over Tarleinn's Falls at dusk."),
    { time: 3 }
  ]
});

// ═══════════════ S16 · Der zweite Gang (Tag 9–14, Nacht, Riff unter dem Cliff Path) ═══════════════
// Himmel und Regen über dem Riff (systems/weather.js); der Mond geht an diesen Abenden erst spät auf (systems/moon.js)
const WXAT = (s, m) => { try { return STORY.weather.at(s.day, s.minutes + m); } catch (e) { return "clear"; } };
const SKY = (s) => WXAT(s, 0) === "clear";
const DRYFOR = (s, len) => { for (let m = 0; m <= len && s.minutes + m < 1440; m += 60) if (["rain", "storm"].indexOf(WXAT(s, m)) >= 0) return false; return true; };
scene("umb_second_walk", {
  background: "commons_beach",   // Viktor kommt auf den Steg (nur in den Commons)
  steps: [
    { run: (s) => { s.vars.umb_walk_day = s.day; } },
    { show: "viktor" },
    N("After supper Viktor comes out onto the boardwalk with his boots on, no rope, and a little shuttered lamp hooked to his belt. He looks at the tide, then at you, and nods once toward the west. Then he walks."),
    { choice: [
      { text: "Go with him.", goto: "walk" },
      { text: "Not tonight.", steps: [
        N("You shake your head. He nods as if you'd told him the time, and goes on alone, and the dark at the end of the row takes him."),
        { end: true }] }
    ] },
    { label: "walk" },
    { bg: "cliff_path" },
    { time: 40 },
    N("Along under Spectral Tower, onto the cliff path, and then down by iron rungs to where the tide has gone out and left the reef standing in the dark like a floor somebody forgot to finish. Viktor opens the lamp to a slit and hangs it low."),
    { bg: "reef" },
    { when: SKY, text: "He doesn't talk. You walk the reef behind him, stepping where he steps. The pools hold the stars, and small things that move when your shadow goes over them." },
    { when: NOT(SKY), text: "He doesn't talk. You walk the reef behind him, stepping where he steps. The lamp finds the pools one at a time, and small things that move when your shadow goes over them." },
    N("Once he stops, takes the folded official map out of his jacket, holds it to the lamp, and puts his finger on the line of the reef. Then he points along the real one. They do not agree by about a hundred meters."),
    SAY("viktor", "\"They drew it from the boat.\" He folds the map away. \"You can't draw a reef from a boat.\""),
    LEARN("viktor_x_reef_map"),
    SAY("viktor", "\"The Sealstone Steps, fifty-nine.\" Flat, to the sea. \"Four sisters on a reef like this at low water, gathering mussels. Three came back with full baskets. The fourth basket came back too. Full.\""),
    SAY("viktor", "\"Nobody ever settled whose hands had filled it.\""),
    { choice: [
      { text: "Walk on beside him. Say nothing.", steps: [
        N("You walk on beside him and say nothing. It turns out to be easy. The reef goes on, and the sea breathes at the edge of it, and after a while you stop noticing that nobody is talking."),
        AFF("viktor", 2, "Walked the reef without talking"),
        { flag: "umb_second_walk" }] },
      OPT("\"Show me where your map has it right.\"", [
        N("He looks at you, the bearing look. Then he unfolds his own map, the hand-drawn one, and shows you, in the slit of light, a hundred meters of reef in tiny exact pencil."),
        SAY("viktor", "\"There. And there.\" A pause. \"Nobody's asked to see it.\""),
        AFF("viktor", 2, "Asked to see the route"),
        { flag: "umb_second_walk" }]),
      OPT("\"Who are you looking for, Viktor?\"", [
        N("The silence that comes back is a different kind of silence."),
        SAY("viktor", "\"Tide's turning.\" It isn't, quite. \"We should go back.\""),
        AFF("viktor", -1, "Asked who I'm looking for"),
        MISSTEP,
        { flag: "umb_walk_early" }])
    ] },
    { when: F("umb_walk_early"), jump: "early" },
    { time: 90 },
    { bg: "cliff_path" },
    N("You come back up the rungs with the tide behind you, wet to the knee and somehow not cold. At the top he stops and looks at the reef, gone under again as if it had never been there."),
    TRUST,
    { when: F("viktor_trust"), jump: "trusted" },
    SAY("viktor", "\"Mm.\" It is a good mm, as they go."),
    { jump: "home" },
    { label: "trusted" },
    { flag: "umb_journal_invite" },
    { run: (s) => { let d = s.day + 1; if (WRIST(s) && d < 20) d = 20; s.vars.umb_journal_day = JDAY(d); } },
    SAY("viktor", (s) => "\"Twice now.\" He says it to the sea, as if counting planks. \"" + (s.vars.umb_journal_day === s.day + 1 ? "Tomorrow" : DAYNAME(s.vars.umb_journal_day)) + ". Dusk. The falls. The ledge over the water.\""),
    NOTE("viktor", "Asked Rowan to the ledge over Tarleinn's Falls at dusk, after the reef walk."),
    { label: "home" },
    { bg: "commons_beach" },
    N("You get back to the row at twenty to twelve, with sand in places sand has no business being. Viktor peels off at bungalow five without a word, and a moment later his window is dark."),
    RETURN(HM(23, 40)),
    { goto: "commons_room", travel: 0 },
    { scene: "sleep" },
    { end: true },
    { label: "early" },
    { time: 30 },
    { bg: "cliff_path" },
    N("He walks you back up the rungs in silence and peels off at the top of the cliff path, toward the campsite, not toward the row."),
    { choice: [
      { text: "Go home.", steps: [N("You go home. The row is still awake, porch lamps and a radio, and it feels strange to be back so early.")] },
      { text: "Follow him, at a distance.", steps: [
        N("You give him a hundred paces and follow. At the first bend he is standing in the middle of the path, waiting, facing you."),
        SAY("viktor", "\"Don't.\" That's all. He doesn't need anything else."),
        { run: (s) => { s.vars.umb_followed = V(s, "umb_followed") + 1; } },
        AFF("viktor", -2, "Followed me")] }
    ] },
    { goto: "commons_beach", travel: 15 }
  ]
});

// ═══════════════ S17 · Das Tagebuch (ab vars.umb_journal_day, Dämmerung, Felssims über dem Wasserfall) ═══════════════
const HAS_FIND = (s) => (s.flags.umb_courier_index && !s.flags.umb_viktor_has_courier) || (s.flags.umb_ferry_stub && !s.flags.umb_viktor_has_stub) || (s.flags.umb_yearbook_copied && !s.flags.umb_viktor_has_yearbook);
scene("umb_journal", {
  background: "waterfall",
  steps: [
    { flag: "viktor_journal_seen" },
    { run: (s) => { s.location = "waterfall"; } },
    N("The falls at dusk. The noise wipes your head clean. Up the wet path at the side, where the water goes over the black lip, there is a ledge of rock just wide enough for two people who don't need much room."),
    { show: "viktor" },
    N("Viktor is there with a camp stove going in the lee of a boulder. The kettle on it is the size of a fist. He pours two cups without asking whether you want one, and you do."),
    SAY("viktor", "\"You held the rope. You didn't ask.\"", { when: F("umb_rope_held") }),
    SAY("viktor", "\"You held the lamp. You didn't ask.\"", { when: AND(NF("umb_rope_held"), F("umb_ruins_night")) }),
    SAY("viktor", "\"You kept quiet when it counted.\"", { when: AND(NF("umb_rope_held"), NF("umb_ruins_night")) }),
    SAY("viktor", "\"So I'll tell you one thing. And you'll tell me one.\""),
    N("He looks at the water going over the edge for a while. Then he touches the field jacket he always wears like something borrowed, and the brass compass at his belt."),
    SAY("viktor", "\"It was my father's.\" Both, he means. \"It came in a parcel three years ago. No letter. No return address.\""),
    LEARN("viktor_6", "viktor_x_parcel"),
    N("He reaches into the jacket and takes out something wrapped in oilcloth. He unwraps it the way you'd unwrap a bandage."),
    N("A field journal, A. HALE embossed on the cover, crammed with sketches of tile patterns and a small exact handwriting. He opens it at the back. The binding thread hangs loose."),
    N("Twelve leaves have been taken out along the gutter: not ripped; removed, carefully, by someone who then closed the book and left the stubs."),
    N("The last line that's left reads: Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures."),
    LEARN("viktor_7", "viktor_x_journal_twelve_pages"),
    { choice: [
      OPT("\"Imogen. That's Professor Ashdown's first name.\"", { when: IMOGEN, steps: [
        SAY("viktor", "\"Yes.\""),
        N("A long pause. The falls fill it."),
        SAY("viktor", "\"His graduate student. She kept the time. She held the line.\" Flat. \"Whatever either of those means.\""),
        AFF("viktor", 1, "Knew whose name it was"),
        LEARN("viktor_x_imogen_line")] }),
      OPT("\"What does 'not pictures' mean?\"", [
        SAY("viktor", "\"He thought the mosaics were writing. A script.\" He runs a thumb down a page of squares. \"Not pictures. Words.\""),
        SAY("viktor", "He closes the book. \"Every archaeologist wants to be the one who reads the wall.\""),
        LEARN("viktor_x_script_theory")]),
      OPT("\"I'm sorry.\"", [
        SAY("viktor", "\"Mm.\""),
        N("He takes it, the way you take a cup somebody holds out. He doesn't put it down again straight away."),
        AFF("viktor", 1, "Said sorry and meant it")])
    ] },
    SAY("viktor", "\"Aleksander Hale. Professor of archaeology.\" The first time he has said the name all the way through, you think, in a long time. \"Housemaster of a house on this island. The one they shut for structural damage, and are now putting scaffolding up.\""),
    SAY("viktor", "\"The letter said cave collapse. Authorized survey in the lava tubes. Him and eight of his students. Thursday, the thirteenth of October, nine years ago.\" A pause. \"I was twelve. No bodies. My mother signed something.\""),
    LEARN("viktor_x_father_aleksander", "viktor_x_cave_collapse_letter", "viktor_8"),
    { think: "Hale. Viktor Hale. He came to this island under the one name nobody here wants to say out loud." },
    SAY("viktor", "\"I came under my own name. To see who'd flinch.\" He holds up three fingers, one at a time. \"The Chancellor, reading it off a list. Your professor of lore. The keeper.\""),
    SAY("viktor", "\"He didn't flinch at the name. He looked at my walk.\""),
    LEARN("viktor_x_flinch_list"),
    { when: HAS_FIND, jump: "finds" },
    { jump: "trade" },
    { label: "finds" },
    { think: "I've got something he hasn't." },
    { label: "find_more" },
    { choice: [
      OPT("\"The school paper had the survey. It never had a collapse.\"", { when: AND(F("umb_courier_index"), NF("umb_viktor_has_courier")), steps: [
        N("You tell him: the bound Courier in the library, four issues cut out at the fold, and the index that still lists their headlines. Umbra survey party delayed by weather. And for the rest of that autumn, a play, a lost cat, a new boiler. No accident. Not a line."),
        N("Viktor goes very still. Not the stillness of not caring: the other kind."),
        SAY("viktor", "\"Nine people under a mountain, and the school paper ran a lost cat.\""),
        N("He takes the pencil from behind his ear and writes two words on the inside of the cover, in small exact capitals, under his father's name: NO COLLAPSE. His hand is quite steady. It takes him a long time."),
        AFF("viktor", 3, "Brought me a word I didn't have"),
        { flag: "umb_viktor_has_courier" }], goto: "find_more" }),
      OPT("\"There's a ferry ticket in the pawnshop. Saturday the fifteenth of October. Nine years back.\"", { when: AND(F("umb_ferry_stub"), NF("umb_viktor_has_stub")), steps: [
        SAY("viktor", "\"Saturday the fifteenth.\" He looks at the journal, at the date he knows by heart. \"Two days.\""),
        SAY("viktor", "\"Two days after, somebody needed the fare in a hurry.\""),
        AFF("viktor", 2, "Brought me a date"),
        { flag: "umb_viktor_has_stub" }], goto: "find_more" }),
      OPT("\"I copied the caption from the yearbook. Volume three.\"", { when: AND(F("umb_yearbook_copied"), NF("umb_viktor_has_yearbook")), steps: [
        SAY("viktor", "\"I found it the first night.\" Not unkind. \"Somebody got there with a blade before me. Nine years before me.\""),
        SAY("viktor", "\"You put it back the way you found it. A finger's width out. I checked.\"", { when: F("umb_yearbook_exact") }),
        WH(F("umb_yearbook_exact"), AFF("viktor", 1, "Put the yearbook back as it was")),
        { flag: "umb_viktor_has_yearbook" }], goto: "find_more" }),
      { text: "That's all I've got.", steps: [] }
    ] },
    { label: "trade" },
    SAY("viktor", "\"Your turn.\" He refills your cup. \"One thing.\""),
    { choice: [
      OPT("\"I'm the Wildcard. Last seat of the year.\"", { when: (s) => !HEARD(s, "viktor", "rowan_x_wildcard"), steps: [
        SAY("viktor", "\"Mm. The one they brought in late.\" He considers it like a route. \"Last in sees the room best.\""),
        TELL("viktor", "rowan_x_wildcard"), AFF("viktor", 2, "Traded a secret")] }),
      OPT("\"My hands shake at a real table. Every time.\"", { when: (s) => !HEARD(s, "viktor", "rowan_x_hands_shake"), steps: [
        SAY("viktor", "\"They didn't on the rope.\""),
        N("It hadn't occurred to you. It occurs to you now."),
        TELL("viktor", "rowan_x_hands_shake"), AFF("viktor", 2, "Traded a secret")] }),
      OPT("\"Online I'm Best_Tarleinn. Top ten.\"", { when: (s) => !HEARD(s, "viktor", "rowan_x_online_handle"), steps: [
        SAY("viktor", "\"Tarleinn.\" He looks, briefly, at the water coming over the lip. \"Then you're named after the falls. Or they're named after you.\""),
        TELL("viktor", "rowan_x_online_handle"), AFF("viktor", 2, "Traded a secret")] }),
      OPT("\"I'm scared they'll send me home to the laundromat. That I only ever belonged on a phone.\"", { when: (s) => !HEARD(s, "viktor", "rowan_fear"), steps: [
        SAY("viktor", "\"Mm.\" He takes his time. \"I was scared they'd send me home before I'd seen the house.\" A pause. \"Neither of us is home yet.\""),
        TELL("viktor", "rowan_fear"), AFF("viktor", 2, "Traded a secret")] }),
      OPT("\"I don't have one worth trading.\"", [
        SAY("viktor", "\"Then you owe me one.\" He doesn't seem to mind. He seems, if anything, to like the idea of being owed."),
        { flag: "umb_owes_secret" }])
    ] },
    N("He wraps the journal again in its oilcloth, corner over corner, and puts it back inside the jacket, over his heart, where it obviously lives."),
    SAY("viktor", "\"Don't show anyone. Don't tell anyone.\" He says it to the falls. \"Not Ed. Ed would go up there with a flashlight and a song. Not Leona. She'd make it a case.\""),
    { choice: [
      OPT("\"I won't.\"", [SAY("viktor", "\"Mm.\""), { flag: "umb_journal_promise" }]),
      OPT("\"Leona could help, though.\"", [
        SAY("viktor", "\"No.\" Not loud. The water is louder. \"Not yet. If ever, I'll ask her.\""),
        { flag: "umb_journal_promise" }])
    ] },
    N("You drink the rest of the coffee as the light goes. Neither of you says anything else, and it isn't awkward. Down below, the pool turns from green to black."),
    NOTE("viktor", "His father was Professor Aleksander Hale, housemaster of Umbra House; the Academy wrote it was a cave collapse, him and eight students. Carries his father's journal, twelve pages taken out. Asked Rowan to tell no one."),
    { time: 75 }
  ]
});
// Verpasst: am Morgen danach ein kurzer Hinweis
scene("umb_journal_nudge", {
  background: "commons_beach",   // auf dem Steg
  steps: [
    { flag: "umb_journal_nudged" },
    { show: "viktor" },
    N("Viktor passes you on the boardwalk without stopping."),
    SAY("viktor", "\"Dusk. The falls.\" Not a reproach; a timetable. \"Till I'm not.\""),
    { time: 2 }
  ]
});

// ═══════════════ S18 · Die Leichenschau am Tischende (Hook h_case_table) ═══════════════
const INQ_DAY = (s) => s.day >= 3 && s.day <= 20 && [0, 2, 4].indexOf(DOW(s)) >= 0 && [5, 8, 10, 18].indexOf(s.day) < 0;
const INQ_OPEN = (s) => INQ_DAY(s) && T(HM(19, 30), HM(21))(s) && CUT(s);
scene("umb_inquest", {
  background: "commons_kitchen",
  steps: [
    { run: (s) => { s.location = "commons_kitchen"; } },
    { show: ["viktor", "leona"] },
    { when: (s) => V(s, "umb_inq_day") === s.day, jump: "same" },
    { run: (s) => { s.vars.umb_inq_day = s.day; s.vars.umb_inq_n = V(s, "umb_inq_n") + 1; } },
    { when: (s) => V(s, "umb_inq_n") > 1, jump: "later" },
    N("Supper is over. At the far end of Mama's long table, past the empty bowls, [[viktor|the man with the compass]] and [[leona|the girl with the satchel]] sit opposite each other with a salt cellar between them like a chess clock."),
    SAY("viktor", "\"The Pennick Strand. One line of footprints out to the rock. None back.\" Flat as a weather report."),
    SAY("leona", "\"And the novel of it gave him a twin.\" Mild. \"Knox's tenth rule. Twin brothers may not appear unless we have been duly prepared for them.\""),
    N("Neither looks up when you sit down. Leona moves the salt to make room."),
    MET("leona", "Leona"), MET("viktor", "Viktor Hale"),
    LEARN("leona_x_viktor_cases"),
    { jump: "choose" },
    { label: "later" },
    N("The end of Mama's long table again. Down the bench somebody has started calling it the inquest, and Leona has not corrected them."),
    { when: (s) => s.day % 2 === 0, say: "viktor", text: "\"The Dunmarrick lock, fifty-two. A barge came through at midnight with its lamps lit. Nobody aboard. The kettle on the stove was still warm.\"" },
    { when: (s) => s.day % 2 === 0, say: "leona", text: "\"The novel made it a ghost ship.\" Mild. \"Knox's second rule: no supernatural agencies. The kettle was the clue, and the author threw it away.\"" },
    { when: (s) => s.day % 2 === 1, say: "viktor", text: "\"The Wexley harbor clocks, seventy-nine. Every clock in the harbor office stopped at ten past four. Except one. Its owner was in the water by morning.\"" },
    { when: (s) => s.day % 2 === 1, say: "leona", text: "\"And in the novel of it, the owner had a twin.\" She sounds personally let down. \"Again.\"" },
    N("Leona moves the salt. You sit."),
    { label: "choose" },
    { choice: [
      { text: "Put the Umbra House case on the table.", when: AND(UMBRA_SEEN, NF("umb_inquest_public")), steps: [
        ME("\"I've got one. A house on the north ridge, shut nine years for structural damage. This term there's scaffolding on it.\""),
        { when: F("umb_fence_seen"), say: "rowan", text: "\"Except the roof's straight as a rule, the walls are plumb, and the men up the scaffold are sanding and painting. Nobody's mending anything.\"" },
        { when: AND(NF("umb_fence_seen"), (s) => KNOWS(s, "baylee_x_roof_straight")), say: "rowan", text: "\"Except Baylee looked at it from the Quad and said the roof's straight. His words: damage sags.\"" },
        { when: F("umb_yearbook_seen"), say: "rowan", text: "\"And in the library somebody's cut its students out of the yearbook with a blade.\"" },
        N("Leona's mildness goes flat and exact, like a form being filled in."),
        { when: NF("umb_fence_leona"), ...SAY("leona", "\"A building closed for damage that shows none, and opened again with a paintbrush.\" She almost smiles. \"Knox would call that a clue the reader was meant to see.\"") },
        { when: F("umb_fence_leona"), ...SAY("leona", "\"I've stood in front of it with him.\" To Viktor. \"Knox's eighth rule: every clue must be shown to the reader.\" She almost smiles. \"They forgot to hide the roof.\"") },
        N("Viktor puts his cup down. When he speaks, it is very quickly, for him."),
        SAY("viktor", "\"The Harrowdale schoolhouse. Seventy-one. Shut after a tremor, everybody out. Six weeks later the roof came in on a Sunday, with nobody under it. Damage is damage. Sometimes it waits.\""),
        N("There is a pause, the length of a salt cellar."),
        SAY("leona", (s) => "\"That isn't how the Harrowdale case goes.\" Mild, even, quite certain. \"You told it right " + (s.day < 8 ? "the first time" : "last week") + ". In your version the caretaker was under the roof, and the roof had help.\""),
        N("Viktor looks at her for a second as if she were a cliff he had misjudged. Then he gets up, takes his cup to Mama's sink, washes it, and goes out without a word."),
        LEARN("leona_x_noticed_viktor_lie"),
        WH(F("umb_fence_seen"), TELL("leona", "rowan_x_umbra_fence")),
        AFF("leona", 1, "Brought a real case"),
        WH(F("viktor_trust"), AFF("viktor", -1, "Put the house on the table")),
        WH(NF("viktor_trust"), AFF("viktor", -2, "Put the house on the table")),
        WH(NF("viktor_trust"), MISSTEP),
        { flag: "umb_inquest_public" },
        SAY("leona", "\"Interesting.\" She writes nothing down, which, with Leona, is the same as underlining it."),
        NOTE("leona", "At the inquest table she caught Viktor telling the Harrowdale case wrong, the day Umbra House came up.")] },
      { text: "Bring another case.", goto: "other" },
      { text: "Keep the Umbra House thing for Viktor. Later, on his porch.", when: AND(UMBRA_SEEN, F("umb_rope_held"), NF("umb_inquest_private"), NF("umb_inquest_public")), steps: [
        N("You let the case go round the table without you. Later, when the inquest breaks up, you catch Viktor on the steps of bungalow five and tell him there, low, what you've noticed about the house on the ridge."),
        { when: F("umb_fence_seen"), text: "The straight roof, the plumb walls, the scaffolding where nothing needs mending, only painting." },
        { when: AND(NF("umb_fence_seen"), (s) => KNOWS(s, "baylee_x_roof_straight")), text: "Baylee's roof, straight as wire. Damage sags." },
        { when: F("umb_yearbook_seen"), text: "And the yearbook, with its faces cut out." },
        SAY("viktor", "\"Mm.\" He listens to all of it without looking at you. \"I've seen it.\""),
        SAY("viktor", "\"Not at the table.\" A pause. \"Good.\""),
        AFF("viktor", 1, "Told me privately, not at the table"),
        { flag: "umb_inquest_private" }, TRUST] },
      { text: "Just listen.", steps: [
        N("You listen. Viktor tells it flat; Leona takes it apart gently, rule by rule, and puts it back together better than it was. Nobody asks you for anything, and you could sit here till the lamps go out."),
        AFF("leona", 1, "Listened properly")] }
    ] },
    { jump: "out" },
    { label: "other" },
    { choice: [
      OPT("\"Eleven fire exits in the Lecture Hall building. The plan by the door says nine.\"", { when: (s) => KNOWS(s, "leona_x_fire_exits"), steps: [
        SAY("leona", "\"That one's mine.\" A pause, and then, by a single degree, warmer. \"You remembered.\""),
        SAY("viktor", "\"Two exits nobody drew.\" He considers the salt. \"That's two doors somebody wanted forgotten. Or two they forgot.\""),
        AFF("leona", 1, "Remembered my eleven exits"), AFF("viktor", 1, "Brought a real one"),
        { flag: "umb_inquest_other" }]}),
      OPT("\"The clock tower runs fast all week. Somebody sets it back every Sunday morning.\"", [
        SAY("leona", "\"That isn't a case.\" Mild. \"That's maintenance.\""),
        SAY("viktor", "\"It's a case if somebody wanted it fast.\""),
        N("Leona looks at him, and for a moment the two of them agree in silence, which is apparently what they do instead of laughing."),
        AFF("leona", 1, "Brought a small real puzzle"), AFF("viktor", 1, "Brought a real one"),
        { flag: "umb_inquest_other" }]),
      OPT("\"Actually, I'll listen this time.\"", [N("Leona moves the salt back. Viktor starts another one.")])
    ] },
    { jump: "out" },
    { label: "same" },
    N("The inquest is still sitting: two cups, one salt cellar, a case being taken apart. Leona moves the salt for you without looking up."),
    { label: "out" },
    { time: 40 }
  ]
});

// ═══════════════ S19 · Field Section (Tag 13, Bibel field_section_1, ashdown_e1) ═══════════════
scene("umb_field", {
  background: "main_gate",
  steps: [
    { flag: "umb_field_done" }, { flag: "field_section_1_done" },
    { run: (s) => { s.location = "main_gate"; if (s.minutes < HM(11)) s.minutes = HM(11); } },
    { show: "ashdown" },
    N("Eleven o'clock at the main gate. Professor Ashdown has a clipboard, a hat with a chin strap, and a canvas satchel of trowels she clearly has no intention of letting anybody use."),
    MET("ashdown", "Prof. Ashdown"),
    N((s) => "The sign-up sheet on her clipboard is headed FIELD SECTION I · LEADER: PROF. IMOGEN ASHDOWN, and below it there are " + (s.flags.talk_ashdown_field ? "five" : "four") + " names."),
    { flag: "ashdown_first_name" },
    { show: ["pippa", "noor"] },
    N("[[pippa|A girl with a camera]] is already photographing the gate. [[noor|A girl with a rulebook]] is reading the rules on the back of the sign-up sheet. [[felix|A second-year with paint on his jaw]] has a sketchbook under one arm and a scarf he will regret by noon."),
    { when: NF("talk_ashdown_field"), say: "ashdown", text: "\"Not on my list.\" A look at your boots. \"Boots, water, hat? Then you are now.\" The pencil moves." },
    SAY("ashdown", "\"The rule today is simple. We look, we draw, we take nothing and we move nothing. And we stay on the path.\""),
    LEARN("ashdown_dislike_5"),
    SAY("ashdown", "\"Register.\" Names, quickly. \"Mr. Okoro. Miss Al-Sayed. Miss Lund. Mr. Vance.\" A pause too small to measure, unless you were measuring. \"Mr. Hale.\""),
    { show: "viktor" },
    N("Viktor has come up the road last, as if he happened to be passing in boots. She ticks him without looking up. She looked up for everyone else."),
    { when: WRIST, text: "His left wrist is still strapped. She looks at it, once, when she thinks nobody sees, and then very hard at her clipboard." },
    LEARN("ashdown_8"),
    MET("viktor", "Viktor Hale"),
    // Tavita an der Pförtnerloge, wenn er Rowan nach der Hängebrücke etwas aufgeschrieben hat oder belogen wurde (S13)
    { when: OR(F("umb_tavita_wrote"), F("umb_lied_tavita")), show: "tavita" },
    { when: OR(F("umb_tavita_wrote"), F("umb_lied_tavita")), text: "Under the arch [[tavita|the Head Proctor]] leans out of the porter's lodge with the sign-out book and ticks the section through, one name at a time." },
    WH(F("umb_tavita_wrote"), SAY("tavita", "\"Bridge, bro?\" He checks the sky, then your boots. \"Daylight. Good. You're on my list as a daylight man now.\"")),
    WH(AND(F("umb_lied_tavita"), NF("umb_tavita_wrote")), SAY("tavita", "\"Trail again, bro.\" He ticks your name. \"The sea's the other way.\" That is all he says.")),
    { bg: "jungle_trail" },
    { time: 70 },
    N("Up the jungle trail in single file, Professor Ashdown at the front setting a pace that is brisk without being a race. Felix asks Viktor what color the trail is. Viktor says brown. Felix says it isn't, and they argue about it amicably for a kilometer."),
    { bg: "rope_bridge" },
    N("The rope bridge, by daylight: sixty meters of plank and cable over the Split, the river a white thread far below. ONE AT A TIME, says the tin sign."),
    { when: F("umb_rope_held"), text: "In the middle, where the bridge sags lowest, there is a new plank, paler than the rest, lashed in with fresh rope. The knots are bowlines. Viktor walks past it without looking down." },
    N("Professor Ashdown stands at the near anchor and sends everyone across one by one, counting, and doesn't set foot on the bridge herself until the last of you is over."),
    { when: (s) => KNOWS(s, "viktor_x_imogen_line"), think: "She waits at this end and holds it until everyone's across. Imogen will keep the time and hold the line. Viktor is watching her do it, from the far side, with no expression at all." },
    { choice: [
      { text: "Cross steadily, eyes on the far post.", steps: [
        N("You fix your eyes on the far post and walk. The bridge sings under you. You arrive, and only then notice you've been holding your breath since the middle."),
        { when: F("umb_rope_held"), text: "Last time you were on the other end of this, with a rope through your hands. It's easier from here, and somehow it isn't." }] },
      { text: "Look down. Everybody says not to.", steps: [
        N("You look down. The river looks back, very far away, and your knees have an opinion. For a second the planks feel like a suggestion."),
        SAY("viktor", "\"Boots.\" From the far end, not loud. \"Look at my boots. Not the river.\""),
        N("You look at his boots. They get closer. Then you're across, and he has already turned away, as if nothing had happened, which is a kindness."),
        AFF("viktor", 1, "Walked over on my boots")] }
    ] },
    { bg: "ruins_field" },
    { time: 50 },
    N("North of the Split the jungle opens onto a plateau of knee-high grass studded with black stones: low walls, toppled pillars, pavements of small square tiles showing through the turf like scales. The wind in the grass sounds like cards being riffled."),
    N("String grids mark the trenches. One trench, at the end, stays under a green tarpaulin weighted with stones."),
    SAY("ashdown", "\"A pre-contact culture. We don't know what they called themselves; I call them the tile-makers, because I have to call them something.\" Crisp. \"Rubbings count toward your grade. Charcoal and paper. Nothing else touches the tiles.\""),
    N("She leads you to the first mosaic: half swallowed by roots, the size of a tabletop. A traveler in a wide hat, with a staff, walking a road of squares."),
    { think: "That's the Hero at the front of my deck. Near enough that I check my pocket without meaning to." },
    SAY("ashdown", "\"Before anyone asks.\" She has clearly been asked. \"The Founder borrowed from the island's art. Everybody here does.\""),
    LEARN("ashdown_1"),
    SAY("pippa", "\"Hang on — don't move —\" The camera comes up. \"Okay. Sorry. The light's doing a thing on the tiles.\""),
    SAY("ashdown", "\"Look first, Miss Lund.\" Not unkind. \"Then photograph.\""),
    N("Pippa lowers the camera and looks. Really looks: for nearly a whole minute. Then she takes the picture, and it is, you suspect, a better one."),
    MET("pippa", "Pippa"),
    LEARN("ashdown_like_2"),
    PHOTO("umb_field_traveler", "The traveler mosaic at the ruins field, after looking at it first", { who: [] }),
    N("When Professor Ashdown points to the plate in her folder, a drawing of the whole site, you see it for the first time: a pale scar across the back of her left hand. She points with it as if she had forgotten it was there."),
    NOTE("ashdown", "Has a pale scar across the back of her left hand."),
    N("Viktor stands at the far end of the field where two lines of old stumps run on through the grass toward the mountain, like an avenue with no trees left."),
    SAY("viktor", "\"Where does the avenue go?\""),
    SAY("ashdown", "\"To a rock face.\" At once, briskly. \"Rubbings, everyone. Twenty minutes. Mr. Okoro, that is a mosaic, not a palette.\""),
    LEARN("ashdown_x_rock_face"),
    N("She doesn't look at Viktor while she says it. Afterward, when he has his back to her, she looks at him for a long time."),
    { time: 30 },
    N("Lunch on a low wall in the oldest place you have ever been. The group scatters along the stones with sandwiches."),
    { choice: [
      { text: "Stay with Viktor at the head of the avenue.", steps: [
        N("You take your sandwich to where Viktor stands looking up the two lines of stumps toward the mountain. He doesn't eat. He's drawing: the avenue, the slope, the ground under them."),
        SAY("viktor", "\"Rock face.\" A long pause. \"Rock faces don't have avenues.\""),
        LEARN("viktor_x_avenue"),
        AFF("viktor", 1, "Stood with me at the avenue"),
        { when: WRIST, text: "His strapped hand can't hold the sketchbook flat in the wind. Without asking, you hold the corner down. He goes on drawing." }] },
      { text: "Sit with Pippa and Noor on the wall.", steps: [
        SAY("noor", "\"To be precise, this wall is older than the Charter by a margin nobody has measured.\" She unwraps her sandwich along the folds. \"I like to eat beside it. It does not ask me anything.\""),
        MET("noor", "Noor"),
        SAY("pippa", "\"I find it SPOOKY in a NICE way. Both of you, look at the mountain. No — like you're thinking. Perfect.\""),
        PHOTO("umb_field_wall", "Rowan and Noor on the old wall at the ruins field, eating sandwiches and looking at the mountain", { who: ["rowan", "noor"] }),
        AFF("pippa", 1, "Posed without fuss")] },
      { text: "Wander over to the covered trench.", steps: [
        N("The green tarpaulin moves a little in the wind, as tarpaulins do. You get as far as the first stone on its edge."),
        SAY("ashdown", "\"That one stays covered, Mr. Vance.\" She is right behind you, sandwich in hand. \"It isn't finished. Things that aren't finished stay covered. It's a rule of mine.\""),
        N("She says it lightly. She also waits until you've walked away from it.")] },
      { text: "Pocket a loose tile chip from the grass.", steps: [
        N("In the grass by the wall lies a loose square of black stone the size of a fingernail. Nobody is looking. It goes into your pocket as easily as anything."),
        N("Somebody was looking."),
        SAY("ashdown", "\"Put it back, Mr. Vance.\" Very quiet, and nothing brisk about it at all. \"Exactly where it was.\""),
        N("You put it back exactly where it was. She watches until you have, and then for a moment longer."),
        AFF("ashdown", -2, "Pocketed a tile from the site"),
        LEARN("ashdown_like_4", "ashdown_dislike_1"),
        { flag: "umb_field_took" }] }
    ] },
    { time: 30 },
    N("Rubbings. You lay paper over a corner of pavement and work the charcoal across it, and the tiles come up through the paper one square at a time, like a picture being remembered."),
    { when: AND(HALE_KNOWN, NF("umb_ashdown_hale")), think: "She's three paces away, showing Noor how to hold the charcoal. I could ask her now." },
    { choice: [
      OPT("\"Professor — did you know a Professor Hale?\"", { when: HALE_KNOWN, steps: [
        N("The pencil in her hair slips out and falls into the grass. For a second she doesn't pick it up."),
        SAY("ashdown", "\"That's outside the syllabus, Mr. Vance.\""),
        N("Then she picks it up, and goes to see how Pippa is getting on, and does not come back to your side of the pavement for the rest of the afternoon."),
        LEARN("ashdown_2", "ashdown_dislike_2"),
        { flag: "umb_ashdown_hale" },
        AFF("ashdown", -2, "Said the name Hale at the site"),
        { when: F("viktor_trust"), text: "Across the pavement Viktor has heard. He looks at you once, a level look, and says nothing at all." },
        { when: NF("viktor_trust"), say: "viktor", text: "\"Not your question to ask.\" Low, on his way past, not stopping." },
        WH(NF("viktor_trust"), AFF("viktor", -2, "Asked her about Hale in front of everyone")),
        WH(NF("viktor_trust"), MISSTEP)] }),
      { text: "Keep working. Get the whole traveler on paper.", steps: [
        N("You keep working. By the end you have the whole traveler on paper, hat, staff and road, a little gray and smudged, and better than you expected."),
        N("Felix leans over it and asks what color it is. You say gray. He says it isn't, and you find you have nothing to say to that.")] }
    ] },
    { bg: "jungle_trail" },
    { time: 120 },
    N("Back over the bridge, one at a time, counted, and down the trail in the long gold light. At the main gate she counts you again. Five of five, Mr. Hale included."),
    { bg: "main_gate" },
    { goto: "main_gate", travel: 0 },
    { run: (s) => { s.minutes = Math.max(s.minutes, HM(16, 30)); } },
    { choice: [
      { text: "Wait until the others have gone, then ask her something real about the tiles.", when: AND(NF("umb_field_took"), NF("umb_ashdown_hale")), steps: [
        N("You wait until Pippa has gone off photographing the gate again and the others are down the road. Professor Ashdown is checking the trowels nobody used."),
        ME("\"The borders on the tiles. They're all the same width, even where the pictures change. Even on the traveler. Why would you keep the frame the same and change everything inside it?\""),
        N("She stops counting trowels. For a moment she looks at you the way she looked at the mosaic before she let Pippa photograph it."),
        SAY("ashdown", "\"Because the frame was the rule.\" Then, warmly, as if she'd forgotten to be brisk: \"They loved their game more than their gods, Mr. Vance. You can see it in every border. Nobody publishes that.\""),
        SAY("ashdown", "She catches herself. \"It isn't on the reading list.\""),
        LEARN("ashdown_x_loved_their_game", "ashdown_like_3"),
        AFF("ashdown", 2, "Asked a real question, in private"),
        { flag: "umb_ashdown_e1" }] },
      OPT("\"Thank you for today, Professor.\"", [
        SAY("ashdown", "\"Thank the tiles. They did the work.\" A nod. \"Your rubbing is acceptable. That is high praise; ask anyone.\"")]),
      { text: "Head back with the others.", steps: [N("You head back down the road with the others, charcoal on your fingers and grass seed in your socks.")] }
    ] },
    TRUST,
    { time: 5 }
  ]
});

// ═══════════════ Figuren und Stellen ═══════════════
function fig(lid, id, tag, spot, sc, open) {
  if (!L[lid]) return;
  const objs = (L[lid].objects = L[lid].objects || []), name = (W.cast[id] && W.cast[id].name) || id, key = "umb_" + id + "@" + lid + "#" + tag;
  objs.push({ id: key, sprite: id, scene: sc, spot, free: true, label: AL[id] || "Somebody", when: (s) => !!open(s) && !(s.flags || {})["met_" + id] });
  objs.push({ id: key + "_m", sprite: id, scene: sc, spot, free: true, label: name, when: (s) => !!open(s) && !!(s.flags || {})["met_" + id] });
}
// S12: Viktor auf der Veranda von Bungalow 5 (sein Abendplatz, 91-ambient.js)
fig("commons_beach", "viktor", "rope", ["commons", 35, 23], "umb_rope", ROPE_WIN);
// S17: Viktor auf dem Felssims über dem Wasserfall
const JOURNAL_OPEN = (s) => !!s.flags.viktor_trust && !!s.flags.umb_journal_invite && !s.flags.viktor_journal_seen && CUT(s)
  && s.day >= V(s, "umb_journal_day") && T(HM(17, 30), HM(20, 30))(s) && !MULLIGAN(s) && !(s.day === 6 && s.minutes < HM(18, 45));
fig("waterfall", "viktor", "journal", ["falls", 31, 20], "umb_journal", JOURNAL_OPEN);
// S18: Leona und Viktor am Ende der Küchentafel
fig("commons_kitchen", "leona", "inquest", ["commons__0", 3, 5], "umb_inquest", INQ_OPEN);
fig("commons_kitchen", "viktor", "inquest", ["commons__0", 2, 7], "umb_inquest", INQ_OPEN);

const LAMP_OPEN = (s) => s.day >= 8 && T(HM(16), HM(18))(s) && !!s.flags.umb_lamp_slip && !s.flags.umb_lamp_done;
const LOCKS_OPEN = (s) => !!s.flags.umb_lamp_done && !s.flags.umb_locks_done && s.day > V(s, "umb_lamp_day") && T(HM(16), HM(17))(s);
const SLIP_OPEN = (s) => s.day >= 8 && T(HM(8), HM(18))(s) && !s.flags.umb_lamp_slip;
const LORE10 = (s) => s.day === 10 && T(HM(8, 30), HM(9, 15))(s) && !(s.scenesDone || {}).umb_cover;
const FIELD_OPEN = (s) => s.day === 13 && T(HM(10, 30), HM(11, 10))(s) && !s.flags.umb_field_done;
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null; if (!st || st.day < 8) return [];
    const out = [];
    if (SLIP_OPEN(st)) out.push({ id: "job_board:umb_slip", label: "A yellow slip: LAMP OIL & LENS", map: "gate__2", tx: 6, ty: 3, lid: "job_board", action: { id: "umb_slip", scene: "umb_slip" } });
    if (LAMP_OPEN(st)) out.push({ id: "lighthouse:umb_lamp", label: "Show Mr. Grieve the yellow slip", map: "lighthouse", tx: 41, ty: 22, lid: "lighthouse", action: { id: "umb_lamp", scene: "umb_lamp" } });
    if (LOCKS_OPEN(st)) out.push({ id: "lighthouse:umb_locks", label: "Help Mr. Grieve with the ridge locks", map: "lighthouse", tx: 41, ty: 22, lid: "lighthouse", action: { id: "umb_locks", scene: "umb_locks" } });
    if (LORE10(st)) out.push({ id: "lecture_hall:umb_cover", label: "Lore & History (9:00)", map: "campus_core", tx: 16, ty: 13, lid: "lecture_hall", action: { id: "umb_cover", scene: "umb_cover" } });
    if (FIELD_OPEN(st)) out.push({ id: "main_gate:umb_field", label: "Join the field section (11:00)", map: "gate", tx: 36, ty: 12, lid: "main_gate", action: { id: "umb_field", scene: "umb_field" } });
    return out;
  });
}

// ═══════════════ Ereignisse ═══════════════
const ROPE_HEAR_AT = AT("commons_beach", "bonfire_pit", "commons_shore");
W.events.push(
  // S12: wer abends an der Reihe ist, hört die Frage (einmal je Abend)
  { id: "umb_rope_hear", scene: "umb_rope", once: false, from: "18:30", to: "20:00",
    when: (s) => ROPE_WIN(s) && ROPE_HEAR_AT(s) && !s.flags.umb_rope_yes && V(s, "umb_rope_day") !== s.day },
  // S13: Montag, neun Uhr hinter Bungalow 5
  { id: "umb_gorge", scene: "umb_gorge", day: 8, from: "20:40", to: "21:45",
    when: (s) => !!s.flags.umb_rope_yes && !s.flags.umb_gorge_done && CUT(s) },
  // Morgen nach einer langen Nacht: eine Zeile (Nachtregel)
  // Folge von S13: Tavitas Tee mit Mama (Donnerstag, Tag 11), verpasst: am Morgen danach
  { id: "umb_tea", scene: "umb_tea", day: 11, from: "15:30", to: "17:25", when: (s) => !!s.flags.umb_tavita_tea && !s.flags.umb_tea_done && INC(s) },
  { id: "umb_tea_missed", scene: "umb_tea", from: "07:00", to: "11:00",
    when: (s) => s.day >= 12 && s.day <= 14 && !!s.flags.umb_tavita_tea && !s.flags.umb_tea_done && INC(s) },
  { id: "umb_tired", scene: "umb_tired", once: false, from: "07:00", to: "10:00", when: (s) => V(s, "umb_tired_day") === s.day && INC(s) },
  // Fallback ohne Seil: der verbundene Arm (Tag 9–14, morgens in den Commons)
  { id: "umb_wrist", scene: "umb_wrist", from: "07:00", to: "11:00",
    when: (s) => s.day >= 9 && s.day <= 14 && WRIST(s) && !s.flags.umb_wrist_seen && INC(s) },
  // S15: Hinweis von Ed am Morgen von Tag 10
  { id: "umb_lore_hint", scene: "umb_lore_hint", day: 10, from: "07:00", to: "08:40", when: (s) => INC(s) && CUT(s) },
  { id: "umb_lore10_bell", scene: "umb_lore10_bell", day: 10, from: "08:40", to: "09:05", when: (s) => !(s.scenesDone || {}).umb_cover },
  // Einladung zum Tagebuch, sobald viktor_trust steht
  { id: "umb_invite", scene: "umb_invite", once: false,
    when: (s) => s.day >= 10 && !!s.flags.viktor_trust && !s.flags.umb_journal_invite && !s.flags.viktor_journal_seen && CUT(s)
      && ((s.day === 10 && T(HM(15), HM(16, 45))(s) && AT("tide_pools", "beach_cove")(s)) || (INC(s) && T(HM(18, 30), HM(22, 30))(s) && !MULLIGAN(s))) },
  // S16: zweiter Gang nach dem Abendessen (Tag 9–14)
  { id: "umb_second_walk", scene: "umb_second_walk", once: false, from: "19:30", to: "21:00",
    when: (s) => s.day >= 9 && s.day <= 14 && s.day !== 13 && INC(s) && !!s.flags.umb_rope_held && !!s.flags.umb_wants_more && !s.flags.viktor_trust
      && !s.flags.umb_second_walk && !s.flags.umb_walk_early && V(s, "umb_walk_day") !== s.day && NOFOLLOW(s) && CUT(s) && DRYFOR(s, 180)
      && !(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) },
  // S17: am Wasserfall, wenn Rowan dort wartet oder etwas anderes tut
  { id: "umb_journal", scene: "umb_journal", at: "waterfall", from: "17:30", to: "20:30", when: JOURNAL_OPEN },
  { id: "umb_journal_nudge", scene: "umb_journal_nudge", from: "07:00", to: "11:00",
    when: (s) => !!s.flags.umb_journal_invite && !s.flags.viktor_journal_seen && !s.flags.umb_journal_nudged && s.day > V(s, "umb_journal_day") && INC(s) && CUT(s) },
  // S19: Appell am Haupttor
  { id: "umb_field", scene: "umb_field", at: "main_gate", day: 13, from: "10:30", to: "11:10", when: (s) => !s.flags.umb_field_done }
);

// ═══════════════ Nacht: Handgelenk-Fallback und Vertrauensprüfung (in sleep aus 45-days.js eingehängt) ═══════════════
(function () {
  const sc = STORY.scenes && STORY.scenes.sleep; if (!sc || !Array.isArray(sc.steps) || sc._umb) return; sc._umb = true;
  const i = sc.steps.findIndex(x => x && x.goto === "commons_room");
  const step = { run: (s) => { if (s.day >= 9 && !s.flags.umb_rope_held) s.flags.umb_viktor_wrist = true; trustRun(s); }, _h: ["umb_night"] };
  if (i >= 0) sc.steps.splice(i, 0, step); else sc.steps.push(step);
})();
})(defineWorld, defineScene);
</script>
