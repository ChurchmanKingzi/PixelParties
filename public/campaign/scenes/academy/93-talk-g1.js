// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// GESPRÄCHSSTUFEN, Gruppe 1 (Commons, Bungalows 2–4): Freya, Hedda, Trixie · Inya, Livvie, Rana · Maisie, Fiona, Leona.
// Rahmen: 06-talk.js (Stufen, STORY.talkAt) und 99-talk-route.js (Szenenwahl, Plätze). Je Figur eine Szene talk_<id>_<stufe>
// für post_placement, evening1, day2, classes, club_fair, bonfire, town, beach, week2; tod für die fünf aus Fionas Kreis
// (Fiona, Freya, Hedda, Maisie, Leona). Erneutes Ansprechen derselben Stufe: Flag talk_<id>_<stufe>_seen, danach eine kurze Zeile.
// Für Trixie, Inya, Livvie und Rana (nicht im Kreis) leitet talk_<id>_tod auf die Stufe nach Datum weiter (BASE unten):
//   99-talk-route.js fiele in der tod-Stufe sonst auf week2 zurück, auch am Tag 6 oder 7.
// Was Rowan bei Bonfire, Stadtsamstag, Night Market und Beach Day nicht sicher gesehen hat (Testfassung: keine Ereignisszenen),
// erzählen die Figuren selbst oder fragen danach.
// Neue Flags: talk_<id>_<stufe>_seen; trixie_moth_court (Rowan kennt den Plan einer Motten-Familie), livvie_town_rare (Livvie hat
//   ihre Rare in der Stadt verkauft), rana_tutor_known (Rowan weiß von Ranas Nachhilfe am Küchentisch), hedda_gull_count
//   (Rowan hat mit Hedda Möwen gezählt), maisie_bench_held (hat Maisie an der Werkbank geholfen), leona_rule_asked (hat Leona nach
//   einer Knox-Regel gefragt), inya_rematch_promised (Rowan hat Inya ein Rematch zugesagt).
// Plätze (unten, STORY.talkAt): Tag 1 nach den Placements bis 18:00 und am Abend; ab Tag 2 Ergänzungen zum Tagesplan aus
//   91-ambient.js (Board am Morgen von Tag 2 und Tag 8, Club Fair, Bonfire, Stadtsamstag, Night Market, Beach Day, Abende).
//   Jeder Platz gilt nur, wenn dieselbe Figur nicht gerade anderswo als Figur einer Szene steht (Stränge 41–44, 90-people.js);
//   die Zeilen aus 91-ambient.js weichen ihrerseits automatisch, solange ein Platz hier gilt.
(function (world, scene) {
const W = STORY.world, L = W.locations, EPO = STORY.epoch;
const DAYS = () => STORY.days || { todTonight: () => false };

// ── Plätze ──
const HR = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
const EP = (...e) => (s) => e.indexOf(EPO(s)) >= 0;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const FROM = (d) => (s) => s.day >= d;
const NOTDAY = (...d) => (s) => d.indexOf(s.day) < 0;
const D1 = (s) => s.day === 1;
const TODLATE = (s) => !!DAYS().todTonight(s) && s.minutes >= 1290;     // am Truth-or-Dare-Abend sitzen ab 21:30 alle am Feuer
let OTH = null;
const busy = (id, s) => {
  if (!OTH) { OTH = {}; for (const l of Object.values(L)) for (const o of l.objects || []) if (o.sprite && !o._amb && !/^talk_/.test(String(o.id))) (OTH[o.sprite] = OTH[o.sprite] || []).push(o); }
  return (OTH[id] || []).some(o => { try { return typeof o.when === "function" ? !!o.when(s) : false; } catch (e) { return false; } });
};
const PUT = (id, lid, spot, ...conds) => STORY.talkAt.push({ id, lid, spot, tag: "g1_" + STORY.talkAt.length, when: (s) => conds.every(c => c(s)) && !TODLATE(s) && !busy(id, s) });
const PP = [EP("post_placement")], EV = [EP("evening1"), HR(18, 23)];
const CORE = (x, y) => ["campus_core", x, y], COM = (x, y) => ["commons", x, y];

// Tag 1, nach den Placements (bis 18:00): zurück an die Reihe, ein paar über den Campus verstreut
PUT("freya", "commons_shore", COM(20, 42), ...PP);                       // bis zu den Knien im Wasser hinter der Reihe
PUT("hedda", "quad", CORE(31, 25), ...PP);                                // Petition gegen die dritte Runde, am Uhrturm-Weg
PUT("trixie", "greenhouse", ["campus_east", 49, 36], ...PP);              // vor dem (heute noch) verschlossenen Gewächshaus
PUT("inya", "commons_beach", COM(22, 24), ...PP);                         // auf den Stufen von Bungalow 3
PUT("livvie", "job_board", ["gate", 56, 30], ...PP);                      // schreibt Zettel durch das Fenster des Job Board ab
PUT("rana", "duel_terraces", ["campus_west", 58, 46], ...PP);             // allein auf den leeren Terrassen
PUT("maisie", "commons_beach", COM(27, 25), ...PP);                       // baut ihre Werkbank auf der Veranda von Bungalow 4
PUT("fiona", "bonfire_pit", COM(43, 33), ...PP);                          // im Palmenschatten an der kalten Feuerstelle
PUT("leona", "library", ["campus_core__0", 22, 12], ...PP);               // Ecke für Ortsgeschichte
// Tag 1, Abend (nach dem Abendessen bis 23:00)
PUT("freya", "commons_beach", COM(16, 25), ...EV);
PUT("hedda", "commons_beach", COM(14, 25), ...EV);
PUT("trixie", "commons_beach", COM(17, 24), ...EV);
PUT("inya", "commons_shore", COM(21, 30), ...EV);
PUT("livvie", "commons_kitchen", COM(12, 23), ...EV);
PUT("rana", "commons_shore", COM(8, 42), ...EV);
PUT("maisie", "commons_laundry", COM(54, 24), ...EV);
PUT("fiona", "commons_beach", COM(30, 25), ...EV);
PUT("leona", "commons_beach", COM(32, 24), ...EV);

// Ab Tag 2: Ergänzungen und Ereignisse (Tag und Uhrzeit, nicht die Stufe: am Tag nach Truth or Dare gilt die Stufe „tod“)
// Tag 2, 07:45–09:00: das Board klappert, die First-Years stehen darauf
PUT("freya", "quad", CORE(37, 32), DAY(2), HR(7.75, 9));
PUT("inya", "quad", CORE(38, 33), DAY(2), HR(7.75, 9));
PUT("rana", "quad", CORE(43, 32), DAY(2), HR(7.75, 9));
PUT("livvie", "quad", CORE(40, 33), DAY(2), HR(7.75, 8.5));
// Tag 8, 07:45–08:40: das erste gedruckte Wochenblatt
PUT("inya", "quad", CORE(38, 33), DAY(8), HR(7.75, 8.67));
PUT("rana", "quad", CORE(43, 32), DAY(8), HR(7.75, 8.67));
PUT("hedda", "quad", CORE(36, 34), DAY(8), HR(8, 8.67));
// Morgens: Hedda zählt Vögel am Strand (ab Tag 2), Freya schwimmt (Tag 3, 5 und ab Tag 8 an Werktagen), Freya verkatert nach dem Bonfire
PUT("hedda", "commons_shore", COM(24, 39), FROM(2), NOTDAY(8), HR(6.5, 8.5));
PUT("freya", "commons_shore", COM(18, 42), (s) => s.day === 3 || s.day === 5 || (s.day >= 8 && ((s.day - 1) % 7) <= 4), HR(6.5, 7.5));
PUT("freya", "commons_beach", COM(15, 26), DAY(6), HR(7, 10));
// Abends an der Reihe (nicht am Bonfire-Abend): Trixie am Bienenhotel, Maisie an ihrer Werkbank, Fiona strickt, Livvie spült bei Mama,
//   Rana gibt am Küchentisch heimlich Nachhilfe (ab Tag 3, nicht am Stadtsamstag)
PUT("trixie", "commons_beach", COM(14, 25), FROM(2), NOTDAY(5, 6), HR(19.5, 21.5));
PUT("maisie", "commons_beach", COM(27, 25), FROM(2), NOTDAY(5), HR(19, 21.5));
PUT("fiona", "commons_beach", COM(31, 24), FROM(2), NOTDAY(5), HR(21, 23));
PUT("livvie", "commons_kitchen", COM(12, 23), FROM(2), NOTDAY(5, 6), HR(20, 21.5));
PUT("rana", "commons_kitchen", ["commons__0", 3, 6], FROM(3), NOTDAY(5, 6), HR(20, 22));
// Tag 3, 14:30–17:00: Club Fair auf dem Quad (Stände um den Brunnen)
const FAIR = [DAY(3), HR(14.5, 17)];
PUT("hedda", "quad", CORE(40, 26), DAY(3), HR(14, 17));                   // ihr nicht genehmigter Stand (dreimal versetzt)
PUT("trixie", "quad", CORE(30, 34), ...FAIR);                             // am Stand des Gartenclubs
PUT("inya", "quad", CORE(41, 30), ...FAIR);
PUT("livvie", "quad", CORE(27, 27), ...FAIR);                             // trägt sich überall ein, wo es Geld gibt
PUT("maisie", "quad", CORE(43, 33), ...FAIR);                             // repariert den Projektor am Stand der Top Deck
PUT("fiona", "quad", CORE(32, 35), ...FAIR);
PUT("leona", "quad", CORE(38, 24), DAY(3), HR(15, 17));
PUT("rana", "quad", CORE(46, 36), DAY(3), HR(15.5, 17));                  // am Rand, wenn auf den Brunnenstufen vorgespielt wird
PUT("freya", "quad", CORE(30, 25), DAY(3), HR(14.5, 16));
// Tag 5 abends: Commons Bonfire Mixer an der Bonfire Pit (Freya steht abends auf ihrer Veranda, 41-freya-evenings.js)
const FIRE = [DAY(5), HR(19, 22)];
PUT("hedda", "bonfire_pit", COM(49, 33), DAY(5), HR(18, 22));
PUT("trixie", "bonfire_pit", COM(47, 37), ...FIRE);
PUT("inya", "bonfire_pit", COM(45, 31), ...FIRE);
PUT("livvie", "bonfire_pit", COM(50, 36), ...FIRE);
PUT("rana", "bonfire_pit", COM(52, 37), ...FIRE);
PUT("maisie", "bonfire_pit", COM(42, 35), ...FIRE);
PUT("fiona", "bonfire_pit", COM(48, 31), ...FIRE);
// Tag 6: Stadtsamstag in Port Mulligan, abends der Night Market (letzter Wagen 21:30)
PUT("freya", "harbor", ["harbour", 16, 23], DAY(6), HR(10, 13));          // am Fischmarkt, vier Schnitte
PUT("hedda", "harbor", ["harbour", 24, 33], DAY(6), HR(11, 15));          // zählt die Möwen am Kai
PUT("inya", "main_street", ["town_north", 34, 22], DAY(6), HR(10, 13));
PUT("livvie", "card_shop", ["town_north__2", 3, 4], DAY(6), HR(10, 14));  // verkauft ihre eine Rare
PUT("rana", "card_shop", ["town_north__2", 9, 13], DAY(6), HR(15, 18));
PUT("trixie", "main_street", ["town_north", 40, 20], DAY(6), HR(11, 16));
PUT("maisie", "pawn_shop", ["town_north", 43, 30], DAY(6), HR(10, 13));   // vor dem Fenster mit dem Taucherhelm
PUT("fiona", "main_street", ["town_north", 45, 16], DAY(6), HR(11, 15));  // vor den Masken in Maison Topdecks Fenster
PUT("inya", "night_market", ["harbour", 31, 13], DAY(6), HR(18, 21.5));
PUT("livvie", "night_market", ["harbour", 36, 12], DAY(6), HR(18, 21.5)); // eine Schicht an einem Spießstand
PUT("trixie", "night_market", ["harbour", 29, 15], DAY(6), HR(18, 21.5));
// Tag 7 nachmittags: Beach Day an der Driftwood Cove
const BEACH = [DAY(7), HR(14, 17.5)];
PUT("inya", "beach_cove", ["tide", 45, 34], ...BEACH);
PUT("freya", "beach_cove", ["tide", 54, 38], ...BEACH);
PUT("hedda", "beach_cove", ["tide", 40, 35], ...BEACH);
PUT("livvie", "beach_cove", ["tide", 47, 32], ...BEACH);                  // verkauft Kaltes aus Mamas Kühlbox
PUT("fiona", "beach_cove", ["tide", 38, 38], ...BEACH);                   // unter einem schwarzen Schirm
PUT("maisie", "beach_cove", ["tide", 50, 34], ...BEACH);
PUT("trixie", "tide_pools", ["tide", 26, 27], DAY(7), HR(13.5, 17.5));
PUT("rana", "commons_shore", COM(7, 42), DAY(7), HR(14, 18));              // allein an der leeren Reihe


// ───────── Szenen ─────────
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const T = (id, text, o) => Object.assign({ say: id, text, alias: AL(id) }, o || {});
const ME = (text) => ({ say: "rowan", text });
const ALL = (...f) => (s) => f.every(g => g(s));
const NEW = (id) => (s) => !s.flags["met_" + id];
const FULL = { freya: "Freya Nordlicht", hedda: "Hedda Njord", trixie: "Trixie Hollis", inya: "Inya Bell", livvie: "Livvie Thana", rana: "Rana",
  maisie: "Maisie Voltage", fiona: "Fiona Blackwood", leona: "Leona" };
const INTRO = {
  freya: "\"Freya Nordlicht. Bungalow two.\" A level look. \"You can stop trying to remember. Now you know.\"",
  hedda: "\"Hedda Njord. Bungalow two. Petitions, birds, the stew. In that order.\"",
  trixie: "\"Hello! Trixie. Bungalow two. The bees one.\"",
  inya: "\"Inya. Bell. Bungalow three.\"",
  livvie: "\"Livvie. Thana. Bungalow three. Sorry. Hello.\"",
  rana: "\"Rana. Bungalow three.\" A pause. \"That's all you get.\"",
  maisie: "\"Ey up. Maisie. Bungalow four, the one with the bench.\"",
  fiona: "\"Fiona Blackwood.\" Low and slow, a candle on every syllable. \"Bungalow four.\"",
  leona: "\"Leona. Bungalow four. We may have met. People often aren't sure.\""
};
const SEEN = (id, e) => "talk_" + id + "_" + e + "_seen";
// Anfang: Ansicht, Wiederholung → „again“, Kennenlernen (wenn Rowan die Figur noch nicht kennt)
const IN = (id, e) => [VIEW, { when: (s) => !!s.flags[SEEN(id, e)], jump: "again" }, T(id, INTRO[id], { when: NEW(id) }), MET(id, FULL[id])];
const OUT = (id, e, t) => [{ flag: SEEN(id, e) }, { time: t || 5 }, { end: true }, { label: "again" }];
// Placements (Tag 1): gegen wen Rowan gespielt hat und wie es ausging (Runde 1 immer Rana; 2 und 3 nach placement_r2/_r3)
const KEY = (id, s) => id === "rana" ? "placement_rana" : (s.vars || {})["placement_r2"] === id ? "placement_r2" : (s.vars || {})["placement_r3"] === id ? "placement_r3" : null;
const WON = (id) => (s) => { const k = KEY(id, s); return !!k && (s.duels || {})[k] === "won"; };     // Rowan hat gewonnen
const LOST = (id) => (s) => { const k = KEY(id, s); return !!k && (s.duels || {})[k] === "lost"; };   // Rowan hat verloren
const NOPLAY = (id) => (s) => !WON(id)(s) && !LOST(id)(s);
const WINS = (s) => PLACEMENT(s).wins;
const RANK = (s) => { const r = PLACEMENT(s).rank; return r ? "number " + r : "the bottom block"; };
const SUPPED = (s) => !!s.flags["supper_done"];
// Zeitfenster der Ereignisplätze (wie oben bei PUT): dann steht die Figur dort, sonst erzählt sie davon
const AT_FAIR = (s) => s.day === 3 && s.minutes >= 870 && s.minutes < 1020;
const AT_FIRE = (s) => s.day === 5 && s.minutes >= 1140 && s.minutes < 1320;
const TOWNDAY = (s) => s.day === 6 && s.minutes >= 600 && s.minutes < 1080;
const MARKET = (s) => s.day === 6 && s.minutes >= 1080 && s.minutes < 1290;
const AT_COVE = (s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1050;
const DAY6AM = (s) => s.day === 6 && s.minutes < 600;
const MONDAY = (s) => s.day >= 8 && (s.day - 1) % 7 === 0;
// Stufe nach Datum, ohne den Vorrang von Truth or Dare (für die Figuren, die nicht im Kreis saßen)
const BASE = (s) => EPO(Object.assign({}, s, { flags: Object.assign({}, s.flags, { tod_attended: false }) }));
const BYDATE = (id) => ["post_placement", "evening1", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"].map(e => ({ when: (s) => BASE(s) === e, scene: "talk_" + id + "_" + e }));

// ════════ FREYA (Bungalow 2) ════════
scene("talk_freya_post_placement", {
  steps: [
    ...IN("freya", "post_placement"),
    { text: "Freya stands knee-deep in the water behind the row, trousers rolled, jacket over one arm, looking at the sea as though it had let her down personally." },
    T("freya", "\"It is warm. Even the sea.\" A level look over her shoulder. \"At home you could not stand in it this long. You would lose the feet.\""),
    LEARN("freya_like_3"),
    { when: WON("freya"), say: "freya", text: "\"You beat me, Vance. Round two.\" She reports it like weather. \"I came here to think about it. It isn't working. The water is too warm to think in.\"" },
    { when: LOST("freya"), say: "freya", text: "\"I beat you in round two. You shook while you were thinking, and then you stopped thinking.\" A small nod. \"That part was good.\"" },
    Object.assign(TELL("freya", "rowan_x_hands_shake"), { when: LOST("freya") }),
    { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3, say: "freya", text: "\"Snow, three tables in a row. It is not personal. It is weather.\"" },
    Object.assign(LEARN("freya_x_placement"), { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3 }),
    { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3, say: "freya", text: "\"Snow, two tables in a row. The last round I don't talk about. Not sober.\"" },
    Object.assign(LEARN("freya_x_placement"), { when: (s) => NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3 }),
    { choice: [
      { text: "\"How do you swim in it, if it's that warm?\"", steps: [
        ME("\"How do you swim in it, if it's that warm?\""),
        T("freya", "\"Badly. Like a bath with fish in it.\" She considers the horizon. \"There is always a cold part somewhere. I'll find it.\"") ] },
      { text: "\"You'll get sunburned standing like that.\"", steps: [
        ME("\"You'll get sunburned standing like that.\""),
        T("freya", "\"I burn, I peel, I go on.\" The faintest smile. \"It's the family method. It works on most things.\""), LEARN("freya_x_burn_peel") ] },
      { text: "Roll up your trousers and wade in beside her.", steps: [
        { text: "You wade in. It is warm, she is right. She says nothing for a long while, and seems to like that you don't either." },
        T("freya", "\"Better,\" she says at last, though it isn't clear what is."),
        AFF("freya", 1, "Kept quiet company") ] }
    ] },
    ...OUT("freya", "post_placement"),
    T("freya", "\"Still warm,\" she reports, without turning round.")
  ]
});

scene("talk_freya_evening1", {
  steps: [
    ...IN("freya", "evening1"),
    { when: SUPPED, text: "Freya sits on the top step of bungalow two with her tie loosened and a glass of something the color of weak tea." },
    { when: SUPPED, say: "freya", text: "\"Three bowls of Mama's stew. Hedda had four and called it a protest.\"" },
    { when: SUPPED, say: "freya", text: "\"To the first night.\" The glass goes up an inch. \"Somebody has to say it. Go to bed, Vance. You look like a man who played three rounds.\"" },
    Object.assign(LEARN("freya_like_5"), { when: SUPPED }),
    { when: (s) => !SUPPED(s), say: "freya", text: "\"You smell it too. The bell is coming.\" She stands, unhurried. \"Go on. I'll be one bench behind you.\"" },
    ...OUT("freya", "evening1", 3),
    T("freya", "\"Bed, Vance.\"")
  ]
});

scene("talk_freya_day2", {
  steps: [
    ...IN("freya", "day2"),
    { text: "Freya is pale and very straight this morning, an ice sculpture somebody has buttoned into a red jacket." },
    T("freya", "\"I read the board. I'm on it. So are you.\" A glance up at it, or toward where it is. \"The name at the top has been there two years. The name at the top isn't on this island much, Hedda says. Hedda has a leaflet.\""),
    { choice: [
      { text: "\"How's the head?\"", steps: [
        ME("\"How's the head?\""),
        T("freya", "\"Clear. It is always clear in the morning.\" A pause. \"That's the trouble with mornings.\""),
        LEARN("freya_8"),
        NOTE("freya", "Says her head is always clear in the morning, which she calls the trouble with mornings.") ] },
      { text: "\"Orientation's at nine.\"", steps: [
        ME("\"Orientation's at nine.\""),
        T("freya", "\"I know. I'll sit at the back and listen to the Chancellor with my eyes closed.\" Level. \"It's a skill. Where I'm from, speeches are long and the halls are warm.\""), LEARN("freya_x_eyes_closed") ] }
    ] },
    ...OUT("freya", "day2"),
    T("freya", "\"Vance.\" A nod, cool as tile.")
  ]
});

scene("talk_freya_classes", {
  steps: [
    ...IN("freya", "classes"),
    T("freya", "\"Lore and History. Professor Ashdown made a dead king sound like a man you could have a drink with.\" A small nod. \"I approve of her.\""),
    LEARN("freya_x_approves_ashdown"),
    T("freya", "\"Then Coach Delgado, at the Domes. She watched my hands for an hour. Everybody here watches hands.\" Her eyes drop to yours, briefly. \"Yours too, I think.\""),
    { choice: [
      { text: "\"What did she say about yours?\"", steps: [
        ME("\"What did she say about yours?\""),
        T("freya", "\"That I play as if I am cold. I said I was. She wrote it down.\""),
        LEARN("freya_x_plays_cold"),
        NOTE("freya", "Coach Delgado told her she plays as if she were cold. She agreed.") ] },
      { text: "\"Somebody said you swim before breakfast.\"", steps: [
        ME("\"Somebody said you swim before breakfast.\""),
        T("freya", "\"Half past six. The sea is the only cold thing on this island before seven.\" A shrug. \"I go and visit it. Come, if you want. Nobody talks.\""),
        LEARN("freya_x_morning_swim"),
        NOTE("freya", "Swims behind the row at half past six, when the sea is 'the only cold thing on this island'.") ] }
    ] },
    ...OUT("freya", "classes"),
    T("freya", "\"Class,\" she says, as though naming a weather front.")
  ]
});

scene("talk_freya_club_fair", {
  steps: [
    ...IN("freya", "club_fair"),
    { when: AT_FAIR, text: "Freya has a sign-up sheet in each hand and the look of a woman who has found the only two cold things at the fair." },
    T("freya", "\"Swim squad, mornings. And the outdoor club: climbing, hiking, and clay shooting on the north shore.\" Something in her face is almost happy. \"Hedda says the clay has feelings.\""),
    LEARN("freya_x_clubs"),
    T("freya", "\"Hedda had her stall moved twice. She moved it back once. She calls that a dialogue.\""),
    LEARN("hedda_x_fair_stall"),
    { choice: [
      { text: "\"Clay shooting?\"", steps: [
        ME("\"Clay shooting?\""),
        T("freya", "\"Where I grew up there's a rifle by every door. For the bears.\" Level. \"Here they give you clay plates and ear muffs. It's very civilized. I'll hate it and go every week.\""),
        LEARN("freya_5"),
        NOTE("freya", "Grew up far north, in a place with a rifle by every door because of the bears.") ] },
      { text: "\"Did you sign me up for anything?\"", steps: [
        ME("\"Did you sign me up for anything?\""),
        T("freya", "\"No.\" A slow smile, the first of the day. \"I thought about it. I'll tell you which one when I'm drunk.\"") ] }
    ] },
    ...OUT("freya", "club_fair"),
    T("freya", "\"Swim squad, six o'clock,\" she says. \"Come and drown with me.\"")
  ]
});

scene("talk_freya_bonfire", {
  steps: [
    ...IN("freya", "bonfire"),
    { when: DAY6AM, text: "Freya is sitting on the back step of bungalow two in yesterday's shirt, very straight and very pale, a glass of water in both hands. Beside her: a second glass, and a note with a bee drawn on it." },
    { when: DAY6AM, say: "freya", text: "\"Trixie,\" she says, of the note. Then, carefully: \"Was I loud last night?\"" },
    Object.assign(LEARN("trixie_x_water_for_freya"), { when: DAY6AM }),
    { when: (s) => !DAY6AM(s), say: "freya", text: "\"The bonfire.\" She says it the way other people say 'my birthday'. \"Was I loud?\"" },
    { choice: [
      { text: "\"I wasn't there.\"", steps: [
        ME("\"I wasn't there.\""),
        T("freya", "\"Then I'll tell you. I conducted the singing. With a bottle. The bottle was not empty at the start.\" A ghost of the wicked grin."),
        LEARN("freya_x_bonfire_singing"),
        T("freya", "\"Somebody walked me home and didn't try anything. That's a good sign in a person. I'll find out who and buy him a drink.\""),
        LEARN("freya_like_4", "freya_3"),
        NOTE("freya", "Conducted the singing at the Bonfire Mixer with a bottle; somebody walked her home and behaved.") ] },
      { text: "\"You were magnificent.\"", steps: [
        ME("\"You were magnificent.\""),
        T("freya", "\"I was, wasn't I.\" Flat, and pleased. \"Don't tell me the details. I like a morning with no details.\""),
        LEARN("freya_like_6"),
        AFF("freya", 1, "No talk about last night") ] },
      { text: "\"Very.\"", steps: [
        ME("\"Very.\""),
        T("freya", "\"Good.\" She drinks half the water. \"A bonfire should be loud. Otherwise it's just a fire.\"") ] }
    ] },
    ...OUT("freya", "bonfire"),
    T("freya", "\"Water,\" she says, and raises the glass. \"To water.\"")
  ]
});

scene("talk_freya_town", {
  steps: [
    ...IN("freya", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), jump: "fish" },
    T("freya", "\"Port Mulligan. I gutted a fish at the market, four cuts, and the fishmonger offered me a job.\" Level. \"He said I'm wasted on cards. I told him everybody is.\""),
    LEARN("freya_6"),
    { jump: "end" },
    { label: "fish" },
    { text: "At the open side of the fish market Freya stands with her sleeves rolled, watching a fishmonger work. Then she borrows his knife." },
    T("freya", "\"Four cuts.\" Head, belly, spine, tail. The fishmonger says something admiring in dialect. \"He says I'm wasted on cards. I said everybody is.\""),
    LEARN("freya_6"),
    { choice: [
      { text: "\"Where did you learn that?\"", steps: [
        ME("\"Where did you learn that?\""),
        T("freya", "\"Up north everybody learns. You gut what you catch, or you are a guest.\""),
        NOTE("freya", "Can gut a fish in four cuts.") ] },
      { text: "\"Show me.\"", steps: [
        ME("\"Show me.\""),
        { text: "She hands you the knife, handle first. You manage it in six cuts and a great deal of sympathy for the fish." },
        T("freya", "\"Six.\" She sounds almost proud. \"Not bad, for a southerner.\""),
        AFF("freya", 1, "Tried it") ] }
    ] },
    { label: "end" },
    ...OUT("freya", "town"),
    T("freya", "\"Four,\" she says, holding up four fingers.")
  ]
});

scene("talk_freya_beach", {
  steps: [
    ...IN("freya", "beach"),
    { when: AT_COVE, text: "Freya comes out of the sea at the far end of the cove, where the water turns dark blue, wringing out her braid. She has plainly swum round the headland and back." },
    { when: AT_COVE, say: "freya", text: "\"There's a cold current past the rocks. Ten strokes of it. It's the best thing on this island.\"" },
    Object.assign(LEARN("freya_x_swims_the_point"), { when: AT_COVE }),
    { when: (s) => !AT_COVE(s), say: "freya", text: "\"Beach Day. I swam round the point at Driftwood Cove. There is a cold current past the rocks, ten strokes of it. The best thing on this island.\"" },
    Object.assign(LEARN("freya_x_swims_the_point"), { when: (s) => !AT_COVE(s) }),
    T("freya", "\"The lifeguard whistled at me twice. She is very loud for somebody sitting down.\""),
    { choice: [
      { text: "\"Did you play volleyball?\"", steps: [
        ME("\"Did you play volleyball?\""),
        T("freya", "\"I watched. Inya plays as if somebody owes her money.\" A small, approving pause. \"Somebody probably does.\""), LEARN("inya_x_volleyball") ] },
      { text: "\"Round the headland? On your own?\"", steps: [
        ME("\"Round the headland? On your own?\""),
        T("freya", "\"No. The barefoot one from the boathouse was out there before me. She always is, I think.\" Level. \"We didn't talk. It was perfect.\""),
        LEARN("freya_like_3"),
        NOTE("freya", "Swims out past the rocks into the cold current, and likes company that doesn't talk.") ] }
    ] },
    ...OUT("freya", "beach"),
    T("freya", "\"Ten strokes,\" she says. \"Cold. Go on.\"")
  ]
});

scene("talk_freya_week2", {
  steps: [
    ...IN("freya", "week2"),
    { when: MONDAY, say: "freya", text: "\"Monday. The paper sheet is up. Mine has a pencil arrow on it, going the right way.\"" },
    Object.assign(LEARN("freya_x_week1_rise"), { when: MONDAY }),
    { when: (s) => !MONDAY(s), say: "freya", text: "\"The weekly sheet had a pencil arrow by my name. Going the right way, for once.\"" },
    Object.assign(LEARN("freya_x_week1_rise"), { when: (s) => !MONDAY(s) }),
    T("freya", "\"A week, Vance. Hedda has read me the ingredients of nine bottles. I drank them anyway, and let her win the argument.\""),
    LEARN("freya_x_hedda_labels"),
    { when: (s) => (s.vars["freya_nights"] || 0) > 0, say: "freya", text: "\"And you know where my porch is.\" Said quite evenly, and with no details at all." },
    { choice: [
      { text: "\"How far did the arrow go?\"", steps: [
        ME("\"How far did the arrow go?\""),
        T("freya", "\"Six places. I played a second-year at eight in the morning.\" The faintest gleam. \"Mornings are mine.\""),
        LEARN("freya_8"),
        NOTE("freya", "Plays her sharpest games in the morning.") ] },
      { text: "\"Any rules for week two?\"", steps: [
        ME("\"Any rules for week two?\""),
        T("freya", "\"One. I've had it since I was fifteen.\" She looks at you, sober and amused. \"Ask me before a party some time, while I'm like this. Then you'll know when I'm keeping it.\""), LEARN("freya_7") ] }
    ] },
    ...OUT("freya", "week2"),
    T("freya", "\"Monday,\" she says. \"Paper. Pencil. Arrows.\"")
  ]
});

scene("talk_freya_tod", {
  steps: [
    ...IN("freya", "tod"),
    { text: "Freya is upright and very pale, and her braid is wet: she has been in the sea already." },
    T("freya", "\"Fiona's game.\" Level. \"Tobias said 'working' again. I'm keeping a tally now, like Inya.\""),
    LEARN("freya_x_tobias_tally"),
    { when: (s) => !!s.flags["tod_pried_freya"], say: "freya", text: "\"You pushed, last night. The second question.\" Not unfriendly. \"I don't mind being asked. I mind being dug.\"" },
    Object.assign(LEARN("freya_x_asked_not_dug"), { when: (s) => !!s.flags["tod_pried_freya"] }),
    { when: (s) => !!s.flags["tod_dared_freya"] && !s.flags["tod_pried_freya"], say: "freya", text: "\"Your dare. I did it. I'd do it again, but next time I want a crueler one.\"" },
    { when: (s) => !!s.flags["tod_kissed_freya"], say: "freya", text: "\"And you kissed me in front of Hedda. She has written to somebody about it.\" A slow grin. \"It was a game. No details.\"" },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "freya", text: "\"Fiona, at the end.\" Quieter. \"That took nerve. Not everybody at that fire could have said it.\"" },
    { choice: [
      { text: "\"You named the stars wrong.\"", steps: [
        ME("\"You named the stars wrong.\""),
        T("freya", "\"On purpose. The right names are for people who are going somewhere.\"") ] },
      { text: "\"Good night, though.\"", steps: [
        ME("\"Good night, though.\""),
        T("freya", "\"A full one.\" Something settles in her face. \"Those are the only kind I like.\""),
        LEARN("freya_9"),
        AFF("freya", 1, "A good night, said plainly") ] }
    ] },
    ...OUT("freya", "tod"),
    T("freya", "\"No details,\" she says, before you have said anything.")
  ]
});

// ════════ HEDDA (Bungalow 2) ════════
scene("talk_hedda_post_placement", {
  steps: [
    ...IN("hedda", "post_placement"),
    { text: "By the path to the clock tower Hedda has found a lamppost, a roll of tape and a sheet of card: ABOLISH ROUND THREE · IT IS DECIDED BY THEN ANYWAY · 3 SIGNATURES." },
    LEARN("hedda_4"),
    { when: ALL(WON("hedda"), (s) => KEY("hedda", s) === "placement_r2"), say: "hedda", text: "\"You beat me in round two. I'm not upset. I've drafted a motion.\"" },
    { when: ALL(LOST("hedda"), (s) => KEY("hedda", s) === "placement_r2"), say: "hedda", text: "\"I beat you! Round two! The forest DEFENDED itself!\" Then, quieter: \"Sorry. I'm still a bit loud about it.\"" },
    { when: ALL(WON("hedda"), (s) => KEY("hedda", s) === "placement_r3"), say: "hedda", text: "\"The Pre-Winners' Final. You won it. It turns out it was the Not-Winners' Final, which is exactly my point.\"" },
    { when: ALL(LOST("hedda"), (s) => KEY("hedda", s) === "placement_r3"), say: "hedda", text: "\"I won the Pre-Winners' Final! Against YOU. It turns out it was the Not-Winners' Final. I'm keeping the name.\"" },
    { when: NOPLAY("hedda"), say: "hedda", text: "\"Nathan Whisper beat me, then Thana beat me and apologized afterwards, in a really reasonable voice.\" Outraged. \"Do you know how hard it is to petition against a reasonable voice?\"" },
    Object.assign(LEARN("hedda_x_placement"), { when: NOPLAY("hedda") }),
    { choice: [
      { text: "Sign it.", steps: [
        { text: "You sign. She writes a large 4 next to the 3, and underlines it." },
        T("hedda", "\"Four. That's a movement. Three is a coincidence.\""),
        AFF("hedda", 1, "Signed the round-three petition") ] },
      { text: "\"What's wrong with round three?\"", steps: [
        ME("\"What's wrong with round three?\""),
        T("hedda", "\"By round three you KNOW. The good ones play the good ones, and the rest of us play each other for the bottom of the board.\""),
        T("hedda", "\"I'm not against sorting.\" Chin up. \"I'm against pretending it isn't sorting.\""), LEARN("hedda_x_sorting") ] },
      { text: "\"Does anyone read these?\"", steps: [
        ME("\"Does anyone read these?\""),
        T("hedda", "\"Somebody always reads them. That's the point.\" A pause. \"Usually it's me. Somebody has to keep them.\"") ] }
    ] },
    ...OUT("hedda", "post_placement"),
    T("hedda", "\"Still short of a movement,\" she says. \"Unless the gull counts.\"")
  ]
});

scene("talk_hedda_evening1", {
  steps: [
    ...IN("hedda", "evening1"),
    { when: SUPPED, text: "Hedda kneels on the porch boards of bungalow two, painting a banner by the light from the window: COMMONS LANE, NOT THE DRAIN." },
    Object.assign(LEARN("hedda_3"), { when: SUPPED }),
    { when: SUPPED, say: "hedda", text: "\"Fine. The rice was good. I'm on record.\" She dips the brush. \"This one's for tomorrow. I start early. The birds start earlier.\"" },
    { when: (s) => !SUPPED(s), say: "hedda", text: "\"Supper's at Mama's. There isn't a menu. That's either a very good sign or a cover-up, and I intend to find out which.\"" },
    ...OUT("hedda", "evening1", 3),
    T("hedda", "\"Wet paint,\" she warns. \"Wet ethics, too.\"")
  ]
});

scene("talk_hedda_day2", {
  steps: [
    ...IN("hedda", "day2"),
    T("hedda", "\"Forty-one gulls on the beach behind the row this morning. I counted at half past six.\" A notebook comes out of the apron. \"Yesterday I didn't count, so I don't know if that's up. I'm starting a baseline.\""),
    LEARN("hedda_5"),
    T("hedda", (s) => "\"And the board! A hundred and forty-four names, and all of us in the bottom block like silt. You're at " + RANK(s) + ". That's fine. That's a decent sediment.\""),
    TELL("hedda", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Can I see the notebook?\"", steps: [
        ME("\"Can I see the notebook?\""),
        { text: "She hands it over as if it were evidence: columns, dates, GULLS, TERNS, THE BROWN ONE." },
        T("hedda", "\"Nobody counts the birds here except me. Nobody.\" The volume drops away. \"Somebody has to know if they go.\""),
        LEARN("hedda_like_6"),
        AFF("hedda", 1, "Asked about the birds"),
        NOTE("hedda", "Counts the birds on the beach behind the row every morning at half past six.") ] },
      { text: "\"Where's the petition about the board?\"", steps: [
        ME("\"Where's the petition about the board?\""),
        T("hedda", "\"In draft. You can't petition against arithmetic. I checked.\" A dark look up the Quad. \"I'm petitioning against the font.\""), LEARN("hedda_4") ] }
    ] },
    ...OUT("hedda", "day2"),
    T("hedda", "\"Forty-one,\" she says, tapping the notebook. \"Remember the number.\"")
  ]
});

