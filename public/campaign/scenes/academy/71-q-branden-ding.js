// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: „The Six O'Clock Ding“ — Brandens Streich in der Rare Hall und Annis Werktagsrunde (Quest „Under Sixteen“,
// 71-q-branden.js; QUESTS.md › Branden: „zu festen Zeiten an Fundstellen Dinge ablegen, ohne Annis Runde zu begegnen“). Story-Dateien
// müssen diese Datei NICHT lesen; sie benutzen nur STORY.ding.
//
// WAS HIER LEBT
//   · Annis Runde (rückwirkend, OPEN O-178): An Werktagen ab Tag 8 liest Anni um fünf die Schwarzen Bretter der Rare Hall, auf dem Weg
//     zu denen der Commons („A notice must carry a date“). 17:00–17:14 Lobby (Gästebuch am Empfang, das Brett unter Glas, bis ganz
//     unten), 17:15–17:29 oben im Common Room (das Brett und die Ligatafel der Etagen), 17:30–17:44 wieder unten (die Jahre auf dem
//     Schild der Wohnheime, jedes Jahr), um Viertel vor sechs hinaus. Nicht an Tag 19, 26, 27, 47 und nicht, wenn sie gefallen ist.
//     Sie steht dann als Figur in der Rare Hall (Bühnenplatz, STORY.stageAt); Ansprechen spielt ihr gewöhnliches Gespräch, nur am Tag
//     des Streichs (solange er läuft) die kurze Szene ding_anni.
//   · Brandens vier Küchenwecker (rückwirkend erwähnt in seinem Smalltalk, 93-talk-g4.js): nur ganz aufgezogen klingeln sie.
//       hen     „the Hen“     sechzig Minuten   groß (Größe 3)       tomato  „the Tomato“  fünfundvierzig   mittel (2)
//       rocket  „the Rocket“  dreißig           mittel (2)           egg     „the Egg“     fünfzehn         klein (1)
//   · Vier Fundstellen in der Rare Hall (gate__0), je mit Höchstgröße:
//       karaoke  Common Room, unter der Staubhülle der Karaokemaschine (3)    tin     Common Room, Keksdose („cookie tin“) an der Teeküche (2)
//       shield   Lobby, hinter dem Wohnheimschild auf dem Pokalregal (2)      mail    Lobby, ein leeres Messingpostfach, nur durch den Schlitz (1)
//     und zwei Stellen zum Warten bis zur nächsten Viertelstunde (Lobbysofa, Fenster im Common Room; dort auch Brandens Zettel lesen).
//   · DIE KNOBELEI: Alle vier sollen um sechs zugleich klingeln (17:58–18:02 zählt), also Hen um fünf, Tomato um Viertel nach, Rocket
//     um halb, Egg um Viertel vor sechs; Größen und Annis Runde lassen genau eine Lösung zu (Hen Karaoke, Tomato Schild, Rocket Dose,
//     Egg Postfach). Wer im Raum versteckt, in dem Anni gerade ist, wird erwischt (ding_caught): sie nimmt diesen Wecker mit, trägt
//     nichts ein und bringt ihn abends an Brandens Tür. Kein Scheitern der Quest. Wer zu früh aufzieht, hört ihn allein klingeln
//     (Ereignis ev_ding_lone, wenn Rowan in der Halle ist, bis drei Minuten danach; jemand stellt ihn ab), wer zu spät aufzieht, klingelt
//     nach den anderen. Sichtbar auf der Karte sind nur die Fundstellen (Stellen), nicht die Wecker: versteckt ist versteckt.
//   · Ton: Aufziehen „doom_tick“, jedes Klingeln „ping“ (die Story-Datei spielt das Sechs-Uhr-Klingeln).
//
// SCHNITTSTELLE (STORY.ding)
//   arm(day)                  Schritt: Rowan hat die vier Wecker für Tag day (heute) bekommen
//   live(s)                   heute ist der Streich, die Wecker sind ausgegeben, nichts ist abgerechnet, vor 18:45
//   armed(s, day)             wurden für diesen Tag Wecker ausgegeben?        any(s)  irgendein Wecker versteckt?
//   settle()                  Schritt: abrechnen (vars.ding.res), danach ist live(s) falsch
//   result(s)                 { on, early, late, caught, none, list: [{ t, spot, ring, kind }] } (kind on|early|late|caught|none)
//   settled(s)                abgerechnet?        last(s)  Minute des letzten Klingelns (≥ 18:00) oder 1080
//   roundOn(s, day)           läuft Annis Runde an diesem Tag?          room(m)  "L" | "C" | null: wo Anni um Minute m ist
//   TIMERS, SPOTS, ORDER      Daten (Namen, Laufzeit, Größe; Ort, Raum, Kachel, Höchstgröße, Text „place“ und „from“)
//   CLOCK(m)                  Uhrzeit in Worten („a quarter past five“)        TIMETABLE  Brandens Zettel (Großbuchstaben)
// SPIELSTAND (nur hier geschrieben): s.vars.ding = { day, set: { t: { spot, at } }, caught: [t], lone: [t], res }; Flag ding_caught
//   (einmal erwischt), ding_anni_round (Rowan hat Anni auf ihrer Runde angesprochen).
// ═══════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => { s = cur(s); return (s && s.vars && s.vars.ding) || {}; };
const DV = (s) => { s.vars = s.vars || {}; return s.vars.ding || (s.vars.ding = {}); };
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                          // 0 = Montag (Tag 1 ist ein Montag)
const MIN = (h, m) => h * 60 + (m || 0);
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const AN = (t, o) => SAY("anni", t, o);
const N = (t, o) => Object.assign({ text: t }, o || {});
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];

