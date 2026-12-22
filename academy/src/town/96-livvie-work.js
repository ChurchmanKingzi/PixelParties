<script>/* 96-livvie-work.js */
// LIVVIE ARBEITET SICHTBAR (Spielgestalter 8.12.2026: „setze Livvie auch tatsächlich sichtbar als Schiri ein. Ab Tag 3 soll sie an den
// Terrassen stehen und (von irgendjemandem bezahlt) beim Schiedsrichtern von unranked Games aushelfen; für ranked fehlt ihr die
// Qualifikation. Und sie soll eine Chance haben, bei Schicht-Jobs, die der Spieler selbst nicht wahrnimmt, aufzutauchen und dann dort
// als arbeitend zu sehen sein“). Bibel: livvie_13 (Terrassen), livvie_14 (fremde Schichten), Bindungen lucas und livvie.
//
// 1. TERRASSEN: ab Tag 3 Mo–Fr 15:00–18:00, Sa/So 13:00–17:00 steht sie auf den Duel Terraces (campus_west 55,46) und pfeift die
//    UNRANKED Tische. Bezahlt stundenweise aus Lucas Brennans Floor-Kasse (Bibel: er leitet den Floor, Zeynep den Ladder-Tisch); für
//    ranked fehlt ihr das Level-1-Ticket des Judging-Tracks, und ab 18:00 übernehmen die schwarzen Jacken (Ladder, 50l-ladder.js —
//    geschlossenes Modul, hier nicht berührt). Szene lw_terr (Hülle talkw_lw_terr mit dem üblichen Menü: Duell, Karte, Geschenk …).
// 2. SCHIRI IM DUELL: Fordert Rowan auf den Terrassen jemanden heraus (duelw_<id>, 49-card-gifts.js), während Livvie dort steht, stellt
//    sie sich an den Tisch (vor dem Duell) und schreibt das Ergebnis unter UNRANKED auf (danach; Trinkgeld möglich). Eingehängt über
//    STORY.duelTalk.duelScene (auch für schon angelegte duelw_*-Szenen). Nicht bei Richtern, Personal, Tomi und Livvie selbst.
// 3. FREMDE SCHICHTEN: ab Tag 4 an manchen Tagen (fester Würfel je Tag, ~55 %) arbeitet sie eine Schicht vom Brett (96-jobs.js, 96-jobs_b.js),
//    die Rowan diese Woche NICHT angenommen und nicht erledigt hat, und steht dann während ihres Fensters neben der Einsatzstelle.
//    Die Fenster liegen um die Terrassenzeit herum; überschneidet sich doch etwas, hat die Schicht Vorrang. Szene lw_shift_<job> (Hülle talkw_lw_shift_<job>).
// Jeder Platz hier weicht, solange Livvie anderswo als Szenen- oder Gesprächsfigur steht (Club Fair, Stadtsamstag, Mamas Küche …);
// die Umgebungszeilen aus 91-ambient.js weichen ihrerseits automatisch, die Abendregel (99-talk-route.js) wickelt die Plätze ein.
// Zustand: flags lw_terr_seen, lw_q_pay, lw_q_ranked, lw_tip_aff; vars lw_terr_day, lw_shift_seen_<job>, lw_ref_day, lw_ref_opp.
(function (world, scene) {
const W = STORY.world, L = W.locations, J = STORY.jobs || {};
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                          // 0 = Montag (Tag 1 ist ein Montag)
const WK = (s) => Math.floor((s.day - 1) / 7);
const IN = (a, b) => (s) => s.minutes >= HM(a) && s.minutes < HM(b);
const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };   // durchmischt
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const T = (id, text, o) => Object.assign({ say: id, text, alias: AL(id) }, o || {});
const ME = (text) => ({ say: "rowan", text });
const N = (text, o) => Object.assign({ text }, o || {});
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const MET_ = (s) => !!(s.flags || {}).met_livvie;
const NEW_ = (s) => !MET_(s);
const V = (s) => (s.vars = s.vars || {});
const pick = (arr, key) => arr.map((x, i) => Object.assign({}, x, { when: ((w) => (s) => (hash(key + "|" + s.day) % arr.length) === i && (!w || w(s)))(x.when) }));

// ── Wo steht Livvie sonst gerade? (Szenen- und Gesprächsplätze; nicht Umgebung, Abendheim und diese Datei) ──
let OTH = null, inCheck = false;
const elsewhere = (s) => {
  if (inCheck) return true;                                             // Rückfrage aus einer anderen Bedingung: hier lieber nicht stehen
  let list = OTH;
  if (!list) {                                                          // erst nach dem Laden (homes.finish) zwischenspeichern
    list = []; for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite === "livvie" && !o._amb && !o._eve && String(o.id).indexOf("#lw_") < 0) list.push(o);
    if (STORY.homes && STORY.homes._done) OTH = list;
  }
  inCheck = true;
  try { return list.some(o => { try { return typeof o.when === "function" ? !!o.when(s) : false; } catch (e) { return false; } }); }
  finally { inCheck = false; }
};