scene("talk_hedda_classes", {
  steps: [
    ...IN("hedda", "classes"),
    { when: (s) => s.day === 5 && s.minutes >= 1080, jump: "grill" },
    T("hedda", "\"Lore and History. Professor Ashdown spent twenty minutes on a war that started over a fishing right.\" Her eyes narrow. \"Twenty minutes. On FISH. So I asked a question about the fish.\""),
    T("hedda", "\"She answered it. Properly, with a date.\" Grudging. \"I've put her on my list of reasonable adults. It's a short list. Mama's on it, under protest.\""),
    LEARN("hedda_x_reasonable_adults"),
    { choice: [
      { text: "\"Who else is on the list?\"", steps: [
        ME("\"Who else is on the list?\""),
        T("hedda", "\"The nurse, provisionally. You, if you keep signing things.\"") ] },
      { text: "\"Did you ask about the fish, or for them?\"", steps: [
        ME("\"Did you ask about the fish, or for them?\""),
        T("hedda", "\"For them. Obviously.\" A pause, and something nearly like a smile. \"Nobody ever asks for the fish.\""),
        AFF("hedda", 1, "Took the fish seriously") ] }
    ] },
    { jump: "end" },
    { label: "grill" },
    { text: "Down at the bonfire pit Hedda is inspecting the grills before the fire is lit, one at a time, with the face of a health inspector at a crime scene." },
    T("hedda", "\"That one's had sausages on it. That one's had sausages on it. THIS one\" — the far one, scrubbed to the bars — \"is clean, and it stays clean. I've been promised.\""),
    LEARN("hedda_x_clean_grill"),
    { label: "end" },
    ...OUT("hedda", "classes"),
    T("hedda", "\"FISH,\" she says darkly, to nobody in particular.")
  ]
});