const TIMERS = {
  hen: { name: "the Hen", run: 60, size: 3, shape: "a hen", look: "a china hen the size of a loaf, with the dial set into her back" },
  tomato: { name: "the Tomato", run: 45, size: 2, shape: "a tomato", look: "a red plastic tomato with a green stalk for a knob" },
  rocket: { name: "the Rocket", run: 30, size: 2, shape: "a rocket", look: "a tin rocket with three fins and the dial in its nose" },
  egg: { name: "the Egg", run: 15, size: 1, shape: "an egg", look: "a white egg no bigger than an egg" }
};
const ORDER = ["hen", "tomato", "rocket", "egg"];
const SPOTS = {
  karaoke: { label: "The karaoke machine", lid: "rare_common_room", room: "C", tx: 9, ty: 4, max: 3, place: "under the karaoke machine's dust cover", from: "under the karaoke machine's dust cover" },
  tin: { label: "The cookie tin", lid: "rare_common_room", room: "C", tx: 2, ty: 4, max: 2, place: "in the cookie tin by the kettle", from: "the cookie tin by the kettle" },
  shield: { label: "The trophy shelf", lid: "rare_lobby", room: "L", tx: 18, ty: 12, max: 2, place: "behind the inter-dorm shield", from: "behind the inter-dorm shield" },
  mail: { label: "The brass mailboxes", lid: "rare_lobby", room: "L", tx: 3, ty: 12, max: 1, place: "in an empty brass mailbox", from: "an empty brass mailbox" }
};
const WAITS = {
  sofa: { label: "The lobby sofa", lid: "rare_lobby", tx: 15, ty: 12 },
  window: { label: "The common-room window", lid: "rare_common_room", tx: 10, ty: 3 }
};
const NO_ROUND = new Set([19, 26, 27, 47]);
const UP = (s) => !(s.flags || {}).anni_hollowed;
const roundOn = (s, d) => { d = d == null ? s.day : d; return d >= 8 && DOWOF(d) <= 4 && !NO_ROUND.has(d) && UP(s); };
// Annis Runde: [von, bis (ausschließlich), Raum, Platz in gate__0]
const ROUND = [[MIN(17), MIN(17, 15), "L", [12, 11]], [MIN(17, 15), MIN(17, 30), "C", [7, 4]], [MIN(17, 30), MIN(17, 45), "L", [17, 12]]];
const room = (m) => { for (const r of ROUND) if (m >= r[0] && m < r[1]) return r[2]; return null; };
const annHere = (s, sp) => roundOn(s) && room(s.minutes) === SPOTS[sp].room;

