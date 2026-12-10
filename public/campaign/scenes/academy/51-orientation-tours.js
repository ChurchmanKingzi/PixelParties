// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ORIENTATION DAY, TEIL 2 (Tag 2, Dienstag, 11:00 bis 14:00): die geführte Campus-Tour der Commons als Zwischenszene auf der Karte
// (Cutscene) in ZWEI ETAPPEN mit einer freien Pause dazwischen (siehe ETAPPEN), das Mittagessen in der Mess, das Ende auf dem Quad um
// 14:00 mit der Ansage des ersten Battle-Team-Trainings (15:00, Great Arena). Danach frei bis 15:50: Inya holt Rowan zur Rallye ab
// (97t-rally-teams.js, rl_pickup; Spielgestalter 8.12.2026: „Die Tour endet bereits um 2, die Zeit bis 4 kann man frei nutzen“).
// Bibel: calendar.AGENDA["2"] o_tour1 / o_lunch / o_tour2 (Stationen IN DIESER REIHENFOLGE), calendar.EVENTS „orientation“,
//   places.PLACES (Öffnungszeiten, Personal), plot.TIMELINE t_orientation (Umbra House wird vom Quad aus gezeigt: „closed, keep off“),
//   plot.MYSTERIES M6 (nur „surface“) und plot.ACTS Akt 1 (foreground/mustNotHint): Umbra House ist eine verbarrikadierte Kuriosität.
// Teil 1 (Board, Saal 09:00–10:54, danach ohne freie Pause direkt die Tour) gehört 50-orientation.js. Schnittstelle: scratchpad or_contract.md.
//
// ABLAUF: Jede Etappe ist eine durchgehende Zwischenszene (engine.js: cutscene; _tail.html: Ansicht 'cut', Helfer CUT). Rowan steuert
//   nicht; die Gruppe (Tavita, Rowan, die Commons-First-Years) läuft gemeinsam von Station zu Station, die Kamera fährt zu den Orten,
//   die erklärt werden, und zurück zur Gruppe. Gebietswechsel sind Bayer-Blenden, danach steht die Gruppe am Eingang des neuen Gebiets.
//   Innenräume (Bibliothek, Domes, Mess, Lab, Krankenstation, Gewächshaus, Theater) laufen als Gespräch mit Hintergrund (c.conv).
//   Wahlen gibt es nur IN den Gesprächen (Antworten, Tischwahl, kleine Reaktionen); frei bewegen nur in den Pausen zwischen den Etappen.
//   Leertaste während eines Gangs: alles läuft schneller (cutHurry).
// SCHREIBEN EINES SCHRITTS: { fx: (c, s) => Promise } steuert die Karte (c = CUT aus _tail.html: start, group, walk, cam, area, look,
//   lookBack, conv, map, add, remove, place, face). Kurzformen unten: CAM, BACK, INSIDE, LOOK, GOING/ARRIVED (gehen, während Text läuft).
//   Eine Station: GO(k) (hingehen; nach einem Neuladen dort aufstellen), ARRIVE(k) (Uhr, Ort, Flags), Inhalt, DONE(k).
// PFLICHT (Spielgestalter 6.12.2026): Die Tour ist Pflicht, auch nach geschwänztem Saal. Wer um 11:10 nicht auf dem Quad-Gelände ist
//   oder in einer Pause den Treffpunkt verpasst, wird geholt (or_fetch / FETCH: auf dem Campus von Nathan, außerhalb vom Wagen der
//   Academy). Aussteigen (or_leave) und Verpassen (or_missed) gibt es nicht mehr; die Szenen und Flags bleiben nur für alte Spielstände (bis zum nächsten Save-Versionssprung; Spielgestalter 9.12.2026).
// FRÜHERE REGEL FÜR ZU SPÄT KOMMENDE (gilt nur noch für das Einsammeln bis 11:10): Tavita zählt EINMAL, am Brunnen. Er wartet zehn Minuten (11:00–11:10, Ereignis or_start). Steht
//   Rowan in dieser Zeit irgendwo auf dem Gelände des Quad (Karte campus_core, auch in einem seiner Gebäude), sammelt Tavita ihn ein
//   (wer nicht am Brunnen steht, wird von Nathan geholt) und die Tour beginnt. Danach ist sie verpasst (or_tour_missed, Ereignis
//   or_missed): Unterwegs nimmt Tavita niemanden mehr auf. Begründung: eine Liste, eine Zählung, ein Weg (so steht es in der Bibel:
//   „counts heads at every stop“, „meeting at the fountain at eleven sharp“); und die Tour ist eine Zwischenszene, in die man nicht
//   mitten hinein springen kann. Zehn Minuten sind die Zeit, die der Saal (Ende 10:54) und der Weg vom Commons-Strand brauchen.
//   Viktor (Hale) ist die eine bekannte Ausnahme: Er hat den Saal geschwänzt und stößt um 12:05 (Beginn E2) an der Arena dazu (Bibel, k42);
//   Tavita nimmt es hin, weil Hale auf seiner Liste steht und gezählt wurde („Seventeen of eighteen“).
// ETAPPEN (4.12.2026, Testerwunsch: „eine lange Szene, nirgends speichern“): Die Tour läuft in vier Etappen, dazwischen hat Rowan
//   frei (Karte, Speichern, Gespräche, eine Herausforderung: kostet 30 Minuten). Tavita entlässt die Gruppe mit Treffpunkt und Uhrzeit
//   (or_break), wartet dort mit „!“ (or_tav_brk: warten oder später) und zählt zur vollen Zeit (or_meet). Die Gruppe verteilt sich
//   in der Pause (Quad/Terraces, Mess, Gym), ansprechbar über die normale Gesprächshülle ihrer Stufe.
//     E1 11:00 Quad-Runde (mit Lecture Hall und Bibliothek), Arcade · Pause bis 12:05, Treffpunkt Great Arena
//     E2 12:05 Arena, Domes, Terraces, Mittag in der Mess (bis 13:05), Lab, Studio, Gym, Krankenstation, Rare Hall, Tor, Quad · Ende 14:00
//   Gekürzt am 8.12.2026 (Spielgestalter: „die Tour ist sowieso etwas arg lang“): keine Pausen nach dem Mittag mehr, Gewächshaus und
//   Theater sind keine Stationen mehr (ihre Szenen und ST-Einträge bleiben nur für alte Spielstände; Rowan findet beide selbst).
//   Ist Rowan zur Zeit nicht dort, ruft ihn or_call (einmal je Pause): im selben Gebiet holt ihn die Gruppe ab, sonst „hinlaufen“
//   (5 Minuten). Nach mehr als LATE Minuten oder außerhalb des Campus wird er geholt (FETCH, Pflicht-Tour); „ohne mich“ gibt es
//   nicht mehr (or_leave nur noch für alte Spielstände). Vars: ort_pause (Nummer der Pause, 0 = keine), ort_called, ort_fresh.
// NACH EINEM NEULADEN mitten in der Tour (or_tour_started, nicht or_tour_done): Ereignis or_resume spielt die Tour ab der Station
//   weiter, an der sie stand (ort_done = letzte fertige Station).
// ÖFFENTLICHE FLAGS (für andere Dateien): or_tour_started, or_tour1_done (bis zur Mess), or_lunch_done (in der Mess gegessen),
//   or_tour2_done (zweite Hälfte bis zum Quad), or_tour_done (Tour vorbei, egal wie), or_tour_missed (nie dabei), or_tour_left (in einer
//   Pause ausgestiegen), or_quiz_won
//   (Booster Pack). Außerdem or_s_<station> (Station erlebt) und Var or_lunch_table (nathan|bungalows|b4|rare|tower).
//   Umbra-Teaser (scratchpad arc1_umbra.md, Abschnitt 3): or_umbra_seen, Var or_umbra_pick (ask|fence|rarity|watch), or_inya_green_door
//   (Beat N am Brunnen, or_umbra), or_viktor_keeper (Beat A an der Arena), or_viktor_ridgepath (Beat G am Haupttor).
//   Arena/Terraces: or_arena_answered (Rowan hat Gideon für Inya geantwortet; liest bt_fetch und rl_finale), or_inya_after_two
//   (Rowan hat Inya auf den Terraces „after two“ zugesagt; liest rl_start).
//   Intern: ort_* (ort_st aktuelle Station, ort_done letzte fertige, ort_viktor, ort_rh_wait, ort_bet, ort_quiz, ort_free_used).
// VERPASST: Die drei Gruppen stehen dann nach Zeitplan an ihren Stationen (Szenenfiguren, je eine Zeile); Mittag in der Mess geht auch
//   allein (or_lunch). Um 14:00 endet die Tour für alle (Ereignis or_three, Name historisch).
// UMBRA HOUSE (Akt 1: eine verbarrikadierte Kuriosität, nichts Kosmisches, kein Schaden an Personen): Die Kamera fährt im Gebiet
//   Umbra Heights den Hang hinauf auf das Haus (cutLook), ohne Details am Haus und ohne den Namen Hale in Verbindung damit. Die Frage,
//   die bleibt: ein unbeschädigtes Haus (Baylee: „Damage sags.“) mit dem Namen der höchsten Seltenheit, geschlossen (Teobalt), auf der
//   Karte der Charta als einzige Änderung ohne Datum durchgestrichen (Noor). Viktor („Hale“) hat es schon vom Leuchtturm aus gesehen.
// FIGUREN DER ZWISCHENSZENE: die Commons-Gruppe, Pilar mit Rare Hall und Sebastian mit dem Tower (eigene Sprites, sie kreuzen den Weg),
//   Personal an den Stationen (Imara, Cati, Shirin, Prof. Helical, Zeynep, Coach Delgado, Wren, Bex, Nurse Moreau). Wer mitspielt,
//   steht nicht zugleich an seinem Tagesplatz (_tail.html cutHide). Lilia tritt nicht auf.
(function(world, scene){
const W = STORY.world, L = W.locations;
const F = (s, k) => !!(s && s.flags && s.flags[k]);
const V = (s, k) => (s && s.vars) ? s.vars[k] : undefined;
// Bezeichnungen, solange Rowan den Namen nicht kennt (hier fest, weil 90-people.js erst nach dieser Datei läuft)
const AL = { nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", inya: "Girl with the bunny clip",
  rana: "Scowling girl", freya: "Girl under a book", fiona: "Girl in black lace", tobias: "Boy with a broken nose", livvie: "Girl with a clipboard",
  hedda: "Girl with a petition", trixie: "Girl in a striped shirt", leona: "Girl with a satchel", dmitri: "Boy under a blanket", maisie: "Girl in welding goggles",
  viktor: "Man with a compass", tomi: "Boy in a yellow bandana", sammy: "Boy in a long black coat", eberhart: "Boy with a scar", mikoto: "Apologetic boy",
  teobalt: "Boy with a clipboard", junho: "Boy with a stylus", cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", marit: "Girl with orange bows",
  eloise: "Girl in a red beret", noor: "Girl with a rulebook", sunny: "Sun-browned girl", pippa: "Girl with a camera", victoria: "Girl with a parasol",
  georgie: "Girl with a plush dragon", jessica: "Girl with the caskets", anni: "Girl with a red pen", ashton: "Boy with a rose", gideon: "Boy in white gloves",
  magnus: "Boy with a tablet", freddie: "Girl with goggles on her head", branden: "Flame-haired kid", tavita: "Huge boy with a lantern badge",
  pilar: "Girl with a red-ribboned ponytail", sebastian: "Boy with a silver star pin", helical: "Gaunt man in a lab coat", zeynep: "Girl with the stamp",
  rox: "Woman with a whistle", shirin: "Girl at the tutor desk", imara: "Girl with a ledger", cati: "Girl with a mail satchel", wren: "Girl in pajamas and a gold jacket",
  bex: "Girl with a cat-eared headset", camille: "Nurse in a white cap", willas: "Red-haired boy with rolled sleeves" };
const T = (id, text, o) => Object.assign({ say: id, text }, AL[id] ? { alias: AL[id] } : {}, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const TH = (text) => ({ think: text });
const ME = (text) => ({ say: "rowan", text });
const WHEN = (w, step) => Object.assign({}, step, { when: w });

// ── Wer mitgeht ──
const COMMONS = ["nathan", "baylee", "ed", "tobias", "inya", "rana", "livvie", "freya", "hedda", "trixie", "maisie", "fiona", "leona", "viktor", "tomi", "sammy", "dmitri"];
const RARE = ["eberhart", "mikoto", "teobalt", "junho", "cas", "rafa", "marit", "eloise", "noor", "sunny", "pippa", "victoria"];
const TOWER = ["georgie", "jessica", "anni", "ashton", "gideon", "magnus", "freddie", "branden"];
// Gruppe in der Zwischenszene: Tavita führt, Rowan geht vorn mit; Viktor erst ab der Arena
const ALL_TOUR = COMMONS.concat(RARE, TOWER, ["tavita", "pilar", "sebastian"]);   // während der Zwischenszene nicht an ihren Tagesplätzen
const GIDS = (s) => ["tavita", "rowan"].concat(COMMONS.filter(id => id !== "viktor" || F(s, "ort_viktor")));

// ── Stationen der Commons (Bibel o_tour1/o_tour2, in dieser Reihenfolge) ──
// k: Schlüssel · lid: Ort der Geschichte · t: Beginn der Erklärung (Minuten) · map/tav/around: wo die Gruppe steht (Tavita genau auf
// tav, die anderen um around) · bg: Innenraum als Gespräch (oder null) · from: Ereignisfenster (nur Mittag)
const ST = [
  { k: "fountain", lid: "quad", t: 660, map: "campus_core", tav: [35, 31], around: [35, 34] },
  { k: "arcade", lid: "job_board", t: 684, map: "gate", tav: [55, 21], around: [55, 24] },
  { k: "library", lid: "library", t: 667, map: "campus_core", tav: [35, 14], around: [35, 17], bg: "library" },
  { k: "arena", lid: "great_arena", t: 725, map: "campus_west", tav: [35, 42], around: [36, 45] },
  { k: "domes", lid: "trial_dome", t: 734, map: "campus_west", tav: [9, 48], around: [12, 48], bg: "trial_dome" },
  { k: "terraces", lid: "duel_terraces", t: 743, map: "campus_west", tav: [55, 44], around: [55, 47] },
  { k: "lunch", lid: "cafeteria", t: 752, from: 748, map: "campus_core", tav: [46, 42], around: [43, 41], bg: "cafeteria" },
  { k: "lab", lid: "design_lab", t: 790, map: "campus_east", tav: [16, 13], around: [18, 15], bg: "design_lab" },
  { k: "studio", lid: "broadcast_studio", t: 797, map: "campus_east", tav: [32, 16], around: [33, 19] },
  { k: "gym", lid: "gym", t: 804, map: "campus_sw", tav: [50, 16], around: [50, 19] },
  { k: "infirmary", lid: "infirmary", t: 811, map: "campus_sw", tav: [12, 13], around: [14, 15], bg: "infirmary" },
  { k: "greenhouse", lid: "greenhouse", t: 820, map: "campus_east", tav: [50, 35], around: [48, 37], bg: "greenhouse" },
  { k: "theater", lid: "theatre", t: 820, map: "campus_east", tav: [31, 38], around: [31, 41], bg: "theatre" },
  { k: "rare", lid: "rare_lobby", t: 820, map: "gate", tav: [19, 19], around: [21, 22] },
  { k: "gate", lid: "main_gate", t: 828, map: "gate", tav: [35, 11], around: [35, 14] },
  { k: "end", lid: "quad", t: 836, map: "campus_core", tav: [35, 31], around: [35, 34] },
];
const IX = {}; ST.forEach((x, i) => { IX[x.k] = i; });
const LUNCH = IX.lunch, END = 840, T2 = 785;
// Etappen: Stationen je Etappe; Pause n liegt vor Etappe n (Treffpunkt = deren erste Station, Uhrzeit = deren t)
// Die Bibliothek ist keine eigene Station mehr: sie liegt in der ersten Quad-Runde (or_s_fountain ruft or_s_library auf;
// Spielgestalter 8.12.2026: „die zweite Runde über den Quad ist redundant“). Ihr Eintrag in ST bleibt, damit ort_done-Nummern alter
// Spielstände gültig bleiben.
// Gewächshaus und Theater gehören wie die Bibliothek zu keiner Etappe mehr (Tour gekürzt, 8.12.2026).
const STAGES = [[IX.fountain, IX.arcade], [IX.arena, IX.domes, IX.terraces, LUNCH, IX.lab, IX.studio, IX.gym, IX.infirmary, IX.rare, IX.gate, IX.end]];
const STAGE = (k) => STAGES.findIndex(a => a.indexOf(k) >= 0);
const FIRST = (n) => (STAGES[n] || STAGES[1])[0], LAST = (n) => { const a = STAGES[n] || STAGES[0]; return a[a.length - 1]; };
// so lange wartet Tavita nach der vollen Zeit. Spielgestalter 8.12.2026: „ein Duell mit anschließendem Hurry Over soll zu ‚gerade noch
// pünktlich‘ führen“ — eine Herausforderung kostet 32 Minuten (Fragen 2 + Duell 30, 49-card-gifts.js) plus das Gespräch davor; die
// Pause ist 30–35 Minuten lang. Wer innerhalb dieses Fensters auf den Ruf hin hinläuft (or_call), gilt als gerade noch pünktlich.
const LATE_ = [0, 20], LATE = (n) => LATE_[n] || 0;
// Gebiet des Treffpunkts: wer dort steht, wird von der Gruppe abgeholt
const MEET_AREA = [null, ["great_arena", "trial_dome", "trial_dome_2", "trial_domes_plaza", "duel_terraces"]];
const setLoc = (s, lid) => { s.location = lid; s.visited = s.visited || {}; s.visited[lid] = (s.visited[lid] || 0) + 1; if (s.known && s.known.indexOf(lid) < 0) s.known.push(lid); };

// ── Karten-Schritte (fx) ──
const FX = (fn) => ({ fx: fn });
// Kamera zu einer Zelle (oder Figur); die Gruppe sieht mit hin (c.gaze, engine.js cutGaze), sobald die Karte zu sehen ist
const CAM = (t, o) => FX(async (c) => { await c.map(); c.gaze(t); return c.cam(t, o); });
// Kamera zurück zum Anker (in der Tour: Tavita, er führt); die Gruppe sieht wieder zu ihm, er zu ihr
const BACK = () => FX(async (c) => { await c.map(); c.gaze(null); return c.cam(); });
const INSIDE = (bg) => FX((c) => c.conv(bg));                     // Innenraum als Gespräch mit Hintergrund
const OUTSIDE = () => FX((c) => c.map());                         // zurück auf die Karte
const LOOK = (map, from, to, max) => FX((c) => c.look(map, from, to, { max: max || 3 }));  // anderes Gebiet zeigen (ohne die Gruppe)
const LOOKBACK = () => FX((c) => c.lookBack());
let ortGoing = null;                                              // laufender Gang (GOING), auf den ARRIVED wartet
const GOING = (fn) => FX((c, s) => { ortGoing = Promise.resolve(fn(c, s)).catch(e => console.error(e)); });
const ARRIVED = () => FX(() => { const p = ortGoing; ortGoing = null; return p; });
// die ganze Gruppe zu einer Zelle (Tavita vorn, die anderen um `around`)
const GROUP = (c, s, tav, around) => c.group(GIDS(s), tav, { around: around || [tav[0], tav[1] + 3], front: true });   // front: Tavita geht vorn (engine.js cutFormation)
// innerhalb eines Gebiets mit der ganzen Gruppe zu einer Zelle gehen (Text läuft weiter; danach ARRIVED())
// Spielgestalter 8.12.2026: keine Dialoge während die Gruppe geht — erst ankommen, dann reden. VISIT/GO warten darum selbst; ARRIVED danach
// ist dann ein leerer Schritt. Nur Nebenfiguren (andere Häuser, einzelne NPCs) gehen noch mit GOING, während Text läuft.
const WALK = (fn) => FX((c, s) => fn(c, s));
const VISIT = (tav, around) => WALK((c, s) => GROUP(c, s, tav, around));
// Kartenrand: hinlaufen, dann Blende ins nächste Gebiet; die Gruppe steht am Eingang (Rand `from`), der der Station k am nächsten liegt
const LEAVE = async (c, s, edge, map, from, k) => { await GROUP(c, s, edge, edge); await c.area(map, { ids: GIDS(s), from, toward: ST[k].tav }); setLoc(s, ST[k].lid); };
// Station k aufstellen, wenn die Zwischenszene erst hier beginnt (Tourstart, Neuladen)
async function SETUP(c, s, k) {
  const x = ST[k], ids = GIDS(s);
  await c.start({ map: x.map, at: x.around, hide: ALL_TOUR, actors: ids.filter(id => id !== "rowan").map(id => ({ id, at: x.around })) });
  await c.group(ids, x.tav, { around: x.around, instant: true });
}
// Wege zwischen den Stationen (ohne Text): der Gang zu Station k
const WAYS = {
  arcade: async (c, s) => { await LEAVE(c, s, [38, 51], "gate", "N", IX.arcade); await GROUP(c, s, ST[IX.arcade].tav, ST[IX.arcade].around); },
  arena: async (c, s) => { await LEAVE(c, s, [1, 27], "campus_west", "E", IX.arena); await GROUP(c, s, ST[IX.arena].tav, ST[IX.arena].around); },
  domes: async (c, s) => { await GROUP(c, s, ST[IX.domes].tav, ST[IX.domes].around); },
  terraces: async (c, s) => { await GROUP(c, s, ST[IX.terraces].tav, ST[IX.terraces].around); },
  lunch: async (c, s) => { await LEAVE(c, s, [68, 28], "campus_core", "W", IX.lunch);
    await Promise.all([GROUP(c, s, ST[LUNCH].tav, ST[LUNCH].around), CROWD_GO(c, ["pilar"].concat(RARE), [48, 44], [44, 44]), CROWD_GO(c, ["sebastian"].concat(TOWER), [49, 43], [48, 39])]); },
  lab: async (c, s) => { await LEAVE(c, s, [68, 27], "campus_east", "W", IX.lab); await GROUP(c, s, ST[IX.lab].tav, ST[IX.lab].around); },
  studio: async (c, s) => { await GROUP(c, s, ST[IX.studio].tav, ST[IX.studio].around); },
  gym: async (c, s) => { await LEAVE(c, s, [33, 51], "campus_sw", "N", IX.gym); await GROUP(c, s, ST[IX.gym].tav, ST[IX.gym].around); },
  infirmary: async (c, s) => { await GROUP(c, s, ST[IX.infirmary].tav, ST[IX.infirmary].around); },
  greenhouse: async (c, s) => { await LEAVE(c, s, [31, 1], "campus_east", "S", IX.greenhouse); await GROUP(c, s, ST[IX.greenhouse].tav, ST[IX.greenhouse].around); },
  theater: async (c, s) => { await GROUP(c, s, ST[IX.theater].tav, ST[IX.theater].around); },
  rare: async (c, s) => { await LEAVE(c, s, [68, 24], "gate", "W", IX.rare); await GROUP(c, s, ST[IX.rare].tav, ST[IX.rare].around); },
  gate: async (c, s) => { await GROUP(c, s, ST[IX.gate].tav, ST[IX.gate].around); },
  end: async (c, s) => { await LEAVE(c, s, [35, 1], "campus_core", "S", IX.end); await GROUP(c, s, ST[IX.end].tav, ST[IX.end].around); },
};
// Hingehen (die Gruppe kommt erst an, dann geht der Text weiter) — oder, wenn die Szene hier erst beginnt, gleich dort stehen
// PRE_AT[k]: wer an Station k schon steht, bevor die Gruppe kommt (Personal, die anderen Häuser) – wird gesetzt, solange die Gruppe noch
// im Gebiet davor ist, damit niemand vor ihren Augen auftaucht; beim Neuaufbau (SETUP) gleich mit.
const PRE_AT = {
  arcade: (c) => c.add([{ id: "cati", at: ["gate", 49, 16] }, { id: "imara", at: ["gate", 58, 26] }]),
  lunch: async (c) => { await crowdIn(c, "pilar", RARE, "campus_core", [35, 16]); await crowdIn(c, "sebastian", TOWER, "campus_core", [60, 34]); },
  gym: (c) => crowdIn(c, "pilar", RARE, "campus_sw", [42, 16]),
  rare: (c) => crowdIn(c, "pilar", RARE, "gate", [27, 17]),
};
// Kamera-Anker der Tour ist Tavita (Spielgestalter 8.12.2026: „die Kamera sollte Tavita folgen und nicht Rowan, er ist der Ankerpunkt“)
const GO = (k) => WALK(async (c, s) => { const pre = PRE_AT[ST[k].k];
  if (!c.on) { await SETUP(c, s, k); c.anchor("tavita"); if (pre) await pre(c, s); return; }
  c.anchor("tavita");
  if (pre) await pre(c, s); if (WAYS[ST[k].k]) await WAYS[ST[k].k](c, s); });
// Beginn einer Erklärung: Uhr, Ort, Zustand
const ARRIVE = (k) => ({ run: (s) => { s.minutes = Math.max(s.minutes, ST[k].t); setLoc(s, ST[k].lid); delete s.vars.ort_fresh;
  s.flags.or_tour_started = true; s.flags["or_s_" + ST[k].k] = true; s.vars.ort_st = k; if (k === LUNCH) s.flags.or_tour1_done = true; } });
const DONE = (k) => ({ run: (s) => { s.vars.ort_done = k; } });
// Leute dazu oder weg (eigene Sprites): [[id, [map, x, y]], …]
const ADD = (list) => FX((c) => c.add(list.map(([id, at]) => ({ id, at }))));
const DROP = (ids) => FX((c) => c.remove(ids));
// eine andere Gruppe (Leitung vorn) als Haufen um eine Zelle hinstellen, oder gemeinsam irgendwohin gehen lassen
const crowdIn = (c, lead, ids, map, at) => { const all = [lead].concat(ids); c.add(all.map(id => ({ id, at: [map, at[0], at[1]] }))); return c.group(all, [at[0], at[1] - 2], { around: at, instant: true, map }); };
const CROWD = (lead, ids, map, at) => FX((c) => crowdIn(c, lead, ids, map, at));
const CROWD_GO = (c, ids, to, around) => c.group(ids, to, { around, stagger: 1, front: true });   // Pilar/Sebastian vorn
// eine Gruppe geht nacheinander durch eine Tür (Zelle `door`): jede Figur verschwindet erst, wenn sie dort ankommt, mit leisem Türklick
// (Spielgestalter 8.12.2026: „one by one in der Tür verschwinden“, nicht alle auf einmal)
// Abgang: [[id, Ziel], …] — jede Figur geht los (versetzt um `gap` Zehntelsekunden), und wer ankommt (Tür oder außer Sicht), ist fort
const EXIT_NAMED = new Set(["tavita", "nathan", "tomi", "trixie", "hedda", "inya", "rana", "ed", "livvie", "baylee", "freya", "dmitri", "maisie", "viktor"]);
const EXIT = (c, list, gap) => Promise.all(list.map(([id, to], i) => new Promise(r => setTimeout(r, i * (gap || 4) * 100 + (gap || 4) * 40))
  .then(() => c.walk([{ id, to }])).then(() => c.remove([id]))));
const INTO = (c, ids, door, gap) => Promise.all(ids.map((id, i) => new Promise(r => setTimeout(r, i * (gap || 380)))
  .then(() => c.walk([{ id, to: door }]))
  .then(() => { c.remove([id]); try { if (typeof sfx === "function") sfx("ui_click", 0.14, { rate: 0.55 + (i % 3) * 0.05 }); } catch (e) {} })));
const FAR = [35, 22], FAR_AROUND = [35, 24];   // Nordseite des Brunnenbeckens (vom Treffpunkt der Commons aus „across the basin“)

// ═══════════ Ereignisse ═══════════
const CORE = ["quad", "clock_tower", "library", "lecture_hall", "classroom", "faculty_wing", "chancellor_office", "council_room", "cafeteria", "card_archive"];
const ON_CORE = (s) => CORE.indexOf(s.location) >= 0;
const MISSED = (s) => !!s && s.day === 2 && (!F(s, "or_tour_started") || F(s, "or_tour_left")) && s.minutes >= 671;
// Pause zwischen zwei Etappen (Nummer in ort_pause), Treffzeit und -ort
const PAUSE = (s) => !!s && s.day === 2 && V(s, "ort_pause") > 0 && V(s, "ort_pause") < STAGES.length && !F(s, "or_tour_done") && !F(s, "or_tour_left");   // alte Pausen 2/3: or_resume
const MEET_T = (s) => ST[FIRST(V(s, "ort_pause"))].t;
const MEET_ST = (s) => ST[FIRST(V(s, "ort_pause"))];
W.events.push(
  // 11:00 bis 11:10: wer auf dem Gelände des Quad ist, wird eingesammelt
  { id: "or_start", scene: "or_tour", day: 2, from: "11:00", to: "11:11", when: (s) => !F(s, "or_tour_started") && ON_CORE(s) },
  // nach einem Neuladen mitten in der Tour: weiter, wo sie stand
  { id: "or_resume", scene: "or_tour", day: 2, from: "11:00", to: "15:30", once: false,
    when: (s) => F(s, "or_tour_started") && !F(s, "or_tour_done") && !F(s, "or_tour_left") && !PAUSE(s) },
  // Pause vorbei: Rowan wird gerufen (einmal je Pause; am Treffpunkt selbst startet or_tav_brk)
  { id: "or_call", scene: "or_call", day: 2, from: "11:00", to: "15:30", once: false,
    when: (s) => PAUSE(s) && s.minutes >= MEET_T(s) && V(s, "ort_called") !== V(s, "ort_pause") },
  // nach 11:10 ohne Tour: Pflicht (Spielgestalter 6.12.2026) — Tavita fängt ohne Rowan nicht an, Rowan wird geholt (or_fetch)
  { id: "or_fetch", scene: "or_fetch", day: 2, from: "11:11", to: "14:00", when: (s) => !F(s, "or_tour_started") },
  // Mittag ohne Tour: wer die Mess betritt, isst trotzdem
  { id: "or_lunch_in", scene: "or_lunch", day: 2, at: "cafeteria", from: "12:26", to: "13:15", when: (s) => MISSED(s) && !F(s, "or_lunch_done") },
  // 14:00: die Tour ist vorbei (für alle, die nicht dabei waren; Id „or_three“ aus der Zeit, als sie um drei endete)
  { id: "or_three", scene: "or_three", day: 2, from: "14:00", to: "15:50", when: (s) => !F(s, "or_tour_done") && (!F(s, "or_tour_started") || F(s, "or_tour_left")) }
);

// ═══════════ Vor elf und ohne Tour: Figuren auf der Karte ═══════════
const NAME = (id) => (W.cast[id] && W.cast[id].name) || id;
function put(lid, id, key, spot, when, scn, extra) {
  if (!L[lid]) return; const objs = (L[lid].objects = L[lid].objects || []);
  const base = Object.assign({ sprite: id, scene: scn, spot, free: true }, extra || {});
  objs.push(Object.assign({}, base, { id: "ort_" + key, label: AL[id] || "Somebody", when: (s) => when(s) && !F(s, "met_" + id) }));
  objs.push(Object.assign({}, base, { id: "ort_" + key + "_m", label: NAME(id), when: (s) => when(s) && F(s, "met_" + id) }));
}
const OFF = [[0, 0], [1, 0], [-1, 0], [2, 1], [-2, 1], [0, 1], [1, 2], [-1, 2], [2, -1], [-2, -1], [3, 0], [-3, 0], [0, 2], [3, 2], [-3, 2], [1, -1], [-1, -1]];
// 10:54–11:00: alle drei Gruppen am Brunnen (Übergabe von 50-orientation.js); Tavita mit „!“
const PRE = (s) => !!s && s.day === 2 && s.minutes >= 654 && s.minutes < 660 && !F(s, "or_tour_started");
put("quad", "tavita", "tavita_pre", ["campus_core", 35, 31], PRE, "or_tavita", { alert: (s) => PRE(s) });
COMMONS.forEach((id, i) => { if (id === "viktor") return; const o = OFF[i % OFF.length]; put("quad", id, id + "_pre", ["campus_core", 35 + o[0], 34 + o[1]], PRE, "or_m_" + id); });
put("quad", "pilar", "pilar_pre", ["campus_core", 28, 31], PRE, "or_r_pilar");
RARE.forEach((id, i) => { const o = OFF[i]; put("quad", id, id + "_pre", ["campus_core", 28 + o[0], 33 + o[1]], PRE, "or_r_" + id); });
put("quad", "sebastian", "sebastian_pre", ["campus_core", 42, 31], PRE, "or_r_sebastian");
TOWER.forEach((id, i) => { const o = OFF[i]; put("quad", id, id + "_pre", ["campus_core", 42 + o[0], 33 + o[1]], PRE, "or_r_" + id); });
// Ohne Rowan: die Commons nach dem Zeitplan der Stationen (Spot = Mitte der Gruppe), die anderen auf ihren eigenen Wegen
const FROM = (k) => ST[k].from != null ? ST[k].from : ST[k].t;
const UNTIL = (k) => k + 1 < ST.length ? FROM(k + 1) : END;
const ABS = (m) => { for (let k = 0; k < ST.length; k++) if (m >= FROM(k) && m < UNTIL(k)) return k; return -1; };
const G = (s) => MISSED(s) && s.minutes < END ? ABS(s.minutes) : -1;
ST.forEach((x, k) => {
  if (x.k === "lunch" || x.k === "fountain" || STAGE(k) < 0 && x.k !== "library") return;   // Gewächshaus/Theater: keine Stationen mehr
  const [cx, cy] = x.around, sp = x.bg ? x.tav : [cx, cy];
  put(x.lid, "tavita", "tavita_" + x.k, [x.map, x.tav[0], x.tav[1]], (s) => G(s) === k, "or_tavita");
  COMMONS.forEach((id, i) => { const o = OFF[i % OFF.length]; put(x.lid, id, id + "_" + x.k, [x.map, sp[0] + o[0], sp[1] + 1 + o[1]], (s) => G(s) === k, "or_m_" + id); });
});
const RH_ROUTE = [["library", ["campus_core", 22, 16], 670, 688], ["council_room", ["campus_core", 18, 44], 688, 705],
  ["broadcast_studio", ["campus_east", 37, 18], 705, 720], ["design_lab", ["campus_east", 20, 14], 720, 735], ["theatre", ["campus_east", 26, 41], 735, 746],
  ["trial_dome", ["campus_west", 25, 46], 788, 798], ["duel_terraces", ["campus_west", 57, 44], 798, 806],
  ["pool", ["campus_sw", 41, 15], 806, 816], ["great_arena", ["campus_west", 38, 43], 816, 824], ["main_gate", ["gate", 39, 13], 824, 832],
  ["rare_lobby", ["gate", 21, 19], 832, 840]];
const TW_ROUTE = [["chancellor_office", ["campus_core", 57, 35], 670, 688], ["great_arena", ["campus_west", 41, 43], 688, 712],
  ["duel_terraces", ["campus_west", 60, 44], 712, 728], ["trial_dome", ["campus_west", 26, 45], 728, 746],
  ["library", ["campus_core", 30, 16], 788, 800], ["council_room", ["campus_core", 20, 44], 800, 812], ["student_lounge", ["campus_east", 11, 33], 812, 824],
  ["spectral_terrace", ["spectral", 28, 40], 824, 840]];
const onRoute = (r) => (s) => MISSED(s) && s.minutes >= r[2] && s.minutes < r[3];
RH_ROUTE.forEach((r, j) => { const [mp, cx, cy] = r[1];
  put(r[0], "pilar", "pilar_" + j, [mp, cx, cy - 2], onRoute(r), "or_r_pilar");
  RARE.forEach((id, i) => { const o = OFF[i]; put(r[0], id, id + "_rh" + j, [mp, cx + o[0], cy + o[1]], onRoute(r), "or_r_" + id); }); });
TW_ROUTE.forEach((r, j) => { const [mp, cx, cy] = r[1];
  put(r[0], "sebastian", "sebastian_" + j, [mp, cx, cy - 2], onRoute(r), "or_r_sebastian");
  TOWER.forEach((id, i) => { const o = OFF[i]; put(r[0], id, id + "_tw" + j, [mp, cx + o[0], cy + o[1]], onRoute(r), "or_r_" + id); }); });
// Mittag in der Mess (ohne Rowan oder für die, die allein essen): alle drei Gruppen an ihren Tischen
const SEAT = {
  nathan: [3, 14], baylee: [4, 15], ed: [2, 15], tobias: [3, 16], inya: [7, 14], rana: [8, 15], livvie: [6, 15], freya: [7, 16], hedda: [8, 13], trixie: [6, 13],
  fiona: [16, 14], leona: [17, 15], maisie: [15, 15], viktor: [16, 16], tomi: [17, 13], sammy: [15, 13], dmitri: [18, 16], tavita: [17, 17],
  teobalt: [20, 12], noor: [21, 12], pippa: [19, 13], marit: [20, 14], cas: [21, 14], rafa: [19, 15], eberhart: [21, 11], mikoto: [19, 11], junho: [20, 10],
  eloise: [21, 15], sunny: [19, 14], victoria: [21, 13], pilar: [18, 12],
  georgie: [14, 6], jessica: [15, 6], anni: [16, 6], ashton: [17, 6], gideon: [18, 6], magnus: [19, 6], freddie: [16, 7], branden: [14, 7], sebastian: [20, 6] };
for (const id of COMMONS.concat(RARE, TOWER, ["tavita", "pilar", "sebastian"])) {
  const p = SEAT[id]; if (!p) continue;
  const scn = id === "tavita" ? "or_tavita" : COMMONS.indexOf(id) >= 0 ? "or_m_" + id : "or_r_" + id;
  put("cafeteria", id, id + "_lunch", ["campus_core__7", p[0], p[1]], (s) => MISSED(s) && s.minutes >= FROM(LUNCH) && s.minutes < T2, scn);
}

// ── In den Pausen: Tavita am Treffpunkt, die Gruppe verteilt (ansprechbar über die Gesprächshülle ihrer Stufe, mit Herausfordern) ──
const IN_PAUSE = (n) => (s) => PAUSE(s) && V(s, "ort_pause") === n && s.minutes < ST[FIRST(n)].t + LATE(n);
// Gesprächsszene am Ort lid: Ortsfassung talk_<id>_day2@<lid>, sonst die Grundfassung (99-talk-route.js), jeweils in ihrer Hülle talkw_
const TALK2 = (id, lid) => { const SC = STORY.scenes, st = (typeof S !== "undefined" && S) || null;
  const k = (st && STORY.talkScene && STORY.talkScene(id, st, lid)) || (SC["talk_" + id + "_day2"] ? "talk_" + id + "_day2" : null);
  return k ? (SC["talkw_" + k.slice(5)] ? "talkw_" + k.slice(5) : k) : "or_m_" + id; };
function putTalk(lid, id, key, spot, when) {
  if (!L[lid]) return; const objs = (L[lid].objects = L[lid].objects || []);
  const mk = (suffix, label, metCond) => { const o = { id: "ort_" + key + suffix, sprite: id, spot, label, when: (s) => when(s) && metCond(s) };
    Object.defineProperty(o, "scene", { get: () => TALK2(id, lid), enumerable: true }); return o; };   // Hülle erst beim Ansprechen (99 läuft später)
  objs.push(mk("", AL[id] || "Somebody", (s) => !F(s, "met_" + id)), mk("_m", NAME(id), (s) => F(s, "met_" + id)));
}
for (const n of [1]) {
  const x = ST[FIRST(n)];
  put(x.lid, "tavita", "tavita_brk" + n, [x.map, x.tav[0], x.tav[1]], IN_PAUSE(n), "or_tav_brk", { free: false, alert: () => true });
}
// Pause 1 (vor der Arena): die meisten auf dem Quad am Brunnen, Inya schon auf den Terraces (sie will spielen), Viktor ist noch nicht da
COMMONS.forEach((id, i) => {
  if (id === "viktor") return;
  if (id === "inya") return putTalk("duel_terraces", id, "inya_brk1", ["campus_west", 56, 46], IN_PAUSE(1));
  const o = OFF[i % OFF.length]; putTalk("quad", id, id + "_brk1", ["campus_core", 35 + o[0], 35 + o[1]], IN_PAUSE(1));
});
// Plätze aus den Gesprächsdateien (STORY.talkAt, 93-talk-g*.js laufen NACH dieser Datei): Solange eine Figur als Szenenfigur der
// Tour (oder beim Mittag) steht, gilt ihr Gesprächsplatz nicht. Die Hülle ändert nur das when der Plätze.
const TOUR_OBJ = {};
for (const l of Object.values(L)) for (const o of l.objects || []) if (/^ort_/.test(String(o.id))) (TOUR_OBJ[o.sprite] = TOUR_OBJ[o.sprite] || []).push(o);
const ON_TOUR = (id, s) => !!s && s.day === 2 && s.minutes >= 650 && s.minutes < 850 && (TOUR_OBJ[id] || []).some(o => { try { return !!o.when(s); } catch (e) { return false; } });
STORY.ontour = ON_TOUR;
const wrapTalk = (t) => { if (!t || typeof t.when !== "function" || t._ort || !TOUR_OBJ[t.id]) return; const w = t.when; t._ort = true; t.when = (s) => !ON_TOUR(t.id, s) && !!w(s); };
STORY.talkAt = STORY.talkAt || [];
STORY.talkAt.forEach(wrapTalk);
{ const arr = STORY.talkAt, push = arr.push; arr.push = function (...items) { items.forEach(wrapTalk); return push.apply(this, items); }; }
// Nach der Tour: Inya geht, wie sie es den ganzen Tag ankündigt, um zwei auf die Terraces (bis sie um 15:50 Rowan zur Rallye holt,
// 97t rl_pickup; ihr Tagesplatz weicht so lange)
STORY.talkAt.push({ id: "inya", lid: "duel_terraces", spot: ["campus_west", 56, 46], tag: "ort_inya_terraces", _ort: true,
  when: (s) => s.day === 2 && s.minutes >= 840 && s.minutes < 950 && !(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s)) });

// ── Zeilen auf der Karte (vor elf; ohne Tour an den Stationen) ──
const LINES = {
  nathan: { pre: `"Eleven! Fountain! Tavita's got a LIST, Rowan, an actual list, with our names on it!"`, t1: `"Every building here has a NAME. Back home the buildings are called 'the chippy' and 'the other chippy'."`, t2: `"My legs are FINE. My legs are GREAT. How big is this island? Don't tell me."` },
  baylee: { pre: { n: "[[baylee|The very tall boy in the straw hat]] studies the fountain for some time. \"Bronze,\" he says at last, as if that settled something." }, t1: { n: "[[baylee|The very tall boy in the straw hat]] walks at the back, matching his stride to the slowest without seeming to." }, t2: `"Long walk." He considers it. "Good one."` },
  ed: { pre: `"Is it true there's a jungle? An actual one? Behind the campus?"`, t1: `"I'm keeping a list of things to climb. It's getting long."`, t2: `"Does the gym have a rope? Every good gym has a rope."` },
  tobias: { pre: `"Eleven." Nothing else follows.`, t1: `"Long way round, this."`, t2: `"Ain't nobody said where they keep the punch bags."` },
  inya: { pre: `"Fountain at eleven, tour till two, Terraces at two-oh-one."`, t1: `"They should put the Terraces first. Everything else is furniture."`, t2: `"Halfway. Then ranked."` },
  rana: { pre: `"What."`, t1: `"I've seen it." She walks on anyway.`, t2: `"Same tour as last year. Same jokes, too."` },
  livvie: { pre: `"Tour's free. Lunch is free. Best day of the year so far."`, t1: `"I've written down every opening time. Ask me anything. Later."`, t2: `"Thirty-one slips on that job board. I read all of them. Four are worth it."` },
  freya: { pre: `From behind her book: "Eleven. I know."`, t1: `"I'm walking. Look. Walking."`, t2: `"If there's a bench on this tour, I'm taking it."` },
  hedda: { pre: `"Who decided the statue? Nobody voted on the statue. I'm just asking."`, t1: `"Four buildings so far and not one ramp. Four!"`, t2: `"Write it down: this island has one public bench for every forty students. I've counted."` },
  trixie: { pre: `"There was a bee on the fountain! It was drinking off Chuck's elbow!"`, t1: `"There are tiny moths in the library. I didn't tell the librarian."`, t2: `"No bees yet. Not one. I'm going to ask somebody about that."` },
  maisie: { pre: `"Morning, love. Well, near enough dinner time."`, t1: `"Every building here hums. Some of them hum right."`, t2: `"My feet are humming now, love. That's new."` },
  fiona: { pre: `"A tour. They will show us where the bodies are not."`, t1: `"The library has a pleasant silence. Like a good front parlor at home."`, t2: `"My feet have opinions. I am ignoring them."` },
  leona: { pre: `"I've counted the people at the fountain. Fifty-six, and a dog."`, t1: `"Mild morning."`, t2: `"The tour leaves out the old print works. I noticed."` },
  viktor: { t1: `"Lighthouse." A beat. "Two hundred and four steps. I counted the windows and multiplied."`, t2: `"North wind by evening."` },
  tomi: { pre: `"Book opens at the arcade, my friend. Bring coins."`, t1: `"Every tour is a market. Look at all these customers."`, t2: `"Second half, same book. Nobody bets on Ed any more. No value in it."` },
  sammy: { pre: `"We gather at the fountain," slowly, "like a... flock." Normal speed: "Sorry. That came out wrong."`, t1: `"The arena would be wonderful at midnight."`, t2: `"Every building on this island would be wonderful in the dark. I'm making a list."` },
  dmitri: { pre: `"I am awake." A pause. "Mostly."`, t1: `"Walking is sleeping with steps."`, t2: `"I have walked more today than all of last winter."` },
};
const LINE = (id, s) => { const L0 = LINES[id] || {}; if (PRE(s)) return L0.pre || L0.t1; return (s.minutes >= T2 ? L0.t2 : L0.t1) || L0.t1 || L0.t2; };
const LTEXT = (id) => (s) => { const x = LINE(id, s); return typeof x === "object" ? x.n : x; };
const LNARR = (id) => (s) => typeof LINE(id, s) === "object";
for (const id of COMMONS) scene("or_m_" + id, { time: 1, steps: [
  { when: (s) => LNARR(id)(s), text: LTEXT(id) },
  Object.assign(T(id, LTEXT(id)), { when: (s) => !LNARR(id)(s) }),
  { when: (s) => MISSED(s) && id !== "rana", text: "Whoever is with the tour walks with the tour. You are not, and the gray collars move on without you." }
] });

// ── Tavita auf der Karte: vor elf (warten) oder ohne Tour (verpasst) ──
scene("or_tavita", { steps: [
  { when: (s) => !PRE(s), jump: "missed" },
  T("tavita", `"Eleven sharp, bro. Commons go from here, by the fountain. I count once. Five more minutes for the slow ones."`),
  { choice: [
    { text: "Wait by the fountain till eleven.", steps: [{ run: (s) => { s.minutes = Math.max(s.minutes, 660); setLoc(s, "quad"); } }, { scene: "or_tour" }] },
    { text: "\"I'll be here.\"", steps: [ME(`"I'll be here."`), T("tavita", `"I know. I'll count you."`)] } ] },
  { end: true },
  { label: "missed" },
  T("tavita", `"Vance." He doesn't need the list to know you're not on today's tick. "Fountain was eleven. I count once, at the start, and then it's a walk."`),
  T("tavita", `"Walk it yourself, if you like. Everything shuts when the board by its door says it shuts. Ask, don't climb, don't go north." He nods at the gray collars. "We're off."`)
] });

// ── Andere Gruppen (eine Zeile; auf der Karte vor elf und ohne Tour) ──
const OTHER = {
  pilar: `"Rare Hall, keep UP! Oh, Commons! Hello! Lovely! You're on Tavi's tour; he walks like a wardrobe. Keep up with him!"`,
  sebastian: `"The Tower's first-years," with a small, even smile. "By invitation, as it were. You're on Tavi's walk? Admirable. It's long."`,
  eberhart: `"The Rare tour runs four minutes behind schedule. Pilar calls this 'flexible'."`, mikoto: `"Sorry, is this the way to the... no. We're going the other way. Sorry."`,
  teobalt: `"We pass the library at eleven-twenty. Your lot will have been and gone by then. Approximately. I've allowed for your guide's stride."`,
  junho: `"I'm mapping every power outlet on the campus. Strictly for science."`, cas: `"And the Rare Hall party gathers, folks, in fine form, with a gray-collar crowd in sight!"`,
  rafa: `"I found where the Mess keeps its herbs. Don't tell anybody. Basil. A lot of basil."`, marit: `"THE TOUR!" Then, ordinary: "Sorry. Outdoor voice. It's always outdoors with me."`,
  eloise: `"The light's better on this side of the island." She writes it on the back of her hand.`, noor: `"Pilar estimates one kilometer. I estimate one point four. We shall see."`,
  sunny: `"The pool's on our route! Finally. Everything else is chairs."`, pippa: `"Don't mind me, I'm documenting. Analog. You'll see it in a week."`,
  victoria: `"I walk at the back. Nobody has to wait for me there."`, georgie: `"Hello! Is it all right if I say hello? Hello."`,
  jessica: `"The Spectral tour has its own route. Obviously."`, anni: `"Your guide talks slower than ours." The red pen taps once. "I prefer it."`,
  ashton: `"The Commons tour. How brave of you all."`, gideon: `"Are you lost, or is this your route? With your lot it's hard to tell."`,
  magnus: `"The tour's slower than the board. I've checked my rank twice since breakfast."`, freddie: `"Our guide's said 'by invitation' four times already. I'm counting. I love counting."`,
  branden: `"Have you seen the arena? Lilia Mann trains in there! Have you SEEN it?"`,
};
for (const [id, a] of Object.entries(OTHER)) scene("or_r_" + id, { time: 1, steps: [T(id, a)] });

// ═══════════ Die Tour (eine Zwischenszene) ═══════════
const HALL_NONE = (s) => !F(s, "or_hall_done") && !F(s, "or_hall_partial");
const RHW = (s) => !!V(s, "ort_rh_wait");   // Rare Hall steht beim Nordblick noch am Becken
const HALL_PART = (s) => F(s, "or_hall_partial");
const DONE_K = (s) => { const d = V(s, "ort_done"); return d == null ? -1 : d; };
// Eine Etappe am Stück (die, in der die nächste offene Station liegt), dann die Pause davor (or_break)
scene("or_tour", { steps: [
  // nächste Station, die zu einer Etappe gehört (die Bibliothek steht noch in ST, gehört aber zu keiner Etappe mehr: sie spielt in der Quad-Runde)
  { run: (s) => { let k = DONE_K(s) + 1; while (k < ST.length && STAGE(k) < 0) k++; s.vars.ort_cur = STAGE(k); } },
  { when: (s) => DONE_K(s) >= 0 && !V(s, "ort_fresh"), text: "Tavita's list, Tavita's walk. You fall back into step with the gray collars, as if you had never been anywhere else." },
  ...ST.map((x, k) => ({ when: (s) => DONE_K(s) < k && STAGE(k) >= 0 && STAGE(k) === V(s, "ort_cur"), scene: "or_s_" + x.k })),
  { when: (s) => !F(s, "or_tour_done") && V(s, "ort_cur") < STAGES.length - 1 && DONE_K(s) === LAST(V(s, "ort_cur")), scene: "or_break" }
] });

const FRESH = (s) => !!V(s, "ort_fresh");                           // Etappe beginnt nach einer Pause (Gruppe sammelt sich am Treffpunkt)
const WALKING = (st) => WHEN((s) => !FRESH(s), st);                // Zeilen „unterwegs dorthin“: nur, wenn die Gruppe wirklich hingeht
const P_IS = (n) => (s) => V(s, "ort_pause") === n;

// ── Pause: Tavita entlässt die Gruppe ──
scene("or_break", { steps: [
  { run: (s) => { s.vars.ort_pause = V(s, "ort_cur") + 1; delete s.vars.ort_fresh; } },
  // Pause 1: an der Arkade (Job Board), frei bis 12:05 (Leonas Notausgänge kommen schon in der Quad-Runde an der Lecture Hall)
  OUTSIDE(),
  { time: 2 },
  T("tavita", `"Right. Break." He holds up his list so everyone can see he isn't putting it away. "Five past twelve, the steps of the Great Arena. Up the avenue, across the Quad and out by the west path. Big, pink. You can't miss it."`),
  T("tavita", `"Get water. Sit down. Play somebody, if you like; the Terraces are right next to it. Five past. I count then."`),
  T("nathan", `"A BREAK. We get a BREAK." [[nathan|The spiky-haired boy]] looks at you as if it were your doing. "Rowan. Terraces? Or the fountain? Or both?"`),
  T("inya", `[[inya|The girl with the bunny clip]] is already walking up the avenue. "Terraces," she says over her shoulder. "Obviously."`),
  TH("Half an hour, more or less. Enough for a game, if somebody wants one. Five past twelve at the arena."),
  { end: true },
] });

// ── Tavita am Treffpunkt während der Pause ──
scene("or_tav_brk", { steps: [
  { when: (s) => !PAUSE(s), end: true },
  { when: (s) => s.minutes >= MEET_T(s), jump: "now" },
  T("tavita", `"Five past twelve, bro. Here. I count then, not before." He leans on the arena railing, which creaks.`),
  { choice: [
    { text: "Wait here with him.", steps: [{ run: (s) => { s.minutes = Math.max(s.minutes, MEET_T(s)); } },
      N("You lean on the railing next to him. One by one the others drift back, from wherever they went."), { scene: "or_meet" }] },
    { text: "\"I'll be back in time.\"", steps: [ME(`"I'll be back in time."`), T("tavita", `"I know. I'll count you."`)] } ] },
  { end: true },
  { label: "now" },
  { scene: "or_meet" }
] });

// ── Pflicht-Tour (Spielgestalter 6.12.2026): wer nicht da ist, wird geholt ──
// Die Tour ist Pflicht, auch wenn Rowan den Saal geschwänzt hat (or_hall_missed). Tavita fängt ohne ihn nicht an (Start) bzw. zieht
// nicht ohne ihn weiter (Pause). Auf dem Campus schickt er Nathan, außerhalb (Stadt, Wildnis) holt ihn ein Wagen der Academy.
// Wer die Gruppe warten ließ, verliert einen Punkt bei Tavita (beim Start hier, in der Pause über or_meet / ort_late).
const FETCH = (kind) => [
  { when: (s) => !ONCAMPUS(s), jump: "far_" + kind },
  N("Running footsteps, and then [[nathan|the spiky-haired boy]] skids round the corner, red in the face and out of breath."),
  WHEN(() => kind === "start", T("nathan", `"THERE you are! Tavita won't start! He says it's everybody or nobody, and you're on his list, and he's just standing at the fountain like a lighthouse. We're melting, Rowan!"`)),
  WHEN((s) => kind === "start" && F(s, "or_hall_missed"), T("nathan", `"You skipped the whole hall, didn't you? Doesn't matter, he says. The hall was yours to miss. The tour isn't. Come ON."`)),
  WHEN(() => kind === "pause", T("nathan", `"He counted and came up one short and sent me. He says he doesn't leave people lying around on islands."`)),
  N("He takes hold of your sleeve and doesn't let go until you're back among the gray collars."),
  { run: (s) => { s.minutes += 10; } },
  { jump: "back_" + kind },
  { label: "far_" + kind },
  N("An electric cart in Academy blue comes whining down the road and stops beside you with a squeak. The groundskeeper at the wheel checks a slip of paper, then your face, then the slip again."),
  N(`"Vance? Get in. There's a very large young man on the Quad who won't move until you're back, and the Chancellor would like her Quad back."`),
  WHEN((s) => kind === "start" && F(s, "or_hall_missed"), TH("Skipping the hall was one thing. Apparently the tour is not optional.")),
  N("The cart takes the hill road at a speed nobody would call safe. Twenty minutes later you climb out, windblown, a few steps from the gray collars."),
  { run: (s) => { s.minutes += 20; } },
  { label: "back_" + kind }
];
// ── Rowan ist zur Treffzeit nicht am Treffpunkt ──
scene("or_call", { steps: [
  { run: (s) => { s.vars.ort_called = V(s, "ort_pause"); } },
  { when: (s) => s.minutes >= MEET_T(s) + LATE(V(s, "ort_pause")) || !ONCAMPUS(s), jump: "gone" },
  { when: (s) => (MEET_AREA[V(s, "ort_pause")] || []).indexOf(s.location) >= 0, jump: "near" },
  TH("Five past twelve. The gray collars are meeting at the Great Arena steps, and Tavita counts once."),
  { choice: [
    { text: "Hurry over.", steps: [{ run: (s) => { s.minutes += 5; s.vars.ort_just = 1; } }, { scene: "or_meet" }] } ] },
  { end: true },
  { label: "near" },
  N("Across the way Tavita lifts his list over his head like a flag, and somebody yells your name twice. That settles it."),
  { run: (s) => { s.vars.ort_just = 1; } },
  { scene: "or_meet" },
  { end: true },
  { label: "gone" },
  ...FETCH("pause"),
  { scene: "or_meet" }
] });

scene("or_fetch", { steps: [
  ...FETCH("start"),
  { flag: "or_fetched" },
  { goto: "quad", travel: 0 },
  { scene: "or_tour" }
] });

// ── Weiter: Tavita zählt am Treffpunkt, die nächste Etappe beginnt ──
scene("or_meet", { steps: [
  { run: (s) => { const n = V(s, "ort_pause") || 1, x = ST[FIRST(n)];
    s.vars.ort_late = Math.max(0, s.minutes - x.t); s.vars.ort_fresh = n; s.vars.ort_pause = 0; s.minutes = Math.max(s.minutes, x.t); setLoc(s, x.lid); } },
  N("The foot of the Great Arena steps, five past twelve. The gray collars drift in from every side: from the Terraces, from the shade, from the one vending machine on this side of the island."),
  // auf den Ruf hin hingelaufen (or_call): gerade noch pünktlich, Tavita zählt ihn als Letzten mit; nur wer geholt werden musste, war zu spät
  WHEN((s) => V(s, "ort_late") > 3 && !V(s, "ort_just"), T("tavita", `"Vance." He doesn't sound cross. He sounds like somebody writing a number in a margin. "Late's late. You're here. Count it."`)),
  WHEN((s) => V(s, "ort_late") > 3 && !V(s, "ort_just"), AFF("tavita", -1, "Late back from the break")),
  WHEN((s) => V(s, "ort_late") > 3 && !!V(s, "ort_just"), N("You come round the last corner at a run just as Tavita's finger reaches the end of the gray collars. It stops, considers you, and moves one place further.")),
  T("tavita", (s) => V(s, "ort_late") > 3 && V(s, "ort_just") ? (F(s, "ort_viktor") ? `"...seventeen. And eighteen." A look, not unkind. "Just. On."` : `"...sixteen. And seventeen." A look, not unkind. "Just. On."`)
    : F(s, "ort_viktor") ? `He counts, finger and lips. "...sixteen, seventeen, eighteen. Good. On."` : `He counts, finger and lips. "...fifteen, sixteen, seventeen. Good. On."`),
  { run: (s) => { delete s.vars.ort_just; } },
  { scene: "or_tour" }
] });

// ── Aus der Tour aussteigen (in der Pause) ──
scene("or_leave", { steps: [
  { run: (s) => { s.flags.or_tour_left = true; s.vars.ort_pause = 0; delete s.vars.ort_fresh; } },
  { think: "Somewhere a very large proctor counts his gray collars, comes up one short, writes it in the margin, and sets off without me." },
  { think: "Fine. I'll find the rest of the island the long way. Doors have opening times on them. People have mouths." }
] });

// ── 11:00 Brunnen: Start, Kopfzählung, Rundblick über den Quad, Umbra House ──
scene("or_s_fountain", { steps: [
  // Rare Hall wartet am Becken (Pilar zählt), wenn die Tour pünktlich beginnt; sonst ist sie zur Bibliothek fort (Beat N ohne Teobalt/Noor)
  { run: (s) => { s.vars.ort_rh_wait = s.minutes <= 662; s.minutes = Math.max(s.minutes, 660); setLoc(s, "quad"); s.flags.or_tour_started = true; } },
  // alle drei Gruppen am Brunnen
  FX(async (c, s) => {
    const ids = GIDS(s);
    await c.start({ map: "campus_core", at: [35, 34], hide: ALL_TOUR, actors: ids.filter(id => id !== "rowan").map(id => ({ id, at: [35, 34] })) });
    await c.group(ids, [35, 31], { around: [35, 34], instant: true });
    c.anchor("tavita");
    await crowdIn(c, "pilar", RARE, "campus_core", [28, 34]); await crowdIn(c, "sebastian", TOWER, "campus_core", [42, 34]);
  }),
  // wer nicht am Brunnen stand (aber auf dem Quad-Gelände), wird geholt
  WHEN((s) => s.minutes > 662 && !F(s, "or_fetched"), N("Nathan finds you before you have finished deciding where to go. \"THERE you are! He's counting! He won't START!\" He tows you across the Quad by the sleeve, and the gray collars part to let you in.")),
  WHEN((s) => !F(s, "or_fetched"), N("Eleven. The clock tower bell rings it out over the Quad, and the fountain keeps throwing its water up through a spray of bronze cards.")),
  WHEN((s) => F(s, "or_fetched"), N("Eleven is long gone. The fountain keeps throwing its water up through a spray of bronze cards, and around it the first-years have been standing in the sun for longer than any of them wanted.")),
  N("Bronze Chuck Kaboom, mustache and all, flings them over the heads of thirty-seven first-years, three guides, and a gull that has decided to come too."),
  T("pilar", `"Rare Hall! With me! Blue collars, find the red ribbon!" [[pilar|The girl with the red-ribboned ponytail]] holds her clipboard over her head like a flag.`),
  CAM("pilar"),
  T("pilar", `"Library first, then the council chamber, then the Workshops, and lunch at twelve-thirty! We are going to be ON TIME!" A gust takes one of the stickers off her clipboard. "Ish!"`),
  T("sebastian", `"Tower, if you'd follow me." [[sebastian|A tall boy with a silver star pin on his sash]] doesn't raise his voice. He doesn't need to; the white collars are already there.`),
  CAM("sebastian"),
  // Rare Hall geht auf die andere Seite des Beckens (dort zählt Pilar, bis sie beim Nordblick zur Bibliothek aufbricht)
  WHEN(RHW, GOING((c) => Promise.all([CROWD_GO(c, ["pilar"].concat(RARE), FAR, FAR_AROUND), CROWD_GO(c, ["sebastian"].concat(TOWER), [58, 34], [56, 36])]))),
  WHEN(RHW, N("The white collars drift east behind the star pin, unhurried, toward the Chancellor's building. On the far side of the basin [[pilar|the red ribbon]] starts counting her own lot, and then, because somebody moved, counting them again.")),
  WHEN((s) => !RHW(s), GOING((c) => Promise.all([CROWD_GO(c, ["pilar"].concat(RARE), [35, 15], [35, 17]), CROWD_GO(c, ["sebastian"].concat(TOWER), [58, 34], [56, 36])]))),
  WHEN((s) => !RHW(s), N("The blue collars stream north toward the library steps; the white ones drift east behind the star pin, unhurried, toward the Chancellor's building.")),
  BACK(),
  N("Which leaves the gray collars by the fountain, and the biggest person on the Quad."),
  N("[[tavita|He]] is enormous: a rugby prop's shoulders straining a red jacket, a topknot, a broken nose, a council sash and a brass badge shaped like a little lantern. He holds a list."),
  WHEN((s) => !F(s, "met_tavita"), T("tavita", `"Commons. Tavita Leota, fourth year, the Old Row. Head proctor, which means I count people. So: I'm counting."`)),
  WHEN((s) => F(s, "met_tavita"), T("tavita", `"Commons. Some of you saw me in the hall. Same face, closer. Fourth year, the Old Row, and today I'm your guide, which means I count people. So: I'm counting."`)),
  MET("tavita", "Tavita Leota"), LEARN("tavita_1"),
  T("tavita", `"Whisper." "HERE!" "Halvorsen." A nod under the hat. "Bell." "Here." "Marika." Nothing; he looks up, sees her, ticks it. "Venture." "Present and ready, sir!"`),
  N("He goes down the list, slow and steady, a name for every face: Thana, Nordlicht, Njord, Hollis, Voltage, Blackwood, Reyes, Counts, Crowe, Volkov."),
  T("tavita", `"Vance."`),
  { choice: [
    { text: "\"Here.\"", steps: [ME(`"Here."`), T("tavita", `"Good." A tick.`)] },
    { text: "Raise a hand.", steps: [N("You raise a hand. He looks at it, then at you, and ticks the list as if a hand were as good as a word. For him, apparently, it is.")] } ] },
  T("tavita", `"Hale." Silence. "Hale?" More silence. "Seventeen of eighteen." He writes something small in the margin and does not look worried. "He'll turn up. They always turn up."`),
  WHEN((s) => F(s, "or_fetched"), T("tavita", `He looks at you over the top of his list. "Everybody else was here at eleven. They stood in the sun for you." No heat in it: just a fact, going into a margin.`)),
  WHEN((s) => F(s, "or_fetched"), AFF("tavita", -1, "Kept the whole tour waiting")),
  WHEN(HALL_NONE, T("tavita", `He looks down at you, then at his list again. "You weren't in the hall this morning. I stand at the back; I'd have seen you." No heat in it at all.`)),
  WHEN((s) => HALL_NONE(s) && !F(s, "or_charter_signed"), T("tavita", `"You missed the Charter, then, and the clipboard. Council desk, noon, any weekday. Somebody will chase you for that signature. Probably me."`)),
  WHEN((s) => HALL_NONE(s) && F(s, "or_charter_signed"), T("tavita", `"Your name's on the Charter, though. So you were somewhere. That'll do me."`)),
  WHEN(HALL_PART, T("tavita", `"You came in late, or went out early. One of those. Doesn't matter now. Now is the tour."`)),
  T("tavita", `"Rules of the walk. One: I count at every stop. Two: if you get lost, stand still; I'm easy to find. Three: nobody climbs anything." He looks, without malice, at [[ed|the boy in the battered hat]].`),
  T("ed", `"Not even a little bit?"`), T("tavita", `"Not even a little bit, Venture."`),
  T("tavita", `"Somebody from Rare Hall has been telling people the Commons get the shortest guide on the island." He ducks, very slightly, under nothing at all. "Let's prove them right."`),
  N("Nobody laughs for a second, and then [[nathan|the spiky-haired boy]] does, very loudly, and then everybody does."),
  LEARN("tavita_x_tour_guide", "tavita_x_counts_once"),
  ARRIVE(IX.fountain),
  ARRIVED(), DROP(["sebastian"].concat(TOWER)), WHEN((s) => !RHW(s), DROP(["pilar"].concat(RARE))),
  { time: 3 },
  // Rundgang über den Quad: Tavita führt die Gruppe zu jedem Gebäude (VISIT: Gang als Zwischenszene, der Text läuft dabei weiter;
  // ARRIVED wartet), im Uhrzeigersinn um das Becken und zurück zum Brunnen, wo Rare Hall noch zählt (Nordblick, or_umbra).
  VISIT([26, 27], [27, 29]),
  N("Tavita sets off across the gravel without a word, and the gray collars trail after him in a loose comet, all the way to the foot of the clock tower."),
  ARRIVED(),
  T("tavita", `"Look up." He points at the clock tower.`),
  CAM([24, 21]),
  N("The clock tower: white, square, four white faces ringed with the twelve card symbols where the numbers ought to be. A green bell hangs in the open belfry at the top."),
  T("tavita", `"That bell runs your day. Morning, Midday, Afternoon, Evening. You'll stop hearing it in a week and still know what time it is."`),
  T("tavita", `"Mr. Grieve sets it. It runs two minutes fast. Nobody has ever asked him to fix it, so it isn't broken. The stair up is his, too. Ask him nicely and he opens it. Don't ask him at all and he doesn't."`), LEARN("silas_x_bell_fast"),
  BACK(),
  T("tavita", `"Under it, the board. You've met." The split-flap ladder board stands at the foot of the tower, a hundred and forty-four names, clattering now and then as somebody somewhere wins. "Every ranked result that's stamped ends up there. Unstamped, it didn't happen."`),
  VISIT([16, 14], [18, 16]),
  N("Then north-west over the lawn, to the steps of the Lecture Hall."),
  ARRIVED(),
  T("tavita", `"Lecture Hall. Mornings and middays, Monday to Friday, that's you from tomorrow. Open for self-study in the afternoons. Locked at night."`),
  CAM([15, 11]),
  T("tavita", `"Nine fire exits, if anybody asks."`),
  T("leona", `"Eleven," says a mild voice. It's [[leona|the girl with the satchel]], counting doors along the side of the building with one finger.`),
  T("tavita", `"The plan says nine."`), T("leona", `"Then the plan is older than the building."`),
  N("Tavita looks at the building for a moment, as if it had been caught out. He writes something in the margin of his list."),
  LEARN("leona_x_fire_exits"),
  BACK(),
  { scene: "or_s_library" },
  VISIT([56, 18], [54, 20]),
  N("Out of the library and east along the top of the Quad, to a long low building with its shutters half down."),
  ARRIVED(),
  T("tavita", `"Seminar rooms. Small classes. Small rooms. Nowhere to hide."`),
  VISIT([61, 33], [59, 35]),
  N("Down the east side, to a tall building with a balcony on the top floor."),
  ARRIVED(),
  T("tavita", `"Chancellor's office. Top of that building. By appointment, through her secretary. You don't want one." A pause. "Her balcony lamp's the last light on campus most nights. If it's still on, she's still working. So walk quietly past."`),
  VISIT([48, 45], [45, 46]),
  N("Round the bottom of the Quad, toward a chimney and a smell of onions."),
  ARRIVED(),
  T("tavita", `"The Mess. You'll find it on your own at twelve-thirty. Everybody does."`),
  VISIT([18, 43], [21, 43]),
  N("West along the south path, to the little building with the red roof in the far corner."),
  ARRIVED(),
  T("tavita", `"Council chamber. Petitions at noon, weekdays. Sessions Monday and Thursday at two. Anybody can come."`),
  T("tavita", `A pause. "Nobody comes."`),
  T("hedda", `"I'll come." [[hedda|A tiny girl with green hair]] has her hand up. "With a petition. Who decided the statue? Was there a vote? There should have been a vote."`),
  T("tavita", `"Before my time." Gravely. "Write it down. Bring it at noon."`), N("She writes it down. Then she underlines it, twice."),
  VISIT([15, 31], [18, 32]),
  N("Up the west side, under the windows of a long building where somebody is typing very fast."),
  ARRIVED(),
  T("tavita", `"Faculty Wing. Office hours two till five on weekdays. Any other time, don't. Bring your question written down; they like that."`),
  T("livvie", `[[livvie|The girl with the clipboard]] writes: FACULTY 2–5. She underlines it. "Free tutoring," she says, to nobody. "That's free tutoring."`),
  VISIT([35, 31], [35, 34]),
  N("And back across the Quad to the fountain, where the bronze Chuck Kaboom is still flinging cards at nobody in particular."),
  ARRIVED(),
  { time: 3 },
  // Umbra House (arc1_umbra.md, Beat N „Nordblick“): die Kamera geht nach Norden, über das Bibliotheksdach hinweg auf den Kamm
  { scene: "or_umbra" },
  T("tavita", `"Right. Job board and the store, down by the gate. Down the avenue. Stay together."`),
  DONE(IX.fountain)
] });

// Umbra House vom Quad aus: Beat N „Nordblick“ (scratchpad arc1_umbra.md, Abschnitt 3.1). Kein Grusel, keine Details am Haus
// (die kommen an Tag 4 vor Ort), kein Name Hale in Verbindung mit dem Haus; Tavita entkräftet das Gerücht ausdrücklich.
// Teobalt und Noor nur, wenn Rare Hall noch am Becken steht (ort_rh_wait). Flags: or_umbra_seen, or_inya_green_door, Var or_umbra_pick.
scene("or_umbra", { steps: [
  { flag: "or_umbra_seen" },
  T("tavita", `"Last thing on the Quad. Turn round. North." He turns the whole group round on the gravel like a slow ship, one arm out, until all eighteen of you are facing the library roof.`),
  LOOK("umbra", [36, 47], [22, 15]),
  N("Over the library roof the ground climbs into pine, then into jungle, and on the ridge, small and dark against the green, sits a three-story house with a slate roof."),
  N("Half of it is caged in scaffolding. Something up there catches the sun and flashes, the way a window does when somebody opens it."),
  T("tavita", `"Umbra House. The fourth house. Shut nine years; they've been doing it up since the summer." He lets that sit. "Building site. Keep off."`),
  LEARN("tavita_x_umbra"),
  T("nathan", `"UMBRA? Like the RARITY? The black border? The one nobody ever pulls?"`),
  LOOKBACK(),
  T("tomi", `[[tomi|The boy in the yellow bandana]], a sideways look, a thumb on his notebook: "Fifteen in ten thousand, my friend. Rarest border in the game."`),
  WHEN(RHW, CAM("teobalt")),
  WHEN(RHW, T("teobalt", `Across the basin [[teobalt|a boy with a clipboard]] taps it with his pencil. "Commons. Rare Hall. Spectral Tower." Three taps. "Somebody named the houses up the rarity table." A fourth tap, harder. "And then closed the top one."`)),
  WHEN(RHW, T("teobalt", `A fifth tap. "And now they're opening it again, and nobody has said for whom."`)),
  WHEN(RHW, LEARN("teobalt_x_rarity_houses")),
  WHEN(RHW, N("He writes something down. From the look of it, it is going on a list.")),
  BACK(),
  T("ed", `"Why was it shut?" [[ed|The boy in the battered hat]] has gone up on his toes, the way a dog goes up at a door.`),
  T("tavita", `"Structural damage, the old notice said. Now there's a fence round it, scaffolding up it and workmen all over it, and Mr. Grieve has the only key to the gate. He doesn't like the padlock rattled."`),
  LEARN("silas_dislike_6", "ed_4"),
  T("nathan", (s) => `He turns to you and whispers, far too loudly: "Tomi said at breakfast a whole class went up there and never came DOWN."` + (HALL_NONE(s) ? ` A beat. "The Chancellor said it TOO. Keep off. In the hall. You missed the hall."` : ``)),
  LEARN("nathan_x_haunted_theory"),
  T("tomi", `Innocent: "I said that's what people SAY. I charged for the second half."`),
  T("tavita", `Calm: "It was shut before I came, bro. Ask around and you'll get nine stories." A shrug the size of a small car. "That's how you know nobody knows."`),
  T("baylee", `[[baylee|The very tall boy in the straw hat]] is looking north from under his brim. He speaks to the roof, not to anybody here. "Roof's straight."`),
  T("nathan", `"What?"`),
  T("baylee", `"Ridge of it. Straight as wire." A long pause. "Damage sags."`),
  LEARN("baylee_x_roof_straight"),
  WHEN(RHW, CAM("noor")),
  WHEN(RHW, N("[[noor|A girl with a rulebook]] at the rim of the basin has her own blue Charter booklet open at the back, at a little map.")),
  WHEN(RHW, N("She tilts it to the light.")),
  WHEN(RHW, T("noor", `"Umbra House has a line through it here. Every other change in these notes has a date beside it." A pause. "That line does not."`)),
  WHEN(RHW, LEARN("noor_x_undated_line")),
  WHEN(RHW, T("pilar", `From behind the fountain, a clipboard waving: "NOOR! Teobalt! Rare Hall! Lovely! We're LEAVING!"`)),
  WHEN(RHW, GOING((c) => CROWD_GO(c, ["pilar"].concat(RARE), [35, 15], [35, 17]))),
  WHEN(RHW, N("Noor closes the booklet without hurrying. The boy with the clipboard follows her, still writing, and the blue collars stream off north toward the library steps.")),
  BACK(),
  T("inya", `[[inya|The girl with the bunny clip]], quietly, to nobody: "The door used to be green."`),
  { flag: "or_inya_green_door" },
  T("nathan", `"USED to?"`),
  T("inya", `A beat too late: "...In the brochure." She is already looking at the arcade.`),
  LEARN("inya_x_green_door"),
  T("tomi", `Tomi smells business. "Book's open. First of our lot through that fence..."`),
  T("ed", `"ME."`), T("tomi", `"...Ed, evens."`), T("ed", `"Only EVENS?"`),
  T("tavita", `"Book's shut, Tomi."`), T("tomi", `"Book's shut." It is not.`),
  LEARN("tomi_x_umbra_book"),
  { choice: [
    { text: "\"Who's it being done up for?\"", steps: [ME(`"Who's it being done up for?"`), { set: { or_umbra_pick: "ask" } },
      T("tavita", `"Nobody's said. Not to the council, not to me." He doesn't look at the ridge again. "When they want us to know, there'll be a notice. Read the notices."`), AFF("tavita", 1, "Asked straight")] },
    { text: "\"We could just look from the fence.\" (Back Ed up.)", steps: [ME(`"We could just look from the fence."`), { set: { or_umbra_pick: "fence" } },
      T("ed", `"THANK you."`), AFF("ed", 1, "Backed him up"),
      T("tavita", `He looks at you for a long, mild moment. "First one's free, bro." That's all. Somehow it is plenty.`), LEARN("tavita_habit", "tavita_2"),
      AFF("tavita", -1, "Egged Ed on"), { run: (s) => { s.flags.ort_free_used = true; } }] },
    { text: "\"Why shut the rarest house for nine years, and open it now?\"", when: RHW, steps: [ME(`"Why shut the rarest house for nine years, and open it now?"`), { set: { or_umbra_pick: "rarity" } },
      T("tavita", `"Ask the Chancellor. Bring a good reason." A pause. "Bring two."`),
      T("nathan", `Delighted: "She's got a WHOLE position on it."`)] },
    { text: "Say nothing. Watch the house.", steps: [{ set: { or_umbra_pick: "watch" } },
      TH("A house nobody has lived in for nine years, shut for damage, and the roofline looks ruled. Somebody is paying a lot of money to mend a thing that doesn't look broken."),
      N("Beside you [[leona|a girl with a satchel]] is looking north too, with the same expression."), LEARN("rowan_x_watched_umbra")] } ] },
  { time: 4 }
] });

// ── 11:15 Arkade: Campus Store, Job Board, Postschalter ──
scene("or_s_arcade", { steps: [
  GO(IX.arcade),
  N("Tavita leads the eighteen of you, give or take Hale, out of the Quad by the south path and down the palm avenue. Nobody overtakes him. Nobody could."),
  T("nathan", `"Every building here has a NAME. Back home the buildings are called 'the chippy' and 'the other chippy'."`),
  N("Under the arch of the main gate, two towers of black stone and a fan of colored-glass cards overhead. \"Gate's later,\" says Tavita, without slowing. \"Shopping first.\""),
  ARRIVED(), ARRIVE(IX.arcade), DROP(["pilar"].concat(RARE)),
  VISIT([53, 18], [54, 21]), ARRIVED(),
  N("An arcade of white arches runs along the front of the Campus Store. In the window: sleeves by the thousand, plain deck boxes, notebooks, sunscreen, instant noodles, current boosters at list price. A sign agrees with everything Tavita is about to say: NO SINGLES · TRY TOWN."),
  T("tavita", `"Store. Eight till eight, Monday to Saturday, shut Sundays. Run by a rota of upper-years who'd rather be somewhere else. Sleeves, deck boxes, sunscreen, noodles, boosters at list. No singles. For singles you go to town."`),
  T("cati", `"Mail window at the back!" [[cati|A girl with a mail satchel]] leans out of a hatch at the side, curls bouncing. "Ferry's Wednesdays and Saturdays. I carry the sack up myself. Want it on tomorrow's boat? In my box by tonight. After supper it waits till Saturday."`),
  LEARN("cati_1", "cati_x_mail_deadline"),
  T("tavita", `"Letters home go through Cati. Parcels from home come through Cati. Be nice to Cati."`),
  VISIT([57, 30], [55, 31]),
  N("At the end of the arcade, in a deep alcove tiled in blue and white, a cork wall three meters wide bristles with slips of colored paper. Tear-off tabs flutter in the draft. Beside it, glass cases: exam schedules, event rosters, results."),
  ARRIVED(),
  T("tavita", `"Job board. Yellow slips are campus jobs, green is town, red means somebody's in trouble. New slips go up Monday mornings, after the stipend. First come, first paid."`),
  T("imara", `[[imara|A girl with a ledger]], round glasses, a council sash, looks up from a slip she is initialing. "And pay is counted out at my table. Bring the slip signed, or bring nothing."`),
  LEARN("imara_1", "imara_x_pay_table"),
  BACK(),
  // sie liest die Wand: also steht sie davor (Spielgestalter 8.12.2026)
  GOING((c) => c.walk([{ id: "livvie", to: [48, 32], face: "N" }])), ARRIVED(),
  N("[[livvie|The girl with the clipboard]] is already reading the wall in rows, lips moving. She writes her name on three sheets in a row, then on a fourth, smaller."),
  T("tomi", `"She'll be on every sheet by Friday," says [[tomi|the boy in the yellow bandana]], admiringly.`), LEARN("livvie_1"),
  TH("Paid slips. Money for hours. I've got less of one than the other, so that's the kind of wall I need."),
  T("tomi", `Low, at your elbow: "Book's open. Somebody from our lot goes missing before lunch: evens. Ten coins gets you ten."`),
  { choice: [
    { text: "\"Ten on 'somebody'.\"", when: (s) => (s.coins || 0) >= 10, steps: [ME(`"Ten on 'somebody'."`), { coins: -10 }, { set: { ort_bet: "some" } },
      T("tomi", `"A man of the world." The coins vanish. You never see where.`), LEARN("tomi_x_tour_book")] },
    { text: "\"Ten on 'nobody'.\"", when: (s) => (s.coins || 0) >= 10, steps: [ME(`"Ten on 'nobody'."`), { coins: -10 }, { set: { ort_bet: "none" } },
      T("tomi", `"An optimist. I love optimists. They pay for my shoes."`), N("His eyes flick, very briefly, toward [[ed|the boy in the battered hat]]."), LEARN("tomi_x_tour_book")] },
    { text: "\"I'm not betting on my own year.\"", steps: [ME(`"I'm not betting on my own year."`), T("tomi", `"Very noble. Very poor." He shrugs. "Book stays open."`)] },
    { text: "Read the yellow slips instead.", steps: [CAM([57, 27]), N("MAIL SORTING · FERRY DAYS · ASK C. AT THE WINDOW. KITCHEN HAND · THE COMMONS · ASK MAMA. STAGE CREW · ASK G. VILLALUZ. Someone has added: CAT SITTER?? in pencil."),
      NOTE("cati", "Mail sorting on ferry days is a paid job on the board; ask her at the mail window."), BACK()] } ] },
  T("tavita", `He counts. His lips move. "...sixteen, seventeen. Good. That's the morning."`),
  { time: 4 },
  DONE(IX.arcade)
] });

// ── 11:29 Bibliothek (Tutor Desk, Card Archive) ──
// Teil der ersten Quad-Runde (aus or_s_fountain nach der Lecture Hall aufgerufen), keine eigene Station mehr
scene("or_s_library", { steps: [
  VISIT(ST[IX.library].tav, ST[IX.library].around),
  N("Then east along the top of the Quad to the library steps. The doors stand open on a cool dark."),
  ARRIVED(),
  ARRIVE(IX.library),
  INSIDE("library"),
  N("Inside, the air is cool and papery. Three galleries of dark shelving stand round a well of light; green lamps on long tables; rolling ladders on brass rails."),
  N("Half the shelves hold books. The other half hold binders: every card ever printed, sleeved nine to a page, cataloged by set."),
  T("tavita", `Very quietly, which for him is still quite loud: "Library. Eight in the morning till ten at night. Later in exam weeks. Talk like this, or she'll make you."`),
  T("shirin", `"I will." [[shirin|A girl at the tutor desk]], gold glasses pushed up into a mass of curls, doesn't stop writing. "Shirin. Tutor desk, ground floor, middays and afternoons."`),
  MET("shirin", "Shirin Daneshvar"),
  T("shirin", `"I match you to a tutor, I book you a carrel, I run the study groups before midterms. Struggling? Come before you fail, not after. After is boring for everybody."`),
  LEARN("shirin_1", "shirin_x_library_hours"),
  T("tavita", `"Rule decks and set guides on the ground floor. Old tournament reports on the first gallery, by year. Card binders on the second. You can read anything you can reach. Put it back where it lives."`),
  T("tavita", `He points up, to the third gallery, where a steel door sits between two shelves. "Card Archive. Staff take people in. You go in with written permission, or you don't go in."`),
  N("[[leona|The girl with the satchel]] looks at the steel door a good while longer than anyone else. So, for a second, does [[inya|the girl with the bunny clip]]; then she looks away as if it had cost her something."),
  T("nathan", `"THIS IS SO MANY C—" [[nathan|The spiky-haired boy]] gets as far as that.`),
  N("Every head in the reading room comes up. [[shirin|Shirin]] puts her pen down."),
  { choice: [
    { text: "Elbow Nathan.", steps: [N("You put an elbow in his ribs. He folds round it like a deckchair."),
      T("nathan", `In a whisper you could hear in the Mess: "Sorry! Sorry. So many cards."`), N("[[shirin|Shirin]] picks her pen up again. A very small nod in your direction."), AFF("shirin", 1, "Kept the library quiet")] },
    { text: "\"Let him. It IS a lot of cards.\"", steps: [ME(`"Let him. It IS a lot of cards."`), T("nathan", `"RIGHT?"`), AFF("nathan", 1, "Agreed with him"),
      N("[[shirin|Shirin]] looks at the two of you over her glasses the way a tide looks at a sandcastle."), AFF("shirin", -1, "Encouraged the noise")] },
    { text: "Ask Shirin, quietly, how anyone gets into the Archive.", steps: [ME(`Quietly: "How does anyone get into the Archive?"`),
      T("shirin", `"Written permission from staff. Supervised. Gloves." She doesn't look up. "And no, I can't get you in. Everybody asks. You were polite about it; that's new."`),
      LEARN("shirin_x_archive_rule"), AFF("shirin", 1, "Asked politely")] } ] },
  T("dmitri", "[[dmitri|The boy under the blanket]] has sunk into a reading chair by the window. His eyes are closed. \"I am reading,\" he says, \"with the inside.\""),
  T("fiona", `[[fiona|The pale girl in black lace]], very low: "The library has a pleasant silence. Like a good front parlor at home." She does not say what kind of home has a front parlor that silent.`),
  TH("A whole wall of old tournament reports. Every deck anybody ever won with, written down. I could live in here."),
  T("tavita", `He counts with his finger, without a sound. Then, aloud, but only just: "Out. Quietly."`),
  { time: 4 },
  { run: (s) => setLoc(s, "quad") },                                 // wieder auf dem Quad (ARRIVE hat den Ort auf die Bibliothek gestellt)
  OUTSIDE()
] });

// ── 12:05 Great Arena von außen (Viktor stößt dazu, die Tower-Gruppe kreuzt) ──
scene("or_s_arena", { steps: [
  GO(IX.arena),
  WALKING(N("On, west, down a path between palms that opens without warning onto the biggest building on the island.")),
  ARRIVED(), ARRIVE(IX.arena),
  CAM([35, 26]),
  N("The Great Arena fills the sky: a white drum of a building, ringed with flags, four thousand seats under a ribbed glass roof. In the middle, a single raised duel stage, like an altar."),
  T("tavita", `"Great Arena. Events, finals, and the Battle Team. When a match is on in there, the Heroes stand up out of the table three stories tall. You'll see it. Everybody sees it the first time with their mouth open."`),
  BACK(),
  T("maisie", `[[maisie|The girl in welding goggles]] has stopped dead on the path. "Three STORIES? Off one table?" She looks at the great white drum the way other people look at cathedrals. "You'd want a proper plant under that, love. Cables thick as your leg. I'd give my left boot to hear it run."`),
  T("tavita", `"Stands open at three. Keep the boot."`),
  CAM([35, 39]),
  N("Long banners hang down the front. The doors are chained. In the glass case by the doors: BATTLE TEAM PRACTICE · WEEKDAYS 3–6 PM · STANDS OPEN DURING PRACTICE · NO FLASH. Chalked underneath: FIRST PRACTICE OF TERM · TODAY."),
  T("tavita", `"Weekdays, three till six, the Team trains, and the stands are open. Sit quiet, clap after, not during. First practice of term is today. The stage and the lights are Gani Villaluz's, second year, Rare; Professor Helical signs for them, Gani runs them. The scorer's table in the afternoons is Zeynep's. You'll meet her in a minute."`),
  LEARN("rox_x_arena_practice"),
  BACK(),
  // Viktor kommt vom Osten her (vom Leuchtturm, über den Quad)
  ADD([["viktor", ["campus_west", 69, 30]]]),
  CAM("viktor"),
  GOING((c) => c.walk([{ id: "viktor", to: [39, 46] }])),
  N("[[viktor|A man with a compass]] comes down the east path from the direction of the Quad, and of the lighthouse far beyond it, unhurried, and stops at the back of the group as if he had always been there."),
  ARRIVED(), BACK(),
  T("tavita", `"Hale."`), T("viktor", `"Present."`), T("tavita", `"Since when?"`), T("viktor", `"Since now."`),
  N("Tavita writes something in the margin of his list. Whatever it is, it is short. \"Eighteen,\" he says."), LEARN("viktor_x_skipped_hall"),
  { run: (s) => { s.flags.ort_viktor = true; } },
  // Beat A „Licht vom Leuchtturm“ (arc1_umbra.md 3.2)
  GOING((c) => c.walk([{ id: "ed", to: [38, 46] }], { speed: 3 })),
  T("ed", `[[ed|The boy in the battered hat]] is there before anybody else. "VIKTOR. There's a CLOSED HOUSE. On a RIDGE. Mr. Grieve's got the ONLY KEY."`),
  ARRIVED(),
  T("viktor", `"I know." He doesn't look north. "You can see it from the light."`), LEARN("viktor_x_saw_from_light"),
  T("ed", `"You went up the LIGHTHOUSE? Without me?"`),
  T("viktor", `"Round it. The door's locked." A pause. "The keeper's on the Quad till ten. Every morning."`),
  { choice: [
    { text: "\"You went when you knew he'd be away.\"", steps: [ME(`"You went when you knew he'd be away."`),
      N("He looks at you properly, for about as long as it takes to take a bearing."), T("viktor", `"Mm."`),
      AFF("viktor", 1, "Noticed the timing"), { flag: "or_viktor_keeper" }, LEARN("viktor_x_keeper_schedule")] },
    { text: "\"Was the view worth missing the Charter?\"", steps: [ME(`"Was the view worth missing the Charter?"`),
      T("viktor", `"I'll sign it." A pause. "I read it on the gate on my way down."`)] },
    { text: "Say nothing.", steps: [T("ed", `Answering for everybody: "He NEVER takes me."`), T("viktor", `"That's the idea."`)] } ] },

  // die Tower-Gruppe kommt um die Rundung
  CROWD("sebastian", TOWER, "campus_west", [8, 43]),
  GOING((c) => CROWD_GO(c, ["sebastian"].concat(TOWER), [29, 42], [28, 44])),
  N("Round the curve of the arena comes a knot of white collars behind the silver star pin."),
  ARRIVED(),
  T("sebastian", `"...the Tower keeps its own box, by invitation, of course. The captain's portrait hangs in our atrium. Also by invitation, I'm afraid." He sees you. "Tavi. Still walking them the long way?"`),
  T("tavita", `"Same walk for everybody, Sebastian." Pleasant. Final.`), LEARN("sebastian_x_by_invitation"),
  N("[[freddie|A girl with goggles pushed up on her head]] holds up four fingers at you, then a fifth, and mouths: by invitation."),
  N("[[gideon|A boy in white gloves]] considers [[inya|the girl with the bunny clip]] the way one considers a stain."),
  T("gideon", `"Gray collars sit in the upper tier, I believe. Nearer the weather."`),
  { choice: [
    { text: "\"Best view of the stage is from the top. Ask anyone who's paid for a ticket.\"", steps: [ME(`"Best view of the stage is from the top. Ask anyone who's ever paid for a ticket."`),
      T("inya", `"Ha." Short, delighted. "He's right, you know."`), AFF("inya", 1, "Stood up for her"), LEARN("inya_like_7"),
      T("gideon", `"How lovely for you both." He doesn't look at you again. That, it turns out, is what he does instead of losing.`), AFF("gideon", -1, "Answered for her"), { flag: "or_arena_answered" }] },
    { text: "Leave it to Inya.", steps: [T("inya", `"Come down to the Terraces after two and say it at a table." Bright, quick, not angry yet. "Or don't. Then I'll know."`), LEARN("inya_x_never_backs_down"),
      T("gideon", `"Ranked counts from today, I'm told. Within twenty places." A small smile. "I'm not within twenty places of you."`)] },
    { text: "Glance at Tobias.", steps: [N("[[tobias|The black-haired boy with the broken nose]] hasn't moved, but he has somehow become slightly bigger."),
      T("tobias", `Level: "Top tier's where you can see who's bent."`), N("[[gideon|The boy in white gloves]] decides the tour is moving on, and moves with it."), AFF("tobias", 1, "Let him say it")] } ] },
  T("branden", `"Is Lilia Mann in there? Does she practice today? Does she come?" [[branden|The flame-haired kid]] has his face against the glass case.`),
  T("tavita", `"Not for three weeks, little man. She's off the island. A tournament, then the league tour."`), T("sebastian", `"Her chair is kept," says Sebastian, and takes his white collars away along the front of the arena.`), LEARN("lilia_x_abroad_orientation"),
  GOING((c) => CROWD_GO(c, ["sebastian"].concat(TOWER), [62, 43], [62, 45])),
  // Ed auf dem Sims
  FX((c) => c.walk([{ id: "ed", to: [31, 40] }])),
  FX((c) => { c.place([{ id: "ed", at: [31, 37], over: true }]); return c.cam("ed"); }),
  N("And then [[ed|the boy in the battered hat]] is gone. A moment later he is halfway up the outside of the arena wall, on the ledge under the banners, waving."),
  T("ed", `"You can see the SEA from here!"`),
  FX((c) => c.walk([{ id: "tavita", to: [31, 40] }])),
  FX((c) => { c.place([{ id: "ed", at: [32, 40], over: false }]); }),
  N("Tavita walks over without hurrying, reaches up, takes him by the belt and lifts him down like a suitcase. \"Thank you!\" Ed says, and means it."), LEARN("ed_x_arena_ledge"),
  T("tavita", `"Rule three, Venture." Mild as milk. "That's one."`),
  ARRIVED(), DROP(["sebastian"].concat(TOWER)), BACK(),
  WHEN((s) => !!V(s, "ort_bet") && V(s, "ort_bet") !== "paid", { scene: "or_bet_settle" }),
  { time: 3 },
  T("tavita", `"Domes. Then the Terraces. Then food. Hale, walk where I can see you."`),
  DONE(IX.arena)
] });

// Tomis Buch: „jemand aus den Commons geht vor dem Mittag verloren“ (Ed ist auf den Sims gestiegen: das zählt für Tomi)
scene("or_bet_settle", { steps: [
  { when: (s) => V(s, "ort_bet") === "none", jump: "lost" },
  T("tomi", `"Somebody went missing before lunch. Up a wall counts." Ten coins and ten more appear in your palm. "Pleasure doing business. Tell your friends."`), { coins: 20 }, { set: { ort_bet: "paid" } }, { end: true },
  { label: "lost" },
  T("tomi", `"Somebody went missing before lunch. Up a wall counts." He spreads his hands. "Ed. It's always Ed. I'd tell you I'm sorry, but I'd be lying, and I don't lie to customers."`), { set: { ort_bet: "paid" } }
] });

// ── 12:14 Trial Domes ──
scene("or_s_domes", { steps: [
  GO(IX.domes),
  N("Along the front of the arena to the white domes, half sunk in the lawn like golf balls, each with a brass number over the door."),
  ARRIVED(), ARRIVE(IX.domes),
  CAM([8, 44]),
  T("tavita", `"Trial Domes. Four of them; two you can see from here, the others are round the back. Ranked games, exams, practicums. Open from morning to evening. You book a table with the registrar; at midday she sits in here."`),
  BACK(),
  N("Tavita holds the door of Dome 1 open with one hand. Eighteen first-years duck under his arm."),
  INSIDE("trial_dome"),
  N("Inside, ten holo-tables stand in two rows of five under a lattice of projectors, each with a judge's chair and a score clock, and two rows of benches for witnesses run along the curved wall. It smells of ozone and floor polish."),
  T("zeynep", `[[zeynep|The girl with the stamp]] doesn't look up from her black ledger. "Results are signed here and stamped. Or they did not happen."`), LEARN("zeynep_1"),
  T("tavita", `"Zeynep. Registrar. Your rank lives in her book. The board out on the Quad just copies it."`),
  N("By the back wall [[helical|a gaunt man in a lab coat]] is checking a projector with a small light. [[maisie|The girl in welding goggles]] is already on her knees by a grate in the floor, looking down it."),
  T("maisie", `"There's a whole plant under here, love! Look at it! Cables thick as your arm!"`),
  T("helical", `"Forgive me." Quiet, courteous, tired. "That grate is not on the tour, Miss Voltage." "No, sir." She stays exactly where she is. "There is a plant. It stays under there."`),
  LEARN("maisie_x_plant_grate"), MET("helical", "Prof. Helical"),
  { choice: [
    { text: "Kneel down next to Maisie and look.", steps: [N("Below the grate, in a blue half-dark, cables run like roots between humming cabinets. Something down there ticks, slowly."),
      T("maisie", `"See? It hums. It hums flat, mind." Delighted to have company.`), AFF("maisie", 1, "Looked with her"),
      T("helical", `A sigh. "Magic lanterns with good manners. That's all they are." He says it to the grate, not to you.`), LEARN("helical_2")] },
    { text: "Ask Zeynep how booking works.", steps: [ME(`"How does booking work?"`),
      T("zeynep", `"Name, opponent, time. Twenty places either way on the ladder. I write it in, I stamp it out." A pause. "You asked before you needed to. Good."`), LEARN("zeynep_x_booking"), AFF("zeynep", 1, "Asked properly")] },
    { text: "Ask the professor what's down there.", steps: [ME(`"What's down there, sir?"`),
      T("helical", `"Projectors, cable, cooling, and a great deal of patience, mostly mine." A tired half-smile. "Magic lanterns with good manners. Thank you for asking instead of looking."`), LEARN("helical_2"), AFF("helical", 1, "Asked instead of looking")] } ] },
  T("tavita", `"Table Practicum's in here from tomorrow. Some of you have it Wednesday at eleven-thirty. Check your sheet."`),
  T("freya", "[[freya|The tall girl with the pale braid]] has sat down on the witness bench and stretched out her legs. \"Comfortable,\" she says, like a verdict."),
  { time: 4 },
  T("tavita", `"Terraces. Then food. I can hear some of you thinking about food."`),
  DONE(IX.domes)
] });

// ── 12:23 Duel Terraces ──
scene("or_s_terraces", { steps: [
  GO(IX.terraces),
  N("Out past the domes, and the ground drops away to the south: broad stone steps going down the hillside toward the sea, every level set with tables under striped awnings."),
  ARRIVED(), ARRIVE(IX.terraces),
  CAM([57, 50]),
  N("The Duel Terraces step down the hill like a paddy field. Small flat holograms flicker on half the tables, no bigger than chess pieces. A chalkboard on each level lists who is waiting for a game."),
  T("tavita", `"Duel Terraces. Open air, always open, busiest in the afternoon. This is where ranked actually gets played. Domes are for show and for exams. Here you just sit down and say 'game?'."`),
  T("tavita", `"Evenings the registrar's table is down at the foot of the steps. Stamped, or it didn't happen. You heard her."`),
  BACK(),
  GOING((c) => c.walk([{ id: "rana", to: [58, 49] }])),
  N("[[rana|The scowling girl with the red bows]] walks away from the group to an empty table on the second level and sits down at it, both hands flat on the top. Nobody follows her."),
  T("inya", `"Two o'clock." [[inya|The girl with the bunny clip]] is looking at the chalkboards like a menu. "The minute the tour's done, I'm here."`),
  T("hedda", `"We've got a whole second half first!"`), T("inya", `"I know. I'm being patient. Look at me being patient."`),
  ARRIVED(),
  { choice: [
    { text: "Go and sit across from Rana, and say nothing.", steps: [FX((c) => c.walk([{ id: "rowan", to: [58, 48] }])), N("You sit. She looks at you. \"Don't,\" she says."), N("You don't. The awning snaps in the wind. After a while her hands come off the table."),
      T("rana", `"These are better before anybody's played on them." Barely audible. Then, normal: "Go away now."`), AFF("rana", 1, "Sat and said nothing"), LEARN("rana_x_unplayed_tables")] },
    { text: "\"I'll find you after two, Inya.\"", steps: [ME(`"I'll find you after two, Inya."`), T("inya", `"Find me? I'll be first in the queue."`), AFF("inya", 1, "Up for it"), { flag: "or_inya_after_two" }] },
    { text: "Look at the sea.", steps: [CAM([57, 51]), TH("Below the tables, the sea. Above, the white domes. Somewhere in between, a hundred people about to find out where they stand."), BACK()] } ] },
  { time: 4 },
  T("tavita", `"Food. The Mess. Twelve-thirty. Walk, don't run; it's free, it'll still be there."`),
  DONE(IX.terraces)
] });

// ═══════════ Mittagessen (Mess) ═══════════
scene("or_s_lunch", { steps: [
  GO(LUNCH),
  N("East, back across the Quad to the Mess. Half the island seems to be going the same way."),
  T("dmitri", `[[dmitri|The boy under the blanket]], walking with his eyes half shut: "Walking is sleeping with steps."`),
  ARRIVED(),
  N("Blue collars from the north, white collars from the east, gray from the west: all three tours arrive at the Mess door within a minute of each other, as if somebody had planned it. Somebody had. Her clipboard says so."),
  ARRIVED(),
  ARRIVE(LUNCH),
  INSIDE("cafeteria"), DROP(["pilar", "sebastian"].concat(RARE, TOWER)),
  { scene: "or_lunch" },
  { scene: "or_t2_start" },
  DONE(LUNCH)
] });

const ATE = { run: (s) => { s.flags.or_lunch_done = true; } };
const TABLE = (key, scn) => ({ run: (s) => { s.vars.or_lunch_table = key; }, scene: scn });
scene("or_lunch", { background: "cafeteria", steps: [
  { run: (s) => { s.minutes = Math.max(s.minutes, 750); setLoc(s, "cafeteria"); } },
  { when: (s) => F(s, "or_tour_started"), jump: "with" },
  N("The Mess is as loud as a railway station. Every first-year on the island is in here, and the three guides, and the serving line steams with rice and fish and something the board calls CHEF'S GAMBLE."),
  { jump: "hall" },
  { label: "with" },
  N("The Mess is as loud as a railway station: a vaulted hall of long tables under hanging dorm banners. Tavita steers the gray collars in through the doors and into the end of the serving line like a tugboat bringing in a ferry."),
  T("tavita", `"Mess. Breakfast in the morning, lunch at midday, dinner in the evening. Rare and Tower have it in their fees. We pay four a tray, or eat at Mama's for nothing. Today's on the council."`),
  { label: "hall" },
  N("A card at the till says ORIENTATION LUNCH · COURTESY OF THE STUDENT COUNCIL. Nobody pays. Several people take two puddings and look over their shoulders."),
  N("Seating is by collar, unofficially: white collars on the raised end, blue in the middle, gray by the doors. Today nobody enforces it. Today you've got a tray and a choice."),
  { prompt: "Where do you sit?", choice: [
    { text: "With [[nathan|the spiky-haired boy]] and [[baylee|the tall boy in the straw hat]], at the end by the doors.", steps: [TABLE("nathan", "or_lt_nathan")] },
    { text: "With bungalows 2 and 3: [[inya|the girl with the bunny clip]], [[livvie|the girl with the clipboard]], [[hedda|the girl with green hair]]…", steps: [TABLE("bungalows", "or_lt_bungalows")] },
    { text: "With [[fiona|the girl in black lace]], [[leona|the girl with the satchel]] and [[maisie|the girl in goggles]]; Tavita's at that end.", steps: [TABLE("b4", "or_lt_b4")] },
    { text: "Take the empty seat at the Rare Hall table.", steps: [TABLE("rare", "or_lt_rare")] },
    { text: "Carry your tray up to the Tower end.", steps: [TABLE("tower", "or_lt_tower")] } ] },
  ATE,
  { time: 6 },
  N("The fish is good. The noise is enormous. Somewhere above it all the clock tower bell rings one, and nobody hears it but you."),
  { when: (s) => F(s, "or_tour_started"), run: (s) => { s.minutes = Math.max(s.minutes, T2); } }
] });

scene("or_lt_nathan", { steps: [
  N("[[nathan|The spiky-haired boy]] makes room on the bench by shoving [[ed|the boy in the battered hat]] one seat along, who shoves [[tobias|the boy with the broken nose]], who doesn't move."),
  T("nathan", `"Rowan! What did you think of Tavita? He's a DOOR! He's a door that talks! I love him!"`),
  { choice: [
    { text: "\"He's a door I'd want on my side.\"", steps: [ME(`"He's a door I'd want on my side."`), T("nathan", `"RIGHT? I'm going to get a slip off him one day, just to say I did."`), AFF("nathan", 1, "Agreed about Tavita")] },
    { text: "\"Keep it down, he's right there.\"", steps: [ME(`"Keep it down, he's right there."`), T("nathan", `"Where?" He turns all the way round. Tavita, three tables off, raises a fork in greeting. "Oh no. OH NO. He heard."`), N("[[baylee|Baylee]] laughs, once, deep, into his water.")] } ] },
  WHEN((s) => F(s, "or_tour_started"), T("ed", `"I climbed the arena. Did you see? The SEA, Rowan."`)),
  WHEN((s) => F(s, "or_tour_started"), T("tobias", `"He never came down on his own. Got lifted by his belt." Level. "Like luggage."`)), WHEN((s) => F(s, "or_tour_started"), T("ed", `"Like VALUABLE luggage."`)),
  T("ed", `Lower, a forkful of fish halfway: "That house on the ridge, though. You could get up there in an hour. I'm just saying it's an hour."`),
  T("tobias", `"He said keep off."`), T("ed", `"He said it like he meant it. That's different from a reason."`),
  T("baylee", `[[baylee|The tall boy]] has finished his plate and is looking at yours. "Eating that?"`),
  { choice: [
    { text: "Push the rest of your fish across.", steps: [N("He eats it slowly and thoroughly. \"Thanks,\" he says. It sounds like more than one word."), AFF("baylee", 1, "Shared his lunch")] },
    { text: "\"Get your own.\"", steps: [ME(`"Get your own."`), T("baylee", `A slow nod. "Fair." He gets his own.`)] } ] }
] });

scene("or_lt_bungalows", { steps: [
  N("You squeeze in between [[livvie|the girl with the clipboard]] and [[inya|the girl with the bunny clip]]. Across the table [[freya|the tall girl with the pale braid]] reads with one hand and eats with the other."),
  T("livvie", `"Thirty-eight free lunches at four SC a tray." Flat, to her notebook. "A hundred and fifty-two SC. Somebody's budget took that. Tomorrow it's ours again: four a tray at the Mess, nothing at Mama's."`),
  T("inya", `"Mama's is better anyway."`), T("rana", `[[rana|The scowling girl]], at the end, without looking up: "Mama's is better."`),
  T("hedda", `[[hedda|The tiny girl with green hair]] slaps a sheet on the table between the salt and the water jug. "Petition. End seating by collar in the Mess. Sign."`),
  T("freya", `"It's unofficial," says Freya, turning a page. "You can't end unofficial."`), T("hedda", `"Watch me."`),
  { choice: [
    { text: "Sign it.", steps: [N("You sign. Your name goes under [[trixie|the striped-shirt girl]]'s, which has a small bee drawn beside it."), AFF("hedda", 1, "Signed the petition"),
      T("hedda", `"Thank you. That's eleven. Tomorrow it'll be forty."`), LEARN("hedda_4")] },
    { text: "\"I'm sitting where I like already. Isn't that the point?\"", steps: [ME(`"I'm sitting where I like already. Isn't that the point?"`),
      T("hedda", `She opens her mouth, shuts it, opens it again. "That's a terrible argument and I'll have an answer for it by supper."`), T("freya", `Behind the book, a single low laugh.`), AFF("freya", 1, "Made her laugh")] } ] },
  T("inya", `"After two. Terraces." She points her fork at you, then at [[rana|Rana]]. "Both of you. I'm not saying it twice."`), T("rana", `"You've said it four times."`)
] });

scene("or_lt_b4", { steps: [
  N("At the end of the long table [[maisie|the girl in welding goggles]] is explaining the hologram plant with a chip, a fork and a pea. [[fiona|The pale girl in black lace]] eats very slowly. [[leona|The girl with the satchel]] has a notebook open beside her tray."),
  T("maisie", `"...and this pea's the projector, see, and it's humming flat, I'd swear to it. Professor caught me looking. Nice about it, mind."`),
  T("leona", `"Eleven exits," says Leona, to nobody in particular. "The plan says nine. I've written to nobody about it. I just wanted it written down."`),
  T("fiona", `"I like a building with more ways out than it admits to." Low and slow. "So does everybody at my family's firm."`),
  T("tavita", `From the end of the bench, a voice like a bass drum: "Lunch is on the council today. Tomorrow a tray's four SC to a gray collar. Mama's is free. Four years I've eaten at Mama's. It's why I'm the size I am."`),
  LEARN("tavita_x_lunch_on_council", "tavita_4"),
  { choice: [
    { text: "\"Why did you stay in the Commons four years?\"", steps: [ME(`"Why did you stay in the Commons four years?"`),
      T("tavita", `He thinks about it longer than you expected. "Food." A beat. "And somebody has to be the big brother of the Row." Then he goes back to his fish, as if he had said less than he had.`),
      AFF("tavita", 1, "Asked about him")] },
    { text: "Ask Fiona what her family's firm does.", steps: [ME(`"What does your family's firm do?"`),
      T("fiona", `"We bury people. Beautifully." Her voice slips, for one word, an octave up and ordinary, and she clears her throat. "Blackwood & Daughters. Third generation."`), LEARN("fiona_5", "fiona_x_voice_act"), AFF("fiona", 1, "Asked properly")] },
    { text: "Help Maisie with the pea diagram.", steps: [N("You add a second pea as a backup projector. Maisie looks at you with real respect."), T("maisie", `"Redundancy! A man after my own heart."`), AFF("maisie", 1, "Got the pea")] } ] }
] });

scene("or_lt_rare", { steps: [
  N("The blue collars shift along without being asked. [[teobalt|The boy in the long red coat]] slides a sheet of paper over to your side before you've sat down."),
  T("teobalt", `"Lunch rota. For people who forget lunch." He taps a line. "You're on it. I added you this morning. It seemed likely."`), LEARN("teobalt_x_rotas"), AFF("teobalt", 1, "Sat at his table"),
  T("noor", (s) => `[[noor|A quiet girl in a blue hijab]], very precise: "There is a misprint on page nine of the Charter. Anni found it; she has informed the council in writing. You may wish to know` + (s.flags.or_charter_signed ? `, as a signatory."` : ` before you sign it."`)),
  // Wer im Saal Seite neun selbst gelesen hat (or_saw_misprint, 50-orientation.js), kann es sagen
  WHEN((s) => F(s, "or_saw_misprint"), { choice: [
    { text: "\"'Shall' for 'may'. I saw it too.\"", steps: [ME(`"'Shall' for 'may'. I saw it too."`),
      T("noor", `She closes the booklet over her pencil and looks at you properly. "Then there are three of us." A small pause. "Anni will be glad. She does not expect anybody to read page nine."`),
      AFF("noor", 1, "Read page nine himself")] },
    { text: "Keep it to yourself.", steps: [] } ] }),
  // Wer Marit schon kennt (Tag 1), bekommt keine Vorstellung mehr (Spielgestalter 8.12.2026)
  T("marit", (s) => s.flags.met_marit
    ? `"NOOR! It's LUNCH!" Marit beams down the table, spots you and waves with her whole arm. Ordinary voice: "Hi again. Still loud. Sit, sit."`
    : `"NOOR! It's LUNCH!" [[marit|The girl with orange bows]] beams down the table. Ordinary voice: "Sorry. Hi. I'm Marit. I'm loud. You'll get used to it; people do."`), MET("marit", "Marit Solberg"),
  T("sunny", "Halfway through, [[sunny|the sun-browned girl]] stands up, says \"Right,\" to nobody, and walks the whole length of the Mess up to the Tower end, straight to [[ashton|the boy with the rose]]."),
  N("Whatever she says to him, it's short. He goes pink. She comes back and sits down and eats a potato as if nothing at all has happened."), LEARN("sunny_x_eyes_ashton"),
  T("pippa", (s) => s.flags.met_pippa
    ? `Pippa has her camera up again. "Hold still. You, a Rare table and Teobalt's rota, day two. That's a good picture. You'll see it in a week."`
    : `[[pippa|The freckled girl in the yellow bow tie]] has a camera up. "Can I? You, with the rota. It's a good picture. Analog. You'll see it in a week."`),
  { choice: [
    { text: "\"Go on, then.\"", steps: [ME(`"Go on, then."`), N("Click. She winds on with her thumb, delighted."), PHOTO("or_rare_table", "Rowan at the Rare Hall lunch table, Teobalt's rota in front of him", { who: ["rowan", "teobalt", "noor", "marit"] }), AFF("pippa", 1, "Let her take the picture")] },
    { text: "Put a hand up in front of your face.", steps: [N("She takes it anyway, of the hand. \"That one's better,\" she says. \"That one's a story.\""), PHOTO("or_rare_hand", "A hand in front of Rowan's face at the Rare Hall lunch table", { who: ["rowan"] })] } ] }
] });

scene("or_lt_tower", { steps: [
  N("The white collars at the raised end go quiet as you come up the step with your tray. Not rudely. Carefully, the way people go quiet at a museum."),
  T("sebastian", `[[sebastian|The boy with the silver star pin]] smiles, warm and even. "Seating's by collar, unofficially. Today, of course, nobody's enforcing it." He moves his own tray an inch to make room. "Sit."`),
  T("gideon", `"Today," says [[gideon|the boy in white gloves]], to his water glass.`), AFF("gideon", -1, "Sat at the Tower end"),
  T("georgie", `[[georgie|A small girl with a feather in her hair]] looks up from a sandwich. "Is it all right if I keep sitting here? It's loud. I usually eat in the library, but it's orientation."`),
  LEARN("georgie_3", "georgie_x_asks_permission"),
  { choice: [
    { text: "\"You don't need to ask. Sit wherever you like.\"", steps: [ME(`"You don't need to ask. Sit wherever you like."`), T("georgie", `She thinks about it seriously. "Okay." She stays exactly where she was, but differently.`), AFF("georgie", 1, "Told her she needn't ask")] },
    { text: "Ask her what she's eating.", steps: [ME(`"What've you got?"`), T("georgie", `"Cheese and tomato. My favorite part of tournaments is the sandwiches after." She offers you half without being asked, and then looks startled at herself.`), LEARN("georgie_x_after_handshake"), AFF("georgie", 1, "Talked sandwiches")] } ] },
  T("freddie", `[[freddie|The girl with goggles on her head]] leans across. "He said 'by invitation' seven times before lunch. I'm counting. You can help with the second half."`),
  T("sebastian", `"Freddie." Perfectly pleasant. "Eat your lunch."`)
] });

// 13:05: Tavita steht auf und zählt; die zweite Hälfte schließt ohne Pause an (Ende 14:00 auf dem Quad)
scene("or_t2_start", { steps: [
  { run: (s) => { s.minutes = Math.max(s.minutes, T2); setLoc(s, "cafeteria"); } },
  N("At five past one Tavita stands up, and the bench he was sitting on rises an inch."),
  T("tavita", `"Commons! Trays back." He counts. He doesn't need the list; he points, and his lips move. "...sixteen, seventeen, eighteen. Good."`),
  T("tavita", `"Second half. Workshops, the south end, Rare Hall, the gate. Quick, no dawdling: back on the Quad by two, and then you're free."`),
  T("inya", `"Two," says [[inya|the girl with the bunny clip]], already on her feet. "He said two. Everybody heard him say two."`),
  T("dmitri", "[[dmitri|The boy under the blanket]] pours the last of a steel thermos into its own cap and holds it out to you, while the others stack trays. \"For the second half.\" It is strong enough to stand a spoon in."),
  LEARN("dmitri_5")
] });

// ═══════════ Zweite Hälfte ═══════════
scene("or_s_lab", { steps: [
  GO(IX.lab),
  WALKING(N("Out of the Mess into the white glare, east across the Quad and into the Workshops. The long north-lit building with the wide windows at the end is the Design Lab.")),
  T("maisie", `"Every building here hums," says [[maisie|the girl in welding goggles]], with her head on one side. "Some of them hum right. That one hums right."`),
  ARRIVED(), ARRIVE(IX.lab),
  CAM([14, 8]),
  T("tavita", `"Workshops. Lab, studio, Mr. Kaboom's shed, the lounge, the theater, the greenhouse. Everything you make, you make round here."`),
  INSIDE("design_lab"),
  N("A long loft that smells of fresh ink, cutting mats and instant noodles. Pinboards shingled with card frames at every stage: pencil scribble, gray-box prototype, proof sheet. A guillotine cutter, a wide printer, a wall of tiny labeled drawers."),
  N("At a bench under the windows [[wren|a girl in a gold jacket and what may be pajamas]] is cutting a card frame with a scalpel. She does not look up."),
  T("tavita", `"Design Lab. Open all day." A glance at the sleeping bag in the corner. "Unofficially, all night. Card Design Basics is in here on Fridays, with Mr. Kaboom. Bring scissors, he says. He means it."`),
  T("wren", `To the card, not to you: "Mm. All night." A small hum. "Door's always open. People wander in. Some of them stay."`), LEARN("wren_x_prototype_lab"),
  N("The gold jackets drift away from the group as if pulled: [[hedda|Hedda]] to the guillotine, [[trixie|the girl in the striped shirt]] to the wall of tiny drawers, [[viktor|Viktor]] to a proof sheet that looks like a map."),
  T("tavita", `He points at a back door. "Through there, Mr. Kaboom's workshop. When the half-door's open, you can go in. When it's bolted, you can't. Monday afternoons he means to tell stories. Tea, and stories that are half true."`),
  LEARN("chuck_x_story_hour"),
  N("The half-door is bolted. [[inya|The girl with the bunny clip]] looks at it for a long second, then turns away and studies a pinboard with great attention."),
  { choice: [
    { text: "Ask Wren what she's cutting.", steps: [ME(`"What are you cutting?"`), T("wren", `A hum. Then, suddenly intense: "A frame. It's wrong by a hair. I'm finding which hair." She holds it up to the light. "That one."`),
      AFF("wren", 1, "Asked about the work"), MET("wren", "Wren Ishikawa")] },
    { text: "Knock on the bolted half-door, just once.", steps: [N("Knock. Silence. Something inside goes on ticking."),
      WHEN((s) => !F(s, "ort_free_used"), T("tavita", `"Bolted means bolted." Mild as milk. "First one's free, bro."`)),
      WHEN((s) => !F(s, "ort_free_used"), LEARN("tavita_habit", "tavita_2")),
      WHEN((s) => F(s, "ort_free_used"), T("tavita", `"Bolted means bolted." He looks at you a moment longer. "That's two. I remember."`)),
      { run: (s) => { s.flags.ort_free_used = true; } }, AFF("tavita", -1, "Knocked anyway")] },
    { text: "Look at the pinboards.", steps: [N("Hundreds of half-made cards. On one, somebody has drawn a moth in a crown and written COURT? underneath. On another, in tiny capitals: WHY IS THIS FUN. ANSWER BEFORE PRINTING."),
      TH("Every card I've ever played started on a board like this. Somebody's pencil.")] } ] },
  { time: 5 },
  T("tavita", `"Studio. Next door. Don't knock there either."`),
  DONE(IX.lab)
] });

scene("or_s_studio", { steps: [
  GO(IX.studio),
  N("Out into the sun again and along the path to a black-walled building with a red lamp over the door."),
  ARRIVED(), ARRIVE(IX.studio),
  CAM([33, 12]),
  N("Broadcast Studio: black walls, a red ON AIR lamp over the door, lit. Through the long window, a desk for two casters facing three cameras, a wall of monitors, and a mixing desk glowing like a small city."),
  N("At the window [[bex|a girl with purple hair and a cat-eared headset]] spots eighteen gray collars at the glass. She waves with both hands, then holds up a card in marker: HELLO COMMONS."),
  N("She flips the card over. On the back, underlined three times: PLUS ULTRA!"),
  T("tavita", `"No idea," says Tavita, before anybody can ask. "She does it every year."`),
  T("tavita", `"Broadcast Studio. Auxiliary classes at midday. When the ON AIR lamp's lit, nobody knocks. Nobody. The Top Deck goes out from here, Tuesdays and Fridays at seven, when the season's running. Starts next Tuesday."`),
  LEARN("bex_x_on_air_lamp"),
  BACK(),
  T("sammy", `[[sammy|The boy in the long black coat]], to the glass, slowly: "I could stage something in there. In the dark." Then, ordinary: "Sorry. I just mean it would look good."`),
  T("maisie", `"Three monitors off one feed," says [[maisie|Maisie]], with deep satisfaction. "Told you."`),
  { choice: [
    { text: "Wave back.", steps: [N("You wave. Behind the glass she points at you, writes something on a fresh card and holds it up: THE WILDCARD! with two underlines."),
      TH("So much for keeping my head down."), AFF("bex", 1, "Waved back"), LEARN("bex_x_wildcard_card")] },
    { text: "Pull a face at the glass.", steps: [N("You pull the worst face you have. She pulls a worse one instantly, then turns to a camera and says something into the headset that makes the boy at the mixing desk put his head in his hands."),
      AFF("bex", 1, "Pulled a face"), T("tavita", `"That was on air," says Tavita, without turning his head.`)] },
    { text: "Keep your hands in your pockets.", steps: [TH("Cameras. Not today.")] } ] },
  { time: 4 },
  T("tavita", `"Gym and pool. South. It's a walk. Hydrate."`),
  DONE(IX.studio)
] });

scene("or_s_gym", { steps: [
  GO(IX.gym),
  N("South, out of the Workshops and down through the trees to the far end of campus, where a high timber hall stands at one end of a terrace and the pool glitters behind its own white walls."),
  T("ed", `"Does the gym have a rope? Every good gym has a rope."`), T("tobias", `"Ain't nobody said where they keep the punch bags."`),
  ARRIVED(), ARRIVE(IX.gym),
  VISIT([45, 14], [47, 17]),
  N("The Rare Hall group is lined up along the pool rail. Through the open gate: hard blue water, flags snapping, lane ropes in dorm colors. White and gold, blue, gray. The gray rope is on the outside lane, nearest the sea."),
  ARRIVED(),
  T("pilar", `"Commons! Again! Hello! We have to stop meeting like this!" Then, to her own group, without a breath: "Sunny, the lifeguard's chair is not for sitting in."`),
  N("[[sunny|The sun-browned girl]] is looking at the lifeguard's chair the way some people look at a throne."),
  T("tavita", `"Pool. Lane swimming in the mornings, open swim from midday to evening, a lifeguard on whenever it's open. Closed at night. Gray rope's ours."`),
  ADD([["rox", ["campus_sw", 59, 15]]]),
  WALK((c, s) => Promise.all([GROUP(c, s, [51, 15], [50, 18]), c.walk([{ id: "rox", to: [53, 17] }], { speed: 3 })])),
  T("rox", `[[rox|Coach Delgado]] comes out of the gym doors at a jog, stopwatch already running. "Commons! Line! Plank! Twenty seconds! Go!"`),
  ARRIVED(), BACK(),
  N("Eighteen gray collars hit the warm concrete. So does Tavita, without being asked. [[tobias|The black-haired boy]] and [[ed|Ed]] are flat and steady; [[nathan|Nathan]] is talking."),
  T("rox", `"Tuesday mornings, from next week, you're mine." She clicks the stopwatch. "Gym's open seven till ten. Open training. Up!"`), MET("rox", "Coach Delgado"),
  T("tavita", `Getting up, not even breathing hard: "Gym: weights, bags, ropes, a climbing wall, and a ring of duel tables in the corner for people who like to play with their pulse up."`),
  N("[[inya|The girl with the bunny clip]] stays well back from the pool gate, arms folded. [[baylee|Baylee]] doesn't go near it at all."),
  { choice: [
    { text: "Hold the plank properly, to the last second.", steps: [N("Your arms shake. You hold it. She notices; she notices everything."), T("rox", `"Again." Then, almost smiling: "Kidding. Good. Don't get cocky."`), LEARN("rox_habit"), AFF("rox", 1, "Held the plank")] },
    { text: "\"Is the Battle Team training today, Coach?\"", steps: [ME(`"Is the Battle Team training today, Coach?"`),
      T("rox", `"Three o'clock. Arena. First practice of term. Stands are open." She points the stopwatch at you. "Don't clap during drills. I'll know it was you."`), LEARN("rox_x_arena_practice"), AFF("rox", 1, "Asked about the team")] },
    { text: "\"Twenty seconds? I thought there'd be more.\"", steps: [ME(`"Twenty seconds? I thought there'd be more."`),
      T("rox", `"Name?" "Vance." "Vance." She writes it on the back of her hand. "There will be more, Vance. Next week. For you."`), AFF("rox", -1, "Mouthed off")] } ] },
  // Rox zurück in die Halle, Rare Hall durch das Pooltor (beide verschwinden in einer Tür, nicht vor den Augen der Gruppe)
  GOING((c) => Promise.all([c.walk([{ id: "rox", to: [59, 15] }], { speed: 3 }), CROWD_GO(c, ["pilar"].concat(RARE), [39, 11], [39, 12])])),
  { time: 4 },
  T("tavita", `"Infirmary. Other end of the path. Nobody's going in today, Venture."`), T("ed", `"Not TODAY."`),
  ARRIVED(), DROP(["rox", "pilar"].concat(RARE)),
  DONE(IX.gym)
] });

scene("or_s_infirmary", { steps: [
  GO(IX.infirmary),
  N("Back along the south path to a whitewashed bungalow with a verandah, at the quiet end of campus where the ground dips toward the Commons cove."),
  ARRIVED(), ARRIVE(IX.infirmary),
  INSIDE("infirmary"),
  N("Inside: six curtained beds, a dispensary hatch, an eye chart made of card symbols, a jar of barley sugar on the desk. The windows are open to the sea, and the curtains breathe."),
  T("camille", `[[camille|A nurse in a white uniform and cap]], a bandage round her own thumb, looks at eighteen first-years in her doorway with a tired, kind smile. "Infirmary. I'm Nurse Moreau. I'm here day and night, more or less."`),
  MET("camille", "Nurse Moreau"),
  T("camille", `"A doctor comes over on his own launch on Thursdays. The rest of the week it's me. Water, sunscreen, sleep. You'd be amazed how many of you I'll see for the lack of one of those."`), LEARN("camille_1"),
  T("tavita", `"Anybody's sick at night, you wake the proctor on your row, and the proctor walks you here. Don't walk here alone in the dark with a fever. Somebody did once. He walked into the pool."`),
  T("ed", `"Where do you keep the crutches?"`), T("camille", `"Why?"`), T("ed", `"Planning."`), T("camille", `She looks at him properly for the first time. "We'll see a lot of each other, won't we."`),
  N("[[livvie|The girl with the clipboard]] asks, very quietly, what it costs. \"Nothing,\" says Nurse Moreau. \"It's in the fees.\" Livvie breathes out as if she had been holding it since the ferry."),
  { choice: [
    { text: "Take a barley sugar from the jar.", steps: [N("You take one. Nurse Moreau watches you unwrap it."), T("camille", `"When did you last eat?" "Lunch. Just now." "Good." She doesn't quite believe anyone, on principle.`),
      LEARN("camille_x_barley_sugar", "camille_habit"), AFF("camille", 1, "Took a barley sugar")] },
    { text: "\"What do you see most of?\"", steps: [ME(`"What do you see most of?"`),
      T("camille", `"Sunburn. Then blisters. Then people who forgot to eat." A glance at the boy in the hat. "Then whatever he's planning."`), AFF("camille", 1, "Asked about her work")] },
    { text: "Look at the eye chart.", steps: [N("The top line is a single big flame symbol. The bottom line is so small it might just be a rumor. You get to the fourth line and stop, satisfied.")] } ] },
  { time: 4 },
  T("tavita", `"Rare Hall, then the gate, then the Quad. Last leg. You'll be free by two."`),
  DONE(IX.infirmary)
] });

scene("or_s_greenhouse", { steps: [
  GO(IX.greenhouse),
  WALKING(N("Up the path again, north and east, to an iron-and-glass house fogged on the inside, at the far corner of the Workshops.")),
  T("freya", `[[freya|The tall girl with the pale braid]], to nobody: "If there's a bench on this tour, I'm taking it."`),
  ARRIVED(), ARRIVE(IX.greenhouse),
  INSIDE("greenhouse"),
  N("Steam, orchids, tree ferns. Condensation runs down the glass in slow rivers. A potting bench is littered with labels in a square, careful hand, and a wicker chair sits by the stove with a blanket and an almanac."),
  T("tavita", `"Greenhouse. Open in daylight. Mr. Grieve's, and the gardening club's. Club meets after the fair, if you've got green thumbs. Don't touch his chair."`), N("Nobody touches the chair. Several people look at it as if it might be watching."),
  N("[[baylee|The very tall boy in the straw hat]] has gone still among the seedling trays. He touches the edge of one with a fingertip."),
  T("baylee", `"These want pricking out." It is the longest sentence anybody has heard from him all day.`),
  T("trixie", `"Are there bees? Could there be bees? There should be bees!" [[trixie|The girl in the striped shirt]] is turning on the spot.`),
  T("tavita", `"Ask Mr. Grieve. He'll say no first."`), LEARN("trixie_x_greenhouse_bees"),
  { choice: [
    { text: "Stand by Baylee and ask about the seedlings.", steps: [ME(`"What does pricking out mean?"`),
      T("baylee", `He thinks. "Too many in one tray. They fight. You lift 'em out, one each, so they've room." A pause. "Same with calves."`), AFF("baylee", 1, "Asked about the seedlings"), LEARN("baylee_x_seedlings")] },
    { text: "Help Trixie look for a bee.", steps: [N("You find one together, on the inside of a vent, cross and dusty. Trixie stops dead. \"Good afternoon,\" she tells it, quite seriously."),
      LEARN("trixie_habit"), AFF("trixie", 1, "Found her a bee")] },
    { text: "Wipe a clear patch in the glass and look out.", steps: [TH("Outside, the Workshops in the sun. In here, a whole other weather. You could hide in here for a year.")] } ] },
  { time: 4 },
  T("tavita", `"Theater. Then we go round by Rare Hall and down to the gate. Nearly done."`),
  DONE(IX.greenhouse)
] });

scene("or_s_theater", { steps: [
  GO(IX.theater),
  N("Across the lawn to a small red-brick playhouse with a carved balcony over the door. A board by the steps says REHEARSALS 3–9."),
  ARRIVED(), ARRIVE(IX.theater),
  T("tavita", `"Little Theater. Rehearsals three till nine. Voice and stage classes for the Auxiliary lot. Shows before every festival." He takes a ring of keys off his belt. "Proctor's key. Two minutes. Nobody goes on the stage."`),
  INSIDE("theatre"),
  N("Inside: three hundred red velvet seats in the half-dark, a gilded arch chipped at child height, a painted volcano half lowered. And at center stage, a single bare bulb on a stand, burning."),
  T("fiona", `[[fiona|The pale girl in black lace]] lets out a long, pleased breath. "A ghost light. One is always left burning, so the ghosts can see to perform."`),
  N("[[sammy|The boy in the long black coat]] has a second notebook out, the small one, and is writing very fast."), LEARN("fiona_x_ghost_light", "sammy_9"),
  { choice: [
    { text: "Step up onto the stage, just for a second.", steps: [N("One step. The boards give a little under you. The seats go on forever."), T("tavita", `"Off the stage, bro." Not loud. You're off it.`), TH("Worth it."), AFF("tavita", -1, "Got on the stage")] },
    { text: "Ask Fiona why the ghosts need light.", steps: [ME(`"Why do the ghosts need light?"`),
      T("fiona", `"Practically? So nobody falls into the pit in the dark." Her real voice slips through, light and quick. "But I prefer the ghosts. Everybody does, secretly."`), AFF("fiona", 1, "Asked about the ghost light")] },
    { text: "Stand at the back with Sammy and watch the bulb.", steps: [T("sammy", `Very quietly, in his ordinary voice: "One day I'm going to do something in here that people remember." He doesn't look embarrassed for once.`), AFF("sammy", 1, "Stood with him")] } ] },
  { time: 3 },
  T("tavita", `Locking up: "Rare Hall, then the gate, then home. Last leg."`),
  DONE(IX.theater)
] });

scene("or_s_rare", { steps: [
  GO(IX.rare),
  N("East along the south walk, past the cove path and up the road, and in under the arch of the main gate, to a four-story sandstone block with blue carpet showing through its doors: Rare Hall."),
  T("hedda", `"Write it down," [[hedda|Hedda]] says, to nobody: "this island has one public bench for every forty students. I've counted."`),
  ARRIVED(), ARRIVE(IX.rare),
  // Rare Hall geht hinein: einer nach dem anderen durch die Tür (17,17), Pilar zuletzt
  GOING((c) => INTO(c, RARE.concat(["pilar"]), [17, 17])),
  T("pilar", `"Commons! Hello again! Welcome to Rare Hall! Our desk is your desk, after you've signed in!" [[pilar|The girl with the red ribbon]] waves her group past you and through the doors like a conductor.`),
  ARRIVED(), DROP(["pilar"].concat(RARE)),
  CAM([17, 14]),
  T("tavita", `"Rare Hall. Front desk, mornings to evenings, run by the resident advisors. Guests sign in at the desk and out again." A look round. "You're guests."`),
  N("Through the glass: a blue carpet, a wall of brass mailboxes, a trophy shelf with the inter-dorm shield on it, a lift with a hand-written sign: ALTERNATE DAYS."),
  BACK(),
  N("Then Tavita turns and points west, over the roofs, past the arena."),
  LOOK("spectral", [37, 46], [37, 26]),
  N("Far off on the western cliff a white tower stands up out of the trees like a tooth, seven stories of white stone and glass above the sea."),
  T("tavita", `"Spectral Tower. By invitation: somebody who lives there signs you in at the door, and out again." He says it the way he'd say 'mind the step'. "Some of them ask half the island up. Some never ask anybody. The Cliff Path goes past the bottom of it either way."`),
  { learn: "spectral_lobby" },
  LOOKBACK(),
  { choice: [
    { text: "Ask Tavita about the Club Fair.", steps: [ME(`"Is the Club Fair really tomorrow?"`),
      T("tavita", `"Tomorrow afternoon. Round the fountain. Pilar's whole year, that fair." A pause. "Join one thing. Then a second thing if the first one's good. Not three. Three's how people stop sleeping."`), AFF("tavita", 1, "Asked about the fair")] },
    { text: "\"Has anybody from the Commons ever been invited?\"", steps: [ME(`"Has anybody from the Commons ever been invited up there?"`),
      T("tavita", `"All the time. Depends who you know up there." A glance back toward the arena, where the white collars went. "The one with the goggles on her head will have half of you up for tea by Friday. Shoes off on the carpet, sign out before ten, don't touch the telescope."`)] },
    { text: "Wave at the Tower.", steps: [N("You wave at where the Tower is. It does not wave back. [[nathan|Nathan]] waves too, harder, to make up for it.")] } ] },
  { time: 3 },
  T("tavita", `"Gate. Two minutes. Then you're free."`),
  DONE(IX.rare)
] });

scene("or_s_gate", { steps: [
  GO(IX.gate),
  N("Up the lawn to the main gate: two squat towers of black stone holding up a wrought-iron arch shaped like a fanned hand of cards, each card a different color of glass."),
  ARRIVED(), ARRIVE(IX.gate),
  CAM([35, 5]),
  N("On the left tower the Academy Charter is cast in bronze, worn gold at shoulder height where thousands of hands have touched it for luck."),
  T("tavita", `"Main gate. Open from dawn to the end of the evening. Going to town, you sign out at the porter's lodge, here in the tower, and sign back in. Port Mulligan's half an hour on foot, along the harbor road."`),
  CAM([37, 37]),
  T("tavita", `"Ferry's down there. Wednesdays and Saturdays, mid-morning. You came up that jetty yesterday with everything you own."`),
  CAM([13, 33]),
  T("tavita", `"Boathouse is the black one on the shingle. Saoirse lives in the loft. Don't take anything out of it you didn't put in."`),
  BACK(),
  T("tavita", `"And the wild island." He points north, back past the arena, then west, under the Tower. "Jungle Trail starts behind campus. Cliff Path goes under the Tower. Daylight only. Never alone. Tell somebody before you go."`),
  // Beat G „Der Kammweg“ (arc1_umbra.md 3.3): beiläufig, keine Wahl
  T("viktor", `From the back of the group, without putting a hand up: "And the ridge path?"`),
  T("tavita", `"Up past the observatory." A pause. "Past the observatory, it's keep-off."`),
  T("viktor", `"Mm."`),
  N("Tavita writes something on his list."), T("tavita", `"Hale."`), T("viktor", `"Present."`),
  { flag: "or_viktor_ridgepath" }, LEARN("viktor_x_asked_ridge_path"),
  { learn: "jungle_trail" }, { learn: "cliff_path" }, LEARN("tavita_x_never_alone"),
  T("ed", `"How alone is alone? Is two alone? Two's not alone."`), T("tavita", `"Two's not alone, Venture. Two who tell me first is not alone."`),
  { choice: [
    { text: "Touch the bronze Charter for luck.", steps: [N("Warm metal, smoothed to a shine. You can't read the word under your fingers; too many hands have been there first."), TH("Can't hurt."),
      N("Behind you, one after another, the gray collars do the same. Even [[rana|Rana]]. Especially Rana.")] },
    { text: "Look down at the jetty.", steps: [CAM([37, 40]), N("The water under the planks is so clear you can see crabs arguing on the bottom. Yesterday you came up that jetty with everything you own. It looks smaller now."), BACK()] },
    { text: "\"Will you be walking the night rounds, too?\"", steps: [ME(`"Do you walk the rounds at night as well?"`),
      T("tavita", `"Lantern and all." He taps the little brass badge. "If you see a light on the Quad after dark, it's me. Come and say hello. Don't come and say hello from a roof."`), LEARN("tavita_6"), AFF("tavita", 1, "Asked about the rounds")] } ] },
  { time: 3 },
  DONE(IX.gate)
] });

// ═══════════ Ende auf dem Quad (13:56 bis 14:00) ═══════════
const Q = (s) => V(s, "ort_quiz") || 0;
const RIGHT = { run: (s) => { s.vars.ort_quiz = (s.vars.ort_quiz || 0) + 1; } };
scene("or_s_end", { steps: [
  GO(IX.end),
  N("Up the palm avenue one last time, and into the Quad by the south path. The fountain is still throwing its water up through bronze cards. It feels like a week since eleven."),
  ARRIVED(), ARRIVE(IX.end),
  { set: { ort_quiz: 0 } },
  T("tavita", `"That's the island. Most of it. The bits you need this week." He folds the list into his pocket. "Classes start tomorrow, Morning slot. First bell twenty to nine. Timetable's in your pocket."`),
  T("tavita", `"Three questions before you go. All three right, the council gives you a booster pack. Imara's budget. She made me sign for them."`),
  T("livvie", `[[livvie|The girl with the clipboard]] answers the first three before he has finished asking them. Tavita hands her a pack. She holds it as if it might be taken back.`),
  T("tavita", `"Vance. One: when does the doctor come over?"`),
  { choice: [
    { text: "\"Thursdays, on his own launch.\"", steps: [ME(`"Thursdays. On his own launch."`), RIGHT] },
    { text: "\"With the Wednesday ferry.\"", steps: [ME(`"With the Wednesday ferry."`)] },
    { text: "\"Whenever Ed breaks something.\"", steps: [ME(`"Whenever Ed breaks something."`), T("ed", `"HEY." Then, thoughtfully: "Fair."`)] } ] },
  T("tavita", `"Two: library shuts when?"`),
  { choice: [
    { text: "\"Six.\"", steps: [ME(`"Six."`)] },
    { text: "\"Ten at night.\"", steps: [ME(`"Ten at night."`), RIGHT] },
    { text: "\"Midnight.\"", steps: [ME(`"Midnight."`)] } ] },
  T("tavita", `"Three: you win a ranked game on the Terraces. When does it count?"`),
  { choice: [
    { text: "\"When the board clatters.\"", steps: [ME(`"When the board clatters."`)] },
    { text: "\"When the registrar stamps it. Otherwise it didn't happen.\"", steps: [ME(`"When the registrar stamps it. Otherwise it didn't happen."`), RIGHT] },
    { text: "\"When I tell everybody.\"", steps: [ME(`"When I tell everybody."`), T("nathan", `From the back: "THAT'S what I'd say!"`)] } ] },
  { when: (s) => Q(s) === 3, jump: "won" },
  T("tavita", (s) => Q(s) === 2 ? `"Two out of three." He shrugs, huge. "Close. Close doesn't get a pack." A pause. "Close gets a nod." He nods.` : `"Hm." He looks at you without judgment. "You'll learn it. Everybody learns it, one way or another."`),
  WHEN((s) => Q(s) === 2, AFF("tavita", 1, "Nearly had all three")),
  { jump: "after" },
  { label: "won" },
  T("tavita", `"Three." A slow, wide smile. He hands you a booster pack still in its foil. "Listened, then. Rarer than you'd think."`),
  { item: "Booster Pack" }, { flag: "or_quiz_won" }, AFF("tavita", 1, "All three right"), LEARN("rowan_x_tour_quiz"),
  { label: "after" },
  { run: (s) => { s.minutes = Math.max(s.minutes, END); } },
  CAM([24, 21]),
  N("And then the clock tower bell begins to ring two, two minutes early, and every head on the Quad turns toward it."),
  BACK(),
  T("tavita", `"Two o'clock. You're free." He lets that sink in. "And at three," he points west, past the library, toward the white curve of the arena's wall, "the Battle Team's first practice of term. Great Arena."`),
  T("tavita", `"Stands are open. Sit quiet. Clap after, not during. Coach Delgado sees everything. The captain's away at her tournament, so don't wait for her."`),
  LEARN("rox_x_arena_practice", "lilia_x_abroad_orientation"),
  T("nathan", `"THE BATTLE TEAM." [[nathan|Nathan]] grabs your sleeve. "Rowan! At three! Are you going? You're going. Are you going?"`),
  T("inya", `"Two o'clock," says [[inya|Inya]], to nobody, with deep satisfaction. "Terraces." A look over her shoulder at you. "Shade table. I'll be the one waiting."`),
  T("tavita", `"That's me done. Anybody needs me, I'm the big one." He tucks the list away and is, all at once, just a very large student in a red jacket in the sun.`),
  { run: (s) => { s.minutes = Math.max(s.minutes, END); s.flags.or_tour2_done = true; s.flags.or_tour_done = true; s.vars.ort_done = IX.end; } },
  // die Gruppe geht auseinander. Die Kamera bleibt bei Rowan (nicht mehr Tavita nach); jede Figur geht aus dem Bild oder durch eine Tür
  // und verschwindet erst dort, nicht erst in der Blende am Ende (Spielgestalter 8.12.2026)
  FX((c) => { c.anchor("rowan"); return c.cam("rowan"); }),
  GOING((c, s) => Promise.all([
    // wer sonst noch in der Gruppe steht (je nach Spielstand: Tobias, Fiona, Leona, Sammy …), geht durch eine der Türen am Quad
    EXIT(c, GIDS(s).filter(id => id !== "rowan" && !EXIT_NAMED.has(id)).map((id, i) => [id, [[35, 11], [57, 16], [16, 42], [61, 31], [13, 30]][i % 5]]), 7),
    EXIT(c, [["tavita", [49, 43]], ["nathan", [24, 25]], ["tomi", [61, 31]], ["trixie", [13, 30]], ["hedda", [16, 42]]], 6),
    EXIT(c, [["inya", [2, 27]], ["rana", [3, 28]], ["ed", [2, 26]], ["livvie", [62, 37]]], 9),
    EXIT(c, [["baylee", [38, 51]], ["freya", [37, 51]], ["dmitri", [36, 51]], ["maisie", [68, 26]], ["viktor", [68, 28]]], 12) ])),
  TH("Three hours ago I didn't know where anything was. Now I know where everything is, and I've still no idea what any of it's going to mean."),
  TH("And a house on the ridge with a straight roof and a notice that says it's falling down. I'll be thinking about that one for a while."),
  ARRIVED()
] });

// ═══════════ Ohne Tour ═══════════
scene("or_missed", { steps: [
  { run: (s) => { s.flags.or_tour_missed = true; } },
  { when: ON_CORE, think: "The fountain's empty. The tours left at eleven, and Tavita counts once. I'm not on today's tick." },
  { when: (s) => !ON_CORE(s), think: "Eleven came and went. Somewhere on the Quad a very large proctor counted seventeen gray collars and set off without me." },
  { think: "Fine. I'll find things the long way. Doors have opening times on them. People have mouths." }
] });
const ONCAMPUS = (s) => ["quad", "clock_tower", "library", "lecture_hall", "classroom", "faculty_wing", "chancellor_office", "council_room", "cafeteria",
  "great_arena", "trial_dome", "trial_dome_2", "duel_terraces", "design_lab", "broadcast_studio", "chuck_workshop", "greenhouse", "theatre", "student_lounge",
  "infirmary", "pool", "spa", "gym", "main_gate", "rare_lobby", "rare_common_room", "campus_store", "job_board", "boathouse", "ferry_dock",
  "commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"].indexOf(s.location) >= 0;
scene("or_three", { steps: [
  { run: (s) => { if (!F(s, "or_tour_left")) s.flags.or_tour_missed = true; s.flags.or_tour_done = true; } },
  { when: ONCAMPUS, text: "The clock tower bell rings two across the campus, two minutes early. Somewhere a guide is saying 'that's the island'. The tours are over." },
  { when: (s) => !ONCAMPUS(s), think: "Two o'clock. Back on campus the tours will be finishing about now, without me." },
  { when: ONCAMPUS, text: "Red jackets scatter across the Quad in every direction. Somebody shouts that the Battle Team's first practice is at three, in the Great Arena." },
  { when: (s) => ONCAMPUS(s) && !F(s, "or_tour_left"), think: "Everybody else got walked round the island today. Fine. I'll learn it the long way." },
  { when: (s) => ONCAMPUS(s) && F(s, "or_tour_left"), think: "Half a tour. The other half I'll learn the long way." }
] });

})(defineWorld, defineScene);