// ── 3. Schichten: Fenster, Stelle neben der Einsatzstelle, Ort der Geschichte ──
// [Job, lid, [Karte, x, y], Tage (DOW), Fenster je Tag (s) → [von, bis]]. Die Fenster liegen um die Terrassen herum (werktags
// 15:00–18:00, am Wochenende 13:00–17:00), vor dem Unterricht oder vor 20:00 (dann spült sie bei Mama, 93-talk-g1.js).
const WEEKDAY = (s) => DOW(s) <= 4;
const SHIFTS = [
  ["ferry", "ferry_dock", ["gate", 39, 34], [2, 5], (s) => DOW(s) === 5 ? ["07:00", "09:30"] : ["07:00", "08:30"]],
  ["nets", "w_net_green", ["fishers_row", 34, 33], [1, 3, 5], () => ["07:00", "08:00"]],   // bis 8: die Umgebungszeile am Job Board (91-ambient.js) kennt w_net_green nicht
  ["grounds", "greenhouse", ["campus_east__3", 11, 4], [0, 1, 2, 3, 4, 5, 6], (s) => WEEKDAY(s) ? ["13:00", "15:00"] : ["09:00", "13:00"]],
  ["card_shop", "card_shop", ["town_north__2", 9, 5], [1, 2, 3, 4, 5, 6], (s) => WEEKDAY(s) ? ["18:00", "19:45"] : ["17:00", "19:45"]],
  ["pawn_sort", "pawn_shop", ["town_north__3", 10, 7], [1, 2, 3, 4, 5], (s) => DOW(s) === 5 ? ["10:00", "13:00"] : ["13:00", "15:00"]],
  ["spa", "spa", ["campus_sw__2", 13, 7], [0, 1, 2, 3, 4, 5, 6], (s) => WEEKDAY(s) ? ["18:00", "20:00"] : ["17:00", "20:00"]],
  ["playtest", "design_lab", ["campus_east__0", 14, 6], [0, 1, 2, 3, 4, 5, 6], (s) => WEEKDAY(s) ? ["13:00", "15:00"] : ["17:00", "20:00"]],
  ["stream_crew", "broadcast_studio", ["campus_east__1", 10, 7], [1, 4], () => ["18:30", "20:00"]],
  ["bar", "bar", ["harbour__1", 12, 5], [0, 2, 3, 4, 5, 6], () => ["18:00", "20:00"]],
  ["draft_floor", "card_shop", ["town_north__2", 4, 7], [4], () => ["18:00", "20:00"]],
].filter(r => L[r[1]] && (!J.DEF || J.DEF[r[0]]));
// Rowan nimmt die Schicht diese Woche selbst wahr (Abschnitt gilt oder diese Woche erledigt): dann nicht Livvie
const rowanOn = (s, id) => { try { return (J.active && J.active(s, id)) || (J.doneWeek && J.doneWeek(s, id)); } catch (e) { return false; } };
// Schicht des Tages: fester Würfel je Tag (~55 %), dann eine der Schichten, die an diesem Wochentag laufen
const shiftOf = (s) => {
  if (!s || s.day < 4) return null;                                    // Tag 3 gehört den Terrassen (nach der Club Fair)
  const h = hash("livvie_shift|" + s.day); if (h % 100 >= 55) return null;
  const today = SHIFTS.filter(r => r[3].indexOf(DOW(s)) >= 0); if (!today.length) return null;
  const r = today[(h >>> 8) % today.length];
  return rowanOn(s, r[0]) ? null : r;
};
const shiftNow = (s) => { const r = shiftOf(s); if (!r) return null; const w = r[4](s); return w && IN(w[0], w[1])(s) ? r : null; };
const onShift = (id) => (s) => { const r = shiftNow(s); return !!r && r[0] === id && !elsewhere(s); };