scene("talk_hedda_club_fair", {
  steps: [
    ...IN("hedda", "club_fair"),
    { when: (s) => s.day === 3 && s.minutes >= 840 && s.minutes < 1020, text: "Hedda's stall has no permit, three causes and a megaphone. It has been moved twice; the chalk outlines of its first two positions are still on the gravel." },
    Object.assign(LEARN("hedda_x_fair_stall"), { when: (s) => s.day === 3 && s.minutes >= 840 && s.minutes < 1020 }),
    T("hedda", "\"SAVE THE GULLS. FAIR LANES. ONE CLEAN GRILL AT THE BONFIRE.\" She points at each sheet in turn. \"Pilar from the council moved me twice. I moved back once. That's a dialogue.\""),
    LEARN("hedda_x_fair_stall"),
    T("hedda", "\"And I joined the gardening club, which is me and Trixie and a man with an oil can, and the Judge Circle, so I know the rules before I break them.\""),
    LEARN("hedda_x_clubs"),
    { choice: [
      { text: "Sign the gull sheet.", steps: [
        { text: "You sign. She hands you a leaflet, then another one." },
        T("hedda", "\"Solidarity. Give the second one to Nathan. He'll read it out loud, and then everybody's read it.\""),
        AFF("hedda", 1, "Signed at the fair") ] },
      { text: "\"One clean grill?\"", steps: [
        ME("\"One clean grill?\""),
        T("hedda", "\"Friday's bonfire. They're grilling. I've asked for ONE grill to stay clean. It's a compromise.\" Grim. \"I hate compromises, so you know I mean it.\""),
        LEARN("hedda_x_clean_grill"),
        NOTE("hedda", "Asked for one clean grill at the Bonfire Mixer, as 'a compromise'.") ] }
    ] },
    ...OUT("hedda", "club_fair"),
    T("hedda", "\"Leaflet,\" she says, and there is one in your hand before you have decided anything.")
  ]
});

scene("talk_hedda_bonfire", {
  steps: [
    ...IN("hedda", "bonfire"),
    { when: AT_FIRE, text: "Hedda stands guard over the far grill with a pair of tongs she has no intention of handing to anybody." },
    { when: AT_FIRE, say: "hedda", text: "\"Corn, peppers, courgettes. This is the clean grill. It is the most popular grill at this fire, and nobody will admit it.\"" },
    Object.assign(LEARN("hedda_x_clean_grill"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s), say: "hedda", text: "\"Thirty-eight gulls this morning. Three fewer. They don't like smoke.\" She shuts the notebook. \"Last night was good, though. I'm allowed to say both.\"" },
    Object.assign(LEARN("hedda_5"), { when: (s) => !AT_FIRE(s) }),
    T("hedda", "\"The boy from Rare Hall in the chef's bandana brought me a whole tray. He asked what I eat FIRST.\" She goes pink, and is furious about it. \"Nobody asks first.\""),
    LEARN("hedda_x_rafa_tray"),
    FEEL("hedda", "rafa", 1, "Brought her a tray and asked what she eats first"),
    NOTE("hedda", "At the Bonfire Mixer a boy from Rare Hall in a chef's bandana asked her first what she eats. She has not recovered."),
    { choice: [
      { text: "\"Save me some corn.\"", steps: [
        ME("\"Save me some corn.\""),
        T("hedda", "\"Earn it.\" She points the tongs at the woodpile. \"Carry. Then corn.\""),
        { text: "You carry. She saves you the best one, and pretends it was the nearest." },
        AFF("hedda", 1, "Helped at the fire") ] },
      { text: "\"So he's on the list?\"", steps: [
        ME("\"So he's on the list?\""),
        T("hedda", "\"PROVISIONALLY.\" Much too loud. A gull takes off. \"…Provisionally.\"") ] }
    ] },
    ...OUT("hedda", "bonfire"),
    T("hedda", "\"Clean grill,\" she says, raising the tongs. \"Respect it.\"")
  ]
});

scene("talk_hedda_town", {
  steps: [
    ...IN("hedda", "town"),
    { when: (s) => s.day === 6 && s.minutes >= 660 && s.minutes < 900, text: "On the quay at Port Mulligan Hedda stands with her notebook open and her lips moving, turning slowly on the spot like a lighthouse." },
    T("hedda", (s) => s.day === 6 && s.minutes >= 660 && s.minutes < 900 ? "\"Two hundred and twelve gulls on this quay. Two hundred and TWELVE. They're all here, Rowan. They come for the fish heads.\"" : "\"Two hundred and twelve gulls on the quay in Port Mulligan. Two hundred and TWELVE. That's where they all went, Rowan. They go for the fish heads.\""),
    LEARN("hedda_5"),
    { choice: [
      { text: "\"Njord. Is that a fishing name?\"", when: (s) => !s.flags["tod_pried_hedda"], steps: [
        ME("\"Njord. Is that a fishing name?\""),
        { text: "The volume goes out of her all at once." },
        T("hedda", "\"…Yes. My family fish. Off the Gannet Isles. Four boats.\" She looks at the gulls, not at you. \"I haven't been home in two years.\""),
        LEARN("hedda_7"),
        T("hedda", "\"Don't. I know. I eat nothing that swims, and I come from people who sell it. I KNOW.\""),
        LEARN("hedda_2"),
        AFF("hedda", 1, "Asked about the name"),
        NOTE("hedda", "Comes from a family of fishermen on the Gannet Isles and has not been home in two years.") ] },
      { text: "\"Did you count them twice?\"", steps: [
        ME("\"Did you count them twice?\""),
        T("hedda", "\"Three times. A boy threw chips and I had to start again.\" Darkly. \"There should be a law. There probably is. I'll find it.\"") ] },
      { text: "\"Are you going to the Night Market?\"", steps: [
        ME("\"Are you going to the Night Market?\""),
        T("hedda", "\"For the lanterns. Not the skewers.\" A pause. \"Mostly not the skewers.\"") ] }
    ] },
    ...OUT("hedda", "town"),
    T("hedda", "\"Two hundred and twelve,\" she says, without looking up.")
  ]
});

scene("talk_hedda_beach", {
  steps: [
    ...IN("hedda", "beach"),
    { when: AT_COVE, text: "Hedda kneels at the edge of the water at Driftwood Cove, very still, her flower crown askew, a small crab in her cupped hands." },
    { when: AT_COVE, say: "hedda", text: "\"It was on its back by the volleyball net. Nathan nearly stepped on it.\" Quietly: \"It's fine. Look. It's fine.\"" },
    { when: (s) => !AT_COVE(s), say: "hedda", text: "\"There was a crab on its back by the volleyball net at the cove. Nathan nearly stepped on it.\" Quietly: \"I put it under a rock. It's fine.\"" },
    { text: "She wipes her eyes on her sleeve, hard, as if they had done it without permission." },
    LEARN("hedda_8"),
    FEEL("hedda", "nathan", -1, "Nearly stepped on a crab at Beach Day"),
    { choice: [
      { text: "Crouch down and help her find a good rock.", when: AT_COVE, steps: [
        { text: "You find one with a hollow underneath, out of the way of feet. She sets the crab down by it. It thinks, then goes in sideways." },
        T("hedda", "\"Good choice,\" she says, thickly. \"That's a good rock.\""),
        AFF("hedda", 2, "Was gentle with the crab") ] },
      { text: "\"Are you all right?\"", steps: [
        ME("\"Are you all right?\""),
        T("hedda", "\"I'm FINE.\" Then, much smaller: \"Things get stepped on. That's all. Somebody should look where they're going.\"") ] },
      { text: "Leave her be.", steps: [
        { text: "You leave her to it. Some things are better done without an audience." } ] }
    ] },
    NOTE("hedda", "Cried over a crab at Beach Day, privately and furiously."),
    ...OUT("hedda", "beach"),
    T("hedda", "\"It's under the rock,\" she reports, like an election result. \"It's safe.\"")
  ]
});

scene("talk_hedda_week2", {
  steps: [
    ...IN("hedda", "week2"),
    T("hedda", "\"The sheet's out. I'm up four places and down three. That's a net of one, which is a trend.\""),
    LEARN("hedda_x_week1"),
    T("hedda", "\"Also: the gull count is down nine since the bonfire. I wrote to the council. They sent me a form. I filled in the form and wrote on the back of it.\""),
    LEARN("hedda_5"),
    { when: (s) => !!s.flags["freya_open_secret"], say: "hedda", text: "\"And I share a WALL with Freya.\" A look at you of enormous, deliberate neutrality. \"That's all I'm saying. That is the whole statement.\"" },
    Object.assign(TELL("hedda", "rowan_x_slept_with_freya"), { when: (s) => !!s.flags["freya_open_secret"] }),
    { choice: [
      { text: "\"What's the petition this week?\"", steps: [
        ME("\"What's the petition this week?\""),
        T("hedda", "\"Lamps on the boardwalk. They burn all night, and the moths go mad for them. Trixie says so, and Trixie would know.\""), LEARN("hedda_x_moth_lamps") ] },
      { text: "\"A net of one is a trend?\"", steps: [
        ME("\"A net of one is a trend?\""),
        T("hedda", "\"It is if you're the one trending.\"") ] }
    ] },
    ...OUT("hedda", "week2"),
    T("hedda", "\"Net of one,\" she says, satisfied.")
  ]
});

scene("talk_hedda_tod", {
  steps: [
    ...IN("hedda", "tod"),
    T("hedda", "\"Ashton Beaumont-Lyle eats KIPPERS. For breakfast. On purpose.\" She has plainly been thinking about it all night. \"We argued till one. He's wrong, but he argues properly. I hate that.\""),
    LEARN("ashton_x_kippers"),
    FEEL("hedda", "ashton", 1, "Argued with her till one in the morning, properly"),
    { when: (s) => !!s.flags["tod_pried_hedda"], say: "hedda", text: "\"And you asked about home twice.\" No volume at all. \"Don't. Not in front of a fire full of people. Not yet.\"" },
    { when: (s) => !!s.flags["tod_asked_hedda"] && !s.flags["tod_pried_hedda"], say: "hedda", text: "\"You asked me a truth and I told it. I'm better at truths than people think. It's the leaflets. Practice.\"" },
    { when: (s) => !!s.flags["tod_dared_hedda"], say: "hedda", text: "\"And your dare. I did it. I'd do it again.\" She glares, without heat. \"Don't tell anybody I said that.\"" },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "hedda", text: "\"Fiona, at the end.\" Quiet. \"I've been rude about that candle. I'm stopping.\"" },
    ...OUT("hedda", "tod"),
    T("hedda", "\"KIPPERS,\" she says, to the sky.")
  ]
});

// ════════ TRIXIE (Bungalow 2) ════════
scene("talk_trixie_post_placement", {
  steps: [
    ...IN("trixie", "post_placement"),
    { text: "Trixie has her nose and both palms flat against the greenhouse glass. A tag on the door says OPEN TOMORROW. Inside, under a sheet in the corner, something is humming." },
    T("trixie", "\"There's a hive in there! A real one! They're cross, but only a bit. Like when you've moved house and can't find the kettle.\""),
    { when: WON("trixie"), say: "trixie", text: "\"You beat me! You got the queen. It was ever so neat, I didn't even mind.\"" },
    { when: LOST("trixie"), say: "trixie", text: "\"I blew you up! Sorry! Buzz, buzz, bang.\" A gap-toothed wince. \"Was it all right? You looked a bit pale after.\"" },
    { when: NOPLAY("trixie"), say: "trixie", text: "\"I didn't win much. Dad'll ask, and I'll tell him about the hive instead. He'll like that better anyway.\"" },
    Object.assign(LEARN("trixie_x_placement"), { when: NOPLAY("trixie") }),
    T("trixie", "\"Are you all right, though? Properly? You've got a placement face.\""),
    LEARN("trixie_8"),
    { choice: [
      { text: "\"Honestly? Tired.\"", steps: [
        ME("\"Honestly? Tired.\""),
        T("trixie", "\"Tired's honest. Tired's allowed.\" She pats the grass beside her. \"Sit. It's warm, and the bees are loud enough for both of us.\""),
        LEARN("trixie_like_3"),
        AFF("trixie", 1, "Answered honestly") ] },
      { text: "\"I'm fine.\"", steps: [
        ME("\"I'm fine.\""),
        { text: "She looks at you for a long, kind moment, the way she looked through the glass." },
        T("trixie", "\"That's a through-the-teeth fine. I'll ask again tomorrow.\""), LEARN("trixie_dislike_4") ] },
      { text: "\"How can you tell they're cross?\"", steps: [
        ME("\"How can you tell they're cross?\""),
        T("trixie", "\"The sound! Happy's a hum, like a kettle not quite on. Cross is higher, and it stops and starts. Listen.\""),
        LEARN("trixie_7"),
        { text: "You listen. It does stop and start." },
        NOTE("trixie", "Can tell what a hive is upset about from the sound it makes.") ] }
    ] },
    ...OUT("trixie", "post_placement"),
    T("trixie", "\"Still cross,\" she reports, ear to the glass. \"Getting less.\"")
  ]
});

scene("talk_trixie_evening1", {
  steps: [
    ...IN("trixie", "evening1"),
    { when: SUPPED, text: "Trixie is up on the porch rail of bungalow two, pinning a small wooden box under the eaves: drilled holes, bundled reeds, a tiny painted door." },
    Object.assign(LEARN("trixie_2"), { when: SUPPED }),
    { when: SUPPED, say: "trixie", text: "\"Bee hotel! For the solitary ones. Not everybody wants a hive. Some of them just want a room and to be left alone.\" A wobble on the rail. \"Like Rana!\"" },
    { when: SUPPED, say: "trixie", text: "\"And Mama let me keep the beetle. Well. She didn't say I couldn't. That's nearly the same.\"" },
    { when: (s) => !SUPPED(s), say: "trixie", text: "\"Supper smells like a garden somebody cooked! Come on, come on!\"" },
    ...OUT("trixie", "evening1", 3),
    T("trixie", "\"Night, bees,\" she says to the eaves. Then, to you: \"Night, Rowan!\"")
  ]
});

scene("talk_trixie_day2", {
  steps: [
    ...IN("trixie", "day2"),
    T("trixie", "\"The board! I'm on it! Near the bottom, which Dad says is the best place to start, because then the only way is everywhere.\""),
    T("trixie", "\"And the greenhouse is OPEN. I've got a corner, for the hive. The man with the oil can said they can stay if I don't name the queen after anybody.\" A beat. \"I named her after him anyway. Silas. She's lovely.\""),
    LEARN("trixie_6", "trixie_x_queen_silas"),
    { choice: [
      { text: "\"Can I come and see the hive?\"", steps: [
        ME("\"Can I come and see the hive?\""),
        T("trixie", "\"Yes! Slowly, though. Bees like slow people.\" She studies you. \"You'd be good at it. You've got a slow face.\""),
        LEARN("trixie_like_7"),
        AFF("trixie", 1, "Asked about the hive"),
        NOTE("trixie", "Has a corner of the greenhouse for a real hive, and visits it every day.") ] },
      { text: "\"What did they say at orientation?\"", steps: [
        ME("\"What did they say at orientation?\""),
        { text: "She shows you a page of her sketchbook: a wing, three legs, a very good wasp, and HALL 9 O'CLOCK underlined twice." },
        T("trixie", "\"Lots! It's in here somewhere, between the wasp and the moth.\"") ] }
    ] },
    ...OUT("trixie", "day2"),
    T("trixie", "\"Slowly!\" she calls after you, for no reason you can see.")
  ]
});

scene("talk_trixie_classes", {
  steps: [
    ...IN("trixie", "classes"),
    T("trixie", "\"I've been moved to the aisle seat! In Lore and History. Professor Ashdown said it was for everybody's sake. Very nicely.\""),
    LEARN("trixie_3"),
    T("trixie", "\"I can't sit still for an hour. My legs want to know what's going on outside.\" Then, quite seriously: \"Rowan. There's only ONE moth in the whole game. One. A squire. He hasn't even got a court.\""),
    LEARN("trixie_11"),
    { choice: [
      { text: "\"Then give him one.\"", steps: [
        ME("\"Then give him one.\""),
        { text: "She stops bouncing altogether and stares at you." },
        T("trixie", "\"That's EXACTLY what I'm doing. A whole court. A queen, a lantern, and a lot of very polite dust.\""),
        LEARN("trixie_x_moth_court"),
        { flag: "trixie_moth_court" },
        AFF("trixie", 2, "Took the moth seriously"),
        NOTE("trixie", "Wants to design a whole court of moths for the game's one lonely Motharch Squire.") ] },
      { text: "\"One moth seems like plenty.\"", steps: [
        ME("\"One moth seems like plenty.\""),
        T("trixie", "\"It's plenty for YOU.\" Not unkindly. \"It isn't plenty for him.\"") ] }
    ] },
    ...OUT("trixie", "classes"),
    T("trixie", "\"Aisle seat,\" she says proudly, as if it were a medal.")
  ]
});

