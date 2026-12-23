<script>/* 54-movie-night.js */
// MOVIE NIGHT, TAG 11 (Donnerstag), Student Lounge (Bibel calendar.EVENTS movie_night_1, AGENDA[11]: mv_seats 19:30,
// mv_film 20:00, mv_out 21:40). „Low-stakes evening; whoever Rowan sits next to gets a quiet scene in the dark. Marit narrates
// until silenced. Runs every other Thursday.“ Dabei laut Bibel: Marit, Bex (Projektor), Tomi (Popcorn), Inya, Pippa; dazu nach
// Bibel-Stundenplan Jun-ho (PLAN 91: abends in der Lounge) und Mikoto (schedule weekday Evening: student_lounge), und ab
// sf_stage 2 Fiona und Sammy (43-sammy-fiona.js: Fiona unterrichtet ihren „apprentice“; hier nur Randfiguren).
//
// SO IST ES EINGEHÄNGT:
//   · Ort: student_lounge (Raum campus_east__5; Tür zu ab 22:00, siehe LOCKS in 91-ambient.js). Die Abendregel lässt Plätze dort an
//     Tag 11 stehen (EVX); die Figuren hier sind eigene Kartenobjekte (PEOPLE unten), deshalb weichen ihre Tages-, Gesprächs- und
//     Heimplätze, solange sie hier stehen. Sie gehen, wenn der Film vorbei ist (mn_film_done) oder spätestens 21:50.
//   · mn_arrive (Ereignis beim Betreten, 19:00–21:50, einmal): je nach Uhrzeit früh (Bex kämpft mit der Leinwand), Platzwahl-Zeit
//     (19:30–19:59), zu spät (Film läuft: hinten an die Tür, Platz nur bei Bex, Tomi oder allein) oder ganz zu spät (nur das Ende).
//   · Platzwahl: Wer angesprochen wird (mn_p_<id>), bietet „Sit with …“ an (s.vars.mn_seat = id). Wählbar: marit, inya, pippa,
//     tomi, bex, dazu „alone“ (Boden hinten). Ohne Wahl fragt mn_film beim Licht-aus selbst.
//   · mn_film (Ereignis ab 19:58 in der Lounge, oder „Wait for the lights“ nach der Platzwahl): Licht aus (frühestens 20:00),
//     Marit kommentiert (Kissen-Wahl), erste Rolle, die Rolle springt (Bex), die stille Szene im Dunkeln mn_dark_<Platz>, Ende
//     21:40, Licht, Tomis Wette, Heimweg mn_walk_<Platz> (Rare Hall: bis zur Treppe am Haupttor; Commons: bis zur Reihe).
//   · Wer nicht kommt, verpasst es (kein Ersatz). Rückblicke prüfen mn_attended.
//   · Ankündigung: Aushang an der Pinnwand der Lounge (Stelle „Read the flyer wall“, Tag 6–11, setzt mn_flyer), Kalender
//     (calendar-ui.js, bekannt ab Tag 6 mit Aushang, sonst ab Tag 10), dazu schon vorhanden: Tipps in 93-talk-g1.js („movie“),
//     Marit (93-talk-g3.js, Tag 10/11), Termintabelle in 93-talk-g6.js (movie1, ab Tag 6), Terminliste in 93-talk-g3.js.
//
// Flags: mn_flyer · mn_arrived · mn_early (vor 19:30 da) · mn_screen_helped · mn_late (Film lief schon) · mn_tail (nur das Ende) ·
//   mn_film_done · mn_attended · mn_seat_<id> (dauerhaft, wer neben Rowan saß) · mn_popcorn · mn_bet_void ·
//   mn_cushion_rowan (Rowan warf das Kissen) · mn_shushed · mn_fed_line · mn_reel_helped · mn_parrot_real / mn_parrot_fake ·
//   Platz-Szenen: mn_inya_overboard (Inya hat es gesagt), mn_inya_teased, mn_pippa_shot_rowan, mn_pippa_shot_by_rowan,
//   mn_pippa_victoria, mn_tomi_tin, mn_tomi_gran, mn_tomi_crook, mn_bex_story, mn_bex_gossip, mn_marit_quiet, mn_marit_shoulder,
//   mn_marit_toomuch, mn_marit_cushion_asked, mn_fiona_asked, mn_fiona_hand, mn_fiona_film (nur Fiona-Route).
// Variablen: mn_seat (Platz), mn_bet (Tomis Buch: 1 = Marit ist still, bevor das Schiff aus dem Hafen ist; 2 = danach).
// Wissen: Fragment data/knowledge/k44.json (neue Fakten mit _x_; Fundstellen für alle LEARN/TELL hier).
(function(world, scene){
const W = STORY.world, L = W.locations;
const D11 = (s) => s.day === 11;
const MT = (id) => (s) => !!s.flags["met_" + id];
const UN = (id) => (s) => !s.flags["met_" + id];
const AF = (s, id) => s.vars["aff_" + id] || 0;
const SEAT = (s) => s.vars.mn_seat || "";
const ON = (id) => (s) => SEAT(s) === id;
const SFS = (s) => s.vars.sf_stage || 0;
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const AND = (...f) => (s) => f.every(g => g(s));
const NOT = (f) => (s) => !f(s);
// Romanze aus Akt 1 (42b-romance-route.js, Mixer-Date Tag 5): mit wem Rowan geht
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
// Hat Rowan Pippa schon mit ihrer eigenen Kamera fotografiert (Ankunft/Freetime, Truth or Dare, Mixer-Date)?
const PIPPA_SHOT = (s) => !!s.flags.pippa_photographed || !!s.flags.tod_pippa_photo || !!s.flags.date_pippa_photo;
const SEATS = ["marit", "inya", "pippa", "tomi", "bex", "fiona"];
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });   // Uhr mindestens auf m (Film läuft nach Plan, auch bei spätem Kommen)
const NAME = { marit: "Marit", inya: "Inya", pippa: "Pippa", tomi: "Tomi", bex: "Bex", fiona: "Fiona" };
const ALIAS = { marit: "Girl with orange bows", inya: "Girl with the bunny clip", pippa: "Girl with a camera", tomi: "Boy with a binder",
  bex: "Girl with a cat-eared headset", junho: "Boy with a row of boxes", mikoto: "Apologetic boy", fiona: "Girl in black lace", sammy: "Boy in a long black coat" };
const SAY = (id, text, extra) => Object.assign({ say: id, alias: ALIAS[id], text }, extra || {});

// ── Wer wo sitzt (Raum campus_east__5: Leinwand oben in der Mitte, Tür unten; Blick nach Norden) ──
//   Marit vorn auf dem Boden direkt unter der Leinwand (neben ihr ein leeres Kissen), Inya auf dem grünen Sofa, Pippa rechts an
//   der Wand, Jun-ho und Mikoto auf dem roten Sofa links, Bex hinten am Tisch mit dem Projektor, Tomi an der Tür mit dem Karton,
//   Fiona und Sammy (ab sf_stage 2) hinten links auf dem blauen Sofa; auf der Fiona-Route sitzt Fiona immer dort (mn_p_fiona).
const ROOM = "campus_east__5";
const OPEN = (from) => (s) => D11(s) && s.minutes >= from && s.minutes < 1310 && !s.flags.mn_film_done;
const PEOPLE = [
  ["bex", "mn_p_bex", 12, 11, OPEN(1140)],
  ["tomi", "mn_p_tomi", 9, 13, OPEN(1145)],
  ["marit", "mn_p_marit", 8, 4, OPEN(1170)],
  ["inya", "mn_p_inya", 10, 6, OPEN(1170)],
  ["pippa", "mn_p_pippa", 21, 5, OPEN(1170)],
  ["junho", "mn_bg_junho", 2, 5, OPEN(1170)],
  ["mikoto", "mn_bg_mikoto", 3, 5, OPEN(1175)],
  ["fiona", "mn_bg_sf", 1, 12, AND(OPEN(1185), (s) => SFS(s) >= 2 || ROUTE("fiona")(s))],
  ["sammy", "mn_bg_sf", 2, 12, AND(OPEN(1185), (s) => SFS(s) >= 2)],
];
for (const [id, sc, x, y, open] of PEOPLE) {
  const objs = (L.student_lounge.objects = L.student_lounge.objects || []);
  const mk = (suffix, metNeeded) => {
    const o = { id: "mn_" + id + suffix, sprite: id, scene: sc, spot: [ROOM, x, y], free: true,
      when: (s) => open(s) && (!!s.flags["met_" + id] === metNeeded) };
    Object.defineProperty(o, "label", { enumerable: true, configurable: true, get() {
      return metNeeded ? ((W.cast[id] && W.cast[id].name) || NAME[id] || id) : ((typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || ALIAS[id] || "Somebody"); } });
    return o;
  };
  objs.push(mk("", false), mk("_m", true));
}
STORY.movieNight = { PEOPLE, seat: SEAT };
// Fakt über Rowan mit Text nach Spielverlauf (People-Fenster): wo er saß
STORY.factText = STORY.factText || {};
STORY.factText.rowan_x_movie_night = (s) => { const w = (s.vars || {}).mn_seat, N = { marit: "Marit, at the front", inya: "Inya, on the green sofa",
  pippa: "Pippa, by the wall", tomi: "Tomi, by the door with the popcorn", bex: "Bex, at the projector", fiona: "Fiona, on the back sofa" };
  return !(s.flags || {}).mn_attended ? null : N[w] ? "He came to the first Movie Night and sat next to " + N[w] + "." : "He came to the first Movie Night and sat on the floor at the back, on his own."; };

// ── Aushang an der Pinnwand (Tag 6–11) ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day < 6 || st.day > 11) return [];
    return [{ id: "student_lounge:mn_flyer", label: "Read the flyer wall", map: ROOM, tx: 13, ty: 3, lid: "student_lounge", action: { id: "mn_flyer", scene: "mn_flyer" } }];
  });
}

W.events.push(
  { id: "mn_enter", scene: "mn_arrive", day: 11, at: "student_lounge", from: "19:00", to: "21:50", when: (s) => !s.flags.mn_arrived && !s.flags.mn_film_done },
  { id: "mn_lights", scene: "mn_film", day: 11, at: "student_lounge", from: "19:58", to: "21:30", when: (s) => !!s.flags.mn_arrived && !s.flags.mn_film_done }
);

scene("mn_flyer", {
  steps: [
    { text: "The corkboard wall of the lounge is flyers three deep: tutoring, a lost deck box, a bicycle with one pedal, the photo club's darkroom rota." },
    { text: "In the middle, pinned at all four corners so nobody can put anything over it, a sheet in fat marker with a skull and crossbones drawn by somebody who has never seen either:" },
    { text: "MOVIE NIGHT · THURSDAY THE 11TH · STUDENT LOUNGE · SEATS FROM 7:30 · FILM AT 8 · AN OLD PIRATE PICTURE · BRING A CUSHION · POPCORN BY T. REYES, FRIEND PRICE · OUT BY 10, OR BEX WILL KNOW." },
    { flag: "mn_flyer" },
    { when: (s) => s.day < 11, think: "Thursday. Pirates. I could do worse with an evening." },
    { when: (s) => s.day === 11 && s.minutes < 1170, think: "Tonight, then. Half past seven." },
    { when: (s) => s.day === 11 && s.minutes >= 1170, think: "That's now." },
    { time: 2 }
  ]
});