// ── 1. Terrassen ──
const TERR_WIN = (s) => s.day >= 3 && (WEEKDAY(s) ? IN("15:00", "18:00")(s) : IN("13:00", "17:00")(s));
const terrOn = (s) => TERR_WIN(s) && !shiftNow(s) && !elsewhere(s);

const ROWS = {};
const row = (tag, lid, spot, when, scn) => {
  const r = { id: "livvie", lid, spot, tag: "lw_" + tag, own: true, when, _lw: true };
  Object.defineProperty(r, "scene", { configurable: true, enumerable: true, get() { return ROWS[tag] || scn; } });
  STORY.talkAt.push(r); return r;
};
row("terr", "duel_terraces", ["campus_west", 55, 46], terrOn, "lw_terr");
for (const r of SHIFTS) row("shift_" + r[0], r[1], r[2], onShift(r[0]), "lw_shift_" + r[0]);

// ── Szenen ──
const UNMET = [
  T("livvie", "\"Livvie. Thana. Bungalow three.\" The pencil does not stop. \"Sorry. Working. Hello.\"", { when: NEW_ }),
  MET("livvie", "Livvie Thana")
];

// Terrassen: wer zahlt, warum nicht ranked, die Duelle hier
const Q_PAY = { text: "\"Who's paying you for this?\"", when: (s) => !s.flags.lw_q_pay, steps: [
  ME("\"Who's paying you for this?\""),
  T("livvie", "\"Lucas Brennan. The tall one who crouches.\" She nods up the steps. \"Floor tin. Two an hour to keep the unranked tables honest, so his trainees can stand on the ranked ones.\""),
  T("livvie", "\"I gave him an invoice. He didn't know what to do with it. He paid it twice.\" A pause. \"I gave one back.\""),
  { flag: "lw_q_pay" }, LEARN("livvie_13") ] };
const Q_RANK = { text: "\"Could you judge my ranked games?\"", when: (s) => !s.flags.lw_q_ranked, steps: [
  ME("\"Could you judge my ranked games?\""),
  T("livvie", "\"No. Ranked wants a black jacket and a Level-1 ticket. I've got a gold jacket and a pencil.\""),
  T("livvie", "\"Zeynep won't stamp a result unless the judge on it is on her list. I'm not on her list. I'm on a different list. It's shorter, and it pays on the day.\""),
  { flag: "lw_q_ranked" }, LEARN("livvie_13") ] };
const Q_REF = { text: "\"If I play somebody down here, will you watch it?\"", steps: [
  ME("\"If I play somebody down here, will you watch it?\""),
  T("livvie", "\"If it's unranked and I'm on, I'm watching it whether you like it or not. Lucas pays. You don't.\""),
  T("livvie", "\"Tips are allowed.\" Flat. \"Tips are wages that turned up late.\"") ] };
const Q_TOMI = { text: "\"Does Tomi take bets on these tables?\"", when: (s) => !!s.flags.lw_q_pay && !s.flags.lw_q_tomi && KNOWS(s, "livvie_x_checks_tomi"), steps: [
  ME("\"Does Tomi take bets on these tables?\""),
  T("livvie", "\"He wanted me to tell him who's winning before it's over. I told him that's called cheating, and that it costs extra.\""),
  T("livvie", "\"He said 'how much extra'.\" She writes something down, hard. \"We're not speaking till Thursday.\""), { flag: "lw_q_tomi" } ] };