scene("talk_trixie_club_fair", {
  steps: [
    ...IN("trixie", "club_fair"),
    { when: AT_FAIR, text: "The gardening club's stall is a trestle table with a sack of compost on it and Trixie on top of the trestle table, waving." },
    T("trixie", "\"I joined the gardening club! It's me and Hedda and Silas and a bag of compost. Hedda's on three stalls. She's been moved twice.\""),
    LEARN("trixie_x_gardening_club", "hedda_x_fair_stall"),
    T("trixie", "\"And the astronomy club wants me, because I know which moths come out under which moon. I said I'd think about it.\" She beams. \"It's very exciting thinking — oh, hello, you. No, that's not a flower, that's a jacket. Off you go, my lovely.\""),
    LEARN("trixie_habit"),
    { text: "A bee leaves your collar, unhurried." },
    { choice: [
      { text: "\"Did you join anything else?\"", steps: [
        ME("\"Did you join anything else?\""),
        T("trixie", "\"The outdoor club! Climbing! Freya signed as well. She says I'll have to keep up.\" Delighted. \"She doesn't know how fast I am.\""), LEARN("trixie_x_climbing", "freya_x_clubs") ] },
      { text: "\"What do moths think of astronomy?\"", steps: [
        ME("\"What do moths think of astronomy?\""),
        T("trixie", "\"They don't think, exactly. They sort of… vote. Towards whatever's brightest.\" A pause. \"Same as people at a fair, really.\"") ] }
    ] },
    ...OUT("trixie", "club_fair"),
    T("trixie", "\"Compost!\" she says, holding up the sack, as if that explained everything.")
  ]
});

scene("talk_trixie_bonfire", {
  steps: [
    ...IN("trixie", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    T("trixie", "\"I shrieked! At the end of Fiona's story, at the bonfire. Right at the exact worst bit.\" She claps her hands over her mouth just remembering it. \"Everybody jumped. Sammy fell off his log.\""),
    LEARN("trixie_x_shrieked", "fiona_x_ghost_story"),
    T("trixie", "\"Fiona said I timed it perfectly. She said it in the deep voice, so I think it's a compliment.\""),
    { jump: "end" },
    { label: "fire" },
    { text: "Trixie is going round the fire with something cupped in her hands, introducing it to people." },
    T("trixie", "\"This is Florence. She's a moth. She came for the light.\" She opens her fingers an inch. \"Don't touch her wings, they're dust. Well. Everything's dust. Fiona said that.\""),
    LEARN("trixie_1", "fiona_habit"),
    T("trixie", "\"Fiona's telling a ghost story later. I'm sitting right next to her so I don't shriek.\""),
    LEARN("fiona_x_ghost_story"),
    { label: "end" },
    ...OUT("trixie", "bonfire"),
    T("trixie", "\"Florence says hello,\" she says, very seriously.")
  ]
});

scene("talk_trixie_town", {
  steps: [
    ...IN("trixie", "town"),
    { when: MARKET, jump: "market" },
    T("trixie", "\"There's a shop on Main Street that sells honey with the comb still IN. I nearly cried.\" She considers. \"It's not as good as Dad's. Dad's tastes of heather. I'm not saying that to be homesick. I'm saying it because it's TRUE.\""),
    LEARN("trixie_like_4"),
    { choice: [
      { text: "\"Tell me about your dad's bees.\"", steps: [
        ME("\"Tell me about your dad's bees.\""),
        T("trixie", "\"Four generations, on the edge of the moor. Grandad says the bees know when somebody in the family's away. They go quiet for a day.\""),
        LEARN("trixie_5"),
        { text: "She touches the little enamel bee on her collar." },
        T("trixie", "\"So they were quiet on Monday, then. That's all right. They'll be back to normal now.\""),
        AFF("trixie", 1, "Asked about home"),
        NOTE("trixie", "Her family have kept bees on the edge of a high moor for four generations.") ] },
      { text: "\"Did you buy any?\"", steps: [
        ME("\"Did you buy any?\""),
        T("trixie", "\"One jar, for Mama, because she let me keep the beetle.\" A grin. \"Don't tell her it's a bribe. It's a thank-you with a bit of bribe in.\"") ] }
    ] },
    { jump: "end" },
    { label: "market" },
    { text: "Under the lanterns of the Night Market Trixie stands very still, face turned up. Every lantern has its own small cloud of moths." },
    T("trixie", "\"Look! They've all come to market as well! That one's a tiger moth. That one's being silly.\""),
    { label: "end" },
    ...OUT("trixie", "town"),
    T("trixie", "\"Honey with the comb IN,\" she says, still amazed.")
  ]
});

scene("talk_trixie_beach", {
  steps: [
    ...IN("trixie", "beach"),
    { when: (s) => s.day === 7 && s.minutes >= 810 && s.minutes < 1050, text: "Trixie is flat on her stomach on the lava shelf beyond the cove, nose an inch from a tide pool." },
    T("trixie", "\"There's a whole city in a tide pool! A hermit crab in a borrowed shell, arguing with another one about it. And a blue starfish who's ignoring them both.\""),
    LEARN("trixie_x_tide_pools"),
    T("trixie", "\"Everybody went to the volleyball. I'd rather be here.\" A small pause. \"Is that all right? You don't have to say it is.\""),
    { choice: [
      { text: "\"It's all right.\"", steps: [
        ME("\"It's all right.\""),
        { text: "She smiles at you, wide and gap-toothed, as though you had said something much bigger." },
        AFF("trixie", 1, "Said it was all right") ] },
      { text: "\"Show me the starfish.\"", steps: [
        ME("\"Show me the starfish.\""),
        T("trixie", "\"That one. Don't blink, he does nothing for ages and then he's moved.\" A beat. \"You blinked.\"") ] }
    ] },
    ...OUT("trixie", "beach"),
    T("trixie", "\"The crab won the argument,\" she reports. \"He's keeping the shell.\"")
  ]
});

scene("talk_trixie_week2", {
  steps: [
    ...IN("trixie", "week2"),
    T("trixie", "\"The sheet says I went UP! Three places! I played a girl from Rare Hall and my bees went off all at once, like a sneeze.\""),
    LEARN("trixie_x_week1_rise"),
    { when: (s) => s.day < 10, say: "trixie", text: (s) => "\"And it's my birthday " + (s.day === 9 ? "tomorrow" : "on Wednesday") + "! Cake at Mama's after supper. You'll come, won't you?\"" },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day < 10 }),
    { when: (s) => s.day === 10, say: "trixie", text: "\"And it's my BIRTHDAY! Today! Cake at Mama's after supper, about seven!\"" },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day === 10 }),
    { when: (s) => s.day > 10, say: "trixie", text: "\"And Mama made me a cake with a bee on it, for my birthday. The bee was almond. I couldn't eat him for ages.\"" },
    Object.assign(LEARN("trixie_x_birthday"), { when: (s) => s.day > 10 }),
    { when: (s) => s.day <= 10, choice: [
      { text: "\"I'll be there.\"", steps: [
        ME("\"I'll be there.\""),
        T("trixie", "\"Promise? Properly?\" She holds out her little finger, very seriously, and waits until you hook it."),
        AFF("trixie", 1, "Promised to come to the cake") ] },
      { text: "\"What do you want for it?\"", steps: [
        ME("\"What do you want for it?\""),
        T("trixie", "\"Nothing!\" A pause. \"A beetle. A nice one. Alive. You don't have to.\" Another pause. \"A green one would be nice.\""), LEARN("trixie_x_wants_beetle") ] }
    ] },
    ...OUT("trixie", "week2"),
    T("trixie", "\"Three places!\" she says again, holding up three fingers.")
  ]
});

scene("talk_trixie_tod", {
  steps: [
    ...BYDATE("trixie")
  ]
});

// ════════ INYA (Bungalow 3) ════════
scene("talk_inya_post_placement", {
  steps: [
    ...IN("inya", "post_placement"),
    { text: "Inya sits cross-legged on the top step of bungalow three, hoodie sleeves over her knuckles, writing small and fast in the back of a notebook." },
    T("inya", "\"Three and oh.\" She does not look up. \"I'm writing down what I'd have done if I'd lost the last. It's a short line. Kept the removal for the wrong bunny. I nearly did.\""),
    LEARN("inya_x_placement", "inya_3"),
    { when: (s) => WINS(s) === 3, say: "inya", text: "\"Three and oh, you. Rude.\" A short look. \"Accurate. But rude. Same as me, then. Nobody's ahead.\"" },
    { when: (s) => WINS(s) === 2, say: "inya", text: "\"Two and one, you. One behind me. Good. Then it's worth catching up.\"" },
    { when: (s) => WINS(s) === 1, say: "inya", text: "\"One and two, you. You'll climb. I'll be watching, so climb properly.\"" },
    { when: (s) => WINS(s) === 0, say: "inya", text: "\"Zero and three, you.\" A short look. \"Don't let that be the last thing that happened. Tomorrow it counts. Rematch the board.\"" },
    TELL("inya", "rowan_x_placement_record"),
    { choice: [
      { text: "\"What goes in the back of the notebook?\"", steps: [
        ME("\"What goes in the back of the notebook?\""),
        T("inya", "\"Every loss. One line each. What I should have done.\" She tilts it: a column of neat lines going back for pages and pages. \"It's very long. That's how you know it works.\""),
        LEARN("inya_3"),
        AFF("inya", 1, "Asked about the notebook"),
        NOTE("inya", "Keeps a tally of every loss in the back of a notebook, with one line on what she should have done.") ] },
      { text: "\"Want a game? You and me.\"", steps: [
        ME("\"Want a game? You and me.\""),
        T("inya", "\"Not today. The ladder counts from tomorrow.\" The amber eyes narrow, pleased. \"Tomorrow I'll take it, and it'll mean something. Don't back out.\""),
        { flag: "inya_rematch_promised" },
        AFF("inya", 1, "Offered her a game") ] }
    ] },
    ...OUT("inya", "post_placement"),
    T("inya", "\"Still writing,\" she says. \"Go away. Nicely.\"")
  ]
});

scene("talk_inya_evening1", {
  steps: [
    ...IN("inya", "evening1"),
    { text: "Inya sits in the sand under the back steps of bungalow three. Beside her, a tiny radio murmurs on low." },
    { when: SUPPED, say: "inya", text: "\"Mama got Rana to pass the salt. That's progress. I'm counting it.\"" },
    Object.assign(LEARN("rana_x_salt_for_inya"), { when: SUPPED }),
    T("inya", "\"Livvie says the radio can't be on all night. I say it's on low. We're negotiating.\" A beat. \"I'm winning.\""),
    LEARN("inya_4", "livvie_like_8"),
    NOTE("inya", "Can't sleep without a little radio on low; Livvie objects."),
    ...OUT("inya", "evening1", 3),
    T("inya", "\"Low,\" she says, and turns it down one notch, as a concession.")
  ]
});

scene("talk_inya_day2", {
  steps: [
    ...IN("inya", "day2"),
    { when: ALL((s) => s.day === 2, (s) => s.minutes >= 465 && s.minutes < 540), text: "Inya stands at the foot of the board with her hands in her sleeves, reading it the way other people read a menu they intend to finish." },
    T("inya", (s) => "\"Bottom block. All of us. In order. You're at " + RANK(s) + ".\" She has clearly checked. \"Close enough for me to challenge. Don't get comfortable.\""),
    TELL("inya", "rowan_x_placement_record"),
    T("inya", "\"Twenty places either way, that's the rule. I've circled everybody I can reach.\""),
    LEARN("inya_x_circled_board"),
    { choice: [
      { text: "\"Am I circled?\"", steps: [
        ME("\"Am I circled?\""),
        T("inya", "\"Twice.\""),
        AFF("inya", 1, "Asked to be circled") ] },
      { text: "\"Who's at the top?\"", steps: [
        ME("\"Who's at the top?\""),
        T("inya", "\"Lilia Mann. Two years. She plays pro at weekends.\" A flat beat. \"I'm not circling her.\" Another beat. \"Yet.\""), LEARN("lilia_7") ] }
    ] },
    { when: (s) => !!s.flags["inya_rematch_promised"], say: "inya", text: "\"And you said you'd play me. I wrote it down.\"" },
    ...OUT("inya", "day2"),
    T("inya", "\"Circled,\" she says, and taps the notebook.")
  ]
});

scene("talk_inya_classes", {
  steps: [
    ...IN("inya", "classes"),
    T("inya", "\"Table Practicum. Coach Delgado had us shuffle for ten minutes. Shuffle. As if we're six.\" A pause. \"She said my cut was showing off.\""),
    LEARN("inya_x_showy_cut"),
    { choice: [
      { text: "\"Was it?\"", steps: [
        ME("\"Was it?\""),
        T("inya", "\"Yes.\" Four seconds of sulk, exactly. Then she laughs before it is finished. \"I've stopped. Mostly. It's a very good cut.\"") ] },
      { text: "\"And Lore and History?\"", steps: [
        ME("\"And Lore and History?\""),
        T("inya", "\"Fine. There's a rabbit in the oldest set, did you know? One. Common.\" In the flat voice other people keep for tax law: \"I'd have made it rare.\"") ] }
    ] },
    ...OUT("inya", "classes"),
    T("inya", "\"Showing off,\" she mutters. \"It was a very good cut.\"")
  ]
});

scene("talk_inya_club_fair", {
  steps: [
    ...IN("inya", "club_fair"),
    T("inya", "\"The swim squad asked me. I said no.\" Much too fast. \"I'm busy. Duel society, and ranked night on the Terraces. That's all my evenings.\""),
    LEARN("inya_x_clubs"),
    { choice: [
      { text: "\"Swimming's not your thing?\"", steps: [
        ME("\"Swimming's not your thing?\""),
        T("inya", "\"Shallow end's fine. Squads do lengths.\" The subject changes so quickly it leaves a draft. \"Did YOU join anything? You should. Clubs are where people decide what you are.\""),
        LEARN("inya_x_dodges_swimming"),
        NOTE("inya", "Turned the swim squad down at once, and changed the subject.") ] },
      { text: "\"Duel society. Any good?\"", steps: [
        ME("\"Duel society. Any good?\""),
        T("inya", "\"There's a second-year who plays storm clouds. I beat him twice.\" Satisfied. \"He asked for a rematch. I liked him at once.\""), LEARN("inya_like_1") ] }
    ] },
    ...OUT("inya", "club_fair"),
    T("inya", "\"Terraces, Thursday,\" she says. \"Bring a deck.\"")
  ]
});

scene("talk_inya_bonfire", {
  steps: [
    ...IN("inya", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    T("inya", "\"Firelight duels at the bonfire. A plank across two logs. Winner stays.\" Pleased. \"I stayed for six. Then Tomi beat me, and he'd been taking bets on himself the whole time.\""),
    LEARN("inya_x_plank_winner", "tomi_x_beat_inya_plank", "tomi_2"),
    T("inya", "\"Rude. It's in the back of the notebook. One line: never play a bookmaker on his own odds.\""),
    LEARN("inya_3"),
    { jump: "end" },
    { label: "fire" },
    { text: "Inya has the near end of a plank laid across two logs. The cards are tilted to the fire to be read, and there is sand in every sleeve." },
    T("inya", "\"Plank's open. Winner stays. I'm winner.\" A quick look up. \"No holograms. You have to read the cards. Everybody's honest by firelight.\""),
    LEARN("inya_x_plank_winner"),
    { when: (s) => !!s.flags["inya_rematch_promised"], say: "inya", text: "\"You still owe me that game. Not tonight, the plank's for everyone. But I haven't forgotten.\"" },
    { label: "end" },
    ...OUT("inya", "bonfire"),
    T("inya", "\"Winner stays,\" she says. \"That's me.\"")
  ]
});

scene("talk_inya_town", {
  steps: [
    ...IN("inya", "town"),
    { when: MARKET, jump: "market" },
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), text: "Inya stands on Main Street with a shopping list in one hand and a paper bag of radishes in the other." },
    T("inya", "\"Carrots. Radishes. The crunchy peas. Then sleeves. Then I'm done.\" She holds out the bag. \"Radish?\""),
    LEARN("inya_like_3"),
    { choice: [
      { text: "Take one.", steps: [
        { text: "It is very crunchy and extremely peppery. She watches you eat it with professional interest." },
        T("inya", "\"Good. Rabbits would kill for those. Not literally. Mostly.\""),
        AFF("inya", 1, "Shared her radishes") ] },
      { text: "\"No thanks.\"", steps: [
        ME("\"No thanks.\""),
        T("inya", "\"More for me.\" She means it entirely.") ] }
    ] },
    { when: (s) => !s.flags["livvie_town_rare"] && !MARKET(s), say: "inya", text: "\"Livvie came down on the same cart as me with one rare in a hard case and nothing else. She's selling it. She won't say for how much.\" A beat. \"So it's a lot.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !s.flags["livvie_town_rare"] && !MARKET(s) }),
    { jump: "end" },
    { label: "market" },
    { text: "Under the lanterns of the Night Market, Inya has a plush rabbit tucked under one arm like a prisoner." },
    T("inya", "\"I won it at the ring toss. Tomi was running a book on me.\" A beat. \"I'm not keeping it.\" She is plainly keeping it."),
    LEARN("inya_x_plush_rabbit", "tomi_2"),
    { label: "end" },
    ...OUT("inya", "town"),
    T("inya", "\"Radish,\" she says, offering the bag again, on principle.")
  ]
});