// ───────────────────────── Ankommen ─────────────────────────
scene("mn_arrive", {
  background: "student_lounge",
  steps: [
    { flag: "mn_arrived" },
    { when: (s) => s.minutes >= 1290, jump: "tail" },
    { when: (s) => s.minutes >= 1200, jump: "late" },
    { when: (s) => s.minutes < 1170, jump: "early" },
    // 19:30–19:59: die Plätze werden verteilt
    { text: "The Student Lounge has been rearranged for the evening. The sofas are pushed round to face the far wall, the arcade cabinets are switched off, and somebody has drawn the blinds and taped the gaps." },
    { show: "bex" },
    { text: (s) => "At the back, on the low table, an old projector the size of a suitcase is warming up with a smell of hot dust. [[bex|A girl in a cat-eared headset]] is feeding it a reel the way you would feed a horse an apple." },
    { show: "tomi" },
    { text: (s) => "By the door [[tomi|a boy with a binder under his arm]] has a cardboard box of paper bags on his knees and a cash tin on top of it. POPCORN, says the box. FRIEND PRICE." },
    { text: "People are coming in with cushions and staking out floor. The pull-down screen is down, more or less. It has a list to the left, like a ship." },
    { think: "Where I sit is the whole decision tonight, apparently. Let's see who's here." },
    { time: 2 },
    { end: true },
    { label: "early" },
    { flag: "mn_early" },
    { text: "The Student Lounge is half dark and nearly empty. The sofas have been dragged round to face the far wall; the arcade cabinets are off; the blinds are down." },
    { show: "bex" },
    { text: "[[bex|A girl in a cat-eared headset]] is standing on a chair under the pull-down screen, hauling on its cord. The screen comes down six inches, thinks about it, and goes back up four." },
    SAY("bex", "\"BREAKING.\" To nobody, through her teeth. \"Local screen refuses to cooperate. Sources say it has done this since nineteen-something.\""),
    LEARN("bex_habit"),
    { choice: [
      { text: "Hold the chair and take the cord.", hint: "Help", steps: [
        ME("\"Swap. You hold the chair, I'll take the cord.\""),
        { text: "The trick, it turns out, is to pull it all the way past where it wants to stop and then let it come back up exactly one click. It stays. It lists to the left, like a ship, but it stays." },
        SAY("bex", "\"Ooh. A man with a technique.\" She hops down and dusts her hands. \"Noted. Sourced. You'll get a credit.\""),
        { when: UN("bex"), ...SAY("bex", "\"Bex Calloway. The Top Deck. The projector's mine, the screen's the school's, and the school's is the one that sulks.\"") },
        MET("bex", "Bex Calloway"),
        LEARN("bex_1", "bex_x_projector"),
        AFF("bex", 1, "Helped with the screen"),
        TELL("bex", "rowan_x_fixed_screen"),
        { flag: "mn_screen_helped" }
      ] },
      { text: "\"Seats from half past, the flyer said?\"", steps: [
        ME("\"Seats from half past, the flyer said?\""),
        SAY("bex", "\"The flyer says a lot of things. Sit anywhere, until about half past, when it'll be war.\""),
        { when: UN("bex"), ...SAY("bex", "\"Bex. The Top Deck. I do the projector.\"") },
        MET("bex", "Bex Calloway"),
        LEARN("bex_x_projector")
      ] }
    ] },
    { show: "tomi" },
    { text: (s) => "By the door [[tomi|a boy with a binder]] is folding paper bags into a cardboard box with the speed of long practice. POPCORN, says the box. FRIEND PRICE." },
    { time: 5 },
    { end: true },
    { label: "late" },
    { flag: "mn_late" },
    { text: "The door gives onto darkness and a flickering gray beam. On the screen a ship made of something that is clearly not wood is nodding over a sea made of something that is clearly not water." },
    { text: (s) => "[[tomi|The boy with the popcorn box]] shifts his knees to let you past the door. At the back, [[bex|the girl at the projector]] lifts one hand without looking round." },
    { think: "Too late to pick a seat. The front's full of knees. The back it is." },
    { jump: "pickback" },
    { label: "pickback" },
    { choice: [
      { text: "The back sofa. There's a black glove on the cushion next to Fiona.", when: ROUTE("fiona"), steps: [{ set: { mn_seat: "fiona" } }, { text: "Fiona takes the glove off the cushion without turning her head, and you sit down where it was. \"I had it save you a place,\" she says. \"It was getting impatient.\"" }] },
      { text: "Sit on the edge of the projector table.", steps: [{ set: { mn_seat: "bex" } }, { text: "You fold yourself onto the end of the table beside the projector, in the warm draft of its fan." }] },
      { text: "Sit by the door, next to the popcorn.", steps: [{ set: { mn_seat: "tomi" } }, { text: "You sit down on the floor by the door, next to the popcorn box and its keeper." }] },
      { text: "Take the floor at the back, on your own.", steps: [{ set: { mn_seat: "alone" } }, { text: "You sit down on the carpet at the back, with your back against a sofa and nobody's knees in front of you." }] }
    ] },
    { time: 1 },
    { end: true },
    { label: "tail" },
    { flag: "mn_tail" },
    { text: "You open the door on the last minute of a film: a black-and-white ship sailing very slowly into a painted sunset, and a whole room of people sitting in the dark, holding their breath for it." },
    { text: "THE END, says the screen, in letters with curls on them. Somebody cheers. The lights come up, and twenty people blink at each other like moles." },
    { show: "bex" },
    SAY("bex", "\"And that's the night. Cushions back where you found them, or I find you.\" She sees you in the doorway. \"Oh, you came for the credits. Respect. Two weeks, same time.\""),
    { text: "The room empties round you, arguing happily about whether the parrot was real." },
    { flag: "mn_film_done" },
    { think: "Missed it. Next time I'll read the clock instead of the flyer." },
    { time: 10 }
  ]
});

// ───────────────────────── Vor dem Licht-aus: Gespräche und Platzwahl ─────────────────────────
// Gemeinsame Abschlusswahl jeder Platz-Figur: hinsetzen, weiter umsehen, oder (mit Platz) auf das Licht warten
const SIT = (id, text, steps) => ({ text, when: (s) => !SEAT(s), steps: [{ set: { mn_seat: id } }, ...(steps || []), { talk: true, time: 2 },
  { choice: [{ text: "Settle in and wait for the lights.", steps: [{ scene: "mn_film" }] }, { text: "Stretch your legs till the lights go down.", steps: [] }] }] });
const WAIT = { text: "Settle in and wait for the lights.", when: (s) => !!SEAT(s), steps: [{ scene: "mn_film" }] };
const LOOK = { text: "Look around a bit first.", when: (s) => !SEAT(s), steps: [{ talk: true, time: 1 }] };
const STAY = { text: "\"See you after.\"", when: (s) => !!SEAT(s), steps: [ME("\"See you after.\""), { talk: true, time: 1 }] };
const SEATED_ELSEWHERE = (id) => ({ when: (s) => !!SEAT(s) && SEAT(s) !== id && SEAT(s) !== "alone",
  text: (s) => "You've already got a place, next to " + (SEAT(s) === "bex" ? "the projector" : SEAT(s) === "tomi" ? "the popcorn box" : "[[" + SEAT(s) + "|somebody]]") + "." });

scene("mn_p_marit", {
  steps: [
    { when: (s) => !!s.flags.mn_marit_seen, jump: "again" },
    { flag: "mn_marit_seen" },
    { show: "marit" },
    { text: (s) => "[[marit|A girl with orange bows in her hair]] has taken the front of the room: two cushions on the floor directly under the screen, one for her and one beside her, plumped and left empty." },
    WH(MT("marit"), SAY("marit", "\"Vance! *Welcome* to the stalls!\" Then, quite ordinary: \"I dismissed rehearsal at seven. Pirates are research.\"")),
    WH(UN("marit"), SAY("marit", "\"Marit Solberg! Theater kid extraordinaire! I'm here in a professional capacity.\" Then, quite ordinary: \"I dismissed rehearsal at seven. Pirates are research.\"")),
    MET("marit", "Marit Solberg"),
    LEARN("marit_x_theater_kid"),
    { label: "again" },
    { when: (s) => SEAT(s) === "marit", jump: "mine" },
    SEATED_ELSEWHERE("marit"),
    { when: (s) => !!SEAT(s), ...SAY("marit", "\"Wave if anything good happens! I'll be facing the wrong way half the time, for the *room*.\"") },
    { when: (s) => !SEAT(s), ...SAY("marit", "\"The front is where the *weather* is. The light comes down over your head like a lighthouse. Sit with me and you'll hear every line twice.\"") },
    { when: (s) => !SEAT(s), text: "She pats the floor on her other side, not the empty cushion." },
    { when: (s) => !SEAT(s) && ROUTE("marit")(s), ...SAY("marit", "\"I didn't save you the cushion.\" Ordinary, and quick. \"I saved you the floor. It's the better seat. Ask anyone who came down a dune with me.\"") },
    { choice: [
      SIT("marit", "Sit at the front with Marit.", [{ text: "You sit down on her other side. The empty cushion stays empty; she straightens it once, without looking at it." }]),
      { text: "\"Whose is the other cushion?\"", when: (s) => !s.flags.mn_marit_cushion_asked, steps: [
        ME("\"Whose is the other cushion?\""),
        { flag: "mn_marit_cushion_asked" },
        SAY("marit", "\"Saved.\" Bright, and very quick. \"A *theater* tradition.\" She does not say which theater, or for whom."),
        LEARN("marit_x_saved_cushion"),
        NOTE("marit", "Keeps the cushion beside her at movie night empty: 'Saved.' She won't say for whom.")
      ] },
      WAIT, STAY, LOOK
    ] },
    { end: true },
    { label: "mine" },
    SAY("marit", "\"My front-row companion! Don't block the lighthouse.\""),
    { choice: [WAIT, { text: "Stretch your legs a minute.", steps: [{ time: 1 }] }] }
  ]
});

scene("mn_p_inya", {
  steps: [
    { show: "inya" },
    { when: (s) => !!s.flags.mn_inya_seen, jump: "again" },
    { flag: "mn_inya_seen" },
    { text: (s) => "[[inya|A girl with a bunny clip]] has the middle of the green sofa, legs crossed, deck box in her lap, as if she might be called to a table at any moment." },
    WH(MT("inya"), SAY("inya", "\"I haven't saved anything for anybody, before you ask.\"")),
    WH(UN("inya"), SAY("inya", "\"Inya. Bungalow three. I haven't saved anything for anybody, before you ask.\"")),
    MET("inya", "Inya Bell"),
    WH(ROUTE("inya"), { text: "She has. On the cushion beside her lies her notebook, and on the notebook, in capitals, it says TAKEN." }),
    WH((s) => KNOWS(s, "inya_x_plush_rabbit"), { text: "The plush rabbit from the Night Market is wedged into the corner of the sofa, ears up, keeping watch. Nobody mentions it." }),
    SAY("inya", "\"Livvie says I'm not allowed to play ranked on a Thursday until I've watched one whole film. So.\" She looks at the screen as if it owes her money. \"One whole film.\""),
    WH((s) => !!s.flags.nm_bet_inya, SAY("inya", "\"Tomi says you made ten off me at the rings.\" A beat. \"Good. I'd have backed me too.\"")),
    { label: "again" },
    { when: (s) => SEAT(s) === "inya", jump: "mine" },
    SEATED_ELSEWHERE("inya"),
    { when: (s) => !SEAT(s), ...SAY("inya", "\"There's room. I'm not saving it. If you sit, sit. Don't ask me if I'm comfortable.\"") },
    { choice: [
      SIT("inya", "Sit on the green sofa with Inya.", [SAY("inya", "\"Fine.\" She moves her deck box half an inch. That is the welcome.")]),
      WAIT, STAY, LOOK
    ] },
    { end: true },
    { label: "mine" },
    SAY("inya", "\"You're sitting here. I didn't save it. Remember that.\""),
    { choice: [WAIT, { text: "Stretch your legs a minute.", steps: [{ time: 1 }] }] }
  ]
});