// Uhrzeit in Worten (zwölf Stunden; auf fünf Minuten gerundet, „just after“/„nearly“ dazwischen)
const HW = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
function CLOCK(m) {
  const r = Math.round(m / 5) * 5, d = m - r, h = Math.floor(r / 60) % 12, mm = r % 60, nx = (h + 1) % 12;
  const t = mm === 0 ? HW[h] + " o'clock" : mm === 15 ? "a quarter past " + HW[h] : mm === 30 ? "half past " + HW[h]
    : mm === 45 ? "a quarter to " + HW[nx] : mm < 30 ? ["", "five", "ten", "", "twenty", "twenty-five"][mm / 5] + " past " + HW[h]
    : ["", "twenty-five", "twenty", "", "ten", "five"][(mm - 30) / 5] + " to " + HW[nx];
  return d > 0 ? "just after " + t : d < 0 ? "nearly " + t : t;
}
const TIMETABLE = "ANNI. WEEKDAYS. FIVE: DESK, SIGNS THE BOOK, LOBBY BOARD (ALL OF IT). QUARTER PAST: UP, COMMON ROOM BOARD, LEAGUE BOARD. "
  + "HALF PAST: DOWN, READS THE SHIELD (EVERY YEAR). QUARTER TO SIX: GONE.";

// Zustand
const armed = (s, d) => peek(s).day === d;
const isSet = (s, t) => !!(peek(s).set || {})[t];
const caughtT = (s, t) => (peek(s).caught || []).indexOf(t) >= 0;
const held = (s, t) => !isSet(s, t) && !caughtT(s, t);
const spotUsed = (s, sp) => { const st = peek(s).set || {}; for (const t of ORDER) if (st[t] && st[t].spot === sp) return t; return null; };
const ring = (s, t) => { const x = (peek(s).set || {})[t]; return x ? x.at + TIMERS[t].run : null; };
const live = (s) => { s = cur(s); return !!s && armed(s, s.day) && !peek(s).res && s.minutes < MIN(18, 45); };
const any = (s) => ORDER.some(t => isSet(s, t));
function result(s) {
  const v = peek(s); if (v.res) return v.res;
  const out = { on: 0, early: 0, late: 0, caught: 0, none: 0, list: [] };
  for (const t of ORDER) {
    const x = (v.set || {})[t], r = x ? x.at + TIMERS[t].run : null;
    const kind = caughtT(s, t) ? "caught" : !x ? "none" : r < MIN(17, 58) ? "early" : r <= MIN(18, 2) ? "on" : "late";
    out[kind]++; out.list.push({ t, spot: x ? x.spot : null, ring: r, kind });
  }
  out.list.sort((a, b) => (a.ring == null ? 9999 : a.ring) - (b.ring == null ? 9999 : b.ring));
  return out;
}
const last = (s) => { let m = MIN(18); for (const x of result(s).list) if (x.kind === "late" && x.ring > m) m = x.ring; return m; };
// erstes zu früh klingelndes Ding, das Rowan noch nicht gehört hat (nur in der Halle)
const loneDue = (s) => { if (!live(s)) return null; const v = peek(s);
  for (const t of ORDER) { const r = ring(s, t); if (r != null && r < MIN(17, 58) && r <= s.minutes && s.minutes - r <= 3 && !caughtT(s, t) && (v.lone || []).indexOf(t) < 0) return t; }
  return null; };
const INSIDE = (s) => { try { if (typeof CMAP !== "undefined" && CMAP && CMAP.A) return CMAP.A.id === "gate__0"; } catch (e) {}
  return ["rare_lobby", "rare_common_room"].indexOf(s.location) >= 0; };

STORY.ding = {
  TIMERS, SPOTS, ORDER, CLOCK, TIMETABLE, room, roundOn, armed, any, live, result, last,
  settled: (s) => !!peek(s).res,
  inside: (s) => INSIDE(cur(s)),
  arm: (day) => ({ run: (s) => { const v = DV(s); if (v.day === (day == null ? s.day : day)) return; s.vars.ding = { day: day == null ? s.day : day, set: {}, caught: [], lone: [] }; }, _h: ["ding_arm"] }),
  settle: () => ({ run: (s) => { const v = DV(s); if (!v.res) v.res = result(s); }, _h: ["ding_settle"] })
};