scene("lw_terr", { steps: [
  VIEW,
  ...pick([
    N("Halfway down the Duel Terraces, under a striped awning, [[livvie|a thin girl with a clipboard]] is standing over two second-years and a disputed Spell. She reads the card aloud, reads the rule aloud and points with her pencil. One of them pays her a coin. So does the other. Neither looks happy, which seems to be the point."),
    N("[[livvie|A thin girl with a clipboard]] is walking the unranked end of the Terraces table by table, the way a waitress walks a café: a glance at each board, a mark on the sheet, on to the next. Somebody calls \"Judge!\" and she is there before the word is finished."),
    N("Two first-years are arguing about whether a Hero that was never placed can be targeted. [[livvie|A pale girl in a mended gold jacket]] slides between them with her pencil up, like a hand in class. \"Unranked table, so the house rules are the rulebook. Page twelve. Out loud, both of you.\""),
    N("A money game on the bottom terrace has drawn a little crowd. At the end of the table [[livvie|a thin girl with a clipboard]] stands with her arms folded and her pencil behind one ear, watching hands, not faces.")
  ], "lw_terr"),
  ...UNMET,
  { when: (s) => !s.flags.lw_terr_seen, jump: "first" },
  { when: (s) => V(s).lw_terr_day === s.day, jump: "again" },
  ...pick([
    T("livvie", "\"Unranked till six. Then the black jackets come down and I go up.\""),
    T("livvie", "\"Third ruling today on the same Artifact. I'm going to charge the card.\""),
    T("livvie", "\"Quick thing — if you see a lad in a green scarf, he owes me a coin for a ruling he didn't like. Rulings you don't like cost the same.\""),
    T("livvie", "\"Most of it's not rules. Most of it's two people who want somebody to say it out loud. I say it out loud. A coin each.\""),
    T("livvie", "\"Lucas came down twice to check on me. He crouched both times. I'm not that short.\"")
  ], "lw_terr_line"),
  { run: (s) => { V(s).lw_terr_day = s.day; } },
  { jump: "menu" },
  { label: "first" },
  T("livvie", "\"I'm on the unranked tables. Friendlies, money games, grudges. Somebody shouts 'judge', I go.\" She taps the clipboard. \"It's paid. That's the whole of why.\""),
  LEARN("livvie_13", "livvie_12"),
  NOTE("livvie", "Referees the unranked tables on the Duel Terraces in the afternoons. Paid by the hour; not allowed to judge ranked games."),
  { flag: "lw_terr_seen" }, { run: (s) => { V(s).lw_terr_day = s.day; } },
  { label: "menu" },
  { choice: [
    Q_PAY, Q_RANK, Q_REF, Q_TOMI,
    { text: "Leave her to her tables.", steps: [N("Somebody further down the steps calls \"Judge!\", and she is gone before you have finished nodding.")] }
  ] },
  { time: 5 },
  { end: true },
  { label: "again" },
  T("livvie", "\"Still on. Still unranked. Still paid.\" She does not look up from the table she is watching."),
  { when: (s) => !s.flags.lw_q_pay || !s.flags.lw_q_ranked, choice: [Q_PAY, Q_RANK, Q_TOMI, { text: "Leave her to it.", steps: [{ think: "She's working. I'll leave her be." }] }] },
  { time: 2 }
] });

