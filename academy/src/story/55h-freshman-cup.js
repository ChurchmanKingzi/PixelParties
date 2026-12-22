<script>/* 55h-freshman-cup.js */
// DER FRESHMAN CUP (Bibel: Kalender freshman_cup Tag 19–20, Agenda 16/19/20, Timeline t_cup_day1/t_cup_named/t_cup_final,
// Quests q_freshman_cup, q_inya_just_bell, q_baylee_harvest Schritt 4, q_victoria_aesthetics Schritt 2). Spielgestalter 9.12.2026:
// Rowans Runden sind echte Duelle (mustWin: false), dazwischen kurze, wechselnde Momente.
//
//   ANMELDUNG (Tag 16, Practice Night auf den Duel Terraces, 18:25–21:15): Zeynep mit den Formularen neben ihrem Ladder-Stempel.
//     Unterschreiben (Flag cup_registered), nach dem Preis fragen, „Not this year“ (Flag cup_declined) oder „Not yet“ (nichts).
//     Nachzügler: cup_signup_late, Tag 17–18 12:00–17:30 auf dem Campus (Zeynep: Schluss Donnerstag um sechs), nur ohne beide Flags.
//     Ohne Anmeldung spielt Rowan nicht, sieht aber zu (cup_watch) und verliert bei Coach Rox an Ansehen (Quest-Fail-Text).
//   TAG 19 (vars.cup_st: 1 Liste gesehen · 2 eingecheckt · 3 Runde 1 · 4 Runde 2 + Mittag · 5 Runde 3 · 6 Runde 4 · 7 Cut):
//     cup_roster (07:40–10:20, überall): die Liste an den Arenatüren in Klarnamen, „KABOOM, Inya.“ Rowans Wahl, wie er sie behandelt
//       (vars.cup_inya: same/quiet/shield/claim/ask/chuck). Hat sie es ihm am Vorabend selbst gesagt (Flag inya_told_rowan, 55i), hat
//       die Wahl eine andere Fassung. Setzt knows_inya_name (gelesen in 55g) und inya_name_out (gelesen hier im Cut und in 55i).
//     cup_checkin (09:00): Lucas und Anni am Richtertisch, Pilars Armbinden, Tomis Wettbuch (eine Wette, 5/10/20 SC; Linien siehe BOOK;
//       Georgie hat keine Linie: unter sechzehn, Satzung). cup_r1 (ab 10:20): Spielerbesprechung, Runde 1, danach auf dem Bildschirm die
//       zweite Desk (Cas und Victoria; Nathan sagt seine Hand laut an und verliert; Georgie gewinnt in elf Minuten, nie im Bild).
//     cup_r2: Gideon an Tisch eins; danach Baylees Geländer (neun Wörter), die Scouts oder Gideons Tisch; Mittag mit Tabelle und Tisch-Wahl.
//     cup_r3: Rowans Spiel, dann Rana gegen Freya am Matchball (vars.cup_rana: steady/coach/choke). cup_r4: die Bubble. cup_cut.
//     Swiss-Paarung nach Bilanz aus POOLS (keine Georgie vor dem K.-o.; Tomi spielt nicht, er führt das Buch). 4 Siege = Setzplatz 2,
//     3 Siege = Setzplatz 8 (statt Ashton), sonst draußen (vars.cup_seed). Gegner: vars.cup_o1…cup_o4; Duelle cup_r1…cup_r4.
//     Ohne Anmeldung: cup_watch (10:40–14:30, Campus): Pilars Läuferjob (20 SC), Buch, Desk, Rana am Geländer, Cut.
//   TAG 20 (8 Auslosung · 9 Viertelfinale · 10 Halbfinale + Pause · 11 Finale + Preis):
//     cup_draw (nur Top 8, 10:00 Arena): Hana, Gani führt über die Bühne, Georgie zählt Schritte. cup_spoon (Draußen, Terraces 11–13 Uhr):
//     Nathans Wooden-Spoon-Klammer, ein lockeres Duell. cup_f8_a/b/c: Türen 14:00, Viertelfinale (Duell = Spiel 1, Spiel 2 erzählt),
//     Halbfinale (1–1, Duell entscheidet), Pause mit dem L.-MANN-Stuhl, Finale (Spiel 1 in Zug sechs verloren, weil Rowan den Counter
//     hielt – Lilias Zeile in 55e –, Spiel 2 gewonnen, Duell = Spiel 3), Preis um 17:30 (fertig vor sunny_stand 17:45).
//     Zuschauer wählen ihren Platz (vars.cup_seat: room/maisie/pippa). Klammer: BR(s); Standard wie t_cup_final.
//     Sieg: 400 SC, Unwarranted Burst of Courage (Quest-Belohnung), Flag freshman_cup_won (55e setzt daraus lilia_due), Rox +1.
//     Gideon verliert: wer ihm in den Gang folgt, sieht den Stift brechen. cup_tomi_pays zahlt offene Wetten nach (Tag 20 abends–22).
// Abweichungen von der Bibel: nur Dome 1 und 2 (keine „Domes 1–4“/gallery tables); Victoria sitzt am Pult und spielt nicht (kein 0–4);
//   keine Teilnehmerzahl im Text; Setzliste 1 Georgie, 2 Gideon, 3 Magnus, 4 Inya, 5 Eberhart, 6 Fiona, 7 Noor, 8 Ashton (passt zu den
//   Standard-Paarungen 1–8, 4–5, 2–7, 3–6 und Georgie–Inya im Halbfinale). Bex nennt Rowan auf der Bühne „the Wildcard“, nicht seinen
//   Online-Namen. Keine Vorzeichen auf Tag 26 oder den Visitor. Neue Fakten: data/knowledge/k69-freshman-cup.json.
// Practice Night (Tag 16, nach cup_signup) und Inyas Woche danach stehen in 55j-cup-week.js: wer dort schon bei Tomi gewettet hat
//   (vars.cup_stake), bekommt im BOOK hier keine zweite Wette (Sprungmarke book_old); Lehr-Wissen der Practice Night liest cup_r1/RANA.
(function(world, scene){
const W = STORY.world;
const V = (s) => s.vars || (s.vars = {});
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const NOT = (f) => (s) => !f(s);
const AND = (...f) => (s) => f.every(g => g(s));
const OR = (...f) => (s) => f.some(g => g(s));
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AL = { georgie: "Girl with the plush dragon", gideon: "Boy in white gloves", magnus: "Boy with a tablet", eberhart: "Boy with a scar",
  noor: "Girl with a rulebook", mikoto: "Apologetic boy", victoria: "Girl with a parasol", cas: "Boy with a microphone", ashton: "Boy with a rose",
  leona: "Girl with a satchel", kenji: "Boy with headphones", gani: "Boy on the headset", lucas: "Judge in a cardigan", anni: "Girl with a red pen",
  pilar: "Girl with a red ribbon", bex: "Girl in a cat-ear headset", vivienne: "Woman at the desk", fiona: "Girl in black lace",
  sammy: "Boy in a long black coat", trixie: "Girl in a striped shirt", tobias: "Boy with a broken nose", hedda: "Girl with a megaphone",
  vicar: "The Chancellor", rox: "Coach", inya: "Girl with the bunny clip", maisie: "Girl in welding goggles", pippa: "Girl with a camera", freya: "Girl under a book" };
const SAY = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const TH = (t, o) => Object.assign({ think: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const MT = (id) => (s) => !!(s.flags || {})["met_" + id], UN = (id) => (s) => !(s.flags || {})["met_" + id];
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);
const SET = (k, v) => ({ run: (s) => { V(s)[k] = v; } });
const AT = (t) => ({ run: (s) => { s.minutes = Math.max(s.minutes, HM(t)); } });
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const MINE = new Set(["cup_signup", "cup_signup_late", "cup_roster", "cup_checkin", "cup_r1", "cup_r2", "cup_r3", "cup_r4", "cup_cut", "cup_watch",
  "cup_draw", "cup_spoon", "cup_f8_a_in", "cup_f8_a_out", "cup_f8_b", "cup_f8_c", "cup_tomi_pays"]);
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

// ═══════════════ Zustand, Bilanz, Klammer ═══════════════
const ST = (s) => V(s).cup_st || 0;
const STEP = (n) => ({ run: (s) => { V(s).cup_st = Math.max(ST(s), n); } });
const REG = F("cup_registered");
const TOLD = F("inya_told_rowan");
const DU = (s, k) => (s.duels || {})[k] === "won";
const KEYS = ["cup_r1", "cup_r2", "cup_r3", "cup_r4"];
const WINS = (s, n) => KEYS.slice(0, n).filter(k => DU(s, k)).length;
const SEED = (s) => V(s).cup_seed || 0;
const IN8 = (s) => SEED(s) > 0;
const NUM = ["nothing", "one", "two", "three", "four"];
const REC = (s, n) => { const w = WINS(s, n); return NUM[w] + " and " + NUM[n - w]; };
const WORDS = (n) => ({ 5: "five", 10: "ten", 15: "fifteen", 20: "twenty", 25: "twenty-five", 30: "thirty", 35: "thirty-five", 50: "fifty",
  60: "sixty", 70: "seventy", 100: "a hundred", 140: "a hundred and forty" })[n] || String(n);
// Klammer: { qf: [[a, b, Sieger] ×4], sf: [[a, b, Sieger] ×2], fin: [a, b, Sieger] }. Setzplatz 2: Rowan statt Ashton in der unteren Hälfte
// (Georgie–Noor, Inya–Magnus | Rowan–Fiona, Gideon–Eberhart). Setzplatz 8 oder draußen: 1–8, 4–5, 2–7, 3–6 wie t_cup_final.
const BR = (s) => {
  if (SEED(s) === 2) {
    const q3 = DU(s, "cup_qf") ? "rowan" : "fiona";
    const s2w = q3 === "rowan" ? (DU(s, "cup_sf") ? "rowan" : "gideon") : "gideon";
    const fw = s2w === "rowan" ? (DU(s, "cup_final") ? "rowan" : "georgie") : "georgie";
    return { qf: [["georgie", "noor", "georgie"], ["inya", "magnus", "inya"], ["rowan", "fiona", q3], ["gideon", "eberhart", "gideon"]],
      sf: [["georgie", "inya", "georgie"], [q3, "gideon", s2w]], fin: ["georgie", s2w, fw] };
  }
  const x = SEED(s) === 8 ? "rowan" : "ashton";
  const q1 = x === "rowan" ? (DU(s, "cup_qf") ? "rowan" : "georgie") : "georgie";
  const s1w = q1 === "rowan" ? (DU(s, "cup_sf") ? "rowan" : "inya") : "georgie";
  const fw = s1w === "rowan" ? (DU(s, "cup_final") ? "rowan" : "gideon") : s1w === "inya" ? "gideon" : "georgie";
  return { qf: [["georgie", x, q1], ["inya", "eberhart", "inya"], ["gideon", "noor", "gideon"], ["magnus", "fiona", "magnus"]],
    sf: [[q1, "inya", s1w], ["gideon", "magnus", "gideon"]], fin: [s1w, "gideon", fw] };
};
const CHAMP = (s) => BR(s).fin[2];
const FOE = { 2: { qf: "fiona", sf: "gideon", final: "georgie" }, 8: { qf: "georgie", sf: "inya", final: "gideon" } };
const VS = (st, id) => (s) => !!FOE[SEED(s)] && FOE[SEED(s)][st] === id;
const ALIVE = (st) => (s) => IN8(s) && (st === "qf" || (DU(s, "cup_qf") && (st === "sf" || DU(s, "cup_sf"))));
const NM = { georgie: "Georgie", inya: "Inya", gideon: "Gideon", magnus: "Magnus", fiona: "Fiona", eberhart: "Eberhart", noor: "Noor", ashton: "Ashton", rowan: "you" };

// ═══════════════ Swiss: Gegner nach Bilanz ═══════════════
const POOLS = {
  1: () => ["leona", "sammy", "trixie", "mikoto"],
  2: (w) => w ? ["noor", "eberhart"] : ["hedda", "tobias"],
  // Feste Schlusstabelle (CUT_READ): bei 2–0 kommt Magnus vor Gideon, bei 1–1 nie Ashton (er steht am Ende auf Platz acht, wenn Rowan draußen ist)
  3: (w) => w === 2 ? ["magnus"] : w === 1 ? ["sammy", "tobias", "mikoto"] : ["hedda", "trixie", "mikoto", "leona"],
  4: (w) => w === 3 ? ["gideon", "magnus"] : w === 2 ? ["ashton"] : w === 1 ? ["nathan"] : ["trixie", "hedda", "mikoto", "leona"]
};
const ALLO = ["leona", "sammy", "trixie", "mikoto", "noor", "eberhart", "hedda", "tobias", "gideon", "magnus", "ashton", "nathan"];
const PICK = (s, r) => {
  const w = WINS(s, r - 1), done = [1, 2, 3, 4].map(i => V(s)["cup_o" + i]).filter(Boolean);
  let a = POOLS[r](w).filter(id => done.indexOf(id) < 0);
  if (!a.length && r === 4 && w === 2) a = ["sammy", "tobias", "trixie", "leona"].filter(id => done.indexOf(id) < 0);
  if (!a.length) a = ALLO.filter(id => done.indexOf(id) < 0 && id !== "gideon" && id !== "magnus");
  const placed = [V(s).placement_r2, V(s).placement_r3], fresh = a.filter(id => placed.indexOf(id) < 0), b = fresh.length ? fresh : a;
  return b[Math.floor(Math.random() * b.length)];
};
const PAIR = (r) => ({ run: (s) => { if (!V(s)["cup_o" + r]) V(s)["cup_o" + r] = PICK(s, r); } });
const OPP = {
  leona: { full: "Leona Helical",
    look: "A girl you are almost sure you have met takes the chair opposite: gold jacket, satchel, a face that will not stay in the memory.",
    lookMet: "Leona takes the chair opposite so quietly that the chair seems to notice before you do.",
    pre: ["\"Which of your cards would you least like to see on my side of the table?\" Mild and even. \"Don't tell me. I'll find out.\"", LEARN("leona_deck")],
    win: ["\"That's fair.\" She agrees with it, and the subject is closed."],
    lose: ["\"Your Spell. My turn.\" She hands the card back across the table. \"It was the right one to borrow. I thought you'd want to know.\""] },
  sammy: { full: "Sammy Counts",
    look: "A slight boy in a long black coat sits down opposite very slowly, as if the chair had been warned.",
    lookMet: "Sammy sits down opposite very slowly, coat and all, and lets the silence run one beat too long.",
    pre: ["\"Somebody at this table,\" he intones, \"will not see the next round.\" Then, in an ordinary voice: \"It's Swiss. Everyone sees it. It just sounded better.\"", LEARN("sammy_deck", "sammy_x_two_voices")],
    win: ["\"The end comes for us all.\" Low. Then, ordinary and rather pleased: \"Mine came on turn seven. That's later than last time.\""],
    lose: ["\"It is done.\" The low voice wobbles and gives up. \"I won a Cup game. I won a CUP game. Sorry. It is done.\""] },
  trixie: { full: "Trixie Hollis",
    look: "A gap-toothed girl in a yellow-and-black striped shirt bounces into the chair opposite and wishes the whole dome good morning.",
    lookMet: "Trixie bounces into the chair opposite and wishes you, the judge and a passing wasp good morning.",
    pre: ["\"Cup day! My bees have been up since five. So have I.\" A wide gap-toothed smile. \"Sorry in advance, they're very excited.\"", LEARN("trixie_deck")],
    win: ["\"Off you go, my lovely.\" That is to the last bee on the board. Then, to you: \"Good game! You've got a lovely hum about you.\""],
    lose: ["\"BANG!\" She claps both hands over her mouth. Through them: \"Sorry. Sorry! Good game. The bees say good game as well.\""] },
  mikoto: { full: "Mikoto Yamaguchi",
    look: "A thin boy with a bowl of black hair and round glasses sits down opposite, stands up, sits down again and apologizes to the chair.",
    lookMet: "Mikoto sits down opposite, stands up, sits down again and apologizes to the chair.",
    pre: ["\"Hi, hi, sorry. My skeletons heal each other.\" A bright, helpless giggle. \"So it's going to take a while. Sorry about the while.\"", LEARN("mikoto_deck")],
    win: ["\"Oh no, you're really good.\" He laughs, nearly cries, laughs again. \"Sorry. Good game, Stormy. Can I call you Stormy? Sorry.\""],
    lose: ["\"I WON?\" The whole dome turns round. \"Sorry. Sorry, everybody. Thank you. They kept healing. They just kept healing!\""] },
  noor: { full: "Noor Al-Sayed",
    look: "A quiet girl in a blue hijab sits down opposite and sets a rulebook beside her deck, tabs outward.",
    lookMet: "Noor sits down opposite and sets her rulebook beside her deck, where both of you can reach it.",
    pre: ["\"I play the clock, and I will announce each step.\" She inclines her head. \"Not to unsettle you. So that neither of us has to wonder.\"", LEARN("noor_deck")],
    win: ["\"Correct.\" She closes the rulebook she never opened. \"Your fifth turn. I should like to have played it myself.\""],
    lose: ["\"Time.\" Gently, as a fact about the world. \"The clock was never against you, Mr. Vance. It was only never with you.\""] },
  eberhart: { full: "Eberhart von Düsterwald",
    look: "A short, thickset boy with a dueling scar through one eyebrow sits down opposite and gives you a short, correct bow of the head instead of hello.",
    lookMet: "Eberhart sits down opposite, sleeves shoved up over thick arms, and gives you the short bow of the head that replaces hello.",
    // O-195: Nach seinem Wechsel (Quest „The Regimen“, Flag eberhart_calls_rowan) sagt er „Rowan“.
    pre: [SAY("eberhart", (s) => "\"" + (((s && s.flags) || {}).eberhart_calls_rowan ? "Rowan" : "Vance") + ". Iron Parade.\" He waits. Nothing else seems to be needed."), LEARN("eberhart_deck")],
    win: ["\"Good.\" He studies the board a long time. \"Your fourth turn was exact. I will practice against it.\""],
    lose: ["\"Discipline.\" He squares his deck. \"You had more cards. I had more turns. It is the same thing, later.\""] },
  hedda: { full: "Hedda Njord",
    look: "A tiny girl with green hair and flowers behind both ears drops into the chair opposite. A megaphone goes on the floor, within reach.",
    lookMet: "Hedda drops into the chair opposite and parks her megaphone on the floor, within reach, like a second deck.",
    pre: ["\"A record is a SCORE, not a verdict.\" She points at you. \"Forests get knocked down all the time. Ask any forest.\"", LEARN("hedda_deck")],
    win: ["\"FINE.\" Then, to her deck, much quieter: \"We regroup. Forests regroup.\""],
    lose: ["\"DEFENDED!\" Half the dome jumps. She sits down again, pink to the ears. \"…Sorry. Good game. Defended, though.\""] },
  tobias: { full: "Tobias Crowe",
    look: "A black-haired boy with a broken nose sits down opposite, hood up under his jacket, and prices your deck box with one look.",
    lookMet: "Tobias sits down opposite, hood up under his jacket, and gives your deck box the look of a man pricing it.",
    pre: ["\"Dead easy, this.\" He cuts his deck once. \"Sid ain't had his breakfast.\"", LEARN("tobias_deck")],
    win: ["\"Fair's fair, yeah?\" One short nod. \"You never looked at Sid once.\""],
    lose: ["\"Nothing personal, yeah?\" He squares his deck. \"Sid just ain't fond of storms.\""] },
  gideon: { full: "Gideon Pryce",
    look: "A slim boy in white gloves takes the chair opposite, squares his deck to the table's edge and does not offer his hand.",
    lookMet: "Gideon takes the chair opposite, squares his deck to the table's edge and does not offer his hand.",
    pre: ["\"Mr. Vance.\" Softly. \"Unbeaten, both of us. I did wonder which of us the pairings meant to embarrass.\"", LEARN("gideon_deck", "gideon_x_no_handshake")],
    win: ["\"Well played, Mr. Vance.\" Each word set down separately, like a coin he expects back. \"I shall remember the sequence.\""],
    lose: ["He removes one glove, finger by finger, and puts it on again. \"I had been told you were interesting. I shall correct my source.\""] },
  magnus: { full: "Magnus Prospero",
    look: "A broad-shouldered blond boy sits down opposite with a tablet, checks it, and only then looks at you.",
    lookMet: "Magnus sits down opposite, checks his tablet, and only then looks at you.",
    pre: ["\"This week's list is sixty-one point four percent against storm decks.\" He lays the tablet face down. \"I rounded down for you.\"", LEARN("magnus_deck", "magnus_x_no_loved_deck")],
    win: ["\"Good game.\" Very carefully, very politely, as if the words might break. \"I'll update the number.\""],
    lose: ["\"Sixty-one point four.\" He turns the tablet face up again. \"The number was right. It usually is.\""] },
  ashton: { full: "Ashton Beaumont-Lyle",
    look: "A tall boy with violet hair swept into one smooth dome sits down opposite, lays a rose beside his deck and smiles at the gallery before he smiles at you.",
    lookMet: "Ashton sits down opposite, lays his rose beside his deck and smiles at the gallery before he smiles at you.",
    pre: ["\"Shall we give them something, old thing?\" A lazy drawl. \"They've had such a dreary morning. All that quiet.\"", LEARN("ashton_deck")],
    win: ["\"Oh, well done.\" The drawl drops away for half a second. \"No, really. Your seventh turn was the best thing in this dome today.\""],
    lose: ["\"Pollution, I'm afraid.\" He picks up the rose. \"It gets into everything. Frightfully sorry. I'm not.\""] },
  nathan: { full: "Nathan Whisper",
    look: "Nathan crosses the dome at a trot and stops dead when he sees whose name is opposite his on the board.",
    lookMet: "Nathan crosses the dome at a trot and stops dead when he sees whose name is opposite his on the board.",
    pre: ["\"ROWAN! It's US! Okay. Okay. I'm not saying my hand out loud this time.\"", LEARN("nathan_deck")],
    win: ["\"That's fine. THAT'S FINE.\" He shakes your hand far too hard. \"One and three is a record. It's a bad record, but it's MINE.\""],
    lose: ["\"I beat my ROOMMATE!\" Every head in the dome turns. In a very loud whisper: \"I beat my roommate. In the CUP.\""] },
};
const ORD = ["", "one", "two", "three", "four"];
const ROUND = (r, id) => {
  const c = OPP[id], one = (x) => typeof x === "string" ? SAY(id, x) : x;
  return [
    { label: "r" + r + "_" + id },
    { show: id, for: 3 },
    IF(UN(id), N(c.look)),
    IF(MT(id), N(c.lookMet)),
    MET(id, c.full),
    ...c.pre.map(one),
    { duel: "cup_r" + r, arena: "holoarena", opponent: id, opponentName: c.full, mustWin: false,
      onWin: [...c.win.map(one), AFF(id, 1, "A proper Cup game"), NOTE(id, "Lost to Rowan in round " + ORD[r] + " of the Freshman Cup.")],
      onLose: [...c.lose.map(one), AFF(id, 1, "A proper Cup game"), NOTE(id, "Beat Rowan in round " + ORD[r] + " of the Freshman Cup.")] },
    WITNESS([id], "rowan_deck"),
    { time: 6 },
    { jump: "r" + r + "_end" }
  ];
};
const BLOCK = (r) => [
  PAIR(r),
  ...ALLO.map(id => ({ when: (s) => V(s)["cup_o" + r] === id, jump: "r" + r + "_" + id })),
  { jump: "r" + r + "_end" },
  ...[].concat(...ALLO.map(id => ROUND(r, id))),
  { label: "r" + r + "_end" }
];

// ═══════════════ Tomis Buch (eine Wette; Georgie hat keine Linie) ═══════════════
const ODDS = { own8: 2, own: 6, fiona8: 4, gideon: 2, inya: 4 };
STORY.cup = Object.assign(STORY.cup || {}, { ODDS });   // auch für Tomis Buch an der Practice Night (55j-cup-week.js)
const WONBET = (s, line) => line === "own8" ? IN8(s) : line === "fiona8" ? true : line === "own" ? CHAMP(s) === "rowan" : CHAMP(s) === line;
const BETTING = (s) => !!V(s).cup_bet && !!V(s).cup_stake && !V(s).cup_paid;
const BOOK = [
  { show: "tomi" },
  N("Tomi has the inside of his binder lid chalked with names and prices, and a queue of three in front of him that he is serving all at once."),
  // schon an der Practice Night gewettet (55j-cup-week.js): keine zweite Wette
  { when: (s) => !!V(s).cup_stake, jump: "book_old" },
  SAY("tomi", "\"Wildcard! The book's open. Public prices only, paid in full at the end. One bet a customer, nothing over twenty, no exceptions.\""),
  { choice: [
    OPT("\"Me. Top eight.\"", [SET("cup_bet", "own8"), SAY("tomi", "\"Two to one. Loyal. I like loyal, it's cheap to price.\"")], { when: REG }),
    OPT("\"Me. The whole Cup.\"", [SET("cup_bet", "own"), SAY("tomi", "\"Six to one, and I'm being generous, because I've seen you play and I've seen Georgie play.\"")], { when: REG }),
    OPT("\"Fiona Blackwood, top eight.\"", [SET("cup_bet", "fiona8"), SAY("tomi", "\"Four to one.\" A sharp look. \"You know something. Don't tell me what. I'd only have to price it.\"")],
      { when: (s) => KNOWS(s, "fiona_4") }),
    OPT("\"Pryce, for the Cup.\"", [SET("cup_bet", "gideon"), SAY("tomi", "\"Two to one. Safe money. He'd hate that you called him safe.\"")], { when: MT("gideon") }),
    OPT("\"Inya, for the Cup.\"", [SET("cup_bet", "inya"), SAY("tomi", "\"Four to one.\" He chalks it without a joke, which for Tomi is a speech. \"Good. Somebody should.\"")], { when: MT("inya") }),
    OPT("\"What about Georgie?\"", [
      SAY("tomi", "\"Under sixteen. No line.\" The patter stops dead. \"The Charter says no stakes on a minor, and my book says it louder.\""),
      LEARN("tomi_x_no_minors"),
      AFF("tomi", 1, "Asked, and took the answer") ]),
    OPT("\"Not today, Tomi.\"", [SAY("tomi", "\"Wise. Boring, but wise.\"")])
  ] },
  IF((s) => !!V(s).cup_bet, { choice: [
    OPT("Five Smug Coins.", [SET("cup_stake", 5), { coins: -5 }], { when: (s) => (s.coins || 0) >= 5 }),
    OPT("Ten Smug Coins.", [SET("cup_stake", 10), { coins: -10 }], { when: (s) => (s.coins || 0) >= 10 }),
    OPT("Twenty Smug Coins.", [SET("cup_stake", 20), { coins: -20 }], { when: (s) => (s.coins || 0) >= 20 }),
    OPT("\"On second thought, no.\"", [SET("cup_bet", null), SAY("tomi", "\"Cold feet are free. Everything else costs.\"")])
  ] }),
  IF((s) => !!V(s).cup_stake, SAY("tomi", (s) => "\"" + WORDS(V(s).cup_stake) + " in, written down, both sides.\" He shows you the line. \"Paid at the end. I keep my book honest.\"")),
  IF((s) => !!V(s).cup_stake, LEARN("tomi_x_honest_book")),
  { jump: "book_end" },
  { label: "book_old" },
  SAY("tomi", (s) => "\"Wildcard! You're in the book already. Since Tuesday, " + WORDS(V(s).cup_stake) + " on your line.\" He taps it. \"One bet a customer. I don't care how lucky you feel.\""),
  { label: "book_end" },
  { exit: "tomi" }
];
// Abrechnung der Linien `lines`: Gewinn = Einsatz × (Quote + 1); danach gilt die Wette als bezahlt
const SETTLE = (lines) => [
  ...[].concat(...lines.map(line => [5, 10, 20].map(k => IF((s) => BETTING(s) && V(s).cup_bet === line && V(s).cup_stake === k && WONBET(s, line),
    { coins: k * (ODDS[line] + 1) })))),
  IF((s) => BETTING(s) && lines.indexOf(V(s).cup_bet) >= 0 && WONBET(s, V(s).cup_bet), SAY("tomi", (s) => "\"Wildcard! Your line came in.\" He counts it into your hand, coin by coin: " +
    WORDS(V(s).cup_stake * (ODDS[V(s).cup_bet] + 1)) + ". \"Don't look so surprised. I'm the one who should look surprised.\"")),
  IF((s) => BETTING(s) && lines.indexOf(V(s).cup_bet) >= 0 && !WONBET(s, V(s).cup_bet), SAY("tomi", "\"Your line's gone, Wildcard.\" He crosses it out, neatly, both sides. \"The book's honest. Sometimes that's the bad news.\"")),
  { run: (s) => { if (lines.indexOf(V(s).cup_bet) >= 0) V(s).cup_paid = true; } }
];

// ═══════════════ Bausteine: die zweite Desk, Rana am Geländer, Nachtrag Liste ═══════════════
const DESK = [
  { show: "cas" }, { show: "victoria" },
  N("On the screen over the dome door the Top Deck's second desk is live: two chairs, one camera, and a feed from the far tables. A ticker calls it THE SECOND DESK."),
  SAY("cas", "\"And Whisper — oh, he's telling us. He's telling his opponent. Ladies and gentlemen, Nathan Whisper is narrating his own hand.\""),
  N("He is. Two tables down, Nathan is explaining his next turn to the boy opposite, loudly, card by card, with feeling. The boy opposite is taking notes."),
  SAY("victoria", "\"The Creature on the left has a very sorrowful border.\" Complete, serious, unhurried. \"Somebody has painted the evening into it. It is about to be destroyed.\""),
  SAY("cas", "\"It — yes. Destroyed. Thank you, Victoria. Whisper is down to his last —\""),
  SAY("victoria", "\"The palette of the card that destroyed it is cheaper. I should like that on the record.\""),
  N("Beside the feed the chat is scrolling in capitals. MORE CARD LADY. WHO IS SHE. LET HER TALK. Nobody in the chat is asking about Nathan's game."),
  N("Nathan loses with his whole hand described aloud. The feed never once cuts to Georgie's table, at the far end. It never does. She has already won, in eleven minutes, without looking up."),
  LEARN("victoria_x_second_desk", "nathan_x_narrates_hand"),
  WITNESS(["cas", "victoria", "bex"], "victoria_x_second_desk"),
  { exit: "cas" }, { exit: "victoria" }
];
const RANA = [
  { show: "rana" }, { show: "freya" },
  N("At the next table Rana Marika is playing Freya Nordlicht, and Rana has it. Everybody on the rail can see she has it: one attack, lethal, the cards already in her hand."),
  N("Her hand stops over the card. Hovers. Goes to a different card, the safe one, and stops again. Across the dome Ms. Kirishima is watching the table, and only the table."),
  TH("She's repeating the year. Everyone knows. She knows everyone knows. And her hand won't go down."),
  IF((s) => KNOWS(s, "rana_x_finishes_alone"), TH("On Tuesday, on the top terrace, it never stopped once. It only stops when somebody's watching.")),
  { choice: [
    OPT("Catch her eye. Just a look: you've got it.", [SET("cup_rana", "steady")]),
    OPT("Say it very low, to the rail: \"Finish it.\"", [SET("cup_rana", "steady"),
      N("Ms. Kirishima's eyes come to you for exactly one second, weigh it, and go back to the table. Two words. Not a line. She lets it stand.")]),
    OPT("Tell her the line. She needs the line.", [SET("cup_rana", "coach")]),
    OPT("Look away. It isn't yours to watch.", [SET("cup_rana", "choke")])
  ] },
  IF((s) => V(s).cup_rana === "steady", N("Rana's eyes flick up once, find you, and go back down. The hand moves. One card, the right one, put down hard. Freya looks at the board and offers her hand. It's over.")),
  IF((s) => V(s).cup_rana === "steady", N("Rana sits very still for a moment. Then she gathers her cards, signs the slip and walks out without looking at the rail.")),
  IF((s) => V(s).cup_rana === "steady", AFF("rana", 1, "Did not make it a thing")),
  IF((s) => V(s).cup_rana === "coach", ME("\"Rana. The Attack. Now.\"")),
  IF((s) => V(s).cup_rana === "coach", SAY("hana", "\"Hold.\"", { alias: "Head judge" })),
  IF((s) => V(s).cup_rana === "coach", N("The whole table freezes. Ms. Kirishima crosses the dome, writes your name down in one line, and tells Rana she may continue. Rana plays the Attack. She wins.")),
  IF((s) => V(s).cup_rana === "coach", SAY("rana", "\"I had it.\" She does not look at you. She looks at the slip. \"I had it. Did I ask?\"")),
  IF((s) => V(s).cup_rana === "coach", AFF("rana", -2, "Coached me from the rail")),
  IF((s) => V(s).cup_rana === "coach", AFF("hana", -1, "Coaching from the rail")),
  IF((s) => V(s).cup_rana === "choke", N("When you look back, the safe card is on the table and the moment has gone. Freya draws, thinks, and turns it round in two turns. Rana signs the slip without reading it.")),
  IF((s) => V(s).cup_rana === "choke", N("She walks out of the dome very fast, deck box in one fist. Nobody on the rail says anything, which is the kindest and the worst thing they could do.")),
  { exit: "rana" }, { exit: "freya" },
  LEARN("rana_x_cup_match_point"),
  { flag: "cup_rana_seen" }
];
const ROSTER_LATE = [
  IF(NF("knows_inya_name"), N("On the way you pass the roster pinned to the arena doors: every first-year in alphabetical order, by legal name. Under K, a name the whole crowd is reading: KABOOM, Inya.")),
  IF(NF("knows_inya_name"), LEARN("inya_secret", "inya_8", "inya_x_roster")),
  IF(NF("knows_inya_name"), { flag: "inya_name_out" }),
  IF(NF("knows_inya_name"), { flag: "knows_inya_name" })
];

// ═══════════════ Tag 16: Anmeldung (Practice Night) ═══════════════
const SIGN = [
  SAY("zeynep", "\"Name. Legal name, Vance. The roster goes up in legal names. It is not my rule. I would have made it.\""),
  N("You sign. She stamps the form with the ladder stamp, because it is the stamp she has, and files it face down on the pile."),
  SAY("zeynep", "\"Registered. Saturday the top eight play in the Great Arena. Friday you play whoever the pairings give you.\" A pause. \"Eat breakfast.\""),
  { flag: "cup_registered" },
  NOTE("zeynep", "Registered Rowan for the Freshman Cup at Practice Night."),
  AFF("rox", 1, "Signed up for the Cup")
];
const DECLINE = [
  SAY("zeynep", "\"Noted.\" She writes something on her ledger, briefly. \"Coach Delgado reads this list. I tell you only so it is not a surprise.\""),
  { flag: "cup_declined" },
  NOTE("zeynep", "Rowan declined to enter the Freshman Cup.")
];
scene("cup_signup", { steps: [
  { show: "zeynep" },
  N("The Terraces are strung with lamps tonight, and every table is claimed. At the foot of the steps Zeynep sits behind a folding table with a stack of forms beside her ladder stamp."),
  N("The sign taped to the front says FRESHMAN CUP. FIRST-YEARS ONLY. ENTRY FREE. CLOSES THURSDAY 6 PM. Under it, smaller, in her own hand: I DO NOT EXTEND IT. I HAVE BEEN ASKED."),
  SAY("zeynep", "\"Vance.\" She does not look up. \"Freshman Cup. Four rounds on Friday, the top eight on the arena stage on Saturday. Are you in?\""),
  { choice: [
    OPT("\"I'm in.\"", SIGN),
    OPT("\"What does the winner get?\"", [
      SAY("zeynep", "\"Four hundred Smug Coins. A cup.\" A pause. \"It is small and, I am told, ugly. And your name on the arena wall, in paint.\""),
      SAY("zeynep", "\"Also everyone watches. Some people count that as a prize. I count it as a condition.\""),
      { choice: [
        OPT("\"Then I'm in.\"", SIGN),
        OPT("\"Let me think about it.\"", [SAY("zeynep", "\"Thursday at six.\" She taps the sign. \"Think quickly.\"")]),
        OPT("\"Not this year.\"", DECLINE)
      ] } ]),
    OPT("\"Not this year.\"", DECLINE),
    OPT("\"Not tonight. I'll come back.\"", [SAY("zeynep", "\"Thursday at six.\" She taps the sign. \"People always come back at five past.\"")])
  ] },
  { time: 5 }
] });
scene("cup_signup_late", { steps: [
  { show: "zeynep" },
  N("Zeynep falls into step beside you with a folder under her arm, as if she had been walking this way anyway."),
  SAY("zeynep", "\"For the record, Vance. The Freshman Cup list closes at six on Thursday. Your name is not on it.\""),
  SAY("zeynep", "\"I am not persuading you. I am informing you. Persuading is Tomi's department.\""),
  { choice: [
    OPT("\"Put me down.\"", [SAY("zeynep", "\"I have a form.\" She has a form. She also has a pen."), ...SIGN]),
    OPT("\"I'm sitting this one out.\"", DECLINE)
  ] },
  { exit: "zeynep" },
  { time: 4 }
] });

// ═══════════════ Tag 19: die Liste an den Arenatüren ═══════════════
scene("cup_roster", { steps: [
  { show: "nathan" },
  IF(REG, SAY("nathan", "\"ROWAN! The list's up! The Cup list! We're on a DOOR! Come on, come ON, everybody's already there!\"")),
  IF(AND(NOT(REG), F("cup_declined")), SAY("nathan", "\"Rowan! The Cup list's up and you're not ON it! You said NO? Who says no? Come and look anyway, everybody's there!\"")),
  IF(AND(NOT(REG), NF("cup_declined")), SAY("nathan", "\"Rowan! The Cup list's up and you're not ON it! Did you FORGET? Come and look anyway, everybody's there!\"")),
  { goto: "great_arena", travel: 8 },
  { show: "zeynep" },
  N("A crowd has formed at the arena doors. Zeynep is pinning the last corner of the roster flat: every first-year in alphabetical order, by legal name, the way the Charter wants it."),
  IF(REG, N("You find your own name halfway down, looking oddly official. Then you notice that nobody is reading anywhere near it.")),
  N("Everybody is reading the K's. Between two names nobody cares about, in the same plain type as all the others: KABOOM, Inya."),
  SAY("nathan", "\"Kaboom. Like the GAME Kaboom? Like the guy who — like the whole —\" He stops. For Nathan, stopping is an event. \"Wait. Inya's INYA?\""),
  { show: "inya" },
  N("Inya is standing right in front of the list with her deck box held in both hands. Her face is doing nothing at all, very carefully."),
  N("Behind her the whispering has started, the reverent kind. Two Rare Hall girls who walked past her yesterday want to say good morning. A Commons boy says \"Bell\" to nobody, like a complaint."),
  { show: "magnus" },
  N("A blond boy holds up his tablet beside her head. On it is a Hero card: a blond girl with two big white bows and a sailor collar, at a card table."),
  SAY("magnus", "\"Statistically that's a resemblance.\" He looks from the card to her and back. \"Ninety-something percent, conservatively.\""),
  SAY("inya", "\"Yeah, yeah, I know. I don't play it. Don't care.\" Fast and bored, before he has finished. Her thumb has gone to the end of one mint tail."),
  { exit: "magnus" },
  { show: "gideon" },
  N("Only one person in the crowd is not surprised. A slim boy in white gloves passes behind her on his way in, and does not even glance at the door."),
  SAY("gideon", "\"Miss Bell.\" Exactly as yesterday. The smallest bow of the head. Then he is gone into the arena."),
  { exit: "gideon" },
  { when: UN("inya"), jump: "after_inya" },
  IF(TOLD, TH("She told me herself, on Thursday night. Now a door is telling everybody else, and she can't take any of it back.")),
  IF(AND(NOT(TOLD), OR(F("inya_gid_terraces_done"), F("inya_gid_bday_done"))), TH("Pryce knew. All those little courtesies about the island and her file. He knew, and he wanted her to know he knew.")),
  IF(AND(NOT(TOLD), NF("inya_gid_terraces_done"), NF("inya_gid_bday_done"), (s) => KNOWS(s, "inya_x_green_door")), TH("The door that used to be green. She never saw that in a brochure.")),
  IF(AND(NOT(TOLD), NF("inya_gid_terraces_done"), NF("inya_gid_bday_done"), (s) => !KNOWS(s, "inya_x_green_door")), TH("Inya Bell from the Commons. Bunnies, bad jokes, rank a hundred and something. That was yesterday.")),
  TH("Whatever I do in the next minute, she'll remember it."),
  { choice: [
    OPT("\"Bell. Shift. I can't see my table.\"", [SET("cup_inya", "same")], { when: AND(REG, NOT(TOLD)) }),
    OPT("\"Bell. Shift. I can't see the list.\"", [SET("cup_inya", "same")], { when: AND(NOT(REG), NOT(TOLD)) }),
    OPT("\"Morning, Bell. Same as Thursday?\"", [SET("cup_inya", "same")], { when: TOLD }),
    OPT("Stand next to her and read the list. Say nothing.", [SET("cup_inya", "quiet")]),
    OPT("Turn round and tell the crowd to give her some room.", [SET("cup_inya", "shield")]),
    OPT("Tell Nathan, loudly enough, that you already knew.", [SET("cup_inya", "claim")], { when: TOLD }),
    OPT("\"Is it true? You're his granddaughter?\"", [SET("cup_inya", "ask")], { when: NOT(TOLD) }),
    OPT("\"Any chance you could introduce me to him?\"", [SET("cup_inya", "chuck")])
  ] },
  IF((s) => V(s).cup_inya === "same" && !TOLD(s), SAY("inya", "\"Rude.\" She shifts exactly one step to the left. Then her eyes come round to you, and stay a second too long.")),
  IF((s) => V(s).cup_inya === "same" && TOLD(s), SAY("inya", "\"Same as Thursday.\" Her mouth twitches. \"Rude, then. Since you ask.\" She shifts one step to the left.")),
  IF((s) => V(s).cup_inya === "same", SAY("inya", "\"Do that every day.\" Very quietly, to the list, not to you. \"Just so you know. Every day.\"")),
  IF((s) => V(s).cup_inya === "same", AFF("inya", 3, "Treated me exactly the same")),
  IF((s) => V(s).cup_inya === "same", FEEL("inya", "rowan", 2, "The same as yesterday, in front of the whole door")),
  IF((s) => V(s).cup_inya === "quiet", N("You read the list. So does she. After a while you notice that your shoulder is between her and the crowd, and that she has noticed too.")),
  IF((s) => V(s).cup_inya === "quiet", SAY("inya", "\"You're in my light.\" She doesn't move you. \"Stay there. You're in my light, it's fine.\"")),
  IF((s) => V(s).cup_inya === "quiet", AFF("inya", 2, "Stood there and said nothing")),
  IF((s) => V(s).cup_inya === "shield", ME("\"Give her some room, will you? It's a list. Go and read your own names.\"")),
  IF((s) => V(s).cup_inya === "shield", N("The crowd shuffles back half a step. Inya's jaw sets.")),
  IF((s) => V(s).cup_inya === "shield", SAY("inya", "\"I can do my own room, Vance.\" Flat. \"I've been doing it since I was eleven. Thanks.\" It is not thanks.")),
  IF((s) => V(s).cup_inya === "shield", AFF("inya", -1, "Spoke for me")),
  IF((s) => V(s).cup_inya === "shield", LEARN("inya_x_be_asked")),
  IF((s) => V(s).cup_inya === "claim", ME("\"I knew already. She told me.\"")),
  IF((s) => V(s).cup_inya === "claim", SAY("nathan", "\"You KNEW? Since WHEN?\"")),
  IF((s) => V(s).cup_inya === "claim", N("Inya turns her head and looks at you, and it is the look of somebody watching a door they trusted swing open on its own.")),
  IF((s) => V(s).cup_inya === "claim", SAY("inya", "\"Great. Now it's a thing that you knew.\" Very quiet. \"I told you so it wasn't a thing.\"")),
  IF((s) => V(s).cup_inya === "claim", AFF("inya", -2, "Made it a thing that he knew")),
  IF((s) => V(s).cup_inya === "ask", SAY("inya", "\"Wow.\" She doesn't turn round. \"You too. Okay.\" Her knuckles go white on the deck box.")),
  IF((s) => V(s).cup_inya === "ask", AFF("inya", -2, "Asked about the name")),
  IF((s) => V(s).cup_inya === "chuck", SAY("inya", "\"There it is.\" She turns round, and her face is perfectly calm. \"Took you less than a minute. That's quick, Vance. Even for here.\"")),
  IF((s) => V(s).cup_inya === "chuck", AFF("inya", -3, "Wanted an introduction to my grandfather")),
  IF((s) => V(s).cup_inya === "chuck", FEEL("inya", "rowan", -2, "Asked for Grandpa in the first minute")),
  { label: "after_inya" },
  IF(MT("inya"), N("A bell goes somewhere inside the building. Inya tucks the deck box under her arm and walks off toward the beach steps, fast, without looking at the door again.")),
  IF(UN("inya"), N("A bell goes somewhere inside the building. The mint-haired girl tucks her deck box under her arm and walks off toward the beach steps, fast, without looking back.")),
  { exit: "inya" },
  LEARN("inya_secret", "inya_8", "inya_x_roster"),
  WITNESS(["nathan", "magnus", "gideon", "zeynep"], "inya_x_roster"),
  NOTE("inya", "Her legal name went up on the Freshman Cup roster. Rowan was at the door when it did."),
  { flag: "knows_inya_name" },
  { flag: "inya_name_out" },
  IF(AND(NOT(REG), MT("rox")), N("Coach Rox runs a finger down the list, stops where your name would be, finds nothing, and looks at you for exactly one second before she walks on.")),
  IF(NOT(REG), AFF("rox", -1, "Did not enter the Freshman Cup")),
  IF(REG, SAY("nathan", "\"Check-in's at nine at the domes. I'm going to eat four breakfasts. That's one per round. That's STRATEGY.\"")),
  IF(NOT(REG), SAY("nathan", "\"You can still WATCH. Pilar's looking for runners. You'd be a great runner. You've got legs.\"")),
  { exit: "nathan" },
  STEP(1),
  { time: 6 }
] });

// ═══════════════ Tag 19: Einchecken und Tomis Buch ═══════════════
scene("cup_checkin", { steps: [
  { goto: "trial_dome", travel: 6 },
  ...ROSTER_LATE,
  { show: "lucas" },
  N("The judges' table stands between the two domes. Behind it a very tall boy in a cardigan is comparing deck lists with a girl whose red pen moves faster than he can turn pages."),
  SAY("lucas", "\"Vance? Morning. Just your list and your deck, please.\" He counts sixty cards slowly, twice, as if apologizing to each one. \"That's you. No rush.\""),
  IF(UN("lucas"), MET("lucas", "Lucas Brennan")),
  SAY("anni", "\"Matches the registered list.\" A tick, exactly square. \"Players' meeting at half past ten. Pairings at five to eleven.\""),
  { show: "pilar" },
  N("At the end of the table a girl with a red ribbon in a high ponytail is handing out armbands to her crew of scorekeepers and runners like campaign medals."),
  SAY("pilar", "\"Players, that way! Crew, this way! If you are holding a result slip, you are a hero, and heroes walk, they do not run!\""),
  { exit: "lucas" }, { exit: "pilar" },
  ...BOOK,
  N("An hour to kill. The domes fill up slowly with first-years pretending to be calm, and the benches with everyone else."),
  STEP(2),
  { time: 20 }
] });

// ═══════════════ Tag 19: Runde 1 ═══════════════
scene("cup_r1", { steps: [
  IF(NOT((s) => ["trial_dome", "trial_dome_2"].indexOf(s.location) >= 0), N("You are back at the domes with five minutes to spare, which feels like none.")),
  { goto: "trial_dome", travel: 4 },
  ...ROSTER_LATE,
  AT("10:30"),
  { show: "hana" },
  N("Ms. Kirishima stands on a chair at the front of Dome 1, because it is the only way everyone can see her, and gives the format in six sentences."),
  SAY("hana", "\"Four Swiss rounds today, one game each. Forty minutes on the clock. Pairings by record. If you disagree, call a judge; do not argue. The top eight play on the arena stage tomorrow. Begin when the lamp is lit.\""),
  N("She steps down. In the gallery a man in a black turtleneck is watching with his hands folded, the way some people watch weather."),
  AT("10:55"),
  N("The pairings go up on the board between the domes. Your name is at a table in Dome 2, with a name opposite it."),
  IF((s) => KNOWS(s, "hana_x_use_the_pause"), TH("Hana said the pause a fast deck buys is for watching. Not for worrying. Right.")),
  IF((s) => KNOWS(s, "inya_x_count_turns"), TH("Inya, on Tuesday: count turns, not life. Stories lose. Numbers don't.")),
  IF((s) => KNOWS(s, "baylee_x_hands_flat"), TH("Hands flat between turns. Baylee's whole lesson, and you can feel yours wanting to move.")),
  ...BLOCK(1),
  AT("11:15"),
  N((s) => DU(s, "cup_r1") ? "One and nothing. You sign first; Zeynep's rule. Your hands start shaking only once the slip is in the scorekeeper's fist." : "Nothing and one. The other name signs first, and you read it all, the way Zeynep says you should."),
  N("Your deck is fast, as always. You are done before most of the room has reached the middle of the game, so you stand at the back and look up."),
  ...DESK,
  { show: "nathan" },
  N("Nathan arrives at your elbow the moment his slip is signed, glowing like a man who has done something brave."),
  SAY("nathan", "\"I LOST. But I explained it SO well. Did you hear? The whole dome heard. Ms. Kirishima said 'Mr. Whisper' twice!\""),
  { choice: [
    OPT("\"Nathan. You told him your whole hand.\"", [
      SAY("nathan", "\"I —\" A long, loud pause. \"…I did, didn't I. Oh no. That's why he kept nodding.\" Then, brightening: \"Next round I'll whisper it.\""),
      AFF("nathan", 1, "Told me the truth") ]),
    OPT("\"You were on the stream. The chat loved you.\"", [
      SAY("nathan", "\"I was on the STREAM?\" He turns to the dome at large. \"I WAS ON THE STREAM!\" Half the dome shushes him. He has never been happier."),
      AFF("nathan", 1, "Told me I was on the stream") ]),
    OPT("Just pat him on the shoulder.", [
      SAY("nathan", "\"Yeah.\" He leans into it for a second, all the noise gone. \"Yeah. Thanks. Okay. Round two.\""),
      AFF("nathan", 1, "Patted my shoulder") ])
  ] },
  { exit: "nathan" },
  AT("11:45"),
  STEP(3)
] });

// ═══════════════ Tag 19: Runde 2 und Mittag ═══════════════
const TIP = {
  leona: "Leona plays your own cards against you. Keep your best one for the turn she can't take it.",
  sammy: "Sammy's real voice comes out when he's surprised. So does his real deck. Surprise him early.",
  trixie: "Trixie's bees all go off at once on the turn she claps. Don't stand in front of the clap.",
  mikoto: "Mikoto's skeletons heal each other. Kill the healer first, or you'll be there till supper.",
  noor: "Noor plays the clock. She'll be faster than you think and announce every step of it.",
  eberhart: "Eberhart counts turns, not cards. He's happy to be behind until he isn't.",
  hedda: "Hedda defends. The forest doesn't attack until you've spent everything on it.",
  tobias: "Tobias's Sid steals the best card you've got. Play the second-best one first.",
  gideon: "Pryce's Guardian Beasts sit on their treasure and wait. He likes you to come to him.",
  magnus: "Magnus plays whatever won last week, never a deck he loves. He knows every number and no feelings.",
  ashton: "Ashton's Pollution gets into everything. The longer it goes, the worse it gets for you.",
  nathan: "Nathan will tell you his whole hand. Believe him. He doesn't know how to lie."
};
scene("cup_r2", { steps: [
  { goto: "trial_dome", travel: 2 },
  AT("11:50"),
  { show: "gideon" },
  N("Round two. At table one in Dome 1, the feature table, a slim boy in white gloves has been paired down against a cowboy hat."),
  SAY("gideon", "\"A gray collar.\" Not loud, but the table is a feature table and the microphones are good. \"How thoughtful of the pairings. I did want a gentle morning.\""),
  { show: "ed" },
  SAY("ed", "\"Well, howdy! Gentle's my middle name! Well, it's not, but I'd sure take it!\""),
  N("Gideon does not reply. He squares his deck to the table's edge, and the game that follows takes nine minutes."),
  { exit: "ed" }, { exit: "gideon" },
  N((s) => "Your own pairing is on the board: record " + REC(s, 1) + ", a new name opposite yours."),
  ...BLOCK(2),
  AT("12:15"),
  N("Done first again. The domes still hum with forty-minute games. You have a quarter of an hour and nowhere to be."),
  { choice: [
    OPT("Go and stand at the rail by Baylee's table.", [
      { show: "baylee" },
      N("Baylee is folded behind a table that is too small for him, holding his cards as if they might bruise. Then he plays one, and the holo-table fills with a dinosaur."),
      N("Gigantisaur King Trex. Its head clears the dome lamps. His opponent offers a hand before it even attacks."),
      N("Baylee looks round, very slowly, as if to check whether that was allowed. He sees you at the rail. For a long moment he thinks."),
      SAY("baylee", "\"King Trex. Real one was thirteen meters long.\" A pause. \"Mine's bigger.\""),
      N("Nine words, in a row. Somewhere behind you a Commons first-year whispers, \"Did he just say a sentence?\""),
      LEARN("baylee_x_nine_words"),
      AFF("baylee", 2, "Was on the rail for my round"),
      { flag: "cup_baylee_rail" },
      { exit: "baylee" } ]),
    OPT("Watch the two strangers in linen jackets on the gallery.", [
      N("They arrived at some point during round one: two adults in linen jackets with notebooks, on the gallery, not with anybody. Nobody introduces them."),
      N("They write when Georgie plays. They write when Gideon plays. Once, when your game ended, one of them wrote something short."),
      TH("Scouts. From the inn, probably. They don't look at anybody's face. Only their hands."),
      LEARN("cup_x_scouts") ]),
    OPT("Find somewhere to sit and do nothing for ten minutes.", [
      N("You sit on the steps outside Dome 2 with your back against the warm wall. The sea is doing what it does. For ten minutes nothing is a tournament.") ])
  ] },
  AT("12:35"),
  { goto: "cafeteria", travel: 6 },
  N("Lunch is forty minutes. The first standings sheet is already up by the Mess door, and there is a knot of first-years round it that moves like weather."),
  N((s) => "Two and nothing: Georgie, Gideon, Inya and a handful of others. " + (WINS(s, 2) === 2 ? "And you." : WINS(s, 2) === 1 ? "You are on one and one, in the long middle of the page." : "You are on nothing and two, near the bottom, where the jokes are kinder.")),
  { show: "tomi" },
  N("Tomi is at a table by the window with a tray he has not touched, rubbing out a price on the inside of his binder lid and writing a shorter one."),
  { exit: "tomi" },
  PAIR(3),
  N("The round-three pairings are already pinned under the standings. You know who you are playing next. Now you need somewhere to sit."),
  { choice: [
    OPT("With your roommates.", [SET("cup_lunch", "room"), { show: "nathan" }, { show: "baylee" },
      N("Nathan is on his third tray and explaining the Cup to Baylee, who has been in it all morning. Baylee eats steadily and nods at the right places."),
      SAY("nathan", "\"I've been SCOUTING. Between losing. Listen. Listen.\""),
      { exit: "nathan" }, { exit: "baylee" } ], { when: MT("baylee") }),
    OPT("With Pippa and Georgie.", [SET("cup_lunch", "pippa"), { show: "pippa" }, { show: "georgie" },
      N("Pippa is watching Georgie eat soup with the concentration of a referee. Georgie, two and nothing, is eating it very carefully, as if it might be scored."),
      SAY("pippa", "\"She had the bread as well. I'm only saying so the table knows.\""),
      SAY("georgie", "\"It was a six.\" Very quietly. \"The soup. Sorry. Hello, Rowan.\""),
      { exit: "pippa" }, { exit: "georgie" } ], { when: AND(MT("pippa"), MT("georgie")) }),
    OPT("Next to Rana, who is sitting alone.", [SET("cup_lunch", "rana"), { show: "rana" },
      N("Rana has a tray she is not eating from and a deck she is shuffling under the table, over and over, the same riffle, like a pulse."),
      SAY("rana", "\"What?\" Without looking up. \"Did they send you? Is there a sign-up sheet for sitting with me?\""),
      N("But she doesn't tell you to go. When you ask about your next opponent, the shuffle stops for the length of the answer."),
      LEARN("rana_x_reads_games"),
      AFF("rana", 1, "Sat with me and did not mention it"),
      { exit: "rana" } ], { when: MT("rana") }),
    OPT("Alone, with the standings sheet.", [SET("cup_lunch", "alone"),
      N("You eat by the door with the standings in front of you, reading names until they turn into a kind of weather report.")])
  ] },
  N((s) => { const o = V(s).cup_o3, l = V(s).cup_lunch;
    const who = l === "room" ? "Nathan, between mouthfuls, has one true thing for you" : l === "pippa" ? "Georgie, not looking up from the soup, says one exact thing" :
      l === "rana" ? "Rana tells you, fast and almost happy, one true thing" : "The standings sheet tells you one true thing, if you read the margins";
    return who + ": " + (TIP[o] || "everybody plays faster after lunch."); }),
  IF((s) => V(s).cup_lunch !== "rana", N("Across the Mess, Rana Marika eats nothing. She sits alone with her deck and shuffles it under the table, the same riffle, over and over.")),
  AT("13:15"),
  STEP(4)
] });

// ═══════════════ Tag 19: Runde 3 (und Rana) ═══════════════
scene("cup_r3", { steps: [
  { goto: "trial_dome", travel: 6 },
  AT("13:20"),
  N((s) => "Round three. You are " + REC(s, 2) + (WINS(s, 2) === 2 ? ". From here on, the tables at the top are the ones people watch." : ". Somewhere above you on the sheet, the top eight are taking shape without you, for now.")),
  ...BLOCK(3),
  AT("13:45"),
  N("Done first, as always. You drift to the rail by the next table, because everybody else at the rail is drifting there too."),
  ...RANA,
  AT("14:05"),
  STEP(5)
] });

// ═══════════════ Tag 19: Runde 4, die Bubble ═══════════════
scene("cup_r4", { steps: [
  AT("14:10"),
  N((s) => { const w = WINS(s, 3);
    return w === 3 ? "Last round. Three and nothing. Win, and you're one of the two unbeaten. Lose, and you are probably still in." :
      w === 2 ? "Last round. Two and one. This is the bubble: win and you're in the eight. Lose and you watch tomorrow from the stands." :
      w === 1 ? "Last round. One and two. The top eight are gone, mathematically. What is left is pride, which is heavier than it sounds." :
      "Last round. Nothing and three. Nobody in the room is watching your table, which is a kind of present, in its way."; }),
  ...BLOCK(4),
  AT("14:40"),
  N("Around you the last tables finish one by one. At table one, Georgie signs her fourth slip without looking up, and the scouts on the gallery write."),
  { show: "fiona" },
  N("In Dome 2 a pale girl in black lace wins her third game, and half the room looks surprised. Her own bungalow, at the rail, does not look surprised at all."),
  { exit: "fiona" },
  IF((s) => V(s).cup_o4 !== "sammy", { show: "sammy" }),
  IF((s) => V(s).cup_o4 !== "sammy", SAY("sammy", "\"Two and two,\" he announces to you, low and doom-laden. Then, in his ordinary voice, delighted: \"Two and TWO! I'm the exact middle of the whole year!\"")),
  { exit: "sammy" },
  AT("14:55"),
  STEP(6)
] });

// ═══════════════ Tag 19: der Cut ═══════════════
const SEEDLINE = (s) => SEED(s) === 2 ? "Second seed" : "Eighth seed";
const CUT_READ = [
  { show: "hana" },
  N("Ms. Kirishima reads the final standings from the bottom up, without hurry, every name the same. People stand when they hear theirs, then sit, then stop pretending they weren't waiting."),
  IF((s) => V(s).cup_rana === "steady", N("\"Ninth, on tiebreak: Marika.\" Rana is at the back by the door. She hears it, says something that might be 'whatever', and is gone before the next name.")),
  IF((s) => V(s).cup_rana !== "steady", N("Rana's name is read in the middle of the page. Her chair is already empty. Nobody saw her go.")),
  N("Then the eight for tomorrow, from the eighth upward. Each gets a card with a number on it."),
  IF((s) => SEED(s) === 8, N("\"Eighth: Vance.\" Your own name, in Ms. Kirishima's voice. You find you have stood up without deciding to.")),
  IF((s) => SEED(s) === 0, N("\"Eighth: Beaumont-Lyle.\" Ashton accepts his card with a bow to the gallery, as if it had been his idea.")),
  IF((s) => SEED(s) !== 2, N("\"Seventh: Al-Sayed. Sixth: Blackwood. Fifth: von Düsterwald.\"")),
  IF((s) => SEED(s) === 2, N("\"Eighth: Al-Sayed. Seventh: Blackwood. Sixth: von Düsterwald. Fifth: Prospero.\" Magnus checks his tablet before he looks at his card.")),
  N("\"Fourth: Kaboom.\" The room does the thing rooms do. Inya walks up for her card as if the floor were hot, and walks back as if it weren't."),
  IF(F("inya_name_out"), TH("Yesterday she was Bell. The card in her hand says what the door says.")),
  N((s) => SEED(s) === 2 ? "\"Third: Pryce. Second: Vance.\" You stand. Somewhere behind you a white glove goes very still." : "\"Third: Prospero. Second: Pryce.\""),
  N("\"First: Santa.\" Georgie stands up at once, sits down again, and has to be sent up for her card by three people."),
  MET("georgie", "Georgie Santa"), MET("gideon", "Gideon Pryce"), MET("magnus", "Magnus Prospero"), MET("eberhart", "Eberhart von Düsterwald"),
  MET("noor", "Noor Al-Sayed"), MET("fiona", "Fiona Blackwood"),
  SAY("hana", "\"Bracket draw tomorrow at ten in the arena, for the eight. Doors at two. The rest of today is yours.\""),
  { exit: "hana" }
];
scene("cup_cut", { steps: [
  AT("15:00"),
  { run: (s) => { const w = WINS(s, 4); V(s).cup_seed = w >= 4 ? 2 : w === 3 ? 8 : 0; } },
  ...CUT_READ,
  IF(IN8, N((s) => "The card in your hand says " + SEEDLINE(s) + ". It is very small, and it weighs more than your deck.")),
  IF(IN8, WITNESS(["nathan", "hana", "zeynep", "tomi", "gideon", "inya"], "rowan_x_cup_top8")),
  IF(IN8, AFF("rox", 1, "Made the top eight")),
  IF(NOT(IN8), N((s) => "You finish on " + REC(s, 4) + ". Not in the eight. The card table is cleared away, and somehow that is the moment it becomes true.")),
  IF(NOT(IN8), { show: "nathan" }),
  IF(NOT(IN8), SAY("nathan", "\"WOODEN SPOON. Tomorrow. The Terraces. Everybody who's out. I organized it, so I'm in charge, so I can't lose, probably.\"")),
  IF(NOT(IN8), { exit: "nathan" }),
  ...SETTLE(["own8", "fiona8"]),
  IF((s) => V(s).cup_rana_seen && V(s).cup_rana !== "coach", N("Nobody who stood at the rail in round three mentions it. Not to Rana, not to each other. That is the rule nobody wrote down.")),
  N("Pilar is herding her crew toward the council room, where Imara pays them at a table with a cash box. The domes empty toward the sea."),
  AT("15:20"),
  NOTE("hana", "Read the Freshman Cup standings from the bottom up; the top eight play in the Great Arena on Saturday."),
  STEP(7)
] });

// ═══════════════ Tag 19 ohne Anmeldung: zuschauen ═══════════════
scene("cup_watch", { steps: [
  { goto: "trial_dome", travel: 6 },
  { show: "pilar" },
  N("At the domes the Freshman Cup has started without you. A girl with a red ribbon and a clipboard spots you standing still and descends."),
  SAY("pilar", "\"You! You're not playing. Do you have legs? Wonderful. Runners carry result slips to the scorers, twenty Smug Coins for the day. Yes?\""),
  { choice: [
    OPT("\"Yes. Give me an armband.\"", [SET("cup_runner", true),
      SAY("pilar", "\"Hero.\" She snaps it round your arm herself. \"Walk, don't run. Slips to the judges' table, copies to the studio. Smile at Ms. Kirishima. She won't smile back.\""),
      IF(UN("pilar"), MET("pilar", "Pilar Estévez")) ]),
    OPT("\"Thanks, I'll just watch.\"", [SAY("pilar", "\"Watching is also a job!\" Already gone. \"It's just an unpaid one!\"")])
  ] },
  { exit: "pilar" },
  ...ROSTER_LATE,
  ...BOOK,
  IF((s) => !!V(s).cup_runner, N("Your first slip goes to the broadcast studio. Through the glass of the second desk you see the feed you will hear about all week.")),
  ...DESK,
  N("Round two. At the feature table a slim boy in white gloves is paired down against a cowboy hat and says so, softly, into a very good microphone. The game takes nine minutes."),
  N("At the next table Baylee wins with a dinosaur that clears the dome lamps, and looks round slowly to check whether that was allowed."),
  { choice: [
    OPT("Go and stand at Baylee's rail.", [
      { show: "baylee" },
      N("He sees you there. He thinks about it for a long moment."),
      SAY("baylee", "\"King Trex. Real one was thirteen meters long.\" A pause. \"Mine's bigger.\""),
      N("Nine words, in a row. The girl next to you drops her pen."),
      LEARN("baylee_x_nine_words"),
      AFF("baylee", 2, "Was on the rail for my round"),
      { flag: "cup_baylee_rail" },
      { exit: "baylee" } ]),
    OPT("Keep moving with the slips.", [N("You keep moving. A runner sees the whole Cup at once and none of it properly.")])
  ] },
  AT("13:25"),
  N("After lunch, round three. You are by the rail with a slip in your hand when you see the table everyone else is already watching."),
  ...RANA,
  AT("14:50"),
  N("Round four is the bubble. Georgie signs her fourth win without looking up. Fiona Blackwood wins her third, and her own bungalow is the only rail not surprised."),
  { run: (s) => { V(s).cup_seed = 0; } },
  ...CUT_READ,
  ...SETTLE(["own8", "fiona8"]),
  IF((s) => !!V(s).cup_runner, { show: "pilar" }),
  IF((s) => !!V(s).cup_runner, SAY("pilar", "\"Runner! Here.\" She presses an envelope into your hand. \"Twenty. Imara counts it again tonight, so don't spend it twice.\"")),
  IF((s) => !!V(s).cup_runner, { coins: 20 }),
  IF((s) => !!V(s).cup_runner, AFF("pilar", 1, "Ran slips all day")),
  IF((s) => !!V(s).cup_runner, { exit: "pilar" }),
  AT("15:20"),
  STEP(7)
] });

// ═══════════════ Tag 20: Auslosung der Top 8 ═══════════════
scene("cup_draw", { steps: [
  { goto: "great_arena", travel: 8 },
  AT("10:00"),
  { show: "hana" },
  N("The Great Arena is empty and enormous on a Saturday morning, every seat folded up. On the stage, under work lights, the eight stand in a loose line."),
  SAY("hana", "\"Seeds into the bracket. One plays eight, four plays five; two plays seven, three plays six. Every match best of three.\""),
  N((s) => SEED(s) === 2 ? "Your name goes up on the board beside Fiona Blackwood's. She looks at it, and at you, like a candle being lit." :
    "Your name goes up on the board beside Georgie Santa's. Seed one against seed eight. Somebody in the empty stands whistles, low."),
  { show: "gani" },
  N("A slight boy in a headset walks you through the stage, counting under his breath: steps, lamps, people in a row."),
  SAY("gani", "\"Stand on the tape. When the lamp over the table is green, it's live. Don't look at the crowd audio.\" Fast, off-mic. \"Seriously. Don't. It looks back.\""),
  IF(UN("gani"), MET("gani", "Gani Villaluz")),
  { show: "georgie" },
  N("Ahead of you, Georgie walks from the tape to her chair, and back, and again, lips moving. Fourteen steps. You can see her count them."),
  LEARN("georgie_x_counts_steps"),
  TH("This is where my stomach finds out. It's finding out now."),
  { exit: "gani" }, { exit: "georgie" }, { exit: "hana" },
  N("Free until the doors open at two. Everyone tells you to eat something."),
  AT("10:20"),
  STEP(8)
] });

// ═══════════════ Tag 20: Wooden Spoon auf den Terraces ═══════════════
scene("cup_spoon", { steps: [
  { show: "nathan" },
  N("The Terraces have been taken over by everyone who did not make the eight. There is a bracket chalked on the steps, headed WOODEN SPOON, and Nathan is losing in it."),
  SAY("nathan", "\"ROWAN! Spoon bracket! No stakes but pride, and I have NO pride, so I'm unbeatable! Wait. That's not how that works.\""),
  IF(MT("tomi"), N("Tomi is on the top step running his book on the afternoon. Rana is not here. Nobody says so.")),
  { choice: [
    OPT("\"Sit down, Nathan. One game.\"", [
      { duel: "cup_spoon", arena: "holoarena", opponent: "nathan", opponentName: "Nathan Whisper", mustWin: false,
        onWin: [SAY("nathan", "\"That's FINE. I'm the wooden spoon. I'm going to be the BEST wooden spoon.\""), AFF("nathan", 1, "Played the spoon with me")],
        onLose: [SAY("nathan", "\"I'M OUT OF THE SPOON BRACKET. By WINNING. Is that allowed? I'm allowing it.\""), AFF("nathan", 1, "Played the spoon with me")] },
      { time: 15 } ]),
    OPT("Watch for a while, then go and find lunch.", [N("You watch three games, all of them louder than anything on the stage will be, and go to find lunch.")])
  ] },
  { exit: "nathan" },
  { time: 10 }
] });

// ═══════════════ Tag 20: Türen und Viertelfinale ═══════════════
const SEAT = [
  N("The stands fill by dorm. You pick a seat before the seat picks you."),
  { choice: [
    OPT("With your roommates, in the Commons block.", [SET("cup_seat", "room"), { show: "nathan" },
      SAY("nathan", "\"ROWAN! Here! I saved you a seat by sitting on it!\"")], { when: MT("nathan") }),
    OPT("With Maisie and Sammy.", [SET("cup_seat", "maisie"), { show: "maisie" }, { show: "sammy" },
      SAY("maisie", "\"Come here, love, budge up. That holo-table's humming flat again. Somebody wants sacking.\"")], { when: AND(MT("maisie"), MT("sammy")) }),
    OPT("With Pippa, at the end of a row.", [SET("cup_seat", "pippa"), { show: "pippa" },
      SAY("pippa", "\"Sit. You're my foreground.\" The camera is already up. \"Georgie's had lunch. I checked. Twice.\"")], { when: MT("pippa") }),
    OPT("Alone, high up at the back.", [SET("cup_seat", "alone"), N("High up at the back, the stage is the size of a card. It is easier to watch from here.")])
  ] }
];
const DESKLIVE = [
  { show: "bex" },
  N("At the commentary desk a girl in a cat-ear headset and a woman with camera-ready waves are already live: The Top Deck, on every screen in the building."),
  SAY("bex", "\"Good afternoon, Academy! Eight first-years, one stage, zero chill. Vivienne, how are we feeling?\""),
  SAY("vivienne", "\"Darling, I'm feeling like somebody in this bracket is about to become a story.\""),
  { exit: "bex" },
  AT("14:25"),
  N("At twenty-five past two the Chancellor takes her seat in the front row, and the noise of half a school drops as if someone had closed a lid on it.")
];
const STAGE = {
  georgie: { full: "Georgie Santa",
    pre: [N("Georgie asks the judge, very quietly, whether she may sit. Then she sits, and the hesitation goes out of her like a lamp switched off."),
      SAY("georgie", "\"Hatchery. Sixty cards. I shuffle, you cut.\" Clipped and exact. \"Good luck, Rowan.\""), LEARN("georgie_deck")],
    win: [N("Georgie looks at the board for a long moment with a small frown, the one for things that have not gone as calculated."),
      SAY("georgie", "\"Oh.\" Then, carefully: \"Good game. Your counter was right. I didn't think you'd hold it.\"")],
    lose: [SAY("georgie", "\"Good game.\" She gathers her eggs back into the deck one by one. Very quietly: \"Sorry.\""), LEARN("georgie_habit")] },
  inya: { full: "Inya Bell",
    pre: [SAY("inya", "\"Don't go easy.\" She doesn't look up from her shuffle. \"I'll know. I'll know, and then I'll never speak to you again.\""), LEARN("inya_deck")],
    win: [SAY("inya", "\"Rude.\" Four seconds of sulk, exactly, and she laughs before it's finished. \"Good. That was real. That was a real one.\"")],
    lose: [SAY("inya", "\"Bunnies outnumber things.\" Flat, like tax law. \"It's their whole deal.\" Then, fast: \"You didn't go easy. I checked.\"")] },
  fiona: { full: "Fiona Blackwood",
    pre: [SAY("fiona", "\"A stage.\" She surveys the lamps as if somebody had lit the candles wrongly. \"How fitting. Everything here is laid out for viewing.\""), LEARN("fiona_deck", "fiona_4")],
    win: [SAY("fiona", "\"They did not come back.\" A long, placed pause. \"On a stage, of all places. How very rude of them.\"")],
    lose: [SAY("fiona", "\"I did say they come back.\" Her laugh jumps an octave and gets away from her entirely, and for once she lets it. \"Oh, that was lovely.\"")] },
  gideon: { full: "Gideon Pryce",
    pre: [SAY("gideon", "\"Mr. Vance.\" He squares his deck to the table's edge under the lamps. \"A stage suits you. It makes everyone so very easy to see.\""), LEARN("gideon_deck")],
    win: [SAY("gideon", "\"Congratulations, Mr. Vance.\" Word-perfect, for the camera. His gloved hand rests on the table a moment too long, perfectly still.")],
    lose: [SAY("gideon", "\"Thank you, Mr. Vance.\" He gathers his cards. \"It was very nearly interesting.\"")] }
};
const STAGEDUEL = (st, key, id, intro) => {
  const c = STAGE[id];
  return [
    { when: NOT(VS(st, id)), jump: st + "_" + id + "_end" },
    { show: id },
    MET(id, c.full),
    ...intro,
    ...c.pre,
    { duel: key, arena: "holoarena", opponent: id, opponentName: c.full, mustWin: false,
      onWin: [...c.win, AFF(id, 1, "A real match on the stage"), NOTE(id, "Lost to Rowan on the arena stage in the Freshman Cup.")],
      onLose: [...c.lose, AFF(id, 1, "A real match on the stage"), NOTE(id, "Beat Rowan on the arena stage in the Freshman Cup.")] },
    WITNESS([id, "hana", "kenji", "bex"], "rowan_deck"),
    { exit: id },
    { label: st + "_" + id + "_end" }
  ];
};
const QFTALK = (s) => { const b = BR(s), q = b.qf.filter(m => m[0] !== "rowan" && m[1] !== "rowan");
  return "The other quarter-finals, between your own games, in glimpses: " + q.map(m => NM[m[2]] + " over " + NM[m[2] === m[0] ? m[1] : m[0]]).join("; ") + "."; };
scene("cup_f8_a", { steps: [
  { when: NOT(IN8), jump: "stands" },
  // ── Top 8: Tunnel und Viertelfinale ──
  IF(MT("pippa"), { show: "pippa" }),
  IF(MT("pippa"), SAY("pippa", "\"Eat this.\" A roll, pushed into your hand from nowhere. \"Don't argue. Georgie's had two. You're having one.\"")),
  IF(MT("pippa"), { exit: "pippa" }),
  IF(NOT(MT("pippa")), N("Somebody pushes a roll into your hand on the way in and says \"Eat\" in a tone that does not allow discussion. You eat.")),
  { goto: "great_arena", travel: 8 },
  AT("14:00"),
  N("The tunnel under the Great Arena smells of cable and warm dust. Eight first-years stand in it, not looking at each other, while half the school fills the stands overhead."),
  N("Through the wall the noise is a single animal. Over it, on the big speakers, the commentary desk reads out the bracket."),
  SAY("bex", "\"— and from the Commons, gray collar, nobody's pick on Monday: the WILDCARD!\""),
  N("The noise does something you feel in your teeth. Gideon, beside you in the tunnel, adjusts one glove."),
  ...DESKLIVE,
  N("The lamp over the table goes green."),
  ...STAGEDUEL("qf", "cup_qf", "fiona", [N("Quarter-final. Fiona Blackwood comes up the steps from the other side of the stage at the speed of a funeral.")]),
  ...STAGEDUEL("qf", "cup_qf", "georgie", [N("Quarter-final. One against eight. Georgie climbs the steps fourteen at a time, which is to say exactly fourteen.")]),
  IF((s) => DU(s, "cup_qf"), N((s) => "Game two is quicker. You know the deck now, and " + NM[FOE[SEED(s)].qf] + " knows you know it. Two–nil. The stands come apart.")),
  IF((s) => !DU(s, "cup_qf"), N((s) => "Game two goes the same way, only faster. Nil–two. " + NM[FOE[SEED(s)].qf] + " shakes your hand across the green lamp, and the lamp goes out.")),
  N(QFTALK),
  IF((s) => !DU(s, "cup_qf"), N("You walk down the steps and up into the stands, which is a very long way to walk in front of everyone.")),
  IF((s) => !DU(s, "cup_qf"), AFF("rox", 1, "Played on the stage")),
  IF((s) => !DU(s, "cup_qf"), { jump: "seat" }),
  AT("15:30"),
  STEP(9),
  { end: true },
  // ── Zuschauer ──
  { label: "stands" },
  { goto: "great_arena", travel: 8 },
  AT("14:00"),
  N("The Great Arena with its lights on is a different building: every seat down, the stage blazing, a projector rig humming over the table."),
  ...SEAT,
  ...DESKLIVE,
  N("Quarter-finals, two at a time. Georgie over Ashton, briskly; Ashton bows to the crowd as if he had arranged it. Inya over Eberhart, who bows to her, correctly, and means it."),
  N("Gideon over Noor, in a match with no wasted motion on either side. Noor offers her hand. Gideon accepts it as a formality."),
  N("Then Magnus against Fiona, the closest match of the day. Game one is Fiona's, her demons coming back from the discard pile one at a time like guests to a wake."),
  SAY("vivienne", "\"She keeps throwing her own Creatures away, darling, and they keep coming back to the party. I adore her.\""),
  N("Game two is Magnus's, by the numbers, every number right. Game three goes to the last card. Magnus draws it, checks nothing, plays it, and wins by one."),
  N("Fiona sits a moment with her hands flat on the table. Then she laughs, an octave too high, and her bungalow in the stands stands up and applauds as if she had won."),
  IF((s) => V(s).cup_seat === "room", SAY("nathan", "\"I'd have won that. No I wouldn't. Nobody would. Except Magnus, obviously. He did.\"")),
  IF((s) => V(s).cup_seat === "maisie", SAY("maisie", "\"Half of that were the table humming, love. I'd have had it fixed by game two.\"")),
  IF((s) => V(s).cup_seat === "pippa", SAY("pippa", "\"I got her laughing.\" The camera comes down. \"Fiona. Right at the end. Nobody's ever going to believe it's her.\"")),
  AT("15:30"),
  STEP(9),
  { end: true },
  // ── im Viertelfinale ausgeschieden: auf die Tribüne ──
  { label: "seat" },
  ...SEAT,
  AT("15:30"),
  STEP(9)
] });

// ═══════════════ Tag 20: Halbfinale und Pause ═══════════════
const SFTALK = (s) => { const b = BR(s), o = b.sf.filter(m => m[0] !== "rowan" && m[1] !== "rowan");
  return o.map(m => m[0] === "georgie" && m[1] === "inya" ? "Georgie over Inya, in the best match Inya has ever played. She loses it anyway, stands, and says 'Rude' to nobody at all." :
    m[0] === "gideon" && m[1] === "magnus" ? "Gideon over Magnus, cleanly. Magnus is very, very polite afterwards." :
    NM[m[2]] + " over " + NM[m[2] === m[0] ? m[1] : m[0]] + ".").join(" "); };
const INYA_SITS = AND((s) => ["same", "quiet"].indexOf(V(s).cup_inya) >= 0, (s) => BR(s).sf.some(m => m.indexOf("inya") >= 0 && m[2] !== "inya"), NOT(ALIVE("final")));
scene("cup_f8_b", { steps: [
  AT("15:30"),
  { when: NOT(ALIVE("sf")), jump: "watch" },
  N("Semi-final. Best of three, and you are still in it, which nobody had planned for, least of all you."),
  ...STAGEDUEL("sf", "cup_sf", "gideon", [N("Gideon across the table. Game one goes to you, by a turn. Game two goes to him, by less. One game each, and the stands go quiet in a way that has weight.")]),
  ...STAGEDUEL("sf", "cup_sf", "inya", [N("Inya across the table, playing as if it were the final. Game one hers, game two yours, both by a whisker. One each. Everything on the third.")]),
  N(SFTALK),
  IF((s) => DU(s, "cup_sf"), N("You are in the final. The word does not fit in your head, so you leave it outside.")),
  IF((s) => DU(s, "cup_sf"), WITNESS(["nathan", "hana", "tomi", "gideon", "inya", "georgie"], "rowan_x_cup_final")),
  IF((s) => DU(s, "cup_sf"), { jump: "tunnel" }),
  N("Out. You go up into the stands with the green lamp still printed on your eyes."),
  IF((s) => !V(s).cup_seat, SET("cup_seat", "alone")),
  { jump: "break" },
  { label: "watch" },
  N("Semi-finals, best of three, the arena holding its breath in two halves."),
  N(SFTALK),
  { label: "break" },
  IF(INYA_SITS, { show: "inya" }),
  IF(INYA_SITS, N("A few minutes later Inya comes up the steps into the stands, hood up, and sits down hard right next to you. She does not say anything. Neither do you.")),
  IF(INYA_SITS, SAY("inya", "\"Don't.\" Before you've opened your mouth. Then, after a while: \"…It was good, though. Wasn't it. It was a good one.\"")),
  IF(INYA_SITS, AFF("inya", 1, "Let me sit there")),
  AT("16:20"),
  N("Interval. Twenty minutes while the stage is reset for the final. Gani re-aims the lamps one by one, counting under his breath."),
  { show: "kenji" },
  N("In the Battle Team's front row one seat has a card on it that says L. MANN, and nobody sits in it. Beside it a boy with headphones round his neck is behind a camera on a tripod."),
  SAY("bex", "\"Quick one from the mainland: the captain's Pro League result, four–nil, for anyone keeping count.\" A beat. \"Nobody is.\""),
  LEARN("lilia_x_pro_league"),
  IF((s) => V(s).cup_seat === "room", SAY("nathan", "\"Has anybody actually SEEN her? Like with eyes? Baylee. Baylee, have you seen her?\" Baylee thinks about it. \"No.\"")),
  IF((s) => V(s).cup_seat === "maisie", SAY("sammy", "\"She is a rumor,\" Sammy intones. Then, ordinary: \"No, really, I think she might be. Has anyone checked?\"")),
  IF((s) => V(s).cup_seat === "pippa", SAY("pippa", "\"Everything on that stage goes to her on tape.\" The camera dips. \"Imagine being watched by a chair.\"")),
  IF((s) => !V(s).cup_seat || V(s).cup_seat === "alone", N("Around you the first-years argue about whether anyone in their year has actually seen her. Nobody has. Everybody has a theory.")),
  { exit: "kenji" },
  { label: "tunnel" },
  IF(ALIVE("final"), N("You spend the interval alone in the tunnel with your hands, which have opinions. Somewhere overhead the desk is predicting you. You don't listen.")),
  AT("16:38"),
  STEP(10)
] });

// ═══════════════ Tag 20: Finale und Preis ═══════════════
const FINAL_INTRO = [N("The final. Game one goes the way finals go in your head at night. Turn six: you hold your counter for a better moment. The better moment never comes."),
  N("Game one, lost. Game two, yours, fast and almost angry. One each. The lamp goes green for the third.")];
const FIN_G = (s) => { const f = BR(s).fin; return f[0] === "georgie" && f[1] === "gideon" && f[2] === "georgie"; };
const FIN_I = (s) => { const f = BR(s).fin; return f[0] === "inya" && f[1] === "gideon" && f[2] === "gideon"; };
scene("cup_f8_c", { steps: [
  AT("16:40"),
  { when: NOT(ALIVE("final")), jump: "watch" },
  ...STAGEDUEL("final", "cup_final", "georgie", FINAL_INTRO),
  ...STAGEDUEL("final", "cup_final", "gideon", FINAL_INTRO),
  IF((s) => !DU(s, "cup_final"), N((s) => "Runner-up. " + NM[FOE[SEED(s)].final] + " shakes your hand across the lamp, and the arena makes a noise for both of you that you will hear for a week.")),
  N("Behind the green lamp, a boy behind a tripod has taped every turn of it, for a chair with nobody in it."),
  { jump: "prize" },
  { label: "watch" },
  // Georgie–Gideon (der Regelfall) oder Inya–Gideon (Rowan auf Setzplatz 8 schlägt Georgie und verliert gegen Inya)
  IF(FIN_G, N("The final: Georgie Santa against Gideon Pryce, best of three. Georgie comes up the steps with her lips moving. Fourteen. She asks the judge whether she may sit, and then she sits, and stops being shy.")),
  IF(FIN_G, N("Gideon squares his deck to the table's edge and does not offer his hand. Georgie doesn't notice. She is counting his sleeves.")),
  IF(FIN_G, N("Game one. For six turns he has the better board. On the seventh three eggs open, one after the other, in the order she laid them, and after that he hasn't got a board.")),
  IF(FIN_G, SAY("vivienne", "\"Did she *count* to that, darling?\"")),
  IF(FIN_G, SAY("bex", "\"She's been counting since the steps, Vivienne. I think she's still going.\"")),
  IF(FIN_G, N("In game two he finds the answer he needed in game one. She waits until he has spent it. His gloved hand comes to rest on the edge of the table, and stays there after the lamp has gone out.")),
  IF(FIN_G, N("Two–nil. Georgie has the small frown she wears when a thing is going exactly as calculated. The noise reaches her a good three seconds late; you can see it arrive.")),
  IF(FIN_I, N("The final: Inya against Gideon Pryce, best of three. She takes the steps two at a time and is shuffling before the lamp goes green.")),
  IF(FIN_I, N("Game one is hers, in nine minutes, under a heap of rabbits. The Commons end of the stands makes a noise you can feel through the seat.")),
  IF(FIN_I, SAY("vivienne", "\"Somebody has just *rushed* a Pryce, darling. I didn't know it was allowed.\"")),
  IF(FIN_I, N("Game two he takes away from her one card at a time. For every rabbit he has an answer, and he lays each answer down square. The gloved hand on the edge of the table never moves.")),
  IF(FIN_I, N("The third goes to the last turn. He wins it by one. Inya turns over the top card of her deck, looks at it, and shows it to him: it was the next one.")),
  IF(FIN_I, SAY("inya", "\"Rude,\" she tells it, quite clearly, into the stage microphone.")),
  IF((s) => FIN_G(s) || FIN_I(s), N("Behind the lamp a boy at a tripod has taped every turn, for a chair with nobody in it.")),
  IF((s) => !FIN_G(s) && !FIN_I(s), N((s) => { const f = BR(s).fin; return "The final: " + NM[f[0]] + " against " + NM[f[1]] + ", best of three, and " + NM[f[2]] + " takes it."; })),
  IF((s) => FIN_G(s) && V(s).cup_seat === "room", SAY("nathan", "\"She's FOURTEEN. When I was fourteen I lost to a VENDING MACHINE.\"")),
  IF((s) => V(s).cup_seat === "maisie", SAY("maisie", "\"Not a wasted card in it. Lovely bit of engineering, that, love.\"")),
  { label: "prize" },
  AT("17:30"),
  { show: "vicar" },
  N("Prize-giving, at dusk. The Chancellor comes up onto the stage with a small cup that is, in fact, quite ugly, and the arena goes quiet for her as it does for nobody else."),
  IF((s) => CHAMP(s) === "rowan", N("\"The Freshman Cup,\" she says, \"goes to Rowan Vance.\" Four hundred Smug Coins. The ugly little cup. Your name, to be painted on the arena wall.")),
  IF((s) => CHAMP(s) === "rowan", { coins: 400 }),
  IF((s) => CHAMP(s) === "rowan", { card: "Unwarranted Burst of Courage", rarity: "rare" }),
  IF((s) => CHAMP(s) === "rowan", { flag: "freshman_cup_won" }),
  IF((s) => CHAMP(s) === "rowan", AFF("rox", 1, "Won the Freshman Cup")),
  IF((s) => CHAMP(s) === "rowan", WITNESS(["nathan", "baylee", "hana", "tomi", "gideon", "inya", "georgie", "pippa", "zeynep", "kenji", "bex"], "rowan_x_cup_won")),
  IF((s) => CHAMP(s) === "rowan", TH("The cup is lighter than the seed card was. That doesn't seem right either.")),
  IF((s) => CHAMP(s) === "georgie", { show: "pippa" }),
  IF((s) => CHAMP(s) === "georgie", N("\"The Freshman Cup goes to Georgie Santa.\" Georgie does not move. She is looking at her hands. Pippa has to come down to the front and nudge her forward, gently, by the shoulders.")),
  IF((s) => CHAMP(s) === "georgie", SAY("georgie", "\"Thank you.\" Barely audible. Then, to the cup, not to anybody: \"Sorry.\"")),
  IF((s) => CHAMP(s) === "georgie", { exit: "pippa" }),
  IF((s) => CHAMP(s) === "gideon", N("\"The Freshman Cup goes to Gideon Pryce.\" He accepts it with a bow cut to the exact depth for the camera, and thanks the judges by their titles, every one.")),
  IF((s) => CHAMP(s) !== "gideon" && CHAMP(s) !== "rowan", N("Gideon is gracious on camera. Word-perfect: the winner, the judges, the crew, the stage. Then he slips out by the side door, under the stands.")),
  IF((s) => CHAMP(s) === "rowan", N("Gideon is gracious on camera. Word-perfect: the winner, the judges, the crew. Then he slips out by the side door, under the stands.")),
  { exit: "vicar" },
  { choice: [
    OPT("Follow him into the corridor.", [
      N("The corridor under the stands is concrete and very quiet after the arena. Gideon is ten steps ahead, alone. He stops by a fire door."),
      N("He takes a pen out of his jacket, looks at it, and closes his gloved fist. The pen breaks with a small dry crack. Ink runs into the white glove."),
      N("He looks at the glove for a long moment, as if it belonged to somebody he did not respect. Then he takes it off, folds it inside out, and walks on. He never looks back."),
      LEARN("gideon_x_broke_pen") ], { when: (s) => CHAMP(s) !== "gideon" }),
    OPT("Stay for the photographs.", [N("You stay. Flashes, a ribbon, the desk signing off. Somebody hands somebody a cup, and somebody else drops a lens cap down three rows of seats.")])
  ] },
  ...SETTLE(["own", "gideon", "inya"]),
  N("The stands empty toward supper. Outside, the carts for the Night Market are already lining up at the gate."),
  NOTE("hana", "Head judge of the Freshman Cup."),
  AT("17:42"),
  STEP(11)
] });

// ═══════════════ Nachzahlung: Tomi findet Rowan ═══════════════
scene("cup_tomi_pays", { steps: [
  { show: "tomi" },
  N("Tomi finds you with his binder under his arm and a cash tin that rattles exactly as much as it should."),
  SAY("tomi", "\"Wildcard. You weren't at the settling, so the settling comes to you. The book's honest. Wherever you are.\""),
  ...SETTLE(["own8", "fiona8", "own", "gideon", "inya"]),
  { exit: "tomi" },
  { time: 4 }
] });

// ═══════════════ Ereignisse ═══════════════
const FREE = (s) => !(s.flags || {}).cup_registered && !(s.flags || {}).cup_declined;
W.events = W.events || [];
W.events.push(
  { id: "cup_signup", scene: "cup_signup", day: 16, at: "duel_terraces", from: "18:25", to: "21:15", when: FREE },
  { id: "cup_signup_late", scene: "cup_signup_late", from: "12:00", to: "17:30",
    when: (s) => (s.day === 17 || s.day === 18) && FREE(s) && ON_CAMPUS(s) && QUIET(s) },
  { id: "cup_roster", scene: "cup_roster", day: 19, from: "07:40", to: "10:20", when: (s) => ST(s) < 1 },
  { id: "cup_checkin", scene: "cup_checkin", day: 19, from: "09:00", to: "10:20", when: (s) => REG(s) && ST(s) < 2 },
  { id: "cup_r1", scene: "cup_r1", day: 19, from: "10:20", to: "12:30", when: (s) => REG(s) && ST(s) < 3 },
  { id: "cup_r2", scene: "cup_r2", day: 19, from: "11:00", to: "14:00", when: (s) => REG(s) && ST(s) === 3 },
  { id: "cup_r3", scene: "cup_r3", day: 19, from: "12:00", to: "15:00", when: (s) => REG(s) && ST(s) === 4 },
  { id: "cup_r4", scene: "cup_r4", day: 19, from: "13:00", to: "16:00", when: (s) => REG(s) && ST(s) === 5 },
  { id: "cup_cut", scene: "cup_cut", day: 19, from: "13:30", to: "17:30", when: (s) => REG(s) && ST(s) === 6 },
  { id: "cup_watch", scene: "cup_watch", day: 19, from: "10:40", to: "14:30", when: (s) => !REG(s) && ST(s) < 7 && ON_CAMPUS(s) && QUIET(s) },
  { id: "cup_draw", scene: "cup_draw", day: 20, from: "09:00", to: "11:30", when: (s) => IN8(s) && ST(s) === 7 },
  { id: "cup_spoon", scene: "cup_spoon", day: 20, at: "duel_terraces", from: "11:00", to: "13:00", when: (s) => ST(s) >= 7 && !IN8(s) },
  { id: "cup_f8_a_in", scene: "cup_f8_a", day: 20, from: "13:40", to: "15:00", when: (s) => IN8(s) && ST(s) === 8 },
  { id: "cup_f8_a_out", scene: "cup_f8_a", day: 20, from: "13:45", to: "14:45", when: (s) => !IN8(s) && ST(s) < 9 && ON_CAMPUS(s) && QUIET(s) },
  { id: "cup_f8_b", scene: "cup_f8_b", day: 20, from: "14:30", to: "16:40", when: (s) => ST(s) === 9 },
  { id: "cup_f8_c", scene: "cup_f8_c", day: 20, from: "15:00", to: "17:45", when: (s) => ST(s) === 10 },
  { id: "cup_tomi_pays", scene: "cup_tomi_pays", from: "08:00", to: "22:00",
    when: (s) => ((s.day === 20 && s.minutes >= HM("17:45")) || s.day === 21 || s.day === 22) && BETTING(s) && ON_CAMPUS(s) && QUIET(s) }
);
})(defineWorld, defineScene);
</script>