// ═══════════════ Fundstellen: Wecker verstecken ═══════════════
// Schritt: Wecker t an Stelle sp (Rowan steht dort; die Uhrzeit ist die des Klicks)
const PUT = (t, sp) => ({ run: (s) => { const v = DV(s); v.set = v.set || {}; v.set[t] = { spot: sp, at: s.minutes }; }, _h: ["ding_put", t, sp] });
const PEND = (t, sp) => ({ run: (s) => { DV(s).pend = { t, sp }; }, _h: ["ding_pend"] });
const tooBig = (t, sp) => TIMERS[t].size > SPOTS[sp].max;
const NOFIT = {
  karaoke: "",
  tin: (t) => cap(TIMERS[t].name) + " won't go in the cookie tin. Not with the lid on, and not with any of the cookies either.",
  shield: (t) => cap(TIMERS[t].name) + " sits up behind the shield like a spectator. Anybody reading the engravings would be looking straight at her.",
  mail: (t) => cap(TIMERS[t].name) + " won't go through a mailbox slot. You try it two ways. The slot wins both times."
};
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
for (const sp of Object.keys(SPOTS)) {
  const P = SPOTS[sp], opts = [];
  for (const t of ORDER) {
    const T = TIMERS[t];
    opts.push({ text: "Wind " + T.name + " and hide it here.", when: (s) => held(s, t), steps: tooBig(t, sp)
      ? [N(NOFIT[sp](t))]
      : [
        // Anni im selben Raum: erwischt
        Object.assign(PEND(t, sp), { when: (s) => annHere(s, sp) }),
        { scene: "ding_caught", when: (s) => annHere(s, sp) },
        Object.assign(PUT(t, sp), { when: (s) => !annHere(s, sp) && !caughtT(s, t) }),
        N("You wind " + T.name + " all the way round, until the dial won't go any further, and tuck it " + P.place + ". It ticks.",
          { sfx: "doom_tick", when: (s) => isSet(s, t) && (peek(s).set[t] || {}).spot === sp && (peek(s).set[t] || {}).at === s.minutes })
      ] });
  }
  opts.push({ text: "Not here. Not yet.", steps: [] });
  scene("ding_s_" + sp, { steps: [
    N((s) => {
      const u = spotUsed(s, sp), what = sp === "karaoke" ? "The karaoke machine sits in the corner under its dust cover, like a parrot put to bed."
        : sp === "tin" ? "By the kettle: the cookie tin. Somebody has written ONE EACH on the lid in marker, and somebody else has added a question mark."
        : sp === "shield" ? "The trophy shelf, and on it the inter-dorm shield, with a little brass plate for every year."
        : "The wall of brass mailboxes. In the bottom row, one has no name card and an empty slot.";
      return what + " " + (u ? cap(TIMERS[u].name) + " is already in there, ticking." : "It's " + CLOCK(s.minutes) + ".");
    }),
    { when: (s) => !!spotUsed(s, sp) || !ORDER.some(t => held(s, t)), end: true },
    { choice: opts }
  ] });
}