scene("mn_p_pippa", {
  steps: [
    { show: "pippa" },
    { when: (s) => !!s.flags.mn_pippa_seen, jump: "again" },
    { flag: "mn_pippa_seen" },
    { text: (s) => "[[pippa|A freckled girl with a camera]] is on the end of the blue sofa by the wall, where the light from the window would be if the blinds weren't down. The camera is in her lap with the lens cap on." },
    WH(MT("pippa"), SAY("pippa", "\"Oh, hello.\" She goes faintly pink and then pretends that is the light.")),
    WH(UN("pippa"), SAY("pippa", "\"Pippa. Rare Hall. Photo club. Hello.\" She lifts the camera an inch, as if introducing it too.")),
    MET("pippa", "Pippa Lund"),
    WH((s) => !ROUTE("pippa")(s) && (!!s.flags.tod_named_pippa || !!s.flags.tod_kissed_pippa), { text: "Since Fiona's fire, she has been completely normal about you. Completely. She checks the lens cap twice." }),
    WH(ROUTE("pippa"), { text: "Six days since the mixer, and she still goes pink when you come over. She checks the lens cap twice, and moves along to make room before you have asked." }),
    SAY("pippa", "\"I sit by the wall at films. You can see everybody's faces in the light off the screen. Nobody poses in the dark.\""),
    LEARN("pippa_dislike_2"),
    // Georgie (Spielgestalter 9.12.2026, Bibel HOSTS.pippa.victims): Pippa sorgt auch an diesem Abend für sie
    WH(MT("georgie"), SAY("pippa", "\"Georgie wanted to come. It's lights-out at eight in the Tower, so I've promised her the whole plot tomorrow. In order. She'll check.\"")),
    { label: "again" },
    { when: (s) => SEAT(s) === "pippa", jump: "mine" },
    SEATED_ELSEWHERE("pippa"),
    { choice: [
      SIT("pippa", "Sit by the wall with Pippa.", [SAY("pippa", "\"Oh! Good. I mean, there's room. There's lots of room. That's what I mean.\"")]),
      WAIT, STAY, LOOK
    ] },
    { end: true },
    { label: "mine" },
    SAY("pippa", "\"Wall seat. Best seat. Don't tell anyone, or they'll all want it.\""),
    { choice: [WAIT, { text: "Stretch your legs a minute.", steps: [{ time: 1 }] }] }
  ]
});

scene("mn_p_tomi", {
  steps: [
    { show: "tomi" },
    { when: (s) => !!s.flags.mn_tomi_seen, jump: "again" },
    { flag: "mn_tomi_seen" },
    WH(MT("tomi"), SAY("tomi", "\"Wildcard. Popcorn. I didn't make it; I know a man in the Mess who did.\"")),
    WH(UN("tomi"), SAY("tomi", "\"Tomás Reyes. Tomi. Popcorn, information, a fair price on both.\" He taps the box. \"I didn't make it. I know a man in the Mess who did.\"")),
    MET("tomi", "Tomás Reyes"),
    LEARN("tomi_x_movie_popcorn"),
    { label: "again" },
    { when: (s) => !!SEAT(s) && SEAT(s) !== "tomi", ...SEATED_ELSEWHERE("tomi") },
    { label: "menu" },
    { choice: [
      { text: "Buy a bag of popcorn. (2 coins)", when: (s) => !s.flags.mn_popcorn && (s.coins || 0) >= 2, steps: [
        ME("\"One bag.\""),
        { coins: -2 },
        SAY("tomi", "\"Friend price.\" Two coins into the tin, one bag into your hands, warm. \"Which is the same as the price. I tell everybody that. It's honest.\""),
        LEARN("tomi_habit"),
        { flag: "mn_popcorn" }
      ], goto: "menu" },
      { text: "\"What are you running a book on tonight?\"", when: (s) => s.vars.mn_bet == null && !s.flags.mn_film_done, steps: [
        ME("\"What are you running a book on tonight?\""),
        SAY("tomi", "\"One market. The girl with the bows narrates. Somebody throws a cushion. Question is when.\" He shows you a page in pencil. \"Before the ship clears the harbor: two to one. After: you put ten, you get fifteen back. Short odds. Everybody knows how this goes.\""),
        WH((s) => !!s.flags.nm_bet_inya, SAY("tomi", "\"You took Bell at evens at the rings and walked off with twenty. I remember who's lucky.\" He licks the pencil. \"I adjust.\"")),
        LEARN("tomi_2"),
        { choice: [
          { text: "Ten on \"before\".", when: (s) => (s.coins || 0) >= 10, steps: [ME("\"Ten on before.\""), { coins: -10 }, { set: { mn_bet: 1 } },
            SAY("tomi", "\"Ten on before.\" He writes it down, both sides, and shows you. \"Paid at the lights.\""), LEARN("tomi_x_honest_book")] },
          { text: "Ten on \"after\".", when: (s) => (s.coins || 0) >= 10, steps: [ME("\"Ten on after.\""), { coins: -10 }, { set: { mn_bet: 2 } },
            SAY("tomi", "\"The favorite. Sensible man.\" He writes it down, both sides. \"Paid at the lights.\""), LEARN("tomi_x_honest_book")] },
          { text: "\"I'll just watch.\"", steps: [ME("\"I'll just watch.\""), { set: { mn_bet: 0 } }, SAY("tomi", "\"Watching's free. That's the problem with it.\"")] }
        ] }
      ], goto: "menu" },
      SIT("tomi", "Sit by the door with Tomi.", [SAY("tomi", "\"Back row. Best view of the whole room. You see who leaves early, and with who.\"")]),
      WAIT,
      { text: "\"Later.\"", steps: [ME("\"Later.\""), { time: 1 }] }
    ] }
  ]
});

scene("mn_p_bex", {
  steps: [
    { show: "bex" },
    { when: (s) => !!s.flags.mn_bex_seen, jump: "again" },
    { flag: "mn_bex_seen" },
    WH(MT("bex"), SAY("bex", "\"Storm.\" Without looking up from the reel. \"Come to see the island's oldest projector do its best? It's older than Astro Boy, and it's got about as many feelings.\"")),
    WH(UN("bex"), SAY("bex", "\"Bex Calloway. The Top Deck. I run the projector, because the last person who ran it made a reel into spaghetti.\"")),
    MET("bex", "Bex Calloway"),
    LEARN("bex_x_projector"),
    { label: "again" },
    { when: (s) => !!SEAT(s) && SEAT(s) !== "bex", ...SEATED_ELSEWHERE("bex") },
    { when: (s) => !SEAT(s), ...SAY("bex", "\"There's the end of the table, if you don't mind the fan. Back here you see the film AND the audience. Double feature.\"") },
    { choice: [
      SIT("bex", "Sit at the projector table with Bex.", [SAY("bex", "\"Welcome to the booth. Don't touch the reel. Do touch the popcorn, if Tomi lets you.\"")]),
      WAIT,
      { text: "\"Later.\"", steps: [ME("\"Later.\""), { time: 1 }] }
    ] }
  ]
});

// Randfiguren: kurze Zeilen, keine Platzwahl
scene("mn_bg_junho", {
  steps: [
    { show: "junho" },
    WH(MT("junho"), SAY("junho", "\"I'm counting the cannons. A ship that size can carry twelve. If they fire more than twelve without reloading, I'm writing to somebody.\"")),
    WH(UN("junho"), SAY("junho", "\"Park Jun-ho. Hello. I've sorted the board games by complexity while we wait. It's a kindness.\"")),
    MET("junho", "Park Jun-ho"),
    { time: 1 }
  ]
});
scene("mn_bg_mikoto", {
  steps: [
    { show: "mikoto" },
    WH(MT("mikoto"), SAY("mikoto", "\"I've read that pirates didn't really make anybody walk the plank. Sorry. I'll keep it to myself during the film.\"")),
    WH(UN("mikoto"), SAY("mikoto", "\"Oh! Sorry. Mikoto. Yamaguchi. I'm in Rare Hall. Sorry, was I in your way? I'll move.\" He does not need to move.")),
    MET("mikoto", "Mikoto Yamaguchi"),
    { time: 1 }
  ]
});
scene("mn_bg_sf", {
  steps: [
    { when: ROUTE("fiona"), scene: "mn_p_fiona" },
    { when: ROUTE("fiona"), end: true },
    { show: ["fiona", "sammy"] },
    { text: "On the back sofa, in the darkest corner of a dark room, Fiona and Sammy sit side by side in black, like two crows that have come to see a play." },
    SAY("fiona", "\"Sammy is here to study the villain.\" Low and slow. \"Every pirate film has a man in a long coat who is far more interesting than the hero.\""),
    SAY("sammy", "\"I'm studying the coat.\" Then, quickly, in his ordinary voice: \"And the villain.\""),
    { when: (s) => !!s.flags.sf_lesson_glad, ...SAY("fiona", "\"He has also learned to look glad.\" A pause. \"It is his best trick. Do not tell him I said so.\"") },
    { time: 1 }
  ]
});
// Fiona-Route: eigener Platz auf dem hintersten Sofa (Sammy ist ab sf_stage 2 dabei)
scene("mn_p_fiona", {
  steps: [
    { show: "fiona" },
    WH((s) => SFS(s) >= 2, { show: ["fiona", "sammy"] }),
    { when: (s) => !!s.flags.mn_fiona_seen, jump: "again" },
    { flag: "mn_fiona_seen" },
    { text: "The back sofa stands in the darkest corner of a dark room. Fiona sits at one end of it, perfectly upright, the parasol across her knees, like somebody who has arrived early for a service and been left in charge." },
    { when: (s) => !SEAT(s), text: "On the cushion next to her lies a black lace glove, palm up. A second-year comes looking for a seat, sees the glove, and goes to look somewhere else." },
    { when: (s) => !SEAT(s), ...SAY("fiona", "\"That place is taken,\" she says, when you look at it. \"By you. I had hoped the glove was clear.\"") },
    WH((s) => SFS(s) >= 2, SAY("sammy", "\"I'm not here,\" says Sammy, from the far arm of the sofa, in the low voice. And in the other: \"I'm studying the villain's coat. I'll look at the coat the whole time. I promise.\"")),
    { label: "again" },
    { when: (s) => SEAT(s) === "fiona", jump: "mine" },
    SEATED_ELSEWHERE("fiona"),
    { when: (s) => !!SEAT(s), ...SAY("fiona", "\"Then I shall have the back of your head.\" She picks the glove up off the cushion and puts it on. \"It is a good one. Try not to laugh at the wrong moment; I shall see it from here.\"") },
    { choice: [
      SIT("fiona", "Sit down where the glove is.", [{ text: "She lifts the glove, and you sit down where it was. She does not move closer. She simply doesn't move away, and rests the parasol across both your knees." }]),
      WAIT, STAY, LOOK
    ] },
    { end: true },
    { label: "mine" },
    SAY("fiona", "\"You were gone four minutes. The glove did its best.\""),
    { choice: [WAIT, { text: "Stretch your legs a minute.", steps: [{ time: 1 }] }] }
  ]
});