// Beach Day, Volleyball (Commons gegen alle, ca. 14:00–15:00): Rowans Verhalten entscheidet. Spielt er mit und deckt die Ecke
// UND legt den Matchball für Inya auf, gewinnen die Commons 15:11 (beach_vb_won); sonst verlieren sie (beach_vb_lost; 13:15 bzw. 9:15,
// oder 11:15 ohne ihn). Trifft er Inya vor 15:00 nicht, ist das Spiel ohne ihn verloren. Abfrage überall: !!s.flags.beach_vb_won.
const VB_ON = (s) => AT_COVE(s) && s.minutes < 900 && !s.flags.beach_vb_won && !s.flags.beach_vb_lost;
const VB_WON = (s) => !!s.flags.beach_vb_won;
const VB_SCORE = (s) => VB_WON(s) ? "Fifteen to eleven" : s.flags.vb_played ? ((s.flags.vb_corner || s.flags.vb_set) ? "Fifteen to thirteen" : "Fifteen to nine") : "Fifteen to eleven";
const VB_COMMONS = ["freya", "hedda", "trixie", "livvie", "rana", "maisie", "fiona", "leona", "ed", "tomi", "viktor", "sammy", "tobias", "dmitri", "baylee", "nathan"];
scene("talk_inya_beach", {
  steps: [
    ...IN("inya", "beach"),
    { when: VB_ON, jump: "vb" },
    { label: "res" },
    { when: AT_COVE, text: (s) => VB_WON(s) ? "Inya stands knee-deep in the shallows by the volleyball net, soaked, glowing, and visibly ready to fight anybody." : "Inya stands knee-deep in the shallows by the volleyball net, soaked, arms folded, glaring at the net as if it had let her down personally." },
    { when: VB_WON, ...T("inya", "\"Volleyball. The Commons against everybody. Fifteen to eleven.\" Fierce joy. \"Losers carried the winners' drinks. A boy from the Tower in a silk shirt carried mine. Best moment of my life so far.\"") },
    { when: (s) => !VB_WON(s), ...T("inya", (s) => "\"" + VB_SCORE(s) + ". Them.\" She says it to the net, not to you. \"Losers carry the winners' drinks. I carried a lemonade for a boy from the Tower in a silk shirt. I am going to remember his face for the rest of my life.\"") },
    LEARN("inya_x_volleyball"),
    { choice: [
      { text: "\"You're not going in further?\"", steps: [
        ME("\"You're not going in further?\""),
        T("inya", "\"This is where the ball lands.\" Instantly. \"Swimming's for people with nothing to win.\""), LEARN("inya_x_dodges_swimming") ] },
      { text: "\"Good set.\"", when: VB_WON, steps: [
        ME("\"Good set.\""),
        T("inya", "\"It was a great set. Don't say good.\" Then, grudging: \"Thanks.\""),
        AFF("inya", 1, "Praised the set, sort of") ] },
      { text: "\"Next year.\"", when: (s) => !VB_WON(s), steps: [
        ME("\"Next year.\""),
        T("inya", "\"Next year,\" she agrees, like a threat. Then, grudging: \"You're on the team. Don't make me ask twice.\""),
        AFF("inya", 1, "Took the loss with her") ] }
    ] },
    ...OUT("inya", "beach"),
    { when: VB_WON, ...T("inya", "\"Fifteen. Eleven,\" she says, like a password.") },
    { when: (s) => !VB_WON(s), ...T("inya", "\"Next year,\" she says, like a threat.") },
    { end: true },
    { label: "vb" },
    { text: "Inya is at the volleyball net at the east end of the cove, counting heads on the Commons side with one finger and coming up one short every time." },
    T("inya", "\"Commons against everybody. We're one short. Nathan counts as half, because of the cannonballs.\" The finger stops on you. \"You. You've got hands. Are you in?\""),
    { choice: [
      { text: "\"I'm in.\"", steps: [
        ME("\"I'm in.\""),
        { flag: "vb_played" },
        { text: "It is the Commons against whoever else turned up: three Tower kids in sunglasses, two Rare Hall swimmers and a very tall third-year with a whistle she is not entitled to. Mikoto keeps score from a towel. Nathan cannonballs into the sea between every point." },
        { text: "At eight all you notice it: the tall girl puts every spike into the same back corner." },
        { choice: [
          { text: "Drop back and cover her corner.", steps: [
            { flag: "vb_corner" },
            { text: "Three times she hits it there. Three times you are already under it, and the third time Inya shouts something about money." } ] },
          { text: "Stay at the net and try to block her.", steps: [
            { text: "She is a head taller than you. The block is a formality; the ball goes over your fingertips and into the corner, twice." } ] }
        ] },
        { text: "Match point. The sand has gone cold under your feet, and the ball is high over the Commons side, falling towards you." },
        { choice: [
          { text: "Set it up for Inya.", steps: [
            { flag: "vb_set" },
            { text: "You get under it and push it up, soft and high. Inya is already in the air." } ] },
          { text: "Go for it yourself.", steps: [
            { text: "You swing at it. It goes a long way, mostly sideways." } ] }
        ] },
        { when: (s) => !!(s.flags.vb_corner && s.flags.vb_set), flag: "beach_vb_won" },
        { when: (s) => !(s.flags.vb_corner && s.flags.vb_set), flag: "beach_vb_lost" },
        { when: VB_WON, text: "The ball hits the sand on the far side so hard it leaves a crater. Fifteen to eleven. The Commons side of the cove makes a noise you will hear in your sleep." },
        { when: VB_WON, ...WITNESS(["rowan", "inya"].concat(VB_COMMONS), "rowan_x_beach_volleyball") },
        { when: VB_WON, ...AFF("inya", 2, "Won the volleyball with her") },
        { when: (s) => !VB_WON(s), text: (s) => VB_SCORE(s) + ", to everybody else. The tall girl blows her whistle she is not entitled to, and the Commons trudge off to fetch the drinks." },
        { when: (s) => !VB_WON(s), ...WITNESS(["rowan", "inya"].concat(VB_COMMONS), "rowan_x_beach_volleyball") },
        { when: (s) => !VB_WON(s), ...AFF("inya", 1, "Played for the Commons") },
        { time: 45 } ] },
      { text: "\"Not me. I'll watch.\"", steps: [
        ME("\"Not me. I'll watch.\""),
        T("inya", "\"Then watch us win.\" She doesn't look at you again."),
        { flag: "beach_vb_lost" },
        { text: "You watch. The Commons fight for every point a player short and lose fifteen to eleven; between points Nathan cannonballs into the sea, and once into the net." },
        { time: 30 } ] }
    ] },
    { jump: "res" }
  ]
});

scene("talk_inya_week2", {
  steps: [
    ...IN("inya", "week2"),
    { when: ALL(MONDAY, (s) => s.minutes >= 465 && s.minutes < 520), text: "Inya is at the front of the little crowd by the printed sheet, with a pencil, marking things on it before anybody can stop her." },
    T("inya", "\"First sheet. I'm up eleven.\" She flips to the back of the notebook. \"Three new lines. All fixed.\""),
    LEARN("inya_x_week1_rise"),
    T("inya", "\"Rabbits can't be sick, did you know? That's not relevant either. Tomi asked what I'd do if I lost to you, and I told him that instead.\""),
    LEARN("inya_2"),
    { when: (s) => !!s.flags["inya_rematch_promised"], say: "inya", text: "\"And you still owe me our game. I haven't forgotten. I don't.\"" },
    ...OUT("inya", "week2"),
    T("inya", "\"Eleven,\" she says. \"Up.\"")
  ]
});

scene("talk_inya_tod", {
  steps: [
    ...BYDATE("inya")
  ]
});

// ════════ LIVVIE (Bungalow 3) ════════
scene("talk_livvie_post_placement", {
  steps: [
    ...IN("livvie", "post_placement"),
    { text: "Livvie stands at the window of the Job Board, nose an inch from the glass, copying the slips pinned up inside onto the back of a receipt." },
    T("livvie", "\"It's shut till tomorrow. The slips aren't. Kitchen shift, card-shop counter, glass-washing in town.\" She writes. \"First one in at eight gets the good ones.\""),
    LEARN("livvie_1"),
    T("livvie", (s) => "\"You came out at " + PLACEMENT(s).rec + ". I've got it in pencil.\""),
    TELL("livvie", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Anything on there for two?\"", steps: [
        ME("\"Anything on there for two?\""),
        T("livvie", "\"Quick thing — the card shop wants two for bulk sorting on Saturdays. I'll split it fair.\" She is already writing your name, in pencil."),
        LEARN("livvie_habit"),
        AFF("livvie", 1, "Asked to share the work") ] },
      { text: "\"What's it all for?\"", steps: [
        ME("\"What's it all for?\""),
        T("livvie", "\"Next year.\" To the receipt, not to you. \"I'm here on one year. The other three I buy.\""),
        LEARN("livvie_2"),
        NOTE("livvie", "Is here on a one-year scholarship and has to find next year's tuition herself.") ] },
      { text: "\"Do you ever stop?\"", steps: [
        ME("\"Do you ever stop?\""),
        T("livvie", "\"When it's dark. Then I do the sums.\" A small sideways look, to see if it landed.") ] }
    ] },
    ...OUT("livvie", "post_placement"),
    T("livvie", "\"Still shut,\" she says, still copying.")
  ]
});

scene("talk_livvie_evening1", {
  steps: [
    ...IN("livvie", "evening1"),
    { when: SUPPED, text: "Livvie sits on the step of Mama's kitchen with a tea towel over her shoulder and a stack of dry plates beside her." },
    { when: SUPPED, say: "livvie", text: "\"Mama let me dry. Two plates a minute. She pays in leftovers, which is the best rate on the island.\"" },
    Object.assign(LEARN("livvie_x_dries_for_mama"), { when: SUPPED }),
    { when: SUPPED, say: "livvie", text: "\"I had three helpings.\" A pause. \"She gave me a fourth. I didn't ask.\" Quietly: \"Don't make it a thing.\"" },
    Object.assign(LEARN("livvie_dislike_1"), { when: SUPPED }),
    { when: (s) => !SUPPED(s), say: "livvie", text: "\"Supper's at six. I'm early. Early is when they need hands.\"" },
    ...OUT("livvie", "evening1", 3),
    T("livvie", "\"Two a minute,\" she says, not looking up.")
  ]
});

scene("talk_livvie_day2", {
  steps: [
    ...IN("livvie", "day2"),
    T("livvie", "\"The board says what my pencil said. To the place.\" Pleased, in a flat way. \"I could do that board's job. I'd want paying.\""),
    LEARN("livvie_x_predicted_board"),
    T("livvie", "\"Job board's open. I'm on the kitchen shift, the card shop, and a thing at the boathouse that might be rope.\""),
    LEARN("livvie_1"),
    { choice: [
      { text: "\"Did you eat?\"", steps: [
        ME("\"Did you eat?\""),
        T("livvie", "\"I've eaten. Big breakfast.\" A beat. \"Today's counts as well.\""), LEARN("livvie_7") ] },
      { text: "\"Save me a slip?\"", steps: [
        ME("\"Save me a slip?\""),
        T("livvie", "\"Fourteen percent.\" A pause just long enough. \"That was a joke. Ten.\""),
        AFF("livvie", 1, "Asked for work") ] }
    ] },
    ...OUT("livvie", "day2"),
    T("livvie", "\"Ten percent,\" she says. \"Friend price.\"")
  ]
});

scene("talk_livvie_classes", {
  steps: [
    ...IN("livvie", "classes"),
    T("livvie", "\"We had to make a card in twenty minutes. I did mine on a receipt.\" She unfolds it: a crystal that slips itself into the other player's hand, and costs them two cards when they play it. \"It looks like a present. It's a bill.\""),
    LEARN("livvie_4"),
    T("livvie", "\"The teacher said the template was wrong and the idea was right. I'll take that rate.\""),
    { choice: [
      { text: "\"That's really good.\"", steps: [
        ME("\"That's really good.\""),
        T("livvie", "\"…Is it?\"") ,
        { text: "She folds the receipt very carefully and puts it in the cardigan pocket over her heart." },
        LEARN("livvie_like_4"),
        AFF("livvie", 2, "Praised her design"),
        NOTE("livvie", "Designs cards on the backs of old receipts, and they are startlingly good.") ] },
      { text: "\"Can I have it?\"", steps: [
        ME("\"Can I have it?\""),
        T("livvie", "\"Twelve credits.\" You point out that it is a receipt. \"Ten.\"") ] }
    ] },
    ...OUT("livvie", "classes"),
    T("livvie", "\"Template wrong, idea right,\" she says, as though it were a price.")
  ]
});

scene("talk_livvie_club_fair", {
  steps: [
    ...IN("livvie", "club_fair"),
    { when: AT_FAIR, text: "Livvie is going round the fair stall by stall with her clipboard, signing the same neat name on sheet after sheet." },
    T("livvie", "\"Five things. Theater crew, it's paid. Event crew, paid. The Top Deck wants a runner, paid. Gardening club.\" A pause. \"That one isn't paid. Hedda asked.\""),
    LEARN("livvie_x_clubs"),
    FEEL("livvie", "hedda", 1, "Asked her nicely to join, for nothing"),
    T("livvie", "\"And chess. They have free tea.\" Dry. \"Free tea is paid.\""),
    { choice: [
      { text: "\"When do you sleep?\"", steps: [
        ME("\"When do you sleep?\""),
        T("livvie", "\"Thursdays.\" The small sideways look.") ] },
      { text: "\"Why gardening, then?\"", steps: [
        ME("\"Why gardening, then?\""),
        T("livvie", "\"Because she asked nicely.\" A shrug that is not quite a shrug. \"Nobody asks me nicely for nothing. I wanted to see what it was like.\""),
        AFF("livvie", 1, "Asked why") ] }
    ] },
    ...OUT("livvie", "club_fair"),
    T("livvie", "\"Free tea,\" she says. \"Thursdays.\"")
  ]
});

scene("talk_livvie_bonfire", {
  steps: [
    ...IN("livvie", "bonfire"),
    { when: AT_FIRE, text: "Livvie sits on the end of a log with one paper plate she is making last." },
    { when: AT_FIRE, say: "livvie", text: "\"The talking shell's at nine. One true story, Mama says, and nobody interrupts. I'm going to say something dry, so they laugh.\" A beat. \"That's a true story too, in a way.\"" },
    { when: (s) => !AT_FIRE(s), say: "livvie", text: "\"At the bonfire I had the talking shell. One true story. I told them about my brother pricing his drawings at a credit each and selling out on our street.\" Flat. \"They laughed. It's true, though.\"" },
    Object.assign(LEARN("livvie_x_shell_story"), { when: (s) => !AT_FIRE(s) }),
    { choice: [
      { text: "\"You've got a brother?\"", steps: [
        ME("\"You've got a brother?\""),
        T("livvie", "\"Danny. Nine. He draws my cards and posts them to me. They're pinned over my bed.\" A very small pause. \"He charges me postage.\""),
        LEARN("livvie_6"),
        NOTE("livvie", "Has a little brother, Danny, nine, who draws her cards and sends them; they are pinned over her bed.") ] },
      { text: "\"Did you eat anything?\"", steps: [
        ME("\"Did you eat anything?\""),
        T("livvie", "\"Rafa made too much.\" She says it like a fact she is grateful nobody can dispute. \"He always makes too much. It would be rude not to.\""), LEARN("livvie_like_3", "rafa_1") ] }
    ] },
    ...OUT("livvie", "bonfire"),
    T("livvie", "\"A credit each,\" she says. \"He sold out.\"")
  ]
});