// ═══════════════ Erwischt (Anni) ═══════════════
// Die Unterscheidung „not noting it / telling you“ (Annis Muster, höchstens einmal je Szene) trägt die Szene.
const PT = (s) => { const p = peek(s).pend || {}; return p.t ? TIMERS[p.t] : TIMERS.hen; };
const PS = (s) => { const p = peek(s).pend || {}; return p.sp ? SPOTS[p.sp] : SPOTS.karaoke; };
scene("ding_caught", { steps: [
  { show: "anni" },
  { run: (s) => { DV(s).fresh = !(s.flags || {}).met_anni; }, _h: ["ding_fresh"] },
  N((s) => "You've got " + PT(s).name + " half wound when somebody behind you clears her throat, once, precisely."),
  N("It's the girl with the red pen and the little book. She has a pencil behind her ear, and she's been reading the noticeboard all the way down.", { when: NF("met_anni") }),
  AN("\"Anneliese Brandt. Anni. I am on the noticeboards.\" A glance at your hands. \"You are on something else.\"", { when: NF("met_anni") }),
  Object.assign(MET("anni", "Anneliese Brandt"), { when: NF("met_anni") }),
  AN("\"Mr. Vance.\" A glance at your hands. \"That is a kitchen timer.\"", { when: (s) => !peek(s).fresh && !(s.flags || {}).ding_caught }),
  AN("\"Mr. Vance. That is another kitchen timer.\"", { when: F("ding_caught") }),
  AN((s) => "\"It is ticking. It is shaped like " + PT(s).shape + ".\" She turns it over. \"It says B. SUNFLOWER on the bottom, in capitals.\""),
  { choice: [
    { text: "\"It's a surprise.\"", steps: [{ say: "rowan", text: "\"It's a surprise.\"" }, AN("\"It would have been.\"")] },
    { text: "\"It's mine.\"", steps: [{ say: "rowan", text: "\"It's mine.\"" }, AN("\"It is not. You would have written your name smaller.\"")] },
    { text: "Say nothing.", steps: [N("You say nothing. She seems to find that more correct than anything you could have said.")] }
  ] },
  AN("\"There is no rule against a kitchen timer. I have looked, once, for a different reason. There is a rule against leaving property in a common room.\""),
  AN("\"I will return it to its owner. I check his corridor at ten in any case.\" She lets it wind down against her palm until it stops. \"I am not noting this. I am telling you.\""),
  { run: (s) => { const v = DV(s), p = v.pend || {}; if (p.t && (v.caught = v.caught || []).indexOf(p.t) < 0) v.caught.push(p.t); v.pend = null; s.flags.ding_caught = true; }, _h: ["ding_caught"] },
  LEARN("anni_x_checks_branden_door"),
  N("She tucks it under her arm with her book and goes back to the noticeboard, where she was. She does not look round again.", { stay: true }),
  { talk: true, time: 1 }
] });

// ═══════════════ Zu früh: einer klingelt allein (nur in der Halle) ═══════════════
const LT = (s) => peek(s).loneNow || "hen";
scene("ding_lone", { steps: [
  { run: (s) => { const t = loneDue(s); if (t) { const v = DV(s); v.loneNow = t; (v.lone = v.lone || []).push(t); } }, _h: ["ding_lone"] },
  N((s) => "From " + SPOTS[((peek(s).set || {})[LT(s)] || {}).spot || "karaoke"].from + ", all on its own: *DING*. " + cap(CLOCK(s.minutes)) + ".", { sfx: "ping" }),
  N("A boy in a blue collar on his way through stops, follows the noise, finds it and switches it off. He puts it on the front desk and gives the ceiling a look, as if the building had done it."),
  { think: "Too early. Branden will have heard that from the bench." },
  { talk: true, time: 1 }
] });
(STORY.world.events = STORY.world.events || []).push({ id: "ev_ding_lone", scene: "ding_lone", once: false, from: "16:00", to: "17:58",
  when: (s) => !!loneDue(s) && INSIDE(s) });

// ═══════════════ Warten bis zur nächsten Viertelstunde, Brandens Zettel ═══════════════
const NEXTQ = (m) => (Math.floor(m / 15) + 1) * 15;
for (const w of Object.keys(WAITS)) {
  scene("ding_wait_" + w, { steps: [
    N((s) => (w === "sofa" ? "The lobby sofa is blue, and gives under you like a tired dog. " : "From the common-room window you can see the bench under the lamp, and Branden on it, sitting on his hands. ")
      + "It's " + CLOCK(s.minutes) + "."),
    { choice: [
      { text: "Wait for the next quarter of an hour.", when: (s) => live(s) && NEXTQ(s.minutes) <= MIN(18), steps: [
        N((s) => w === "sofa" ? "You wait. Blue collars come and go with somewhere to be. Nobody asks where you have to be." : "You wait at the window. Down on the bench Branden holds up his wrist and taps it, twice, very seriously."),
        { run: (s) => { s.minutes = Math.max(s.minutes, NEXTQ(s.minutes)); }, _h: ["ding_wait"] }] },
      { text: "Read Branden's timetable again.", steps: [N("Branden's capitals, pressed so hard they come through on the back: " + TIMETABLE)] },
      { text: "Go on.", steps: [] }
    ] }
  ] });
}