// ───────────────────────── Der Film ─────────────────────────
scene("mn_film", {
  background: "student_lounge",
  steps: [
    { when: (s) => !!s.flags.mn_film_done, end: true },
    { run: (s) => { s.flags.mn_film_done = true; s.flags.mn_attended = true; s.flags.mn_arrived = true; if (s.minutes < 1200) s.minutes = 1200; } },
    // ohne Platz: jetzt wählen (wer noch Platz hat)
    { when: (s) => !!SEAT(s), jump: "seated" },
    { text: "The lights begin to go down, one bank at a time, and there is a last scramble for floor." },
    { prompt: "Quick. Where?", choice: [
      { text: "Front, next to Marit.", steps: [{ set: { mn_seat: "marit" } }, { text: "You drop onto the floor beside [[marit|the girl with the orange bows]], on the side away from the empty cushion." }] },
      { text: "The green sofa, next to Inya.", steps: [{ set: { mn_seat: "inya" } }, { text: "You take the gap beside [[inya|the girl with the bunny clip]]. She does not move her deck box. That is the welcome." }] },
      { text: "By the wall, next to Pippa.", steps: [{ set: { mn_seat: "pippa" } }, { text: "You squeeze onto the end of the blue sofa beside [[pippa|the girl with the camera]], who makes a great deal of room very quickly." }] },
      { text: "The back sofa, next to Fiona.", when: ROUTE("fiona"), steps: [{ set: { mn_seat: "fiona" } }, { text: "There is a black glove on the cushion beside Fiona. She lifts it without looking, and you sit down where it was." }] },
      { text: "By the door, next to the popcorn.", steps: [{ set: { mn_seat: "tomi" } }, { text: "You sit down by the door next to [[tomi|the popcorn boy]] and his box." }] },
      { text: "The projector table.", steps: [{ set: { mn_seat: "bex" } }, { text: "You fold yourself onto the end of the projector table, in the warm draft of its fan." }] },
      { text: "The floor at the back, alone.", steps: [{ set: { mn_seat: "alone" } }, { text: "You sit on the carpet at the back, against a sofa, with nobody's knees in front of you." }] }
    ] },
    { label: "seated" },
    { run: (s) => { if (SEAT(s) && SEAT(s) !== "alone") s.flags["mn_seat_" + SEAT(s)] = true; } },
    // wer neben einer Unbekannten sitzt, wird im Dunkeln flüsternd vorgestellt
    WH(AND(ON("marit"), UN("marit")), SAY("marit", "\"Marit Solberg,\" whispers your neighbor, holding out a hand in the half-dark. \"Theater. *Enchanted.*\"")),
    WH(ON("marit"), MET("marit", "Marit Solberg")),
    WH(AND(ON("inya"), UN("inya")), SAY("inya", "\"Inya. Bungalow three.\" Not looking round. \"I didn't save that seat.\"")),
    WH(ON("inya"), MET("inya", "Inya Bell")),
    WH(AND(ON("pippa"), UN("pippa")), SAY("pippa", "\"I'm Pippa. Hello. Rare Hall. Sorry. Hello.\"")),
    WH(ON("pippa"), MET("pippa", "Pippa Lund")),
    WH(AND(ON("tomi"), UN("tomi")), SAY("tomi", "\"Tomás Reyes. Tomi. Popcorn's two coins, information's negotiable.\"")),
    WH(ON("tomi"), MET("tomi", "Tomás Reyes")),
    WH(AND(ON("bex"), UN("bex")), SAY("bex", "\"Bex. The Top Deck. Don't touch the reel.\"")),
    WH(ON("bex"), MET("bex", "Bex Calloway")),
    WH(ON("marit"), TELL("marit", "rowan_x_movie_night")), WH(ON("inya"), TELL("inya", "rowan_x_movie_night")),
    WH(ON("pippa"), TELL("pippa", "rowan_x_movie_night")), WH(ON("tomi"), TELL("tomi", "rowan_x_movie_night")),
    WH(ON("bex"), TELL("bex", "rowan_x_movie_night")), WH(ON("fiona"), TELL("fiona", "rowan_x_movie_night")),
    LEARN("rowan_x_movie_night"),
    { when: (s) => !!s.flags.mn_late, jump: "reel2" },   // zu spät gekommen: der Film läuft schon, Marit ist längst still
    // ── Licht aus (20:00) ──
    { show: "bex" },
    { text: "The last bank of lights goes off. For a second the room is completely black and twenty people breathe in at once." },
    { text: "Then the projector clatters, a cone of gray light full of dust reaches over everybody's heads, and the screen fills with a skull and crossbones that wobbles slightly, like a flag." },
    { text: "Black and white. Trumpets. A ship that is obviously a model shoulders through a sea that is obviously a bathtub, and the room cheers it as if it were real." },
    // Marit kommentiert
    { show: "marit" },
    { text: "Before the first title is off the screen, [[marit|the girl with the orange bows]] is up on her knees on the front cushion, facing the room, lit from behind like a lighthouse." },
    SAY("marit", "\"*BEHOLD!* The year: unspecified! The sea: cardboard! And HE —\" a man with a mustache swings across the deck on a rope \"— has never once in his life paid for a drink!\""),
    LEARN("marit_x_declaims"),
    WITNESS(["rowan", "inya", "pippa", "tomi", "bex", "junho", "mikoto"], "marit_x_movie_narrates"),
    { text: "The room laughs. She takes it like applause and goes on: the captain is a *cad*, the heroine is *wasted on him*, the parrot *knows everything*." },
    { prompt: "She is not going to stop by herself.", choice: [
      { text: "Throw a cushion at her.", hint: "Silence her", steps: [
        { flag: "mn_cushion_rowan" },
        { when: NOT(ON("marit")), text: "You lob a cushion over the heads in front. It catches her squarely mid-word." },
        { when: ON("marit"), text: "You pick up your own cushion and bop her with it, squarely, mid-word." },
        SAY("marit", "\"*SLAIN!*\" She clutches it to her chest and keels over sideways onto the floor. \"By a CUSHION! Tell my public I — mmf.\""),
        { text: "The room applauds the cushion. From the floor, her hand comes up and gives you a thumbs-up." },
        AFF("marit", 1, "Played along with her bit"),
        LEARN("marit_like_1")
      ] },
      { text: "\"Shh.\"", steps: [
        { flag: "mn_shushed" },
        ME("\"Shh.\""),
        { text: "She stops at once, mid-word, and turns round to face the screen. For about a minute the room is hers in a different way: very quiet. Then the captain does something dastardly and she cannot help it." },
        AFF("marit", -1, "Shushed her"),
        LEARN("marit_dislike_1")
      ] },
      { text: "Feed her a line: \"And the parrot is the real captain!\"", steps: [
        { flag: "mn_fed_line" },
        ME("\"And the parrot is the real captain!\""),
        SAY("marit", "\"The parrot —\" she points at you in the dark like a conductor \"— is the REAL CAPTAIN! Credit: Vance! I'm writing that down.\" And she does, in a little notebook, by the light of the screen."),
        AFF("marit", 1, "Gave her a good line"),
        LEARN("marit_like_2", "marit_6"),
        WH(ON("inya"), SAY("inya", "\"Don't encourage her.\" Under her breath. \"Rude.\"")),
        FEEL("inya", "rowan", -1, "Egged Marit on through the film")
      ] },
      { text: "Let the room deal with it.", steps: [{ text: "You settle back. The room will deal with it. The room has cushions." }] }
    ] },
    { text: "On screen the ship clears the harbor, sails filling, the band in the soundtrack going berserk." },
    { when: (s) => !s.flags.mn_cushion_rowan, show: "inya" },
    { when: (s) => !s.flags.mn_cushion_rowan, text: (s) => (s.flags.mn_fed_line ? "[[marit|The girl with the bows]] is on to the parrot's backstory" : "[[marit|The girl with the bows]] is on to the heroine's hat") + " when a cushion comes out of the dark from the direction of the green sofa and hits her squarely in the back of the head." },
    { when: (s) => !s.flags.mn_cushion_rowan, ...SAY("marit", "\"*Slain,*\" she says, muffled, from the floor. \"By my own *public.*\" And that, for tonight, is the end of the commentary.") },
    WH((s) => !s.flags.mn_cushion_rowan && ON("inya")(s), { text: "Beside you Inya lowers her throwing arm and looks at the screen as if nothing has happened." }),
    WH((s) => !s.flags.mn_cushion_rowan && ON("inya")(s) && !!s.flags.nm_rings, SAY("inya", "\"Wrist.\" Without looking at you. \"Not shoulder. I told you at the rings.\"")),
    WH((s) => !s.flags.mn_cushion_rowan, LEARN("inya_x_cushion_thrower")),
    // Tomis Buch: Ergebnis steht fest (wird bei den Lichtern ausgezahlt)
    { when: (s) => s.vars.mn_bet === 1 && !!s.flags.mn_cushion_rowan, run: (s) => { s.flags.mn_bet_void = true; } },
    { time: 5 }, TO(1225),
    // ── Erste Rolle (20:25) ──
    { label: "reel2" },
    { text: "The film settles into itself. Swordfights on a staircase. A map that is torn in half and each half carried off by somebody different. The room boos the captain and cheers the heroine and goes quiet, every time, for the parrot." },
    { show: "junho" },
    { text: (s) => "Somewhere on the left sofa [[junho|a boy]] is counting the cannons under his breath. He gets to fourteen and makes a small noise of genuine distress." },
    { show: "inya" },
    { text: (s) => "On the green sofa [[inya|the girl with the bunny clip]] says \"Footwork\" in a voice of contempt at every single sword fight." },
    LEARN("inya_x_film_footwork"),
    { when: (s) => SFS(s) >= 2, show: ["fiona", "sammy"] },
    { when: (s) => SFS(s) >= 2 && ON("fiona")(s), text: "Next to you, very low, Fiona says \"Now: the coat,\" whenever the villain comes on, and on the arm of the sofa Sammy's head comes up like a dog's." },
    { when: (s) => SFS(s) >= 2 && !ON("fiona")(s), text: "From the back sofa, very low, Fiona says \"Now: the coat,\" whenever the villain comes on, and Sammy's head comes up like a dog's." },
    // Die Rolle springt (gegen 20:45)
    { time: 5 }, TO(1243),
    { text: "Halfway through a duel on a yardarm the picture judders, smears sideways, and goes white. The projector makes a sound like a bicycle chain coming off. The room groans." },
    { show: "bex" },
    SAY("bex", "\"BREAKING: nobody panic. Thirty seconds.\" A flashlight clicks on at the back, wobbles, and goes out. \"Twenty seconds, if somebody holds a flashlight.\""),
    SAY("bex", "\"Pattern blue. Everybody stay in your seats.\""),
    // Die Einzige im Raum, die Bex' Evangelion-Anspielung erkennt: Inya (Bibel inya_7, aufgewachsen in Hotels bei Turnieren und Conventions)
    { show: "inya" },
    WH((s) => !KNOWS(s, "inya_7"), SAY("inya", "\"Pattern blue's an Angel.\" Flat, from the green sofa. \"That's worse.\" And, to nobody: \"Grew up in convention hotels. Nothing else on.\"")),
    WH((s) => KNOWS(s, "inya_7"), SAY("inya", "\"Pattern blue's an Angel.\" Flat, from the green sofa. \"That's worse.\"")),
    WH((s) => KNOWS(s, "inya_7"), { text: "Hotels near conventions, she said at Fiona's fire, a tutor and a suitcase. You suspect there was not much else on the television." }),
    LEARN("inya_7"),
    { show: "bex" },
    SAY("bex", "\"Somebody in this room was raised RIGHT.\" Delighted, into the dark. \"Green sofa, see me after. You've got a segment.\""),
    LEARN("bex_x_anime_refs", "bex_x_chat_gets_it"),
    FEEL("bex", "inya", 1, "Caught her Evangelion reference at Movie Night"),
    { when: ON("bex"), jump: "reel_bex" },
    { choice: [
      { text: "Get up and hold the flashlight for her.", hint: "Help", steps: [
        { text: "You pick your way to the back over legs and cushions, find the flashlight by touch, and hold it where she points." }
      ], goto: "reel_fix" },
      { text: "Stay where you are.", steps: [
        { text: "Somebody at the back gets up to help. It takes two minutes, a lot of swearing in a whisper, and a round of applause when the picture comes back." }
      ], goto: "reel_on" }
    ] },
    { label: "reel_bex" },
    { text: "You are already beside her. You pick up the flashlight before she has finished asking." },
    { label: "reel_fix" },
    { flag: "mn_reel_helped" },
    { text: "The film has jumped its sprockets and folded itself into a little gray accordion. Bex's hands go in like a surgeon's: gate open, loop out, sprockets, loop, gate shut. \"Light. Left. LEFT. Your other left. Perfect.\"" },
    { text: "The picture comes back mid-swing, the room cheers the projector more than the hero, and Bex sits back on her heels." },
    SAY("bex", "\"Sources confirm: you hold a flashlight like a pro.\" Quieter: \"Thanks. Most people just shout 'focus'.\""),
    AFF("bex", 2, "Helped her fix the reel in the dark"),
    LEARN("bex_like_5"),
    TELL("bex", "rowan_x_held_torch"),
    { label: "reel_on" },
    { time: 3 }, TO(1252),
    // ── Die stille Szene im Dunkeln (gegen 21:00) ──
    { when: ON("marit"), scene: "mn_dark_marit" },
    { when: ON("inya"), scene: "mn_dark_inya" },
    { when: ON("pippa"), scene: "mn_dark_pippa" },
    { when: ON("tomi"), scene: "mn_dark_tomi" },
    { when: ON("bex"), scene: "mn_dark_bex" },
    { when: ON("fiona"), scene: "mn_dark_fiona" },
    { when: (s) => SEAT(s) === "alone" || !SEAT(s), scene: "mn_dark_alone" },
    { time: 10 }, TO(1290),
    // ── Ende (21:40) ──
    { text: "The last reel. The captain gets what he deserves, which is the sea. The heroine gets the ship. The hero gets the heroine, or possibly the parrot; it is filmed so that either reading is available." },
    { text: "THE END, in letters with curls on them. Somebody cheers. Somebody else, crying, says loudly that they are not crying." },
    { run: (s) => { if (s.minutes < 1300) s.minutes = 1300; } },
    { show: "bex" },
    { text: "The lights come up one bank at a time, and twenty people blink at each other like moles. Bex is already rewinding, the reel ticking backward on her finger." },
    SAY("bex", "\"And that's the night! Cushions back where you found them. Movie night runs every other Thursday, and I remember faces.\""),
    { show: "tomi" },
    { text: "By the door Tomi is counting his takings by feel, without looking, the coins sorted into his palm by their edges." },
    // Tomis Buch
    { when: (s) => !!s.flags.mn_bet_void, ...SAY("tomi", "\"You.\" He holds out ten coins. \"Your bet's void. You backed 'before' and then threw the cushion yourself. You don't back a horse and then shoot it.\" Not angry; a ruling. \"House rules.\"") },
    { when: (s) => !!s.flags.mn_bet_void, coins: 10 },
    { when: (s) => !!s.flags.mn_bet_void, ...LEARN("tomi_x_three_rules") },
    { when: (s) => !!s.flags.mn_bet_void, ...AFF("tomi", -1, "Tried to fix his book") },
    { when: (s) => s.vars.mn_bet === 2 && !s.flags.mn_cushion_rowan, ...SAY("tomi", "\"After the harbor. The favorite came in.\" Fifteen coins, counted into your hand. \"Paid at the lights, like I said.\"") },
    { when: (s) => s.vars.mn_bet === 2 && !s.flags.mn_cushion_rowan, coins: 15 },
    { when: (s) => s.vars.mn_bet === 2 && !!s.flags.mn_cushion_rowan, ...SAY("tomi", "\"You bet 'after' and then threw it before.\" He shows you the page, both sides. \"That's a man paying ten coins to throw a cushion. Respect. The book keeps it.\"") },
    { when: (s) => s.vars.mn_bet === 1 && !s.flags.mn_cushion_rowan, ...SAY("tomi", "\"Before the harbor didn't come in. It never does. The book keeps your ten.\" Not unkind. \"Everybody knows how this goes. That's why it's short odds.\"") },
    { text: "Cushions fly back onto the sofas. People argue on their way to the door about whether the parrot was a real parrot." },
    { show: "junho" },
    SAY("junho", "\"It was real. You could see it breathing. And they fired nineteen cannons without reloading, which I will be putting in writing.\""),
    { prompt: "The parrot. Real or not?", choice: [
      { text: "\"Real. Nobody can fake that much contempt.\"", steps: [{ flag: "mn_parrot_real" }, ME("\"Real. Nobody can fake that much contempt.\""), { text: "Half the room agrees with you loudly. The other half says that is exactly what a fake parrot would want you to think." }] },
      { text: "\"Puppet. You could see the stick.\"", steps: [{ flag: "mn_parrot_fake" }, ME("\"Puppet. You could see the stick.\""), { text: "There is a howl of outrage from the front. Marit, from the floor: \"*Heresy!*\"" }] },
      { text: "Stay out of it.", steps: [{ text: "You stay out of it. It goes on without you, out of the door and down the stairs." }] }
    ] },
    { time: 10 },
    // ── Heimweg mit dem Sitznachbarn ──
    { when: ON("marit"), scene: "mn_walk_marit" },
    { when: ON("inya"), scene: "mn_walk_inya" },
    { when: ON("pippa"), scene: "mn_walk_pippa" },
    { when: ON("tomi"), scene: "mn_walk_tomi" },
    { when: ON("bex"), scene: "mn_walk_bex" },
    { when: ON("fiona"), scene: "mn_walk_fiona" },
    { when: (s) => SEAT(s) === "alone" || !SEAT(s), scene: "mn_walk_alone" }
  ]
});