scene("talk_livvie_town", {
  steps: [
    ...IN("livvie", "town"),
    { when: MARKET, jump: "market" },
    { when: ALL(TOWNDAY, (s) => s.minutes < 840, (s) => !s.flags["livvie_town_rare"]), jump: "shop" },
    { when: (s) => !!s.flags["livvie_town_rare"], say: "livvie", text: "\"Seventeen. Three over his first price.\" She allows herself one small, flat smile. \"Next year is seventeen credits closer.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !!s.flags["livvie_town_rare"] }),
    { when: (s) => !s.flags["livvie_town_rare"], say: "livvie", text: "\"I sold my one rare at the Sleeve and Binder. Sixteen. It was worth nineteen.\" She does not dwell. \"He knew I'd walk. I nearly did.\"" },
    Object.assign(LEARN("livvie_x_sells_rare"), { when: (s) => !s.flags["livvie_town_rare"] }),
    { jump: "end" },
    { label: "shop" },
    { text: "At the counter of the Sleeve and Binder, Livvie has a hard case open on the glass. Inside it, one rare. The man behind the counter is allowed to look at it. Not to touch it." },
    LEARN("livvie_x_sells_rare"),
    T("livvie", "\"Fourteen, he says. It's worth nineteen. We're at sixteen, and he knows I'll walk.\""),
    { choice: [
      { text: "Stand next to her and look unimpressed.", steps: [
        { text: "You fold your arms and look at the card the way Aunt Dee looks at a stained shirt. The man looks at you, at her, and sighs." },
        { text: "\"Seventeen,\" he says." },
        T("livvie", "\"Done.\" Very fast, before he can blink. Outside, quietly: \"Thanks. That was a good face.\""),
        { flag: "livvie_town_rare" },
        AFF("livvie", 2, "Backed my price") ] },
      { text: "\"Isn't that your one good card?\"", steps: [
        ME("\"Isn't that your one good card?\""),
        T("livvie", "\"It's my one good card. That's why it's for sale.\"") ] }
    ] },
    { jump: "end" },
    { label: "market" },
    { text: "At a skewer stall in the Night Market, Livvie works the grill in an apron two sizes too big." },
    T("livvie", "\"Six an hour and all the burnt ones.\" A beat. \"I've eaten. I had a burnt one.\" Another beat. \"Half of one.\""),
    LEARN("livvie_x_market_shift", "livvie_7"),
    { label: "end" },
    ...OUT("livvie", "town"),
    T("livvie", (s) => s.flags["livvie_town_rare"] ? "\"Seventeen,\" she says, with quiet satisfaction." : "\"Sixteen,\" she says. \"Should have been nineteen.\"")
  ]
});

scene("talk_livvie_beach", {
  steps: [
    ...IN("livvie", "beach"),
    { when: AT_COVE, text: "Livvie sits on Mama's cool box in the shade of the lifeguard chair, selling cold drinks at a credit a can." },
    T("livvie", "\"Mama gets the credits. I get one can in ten.\" A beat. \"I've had none. I'm saving them.\""),
    LEARN("livvie_x_beach_drinks"),
    { choice: [
      { text: "Buy two. Hand her one.", when: AT_COVE, steps: [
        { text: "You put down two credits and hold out the second can. She looks at it for a long moment." },
        T("livvie", "\"That's a gift.\""),
        ME("\"It's a split.\""),
        T("livvie", "\"…Fine. A split.\" She opens it. She drinks half of it at once, which tells you more than anything she has said."),
        LEARN("livvie_like_2"),
        AFF("livvie", 1, "Split a drink") ] },
      { text: "\"Did you swim?\"", steps: [
        ME("\"Did you swim?\""),
        T("livvie", "\"I paddled. Paddling's free.\" The small sideways look. \"Everything at a beach is free except the drinks. That's why I'm on the drinks.\"") ] }
    ] },
    ...OUT("livvie", "beach"),
    T("livvie", "\"One in ten,\" she says.")
  ]
});

scene("talk_livvie_week2", {
  steps: [
    ...IN("livvie", "week2"),
    T("livvie", "\"Sheet's up. I'm the same place. The same place is fine. The same place doesn't cost anything.\""),
    LEARN("livvie_x_week1_same"),
    T("livvie", "\"New slips every Monday. I've four shifts this week, and a fifth if Tomi stops underpricing me.\""),
    LEARN("livvie_1"),
    { choice: [
      { text: "\"Need a hand with one?\"", steps: [
        ME("\"Need a hand with one?\""),
        T("livvie", "\"Quick thing — Saturday sorting at the card shop. Ten thousand commons into long boxes. The split's fair, I'll show you the sums.\""),
        LEARN("livvie_habit"),
        AFF("livvie", 1, "Offered to share a shift") ] },
      { text: "\"How's next year coming?\"", when: (s) => !!(s.notes && s.notes.livvie && s.notes.livvie.some(n => /one-year scholarship/.test(n))), steps: [
        ME("\"How's next year coming?\""),
        T("livvie", "\"Slowly.\" Honest, for once, and quick about it. \"But it's coming. That's more than it was doing last week.\"") ] }
    ] },
    ...OUT("livvie", "week2"),
    T("livvie", "\"Same place,\" she says. \"Fine.\"")
  ]
});

scene("talk_livvie_tod", {
  steps: [
    ...BYDATE("livvie")
  ]
});

// ════════ RANA (Bungalow 3) ════════
// Nachhilfe am Küchentisch (abends ab Tag 3, siehe Plätze): in club_fair, beach und week2 statt des Tagestexts
const TUTOR = [
  { label: "tutor" },
  { text: "At the far end of Mama's long table Rana has two first-years from the row and a deck spread face up between them. She is moving cards with one finger, fast, talking low." },
  { when: (s) => !s.flags["rana_tutor_known"], say: "rana", text: "\"…and you sequence the Ants first, every time, or the Locust's just a bug.\" She sees you. Her finger stops. \"You didn't see this.\"" },
  { when: (s) => !!s.flags["rana_tutor_known"], say: "rana", text: "\"You again. Sit down or go away. Don't stand there like a coach.\"" },
  { flag: "rana_tutor_known" },
  NOTE("rana", "Tutors Commons first-years in sequencing at Mama's table at night, and tells them to keep quiet about it."),
  LEARN("rana_5"),
  { time: 5 },
  { end: true }
];
const NIGHT = (s) => s.minutes >= 1200 && s.day >= 3;
const INN = (id, e) => [VIEW, { when: NIGHT, jump: "tutor" }, ...IN(id, e).slice(1)];   // abends zuerst die Nachhilfe

scene("talk_rana_post_placement", {
  steps: [
    ...IN("rana", "post_placement"),
    { text: "The Duel Terraces are empty: forty tables under their covers, the lamps unlit. Rana sits alone on the top step of the highest one, cutting three cards to the top of her deck, over and over." },
    { when: WON("rana"), say: "rana", text: "\"You.\" Not a question. \"Come to look at the one you beat?\"" },
    { when: (s) => !WON("rana")(s), say: "rana", text: "\"You.\" Not a question. \"Come to look at the one who beat you? Same face as earlier.\"" },
    { when: WON("rana"), say: "rana", text: "\"One and two. Bell, then Reyes, who I should've beaten faster.\" Flat. \"Provisional. It all moves tomorrow.\"" },
    Object.assign(LEARN("rana_x_placement"), { when: WON("rana") }),
    { when: (s) => !WON("rana")(s), say: "rana", text: "\"Two and one. Bell got me in the middle.\" Flat. \"Provisional. It all moves tomorrow.\"" },
    Object.assign(LEARN("rana_x_placement"), { when: (s) => !WON("rana")(s) }),
    { choice: [
      { text: "\"Why up here?\"", steps: [
        ME("\"Why up here?\""),
        T("rana", "\"Why are you?\" A pause, and then, grudging: \"Nobody comes up on the first day. I like the tables before anybody's played on them.\""), LEARN("rana_x_unplayed_tables") ] },
      { text: "\"Show me that cut again.\"", steps: [
        ME("\"Show me that cut again.\""),
        { text: "She looks at you a long moment. Then she does it again, slower." },
        T("rana", "\"Three to the top. Locust under the Ants. You want the swarm a turn early.\" Fast, exact, almost happy, until she notices. \"It's not that interesting.\""),
        LEARN("rana_4"),
        AFF("rana", 2, "Asked about her build") ] },
      { text: "Sit two steps below her and say nothing.", steps: [
        { text: "You sit. The cut goes on: three cards, three cards, three cards. The sea moves under the terraces." },
        T("rana", "\"…Fine,\" she says at last, to the deck. \"You can sit there.\""),
        LEARN("rana_like_8"),
        AFF("rana", 1, "Sat without talking") ] }
    ] },
    ...OUT("rana", "post_placement"),
    T("rana", "\"Still here,\" she says. \"Still not a tourist attraction.\"")
  ]
});

scene("talk_rana_evening1", {
  steps: [
    ...IN("rana", "evening1"),
    { text: "Rana sits at the very end of the sand, where the row runs out into rocks and dark." },
    { when: (s) => !!s.flags["supper_with_rana"], say: "rana", text: "\"Nineteen.\" Without turning round. \"You actually counted.\"" },
    { when: ALL(SUPPED, (s) => !s.flags["supper_with_rana"]), say: "rana", text: "\"Mama made me pass the salt to Bell. In front of everyone.\" A pause. \"Don't make it a whole thing.\"" },
    Object.assign(LEARN("rana_x_salt_for_inya"), { when: ALL(SUPPED, (s) => !s.flags["supper_with_rana"]) }),
    { when: (s) => !SUPPED(s), say: "rana", text: "\"I know. Supper. I'm going.\" She does not move. \"Late.\"" },
    ...OUT("rana", "evening1", 3),
    T("rana", "\"Go to bed,\" she says. \"Your shift's over.\"")
  ]
});

scene("talk_rana_day2", {
  steps: [
    ...IN("rana", "day2"),
    { when: ALL((s) => s.day === 2, (s) => s.minutes >= 465 && s.minutes < 540), text: "Rana stands well back from the crowd at the board, arms folded, reading it from a distance, as if it might bite." },
    T("rana", "\"There.\" She does not point. \"MARIKA. Repeating. They put it on the board, in case anyone missed it last year.\""),
    LEARN("rana_1"),
    T("rana", (s) => "\"You're at " + RANK(s) + ". Don't stand near me in front of it. People will think we're friends.\""),
    TELL("rana", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Are we?\"", steps: [
        ME("\"Are we?\""),
        T("rana", "\"No.\" Too quick. \"Go and read your own name.\""),
        AFF("rana", 1, "Didn't flinch") ] },
      { text: "\"It'll move. You'll move it.\"", steps: [
        ME("\"It'll move. You'll move it.\""),
        T("rana", "\"Don't.\" Flat as a tabletop. \"I get enough of that from the inside of my own head.\""),
        LEARN("rana_dislike_1"),
        AFF("rana", -1, "Pep talk") ] },
      { text: "Stand next to her anyway.", steps: [
        { text: "You stand beside her and read the board. She looks at you, then back at it, and does not move away." },
        AFF("rana", 1, "Stood next to her") ] }
    ] },
    ...OUT("rana", "day2"),
    T("rana", "\"Read your own name,\" she says.")
  ]
});

scene("talk_rana_classes", {
  steps: [
    ...IN("rana", "classes"),
    T("rana", "\"Table Practicum. Coach Delgado knows me.\" Flat. \"She watched my hands the whole hour. They didn't do anything. They never do in practice.\""),
    { choice: [
      { text: "\"So what's different in a real game?\"", steps: [
        ME("\"So what's different in a real game?\""),
        T("rana", "\"Somebody's watching who matters.\" She bites the side of a nail, then sees you see it. \"Don't.\""), LEARN("rana_x_watched_hands") ] },
      { text: "\"Did she say anything?\"", steps: [
        ME("\"Did she say anything?\""),
        T("rana", "\"'Same as last year, Marika.'\" A very good impression of a whistle being put away. \"Like it was a compliment. Maybe it was. She's hard to read.\"") ] }
    ] },
    ...OUT("rana", "classes"),
    T("rana", "\"Practice,\" she says, as if it were a swear word.")
  ]
});