// ═══════════════ Anni auf ihrer Runde (Ansprechen) ═══════════════
const ALINE = {
  L: ["\"Mr. Vance. I am reading the noticeboard. There is a flyer on it from last term.\" A pause. \"I have dated it in pencil. It is a kindness.\"",
    "\"Mr. Vance. Every year on that shield is engraved correctly. I check in case one has changed.\" A pause. \"None has. It is restful.\""],
  C: ["\"Mr. Vance. Somebody has written a word on the league board in green.\" She does not say which word. \"It is not a color.\"",
    "\"Mr. Vance. The cube list on this board adds up. I checked anyway. Somebody should.\""]
};
scene("ding_anni", { steps: [
  { show: "anni" },
  { run: (s) => { DV(s).fresh = !(s.flags || {}).met_anni; }, _h: ["ding_fresh"] },
  AN("\"Anneliese Brandt. Anni. I am on the noticeboards.\" The pen goes behind her ear. \"A notice must carry a date. Somebody has to read to the bottom.\"", { when: NF("met_anni") }),
  Object.assign(MET("anni", "Anneliese Brandt"), { when: NF("met_anni") }),
  AN((s) => { const r = room(s.minutes) || "L", a = ALINE[r]; return a[s.day % a.length]; }, { when: (s) => !peek(s).fresh }),
  AN("\"A notice must carry a date. On weekdays at five I read the Rare Hall's, then the Commons'.\" The pen goes behind her ear. \"Somebody has to read to the bottom.\"",
    { when: (s) => !peek(s).fresh && !(s.flags || {}).ding_anni_round }),
  { flag: "ding_anni_round" }, LEARN("anni_x_noticeboard_round"),
  { talk: true, time: 1 }
] });

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
// Anni: Bühnenplätze (06-talk.js); vor ihnen weichen Tagesplan und Gesprächsplätze. Werktags 17:00–17:44. Ansprechen spielt ihr
// gewöhnliches Gespräch (Stufen-Szene); nur am Tag des Streichs, solange er läuft, die kurze Szene ding_anni (zwei Einträge je Platz).
{
  STORY.stageAt = STORY.stageAt || [];
  const AT = (a, b) => (s) => { try { return !!s && roundOn(s) && s.minutes >= a && s.minutes < b; } catch (e) { return false; } };
  ROUND.forEach(([a, b, r, xy], i) => {
    const lid = r === "C" ? "rare_common_room" : "rare_lobby", spot = ["gate__0", xy[0], xy[1]], on = AT(a, b);
    STORY.stageAt.push({ id: "anni", lid, spot, tag: "ding_round" + i, when: (s) => on(s) && !live(s) });
    STORY.stageAt.push({ id: "anni", lid, spot, tag: "ding_prank" + i, own: true, scene: "ding_anni", when: (s) => on(s) && live(s) });
  });
}
if (typeof window === "undefined") return;
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s || !live(s) || s.minutes >= MIN(18)) return [];
  const out = [];
  for (const sp of Object.keys(SPOTS)) { const P = SPOTS[sp];
    out.push({ id: P.lid + ":ding_" + sp, label: P.label, map: "gate__0", tx: P.tx, ty: P.ty, lid: P.lid, action: { id: "ding_s_" + sp, scene: "ding_s_" + sp } }); }
  for (const w of Object.keys(WAITS)) { const P = WAITS[w];
    out.push({ id: P.lid + ":ding_wait_" + w, label: P.label, map: "gate__0", tx: P.tx, ty: P.ty, lid: P.lid, action: { id: "ding_wait_" + w, scene: "ding_wait_" + w } }); }
  return out;
});
})(defineWorld, defineScene);