// ───────────────────────── Im Dunkeln: Marit ─────────────────────────
scene("mn_dark_marit", {
  steps: [
    { show: "marit" },
    { text: "After the cushion, Marit is quiet. It is the loudest quiet you have ever sat next to." },
    { text: "She lasts four minutes. You can see her lips move in the light from the screen, saying the lines a half-second before the actors, and her hands are restless on her knees, as if the silence were something she had to hold up." },
    LEARN("marit_x_cant_stand_quiet"),
    { when: (s) => KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(s), jump: "close" },
    { choice: [
      { text: "Whisper commentary with her, very low.", steps: [
        { text: "You lean over and whisper." },
        ME("\"The captain's going to betray the cook. Look at his eyebrows.\""),
        { text: "She turns her head. In the gray light her grin is enormous." },
        SAY("marit", "\"His eyebrows have been *plotting* since the first reel.\" A whisper, but a stage whisper, and then, catching herself, a real one: \"Thank you. I was going to burst.\""),
        AFF("marit", 1, "Whispered along with her in the dark"),
        LEARN("marit_x_real_voice"),
        { flag: "mn_marit_quiet" }
      ] },
      { text: "Sit still beside her. Don't fill it.", steps: [
        { text: "You don't say anything. You just stay there, close enough that she can tell somebody is." },
        { text: "After a while her hands stop moving. She lets out a breath that is half a laugh." },
        SAY("marit", "\"Quiet's easier with people in it,\" she says, in a voice you have hardly ever heard her use: quick, dry, ordinary. \"Don't tell anyone. I've a reputation.\""),
        LEARN("marit_x_shared_quiet", "marit_x_real_voice"),
        AFF("marit", 2, "Shared the quiet with her"),
        { flag: "mn_marit_quiet" }
      ] },
      { text: "\"You're a lot, you know that?\"", hint: "Tease", steps: [
        ME("\"You're a lot, you know that?\""),
        { text: "In the light from the screen you see it land. She smiles, a performance of a smile, and turns it to the screen." },
        SAY("marit", "\"So I'm told. Regularly. Usually by people in the back row.\""),
        AFF("marit", -2, "Told her she was too much"),
        LEARN("marit_dislike_1"),
        TELL("marit", "rowan_x_marit_too_much"),
        { flag: "mn_marit_toomuch" }
      ] }
    ] },
    { jump: "cushion" },
    { label: "close" },
    { text: "You don't say anything; you just lean a little, so that your shoulder is there. Her hands stop moving." },
    WH((s) => KNOWS(s, "marit_x_shared_quiet"), SAY("marit", "\"You remembered,\" she whispers, in the ordinary voice. \"Quiet's easier with people in it.\"")),
    WH((s) => !KNOWS(s, "marit_x_shared_quiet") && ROUTE("marit")(s), SAY("marit", "\"Like the mixer,\" she whispers, in the ordinary voice. \"When it went quiet. It's easier with you in it. I'm keeping that.\"")),
    WH((s) => !KNOWS(s, "marit_x_shared_quiet") && !ROUTE("marit")(s), SAY("marit", "\"Quiet's easier with people in it,\" she whispers, in a voice you've hardly heard her use: quick, dry, ordinary. \"Don't tell anyone. I've a reputation.\"")),
    LEARN("marit_x_shared_quiet", "marit_x_real_voice"),
    AFF("marit", 2, "Shared the quiet with her"),
    { flag: "mn_marit_quiet" },
    { label: "cushion" },
    // das leere Kissen
    { text: "On her other side the empty cushion sits square and plumped in the flicker. Nobody has sat on it. Twice somebody looked like they might, and she put her hand on it." },
    { when: (s) => !!s.flags.mn_marit_toomuch, jump: "end" },
    { choice: [
      { text: "\"Who's the cushion for?\"", when: (s) => !s.flags.mn_marit_cushion_asked, steps: [
        ME("\"Who's the cushion for?\""),
        { flag: "mn_marit_cushion_asked" },
        { when: (s) => AF(s, "marit") >= 6, jump: "deep" },
        SAY("marit", "\"Saved.\" Ordinary voice, very quick. \"It's a theater thing.\" She watches the screen. \"Not for anybody here.\""),
        LEARN("marit_x_saved_cushion"),
        NOTE("marit", "Keeps the cushion beside her at movie night empty: 'Saved.' She won't say for whom."),
        { jump: "odone" },
        { label: "deep" },
        SAY("marit", "\"Saved.\" A long pause, long for her. \"For somebody who used to clap at everything I did. In the living room. Every play.\" She stops. \"Not here. That's all.\""),
        LEARN("marit_x_saved_cushion"),
        NOTE("marit", "The empty cushion is saved for somebody who used to clap at every play she put on in the living room. Not here."),
        AFF("marit", 1, "Asked about the cushion, and let it be"),
        { label: "odone" }
      ] },
      { text: "Leave the cushion alone.", steps: [{ text: "You leave it. Whatever it's for, it's hers." }] }
    ] },
    { label: "end" },
    // nur, wenn es schon Nähe gibt: der Kopf auf der Schulter (nichts wird erzwungen)
    { when: (s) => !s.flags.mn_marit_toomuch && (AF(s, "marit") >= 6 || !!s.flags.tod_kissed_marit || !!s.flags.tod_named_marit || ROUTE("marit")(s)), jump: "shoulder" },
    { end: true },
    { label: "shoulder" },
    { text: "At the sad part, where the old cook goes down with the galley, she leans sideways until her head is on your shoulder. The orange bows tickle your ear. She does not say anything at all." },
    { choice: [
      { text: "Let her.", steps: [{ text: "You let her. She stays there until THE END, and does not narrate a single word of it." }, AFF("marit", 1, "Let her lean on him in the dark"), { flag: "mn_marit_shoulder" }] },
      { text: "Shift a little, gently.", steps: [{ text: "You shift a little, gently. She sits up at once, as if she had only been reaching for something, and says, ordinary and kind: \"Sorry. Long day. Good film.\"" }] }
    ] }
  ]
});