// Schichten: was sie dort tut, wer etwas über sie sagt (andere sprechen aus, wie dünn sie ist; sie selbst nie)
const SHIFT_TXT = {
  ferry: [
    N("Crates are coming off the ferry hand to hand along a chain of students. [[livvie|A thin girl in a mended gold jacket]] is in the middle of it, taking every crate as if it weighs nothing and setting it down as if it weighs a great deal."),
    T("abel", "\"That one doesn't stop,\" Captain Stroud says, not quite to you. \"Somebody get some breakfast into her. I tried. She tried to pay me for it.\""),
    T("livvie", "\"Thirty SC for two hours. My arms aren't worth thirty, so it's a good deal for my arms.\" She takes the next crate.")],
  nets: [
    N("On the Net Green the old menders sit in a row on upturned crates, one net across all their knees. Fourth crate along, [[livvie|a pale girl with a clipboard under her crate]] is mending with a wooden needle, as fast as the woman beside her and twice as quiet."),
    T("constance", "\"Mainland hands,\" Constance says, approving. \"Quick. Too thin, though. Like a bit of wire.\""),
    T("livvie", "\"Which knot for the torn bit at the edge?\" The needle does not stop.")],
  grounds: [
    N("Behind the Greenhouse [[livvie|a thin girl in a gold jacket]] is raking cut grass into a barrow very nearly as big as she is. She has pinned her sleeves up with two cyan hair clips."),
    T("silas", "\"She asked for the heavy list,\" Mr. Grieve says. \"I gave her the light one and told her it was the heavy one. Don't you tell her.\""),
    T("livvie", "\"Eighteen SC and the barrow. I'd have done it for fifteen.\" She leans on the rake for exactly one breath. \"Don't tell him that.\"")],
  card_shop: [
    N("Behind the counter at the Sleeve & Binder, [[livvie|a pale girl with a pencil behind one ear]] is sorting a long box of Commons by set and number, faster than the till can ring."),
    T("livvie", "\"Bulk sorting. An hourly rate and all the price stickers I can read.\" She holds one card up to the light. \"This one's worth nine more than it says.\""),
    T("dex", "\"I heard that,\" says Dex, from the back room.")],
  pawn_sort: [
    N("In the back of Second Draw, among the clocks and the diving helmet, [[livvie|a thin girl with a clipboard]] has somebody's whole collection laid out on a card table in neat columns, a price penciled above each one."),
    T("livvie", "\"Somebody's grandad. Twenty-five years of boosters and not one sleeve.\" She lifts a card by its very edges. \"I'm being careful with them. Somebody should have been.\"")],
  spa: [
    N("In the Campus Spa, [[livvie|a pale girl in a mended cardigan]] is folding towels into perfect squares and stacking them in towers of ten. The steam has put a little color in her face."),
    T("selene", "\"Look at that, a bit of pink,\" Ms. Vasquez says, delighted. \"Ten more minutes in the steam and she'll look like a person who eats.\""),
    T("livvie", "\"Which pile are the hand towels?\" She does not look round.")],
  playtest: [
    N("At Wren's long table in the Design Lab, [[livvie|a thin girl with a pencil]] is playtesting somebody else's prototype and writing on the back of every card she plays: a number, an arrow, a question mark."),
    T("livvie", "\"Twelve SC to break somebody's game for them. Not the best money on the island. The easiest.\" She slides a card across. \"This costs two too little. They'll find out in about four turns.\""),
    LEARN("livvie_4")],
  stream_crew: [
    N("Behind the cameras in the Broadcast Studio, [[livvie|a pale girl with a crew lanyard]] is coiling a cable over-under, the proper way, loop after even loop."),
    T("bex", "\"Best cable coiler we've had,\" Bex says into a headset, to nobody. \"Somebody feed that girl after. I mean it.\""),
    T("livvie", "\"Crew shift till eight. Nobody looks at the crew.\" A sideways look. \"That's half the pay.\"")],
  bar: [
    N("Behind the bar of the Mulligan, [[livvie|a thin girl with her sleeves pushed up]] is washing glasses in a sink of gray water at a speed that worries the glasses."),
    T("josie", "\"She's on till eight,\" Josie says, \"and then she's off up the hill to another sink. Two sinks a night. That girl's mostly elbows.\""),
    T("livvie", "\"It's quiet, this side of the bar. Glasses don't argue.\"")],
  draft_floor: [
    N("The Friday Night Draft has filled the Sleeve & Binder to the walls. [[livvie|A pale girl with a clipboard]] is the floor helper: collecting wrappers, counting packs, fetching the judge whenever a hand goes up."),
    T("livvie", "\"Floor help doesn't need a ticket. Legs and a pencil.\" A look at the judge's black lanyard, quick and hungry. \"One day the ticket.\"")],
};
// Antwort auf „How's the shift?“: je Arbeitsort eine, zwei Wochen lang nur einmal
const SHIFT_HOW = {
  ferry: "\"Wet, and paid.\" She checks the rope behind you as if you might have untied it. \"Everybody's in a hurry to get off a boat. Nobody ever looks at who's holding it.\"",
  nets: "\"Three sisters, four versions of every story, one net.\" The needle doesn't slow down. \"I'm paid for the net. The stories are extra, and they're not charging.\"",
  grounds: "\"Green.\" She looks at her hands. \"It doesn't come off. I'm thinking of calling it a manicure.\"",
  card_shop: "\"Forty-one people have asked if we've got the good packs.\" Flat. \"I say they're all good. It's true for one in twelve.\"",
  pawn_sort: "\"You find out what people need money for.\" She turns a ring over and puts it in the right tray. \"Mostly it's the same three things.\"",
  spa: "\"Warm.\" She says it as if it were a number in the good column. \"They don't take anything off for warm. I asked.\"",
  playtest: "\"I'm being paid to lose on purpose and say why.\" The corner of her mouth goes up. \"Some people do it for nothing.\"",
  bar: "\"Paid.\" A beat. \"That's how it is. Paid.\"",
  draft_floor: "\"Eleven wrappers under one chair.\" She holds up the bag. \"There was a coin in one. I handed it in. I'm telling you so somebody knows.\"",
};
for (const r of SHIFTS) {
  const id = r[0], k = "lw_shift_seen_" + id;
  scene("lw_shift_" + id, { steps: [
    VIEW,
    { when: (s) => V(s)[k] === s.day, jump: "again" },
    SHIFT_TXT[id][0],
    ...UNMET,
    ...SHIFT_TXT[id].slice(1),
    LEARN("livvie_14"),
    NOTE("livvie", "Picks up the shifts on the job board that nobody else has taken that week."),
    { run: (s) => { V(s)[k] = s.day; } },
    { choice: [
      { text: "\"Need a hand?\"", steps: [
        ME("\"Need a hand?\""),
        T("livvie", "\"It's my shift. Get your own.\" Then, because it is good business: \"There's another slip on the board Monday. I'll show you which one's worth it.\""),
        AFF("livvie", 1, "Offered to help on my shift"), { flag: "lw_aff_help" } ], when: (s) => !s.flags.lw_aff_help },
      { text: "\"How's the shift?\"", steps: [
        ME("\"How's the shift?\""), { run: (s) => { V(s)["lw_how_" + id] = s.day; } },
        T("livvie", SHIFT_HOW[id] || "\"Paid.\" A beat. \"That's how it is. Paid.\"") ], when: (s) => !V(s)["lw_how_" + id] || s.day - V(s)["lw_how_" + id] > 13 },
      { text: "Leave her to her work.", steps: [{ think: "She's working. I'll leave her be." }] }
    ] },
    { time: 5 },
    { end: true },
    { label: "again" },
    T("livvie", "\"Still here. Still paid.\" She does not stop working."),
    { time: 2 }
  ] });
}