scene("talk_rana_club_fair", {
  steps: [
    ...INN("rana", "club_fair"),
    { when: (s) => s.day === 3 && s.minutes >= 930 && s.minutes < 1020, text: "Rana stands at the very edge of the fair, by the colonnade, watching a demonstration game on the fountain steps and biting her thumbnail." },
    Object.assign(LEARN("rana_3"), { when: (s) => s.day === 3 && s.minutes >= 930 && s.minutes < 1020 }),
    T("rana", "\"Clubs.\" Contempt, carefully applied. \"I joined four last year. This year I'm saving time.\""),
    LEARN("rana_x_no_clubs"),
    T("rana", "\"Watch the second-year on the steps. He's about to lose to a Spectral kid in two turns and he doesn't know it.\""),
    { choice: [
      { text: "\"How can you tell?\"", steps: [
        ME("\"How can you tell?\""),
        T("rana", "\"He's holding Gold for a Reaction he hasn't got. He keeps touching the wrong card.\" Fast, exact. \"You can see it from here. You just have to look at the hand, not the board.\""),
        LEARN("rana_x_reads_hands"),
        AFF("rana", 1, "Asked, as an equal") ] },
      { text: "\"You don't want to join anything?\"", steps: [
        ME("\"You don't want to join anything?\""),
        T("rana", "\"I want one trophy. Clubs don't have those. They have biscuits.\""), LEARN("rana_want") ] }
    ] },
    ...OUT("rana", "club_fair"),
    T("rana", "\"Two turns,\" she says. \"Told you.\""),
    { time: 1 },
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_bonfire", {
  steps: [
    ...IN("rana", "bonfire"),
    { when: AT_FIRE, text: "Rana sits on the log furthest from the fire, exactly where the light gives out." },
    { when: AT_FIRE, say: "rana", text: "\"Mama made me come. She said 'eighteen' and looked at me.\" A pause. \"The shell's coming round. I'm passing it. Don't look at me when I do.\"" },
    Object.assign(LEARN("rana_x_passed_shell"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s), say: "rana", text: "\"The bonfire. I passed the shell. Nobody said anything.\" Flat. \"That's how I like it.\"" },
    Object.assign(LEARN("rana_x_passed_shell"), { when: (s) => !AT_FIRE(s) }),
    { choice: [
      { text: "\"I'll pass it too, if you like.\"", steps: [
        ME("\"I'll pass it too, if you like.\""),
        T("rana", "\"…Do what you want.\" But she sounds, for a moment, slightly less like the last person on the island."),
        AFF("rana", 1, "Offered to pass with her") ] },
      { text: "\"What would you have said?\"", steps: [
        ME("\"What would you have said?\""),
        T("rana", "\"Nothing true.\" A beat. \"That's why I passed.\"") ] }
    ] },
    ...OUT("rana", "bonfire"),
    T("rana", "\"Passed,\" she says. \"Next.\"")
  ]
});

scene("talk_rana_town", {
  steps: [
    ...IN("rana", "town"),
    { when: (s) => s.day === 6 && s.minutes >= 900 && s.minutes < 1080, text: "At one of the scarred tournament tables at the back of the Sleeve and Binder, Rana sits alone with a new pack of black sleeves and her deck." },
    T("rana", "\"Sleeves. They had nine colors and one of them was right.\""),
    T("rana", "\"Bell gave me a list of things to buy her. I bought half.\" Something almost fond, put away at once. \"She'll complain. She likes complaining to me. It's practice.\""),
    LEARN("rana_x_inya_errands"),
    { choice: [
      { text: "\"Testing anything?\"", steps: [
        ME("\"Testing anything?\""),
        { text: "She looks at you. Then she slides one sleeved card across: a Cybug you don't know, with a note in her handwriting on the sleeve." },
        T("rana", "\"Tell me what's wrong with it.\""),
        LEARN("rana_like_3", "rana_4"),
        ME("\"It costs too much on turn three.\""),
        T("rana", "\"…Yes.\" Annoyed, mostly because it's true. \"Whatever. I'll fix it.\""),
        AFF("rana", 2, "Tested her deck") ] },
      { text: "\"Did you go to town for sleeves?\"", steps: [
        ME("\"Did you go to town for sleeves?\""),
        T("rana", "\"I went to town to not be on campus.\" She snaps a sleeve open. \"The sleeves were a bonus.\"") ] }
    ] },
    ...OUT("rana", "town"),
    T("rana", "\"Black,\" she says, holding up a sleeve. \"Obviously.\"")
  ]
});

scene("talk_rana_beach", {
  steps: [
    ...INN("rana", "beach"),
    { when: (s) => s.day === 7 && s.minutes >= 840 && s.minutes < 1080, text: "The row is nearly empty: everybody has gone over the headland to the cove. Rana sits on the sand at the far end of it with her knees up, alone, and looks as though she has won something." },
    T("rana", "\"Everyone's at the cove. Good. You can hear the stilts creak when it's quiet.\""),
    T("rana", "\"Bell said she'd lose on purpose if I sat on the sand and watched.\" A pause. \"She wouldn't. She can't. That's the only reason I like her.\""),
    LEARN("rana_dislike_2"),
    { choice: [
      { text: "\"I'll sit here, then.\"", steps: [
        ME("\"I'll sit here, then.\""),
        T("rana", "\"It's a beach. I don't own it.\" She does not tell you to go. From her, that is a welcome mat."),
        AFF("rana", 1, "Stayed in the quiet") ] },
      { text: "\"You could go and watch.\"", steps: [
        ME("\"You could go and watch.\""),
        T("rana", "\"I could.\" Flat. \"I'm not going to. Go and tell Bell I said that.\"") ] }
    ] },
    ...OUT("rana", "beach"),
    T("rana", "\"Still quiet,\" she says. \"Keep it that way.\""),
    { time: 1 },
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_week2", {
  steps: [
    ...INN("rana", "week2"),
    T("rana", "\"Sheet's up. I'm up nine.\" She is not looking at you. \"Nine's nothing. Nine's a start.\""),
    LEARN("rana_x_week1_rise"),
    T("rana", "\"Last year I was up twenty by now. Then I stopped.\" A pause. \"Don't say anything about that.\""),
    LEARN("rana_x_last_year_stall"),
    { choice: [
      { text: "Say nothing about that.", steps: [
        { text: "You say nothing about that. She looks almost relieved." },
        AFF("rana", 1, "Said nothing about it") ] },
      { text: "\"Want to test against me? Not ranked.\"", steps: [
        ME("\"Want to test against me? Not ranked.\""),
        T("rana", "\"…Maybe.\" A beat. \"Thursday. Terraces. Don't tell anybody it was your idea, they'll think I asked.\"") ] }
    ] },
    ...OUT("rana", "week2"),
    T("rana", "\"Nine,\" she says. \"Nothing.\""),
    { time: 1 },
    { end: true },
    ...TUTOR
  ]
});

scene("talk_rana_tod", {
  steps: [
    ...BYDATE("rana")
  ]
});

// ════════ MAISIE (Bungalow 4) ════════
scene("talk_maisie_post_placement", {
  steps: [
    ...IN("maisie", "post_placement"),
    { text: "On the porch of bungalow four Maisie has built a workbench out of a door, two crates and an extension cord that runs off along the boardwalk to somewhere nobody has approved." },
    LEARN("maisie_1"),
    { say: "maisie", alias: AL("maisie"), text: "\"Projector lamps. The domes chucked out three this afternoon. Perfectly good, just sulking.\" She holds one up to the light. \"Placement were fine. One up, one down.\"" },
    LEARN("maisie_x_placement"),
    { when: (s) => !!PL_GAME(s, "maisie", 3) && PL_GAME(s, "maisie", 3).opp !== "rowan", say: "maisie", text: (s) => PL_GAME(s, "maisie", 3).won ? "\"Then the last one up, and all. Robots paid off twice in one day. Unheard of.\"" : "\"Then the last one down. Bill came early, same as me dad's van.\"" },
    { when: WON("maisie"), say: "maisie", text: "\"Then you, last round. You had me fair, love. Me robots ran out of credit and the bill came in all at once.\"" },
    Object.assign(LEARN("maisie_4"), { when: WON("maisie") }),
    { when: LOST("maisie"), say: "maisie", text: "\"Then you, last round! Sorry, love. For once the bill came due on the other side of the table.\"" },
    Object.assign(LEARN("maisie_4"), { when: LOST("maisie") }),
    { choice: [
      { text: "\"Need a hand?\"", steps: [
        ME("\"Need a hand?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Hold that a sec.\" She gives you a lamp. \"No — the hot end's the other end. There. Champion.\"" },
        LEARN("maisie_habit"),
        { flag: "maisie_bench_held" },
        AFF("maisie", 1, "Held the lamp") ] },
      { text: "\"Is that extension cord allowed?\"", steps: [
        ME("\"Is that extension cord allowed?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Allowed's a big word, love.\" Cheerfully. \"It's not NOT allowed. Nobody's said owt yet.\"" } ] },
      { text: "\"What are you building?\"", steps: [
        ME("\"What are you building?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Today? A bench.\" She pats it. \"After that, a hologram you can shake hands with. Every one on this island's a lantern slide with ambitions.\"" },
        LEARN("maisie_3", "maisie_want"),
        NOTE("maisie", "Wants to build a hologram solid enough to shake hands with, and talks about it as a matter of when.") ] }
    ] },
    ...OUT("maisie", "post_placement"),
    { say: "maisie", alias: AL("maisie"), text: "\"Mind the cord, love.\"" }
  ]
});

scene("talk_maisie_evening1", {
  steps: [
    ...IN("maisie", "evening1"),
    { when: SUPPED, text: "Maisie is on her back half inside the washing machine in the laundry bungalow, goggles down, talking to it." },
    { when: SUPPED, say: "maisie", text: "\"It's been eating socks since before we were born. I'm having words.\" A clank. \"Pepper mill's back together, by the way. Mostly. There's a spare bit.\"" },
    Object.assign(LEARN("maisie_2"), { when: SUPPED }),
    { when: (s) => !SUPPED(s), say: "maisie", text: "\"Supper! I can smell it from here. Hang on, love. Let me just finish this nut.\"" },
    ...OUT("maisie", "evening1", 3),
    { say: "maisie", alias: AL("maisie"), text: "\"Spare bit,\" she says, and holds it up. \"Every machine's got one.\"" }
  ]
});

scene("talk_maisie_day2", {
  steps: [
    ...IN("maisie", "day2"),
    { say: "maisie", alias: AL("maisie"), text: "\"Orientation took us round the Trial Domes. There's a whole plant under the floor, love. The hologram works. Professor Helical caught me looking down the grate.\"" },
    LEARN("maisie_x_plant_grate"),
    { say: "maisie", alias: AL("maisie"), text: "\"I'm going back. With a reason, next time.\" A grin. \"I'll find one.\"" },
    { choice: [
      { text: "\"What's down there?\"", steps: [
        ME("\"What's down there?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Lenses, coolant, cable like spaghetti. It hums, and not like it's meant to.\" Her hands sketch it in the air. \"Like it's got summat to say and nobody's asked.\"" }, LEARN("maisie_x_plant_hum") ] },
      { text: "\"Did you see the board?\"", steps: [
        ME("\"Did you see the board?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Aye. Me name's in the middle.\" Untroubled. \"Middle's grand. Nobody looks at the middle. You can get on with things.\"" } ] }
    ] },
    ...OUT("maisie", "day2"),
    { say: "maisie", alias: AL("maisie"), text: "\"Down the grate,\" she says, dreamily. \"With a reason.\"" }
  ]
});

scene("talk_maisie_classes", {
  steps: [
    ...IN("maisie", "classes"),
    { say: "maisie", alias: AL("maisie"), text: "\"First Table Tech! Professor Helical let us down into the plant under the domes. I fixed a relay he'd been ignoring for a month.\" Delighted. \"Now I can touch what I like.\"" },
    LEARN("maisie_6"),
    { say: "maisie", alias: AL("maisie"), text: "\"I asked him straight out if he were Leona's dad.\" A wince. \"He said no. Leona said no. Same 'no', near enough. So I'm leaving it.\"" },
    LEARN("leona_4"),
    FEEL("leona", "maisie", -1, "Asked whether Professor Helical is her father"),
    { choice: [
      { text: "\"Did you ask Leona first?\"", steps: [
        ME("\"Did you ask Leona first?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"…No.\" She sets the screwdriver down. \"I'll say sorry. She'll say it's fine. She always says it's fine.\"" },
        AFF("maisie", 1, "Fair question") ] },
      { text: "\"What does the relay do?\"", steps: [
        ME("\"What does the relay do?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Tells the lamp when to blink. It were blinking late, so all the Heroes on Table Four came on a tick after you played them.\" She snaps her fingers. \"Not any more.\"" },
        NOTE("maisie", "Earned her way into the hologram plant under the Trial Domes in her first week.") ] }
    ] },
    ...OUT("maisie", "classes"),
    { say: "maisie", alias: AL("maisie"), text: "\"A tick late,\" she says, scandalized all over again." }
  ]
});

scene("talk_maisie_club_fair", {
  steps: [
    ...IN("maisie", "club_fair"),
    { when: AT_FAIR, text: "At the stall of The Top Deck, the campus stream, a projector has died, and Maisie is elbow-deep in it." },
    { say: "maisie", alias: AL("maisie"), text: "\"Their projector packed up ten minutes into the fair, so I'm Top Deck now, apparently. If I fix it I get a crew badge.\" A clank. \"I'm fixing it.\"" },
    { say: "maisie", alias: AL("maisie"), text: "\"Joined the AV crew and theater lights an' all. The theater's got a dimmer board older than me mum. I'm in love.\"" },
    LEARN("maisie_x_clubs"),
    { choice: [
      { text: "\"Hold anything for you?\"", steps: [
        ME("\"Hold anything for you?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Hold that a sec.\" A screwdriver, a fuse and a biscuit, in that order. \"Not the biscuit. The biscuit's mine.\"" },
        LEARN("maisie_habit"),
        { flag: "maisie_bench_held" },
        AFF("maisie", 1, "Held the screwdriver") ] },
      { text: "\"Is it safe to work on that plugged in?\"", steps: [
        ME("\"Is it safe to work on that plugged in?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"No.\" At once, and approving. \"Good question. That's why it isn't.\" She lifts the loose plug to show you. \"Ta for asking. Most folk don't.\"" },
        LEARN("maisie_like_7"),
        AFF("maisie", 1, "Asked if it was safe") ] }
    ] },
    ...OUT("maisie", "club_fair"),
    { say: "maisie", alias: AL("maisie"), text: "\"Crew badge,\" she says. \"Practically mine.\"" }
  ]
});

scene("talk_maisie_bonfire", {
  steps: [
    ...IN("maisie", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    { say: "maisie", alias: AL("maisie"), text: "\"The fairy lights stayed up all night at the bonfire, love. One went.\" Proud. \"That's ninety-five percent, that. Me dad'd frame it.\"" },
    LEARN("maisie_x_fairy_lights"),
    { jump: "end" },
    { label: "fire" },
    { text: "Maisie is halfway up a palm trunk with a string of bulbs over her shoulder and the extension cord in her teeth." },
    { say: "maisie", alias: AL("maisie"), text: "\"Fairy lights! Off the bungalow four circuit. Don't tell Mama. Don't tell Fiona either, she likes it dark.\"" },
    LEARN("maisie_x_fairy_lights", "fiona_like_4"),
    { text: "The bulbs come on all along the leaning palms, warm and yellow. One pops." },
    { say: "maisie", alias: AL("maisie"), text: "\"There. Look at that. Lovely.\" A beat. \"…Mostly lovely.\"" },
    { label: "end" },
    ...OUT("maisie", "bonfire"),
    { say: "maisie", alias: AL("maisie"), text: "\"Ninety-five percent,\" she says. \"Write it down.\"" }
  ]
});

scene("talk_maisie_town", {
  steps: [
    ...IN("maisie", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes < 780), text: "Maisie has her nose against the window of Second Draw Pawn and Loan, where a brass diving helmet sits among the guitars." },
    { say: "maisie", alias: AL("maisie"), text: "\"A diving helmet in the pawn shop. Brass. Real glass. He wants sixty for it.\" A sigh. \"I've got eleven and a winch.\"" },
    { say: "maisie", alias: AL("maisie"), text: "\"Me dad'd have it off him for twenty and a story. He does that. Talks till they give him things.\"" },
    LEARN("maisie_x_dad_talker"),
    { choice: [
      { text: "\"What would you do with a diving helmet?\"", steps: [
        ME("\"What would you do with a diving helmet?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Wear it, love. Obviously.\" A thoughtful pause. \"Then take it apart.\"" } ] },
      { text: "\"Tell me about your dad.\"", steps: [
        ME("\"Tell me about your dad.\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Scrapyard, up north. A van that only starts if you swear at it in the right order. He taught me the order.\" She taps her goggles. \"Built me first projector out of a car headlamp when I were eleven.\"" },
        LEARN("maisie_5"),
        AFF("maisie", 1, "Asked about her dad"),
        NOTE("maisie", "Grew up in a scrapyard up north, and built her first projector from a car headlamp at eleven.") ] }
    ] },
    ...OUT("maisie", "town"),
    { say: "maisie", alias: AL("maisie"), text: "\"Sixty,\" she says, mournfully. \"For a hat.\"" }
  ]
});

scene("talk_maisie_beach", {
  steps: [
    ...IN("maisie", "beach"),
    { when: AT_COVE, text: "On a towel near the lifeguard chair, Maisie has the lifeguard's radio open and its insides laid out in rows, like surgery." },
    { say: "maisie", alias: AL("maisie"), text: "\"The lifeguard's radio packed up at Driftwood Cove, so I'm on it. Salt in the contacts. Sea gets in everything.\"" },
    LEARN("maisie_2"),
    { say: "maisie", alias: AL("maisie"), text: "\"Fiona came, an' all. Under a black umbrella, with sun cream on her sun cream.\" Warmly. \"I'm dead proud of her.\"" },
    LEARN("fiona_dislike_5", "maisie_like_8"),
    ...OUT("maisie", "beach"),
    { say: "maisie", alias: AL("maisie"), text: "\"Salt,\" she says, holding up a contact. \"Gets everywhere.\"" }
  ]
});

scene("talk_maisie_week2", {
  steps: [
    ...IN("maisie", "week2"),
    { say: "maisie", alias: AL("maisie"), text: "\"Sheet's out. I'm up two and down two. Me dad'd call that holding steady.\"" },
    LEARN("maisie_x_week1_steady"),
    { say: "maisie", alias: AL("maisie"), text: "\"And the porch bench is legal now. Mama signed a form.\" A pause. \"I wrote the form.\"" },
    LEARN("maisie_x_bench_legal"),
    { choice: [
      { text: "\"Built the hologram yet?\"", steps: [
        ME("\"Built the hologram yet?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Give us a week, love.\" A beat, and an honest grin. \"Give us a year.\"" } ] },
      { text: "\"Need a hand at the bench?\"", when: (s) => !!s.flags["maisie_bench_held"], steps: [
        ME("\"Need a hand at the bench?\""),
        { say: "maisie", alias: AL("maisie"), text: "\"Always. You hold things the right way round now. That's rarer than you'd think.\"" },
        AFF("maisie", 1, "Came back to help") ] }
    ] },
    ...OUT("maisie", "week2"),
    { say: "maisie", alias: AL("maisie"), text: "\"Holding steady,\" she says. \"Like me dad.\"" }
  ]
});

scene("talk_maisie_tod", {
  steps: [
    ...IN("maisie", "tod"),
    { say: "maisie", alias: AL("maisie"), text: "\"Morning, love. Me neck's broke. I fell asleep on Leona at Fiona's game.\" A rueful rub. \"She let me. For an hour. I've said sorry four times and she says it's fine every time.\"" },
    LEARN("maisie_x_slept_on_leona"),
    FEEL("maisie", "leona", 1, "Let her sleep on her shoulder at Truth or Dare"),
    { when: (s) => !!s.flags["tod_asked_maisie"], say: "maisie", text: "\"And you asked me a truth and I told it. Don't make it sad, mind.\" She means it kindly." },
    { when: (s) => !!s.flags["tod_dared_maisie"], say: "maisie", text: "\"Your dare, though.\" A grin. \"Not bad, love. Not bad at all.\"" },
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "maisie", text: "\"And Fiona. At the end.\" Quiet, for her. \"She lights that candle every night and I never once asked her why. I'm a right idiot sometimes.\"" },
    ...OUT("maisie", "tod"),
    { say: "maisie", alias: AL("maisie"), text: "\"Me neck,\" she says, tilting her head with a crack." }
  ]
});

// ════════ FIONA (Bungalow 4) ════════
scene("talk_fiona_post_placement", {
  steps: [
    ...IN("fiona", "post_placement"),
    { text: "In the shade of the palms at the east end of the cove, where the bonfire pit is only a ring of black stones and cold ash, Fiona sits very straight on a log under a parasol of black lace." },
    LEARN("fiona_1"),
    T("fiona", "\"Rowan Vance. You have survived the placements.\" A pause, placed with care. \"Most people do. It is the ones who don't that make the stories.\""),
    LEARN("fiona_habit"),
    { when: WON("fiona"), say: "fiona", text: "\"You threw my demons away, and they did not come back. I have been sitting here deciding whether to forgive them.\"" },
    Object.assign(LEARN("fiona_4"), { when: WON("fiona") }),
    { when: LOST("fiona"), say: "fiona", text: "\"I did warn you. Things that are thrown away come back. It is not a threat. It is a deck.\"" },
    Object.assign(LEARN("fiona_4"), { when: LOST("fiona") }),
    { when: NOPLAY("fiona"), say: "fiona", text: "\"I buried Mr. Counts in the first round. Gently. He thanked me afterwards, which I found rather moving.\"" },
    Object.assign(LEARN("fiona_x_placement", "sammy_x_placement"), { when: NOPLAY("fiona") }),
    { choice: [
      { text: "\"Why the parasol?\"", steps: [
        ME("\"Why the parasol?\""),
        T("fiona", "\"I burn. It is very undignified. A pale girl in black, peeling like a gull.\""), LEARN("fiona_dislike_5") ] },
      { text: "\"Do you always sit next to ash?\"", steps: [
        ME("\"Do you always sit next to ash?\""),
        T("fiona", "\"Ash is honest. Everything ends up as it, and it doesn't pretend otherwise.\" A slow tilt of the head. \"Also, it is the only shade on this beach.\""),
        AFF("fiona", 1, "Unfazed") ] }
    ] },
    ...OUT("fiona", "post_placement"),
    T("fiona", "\"Still here,\" she says. \"Like the ash.\"")
  ]
});

scene("talk_fiona_evening1", {
  steps: [
    ...IN("fiona", "evening1"),
    { text: "Fiona sits on the porch of bungalow four with her hands folded. Behind her, on the sill, a candle burns in a jam jar." },
    LEARN("fiona_3"),
    { when: SUPPED, say: "fiona", text: "\"I said grace. Somebody had to. Mama approved, and Maisie set the pepper mill alight.\" A pause. \"A small fire. A grace-sized fire.\"" },
    Object.assign(LEARN("fiona_x_says_grace"), { when: SUPPED }),
    { when: (s) => !SUPPED(s), say: "fiona", text: "\"Supper. I shall say grace, if nobody else does. Somebody should thank the beans.\"" },
    Object.assign(LEARN("fiona_x_says_grace"), { when: (s) => !SUPPED(s) }),
    ...OUT("fiona", "evening1", 3),
    T("fiona", "\"Good night, Rowan Vance.\" Placed like a candle.")
  ]
});

scene("talk_fiona_day2", {
  steps: [
    ...IN("fiona", "day2"),
    T("fiona", "\"The board has put all thirty-eight of us in a block at the bottom, like a family plot.\" A pause. \"I am fond of it already.\""),
    T("fiona", "\"And the Chancellor spoke for nine minutes at orientation without once mentioning death. I timed it. It is a kind of skill.\""),
    { choice: [
      { text: "\"What were you hoping she'd say?\"", steps: [
        ME("\"What were you hoping she'd say?\""),
        T("fiona", "\"Only that it happens. People find that restful, said plainly.\" The faintest movement at the corner of the mouth. \"Nobody ever believes me.\""), LEARN("fiona_habit") ] },
      { text: "\"You timed the Chancellor?\"", steps: [
        ME("\"You timed the Chancellor?\""),
        T("fiona", "\"I time everyone. Services run long. In my family you learn to keep a watch.\""),
        LEARN("fiona_x_times_speeches", "fiona_5"),
        NOTE("fiona", "Times speeches out of habit: 'In my family you learn to keep a watch.'") ] }
    ] },
    ...OUT("fiona", "day2"),
    T("fiona", "\"Nine minutes,\" she says. \"Not one death.\"")
  ]
});

scene("talk_fiona_classes", {
  steps: [
    ...IN("fiona", "classes"),
    T("fiona", "\"Lore and History. Professor Ashdown told us about a king who was buried with his deck.\" Deep approval. \"Forty cards and a crown. I should like that. Without the crown.\""),
    T("fiona", "\"Then Coach Delgado asked me to stop making the room go quiet. I said I would try.\" A pause. \"I did not try.\""),
    { choice: [
      { text: "\"What would you be buried with?\"", steps: [
        ME("\"What would you be buried with?\""),
        T("fiona", "\"My deck, my knitting, and a very good pair of boots, in case it is a long walk.\""),
        LEARN("fiona_7"),
        AFF("fiona", 1, "Unfazed by death talk") ] },
      { text: "\"Does the room really go quiet?\"", steps: [
        ME("\"Does the room really go quiet?\""),
        T("fiona", "\"Rooms do. It isn't deliberate.\" A beat. \"Mostly.\"") ] }
    ] },
    ...OUT("fiona", "classes"),
    T("fiona", "\"Forty cards,\" she murmurs, \"and good boots.\"")
  ]
});

scene("talk_fiona_club_fair", {
  steps: [
    ...IN("fiona", "club_fair"),
    { when: AT_FAIR, text: "Fiona drifts between the stalls of the fair in black lace, and the crowd parts round her the way water parts round a rock." },
    T("fiona", "\"I have joined the astronomy club. They meet at the old observatory on clear Wednesdays.\" A pause. \"I have joined it for the dark.\""),
    LEARN("fiona_x_clubs"),
    T("fiona", "\"The knitting circle declined me. They said black is not a color. I have written them a letter.\""),
    LEARN("fiona_x_knitting_circle", "fiona_7"),
    { when: (s) => !!s.flags["met_sammy"], say: "fiona", text: "\"And Mr. Counts has joined everything I joined, about a minute after me. He believes I haven't noticed.\"" },
    Object.assign(LEARN("sammy_x_follows_fiona"), { when: (s) => !!s.flags["met_sammy"] }),
    Object.assign(TELL("fiona", "sammy_x_follows_fiona"), { when: (s) => !!s.flags["met_sammy"] }),
    { choice: [
      { text: "\"Is black a color?\"", steps: [
        ME("\"Is black a color?\""),
        T("fiona", "\"It is all of them, Rowan Vance, at once, and silent about it.\""),
        AFF("fiona", 1, "Deadpan matched") ] },
      { text: "\"Does Sammy bother you?\"", when: (s) => !!s.flags["met_sammy"], steps: [
        ME("\"Does Sammy bother you?\""),
        T("fiona", "\"He is a well-meaning shadow.\" Considered. \"I don't mind. Shadows are good company. And he stands too straight to be ominous. I've told him.\""), LEARN("fiona_x_sammy_shadow") ] }
    ] },
    ...OUT("fiona", "club_fair"),
    T("fiona", "\"Clear Wednesdays,\" she says. \"For the dark.\"")
  ]
});

scene("talk_fiona_bonfire", {
  steps: [
    ...IN("fiona", "bonfire"),
    { when: AT_FIRE, jump: "fire" },
    T("fiona", "\"Did you hear my story at the bonfire? If you did, you know about the bell. If you didn't, I won't tell it in daylight. It doesn't work.\""),
    LEARN("fiona_x_ghost_story"),
    T("fiona", "\"Three boys forgot to breathe. And Trixie shrieked at precisely the right moment.\" A pause. \"I could have kissed her.\""),
    LEARN("trixie_x_shrieked"),
    FEEL("fiona", "trixie", 1, "Shrieked at exactly the right moment of her ghost story"),
    { choice: [
      { text: "\"I heard it.\"", steps: [
        ME("\"I heard it.\""),
        T("fiona", "\"Then you know.\" Pleased, somewhere under the stillness. \"Don't tell anybody the ending. Endings are a family matter.\""),
        AFF("fiona", 1, "Heard the story") ] },
      { text: "\"Tell it to me in the dark some time.\"", steps: [
        ME("\"Tell it to me in the dark some time.\""),
        T("fiona", "\"Ask me on a foggy night. I keep it for fog.\""),
        LEARN("fiona_like_4"),
        NOTE("fiona", "Tells ghost stories from home, and keeps her best one for fog.") ] }
    ] },
    { jump: "out" },
    { label: "fire" },
    { text: "Fiona sits on the log nearest the sea, very upright, her face lit from below like a portrait somebody meant to be unsettling." },
    T("fiona", "\"I am telling a ghost story at twenty to ten. A proper one, from home, with an ending.\" A slow look. \"Sit where you can see the sea. It matters for the last line.\""),
    LEARN("fiona_x_ghost_story"),
    { label: "out" },
    ...OUT("fiona", "bonfire"),
    T("fiona", "\"The bell,\" she says, and no more.")
  ]
});

scene("talk_fiona_town", {
  steps: [
    ...IN("fiona", "town"),
    { when: ALL(TOWNDAY, (s) => s.minutes >= 660 && s.minutes < 900), text: "Fiona stands in front of the bow window of Maison Topdeck, very still, looking at one particular mask." },
    T("fiona", "\"There is a mask in Maison Topdeck's window with no mouth. I looked at it for twenty minutes.\" A pause. \"Eighty credits. It would be worth it, for the effect on Maisie.\""),
    LEARN("fiona_x_mouthless_mask"),
    T("fiona", "\"At the top of Main Street there's a churchyard. The oldest stone says only 'a sailor', and a date.\" Quiet approval. \"I think that is very honest of them.\""),
    ...OUT("fiona", "town"),
    T("fiona", "\"No mouth,\" she says, almost wistful.")
  ]
});

scene("talk_fiona_beach", {
  steps: [
    ...IN("fiona", "beach"),
    { when: AT_COVE, text: "Under a large black umbrella at the back of Driftwood Cove, in two coats of sun cream and a wide hat, Fiona sits upright on a towel as though at a graveside." },
    Object.assign(LEARN("fiona_dislike_5"), { when: AT_COVE }),
    T("fiona", "\"I came to the cove. Under protest.\" A pause. \"I shall say this once: the sea is very beautiful and I want nothing to do with it.\""),
    { show: "nathan" },
    { text: "Down at the waterline Nathan takes a running jump at a wave and lands, flat, on somebody's towel. Fiona laughs: high and bright and sweet, a full octave above anything you have heard from her. She clears her throat." },
    LEARN("fiona_6"),
    T("fiona", "\"You did not hear that.\""),
    { choice: [
      { text: "Say nothing about it.", steps: [
        { text: "You look at the sea, and say nothing about anything. After a while she relaxes, very slightly, under the umbrella." },
        AFF("fiona", 2, "Didn't tease the laugh") ] },
      { text: "\"I heard that.\"", steps: [
        ME("\"I heard that.\""),
        T("fiona", "\"You heard a gull.\" Low and very even. \"A large, unfortunate gull.\""),
        AFF("fiona", -1, "Teased the laugh") ] }
    ] },
    NOTE("fiona", "Her real laugh is high and bright, a full octave above her voice; she pretends it did not happen."),
    ...OUT("fiona", "beach"),
    T("fiona", "\"A gull,\" she says, before you can say anything.")
  ]
});

scene("talk_fiona_week2", {
  steps: [
    ...IN("fiona", "week2"),
    T("fiona", "\"The weekly sheet. I have moved fourteen places, which is the distance from the back pew to the front.\""),
    LEARN("fiona_x_week1_rise"),
    T("fiona", "\"Three boys left flowers on our porch this week. One had the sense to leave dead ones.\" A pause. \"I kept those.\""),
    LEARN("fiona_2", "fiona_like_8"),
    { choice: [
      { text: "\"Who left the dead ones?\"", steps: [
        ME("\"Who left the dead ones?\""),
        T("fiona", "\"He didn't sign them. The ones with sense never do.\"") ] },
      { text: "\"What happened to the live ones?\"", steps: [
        ME("\"What happened to the live ones?\""),
        T("fiona", "\"Maisie put them in a jar.\" A slow blink. \"They are dying now, so I have come round to them.\"") ] }
    ] },
    ...OUT("fiona", "week2"),
    T("fiona", "\"Fourteen pews,\" she says.")
  ]
});

scene("talk_fiona_tod", {
  steps: [
    ...IN("fiona", "tod"),
    T("fiona", "\"Rowan Vance.\" Very composed, a shade paler than usual. \"Thank you for coming to my game.\""),
    { when: (s) => !!s.flags["tod_fiona_secret"], say: "fiona", text: "\"You heard what I said at the end.\" A pause, placed with great care. \"Rule one still holds. It stays at the fire. I find, this morning, that I don't mind you having it.\"" },
    { when: (s) => !!s.flags["tod_asked_blackport"], say: "fiona", text: "\"And you asked me Ashton's question. Princess, or Vessel.\" Quietly. \"I answered it. I don't think I'll answer it again for a while.\"" },
    { when: (s) => !!s.flags["tod_kissed_fiona"], say: "fiona", text: "\"And there was the dare.\" A silence of perfectly judged length. \"We need not discuss it. We may, if you like. Not before tea.\"" },
    T("fiona", "\"Literature lied to me about midnight. I intend to write and complain.\""),
    { choice: [
      { text: "\"Same time next year?\"", steps: [
        ME("\"Same time next year?\""),
        T("fiona", "\"If we're all alive.\" Then the corners of her mouth give her away. \"I'm told that sounds morbid. I mean it warmly.\""),
        AFF("fiona", 1, "Asked for next year") ] },
      { text: "\"It was a good game.\"", steps: [
        ME("\"It was a good game.\""),
        T("fiona", "\"It was a decent game. It was a good night.\" A pause. \"Those are different things, and I prefer the second.\"") ] }
    ] },
    ...OUT("fiona", "tod"),
    T("fiona", "\"Not before tea,\" she says, to nobody in particular.")
  ]
});

// ════════ LEONA (Bungalow 4) ════════
scene("talk_leona_post_placement", {
  steps: [
    ...IN("leona", "post_placement"),
    { text: "In the far corner of the Library, between the local history shelf and a window nobody has opened in years, Leona sits with a folder of old campus maps and a pencil sharpened to a chisel point." },
    LEARN("leona_5"),
    T("leona", "\"Hello, Rowan. You've found the quietest chair on the island. I've only had it an hour.\""),
    { when: WON("leona"), say: "leona", text: "\"You beat me in the last round. You deserved to. I played my average.\"" },
    Object.assign(LEARN("leona_6"), { when: WON("leona") }),
    { when: LOST("leona"), say: "leona", text: "\"I beat you in the last round. I'm not entirely sure how. You may have been tired.\"" },
    { when: NOPLAY("leona"), say: "leona", text: "\"One and one, and then the last. I'm an average player. I don't mind saying so.\"" },
    Object.assign(LEARN("leona_x_placement", "leona_6"), { when: NOPLAY("leona") }),
    T("leona", "\"Every country house in a detective novel has a plan in the front. I like to know where the doors are.\""),
    LEARN("leona_like_2", "leona_like_4"),
    { choice: [
      { text: "\"Which detective novels?\"", steps: [
        ME("\"Which detective novels?\""),
        T("leona", "\"Agatha Christie, mostly. Dorothy L. Sayers when I want to be argued with. S. S. van Dine when I want rules.\" The mildness warms by one degree. \"Do you read them?\""),
        LEARN("leona_13"),
        AFF("leona", 1, "Asked about the novels") ] },
      { text: "\"What are you looking for in the maps?\"", steps: [
        ME("\"What are you looking for in the maps?\""),
        T("leona", "\"Knox's third rule: not more than one secret room or passage.\" She turns a page. \"It assumes there will be one. I find that very honest. I'm counting.\"") ] },
      { text: "\"Don't you mind being in here alone?\"", steps: [
        ME("\"Don't you mind being in here alone?\""),
        T("leona", "\"No. People forget I'm in a room. It's restful for everybody.\""), LEARN("leona_x_people_forget_her") ] }
    ] },
    ...OUT("leona", "post_placement"),
    T("leona", "\"Still the quietest chair,\" she says, without looking up.")
  ]
});

scene("talk_leona_evening1", {
  steps: [
    ...IN("leona", "evening1"),
    { text: "Leona sits at the very end of the boardwalk past bungalow four, a paperback open on her knee, reading by the light from somebody's window." },
    { when: (s) => !!s.flags["supper_leona_viktor"], say: "leona", text: "\"Viktor Hale knows the Thornrigg Edge case.\" Mild. \"Most people only ask about the rope.\"" },
    Object.assign(LEARN("leona_x_notices_viktor"), { when: (s) => !!s.flags["supper_leona_viktor"] }),
    { when: (s) => !!s.flags["supper_leona_viktor"], text: "It is the second time she has said something about him tonight. For Leona, that is very nearly a parade." },
    { when: (s) => !s.flags["supper_leona_viktor"], say: "leona", text: "\"Supper is at six. I'll take the seat by the door. I always do.\" A pause. \"It's the best one for watching who comes in late.\"" },
    Object.assign(LEARN("leona_x_seat_by_door"), { when: (s) => !s.flags["supper_leona_viktor"] }),
    ...OUT("leona", "evening1", 3),
    T("leona", "\"Good night, Rowan.\" She turns a page.")
  ]
});

scene("talk_leona_day2", {
  steps: [
    ...IN("leona", "day2"),
    T("leona", "\"The board has me about the middle of our block. That's where I expected.\" Mild. \"I find it useful. Nobody watches the middle of anything.\""),
    T("leona", "\"Orientation was nine minutes of the Chancellor and two hours of rooms. I counted the fire exits. There are eleven. The tour mentioned nine.\""),
    LEARN("leona_x_counts_exits"),
    { choice: [
      { text: "\"Where are the other two?\"", steps: [
        ME("\"Where are the other two?\""),
        T("leona", "\"That would spoil it.\" Pleasantly. \"Knox's eighth rule: every clue must be shown to the reader. I've shown you there are two. That's fair.\""),
        LEARN("leona_like_2"),
        { flag: "leona_rule_asked" } ] },
      { text: "\"Is that a hobby?\"", steps: [
        ME("\"Is that a hobby?\""),
        T("leona", "\"It's a habit. Hobbies are what you tell people about.\"") ] }
    ] },
    ...OUT("leona", "day2"),
    T("leona", "\"Eleven,\" she says mildly. \"Not nine.\"")
  ]
});

scene("talk_leona_classes", {
  steps: [
    ...IN("leona", "classes"),
    T("leona", "\"Templating and Rules Text. Ms. Kirishima gave us a card with nine ambiguities in it and asked us to find them.\" Mild. \"I found ten.\""),
    LEARN("leona_10"),
    T("leona", "\"She circled the tenth and wrote 'yes'.\" That is all, but she says it the way other people would describe a medal."),
    { choice: [
      { text: "\"What was the tenth?\"", steps: [
        ME("\"What was the tenth?\""),
        T("leona", "\"The word 'it'.\" The mildness goes flat and exact. \"It always is. Nobody ever knows what 'it' is.\""),
        AFF("leona", 1, "Asked about the work") ] },
      { text: "\"Is it fun?\"", steps: [
        ME("\"Is it fun?\""),
        T("leona", "\"It's tidy. I like tidy better than fun.\" A pause. \"Fun leaves crumbs.\""), LEARN("leona_like_7") ] }
    ] },
    ...OUT("leona", "classes"),
    T("leona", "\"'It',\" she says, faintly disapproving.")
  ]
});

scene("talk_leona_club_fair", {
  steps: [
    ...IN("leona", "club_fair"),
    T("leona", "\"I read the club charters. All thirty-one. Somebody stamps them in the shade and doesn't read them.\""),
    T("leona", "\"There was a Mystery Society. It was dissolved the year before we came, and nobody wrote down why.\" Mild. \"I find that suspicious, in a way I enjoy. I may start it again.\""),
    LEARN("leona_x_mystery_society"),
    { choice: [
      { text: "\"I'd join a Mystery Society.\"", steps: [
        ME("\"I'd join a Mystery Society.\""),
        T("leona", "\"Would you?\" She looks at you a moment longer than usual. \"It would have to keep Knox's rules. All ten.\" A pause. \"Well. Nine.\""),
        ME("\"Why nine?\""),
        T("leona", "\"The fifth is a prejudice, not a rule. I leave it out.\""),
        LEARN("leona_13"),
        { flag: "leona_rule_asked" },
        AFF("leona", 2, "Offered to join her society"),
        NOTE("leona", "Wants to restart the Academy's dissolved Mystery Society, under Knox's rules: nine out of ten.") ] },
      { text: "\"Why was it dissolved?\"", steps: [
        ME("\"Why was it dissolved?\""),
        T("leona", "\"That is the question, isn't it.\" She writes something small in the margin of the charter list.") ] }
    ] },
    ...OUT("leona", "club_fair"),
    T("leona", "\"Thirty-one charters,\" she says. \"One missing reason.\"")
  ]
});

scene("talk_leona_bonfire", {
  steps: [
    ...IN("leona", "bonfire"),
    { when: AT_FIRE, say: "leona", text: "\"There's a bonfire on the beach. I could hear the singing from the bungalow.\" Mild. \"I came here instead. Somebody should keep the books company on a Friday.\"" },
    Object.assign(LEARN("leona_x_skipped_bonfire"), { when: AT_FIRE }),
    { when: (s) => !AT_FIRE(s), say: "leona", text: "\"I didn't go to the bonfire. I could hear the singing from the bungalow, so in a sense I attended.\"" },
    Object.assign(LEARN("leona_x_skipped_bonfire"), { when: (s) => !AT_FIRE(s) }),
    T("leona", "\"Tell me about it, if you went. I prefer accounts to events. You can check an account.\""),
    LEARN("leona_x_accounts"),
    { choice: [
      { text: "\"Fiona told a ghost story.\"", steps: [
        ME("\"Fiona told a ghost story.\""),
        T("leona", "\"I know. She practiced on us for three nights.\" A pause. \"It has a very fair ending. Every clue is in the first page. Knox would approve.\""), LEARN("fiona_x_ghost_story") ] },
      { text: "\"I didn't go either.\"", steps: [
        ME("\"I didn't go either.\""),
        T("leona", "\"Then we're each other's alibi.\" Mild, and quite pleased."),
        AFF("leona", 1, "An alibi") ] }
    ] },
    ...OUT("leona", "bonfire"),
    T("leona", "\"Accounts,\" she says, \"not events.\"")
  ]
});

scene("talk_leona_town", {
  steps: [
    ...IN("leona", "town"),
    T("leona", "\"Saturday in Port Mulligan. I had the window table at Café Cantrip from nine. It's the best seat in town for watching who gets off the carts.\""),
    LEARN("leona_x_cafe_window"),
    T("leona", "\"Tomi got off with an empty binder. He'll go back with a full one, and nobody will know how.\" Mild. \"That isn't a mystery. That's Tomi.\""),
    LEARN("tomi_1"),
    { choice: [
      { text: "\"What are you reading?\"", steps: [
        ME("\"What are you reading?\""),
        T("leona", "\"Van Dine. The detective is unbearable and the rules are perfect.\" A pause. \"I'd like to meet him once, and then never again.\""), LEARN("leona_13") ] },
      { text: "\"Who else got off the carts?\"", steps: [
        ME("\"Who else got off the carts?\""),
        T("leona", "\"Everyone, eventually.\" Pleasantly. \"Ask me something smaller.\"") ] }
    ] },
    ...OUT("leona", "town"),
    T("leona", "\"Empty binder,\" she says. \"Full binder. No explanation.\"")
  ]
});

scene("talk_leona_beach", {
  steps: [
    ...IN("leona", "beach"),
    T("leona", "\"I went over the headland to the cove for twenty minutes. Freya swam round the point. Fiona sat under a black umbrella. I left before anyone took a photograph.\""),
    LEARN("leona_x_avoids_photos", "freya_x_swims_the_point", "fiona_dislike_5"),
    T("leona", "\"The keeper's log at Mulligan Point hangs on a hook by the door. Somebody has written 'all quiet' every night for thirty years.\" Mild. \"Nobody writes 'all quiet' for thirty years without meaning something else at least once.\""),
    LEARN("leona_like_6"),
    ...OUT("leona", "beach"),
    T("leona", "\"All quiet,\" she says, in a way that suggests it isn't.")
  ]
});

scene("talk_leona_week2", {
  steps: [
    ...IN("leona", "week2"),
    T("leona", "\"The sheet has me two places down. That's consistent.\""),
    LEARN("leona_x_week1_down"),
    { when: (s) => !!s.flags["met_viktor"], say: "leona", text: "\"Viktor told me a case on Sunday. I told him which rule it broke. Then neither of us said anything for an hour.\" Mild. \"It was a very good hour.\"" },
    Object.assign(LEARN("leona_x_viktor_cases", "leona_like_11"), { when: (s) => !!s.flags["met_viktor"] }),
    Object.assign(FEEL("leona", "viktor", 1, "An hour of agreement over one of his cases"), { when: (s) => !!s.flags["met_viktor"] }),
    { when: (s) => !!s.flags["met_viktor"], choice: [
      { text: "\"Which rule did it break?\"", steps: [
        ME("\"Which rule did it break?\""),
        T("leona", "\"The first. The criminal must be mentioned early. In his case, the culprit came in on the last page.\" A pause. \"Real life cheats. That is why I prefer novels.\""),
        { flag: "leona_rule_asked" },
        AFF("leona", 1, "Asked which rule") ] },
      { text: "\"An hour of silence?\"", steps: [
        ME("\"An hour of silence?\""),
        T("leona", "\"Not silence. Agreement.\" Mild. \"It sounds the same from outside.\"") ] }
    ] },
    ...OUT("leona", "week2"),
    T("leona", "\"Consistent,\" she says. \"Which is a kind of comfort.\"")
  ]
});

scene("talk_leona_tod", {
  steps: [
    ...IN("leona", "tod"),
    T("leona", "\"Maisie slept on my shoulder for an hour at Fiona's game.\" Mild. \"My arm is still asleep. I don't mind.\""),
    LEARN("maisie_x_slept_on_leona"),
    FEEL("leona", "maisie", 1, "Slept on her shoulder at Truth or Dare; she didn't mind"),
    { when: (s) => !!s.flags["tod_asked_leona"] && !s.flags["tod_pried_leona"], say: "leona", text: "\"You asked me what I thought. Thank you. People usually ask who I am.\"" },
    Object.assign(LEARN("leona_like_10"), { when: (s) => !!s.flags["tod_asked_leona"] && !s.flags["tod_pried_leona"] }),
    { when: (s) => !!s.flags["tod_pried_leona"], say: "leona", text: "\"You asked twice.\" Mild, quite even. \"I don't hold it against you. I've filed it.\"" },
    { when: (s) => !!s.flags["tod_dared_leona"], say: "leona", text: "\"Your dare was cruel. I enjoyed being bad at it.\"" },
    T("leona", "\"Marit's minute was sixty-one seconds. I didn't tell her.\" A pause. \"It seemed kinder to let it be a minute.\""),
    ...OUT("leona", "tod"),
    T("leona", "\"Sixty-one,\" she says. \"Between us.\"")
  ]
});

})(defineWorld, defineScene);