// ───────────────────────── Im Dunkeln: Inya ─────────────────────────
scene("mn_dark_inya", {
  steps: [
    { show: "inya" },
    { when: (s) => !!s.flags.mn_popcorn, text: "Your popcorn has been sitting between you for half an hour. Halfway through the second reel Inya looks at it, then at you." },
    { when: (s) => !!s.flags.mn_popcorn, ...SAY("inya", "\"Can I?\" She actually waits for the answer.") },
    { when: (s) => !!s.flags.mn_popcorn, choice: [
      { text: "\"Go on.\"", steps: [ME("\"Go on.\""), { text: "She eats it one piece at a time, crunching each separately, as if it might be rationed." }, AFF("inya", 1, "Shared the bag"), LEARN("inya_like_3", "inya_x_be_asked")] },
      { text: "Hold the bag out without a word.", steps: [{ text: "She takes a handful and eats it one piece at a time, crunching each separately." }, AFF("inya", 1, "Shared the bag"), LEARN("inya_like_3")] }
    ] },
    // Mann über Bord
    { text: "On screen it is night. The cook's boy goes over the side in a storm and the camera goes down with him: black water, bubbles, a hand reaching up toward a light that is moving away." },
    { text: "The room laughs, because the storm is a man with a hose. Inya doesn't. She has stopped chewing. Both hands have closed on the deck box in her lap, and she is looking at the arm of the sofa instead of the screen." },
    LEARN("inya_x_grips_deckbox"),
    // Weiß Rowan schon von ihrer Angst vor tiefem Wasser (inya_5, meist aus Truth or Dare: tod_inya_sea), erzählt sie es nicht neu.
    WH((s) => KNOWS(s, "inya_5"), { think: "Deep water. She told me. It doesn't stop being true because it's a man with a hose." }),
    { choice: [
      { text: "Put your sleeve where she can reach it.", when: (s) => !!s.flags.tod_inya_sea, steps: [
        { text: "You do not look at her. You just put your arm along the sofa between you, sleeve first, the way it was at the black water past the rocks." },
        { text: "After a second a hand finds the cuff and takes a fistful of it, exactly as it did then." },
        SAY("inya", "\"Is he out yet?\" Very low, to the sofa arm.")
      ], goto: "out" },
      { text: "Say nothing. Stay where she can feel you're there.", steps: [
        { text: "You don't look at her. You keep watching, and you don't move away." },
        SAY("inya", "\"Is he out yet?\" Very low, to the sofa arm.")
      ], goto: "out" },
      { text: "\"Want me to tell you when it's over?\"", steps: [
        ME("\"Want me to tell you when it's over?\""),
        { text: "For a second she bristles. Then she sees you asked, and didn't decide for her." },
        SAY("inya", "\"…Yes.\""),
        LEARN("inya_x_be_asked")
      ], goto: "out" },
      { text: "\"Scared of a man with a hose?\"", hint: "Tease", when: (s) => !KNOWS(s, "inya_5"), steps: [
        ME("\"Scared of a man with a hose?\""),
        { text: "She looks at the screen again at once, chin up, deck box white-knuckled." },
        SAY("inya", "\"Rude.\" Then nothing for ten minutes."),
        AFF("inya", -2, "Laughed at her in the dark"),
        LEARN("inya_habit", "inya_x_dodges_swimming"),
        TELL("inya", "rowan_x_teased_inya_water"),
        { flag: "mn_inya_teased" },
        { end: true }
      ] }
    ] },
    { label: "out" },
    { text: "You watch it for her. The boy surfaces, grabs a rope, is hauled up dripping and grinning onto the deck." },
    ME("\"He's out. He's on the deck. He's fine.\""),
    { text: "She lets go of the deck box. It takes her two goes." },
    SAY("inya", "\"Rude,\" she says, to the film, and breathes."),
    LEARN("inya_habit"),
    { when: (s) => AF(s, "inya") >= 5, jump: "tell" },
    { text: "She doesn't say anything else, and you don't ask. She does not move away either." },
    AFF("inya", 1, "Didn't make a thing of it"),
    { end: true },
    { label: "tell" },
    { text: "A minute later, eyes on the screen:" },
    { when: (s) => KNOWS(s, "inya_5"), jump: "known" },
    SAY("inya", "\"I don't do deep water. That's the whole sentence.\" A beat. \"If you put it on a list, I'll know.\""),
    LEARN("inya_5"),
    NOTE("inya", "Doesn't do deep water. 'That's the whole sentence.' Told you in the dark at movie night."),
    AFF("inya", 2, "Didn't make a thing of it"),
    { flag: "mn_inya_overboard" },
    { end: true },
    { label: "known" },
    WH((s) => !!s.flags.tod_inya_sea, SAY("inya", "\"You knew. From the rocks.\" A beat. \"You didn't say. Rule one counts in the dark too.\"")),
    WH((s) => !s.flags.tod_inya_sea, SAY("inya", "\"You knew already.\" A beat. \"You didn't say. Good. Keep not saying.\"")),
    AFF("inya", 2, "Didn't make a thing of it"),
    { flag: "mn_inya_overboard" }
  ]
});

// ───────────────────────── Im Dunkeln: Pippa ─────────────────────────
scene("mn_dark_pippa", {
  steps: [
    { show: "pippa" },
    { text: "Pippa hasn't watched the screen for ten minutes. She's been watching the room: the faces in a row, gray and silver, mouths open at the same moment." },
    SAY("pippa", "\"Look at them,\" she breathes. \"Nobody's posing. Nobody knows they've got a face on.\""),
    { text: "She lifts the camera, then lowers it again." },
    SAY("pippa", "\"No flash. Not in a cinema. Not ever without asking.\" A pause. \"Unless I breathe out and hold it four seconds. Then the screen's enough.\""),
    LEARN("pippa_dislike_6", "pippa_x_long_exposure"),
    { text: "She turns the camera, very slightly, toward you." },
    SAY("pippa", "\"Can I? Your face, in the light off the screen. You'll have to keep still for four seconds. You'll be blurry if you laugh.\""),
    LEARN("pippa_x_asks_first"),
    { choice: [
      { text: "\"Go on.\"", steps: [
        ME("\"Go on.\""),
        { text: "She breathes out. The shutter opens with a soft click and stays open. One. Two. On screen the captain is unmasked. Three. The room gasps. Four. Click." },
        SAY("pippa", "\"Got it. You kept still. Nobody keeps still.\" She is very pleased. \"A week. Then you'll see.\""),
        PHOTO("mn_rowan_screen", "Rowan's face lit by a pirate film, a four-second exposure in the dark", { who: ["rowan"] }),
        LEARN("pippa_x_develops_film"),
        AFF("pippa", 1, "Kept still for her"),
        { flag: "mn_pippa_shot_rowan" }
      ] },
      { text: "\"Only if I get to take one of you.\"", when: (s) => AF(s, "pippa") >= 5 || !!s.flags.tod_named_pippa || !!s.flags.tod_kissed_pippa || KNOWS(s, "pippa_x_golden_hour_date") || !!s.flags.tod_pippa_photo, steps: [
        ME("\"Only if I get to take one of you.\""),
        { text: "She goes completely still. Even the strap stops swinging." },
        WH(NOT(PIPPA_SHOT), SAY("pippa", "\"Of me?\" A whisper. \"Nobody ever —\" She stops. Then, before she can change her mind, she lifts the strap over her head and puts the camera in your hands. It is heavier than it looks, and warm.")),
        WH(PIPPA_SHOT, SAY("pippa", "\"Of me? Again?\" A whisper. \"You're making a habit of it.\" Then, before she can change her mind, she lifts the strap over her head and puts the camera in your hands.")),
        SAY("pippa", "\"Breathe out. Hold it. Count four. Don't look at me while you count, look at the picture.\""),
        { text: "You breathe out. In the viewfinder she is gray and silver, looking at the screen, freckles gone to shadow, trying very hard not to look at you. One. Two. Three. Four. Click." },
        WH(NOT(PIPPA_SHOT), SAY("pippa", "\"Oh,\" she says, and takes the camera back and holds it in both hands. \"I'm never in them. I'm never in my own pictures.\"")),
        WH(PIPPA_SHOT, SAY("pippa", "\"Oh,\" she says, and takes the camera back and holds it in both hands. \"That's another one. I'm going to have to start a box for them.\"")),
        PHOTO("mn_pippa_screen", "Pippa in the light of the screen at movie night, taken by Rowan with her own camera", { who: ["pippa"] }),
        LEARN("pippa_3", "pippa_like_2"),
        AFF("pippa", 3, "Took her picture, for once"),
        TELL("pippa", "rowan_x_mn_photographed_pippa"),
        { flag: "mn_pippa_shot_by_rowan" }
      ] },
      { text: "\"No pictures. Just watch the film.\"", steps: [
        ME("\"No pictures. Just watch the film.\""),
        { text: "The camera goes down at once." },
        SAY("pippa", "\"Course. Sorry. Habit.\" Not hurt; she asked so that you could say no. She watches the film after that, mostly."),
        LEARN("pippa_x_asks_first")
      ] },
      { text: "\"Is your roommate seeing anyone, by the way?\"", hint: "Ask about Victoria", when: MT("victoria"), steps: [
        ME("\"Is your roommate seeing anyone, by the way?\""),
        { text: "The camera goes down. In the gray light her face does something small and practiced, like a door being closed quietly so as not to wake anybody." },
        SAY("pippa", "\"Victoria? I don't think so. I can ask, if you like.\" Brightly. \"I'm good at asking things for people.\""),
        WH((s) => ROUTE("pippa")(s) && !!s.flags.date_after_done, { text: "It is the question she told you on the dune she had been waiting for all day. She does not say so. She does not have to." }),
        WH(ROUTE("pippa"), AFF("pippa", -5, "Asked about Victoria after all")),
        WH(NOT(ROUTE("pippa")), AFF("pippa", -2, "Asked her about her roommate")),
        LEARN("pippa_dislike_1"),
        TELL("pippa", "rowan_x_asked_about_victoria"),
        { flag: "mn_pippa_victoria" }
      ] }
    ] }
  ]
});