// Hüllen mit dem üblichen Menü (Duell, Karte, Geschenk …): wrapOf gibt es erst in 99-talk-route.js, darum über homes.finish
const H = STORY.homes;
if (H && typeof H.finish === "function" && !H.finish.__lw) {
  const fin = H.finish;
  H.finish = function (api) {
    try {
      if (api && api.wrapOf) {
        ROWS.terr = api.wrapOf("livvie", "lw_terr", "talkw_lw_terr");
        for (const r of SHIFTS) ROWS["shift_" + r[0]] = api.wrapOf("livvie", "lw_shift_" + r[0], "talkw_lw_shift_" + r[0]);
      }
    } catch (e) { console.error("[Livvie] Hüllen:", e); }
    return fin.apply(this, arguments);
  };
  H.finish.__lw = true;
}

// ── 2. Schiri im Herausforderungs-Duell auf den Terrassen ──
const NOREF = new Set(["livvie", "lucas", "zeynep", "hana", "mika", "juno", "tomi"]);
const STAFF = (id) => { const E = STORY.evening; return !!(E && E.STAFF && E.STAFF.has && E.STAFF.has(id)); };
const REF = (id) => (s) => s.location === "duel_terraces" && !NOREF.has(id) && !STAFF(id) && terrOn(s);
const REFD = (id) => (s) => V(s).lw_ref_day === s.day && V(s).lw_ref_opp === id;
const refPre = (id) => [
  ...pick([
    N("Before the cards are even out, [[livvie|a thin girl with a clipboard]] is standing at the end of the table with her pencil up.", { when: REF(id) }),
    N("[[livvie|A pale girl in a mended gold jacket]] arrives at your table the way weather arrives: you look up and she is simply there, clipboard ready.", { when: REF(id) }),
    N("Somebody two tables over says \"Judge?\" and [[livvie|the girl with the clipboard]] says \"After this one,\" and comes to yours instead.", { when: REF(id) })
  ], "lw_ref_in_" + id),
  ...pick([
    T("livvie", "\"Unranked table, so it's mine. Lucas pays, you don't. Play clean and I'll be bored.\"", { when: REF(id) }),
    T("livvie", "\"I'm the judge for this one. Not ranked, not stamped, still watched. Shuffle where I can see it.\"", { when: REF(id) }),
    T("livvie", "\"Any questions, ask me. Any arguments, also ask me. Arguments are quicker with a third person.\"", { when: REF(id) })
  ], "lw_ref_say_" + id),
  { when: REF(id), run: (s) => { V(s).lw_ref_day = s.day; V(s).lw_ref_opp = id; } },
  { when: REF(id), ...LEARN("livvie_13") }
];
const refPost = (id) => [
  { when: REFD(id), say: "livvie", alias: AL("livvie"), text: (s) => (hash("lw_ref_out|" + s.day + "|" + id) % 2)
    ? "\"Clean game.\" She writes the result on her sheet, under UNRANKED. \"Nobody stamps it. It happened anyway.\""
    : "\"Result's on my sheet.\" She turns the clipboard so you can see the line: both names, a score, a tick. \"No appeals. Unranked appeals cost more than the game.\"" },
  { when: REFD(id), choice: [
    { text: "Tip her a coin.", when: (s) => (s.coins || 0) >= 1, steps: [
      { coins: -1 },
      T("livvie", "\"Tips are wages that turned up late.\" She pockets it without any ceremony at all, which is its own kind of thank you."),
      Object.assign(AFF("livvie", 1, "Tipped me for refereeing"), { when: (s) => !s.flags.lw_tip_aff }), { flag: "lw_tip_aff" } ] },
    { text: "\"Thanks, ref.\"", steps: [
      ME("\"Thanks, ref.\""),
      T("livvie", "\"Ref.\" She tries the word out. \"I like that. It sounds like it's on a payslip.\"") ] }
  ] },
  { when: REFD(id), run: (s) => { delete V(s).lw_ref_day; delete V(s).lw_ref_opp; } }
];
const patched = new Set();
const patch = (name) => {
  if (!name || patched.has(name)) return name;
  const sc = STORY.scenes[name]; if (!sc || !Array.isArray(sc.steps)) return name;
  const id = name.slice("duelw_".length); if (NOREF.has(id)) { patched.add(name); return name; }
  const st = sc.steps, i = st.findIndex(x => x && Object.prototype.hasOwnProperty.call(x, "duel"));
  if (i < 0) return name;
  const j = (st[i + 1] && st[i + 1].time != null) ? i + 2 : i + 1;
  st.splice(j, 0, ...refPost(id));
  st.splice(i, 0, ...refPre(id));
  patched.add(name); return name;
};
const DT = STORY.duelTalk;
if (DT && typeof DT.duelScene === "function" && !DT.duelScene.__lw) {
  const orig = DT.duelScene;
  DT.duelScene = function (id) { return patch(orig.apply(this, arguments)); };
  DT.duelScene.__lw = true;
  for (const k of Object.keys(STORY.scenes || {})) if (k.indexOf("duelw_") === 0) patch(k);
}

STORY.livvieWork = { shiftOf, shiftNow, terrOn, SHIFTS };
})(defineWorld, defineScene);
</script>