// ───────────────────────── Im Dunkeln: Tomi ─────────────────────────
scene("mn_dark_tomi", {
  steps: [
    { show: "tomi" },
    { text: "By the door it is darker than anywhere else. Tomi has the cash tin open on his knees and is counting by feel, coins sorted into piles by their edges, lips moving." },
    { text: "Halfway through, a whisper comes from the sofas: two bags, please. He closes the tin and, without looking, puts it in your lap." },
    SAY("tomi", "\"Hold that.\" And he's gone, crouching along the wall with the box."),
    { text: "It is a heavy tin. You have the feeling it is the most trusting thing he has done all week." },
    { time: 3 },
    { text: "He comes back, sits, and holds out his hand. You put the tin in it. He opens it, runs his thumb over the piles, and closes it again." },
    SAY("tomi", "\"All there.\" Not surprised; just recording. \"I knew it would be. I count anyway. That's not about you.\""),
    AFF("tomi", 1, "Held the tin"),
    TELL("tomi", "rowan_x_held_tomis_tin"),
    { flag: "mn_tomi_tin" },
    { text: "On screen the pirates have found the treasure: a chest of gold coins that clink like saucepans." },
    SAY("tomi", "\"Paint on washers,\" he says, professionally. \"And that chest's too small for what they're claiming. That's a forty-percent chest, tops.\""),
    { choice: [
      { text: "\"What's it really worth, then?\"", steps: [
        ME("\"What's it really worth, then?\""),
        SAY("tomi", "\"Really?\" He likes that. You can hear him liking it. \"Gold's only worth what the next man pays you on the dock. Out there, with no dock? It's ballast. They're going to drown rich.\" A beat. \"Good film.\""),
        LEARN("tomi_like_8", "tomi_x_prices_happen"),
        AFF("tomi", 1, "Asked what it was really worth")
      ] },
      { text: "\"Who's all this for, Tomi? The tin.\"", when: (s) => AF(s, "tomi") >= 4 || KNOWS(s, "tomi_x_ground_floor"), steps: [
        ME("\"Who's all this for, Tomi? The tin.\""),
        { text: "For a while he doesn't answer. On screen somebody buries the chest, which he plainly thinks is idiotic." },
        SAY("tomi", "\"Tomorrow's a post Friday.\" Low. \"Every second Friday, a money order goes to my gran. Harbor counter, after class, before Cati's lot shuts it.\""),
        LEARN("tomi_6"),
        NOTE("tomi", "Every second Friday he sends a money order to his grandmother from the harbor post counter."),
        WH((s) => KNOWS(s, "tomi_x_ground_floor"), ME("\"For the flat. The ground floor.\"")),
        WH((s) => KNOWS(s, "tomi_x_ground_floor"), SAY("tomi", "\"Every coin.\" He doesn't ask how you know. He just nods, once, in the dark.")),
        AFF("tomi", 2, "Asked, and listened"),
        { flag: "mn_tomi_gran" }
      ] },
      { text: "\"Friend price, crook price. Same thing?\"", hint: "Tease", steps: [
        ME("\"Friend price, crook price. Same thing?\""),
        { text: "The coins stop clinking." },
        SAY("tomi", "\"Crooks don't write it down,\" he says, perfectly evenly. \"I write it down. Both sides.\" And he goes back to counting, and does not talk to you again until the lights."),
        AFF("tomi", -1, "Called him a crook"),
        LEARN("tomi_dislike_1"),
        TELL("tomi", "rowan_x_called_tomi_crook"),
        { flag: "mn_tomi_crook" }
      ] }
    ] }
  ]
});

// ───────────────────────── Im Dunkeln: Bex ─────────────────────────
scene("mn_dark_bex", {
  steps: [
    { show: "bex" },
    { text: "At the back, in the warm draft of the fan, you can see the whole room: the gray cone of light, the dust turning in it, twenty heads in silhouette, all tilted the same way." },
    SAY("bex", "\"Best seat in the house,\" Bex whispers. \"Film AND audience. Look at Junho. He's counting cannons. Look at Marit. She's mouthing the lines.\" A pause. \"I could do a whole show on this room and never show the film.\""),
    { choice: [
      { text: "\"And you? What's your story?\"", steps: [
        ME("\"And you? What's your story?\""),
        SAY("bex", "\"BREAKING: man asks question in dark room.\" Quick as a slap, and grinning. \"I don't have a story. I have sources.\""),
        { choice: [
          { text: "\"Nice dodge. Try again.\"", steps: [
            ME("\"Nice dodge. Try again.\""),
            { text: "She looks at you for a long moment. In the projector light her face is all edges." },
            { when: (s) => AF(s, "bex") >= 7, jump: "deep" },
            SAY("bex", "\"Off the record?\" Very low. \"I like it in here. In the dark everybody's looking the same way, and nobody's looking at you.\" She flicks the reel to keep it honest. \"Not much of a scoop, is it.\""),
            LEARN("bex_x_likes_cinema_dark", "bex_8"),
            AFF("bex", 1, "Didn't let her dodge"),
            { flag: "mn_bex_story" },
            { end: true },
            { label: "deep" },
            SAY("bex", "\"Nine houses.\" Like a headline. \"Six to seventeen. Nine houses, nine sets of rules, and you learn who's angry with who by teatime or you're out by Friday.\" And then, not like a headline at all: \"That's not news. Don't make it news.\""),
            LEARN("bex_7", "bex_8"),
            NOTE("bex", "Lived in nine houses between six and seventeen. 'That's not news. Don't make it news.'"),
            AFF("bex", 2, "Didn't let her dodge, and kept it"),
            { flag: "mn_bex_story" }
          ] },
          { text: "Let her have the dodge.", steps: [{ text: "You let her have it. She seems almost disappointed, and then relieved, and then she points out that the hero's mustache has moved between two shots." }] }
        ] }
      ] },
      { text: "Trade lines about the film, fast.", steps: [
        ME("\"The captain's going to betray the cook.\""),
        SAY("bex", "\"The cook's going to poison the captain.\""),
        ME("\"The parrot knows.\""),
        SAY("bex", "\"The parrot ALWAYS knows. Sources say the parrot has an agent.\""),
        ME("\"The captain's got a treasure map.\""),
        SAY("bex", "\"A whole pirate film, and not one captain made of rubber.\" Deeply let down. \"Two stars. One Piece has ruined me for normal pirates.\""),
        LEARN("bex_x_anime_refs"),
        // Bex' Lieblingsserie (Bibel bex_like_10); in Hörweite hinten: Tomi an der Tür, Mikoto auf dem roten Sofa, ab sf_stage 2 Fiona und Sammy
        ME("\"The admiral's bringing the whole fleet.\""),
        ...STORY.bexRef("fate_zero", "\"Ionioi Hetairoi.\" A delighted hiss. \"A whole army out of nowhere, on a desert that wasn't there. Rider would've taken that ship in one charge.\"",
          { who: (s) => ["tomi", "mikoto"].concat(SFS(s) >= 2 ? ["fiona", "sammy"] : []), learn: ["bex_like_10"] }),
        { text: "You keep it up for a whole reel, whispering, faster and faster, until somebody in the back row throws a cushion at the pair of you." },
        AFF("bex", 1, "Kept up with her"),
        LEARN("bex_like_2")
      ] },
      { text: "\"Is any of this going on the stream?\"", steps: [
        ME("\"Is any of this going on the stream?\""),
        { text: "The grin goes away." },
        SAY("bex", "\"It's a film night, Storm. Not a scoop.\" Flat. \"People think it's all gossip. It isn't. Some of it's just people.\""),
        AFF("bex", -1, "Treated her like a gossip"),
        LEARN("bex_dislike_2"),
        { flag: "mn_bex_gossip" }
      ] }
    ] }
  ]
});

// ───────────────────────── Im Dunkeln: Fiona (nur Fiona-Route) ─────────────────────────
scene("mn_dark_fiona", {
  steps: [
    { show: "fiona" },
    { text: "Fiona has been marking the deaths. She does it under her breath, out of ten, half a second after each body hits the deck." },
    SAY("fiona", "\"Four. He put a hand out.\" A sword goes in. \"Six. The knees were honest.\""),
    { text: "Then, on the screen, they bury the first mate at sea. The trumpets stop. Two sailors tip a plank, a white sheet slides over the rail, and somewhere at the front a nose is blown." },
    { text: "You wait for the number. It doesn't come." },
    SAY("fiona", "\"They have left his boots on,\" she says instead, very low. \"One takes the boots off. It makes no difference to him. It is for whoever has to stand there and watch.\""),
    { choice: [
      { text: "\"What would you have done for him?\"", steps: [
        ME("\"What would you have done for him?\""),
        { text: "She turns her head. She looks to see whether it's a joke, and it isn't." },
        SAY("fiona", "\"Combed his hair. Found him a clean shirt, the good one.\" At once. \"And you go through the pockets, because there's always something, a bit of string or half a biscuit, and you give it to the boy, because the boy'll want —\""),
        { text: "It has been getting faster, and lighter, and about an octave higher. She hears it. The parasol gets a very straight look." },
        SAY("fiona", "\"…And then the plank,\" she finishes, from the bottom of the crypt."),
        LEARN("fiona_like_5", "fiona_x_real_voice"),
        NOTE("fiona", "At movie night they buried a man at sea with his boots on. She told Rowan how she would have done it, down to what is in the pockets."),
        AFF("fiona", 2, "Asked how I would have done it"),
        { flag: "mn_fiona_asked" }
      ] },
      { text: "Say nothing. Lay your hand on the sofa, palm up, where the glove was.", steps: [
        { text: "You don't say anything. You put your hand down on the cushion between you, palm up, the way the glove was lying." },
        { text: "For most of a reel nothing happens. Then she takes off her own glove, one finger at a time, as if each of them had to be talked into it, and her hand arrives in yours. It is cold, with a knitter's callus on the first finger." },
        SAY("fiona", "\"It is dark,\" she informs the screen. \"Nobody can be held responsible for anything.\""),
        NOTE("fiona", "Held Rowan's hand for most of a pirate film, on the grounds that it was dark."),
        AFF("fiona", 2, "Held out his hand and waited"),
        { flag: "mn_fiona_hand" }
      ] },
      { text: "\"It's only a film, Fiona.\"", hint: "Dry", steps: [
        ME("\"It's only a film, Fiona.\""),
        SAY("fiona", "\"And that is only a sheet.\" She squares the parasol on her own knees. \"I am aware, Mr. Vance. I was speaking professionally.\""),
        { text: "The next corpse gets a two, out loud." },
        LEARN("fiona_dislike_3"),
        AFF("fiona", -1, "Told me it was only a film"),
        { flag: "mn_fiona_film" },
        { end: true }
      ] }
    ] },
    { text: "On the screen the cabin boy salutes with the wrong hand. Before it slides out of the picture, the sheet very clearly breathes in." },
    WH((s) => SFS(s) >= 2, SAY("sammy", "\"He's alive,\" whispers Sammy, appalled, from the arm of the sofa.")),
    WH((s) => SFS(s) < 2, SAY("junho", "\"He's breathing,\" says a voice from the red sofa, deeply upset.")),
    SAY("fiona", "\"He is new to it,\" says Fiona. \"Eight. For the boy.\""),
    LEARN("fiona_like_3")
  ]
});

// ───────────────────────── Allein hinten ─────────────────────────
scene("mn_dark_alone", {
  steps: [
    { text: "At the back on your own you can see everybody and nobody can see you. Twenty heads in silhouette, tilted the same way. The dust turning in the projector beam." },
    { when: (s) => SFS(s) >= 2, show: ["fiona", "sammy"] },
    { when: (s) => SFS(s) >= 2, text: "Behind you, on the back sofa, Fiona is whispering the villain's lines a beat ahead of him, and Sammy is whispering them a beat behind her." },
    { when: (s) => SFS(s) < 2, show: "mikoto" },
    { when: (s) => SFS(s) < 2, text: (s) => "Near you [[mikoto|a thin boy in round glasses]] apologizes, quietly, to the screen every time somebody on it is stabbed." },
    { think: "This is the first time since the ferry I've sat in a room full of people and nobody wanted anything from me." },
    { think: "It's nice. I didn't expect that to be the nice part." },
    { time: 5 }
  ]
});

// ───────────────────────── Heimwege ─────────────────────────
scene("mn_walk_marit", {
  steps: [
    { bg: "workshops_green", show: "marit" },   // raus aus der Lounge, über den Workshop-Rasen
    { text: "Marit takes the stairs down two at a time, cushion under one arm, the empty one under the other." },
    WH((s) => !s.flags.mn_marit_toomuch, SAY("marit", "\"The heroine got the SHIP, Vance! Do you know how rare that is? I'm going to write her a sequel. With a storm. And a second storm.\"")),
    WH((s) => !!s.flags.mn_marit_toomuch, SAY("marit", "\"Well! That was a film!\" Bright and loud, a little too much of both, and she walks a little ahead of you all the way.")),
    { bg: "rare_hall_green", text: "The Quad is dark and the fountain is talking to itself. At the steps of Rare Hall she stops, and for a second the stage voice goes away." },
    WH((s) => !!s.flags.mn_marit_quiet, SAY("marit", (s) => "\"Thank you for sitting with me. People don't always. Sit with me, I mean.\" And then, the voice back on, sweeping up the steps: \"*Good night*, " + (s.flags.marit_cast_rowan ? "BROODING STRANGER" : "Vance") + "!\"")),
    WH((s) => !s.flags.mn_marit_quiet, SAY("marit", "\"Same time in two weeks! I'll save you a cushion.\" A tiny pause. \"A different cushion.\"")),
    { text: "The door of Rare Hall swallows her and her two cushions." },
    { time: 8 },
    { goto: "main_gate", travel: 0 }
  ]
});
// Kann Inya Rowan morgen ranked fordern? Höchstens zwanzig Zeilen Abstand, sieben Tage seit dem letzten Spiel gegen sie (50l-ladder.js)
const MN_INYA_NEAR = (s) => { const L = STORY.ladder, a = L && L.rank(s, "inya"), b = L && L.my(s), d = (s.vars || {}).lad_vs_inya;
  return !!a && !!b && Math.abs(a - b) <= 20 && (d == null || s.day + 1 - d >= 7); };
scene("mn_walk_inya", {
  steps: [
    { bg: "night_path", show: "inya" },
    { text: "Inya walks back to the Commons with you the whole way, deck box in both hands, at the pace of somebody who wants to get to a table." },
    WH((s) => !s.flags.mn_inya_teased, SAY("inya", "\"One whole film. Livvie can't say anything now.\" A pause on the dark path. \"It was all right. The sword fights were a disgrace.\"")),
    WH((s) => !!s.flags.mn_inya_overboard, SAY("inya", "\"What I said in there.\" She doesn't look at you. \"It stays in there.\"")),
    WH((s) => !!s.flags.mn_inya_overboard, ME("\"It stays in there.\"")),
    WH((s) => !!s.flags.mn_inya_overboard, { text: "She nods once, the way she would at a table when the other player concedes a point she was right about." }),
    { bg: "commons_beach" },   // angekommen an der Bungalow-Reihe
    WH((s) => !!s.flags.mn_inya_teased, { text: "She walks the whole way without saying anything at all, and goes up the steps of bungalow 3 without a good night." }),
    WH((s) => !s.flags.mn_inya_teased, SAY("inya", (s) => (MN_INYA_NEAR(s) ? "\"Ranked tomorrow. You're within twenty." : "\"Terraces tomorrow. Bring the deck.") + " Don't be nice about it.\" And she goes up the steps of bungalow 3 two at a time.")),
    { time: 10 },
    { goto: "commons_beach", travel: 0 }
  ]
});
scene("mn_walk_pippa", {
  steps: [
    { bg: "quad", show: "pippa" },   // „as far as the Quad“
    { text: "Pippa walks with you as far as the Quad, camera held against her chest with both hands, as if it had something in it that might spill." },
    WH((s) => !!s.flags.mn_pippa_shot_by_rowan, SAY("pippa", "\"I'll develop yours first. I mean the one you took. I mean —\" She gives up. \"A week. I'll show you before anyone. That's my rule.\"")),
    WH((s) => !!s.flags.mn_pippa_shot_by_rowan, LEARN("pippa_x_show_first")),
    WH((s) => !s.flags.mn_pippa_shot_by_rowan && !!s.flags.mn_pippa_shot_rowan, SAY("pippa", "\"Yours'll be blurry at the edges and sharp in the middle. That's the good kind. A week.\"")),
    WH((s) => !!s.flags.mn_pippa_victoria, SAY("pippa", "\"I'll ask Victoria for you.\" Brightly. \"Good night!\" And she is gone up the steps before you can say anything.")),
    WH((s) => !s.flags.mn_pippa_victoria, SAY("pippa", "\"Good night. Thank you for the wall seat. I mean, for sitting in it.\"")),
    { text: "The door of Rare Hall swings shut behind her, and the Quad is yours and the fountain's." },
    { time: 8 },
    { goto: "main_gate", travel: 0 }
  ]
});
scene("mn_walk_tomi", {
  steps: [
    { bg: "night_path", show: "tomi" },
    { text: "Tomi walks back to the Commons with you, the empty box under one arm and the tin under the other, humming something that is probably the film's theme and probably out of tune." },
    WH((s) => !s.flags.mn_tomi_crook, SAY("tomi", "\"Thirty-one bags. Best Thursday yet.\" He weighs the tin in his hand like a melon. \"The Mess man gets a third. I get a third. The third third, I'll think about.\"")),
    WH((s) => !!s.flags.mn_tomi_gran, SAY("tomi", "\"What I said about Friday.\" Easy. \"That's not public. Public, I price. That, I don't.\"")),
    WH((s) => !!s.flags.mn_tomi_gran, LEARN("tomi_x_public_only")),
    { bg: "commons_beach" },   // an Bungalow 5
    WH((s) => !!s.flags.mn_tomi_crook, { text: "He doesn't say much on the way back. At bungalow 5 he gives you a nod that is perfectly polite and costs nothing." }),
    WH((s) => !s.flags.mn_tomi_crook, SAY("tomi", "\"Night, Wildcard.\" From the step of bungalow 5. \"You hold a tin all right.\"")),
    { time: 10 },
    { goto: "commons_beach", travel: 0 }
  ]
});
scene("mn_walk_bex", {
  steps: [
    { bg: "workshops_green", show: "bex" },
    { text: "You carry the projector case down the stairs for Bex, which she allows, and the reel, which she does not." },
    WH((s) => !s.flags.mn_bex_gossip, SAY("bex", "\"Top Deck tomorrow, seven o'clock. I might do a segment on the reel. Without your name.\" A sideways look. \"Unless you want your name.\"")),
    { bg: "rare_hall_green" },   // an der Treppe von Rare Hall
    WH((s) => !!s.flags.mn_bex_story, SAY("bex", "\"And the other thing.\" At the Rare Hall steps, not looking at you. \"Off the record means off the record.\"")),
    WH((s) => !!s.flags.mn_bex_story, ME("\"It's off.\"")),
    WH((s) => !!s.flags.mn_bex_story, SAY("bex", "\"Good.\" And, quite seriously: \"I'll trade you one, some time. A good one. I keep my bargains.\"")),
    WH((s) => !!s.flags.mn_bex_story, LEARN("bex_6")),
    WH((s) => !!s.flags.mn_bex_gossip, SAY("bex", "\"Night.\" She takes the case off you at the bottom of the Rare Hall steps.")),
    WH((s) => !s.flags.mn_bex_gossip, SAY("bex", "\"See you, space cowboy.\" She takes in your face and grins. \"Tough crowd. My regulars would be screaming.\"")),
    WH((s) => !s.flags.mn_bex_gossip, LEARN("bex_x_anime_refs", "bex_x_chat_gets_it")),
    { text: "She shoulders the case up the steps of Rare Hall, headset round her neck, reel in her hand like a trophy." },
    { time: 8 },
    { goto: "main_gate", travel: 0 }
  ]
});
scene("mn_walk_fiona", {
  steps: [
    { bg: "night_path", show: "fiona" },
    WH((s) => SFS(s) >= 2, { text: "Sammy goes first, thirty steps ahead, collar up. He has announced that he is scouting. He has also promised, in the other voice, not to look round." }),
    { text: "Fiona takes your arm down the night path the way one takes an arm: two fingers inside the elbow, and no comment." },
    SAY("fiona", "\"The man in the long coat was the only person in that film who kept his word.\" She thinks about it. \"Naturally, they drowned him.\""),
    { when: (s) => !!s.flags.mn_fiona_film, jump: "film" },
    { text: "Between two lamps, where it is properly dark, she stops walking." },
    SAY("fiona", "\"But the PARROT!\" Light, quick, and a whole octave too high. \"When it just LOOKED at him! I nearly —\""),
    { text: "She hears it. She shuts her mouth, walks four steps, and clears her throat." },
    SAY("fiona", "\"The parrot,\" she says, from the crypt, \"was adequate.\""),
    LEARN("fiona_6"),
    { choice: [
      { text: "Say nothing about it.", steps: [
        { text: "You say nothing about it. The two fingers inside your elbow become a whole hand, which can't be in the etiquette." },
        LEARN("fiona_like_6"),
        AFF("fiona", 1, "Let the parrot pass") ] },
      { text: "\"It was a very good parrot.\"", steps: [
        ME("\"It was a very good parrot.\""),
        SAY("fiona", "\"It WAS.\" It gets out before she can stop it, and this time she leaves it where it is. \"Flip.\"") ] }
    ] },
    { jump: "door" },
    { label: "film" },
    SAY("fiona", "\"I was short with you.\" It takes her as far as the next lamp. \"People tell me that a thing is only a thing. It is only a costume; it is only a box. You were not to know that. Now you do.\""),
    ME("\"Now I do. Leave the boots off.\""),
    { text: "The corner of her mouth goes, a very little. She takes your arm again, two inches higher up." },
    { label: "door" },
    { bg: "commons_beach" },   // Bungalow 4
    { text: "There is a candle in the window of bungalow 4, and a smell of solder, and somebody inside who has just stopped moving in order to hear better." },
    WH((s) => !!s.flags.date_kiss_fiona, { text: "On the first step she is exactly your height. She seems to have worked that out beforehand. She takes your collar in both hands, sets it straight, and kisses you, briefly, and then once more, because the first one was brief." }),
    WH((s) => !s.flags.date_kiss_fiona, { text: "On the first step she is exactly your height. She takes your collar in both hands and sets it straight. It was straight already. It takes a good deal longer than a collar takes." }),
    SAY("fiona", "\"The same pew in two weeks, Rowan Vance. I shall send the glove ahead.\""),
    { text: "The door closes. Behind it Maisie says, \"Well? Was it a good 'un?\" and Fiona says, in no particular voice at all, \"There was a parrot.\"" },
    { time: 10 },
    { goto: "commons_beach", travel: 0 }
  ]
});
scene("mn_walk_alone", {
  steps: [
    { bg: "quad" },   // über den dunklen Quad
    { text: "You walk back on your own. The Quad is dark, the fountain talks to itself, and somewhere behind you people are still arguing about the parrot." },
    { think: "Two weeks till the next one. I'll pick a seat next time." },
    { time: 12 },
    { goto: "commons_beach", travel: 0 }
  ]
});

})(defineWorld, defineScene);</script>
