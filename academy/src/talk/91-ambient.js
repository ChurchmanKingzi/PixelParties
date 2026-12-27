<script>/* 91-ambient.js */
// LEBEN AUF DER INSEL (Wunsch des Autors): Begehbare Orte sind bevölkert, ungenutzte sind zu.
//   · Große, wichtige Orte und die Außenkarten des Campus sind nie leer, solange man sie betreten kann. Wer wann wo steht,
//     steht in PLAN (unten): Tag 1 nur Personal und obere Jahrgänge (die First-Years stehen bis 18:00 an ihren Plätzen aus
//     90-people.js), ab Tag 2 auch die First-Years, nach Bibel (Wohnheim, Rolle, Gewohnheiten) und Öffnungszeiten.
//   · Eine Figur steht zu einer Zeit nur an EINEM Ort: Jede Zeile hier weicht automatisch, sobald dieselbe Figur anderswo
//     als Figur einer Szene steht (90-people.js, spätere Dateien), wenn sie Rowan folgt (follow_<id>) und, für die First-Years,
//     am Truth-or-Dare-Abend ab 21:30 (dann sitzen alle am Feuer). Prüfen: Bestandsaufnahme (siehe Bericht) meldet Doppelte.
//   · Nur Figuren mit Grafik (assets/sprites oder assets/portraits). Ohne Grafik (Dex, Mika, Josie, Mr. Grieve, Ms. Vasquez,
//     Keoni, Gani, Kenji, Dom …) steht niemand da; sie werden höchstens erwähnt („is in the back“).
//   · Jede Figur hat eine Ansprech-Szene amb_<id> (1–4 Zeilen): beim ersten Mal ein kurzes Kennenlernen (MET), danach je Ort
//     (Schlüssel der PLAN-Zeile, abgefragt mit AT(id, key)) und oft nach Tag gerade/ungerade abwechselnd.
//   · Ungenutzte Räume sind zu (LOCKS): Die Tür lässt Rowan nicht hinein, und er sagt in einem Satz, warum (Aushang, Riegel,
//     „nichts zu suchen“). Öffnungszeiten aus der Bibel (places.PLACES[*].hours); an Tag 1 bleiben die meisten Nebenräume zu
//     („first day“). Die Trial Domes und ihr Vorplatz gehören zum Placement (anderer Strang) und werden hier nicht berührt.
//     Laufzeit: CalderaMap.create kennt canEnter(to, from); _tail.html reicht es (noch) nicht durch. Bis es dort eingebaut ist,
//     hängt diese Datei es selbst ein (nur wenn der Aufruf kein eigenes canEnter mitbringt). Eingebaut in _tail.html:
//       canEnter: (to, from) => !(STORY.ambient && STORY.ambient.blocked(to, from))
//   · Bewusste Ausnahmen (offen, oft leer): die Bungalows 2–6 und Rowans Zimmer (Privaträume; Bewohner sind unterwegs), die
//     Waschküche außerhalb von morgens/abends, Driftwood Cove und Mulligan Point abends, die Wildnis nördlich des Campus.
//   · Die Große Arena ist nur zum Training des Battle Teams offen (werktags 15–18 Uhr, erstes Training Tag 2 = Dienstag;
//     an Tag 1 sagt der Türtext, dass es morgen um drei beginnt). Drinnen und vor der Tür gibt
//     es Hinweise auf Lilia Mann (Banner, Siegertafel, Pokalvitrine, Foto, leerer Kapitänsstuhl, Aushang): über
//     window.ppSpotProviders als ansehbare Stellen. LILIA SELBST TRITT NICHT AUF (Autorennotiz in 05-helpers.js).
// STORY.ambient: { at(id, s) → Schlüssel des Ortes, an dem die Figur gerade steht (oder null), lockText(mapId, s) → Satz oder
//   null, blocked(to, from) → true, wenn die Tür zu ist (zeigt den Satz), PLAN, LOCKS }.
(function(world, scene){
const W = STORY.world, L = W.locations;
const DAYS = STORY.days || { todTonight: () => false };
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
// Wochentag: Tag 1 ist ein Montag (Brief: "the morning of Monday, the first day of term")
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7, MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5, SUN = 6;
const ALL = () => true, D1 = (s) => s.day === 1, D2 = (s) => s.day >= 2;
const WD = (s) => s.day >= 2 && DOW(s) <= FRI, WE = (s) => s.day >= 2 && DOW(s) >= SAT;
const ON = (...d) => (s) => s.day >= 2 && d.indexOf(DOW(s)) >= 0, NOT = (...d) => (s) => s.day >= 2 && d.indexOf(DOW(s)) < 0;
const H = (a, b) => (s) => s.minutes >= HM(a) && s.minutes < HM(b);
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NEVER = () => false;
const PIPPA_VIS_ = (s) => { try { return s.day >= 27 && !(s.flags || {}).memories_back_pippa && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === "pippa"; } catch (e) { return false; } };
const FERRYDAY = ON(WED, SAT);   // die Fähre kommt mittwochs und samstags (Cati an der Pier)

// Die 38 First-Years (Bibel HOUSING): am Truth-or-Dare-Abend ab 21:30 am Feuer, nicht anderswo
const FIRST = new Set(["freya","hedda","trixie","inya","livvie","rana","maisie","fiona","leona","viktor","tomi","ed","sammy","tobias","dmitri","nathan","baylee",
  "eberhart","mikoto","teobalt","junho","cas","rafa","marit","eloise","noor","sunny","pippa","victoria","georgie","jessica","anni","ashton","gideon","magnus","freddie","branden"]);

// ── PLAN: [Figur, Schlüssel, Ort der Geschichte (lid), [Karte, x, y], Tage, von, bis] ──
// Schlüssel = Abschnitt in amb_<id>. Außen: nie in den Vorplatz der Trial Domes (campus_west 5–20 / 44–52).
const PLAN = [
  // Personal und obere Jahrgänge, jeden Tag
  ["camille", "inf", "infirmary", ["campus_sw__0", 9, 5], ALL, "07:00", "23:59"],
  ["wren", "lab", "design_lab", ["campus_east__0", 10, 6], ALL, "07:00", "23:59"],
  ["odalys", "kitchen", "commons_kitchen", ["commons__0", 14, 5], D2, "05:00", "18:00"],
  ["odalys", "kitchen", "commons_kitchen", ["commons__0", 14, 5], D2, "19:30", "22:30"],
  // Tag 1 (Ankunft 10:40, Abendessen 18:00): wer schon auf der Insel ist
  ["shirin", "lib", "library", ["campus_core__0", 15, 9], D1, "10:30", "18:00"],
  ["cati", "store", "campus_store", ["gate__1", 8, 4], D1, "11:00", "18:00"],
  ["saoirse", "boat", "boathouse", ["gate__3", 4, 5], D1, "10:30", "18:00"],
  ["priya", "pool", "pool", ["campus_sw__1", 14, 8], D1, "10:30", "18:00"],
  ["ophelia", "lobby", "rare_lobby", ["gate__0", 6, 13], D1, "10:30", "17:30"],
  ["ophelia", "caf", "cafeteria", ["campus_core__7", 5, 14], D1, "17:30", "18:00"],
  ["bex", "east", "broadcast_studio", ["campus_east", 34, 17], D1, "10:30", "18:00"],
  ["willas", "gate", "main_gate", ["gate", 40, 12], D1, "10:30", "18:00"],
  ["imara", "town", "main_street", ["town_north", 36, 25], D1, "10:30", "18:00"],
  ["vivienne", "harbor", "harbor", ["harbour", 40, 36], D1, "10:30", "18:00"],
  ["thandi", "spectral", "spectral_lobby", ["spectral", 38, 33], D1, "10:30", "18:00"],
  ["ashdown", "sw", "pool", ["campus_sw", 30, 25], D1, "10:30", "18:00"],
  ["pilar", "caf", "cafeteria", ["campus_core__7", 9, 13], D1, "11:30", "14:00"],
  ["pilar", "council", "council_room", ["campus_core__6", 14, 10], D1, "14:00", "17:30"],
  ["octavia", "caf", "cafeteria", ["campus_core__7", 14, 12], D1, "11:30", "12:30"],
  ["octavia", "council", "council_room", ["campus_core__6", 9, 4], D1, "12:30", "17:30"],

  // ── ab Tag 2 ──
  // Personal
  ["rox", "gym", "gym", ["campus_sw__3", 8, 9], D2, "07:00", "12:00"],
  ["rox", "arena", "great_arena", ["campus_west__0", 15, 14], WD, "15:00", "18:00"],
  ["hana", "faculty", "faculty_wing", ["campus_core__4", 17, 7], WD, "14:00", "17:00"],
  ["hana", "judge", "classroom", ["campus_core__2", 8, 5], ON(MON), "19:00", "21:00"],
  ["ashdown", "faculty", "faculty_wing", ["campus_core__4", 4, 7], WD, "14:00", "17:00"],
  ["vivienne", "studio", "broadcast_studio", ["campus_east__1", 6, 5], WD, "11:00", "14:00"],
  ["vivienne", "cafe", "cafe", ["town_north__0", 13, 8], WE, "10:00", "15:00"],
  // obere Jahrgänge
  ["shirin", "lib", "library", ["campus_core__0", 15, 9], D2, "11:00", "18:00"],
  ["shirin", "gym", "gym", ["campus_sw__3", 20, 7], D2, "18:00", "22:00"],
  ["cati", "dock", "ferry_dock", ["gate", 38, 36], FERRYDAY, "07:00", "09:30"],
  ["cati", "store", "campus_store", ["gate__1", 8, 4], AND(NOT(SUN, WED, SAT)), "08:00", "17:00"],
  ["cati", "store", "campus_store", ["gate__1", 8, 4], FERRYDAY, "09:30", "17:00"],
  ["cati", "harbor", "harbor", ["harbour", 36, 37], ON(SUN), "13:00", "18:00"],
  ["saoirse", "tide", "beach_cove", ["tide", 30, 30], D2, "07:00", "10:00"],
  ["saoirse", "boat", "boathouse", ["gate__3", 4, 5], WD, "10:00", "15:00"],
  ["saoirse", "arena", "great_arena", ["campus_west__0", 11, 13], WD, "15:00", "18:00"],
  ["saoirse", "boat", "boathouse", ["gate__3", 4, 5], WD, "18:00", "23:59"],
  ["saoirse", "boat", "boathouse", ["gate__3", 4, 5], WE, "10:00", "23:59"],
  ["priya", "caf", "cafeteria", ["campus_core__7", 5, 13], D2, "07:00", "09:30"],
  ["priya", "gym", "gym", ["campus_sw__3", 4, 6], D2, "10:00", "14:00"],
  ["priya", "arena", "great_arena", ["campus_west__0", 19, 13], WD, "15:00", "18:00"],
  ["willas", "caf", "cafeteria", ["campus_core__7", 14, 12], D2, "11:30", "14:00"],
  ["willas", "arena", "great_arena", ["campus_west__0", 12, 16], WD, "15:00", "18:00"],
  ["willas", "bar", "bar", ["harbour__1", 4, 9], NOT(TUE), "18:00", "23:59"],
  ["willas", "gate", "main_gate", ["gate", 40, 12], ON(TUE), "18:00", "22:00"],
  ["zeynep", "harbor", "harbor", ["harbour", 38, 36], D2, "07:00", "11:00"],
  ["zeynep", "arena", "great_arena", ["campus_west__0", 21, 8], WD, "15:00", "18:00"],
  ["zeynep", "terraces", "duel_terraces", ["campus_west", 54, 46], (s) => D2(s) && !(STORY.ladder && STORY.ladder.zeynepOff && STORY.ladder.zeynepOff(s)), "18:00", "22:00"],   // freie Abende: Dienstplan im Ladder-Modul
  ["bex", "studio", "broadcast_studio", ["campus_east__1", 10, 9], WD, "11:00", "14:00"],
  ["bex", "east", "broadcast_studio", ["campus_east", 34, 17], WD, "14:00", "18:00"],
  ["bex", "studio", "broadcast_studio", ["campus_east__1", 10, 9], ON(TUE, FRI), "18:30", "21:00"],
  ["bex", "bar", "bar", ["harbour__1", 16, 5], AND(NOT(TUE), (s) => !(s.day >= 11 && (s.day - 11) % 14 === 0)), "21:30", "23:59"],   // nicht an Movie-Night-Abenden (jeder zweite Donnerstag ab Tag 11; Bex am Projektor)
  ["bex", "town", "main_street", ["town_north", 40, 16], WE, "12:00", "18:00"],
  ["imara", "jobs", "job_board", ["gate__2", 7, 5], D2, "11:00", "14:00"],
  ["imara", "council", "council_room", ["campus_core__6", 5, 10], ON(MON, THU), "14:00", "17:00"],
  ["pilar", "council", "council_room", ["campus_core__6", 14, 10], WD, "12:00", "13:30"],
  ["pilar", "council", "council_room", ["campus_core__6", 14, 10], ON(MON, THU), "14:00", "17:00"],
  ["octavia", "council", "council_room", ["campus_core__6", 9, 4], ON(MON, THU), "14:00", "17:00"],
  ["ophelia", "lobby", "rare_lobby", ["gate__0", 6, 13], D2, "07:00", "11:00"],
  ["ophelia", "terraces", "duel_terraces", ["campus_west", 52, 44], D2, "14:00", "17:30"],
  ["ophelia", "caf", "cafeteria", ["campus_core__7", 5, 14], D2, "17:30", "20:30"],
  ["thandi", "spectral", "spectral_lobby", ["spectral", 38, 33], D2, "22:00", "23:59"],

  // First-Years (ab Tag 2; vorher stehen sie an ihren Plätzen aus 90-people.js)
  ["nathan", "room", "commons_room", ["commons__6", 4, 8], D2, "07:00", "07:40"],
  ["nathan", "room", "commons_room", ["commons__6", 4, 8], D2, "21:00", "23:59"],
  ["baylee", "green", "greenhouse", ["campus_east__3", 6, 7], D2, "08:00", "14:00"],
  ["baylee", "room", "commons_room", ["commons__6", 6, 8], D2, "21:30", "23:59"],
  ["ed", "row", "commons_beach", ["commons", 36, 24], D2, "07:00", "11:00"],
  ["ed", "arcade", "arcade", ["harbour__2", 8, 7], D2, "12:00", "14:00"],
  ["ed", "town", "main_street", ["town_north", 37, 25], D2, "18:00", "23:59"],
  ["pippa", "quad", "quad", ["campus_core", 37, 34], D2, "11:00", "14:00"],
  ["pippa", "town", "main_street", ["town_north", 31, 24], D2, "14:00", "18:00"],
  ["pippa", "lobby", "rare_lobby", ["gate__0", 18, 14], D2, "18:00", "22:00"],
  ["georgie", "lounge", "student_lounge", ["campus_east__5", 8, 5], D2, "08:00", "11:00"],
  ["georgie", "spectral", "spectral_terrace", ["spectral", 22, 44], D2, "14:00", "18:00"],
  ["mikoto", "quad", "quad", ["campus_core", 39, 26], D2, "18:00", "22:00"],
  ["inya", "arcade", "arcade", ["harbour__2", 12, 8], D2, "14:00", "18:00"],
  ["inya", "row", "commons_beach", ["commons", 22, 24], D2, "19:00", "23:59"],
  ["gideon", "terraces", "duel_terraces", ["campus_west", 59, 45], D2, "11:00", "14:00"],
  ["gideon", "shop", "card_shop", ["town_north__2", 6, 11], NOT(MON), "14:00", "18:00"],
  ["gideon", "terraces", "duel_terraces", ["campus_west", 59, 45], ON(MON), "14:00", "18:00"],
  ["gideon", "spectral", "spectral_terrace", ["spectral", 31, 43], D2, "18:00", "22:00"],
  ["tomi", "lounge", "student_lounge", ["campus_east__5", 11, 8], D2, "11:00", "14:00"],
  ["tomi", "sw", "pool", ["campus_sw", 42, 15], D2, "14:00", "18:00"],
  ["tomi", "arcade", "arcade", ["harbour__2", 15, 7], D2, "18:00", "22:00"],
  ["tomi", "arcade", "arcade", ["harbour__2", 15, 7], ON(FRI, SAT), "22:00", "23:59"],
  ["magnus", "spectral", "spectral_lobby", ["spectral", 30, 26], D2, "11:00", "14:00"],
  ["magnus", "terraces", "duel_terraces", ["campus_west", 60, 47], D2, "14:00", "18:00"],
  ["magnus", "shop", "card_shop", ["town_north__2", 9, 13], NOT(MON, FRI), "18:00", "20:00"],
  ["magnus", "shop", "card_shop", ["town_north__2", 9, 13], ON(FRI), "18:00", "21:30"],
  ["noor", "lib", "library", ["campus_core__0", 20, 9], D2, "14:00", "18:00"],
  ["noor", "judge", "classroom", ["campus_core__2", 8, 9], ON(MON), "19:00", "21:00"],
  ["noor", "quad", "quad", ["campus_core", 34, 33], D2, "22:00", "23:59"],
  ["livvie", "jobs", "job_board", ["gate__2", 4, 5], D2, "08:00", "11:00"],
  ["livvie", "row", "commons_beach", ["commons", 20, 22], D2, "14:00", "18:00"],
  ["jessica", "boutique", "boutique", ["town_north__1", 8, 7], ON(TUE, WED, THU, FRI, SAT), "09:00", "14:00"],
  ["jessica", "town", "main_street", ["town_north", 40, 16], ON(SUN, MON), "11:00", "14:00"],
  ["jessica", "caf", "cafeteria", ["campus_core__7", 9, 14], D2, "17:30", "20:30"],
  ["ashton", "town", "cafe", ["town_north", 30, 13], D2, "07:00", "14:00"],
  ["ashton", "theater", "theatre", ["campus_east__4", 12, 6], D2, "15:00", "21:00"],
  ["victoria", "caf", "cafeteria", ["campus_core__7", 9, 13], D2, "07:00", "09:30"],
  ["victoria", "lobby", "rare_lobby", ["gate__0", 14, 12], D2, "11:00", "14:00"],
  ["victoria", "boutique", "boutique", ["town_north__1", 11, 8], ON(TUE, WED, THU, FRI, SAT), "14:00", "17:00"],
  ["victoria", "quad", "quad", ["campus_core", 33, 35], ON(SUN, MON), "14:00", "17:00"],
  ["sunny", "pool", "pool", ["campus_sw__1", 14, 8], D2, "07:00", "21:30"],
  ["marit", "gate", "main_gate", ["gate", 36, 12], D2, "07:00", "11:00"],
  ["marit", "caf", "cafeteria", ["campus_core__7", 18, 13], D2, "11:30", "14:00"],
  ["marit", "studio", "broadcast_studio", ["campus_east__1", 8, 9], ON(TUE, FRI), "18:30", "21:00"],
  ["rana", "terraces", "duel_terraces", ["campus_west", 53, 47], D2, "07:00", "11:00"],
  ["rana", "terraces", "duel_terraces", ["campus_west", 53, 47], D2, "22:00", "23:59"],
  ["teobalt", "lib", "library", ["campus_core__0", 5, 12], D2, "08:00", "11:00"],
  ["teobalt", "lobby", "rare_lobby", ["gate__0", 10, 13], D2, "14:00", "18:00"],
  ["freddie", "tide", "tide_pools", ["tide", 26, 28], D2, "11:00", "17:00"],
  ["mikoto", "east", "design_lab", ["campus_east", 20, 16], D2, "11:00", "14:00"],
  ["freddie", "store", "campus_store", ["gate__1", 6, 8], (s) => s.day >= 8 && NOT(SUN)(s), "17:00", "20:00"],   // Kassenjob erst nach den Job-Aushängen (Spielgestalter 10.12.2026)
  ["hedda", "sw", "pool", ["campus_sw", 39, 14], D2, "11:00", "14:00"],
  ["hedda", "jobs", "job_board", ["gate__2", 9, 4], D2, "14:00", "18:00"],
  ["hedda", "laundry", "commons_laundry", ["commons__7", 14, 9], D2, "18:30", "22:00"],
  ["trixie", "sw", "infirmary", ["campus_sw", 20, 18], D2, "07:00", "11:00"],
  ["trixie", "green", "greenhouse", ["campus_east__3", 12, 9], D2, "14:00", "19:00"],
  ["maisie", "east", "chuck_workshop", ["campus_east", 47, 17], D2, "07:00", "11:00"],
  ["maisie", "harbor", "harbor", ["harbour", 30, 30], D2, "14:00", "18:00"],
  ["fiona", "lib", "library", ["campus_core__0", 8, 6], D2, "18:00", "21:00"],
  ["leona", "cafe", "cafe", ["town_north__0", 4, 8], D2, "08:00", "14:00"],
  ["leona", "light", "lighthouse", ["lighthouse", 48, 26], NOT(SAT, SUN), "14:00", "18:00"],
  ["leona", "arch", "card_archive", ["campus_core__0", 12, 9], ON(SAT, SUN), "14:00", "18:00"],
  ["leona", "lib", "library", ["campus_core__0", 26, 6], D2, "18:00", "22:00"],
  ["sammy", "theater", "theatre", ["campus_east__4", 9, 9], D2, "18:00", "21:00"],
  ["tobias", "laundry", "commons_laundry", ["commons__7", 6, 5], D2, "07:00", "11:00"],
  ["tobias", "boat", "boathouse", ["gate__3", 12, 8], D2, "14:00", "18:00"],
  ["tobias", "harbor", "harbor", ["harbour", 44, 35], D2, "18:00", "23:59"],
  ["dmitri", "row", "commons_shore", ["commons", 24, 37], D2, "11:00", "15:00"],
  ["dmitri", "east", "student_lounge", ["campus_east", 34, 41], D2, "18:00", "23:59"],
  ["viktor", "light", "lighthouse", ["lighthouse", 30, 22], D2, "07:00", "14:00"],
  ["viktor", "sw", "pool", ["campus_sw", 30, 25], D2, "18:00", "23:59"],
  ["branden", "lounge", "student_lounge", ["campus_east__5", 15, 12], D2, "14:00", "18:00"],
  ["sammy", "lounge", "student_lounge", ["campus_east__5", 18, 7], D2, "14:00", "18:00"],
  ["anni", "spectral", "spectral_lobby", ["spectral", 40, 32], D2, "07:00", "11:00"],
  ["anni", "gate", "main_gate", ["gate", 30, 20], WE, "14:00", "18:00"],
  ["anni", "spa", "spa", ["campus_sw__2", 17, 9], D2, "18:00", "22:00"],
  ["junho", "shop", "card_shop", ["town_north__2", 6, 7], NOT(MON), "09:00", "14:00"],
  ["junho", "store", "campus_store", ["gate__1", 12, 8], ON(MON), "11:00", "14:00"],
  ["junho", "gate", "main_gate", ["gate", 50, 18], WD, "14:00", "18:00"],
  ["junho", "east", "broadcast_studio", ["campus_east", 24, 15], WE, "14:00", "18:00"],
  ["junho", "lounge", "student_lounge", ["campus_east__5", 6, 10], D2, "18:00", "22:00"],
  ["eloise", "quad", "quad", ["campus_core", 27, 29], D2, "07:00", "11:00"],
  ["eloise", "cafe", "cafe", ["town_north__0", 9, 10], D2, "14:00", "17:00"],
  ["cas", "boat", "boathouse", ["gate__3", 10, 6], D2, "07:00", "10:00"],
  ["cas", "quad", "quad", ["campus_core", 42, 29], D2, "14:00", "18:00"],
  ["cas", "light", "lighthouse", ["lighthouse", 36, 26], D2, "18:00", "22:00"],
  ["rafa", "fish", "fish_market", ["harbour__0", 8, 7], D2, "07:00", "11:00"],
  ["rafa", "harbor", "harbor", ["harbour", 16, 24], D2, "11:00", "14:00"],
  ["rafa", "kitchen", "commons_kitchen", ["commons__0", 20, 5], D2, "15:00", "18:00"],
  ["eberhart", "gate", "main_gate", ["gate", 25, 14], D2, "11:00", "14:00"],
  ["eberhart", "gym", "gym", ["campus_sw__3", 14, 6], D2, "14:00", "18:00"],
  ["eberhart", "gate", "main_gate", ["gate", 25, 14], D2, "18:00", "23:59"],
  ["freya", "spa", "spa", ["campus_sw__2", 18, 7], D2, "14:00", "18:00"],
];

// Andere Figuren derselben Person (Szenen aus 90-people.js und späteren Dateien): steht sie dort, weicht die Zeile hier.
const OTHERS = {};
const othersOf = (sp) => { if (!OTHERS[sp]) { OTHERS[sp] = []; for (const l of Object.values(W.locations)) for (const o of (l.objects || [])) if (!o._amb && o.sprite === sp) OTHERS[sp].push(o); } return OTHERS[sp]; };
const shown = (o, s) => { try { return typeof o.when === "function" ? !!o.when(s) : (typeof cmpCond === "function" ? cmpCond(s, o.when) : o.when == null); } catch (e) { return false; } };
const busyElsewhere = (sp, s) => othersOf(sp).some(o => shown(o, s));
// Truth-or-Dare-Abend (Tag 3, 42-truth-or-dare.js): ab 21:30 sind Fionas Gäste an der Bonfire Pit
const todLate = (s) => !!DAYS.todTonight(s) && (s.minutes >= 1290 || s.minutes < 330);
// ── ABENDREGEL (Wunsch des Autors: „Abends, so ab acht, sollten die NPCs beginnen, sich in ihre Räume/Bungalows zu begeben …
//    Man sollte spüren, dass Zeit vergeht“). Gilt für alle Plätze dieser Datei (active), für STORY.talkAt (99-talk-route.js
//    wickelt jedes when ein) und setzt die Figuren dort ab, wo sie wohnen (Heim-Figuren, ebenfalls in 99-talk-route.js).
//   · Jede Figur hat eine feste Aufbruchszeit dep(id) zwischen 20:00 und 22:00 (Viertelstunden, aus dem Namen gerechnet, damit
//     nicht alle zugleich verschwinden) und eine Schlafenszeit bed(id) zwischen 22:00 und 23:00. Ab dep weichen ihre Tagesplätze;
//     Plätze in ihrem eigenen Wohnbereich (HOMEZONE) bleiben bis bed. Ab 23:00 schlafen alle (Ausnahmen: NIGHT).
//   · Wohnorte (Bibel cast.HOUSING): Commons = Veranda des eigenen Bungalows (dep bis bed), danach im Bungalow am eigenen Bett,
//     ab 23:00 schlafend („schläft“-Zeile beim Ansprechen). Rare Hall = Lobby/Common Room (gate__0), solange sie für Rowan offen
//     ist (bis 22:00, danach RESIDENTS ONLY), dann oben im Zimmer (von der Karte). Spectral Tower = Terrasse (das Atrium ist für
//     Rowan immer zu) bis bed, dann in der Suite (von der Karte). Kinder (Branden, Georgie) früher.
//   · Personal (STAFF) behält seine Arbeitsplätze (deren Zeiten enden von selbst) und ist ab 23:00 weg, außer Nachtdienst (NIGHT).
//   · Ausnahmen (Plätze bleiben bis zu ihrem eigenen Ende, höchstens bis 23:00): echte Abendereignisse (EVX: Bonfire Tag 5,
//     Night Market Tag 6, Judge Circle montags, Top Deck dienstags/freitags, Proben im Theater, Movie Night Tag 11 …), Abendorte
//     der Bibel (system.EVENING_PLACES: Bar, Main Street, Hafen, Café … und die Tower-Terrasse) bis ~22:00, Coin-Op Cove Fr/Sa bis 23:00.
//     Tag 1 erst nach dem Abendessen (supper_done). Am Truth-or-Dare-Abend sitzen die First-Years ab 21:30 am Feuer (todLate).
//   · Freya: 19:30–22:00 an der Feuerstelle (Tag 5: am Bonfire), 22:00–23:00 auf der Veranda von Bungalow 2 (freya_evening,
//     41-freya-evenings.js; 99-talk-route.js beschränkt den Platz aus 90-people.js auf ab 22:00), danach schlafend in Bungalow 2.
// STORY.evening: { dep, bed, kind, off(id, lid, s), phase(id, s), HOME, HOMEZONE }.
const EVE = (function () {
  const hash = (id) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h; };
  // Commons: [Bungalow-Karte, Nummer, Bett x, y, Veranda x, y] (Veranda auf der Karte commons; Bett = Stelle neben dem eigenen Bett)
  const C = {
    freya: ["commons__1", 2, 4, 5, 16, 25], hedda: ["commons__1", 2, 8, 5, 13, 24], trixie: ["commons__1", 2, 12, 5, 17, 24],
    inya: ["commons__2", 3, 4, 4, 22, 24], livvie: ["commons__2", 3, 8, 4, 20, 22], rana: ["commons__2", 3, 12, 4, 19, 23],
    maisie: ["commons__3", 4, 4, 5, 27, 25], fiona: ["commons__3", 4, 8, 5, 31, 24], leona: ["commons__3", 4, 12, 5, 32, 24],
    viktor: ["commons__4", 5, 2, 5, 35, 23], tomi: ["commons__4", 5, 6, 5, 33, 22], ed: ["commons__4", 5, 10, 5, 36, 22],
    sammy: ["commons__5", 6, 2, 5, 40, 23], tobias: ["commons__5", 6, 6, 5, 41, 25], dmitri: ["commons__5", 6, 10, 5, 42, 23],
    nathan: ["commons__6", 7, 2, 7, 49, 23], baylee: ["commons__6", 7, 4, 7, 49, 25],
  };
  // Rare Hall: Platz in Lobby und Common Room (gate__0); Spectral Tower: Platz auf der Terrasse (Karte spectral)
  const R = { eberhart: [3, 5], mikoto: [4, 7], teobalt: [10, 13], junho: [10, 7], cas: [14, 5], rafa: [15, 5], marit: [19, 5], eloise: [20, 5],
    noor: [12, 13], sunny: [21, 7], pippa: [18, 14], victoria: [14, 12], priya: [18, 7], ophelia: [6, 13], bex: [3, 12], imara: [16, 12],
    pilar: [20, 12], zeynep: [19, 13], shirin: [5, 14], felix: [5, 4], lucas: [8, 4], tariq: [12, 4], gani: [21, 12], brant: [9, 11], kenji: [7, 12] };
  // (Terrasse: gepflasterter Rand um das Becken, Reihen 39–42; ab Reihe 44 verdecken die Baumkronen die Figuren, im Becken steht niemand)
  const T = { georgie: [20, 40], jessica: [23, 39], anni: [22, 40], ashton: [26, 39], gideon: [33, 42], magnus: [27, 40], freddie: [31, 41],
    willas: [17, 40], octavia: [34, 39], dom: [35, 40], sebastian: [32, 40], baraka: [18, 39], branden: null, thandi: null };
  const AWAY = new Set(["cati", "keoni", "tavita"]);                          // Commons ohne Bungalow (Steward, Proctor, Botin): nur Wohnbereich
  const OWN = { wren: ["design_lab"], saoirse: ["boathouse", "beach_cove"] };   // wohnen, wo sie arbeiten (Bibel schedule Night)
  const DUTY = { zeynep: ["duel_terraces"] };                                   // Dienstplätze: bleiben bis zum Ende ihrer Zeile (Zeyneps Stempeltisch bis 22:00)
  const STAFF = new Set(["camille", "odalys", "rox", "hana", "ashdown", "vivienne", "santangel", "helical", "blum", "vicar", "chuck", "silas",
    "dex", "mika", "josie", "selene", "oru", "abel", "marrow", "isolde", "rex"]);
  const NIGHT = { camille: 1440, josie: 1440, tavita: 1410 };                    // Nachtdienst: Krankenstation, Tresen, Laternenrunde
  const KIDS = { branden: [1140, 1140], georgie: [1140, 1170] };               // Branden (10) und Georgie (14) gehen früh hinein (Thandi: Georgie „in bed by eight“)
  const COMMONS = ["commons_beach", "commons_room", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
  const HOMEZONE = { c: COMMONS, a: COMMONS, r: ["rare_lobby", "rare_common_room"], s: ["spectral_lobby", "spectral_terrace", "cliff_path"] };
  const EVENING_PLACES = ["bar", "night_market", "cafe", "main_street", "harbor", "festival_grounds", "boutique", "inn", "spectral_terrace", "rooftop_garden"];
  // Abendereignisse: Plätze an diesem Ort bleiben bis zu ihrem eigenen Ende (Bibel calendar.EVENTS / RECURRING)
  const EVX = [
    ["bonfire_pit", (s) => s.day === 5], ["night_market", (s) => s.day === 6], ["classroom", (s) => s.day >= 2 && DOW(s) === MON],
    ["broadcast_studio", (s) => s.day >= 2 && (DOW(s) === TUE || DOW(s) === FRI)], ["theatre", ALL], ["student_lounge", (s) => s.day === 11],
    ["beach_cove", (s) => s.day === 12], ["commons_kitchen", (s) => s.day === 10 || s.day === 18], ["gym", (s) => s.day === 15],
    ["duel_terraces", (s) => s.day === 16], ["arcade", (s) => s.day >= 2 && (DOW(s) === FRI || DOW(s) === SAT)],
  ];
  const kind = (id) => C[id] ? "c" : R[id] ? "r" : (id in T) ? "s" : AWAY.has(id) ? "a" : OWN[id] ? "o" : STAFF.has(id) ? "x" : null;
  const dep = (id) => id === "freya" ? 1170 : KIDS[id] ? KIDS[id][0] : 1200 + (hash(id) % 9) * 15;
  const bed = (id) => { if (id === "freya") return 1380; if (KIDS[id]) return KIDS[id][1];
    const d = dep(id); return Math.min(1380, Math.max(1320 + ((hash(id) >>> 4) % 5) * 15, d + 30)); };
  // Uhrzeit des Abends: nach Mitternacht zählt die Nacht weiter (00:30 = 24:30), Morgen ab 05:30
  const clock = (s) => s.minutes < 330 ? s.minutes + 1440 : s.minutes;
  const live = (s) => !!s && (s.day >= 2 || (s.day === 1 && !!(s.flags || {}).supper_done && (s.vars || {}).pl_phase === "done"));
  // off: soll ein Platz (Figur id, Ort lid) jetzt weichen?
  const off = (id, lid, s) => {
    if (!live(s)) return false;
    const k = kind(id), m = clock(s); if (!k) return false;
    if (k === "x") return m >= (NIGHT[id] || 1380);
    if (NIGHT[id] && m < NIGHT[id]) return false;
    if (m < dep(id)) return false;
    if (m >= 1380) return true;                                                    // ab 23:00 schlafen alle
    if ((DUTY[id] && DUTY[id].indexOf(lid) >= 0) || (lid === "duel_terraces" && STORY.ladder && STORY.ladder.onDuty && STORY.ladder.onDuty(s, id))) return false;   // Stempeltisch-Dienst (Ladder-Modul)
    if ((k === "o" ? OWN[id] : HOMEZONE[k]).indexOf(lid) >= 0) return k === "o" ? false : m >= (k === "r" ? Math.min(bed(id), 1320) : bed(id));
    for (const [l, f] of EVX) if (l === lid && f(s)) return false;
    if (EVENING_PLACES.indexOf(lid) >= 0) return m >= Math.max(dep(id), 1320 + (hash(id) % 3) * 10);
    return true;
  };
  // phase: wo die Figur gerade wohnt – "porch" | "room" | "sleep" | "lobby" | "terrace" | "pit" | null (nicht auf der Karte)
  const phase = (id, s) => {
    if (!live(s) || (s.flags || {})["follow_" + id]) return null;
    if (FIRST.has(id) && todLate(s)) return null;
    const k = kind(id), m = clock(s);
    if (!k || k === "x" || k === "a" || k === "o" || m < dep(id)) return null;
    if (k === "c") { if (id === "freya" && m < 1320) return "pit"; return m < bed(id) ? "porch" : m < 1380 ? "room" : "sleep"; }
    if (k === "r") return m < Math.min(bed(id), 1320) && !lockText("gate__0", s) ? "lobby" : null;
    if (k === "s") return T[id] && m < bed(id) ? "terrace" : null;
    return null;
  };
  // Stelle je Phase: [Karte, x, y] und Ort der Geschichte
  const spot = (id, ph) => {
    if (C[id]) { const c = C[id]; return ph === "porch" ? [["commons", c[4], c[5]], "commons_beach"] : ph === "pit" ? [["commons", 45, 37], "bonfire_pit"] : [[c[0], c[2], c[3]], "commons_beach"]; }
    if (R[id]) return [["gate__0", R[id][0], R[id][1]], "rare_lobby"];
    if (T[id]) return [["spectral", T[id][0], T[id][1]], "spectral_terrace"];
    return null;
  };
  const num = (id) => C[id] ? C[id][1] : null;
  return { dep, bed, kind, off, phase, spot, num, HOME: { C, R, T }, HOMEZONE, STAFF, NIGHT, EVX };
})();
const active = (r, s) => !!s && r[4](s) && s.minutes >= HM(r[5]) && s.minutes < HM(r[6]) + (r[6] === "23:59" ? 1 : 0)
  && !(FIRST.has(r[0]) && todLate(s)) && !(s.flags && s.flags["follow_" + r[0]]) && !EVE.off(r[0], r[2], s) && !busyElsewhere(r[0], s);
const at = (id, s) => { for (const r of PLAN) if (r[0] === id && active(r, s)) return r[1]; return null; };

// Namen für Figuren, die das People-Fenster noch nicht kannte (Deck nur Name und Helden; Rowan lernt es erst mit DECK)
if (typeof DATA !== "undefined") {
  const P = (name, first, deck, heroes) => ({ name, first, romance: false, deck: { name: deck, heroes, key: [] }, bonds: [] });
  const add = {
    camille: P("Camille Moreau", "Camille", "Night Shift", ["Johanna, Crusader of Light", "Saya, the Plant Princess", "Tarleinn the Traveler"]),
    wren: P("Wren Ishikawa", "Wren", "Prototype Puppets", ["Tri Fecta, the Puppet Master", "Omikron, the Faceless Illusionist", "Kohta, the Silent Observer"]),
    bex: P("Bex Calloway", "Bex", "Snow Day", ["Klaus, the Cult Leader", "Silent Water Mizune", "Rafflesia, the Poison Princess"]),
    shirin: P("Shirin Daneshvar", "Shirin", "Pop Quiz", ["Great Detective Doq", "Timeless King Zi", "Friedhelm, the Misled Avenger"]),
    saoirse: P("Saoirse Flynn", "Saoirse", "Deepsea Terror", ["Teppes, the Deepsea Vampire", "Siphem, the Deepsea Demon", "Barker, the Monster Tamer"]),
    priya: P("Priya Raman", "Priya", "Pew-Pew!", ["Kazena, the Storming Rebel", "Bow Sniper Darge", "Treasure Huntress Semi"]),
    willas: P("Willas Tann", "Willas", "Suicide Bombers", ["Ida, the Adept of Destruction", "Bomb Berserker Bartas", "Treasure Huntress Semi"]),
    imara: P("Imara Adeyemi", "Imara", "Double Entry", ["Krates, the Smartass", "Koperniko, the Stargazer", "Kassaran, Seer of Everything"]),
    pilar: P("Pilar Estévez", "Pilar", "Full House", ["Pinta, the Singing Ship", "Tempeste Moana, the Rain Singer", "Alice, the Transfer Student"]),
    ophelia: P("Ophelia Capulet", "Ophelia", "Last Day", ["Damus, the Prophet of Apocalypse", "Tazune, the Angry Hot-Blood", "Tempeste, the Weather Fairy"]),
    thandi: P("Thandi Mokoena", "Thandi", "Five Signatures", ["Beato, the Butterfly Witch", "Archibald, the Archmage", "Tempeste, the Weather Fairy"]),
    ashdown: P("Prof. Imogen Ashdown", "Ashdown", "Field Collection", ["Legendary Explorer Dajan", "Xiong, the Bamboo Guardian", "Taio, the Sun Fencer"]),
    vivienne: P("Ms. Vivienne Laurent", "Laurent", "Encore", ["Cute Starlet Megu", "Lilly, the Charming Infiltrator", "Gabby, the Boarding Broad"]),
    rox: P("Coach Roxanne Delgado", "Delgado", "Leg Day", ["Alex, Trainer of Heroes", "Arnold, the Maximum Lotl", "Ghuanjun, the Undead Martial Artist"]),
  };
  for (const [k, v] of Object.entries(add)) if (DATA.people && !DATA.people[k]) DATA.people[k] = v;
  Object.assign(DATA.alias = DATA.alias || {}, Object.assign({
    camille: "Nurse in a white cap", wren: "Girl in pajamas and a gold jacket", bex: "Girl with a cat-eared headset", shirin: "Girl at the tutor desk",
    saoirse: "Barefoot girl with copper curls", priya: "Girl with an archer's wrist guard", willas: "Red-haired boy with rolled sleeves", imara: "Girl with a ledger",
    pilar: "Girl with a red-ribboned ponytail", ophelia: "Girl with chopped blond hair", thandi: "Tall girl with a sign-out book", ashdown: "Woman in a field vest",
    vivienne: "Woman in a stage blazer", rox: "Woman with a whistle", cati: "Girl with a mail satchel", octavia: "Girl with a council sash", zeynep: "Girl with a stamp"
  }, DATA.alias));
}

// ── Türen: wann ein Raum zu ist, und was Rowan dann sagt ──
const FIRSTDAY = (what) => (s) => s.day === 1
  ? (s.minutes < 810 ? "First day. " + what + " can wait; I've a bungalow to find and a placement hanging over me." : "First day. " + what + " can wait till tomorrow. I've had enough new rooms for one day.")
  : null;
const TXT = (d1, other) => (s) => (d1 && d1(s)) || (typeof other === "function" ? other(s) : other);
const LOCKS = {
  // Training des Battle Teams: werktags 15–18 Uhr, das erste des Semesters an Tag 2 (Dienstag) um 15 Uhr (PLAN: WD = ab Tag 2)
  campus_west__0: [AND(WD, H("15:00", "18:00")), (s) => "Both doors are chained. A card behind the glass: BATTLE TEAM PRACTICE · WEEKDAYS 3–6 PM · STANDS OPEN DURING PRACTICE."
    + (s.day === 1 ? " Chalked underneath: FIRST PRACTICE OF TERM · TUESDAY. So, tomorrow at three." : DOW(s) >= SAT ? " It's the weekend. Nothing for me in there till Monday." : s.minutes < 900 ? " Not till three, then." : " Nothing for me in there now.")],
  campus_core__0: [H("08:00", "22:00"), "The Library is dark. OPEN 8 AM TO 10 PM · SILENCE, PLEASE."],
  // Orientation (Tag 2, Türen 08:30–10:54) spielt 50-orientation.js (STORY.orientation.open); Unterricht (ab Tag 3, werktags
  // 09:00–10:30 und 11:30–13:00) läuft noch ohne Szene; der Satz sagt nur, was gerade drinnen ist.
  campus_core__1: [(s) => !!(STORY.orientation && STORY.orientation.open(s)), (s) => s.day === 1 ? "Monia Hall. Nobody is lecturing anybody yet. A card on the doors: ORIENTATION · TOMORROW · 9 AM."
    : s.day === 2 && s.minutes < 540 ? "Monia Hall. ORIENTATION · 9 AM, says the card on the doors. Still locked."
    : s.day === 2 && s.minutes < 660 && s.flags && s.flags.or_hall_left ? "I walked out of Orientation. Walking back in, in front of everyone, isn't going to happen."
    : s.day === 2 && s.minutes >= 654 && s.minutes < 660 ? "Monia Hall. Empty again: the whole first year has gone down to the fountain."
    : s.day === 2 && s.minutes < 660 ? "Monia Hall. Behind the doors, a microphone and the whole first year being welcomed. Orientation."
    : s.day >= 3 && DOW(s) <= FRI && (H("09:00", "10:30")(s) || H("11:30", "13:00")(s)) ? "Monia Hall. A lecture is on; the doors stay shut till the bell."
    : "Monia Hall. Empty between lectures, and I'm not about to sit in an empty one."],
  campus_core__2: [AND(ON(MON), H("19:00", "21:00")), "Seminar Room 2B is locked. A note on the door: JUDGE CIRCLE · MONDAYS 7 PM."],
  campus_core__3: [NEVER, "The stair door to the clock room is locked. A tag on the latch: KEY WITH MR. GRIEVE."],
  campus_core__4: [AND(WD, H("14:00", "17:00")), TXT(FIRSTDAY("The Faculty Wing"), "The Faculty Wing. OFFICE HOURS WEEKDAYS 2–5 PM · STAFF ONLY OTHERWISE. I'll come back with a reason.")],
  campus_core__5: [NEVER, "The Chancellor's Office. BY APPOINTMENT, says the brass. I haven't got one, and I'd rather not need one."],
  campus_core__6: [OR(AND(D1, H("12:30", "17:30")), AND(WD, H("12:00", "13:30")), AND(ON(MON, THU), H("14:00", "17:00"))),
    "The Student Council Chamber is locked. PETITIONS WEEKDAYS AT NOON · SESSIONS MON & THU 2 PM."],
  campus_core__7: [OR(AND(D1, H("11:30", "14:00")), AND(D2, OR(H("07:00", "09:30"), H("11:30", "14:00"), H("17:30", "20:30")))),
    (s) => "The Mess has its shutters down. BREAKFAST 7–9:30 · LUNCH 11–2 · DINNER 5:30–8:30." + (s.day === 1 ? " Tonight Mama is feeding the Commons anyway." : "")],
  campus_east__1: [AND(WD, OR(H("11:00", "14:00"), AND(ON(TUE, FRI), H("18:30", "21:00")))), TXT(FIRSTDAY("The Broadcast Studio"), "The ON AIR lamp is dark and the studio door is locked. THE TOP DECK · LIVE TUE & FRI · DOORS 6:30 · ON AIR 7 PM.")],
  // Founder's Story Hour (Bibel): ab Tag 15 montags 15:00–16:45 offen
  campus_east__2: [(s) => s.day >= 15 && (s.day - 1) % 7 === 0 && s.minutes >= 900 && s.minutes < 1005, "Chuck's Workshop. The half-door is bolted from inside, and something in there is ticking. Not my business."],
  campus_east__3: [AND(D2, H("08:00", "19:00")), TXT(FIRSTDAY("The greenhouse"), "The greenhouse is locked. OPEN IN DAYLIGHT, says a tag on the handle.")],
  campus_east__4: [AND(D2, H("15:00", "21:00")), TXT(FIRSTDAY("The theater"), "The Little Theater. REHEARSALS 3–9 PM, says the board; right now the doors are shut.")],
  campus_east__5: [AND(D2, H("08:00", "22:00")), TXT(FIRSTDAY("The Student Lounge"), "The Student Lounge is shut. OPEN 8 AM TO 10 PM. Chairs up, lights off.")],
  campus_sw__1: [OR(AND(D1, H("10:30", "18:00")), AND(D2, H("07:00", "21:30"))), "POOL CLOSED · LIFEGUARD OFF DUTY. The water is black behind the glass."],
  campus_sw__2: [AND(D2, H("14:00", "22:00")), TXT(FIRSTDAY("The spa"), "The Campus Spa. AFTERNOONS AND EVENINGS ONLY. Shut now, and I'm not the spa type anyway.")],
  campus_sw__3: [AND(D2, H("07:00", "22:00")), TXT(FIRSTDAY("The gym"), "The Gymnasium is locked. OPEN TRAINING 7 AM TO 10 PM.")],
  gate__0: [OR(AND(D1, H("10:30", "17:30")), AND(D2, H("07:00", "22:00"))), "Rare Hall's front desk is closed. RESIDENTS ONLY AFTER 10 PM, and I'm Commons."],
  gate__1: [OR(AND(D1, H("11:00", "18:00")), AND(NOT(SUN, WED, SAT), H("08:00", "20:00")), AND(FERRYDAY, H("09:30", "20:00"))),
    (s) => FERRYDAY(s) && s.minutes >= 420 && s.minutes < 570 ? "A card in the store window: FERRY MORNING · MAIL WINDOW OPENS 9:30 · C." : "The Campus Store is closed. MON–SAT, 8 AM TO 8 PM."],
  gate__2: [AND(D2, H("08:00", "18:00")), TXT(FIRSTDAY("The Job Board"), "The Job Board. New slips go up Monday mornings; there's nothing on it I could do right now.")],
  harbour__0: [AND(D2, H("07:00", "11:00")), TXT(FIRSTDAY("The Fish Market"), "The Fish Market is hosed down and shuttered. MORNINGS ONLY.")],
  harbour__1: [AND(NOT(TUE), H("18:00", "23:59")), TXT(FIRSTDAY("The Mulligan"), (s) => DOW(s) === TUE ? "The Mulligan is closed on Tuesdays. A chalkboard says so, with feeling." : "The Mulligan opens in the evening. The door won't move.")],
  harbour__2: [AND(D2, OR(H("12:00", "22:00"), AND(ON(FRI, SAT), H("22:00", "23:59")))), TXT(FIRSTDAY("The arcade"), "Coin-Op Cove is dark. NOON TO 10 PM, FRI & SAT TILL LATE.")],
  harbour__3: [NEVER, "The Drowned Anchor takes guests and their families. I'm neither."],
  town_north__0: [AND(D2, H("08:00", "17:00")), TXT(FIRSTDAY("Café Cantrip"), "Café Cantrip is closed. MORNINGS AND AFTERNOONS, EVERY DAY.")],
  town_north__1: [AND(ON(TUE, WED, THU, FRI, SAT), H("09:00", "17:00")), TXT(FIRSTDAY("Maison Topdeck"), "Maison Topdeck. TUE–SAT, 9–5 · FITTINGS BY APPOINTMENT. Not my kind of shop anyway.")],
  town_north__2: [AND(NOT(MON), OR(H("09:00", "20:00"), AND(ON(FRI), H("20:00", "21:30")))), TXT(FIRSTDAY("The Sleeve & Binder"),
    (s) => DOW(s) === MON ? "The Sleeve & Binder is closed on Mondays. I press my nose to the glass anyway." : "The Sleeve & Binder is closed for the night. TUE–SUN, 9 TO 8 · FRIDAY NIGHT DRAFT.")],
  // Pfandhaus (Bibel places.pawn_shop, Arc 1 K17): Di–Sa 10–17 Uhr
  town_north__3: [AND(ON(TUE, WED, THU, FRI, SAT), H("10:00", "17:00")), TXT(FIRSTDAY("Second Draw Pawn & Loan"), "Second Draw Pawn & Loan. The grille is down. A brass plate: TUE–SAT, 10–5. I've nothing to pawn anyway.")],
  // Text hängt davon ab, ob Mr. Grieve gerade vor dem Leuchtturm steht (93-talk-g7.js: Tag 1 15–18, ab Tag 2 täglich 16–20)
  lighthouse__0: [NEVER, (s) => ((s.day === 1 && s.minutes >= 900 && s.minutes < 1080) || (s.day >= 2 && s.minutes >= 960 && s.minutes < 1200))
    ? "The lighthouse door is locked. VISITORS CLIMB BY THE KEEPER'S LEAVE. The keeper is right there, and he has not offered."
    : "The lighthouse door is locked. VISITORS CLIMB BY THE KEEPER'S LEAVE. No keeper in sight."],
  spectral__0: [NEVER, "Spectral Tower. BY INVITATION, the sign says, and the concierge behind the glass looks as if he means it."],
  umbra__0: [NEVER, "Umbra House is a building site behind a steel fence: RESTORATION WORKS · NO UNAUTHORIZED ENTRY. On the old gate, the old notice: STRUCTURAL DAMAGE · NO ENTRY · BY ORDER."],
  umbra__1: [NEVER, "The Old Observatory is padlocked. A card in the door: ASTRONOMY CLUB · OPEN NIGHT ON THE NOTICEBOARD."],
  radio__0: [NEVER, "A relay hut with a padlock and a warning sign. Nothing in there for me."],
  radio__1: [NEVER, "A store room, padlocked. Nothing in there for me."],
  ruins__0: [NEVER, "The gate in the rock doesn't open. It doesn't even look like it was meant to."],
  caldera__0: [NEVER, "The Lava Tubes: unlit, unmapped, and I've got a pocket flashlight. Not today."],
  print_works__0: [NEVER, "The doors of the Old Print Works are nailed shut, and the nails are older than I am."],
  sea_cave__0: [NEVER, "The sea is right in the mouth of the cave. Not today."],
  orchard__0: [NEVER, "The packing shed is padlocked. The orchard has its own business."],
  orchard__1: [NEVER, "A store shed with a padlock. Nothing in there for me."],
  commons__8: [NEVER, "The Steward's House. Nobody answers; a slip on the door says REPAIRS: LEAVE A NOTE."],
  commons__0: [OR(D1, H("05:00", "22:30")), "Mama's kitchen is dark. The last dish is dry, and Mama is asleep, or pretending to be."],
};
const lockText = (to, s) => { const r = LOCKS[to]; if (!r || !s || r[0](s)) return null; const t = r[1]; return typeof t === "function" ? t(s) : t; };
let lastLock = { to: null, t: 0 };
const blocked = (to, from) => {
  const st = (typeof S !== "undefined") ? S : null, txt = lockText(to, st); if (!txt) return false;
  const now = Date.now();
  if (lastLock.to !== to || now - lastLock.t > 2500) {
    const who = (typeof PN === "function") ? PN() : "Dexter", say = (typeof sub === "function") ? sub(txt) : txt;
    try { if (typeof CMAP !== "undefined" && CMAP && CMAP.say) CMAP.say(who, say, true); } catch (e) {}
  }
  lastLock = { to, t: now };
  return true;
};
STORY.ambient = { at, lockText, blocked, PLAN, LOCKS, active };
STORY.evening = EVE;

// Türen: _tail.html reicht canEnter an die Karte durch und fragt dabei STORY.ambient.blocked.

// ── Lilia-Hinweise: ansehbare Stellen in der Arena und vor ihrer Tür ──
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const L5 = (id, label, map, x, y, sc) => ({ id: "great_arena:" + id, label, map, tx: x, ty: y, lid: "great_arena", action: { id, scene: sc } });
    return [
      L5("banners", "Look up at the banners", "campus_west__0", 15, 3, "amb_arena_banners"),
      L5("cabinet", "Look into the trophy cabinet", "campus_west__0", 16, 6, "amb_arena_cabinet"),
      L5("plinth", "Read the champions' plinth", "campus_west__0", 17, 20, "amb_arena_plinth"),
      L5("bench", "The bench by the players' tunnel", "campus_west__0", 8, 3, "amb_arena_bench"),
      L5("notice", "Read the notice case", "campus_west", 40, 44, "amb_arena_notice"),
      L5("facade", "Look up at the arena banners", "campus_west", 39, 41, "amb_arena_facade"),
    ];
  });
}

// ───────── Szenen ─────────
const OUTSIDE = (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside;
const VIEW = { bg: "@view", when: OUTSIDE };
const AT = (id, k) => (s) => at(id, s) === k;
const NEW = (id) => (s) => !s.flags["met_" + id];
const ODD = (s) => s.day % 2 === 1, EVEN = (s) => s.day % 2 === 0;
// Verteiler: erst Kennenlernen (wenn noch nicht bekannt), dann der Abschnitt des aktuellen Ortes, sonst "any"
const ROUTE = (id, keys) => [VIEW, { when: NEW(id), jump: "meet" }, { label: "go" }, ...keys.map(k => ({ when: AT(id, k), jump: k })), { jump: "any" }];
const DONE = [{ label: "out" }, { talk: true, time: 5 }];

// ── Personal ──
scene("amb_camille", {
  steps: [
    ...ROUTE("camille", []),
    { label: "meet" },
    { text: "A young woman in a white nurse's uniform is writing in a chart at the desk, a white cap with a green cross pinned on, and a pink clip losing its fight with her hair." },
    { say: "camille", alias: "Nurse in a white cap", text: "\"Hello. You're not bleeding, so you're either lost or curious. I'm Nurse Moreau. Sprains, splinters, homesickness. All three are treatable.\"" },
    LEARN("camille_x_short_of_sleep"),
    MET("camille", "Nurse Moreau"),
    NOTE("camille", "The Academy's nurse. Young, kind, and plainly short of sleep."),
    { jump: "out" },
    { label: "any" },
    { when: (s)=>s.minutes < 660, say: "camille", text: "\"Morning clinic. Two sprained wrists and a boy who shuffled a deck into his own eye. It's a peaceful practice.\"" },
    { when: (s)=>s.minutes >= 660 && s.minutes < 1080 && ODD(s), say: "camille", text: "\"Sit, if you like. When did you last eat? No, truly. I can tell, you know. It's my whole job.\"" },
    Object.assign(LEARN("camille_2"), { when: (s)=>s.minutes >= 660 && s.minutes < 1080 && ODD(s) }),
    { when: (s)=>s.minutes >= 660 && s.minutes < 1080 && EVEN(s), say: "camille", text: "\"Mama Odalys sends soup up here without being asked. If you see her before I do, tell her the left burner is forgiven.\"" },
    Object.assign(LEARN("odalys_x_feeds_infirmary"), { when: (s)=>s.minutes >= 660 && s.minutes < 1080 && EVEN(s) }),
    { when: (s)=>s.minutes >= 1080, say: "camille", text: "\"Evening shift. I'm fine. I slept on Tuesday.\" She almost manages to make it sound like a joke." },
    Object.assign(LEARN("camille_x_short_of_sleep"), { when: (s)=>s.minutes >= 1080 }),
    { jump: "out" },
    ...DONE
  ]
});

scene("amb_odalys", {
  steps: [
    ...ROUTE("odalys", ["kitchen"]),
    { label: "meet" },
    { label: "kitchen" },
    { when: (s)=>s.minutes < 600, text: "Coffee, beans on a low flame, and the radio tuned to boleros. Mama Odalys is cutting bread against her chest with a knife that has outlived three owners." },
    Object.assign(LEARN("odalys_x_boleros"), { when: (s)=>s.minutes < 600 }),
    { when: (s)=>s.minutes < 600, say: "odalys", text: "\"Early bird. Sit. There is coffee, and if you say you don't drink coffee, there is coffee with milk.\"" },
    { when: (s)=>s.minutes >= 600 && s.minutes < 1080 && ODD(s), say: "odalys", text: "\"No, no, you hold the knife like you are angry at the onion. Look. Like this.\" She hands it back. \"Now you. Good. Now I have help, and you have a skill.\"" },
    { when: (s)=>s.minutes >= 600 && s.minutes < 1080 && EVEN(s), say: "odalys", text: "\"Twelve years I have had this stove. The left burner and I are not on speaking terms. Don't stand near it, mijo; it takes sides.\"" },
    Object.assign(LEARN("odalys_x_left_burner", "odalys_habit"), { when: (s)=>s.minutes >= 600 && s.minutes < 1080 && EVEN(s) }),
    { when: (s)=>s.minutes >= 1080, text: "The long table is wiped, the benches pushed in. Mama Odalys is drying the last of the pots and humming along to something slow on the radio." },
    { when: (s)=>s.minutes >= 1080, say: "odalys", text: "\"Who was crying on the boardwalk last night? Don't tell me nobody. I have ears. Go and see that everybody on your porch is all right.\"" },
    Object.assign(LEARN("odalys_2"), { when: (s)=>s.minutes >= 1080 }),
    { jump: "out" },
    { label: "any" },
    { say: "odalys", text: "\"Out from under my feet, or pick up a towel. Those are the two choices in this kitchen.\"" },
    ...DONE
  ]
});

scene("amb_rox", {
  steps: [
    ...ROUTE("rox", ["gym", "arena"]),
    { label: "meet" },
    { say: "rox", alias: "Woman with a whistle", text: "\"Wildcard. Delgado. I coach the Battle Team and Physical Conditioning. I watched your placements. Your hands shake because your legs are weak. Don't argue, it's science.\"" },
    LEARN("rox_1"),
    TELL("rox", "rowan_x_hands_shake"),
    MET("rox", "Coach Delgado"),
    { jump: "go" },
    { label: "gym" },
    { when: ODD, say: "rox", text: "\"Rookie! Three laps, then come back and tell me about your nerves. Nobody ever lost a final feeling fresh.\"" },
    Object.assign(LEARN("rox_1"), { when: ODD }),
    { when: EVEN, say: "rox", text: "\"Morning crowd's the honest crowd. Nobody's here to be seen at seven. Grab a rope or get out of the doorway.\"" },
    { jump: "out" },
    { label: "arena" },
    { text: "Coach Delgado stands at the edge of the stage with a stopwatch in her fist, watching hands rather than cards." },
    LEARN("rox_x_watches_hands"),
    { when: ODD, say: "rox", text: "\"Stands are open, rookie. Stage isn't. Sit where I can see you and don't heckle my reserves.\"" },
    { when: EVEN, say: "rox", text: "\"Captain runs her own book on who plays. I don't pick the team. I keep it alive. Different job.\" A whistle blast. \"Tann! Again!\"" },
    NOTE("rox", "Coaches the Battle Team. Says she keeps the team alive; the captain picks who plays."),
    Object.assign(LEARN("rox_2", "rox_habit"), { when: EVEN }),
    { jump: "out" },
    { label: "any" },
    { say: "rox", text: "\"Rookie. Legs.\" She points two fingers at her own eyes, then at you, and walks on." },
    ...DONE
  ]
});

scene("amb_hana", {
  steps: [
    ...ROUTE("hana", ["faculty", "judge"]),
    { label: "meet" },
    { say: "hana", text: "\"Mr. Vance. We met over a holo-table. I am Ms. Kirishima, Rules and Judging.\"" },
    MET("hana", "Ms. Kirishima"),
    { jump: "go" },
    { label: "faculty" },
    { text: "Ms. Kirishima's office door stands open: a desk, a kettle, a stack of attendance sheets squared to the millimeter. She adjusts the black brace on her wrist and stops when she sees you." },
    LEARN("hana_3"),
    { when: ODD, say: "hana", text: "\"Office hours. If you have a rules question, ask it precisely. If you have a career question, ask Ms. Laurent; she enjoys them.\"" },
    { when: EVEN, say: "hana", text: "\"A penalty is not a punishment, Mr. Vance. It is the game telling you the truth about what you did. Was there something?\"" },
    { jump: "out" },
    { label: "judge" },
    { text: "Seminar Room 2B, Monday evening: four tables pushed together, a stack of rulings in plastic sleeves, and the Judge Circle arguing very quietly about the timing of a single trigger." },
    LEARN("hana_x_judge_circle"),
    { say: "hana", text: "\"Observers sit at the back and do not say 'I guess'. There is no 'I guess' step in the turn structure.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "hana", text: "\"Mr. Vance.\" A nod, exact as a ruling." },
    ...DONE
  ]
});

scene("amb_ashdown", {
  steps: [
    ...ROUTE("ashdown", ["sw", "faculty"]),
    { label: "meet" },
    { text: "A woman in a sun-faded field vest with too many pockets, a pencil through the knot of her auburn hair, is looking north at the volcano. She stops when she sees you see her doing it." },
    LEARN("ashdown_x_watches_volcano"),
    { say: "ashdown", alias: "Woman in a field vest", text: "\"Imogen Ashdown. Lore and History of the Game. You're the late admission. Welcome to Caldera Key; please don't climb anything.\"" },
    { flag: "ashdown_first_name" },
    LEARN("ashdown_1"),
    MET("ashdown", "Prof. Ashdown"),
    NOTE("ashdown", "Teaches Lore and the History of the Game. Looks at the volcano often, and never for long."),
    { jump: "out" },
    { label: "sw" },
    { label: "faculty" },
    { when: ODD, say: "ashdown", text: "\"Office hours, Mr. Vance. If it's about the reading list, sit. If it's about the ruins, that's outside the syllabus, and outside the fence.\"" },
    Object.assign(LEARN("ashdown_habit", "ashdown_dislike_5"), { when: ODD }),
    { when: EVEN, say: "ashdown", text: "\"The surface mosaics are decorative. Probably. That's the published view, and it's the one in the exam.\" She caps her pen. \"Strong tea, if you want some. Tin mugs only.\"" },
    Object.assign(LEARN("ashdown_like_5"), { when: EVEN }),
    { jump: "out" },
    { label: "any" },
    { say: "ashdown", text: "\"Mr. Vance. Stay on the paths.\"" },
    ...DONE
  ]
});

scene("amb_vivienne", {
  steps: [
    ...ROUTE("vivienne", ["harbor", "studio", "cafe"]),
    { label: "meet" },
    { text: "Honey-blonde waves set as if for a camera, red lipstick, a stage blazer over silk. The voice, when it comes, is one you have heard before and cannot place." },
    { say: "vivienne", alias: "Woman in a stage blazer", text: "\"Welcome back. Vivienne Laurent. Yes, that one. Casting and Media. You're the Wildcard, darling; you've no idea how good that sounds in a headline.\"" },
    LEARN("vivienne_x_famous_caster", "vivienne_habit"),
    MET("vivienne", "Ms. Laurent"),
    NOTE("vivienne", "Teaches Casting and Media. A famous caster until recently; 'retired at the top'."),
    { jump: "go" },
    { label: "harbor" },
    { say: "vivienne", text: "\"I came down to look at the boats. Boats don't need a good angle. I've been trying to catch one out all morning.\"" },
    { jump: "out" },
    { label: "studio" },
    { text: "Midday class in the Broadcast Studio: six black-jacketed students at the desks, one red light, and Ms. Laurent pacing in front of the camera like a cat in front of a fish tank." },
    { when: ODD, say: "vivienne", text: "\"Never say 'he plays a card'. He stakes it. He slams it. He offers it up like a bad apology. Again, from the top.\"" },
    { when: EVEN, say: "vivienne", text: "\"Saturday the Top Deck carries the Kaboom Pro League, and one of the names on that table is ours. Make me care about her in one sentence. Go.\"" },
    Object.assign(LEARN("lilia_x_pro_league"), { when: EVEN }),
    { jump: "out" },
    { label: "cafe" },
    { say: "vivienne", text: "\"Weekend, darling. I'm off the air. This is my face with nobody watching.\" She looks over her sunglasses. \"Well. Almost nobody.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "vivienne", text: "\"Darling.\" Two fingers raised from the cup, as if to a camera." },
    ...DONE
  ]
});

// ── obere Jahrgänge ──
scene("amb_wren", {
  steps: [
    ...ROUTE("wren", []),
    { label: "meet" },
    { text: "The Design Lab smells of ink and toast. Under the print rack a girl in lilac pajamas and a paint-spattered gold jacket is cutting cards out of a printed sheet, three pencils in her bun." },
    { say: "wren", alias: "Girl in pajamas and a gold jacket", text: "\"Were you there long? Hold this. Not like that, by the edges.\" She takes it back. \"Wren. Third year. This is a puppet that doesn't know it's a puppet yet.\"" },
    LEARN("wren_1"),
    MET("wren", "Wren Ishikawa"),
    NOTE("wren", "Third-year Game Design student who more or less lives in the Design Lab."),
    { jump: "out" },
    { label: "any" },
    { when: (s)=>s.minutes < 720, say: "wren", text: "\"Have you eaten? I haven't. What day is it? Don't tell me, I'll lose the thread.\"" },
    Object.assign(LEARN("wren_4"), { when: (s)=>s.minutes < 720 }),
    { when: (s)=>s.minutes >= 720 && s.minutes < 1200, say: "wren", text: "\"Good design is a puppet. You want the player to feel the strings and choose to dance anyway.\" She frowns at a card. \"This one's all strings.\"" },
    Object.assign(LEARN("wren_x_puppet_design"), { when: (s)=>s.minutes >= 720 && s.minutes < 1200 }),
    { when: (s)=>s.minutes >= 1200, text: "The lab is lit by one lamp. Wren is asleep sitting up on the sofa under the print rack, a half-cut card still between her finger and thumb." },
    Object.assign(LEARN("wren_1"), { when: (s)=>s.minutes >= 1200 }),
    { jump: "out" },
    ...DONE
  ]
});

scene("amb_shirin", {
  steps: [
    ...ROUTE("shirin", ["lib", "gym"]),
    { label: "meet" },
    { text: "A slight girl with half her curls caught up in a tortoiseshell clip is running the tutor desk like a switchboard, three timetables open at once." },
    { say: "shirin", alias: "Girl at the tutor desk", text: "\"Okay, so what do we know? You're the Wildcard, you're lost, and you haven't signed up for tutoring. Shirin. Tutor desk. Two of those three I can fix.\"" },
    LEARN("shirin_habit", "shirin_1"),
    MET("shirin", "Shirin Daneshvar"),
    NOTE("shirin", "Runs the Library's tutor desk. Third year. Asks three questions and answers the first herself."),
    { jump: "go" },
    { label: "lib" },
    { when: (s)=>s.day === 1, say: "shirin", text: "\"First day, and I'm drawing up the tutoring rota. Probability is always oversubscribed. Everyone thinks it's about luck. It's about counting.\"" },
    { when: (s)=>s.day > 1 && ODD(s), say: "shirin", text: "\"Not what you feel. What do you know? Say a wrong answer out loud; I can't do anything with a wrong answer you keep in your head.\"" },
    Object.assign(LEARN("shirin_like_1"), { when: (s)=>s.day > 1 && ODD(s) }),
    { when: (s)=>s.day > 1 && EVEN(s), say: "shirin", text: "\"Twenty-ninth on the ladder is a perfectly respectable place to be stuck, thank you.\" She stamps a slip. \"Next!\"" },
    Object.assign(LEARN("shirin_x_rank_29"), { when: (s)=>s.day > 1 && EVEN(s) }),
    { jump: "out" },
    { label: "gym" },
    { say: "shirin", text: "\"Pick-up basketball. I'm terrible and I love it. Want to be terrible with me? We need a fourth.\"" },
    LEARN("shirin_5"),
    { jump: "out" },
    { label: "any" },
    { say: "shirin", text: "\"Tutor desk opens at eleven! Tell your bungalow!\"" },
    ...DONE
  ]
});

scene("amb_cati", {
  steps: [
    ...ROUTE("cati", ["store", "dock", "harbor"]),
    { label: "meet" },
    { say: "cati", alias: "Girl with a mail satchel", text: "\"Wildcard! I caught your ferry's rope this morning. Cati, campus post. If you've got a letter for home, give it to me. If you don't, I'll find you one.\"" },
    LEARN("cati_1", "cati_3"),
    MET("cati", "Cati Fagundes"),
    { jump: "go" },
    { label: "store" },
    { text: "At the back of the Campus Store, behind a hatch painted with a ship and the words MAIL WINDOW, Cati is sorting parcels into pigeonholes by throwing them." },
    { when: ODD, say: "cati", text: "\"Nothing for the Wildcard today. Your aunt's taking her time, or the sea is. The sea, probably.\"" },
    Object.assign(TELL("cati", "rowan_x_aunt_dee"), { when: ODD }),
    { when: EVEN, say: "cati", text: "\"See that box? Pro League postmark. Same name on it every week.\" She sets it on the top shelf, label to the wall. \"I never say what's in a parcel. I'll say it's heavy.\"" },
    { when: EVEN, ...NOTE("lilia", "Gets a parcel with a Pro League postmark every week; Cati keeps it on the top shelf of the mail window.") },
    Object.assign(LEARN("lilia_x_weekly_parcel"), { when: EVEN }),
    { jump: "out" },
    { label: "dock" },
    { say: "cati", text: "\"Ferry morning! Grab the other handle of this sack or get out of the way of it, I don't mind which!\"" },
    { jump: "out" },
    { label: "harbor" },
    { say: "cati", text: "\"Shh. The Reds are a goal down.\" A tiny radio crackles against her ear. \"Don't speak to me until Thursday.\"" },
    LEARN("cati_6"),
    { jump: "out" },
    { label: "any" },
    { say: "cati", text: "\"Wildcard! Write home!\"" },
    ...DONE
  ]
});

scene("amb_saoirse", {
  steps: [
    ...ROUTE("saoirse", ["boat", "tide", "arena"]),
    { label: "meet" },
    { text: "Copper curls stiff with salt, a red jacket open over a rash vest, a Battle Team pin, and no shoes at all." },
    { say: "saoirse", alias: "Barefoot girl with copper curls", text: "\"You're the wildcard, so. Storm deck. I like a man who brings his own weather. Saoirse. I live in the loft here, the doors don't shut, and nobody minds.\"" },
    TELL("saoirse", "rowan_deck"),
    MET("saoirse", "Saoirse Flynn"),
    NOTE("saoirse", "Third year, Battle Team. Lives in the boathouse loft. Barefoot."),
    LEARN("saoirse_1", "saoirse_2"),
    { jump: "go" },
    { label: "boat" },
    { when: ODD, say: "saoirse", text: "\"Sit on a crate if you like. It's only a boat that wants mending and a sea that wants watching. Neither of them's in a hurry.\"" },
    { when: EVEN, say: "saoirse", text: "\"Shoes are a rule, pet, and I've a sort of an allergy.\" She wiggles her toes at the open door. \"Coach has given up. Mostly.\"" },
    Object.assign(LEARN("saoirse_2", "saoirse_habit"), { when: EVEN }),
    { jump: "out" },
    { label: "tide" },
    { text: "Out past the break a board tips and a copper head goes under, comes up laughing. A minute later Saoirse wades in with the board under her arm." },
    LEARN("saoirse_3"),
    { say: "saoirse", text: "\"The sea's a friend that lies to you about the time. Every morning I believe it anyway.\"" },
    { jump: "out" },
    { label: "arena" },
    { say: "saoirse", text: "\"Captain's away, so I'm the one they're all scared of this afternoon.\" A lazy grin. \"I'm very easy to be scared of. Watch the third game.\"" },
    NOTE("lilia", "Away from practice; Saoirse stands in as the one everybody is scared of."),
    LEARN("lilia_x_skips_practice"),
    { jump: "out" },
    { label: "any" },
    { say: "saoirse", text: "\"Wildcard.\" Barefoot, unhurried, gone." },
    ...DONE
  ]
});

scene("amb_priya", {
  steps: [
    ...ROUTE("priya", ["pool", "caf", "gym", "arena"]),
    { label: "meet" },
    { text: "A long midnight-blue braid, a leather archery guard on the left wrist, a red jacket with a blue collar and a gray-rimmed Battle Team pin." },
    { say: "priya", alias: "Girl with an archer's wrist guard", text: "\"Priya Raman. Second year, Rare Hall, Battle Team reserve.\" A breath before the rest. \"You're the Wildcard. I'd assumed the online rank was soft. We'll see.\"" },
    TELL("priya", "rowan_x_online_handle"),
    MET("priya", "Priya Raman"),
    NOTE("priya", "Second-year Battle Team reserve and competitive archer. Even, direct, disciplined."),
    LEARN("priya_1", "priya_2"),
    { jump: "go" },
    { label: "pool" },
    { say: "priya", text: "\"Forty lengths before the season. You count them or they don't happen.\" She pushes off again." },
    { jump: "out" },
    { label: "caf" },
    { say: "priya", text: "\"Breakfast at seven, the ladder board at quarter to eight, the range at eight. You'd be surprised how much of a season is a timetable.\"" },
    LEARN("priya_5"),
    { jump: "out" },
    { label: "gym" },
    { say: "priya", text: "\"Again. You rushed the release.\" She isn't talking to you; she's talking to herself in the mirror. Then she is. \"Join in or don't stand in the lane.\"" },
    { jump: "out" },
    { label: "arena" },
    { when: ODD, say: "priya", text: "\"Reserve. Gray rim on the pin. The captain picks; I train until she can't not pick me.\"" },
    Object.assign(LEARN("priya_1"), { when: ODD }),
    { when: EVEN, say: "priya", text: "\"Watch Saoirse's hands, not her cards. That's the lesson. It's the only one she gives for free.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "priya", text: "\"Vance.\" A nod. \"Fair.\"" },
    LEARN("priya_habit"),
    ...DONE
  ]
});

scene("amb_willas", {
  steps: [
    ...ROUTE("willas", ["gate", "caf", "arena", "bar"]),
    { label: "meet" },
    { when: (s)=>s.day === 1, text: "A stocky upper-year with bright red spiky hair and a scar through one eyebrow is hauling a steamer trunk up the path toward Rare Hall. It is plastered with concert-hall stickers, and it is very obviously not his." },
    { when: (s)=>s.day === 1, say: "willas", alias: "Red-haired boy with rolled sleeves", text: "\"It's the singer's. Tall one, at the arch, clapping to hear the walls answer. This has been sitting on the path since the ferry, and she keeps walking past it to sing.\"" },
    Object.assign(LEARN("willas_x_trunk"), { when: (s)=>s.day === 1 }),
    { when: (s)=>s.day === 1, say: "willas", text: "\"Willas. Battle Team. I carry things, mostly other people's. That sounded rude. It wasn't meant rude. Most things aren't.\"" },
    Object.assign(LEARN("willas_2", "willas_3"), { when: (s)=>s.day === 1 }),
    { when: (s)=>s.day > 1, text: "Stocky, bright red spiky hair, a scar through one eyebrow, sleeves rolled to the elbow, and a Battle Team pin on his red jacket." },
    { when: (s)=>s.day > 1, say: "willas", alias: "Red-haired boy with rolled sleeves", text: "\"You're the Wildcard. Willas. Battle Team. Sorry if I stared; I stare. It comes out wrong. Most things do.\"" },
    Object.assign(LEARN("willas_3"), { when: (s)=>s.day > 1 }),
    MET("willas", "Willas Tann"),
    NOTE("willas", "Fourth year, Battle Team starter. Insults first, apologizes ninety seconds later, carries everybody's luggage."),
    { jump: "go" },
    { label: "gate" },
    { when: (s)=>s.day === 1, say: "willas", text: "\"Still hauling. The singer's trunk weighs more than the singer, and the singer is not small. Don't tell her I said that. Do tell her it's in the lobby.\"" },
    { when: (s)=>s.day > 1, say: "willas", text: "\"The Mulligan's shut Tuesdays, so I'm out here being a statue. You all right? You look all right.\"" },
    { jump: "out" },
    { label: "caf" },
    { say: "willas", text: "\"Rare and Spectral get fed here for nothing and it's still not as good as Mama's. Don't tell her I said that. Do tell her I said that.\"" },
    LEARN("willas_like_5", "willas_1"),
    { jump: "out" },
    { label: "arena" },
    { when: ODD, say: "willas", text: "\"Captain's not in. Mainland, and even when she's back she hardly comes. She knows what we'll do before we do it.\" He shrugs, too hard. \"Don't look at the chair. Everybody looks at the chair.\"" },
    Object.assign(LEARN("lilia_x_skips_practice"), { when: ODD }),
    { when: EVEN, say: "willas", text: "\"I know what they say about me. Average player on a team of monsters. I can read. I'm standing right here.\" He bangs a card down. \"Again.\"" },
    Object.assign(LEARN("willas_4"), { when: EVEN }),
    NOTE("lilia", "Hardly ever comes to Battle Team practice; her chair at the end of the bench stays empty."),
    { jump: "out" },
    { label: "bar" },
    { text: "Willas has the corner table at the Mulligan, a pot of tea with far too much sugar in it, and the air of a man defending the corner table against all comers." },
    LEARN("willas_like_3"),
    { say: "willas", text: "\"Josie's in the back changing a barrel. Sit down, you absolute teaspoon. I'm making tea.\"" },
    LEARN("willas_habit"),
    { jump: "out" },
    { label: "any" },
    { say: "willas", text: "\"Wildcard. Shuffle like I showed you.\"" },
    ...DONE
  ]
});

scene("amb_zeynep", {
  steps: [
    ...ROUTE("zeynep", ["harbor", "arena", "terraces"]),
    { label: "meet" },
    { say: "zeynep", text: "\"Vance. Rank on a card in a box. Zeynep Arslan. I stamp things.\"" },
    LEARN("zeynep_1"),
    MET("zeynep", "Zeynep"),
    { jump: "go" },
    { label: "harbor" },
    { text: "On the harbor wall three old fishermen are shouting at a board of tavla, and the loudest voice of the four belongs to the ladder's registrar." },
    LEARN("zeynep_4"),
    { say: "zeynep", text: "\"Tavla is not luck. The dice are luck. What you do after is your own fault.\" She moves a stone with a click. \"Coffee is there. It is bitter. Good.\"" },
    LEARN("zeynep_like_4"),
    { jump: "out" },
    { label: "arena" },
    { text: "At the scorer's table Zeynep keeps the practice sheet in the same black ledger as the ladder, in the same very straight hand." },
    { say: "zeynep", text: "\"Practice games do not count. I write them down anyway. Somebody reads them.\" She does not say who." },
    { jump: "out" },
    { label: "terraces" },
    { text: "At the foot of the terrace steps a folding table, a black ledger and a stamp the size of a fist. A queue of three, all holding result slips." },
    { when: ODD, say: "zeynep", text: "\"Result, please. Winner signs first. No, the other line. Thank you.\"" },
    Object.assign(LEARN("zeynep_like_2"), { when: ODD }),
    { when: EVEN, say: "zeynep", text: "\"Rank one signs on the top line. Same signature, two years. People come and look at the page as if it were a monument.\"" },
    Object.assign(LEARN("lilia_x_number_one"), { when: EVEN }),
    { when: EVEN, ...NOTE("lilia", "Her signature has stood on the top line of Zeynep's ladder ledger for two years.") },
    { jump: "out" },
    { label: "any" },
    { say: "zeynep", text: "\"Vance.\" A small, exact nod." },
    ...DONE
  ]
});

scene("amb_bex", {
  steps: [
    ...ROUTE("bex", ["east", "studio", "bar", "town"]),
    { label: "meet" },
    { text: "Purple hair streaked with pink, a cat-eared headset with the microphone at her mouth, a black Auxiliary jacket and a bubble of gum." },
    { say: "bex", alias: "Girl with a cat-eared headset", text: "\"BREAKING: Wildcard boy speaks. Chat, he's taller than his avatar. Bex Calloway, The Top Deck. Say something for the stream, Storm.\"" },
    TELL("bex", "rowan_deck"),
    MET("bex", "Bex Calloway"),
    NOTE("bex", "Second year. Runs the campus stream 'The Top Deck' and turns everything into a headline."),
    LEARN("bex_1", "bex_habit", "bex_2"),
    { jump: "go" },
    { label: "east" },
    { when: (s)=>s.day === 1, say: "bex", text: "\"Arrival day is the best day of the year. Thirty-eight new faces, no reputations, everybody lying about their rank. I love it here.\"" },
    { when: (s)=>s.day > 1 && ODD(s), say: "bex", text: "\"Nothing's off the record, babe, but I'll sit on it for a week if you bring me something better.\"" },
    Object.assign(LEARN("bex_6"), { when: (s)=>s.day > 1 && ODD(s) }),
    { when: (s)=>s.day > 1 && EVEN(s), say: "bex", text: "\"Saturday we carry the Pro League. Same question in chat every week: is she playing? She's always playing. The question is who's crying after.\"" },
    { when: (s)=>s.day > 1 && EVEN(s), ...NOTE("lilia", "Plays in the Kaboom Pro League on Saturdays; the Top Deck streams it.") },
    Object.assign(LEARN("lilia_x_pro_league"), { when: (s)=>s.day > 1 && EVEN(s) }),
    { jump: "out" },
    { label: "studio" },
    { when: (s)=>s.minutes >= 1080, text: "The ON AIR lamp is lit. Bex sits at the desk with a cup of something and a mouthful of gum, and talks to a camera as if it owed her money." },
    { when: (s)=>s.minutes >= 1080, say: "bex", text: "\"Present day. Present time.\" A beat, as if for a laugh only she can hear. \"Welcome back to the Top Deck. Tonight: who moved on the ladder, who didn't, and who is pretending they didn't care.\"" },
    Object.assign(LEARN("bex_x_present_day"), { when: (s)=>s.minutes >= 1080 }),
    { when: (s)=>s.minutes < 1080, say: "bex", text: "\"Class. Ms. Laurent is making me say 'slams' with feeling. I said it with so much feeling she sent me out for water.\"" },
    { jump: "out" },
    { label: "bar" },
    { say: "bex", text: "\"Off-mic.\" She taps the headset; the little light is dark. \"Off-mic I'm boring. Sit down anyway.\"" },
    { jump: "out" },
    { label: "town" },
    { say: "bex", text: "\"Market day. I come for the gossip and stay for the fried dough. Mostly the dough.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "bex", text: "\"Storm! Stay interesting!\"" },
    ...DONE
  ]
});

scene("amb_imara", {
  steps: [
    ...ROUTE("imara", ["town", "jobs", "council"]),
    { label: "meet" },
    { text: "A girl in a gold jacket with a ledger under her arm and a band of gold-threaded cloth in her hair, checking a figure under her breath." },
    { say: "imara", alias: "Girl with a ledger", text: "\"Imara Adeyemi. Council treasurer. If you take a campus job, I'm the one who pays you, and I'll want a receipt for everything except your smile.\"" },
    LEARN("imara_1", "imara_3"),
    MET("imara", "Imara Adeyemi"),
    NOTE("imara", "Third-year treasurer of the student council. Pays out every campus job. Wants receipts."),
    { jump: "go" },
    { label: "town" },
    { say: "imara", text: "\"Bank errand. First day of term, every club wants its grant at once. Nobody has a receipt yet. They're all very sorry.\"" },
    { jump: "out" },
    { label: "jobs" },
    { when: ODD, say: "imara", text: "\"Sign there, and there. A job done today is owed today. Yellow slips are campus, green are town, red are urgent and usually Chuck.\"" },
    { when: EVEN, say: "imara", text: "\"I like you, so I'll say it kindly: without a receipt, it never happened, and I can't pay for things that never happened.\"" },
    Object.assign(LEARN("imara_habit"), { when: EVEN }),
    { jump: "out" },
    { label: "council" },
    { say: "imara", text: "\"Session. Item four is the club budget, item five is why item four is wrong.\" She doesn't look up from the column. \"Stay if you like. It's very dull and very important.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "imara", text: "\"Receipts!\" Warmly, over her shoulder." },
    ...DONE
  ]
});

scene("amb_pilar", {
  steps: [
    ...ROUTE("pilar", ["caf", "council"]),
    { label: "meet" },
    { text: "A petite girl with a high ponytail tied with a red ribbon is talking with her hands and her clipboard at once." },
    { say: "pilar", alias: "Girl with a red-ribboned ponytail", text: "\"You! Tall, quiet, gray collar. Perfect. Pilar Estévez, council events and press. I'll need you on a door one of these nights. It pays, and you get to hear me shout.\"" },
    LEARN("pilar_1", "pilar_2"),
    MET("pilar", "Pilar Estévez"),
    NOTE("pilar", "Second-year council secretary for events and press. Runs every festival and stall; writes the weekly bulletin."),
    { jump: "go" },
    { label: "caf" },
    { say: "pilar", text: "\"Lunch with the president is a working lunch. That means I work and she has lunch.\"" },
    { jump: "out" },
    { label: "council" },
    { when: ODD, say: "pilar", text: "\"Petitions at noon! Write it down, sign it, and I promise somebody reads it. Usually me. Sometimes twice.\"" },
    { when: EVEN, say: "pilar", text: "\"Trust me, it will be beautiful. It is on fire at the moment, but it will be beautiful.\" She is talking about the Club Fair. Probably." },
    Object.assign(LEARN("pilar_habit"), { when: EVEN }),
    { jump: "out" },
    { label: "any" },
    { say: "pilar", text: "\"Door duty! Think about it!\"" },
    ...DONE
  ]
});

scene("amb_octavia", {
  steps: [
    ...ROUTE("octavia", ["caf", "council"]),
    { label: "meet" },
    { label: "caf" },
    { label: "council" },
    { when: (s)=>s.day === 1, say: "octavia", text: "\"Vance. The Wildcard. I approved the bungalow allocation. You're welcome, and I apologize.\"" },
    Object.assign(TELL("octavia", "rowan_x_bungalow7"), { when: (s)=>s.day === 1 }),
    Object.assign(LEARN("octavia_1"), { when: (s)=>s.day === 1 }),
    { when: (s)=>s.day > 1 && ODD(s), say: "octavia", text: "\"If you have a petition, Miss Estévez takes them at noon. If you have a complaint, it will be noted.\" A beat. \"Noted is not the same as actioned.\"" },
    Object.assign(LEARN("octavia_habit"), { when: (s)=>s.day > 1 && ODD(s) }),
    { when: (s)=>s.day > 1 && EVEN(s), say: "octavia", text: "\"The Battle Team's papers for the season are filed. The captain signed them on a ferry, in pen, without reading them. She was right not to; I'd read them.\"" },
    { when: (s)=>s.day > 1 && EVEN(s), ...NOTE("lilia", "Signs the Battle Team's season papers in pen, on a ferry, without reading them. Octavia reads them for her.") },
    Object.assign(LEARN("lilia_x_signs_unread"), { when: (s)=>s.day > 1 && EVEN(s) }),
    MET("octavia", "Octavia Sterling"),
    { jump: "out" },
    { label: "any" },
    { say: "octavia", text: "\"Vance.\" She does not slow down." },
    ...DONE
  ]
});

scene("amb_ophelia", {
  steps: [
    ...ROUTE("ophelia", ["lobby", "caf", "terraces"]),
    { label: "meet" },
    { text: "Short dark-blond hair that has met kitchen scissors, a red jacket with the sleeves shoved up, blue collar unbuttoned. She looks at you as if you were a delivery." },
    { say: "ophelia", alias: "Girl with chopped blond hair", text: "\"Ophelia Capulet. Second year. My sister's a first-year, Victoria. If you're decent to her, we're fine. That's the whole speech.\"" },
    LEARN("ophelia_5", "victoria_8"),
    MET("ophelia", "Ophelia Capulet"),
    NOTE("ophelia", "Second year in Rare Hall, Victoria's older sister. Blunt; takes everything at face value."),
    { jump: "go" },
    { label: "lobby" },
    { when: ODD, say: "ophelia", text: "\"You're on her bench. She'll want it at nine. Be gone by five to.\"" },
    Object.assign(LEARN("victoria_2"), { when: ODD }),
    { when: EVEN, say: "ophelia", text: "\"Visitors sign the book. Pen's on the string. It's on a string because people are thieves.\"" },
    { jump: "out" },
    { label: "caf" },
    { say: "ophelia", text: "\"The stew is fine. People say it's bad. It isn't bad, it's brown. Brown isn't a flavor.\"" },
    { jump: "out" },
    { label: "terraces" },
    { say: "ophelia", text: "\"My deck does nothing for six turns and then you're dead. I don't see what's funny about that.\" Nobody laughed. She looks around anyway." },
    LEARN("ophelia_3", "ophelia_2"),
    { jump: "out" },
    { label: "any" },
    { say: "ophelia", text: "\"Meaning what?\" You didn't say anything. She nods as if that settles it." },
    LEARN("ophelia_habit"),
    ...DONE
  ]
});

scene("amb_thandi", {
  steps: [
    ...ROUTE("thandi", ["spectral"]),
    { label: "meet" },
    { text: "A tall girl with a razor-cut part in very short hair, holding a sign-out book against her chest like a hymnal." },
    { say: "thandi", alias: "Tall girl with a sign-out book", text: "\"Thandi Mokoena. Junior warden, Spectral Tower. I sign two of ours in and out. A fourteen-year-old who is in bed before I ask, and a ten-year-old who is somewhere he shouldn't be before I've finished asking.\" A late, deadpan beat. \"Take either of them anywhere, you sign here first and tell me when they'll be back.\"" },
    LEARN("thandi_1"),
    MET("thandi", "Thandi Mokoena"),
    NOTE("thandi", "Spectral Tower's junior warden. Keeps the sign-out book for the two under-age residents: a fourteen-year-old who is no trouble at all and a ten-year-old who is nothing but."),
    { jump: "out" },
    { label: "spectral" },
    { when: (s)=>s.minutes >= 1320, say: "thandi", text: "\"Back by nine means the pen is in your hand at nine. It's past ten. The fourteen-year-old's light went off at eight without anybody asking. The ten-year-old's has gone off four times, so I'm out here humming the alto line until it stays off.\"" },
    Object.assign(LEARN("thandi_5", "thandi_1"), { when: (s)=>s.minutes >= 1320 }),
    { when: (s)=>s.minutes < 1320, say: "thandi", text: "\"Arrival day. I've signed in one fourteen-year-old, who thanked me for the pen, and one ten-year-old, who took the pen.\" A late beat. \"I've lost three trunks and a pen. The trunks I can live without.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "thandi", text: "\"Back by when?\" It's not a question about you, but she asks it anyway." },
    LEARN("thandi_2"),
    ...DONE
  ]
});

// ── First-Years (ab Tag 2) ──
scene("amb_nathan", {
  steps: [
    ...ROUTE("nathan", ["room"]),
    { label: "meet" },
    { label: "room" },
    { when: (s)=>s.minutes < 600, say: "nathan", text: "\"Rowan! The board! Quarter to eight! I'm not looking, YOU look, I'll stand behind you and you tell me with your face!\"" },
    { when: (s)=>s.minutes >= 600 && ODD(s), say: "nathan", text: "\"Evidence notebook, page nine. Baylee says 'yep' four times a day and 'nope' once. Today it was twice. Something's happened, Rowan. Something BIG.\"" },
    Object.assign(LEARN("nathan_6", "baylee_x_yup"), { when: (s)=>s.minutes >= 600 && ODD(s) }),
    { when: (s)=>s.minutes >= 600 && EVEN(s), say: "nathan", text: "\"Lights out in a bit. If I snore, throw a sock. Not a shoe. Baylee threw a shoe once. He says he didn't. He did.\"" },
    Object.assign(LEARN("nathan_2"), { when: (s)=>s.minutes >= 600 && EVEN(s) }),
    { jump: "out" },
    { label: "any" },
    { say: "nathan", text: "\"Rowan! There you are!\"" },
    ...DONE
  ]
});

scene("amb_baylee", {
  steps: [
    ...ROUTE("baylee", ["green", "room"]),
    { label: "meet" },
    { label: "green" },
    { when: (s)=>at("baylee", s) === "green", text: "Baylee is in the greenhouse with his sleeves rolled, pricking out seedlings with fingers the size of the trowel handles. He has evidently been here since breakfast." },
    Object.assign(LEARN("baylee_x_greenhouse"), { when: (s)=>at("baylee", s) === "green" }),
    { when: (s)=>at("baylee", s) === "green" && ODD(s), say: "baylee", text: "\"Tomatoes. Wrong side of the glass.\" He moves a tray a foot to the left. \"Better.\"" },
    { when: (s)=>at("baylee", s) === "green" && EVEN(s), say: "baylee", text: "\"Man who runs this place leaves notes. Doesn't talk. Suits me.\"" },
    Object.assign(LEARN("baylee_like_1"), { when: (s)=>at("baylee", s) === "green" && EVEN(s) }),
    { when: (s)=>at("baylee", s) === "green", jump: "out" },
    { label: "room" },
    { say: "baylee", text: "\"Night.\" He is already lying down, hat over his face, boots lined up exactly under the bed." },
    { jump: "out" },
    { label: "any" },
    { say: "baylee", text: "\"Yep.\"" },
    LEARN("baylee_x_yup"),
    ...DONE
  ]
});

scene("amb_ed", {
  steps: [
    ...ROUTE("ed", ["row", "arcade", "town"]),
    { label: "meet" },
    MET("ed", "Ed Venture"),
    { say: "ed", text: "\"Rowan! Ed Venture, from the boat! Never forget a hat, never forget a face under one.\"" },
    { jump: "go" },
    { label: "row" },
    { text: "Ed sits on the steps of bungalow 5 with a coil of rope across his knees, tying a knot, untying it, and tying it again with his eyes shut." },
    { say: "ed", text: "\"Bowline. One-handed. You never know when you'll be hanging off something with your other hand busy.\" He grins. \"I mean to find out, is the thing.\"" },
    LEARN("ed_like_4", "ed_4"),
    { jump: "out" },
    { label: "arcade" },
    { say: "ed", text: "\"There's a machine back there that nobody's beaten since it was plugged in! Nobody! Hold my hat.\"" },
    { jump: "out" },
    { label: "town" },
    { when: ODD, say: "ed", text: "\"Fella at the harbor says there's a cave on the west side that sings at low tide. SINGS. You coming? Tomorrow. Or now. Now's good.\"" },
    Object.assign(LEARN("ed_like_3", "ed_like_1"), { when: ODD }),
    { when: EVEN, say: "ed", text: "\"Town at night's the best town. Everything's shut, so it's all yours.\" He tips the hat at a lamppost. \"Evening.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "ed", text: "\"Howdy, Rowan!\"" },
    ...DONE
  ]
});

scene("amb_pippa", {
  steps: [
    ...ROUTE("pippa", ["quad", "town", "lobby"]),
    { label: "meet" },
    MET("pippa", "Pippa Lund"),
    { say: "pippa", text: "\"Rowan! Pippa, Pippa Lund, from the deck. Stand still a second; the light is doing something nice to the side of your face.\"" },
    LEARN("pippa_habit"),
    { jump: "go" },
    { label: "quad" },
    { say: "pippa", text: "\"Noon is the worst light there is. Flat, no shadows, everybody looks like a passport.\" She lowers the camera without pressing anything. \"So I just look.\"" },
    { jump: "out" },
    { label: "town" },
    { say: "pippa", text: "\"Main Street at four. Look at the shop signs; every one of them has faded a different color. The butcher's has gone pink. Isn't that lovely?\"" },
    { jump: "out" },
    { label: "lobby" },
    { say: "pippa", text: "\"Victoria's upstairs and I'm down here pretending to read. She likes the room quiet after eight. I like her, so.\" She waves the book. \"Quiet.\"" },
    LEARN("pippa_x_rooms_victoria", "victoria_9"),
    { jump: "out" },
    { label: "any" },
    { say: "pippa", text: "\"Rowan! Hold that face!\"", when: (s) => !PIPPA_VIS_(s) },
    // Visitor in Pippa (plot.HOSTS.pippa, Punkt 4): Kamera bleibt unten, „don't move“ nur zu Rowan und ernst gemeint (O-351)
    { say: "pippa", text: "\"Hang on — don't move.\" The camera stays down, cap on. She only looks.", when: (s) => PIPPA_VIS_(s) },
    ...DONE
  ]
});

scene("amb_georgie", {
  steps: [
    ...ROUTE("georgie", ["lounge", "spectral"]),
    { label: "meet" },
    MET("georgie", "Georgie Santa"),
    { say: "georgie", text: "\"Oh. Um. Hello. Georgie. From the ferry.\" She holds up the plush dragon by way of proof." },
    { jump: "go" },
    { label: "lounge" },
    { text: "Georgie has the corner chair of the Student Lounge, a language workbook open on her knees and the plush dragon propped up beside her like a tutor." },
    LEARN("georgie_4"),
    { say: "georgie", text: "\"Irregular verbs. They're the only things here that won't play fair.\" A small pause. \"Ember helps. She's very good at looking patient.\"" },
    LEARN("georgie_2"),
    { jump: "out" },
    { label: "spectral" },
    { say: "georgie", text: "\"I'm allowed out till six. Thandi wrote it in the book. I'm only on the terrace, so it doesn't really count as out.\"" },
    LEARN("thandi_1"),
    { when: (s)=>!!(s.flags || {}).tbook_read, say: "georgie", text: "\"I can't sign anybody in, either. You have to be sixteen. I read the rule twice in case it had a gap.\" A pause. \"It didn't.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "georgie", text: "\"Hello.\" Barely above a whisper, but she means it." },
    ...DONE
  ]
});

scene("amb_mikoto", {
  steps: [
    ...ROUTE("mikoto", ["quad", "east"]),
    { label: "meet" },
    MET("mikoto", "Mikoto Yamaguchi"),
    { say: "mikoto", text: "\"Rowan! Sorry. Hello. Mikoto. The gull boy. Sorry, I mean, that's what people call me, I didn't name myself after the gull, the gull just—\" A helpless giggle." },
    LEARN("mikoto_x_gull", "mikoto_2"),
    { jump: "go" },
    { label: "quad" },
    { text: "Mikoto sits on the rim of the fountain with half a bread roll. A large gull stands beside him with the patience of a creditor." },
    LEARN("mikoto_x_gull"),
    { say: "mikoto", text: "\"He follows me now. I don't know what the rules are. Is he mine? Am I his? Sorry. He's very heavy when he lands on you.\"" },
    { jump: "out" },
    { label: "east" },
    { say: "mikoto", text: "\"I designed a card on the way here. It doesn't have a name yet. Would you? No, sorry, it's silly. Unless you want to. It's a gull.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "mikoto", text: "\"Sorry! Hi!\"" },
    ...DONE
  ]
});

scene("amb_inya", {
  steps: [
    ...ROUTE("inya", ["arcade", "row"]),
    { label: "meet" },
    MET("inya", "Inya Bell"),
    { say: "inya", text: "\"Rowan! Inya. Bunny clip. Rabbits can see nearly all the way round without turning their heads. That's not relevant. I just like people to know.\"" },
    LEARN("inya_x_rabbits"),
    { jump: "go" },
    { label: "arcade" },
    { text: "Inya is hammering the buttons of a fighting game against a fisherman twice her age. She loses, sulks for exactly four seconds, and puts another coin in." },
    { say: "inya", text: "\"Rematch. Always rematch. If you don't, the loss gets to be the last thing that happened.\"" },
    LEARN("inya_x_rematch", "inya_x_arcade"),
    { jump: "out" },
    { label: "row" },
    { say: "inya", text: "\"I'm on the steps because Rana's asleep and Livvie's counting something. Want a radish? I've got a bag. Rabbits would kill for these.\"" },
    LEARN("inya_x_rabbits", "rana_x_dorm", "livvie_x_dorm"),
    { jump: "out" },
    { label: "any" },
    { say: "inya", text: "\"Rowan! Rematch sometime!\"" },
    ...DONE
  ]
});

scene("amb_gideon", {
  steps: [
    ...ROUTE("gideon", ["terraces", "shop", "spectral"]),
    { label: "meet" },
    MET("gideon", "Gideon Pryce"),
    { say: "gideon", text: "\"Mr. Vance.\" White gloves, folded. \"Gideon Pryce. We were on the same ferry. I remember everyone on it.\"" },
    LEARN("gideon_4"),
    { jump: "go" },
    { label: "terraces" },
    { say: "gideon", text: "\"I don't play first-comers. I watch them play each other, and then I know which one to ask.\" A courteous smile. \"You're welcome to stand where I can see you.\"" },
    LEARN("gideon_x_watches_first"),
    { jump: "out" },
    { label: "shop" },
    { say: "gideon", text: "\"The Pro League standings are pinned behind the counter. One of the names on them still has homework. Interesting, isn't it, what one can do on weekends.\"" },
    LEARN("lilia_x_pro_league"),
    { jump: "out" },
    { label: "spectral" },
    { say: "gideon", text: "\"The terrace pool is lit from below after dark. Residents and their guests.\" A pause to let the word settle. \"Good evening, Mr. Vance.\"" },
    LEARN("gideon_x_dorm"),
    { jump: "out" },
    { label: "any" },
    { say: "gideon", text: "\"Mr. Vance.\"" },
    ...DONE
  ]
});

scene("amb_tomi", {
  steps: [
    ...ROUTE("tomi", ["lounge", "sw", "arcade"]),
    { label: "meet" },
    MET("tomi", "Tomás Reyes"),
    { say: "tomi", text: "\"Wildcard! Tomi. Bandana. I'm the guy who knows a guy. Mostly I'm the guy.\"" },
    LEARN("tomi_1"),
    { jump: "go" },
    { label: "lounge" },
    { say: "tomi", text: "\"Trading table's open. Two commons for one uncommon, three for a story about where you got it. Stories are worth more than people think.\"" },
    { jump: "out" },
    { label: "sw" },
    { text: "Tomi has set up a cooler on the path outside the pool, a hand-lettered sign taped to the lid: ICED CORDIAL · 2 SC · CHEAPER THAN DROWNING." },
    { say: "tomi", text: "\"Commons price for Commons kids. Everybody else pays full and thanks me. Thirsty?\"" },
    LEARN("tomi_3"),
    { jump: "out" },
    { label: "arcade" },
    { say: "tomi", text: "\"I've got a running book on the claw machine. Nobody wins the big bunny. Inya's put in nine coins this week. I'm not saying I'm proud.\"" },
    { say: "tomi", text: "\"And Wynn at the prize counter and me have a venture going. Plush. That's all I can say. There's an agreement. He wrote it in a spreadsheet.\"" },
    LEARN("tomi_2", "inya_x_rabbits", "inya_x_arcade", "tomi_x_wynn_venture"),
    { jump: "out" },
    { label: "any" },
    { say: "tomi", text: "\"Wildcard! Anything you need, I know a guy!\"" },
    ...DONE
  ]
});

scene("amb_magnus", {
  steps: [
    ...ROUTE("magnus", ["spectral", "terraces", "shop"]),
    { label: "meet" },
    MET("magnus", "Magnus Prospero"),
    { say: "magnus", text: "\"Vance. Magnus Prospero. Tablet. You'll remember me as the opponent with better preparation.\"" },
    { jump: "go" },
    { label: "spectral" },
    { say: "magnus", text: "\"I'm logging the ladder. The first year is moving point-four places a day on average. You'll want to beat the average. Most people don't.\"" },
    LEARN("magnus_x_logs"),
    { when: (s)=>EVEN(s) && !!(s.flags || {}).tbook_read, say: "magnus", text: (s)=>"\"I logged the terrace book too. Guest column. Most signatures: Montclair. Fewest: Pryce. " + ((s.flags || {}).q_gideon_admit ? "One. Recently.\" He doesn't look up. \"I notice outliers, Vance.\"" : "Zero.\" He doesn't look up. \"I notice outliers, Vance.\"") },
    { jump: "out" },
    { label: "terraces" },
    { when: ODD, say: "magnus", text: "\"Ranked rematch, any time. I'm not saying I'll win. I'm saying I've modeled it.\" He checks the tablet. \"I'll win.\"" },
    Object.assign(LEARN("magnus_want"), { when: ODD }),
    { when: EVEN, say: "magnus", text: "\"Rank one's season record is published. I've read it nine times. There's no hole in it. There's always a hole. I'll find it by spring.\"" },
    Object.assign(LEARN("magnus_x_studies_lilia"), { when: EVEN }),
    { jump: "out" },
    { label: "shop" },
    { say: "magnus", text: "\"Draft night on Fridays. Expected value of a booster here is lower than on the mainland by six percent. I come anyway. Don't tell anyone.\"" },
    { jump: "out" },
    { label: "any" },
    { when: (s)=>STORY.ladder.rank(s, "magnus") < STORY.ladder.rank(s, "rowan"), say: "magnus", text: "\"Vance. Still ranked below me.\" He doesn't check." },
    { when: (s)=>!(STORY.ladder.rank(s, "magnus") < STORY.ladder.rank(s, "rowan")), say: "magnus", text: "\"Vance. Above me on the sheet.\" He doesn't check. \"Temporarily.\"" },
    TELL("magnus", "rowan_x_placement_record"),
    LEARN("magnus_habit"),
    ...DONE
  ]
});

scene("amb_noor", {
  steps: [
    ...ROUTE("noor", ["lib", "judge", "quad"]),
    { label: "meet" },
    MET("noor", "Noor Al-Sayed"),
    { say: "noor", text: "\"Mr. Vance. Noor Al-Sayed. We have not been introduced, which is an omission. Now we have.\"" },
    { jump: "go" },
    { label: "lib" },
    { say: "noor", text: "\"The Charter is in the reference stacks, and the reference stacks are mine until six. You may sit. You may not turn pages loudly.\"" },
    { jump: "out" },
    { label: "judge" },
    { say: "noor", text: "\"Judge Circle. We are deciding whether a trigger that resolves on an empty board has resolved. Ms. Kirishima says yes. I say yes, but for a better reason.\"" },
    LEARN("noor_x_judge_circle", "hana_x_judge_circle"),
    { jump: "out" },
    { label: "quad" },
    { say: "noor", text: "\"The fountain is quieter at night. So are people.\" She marks her page. \"Good night, Rowan.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "noor", text: "\"Rowan.\" A nod that counts as a ruling." },
    ...DONE
  ]
});

scene("amb_livvie", {
  steps: [
    ...ROUTE("livvie", ["jobs", "row"]),
    { label: "meet" },
    MET("livvie", "Livvie Thana"),
    { say: "livvie", text: "\"Livvie. Clipboard. We've met. I remembered because you didn't charge me for it.\"" },
    { jump: "go" },
    { label: "jobs" },
    { say: "livvie", text: "\"Yellow slips pay four an hour and take six. Green slips pay six and take four, plus the walk to town.\" She writes something down. \"Green, then.\"" },
    LEARN("livvie_1"),
    { jump: "out" },
    { label: "row" },
    { say: "livvie", text: "\"Designing. Don't look; it's not finished, and unfinished things cost more to explain than they're worth.\"" },
    LEARN("livvie_4"),
    { jump: "out" },
    { label: "any" },
    { say: "livvie", text: "\"Hey.\" Flat, friendly, already back to her sums." },
    ...DONE
  ]
});

scene("amb_jessica", {
  steps: [
    ...ROUTE("jessica", ["boutique", "town", "caf"]),
    { label: "meet" },
    MET("jessica", "Jessica Montclair"),
    // Anrede „Mr. Vance“, bis Rowan sie um den Vornamen bittet (JV, 05-helpers.js; talk_jessica_name)
    { say: "jessica", text: "\"Mr. Vance. Jessica Montclair. We've been near each other twice and introduced never. Let's mend that.\"" },
    { jump: "go" },
    { label: "boutique" },
    { say: "jessica", text: "\"Madame lets me sit while she pins. I don't buy anything. I like to watch someone be very good at a small thing.\"" },
    LEARN("jessica_x_watches_craft"),
    { jump: "out" },
    { label: "town" },
    { say: "jessica", text: "\"Window shopping is the most honest kind. Nobody pretends anything is going to happen.\"" },
    { jump: "out" },
    { label: "caf" },
    { say: "jessica", text: "\"The Mess at dinner is a theater in the round. Everyone performs; nobody admits to the audience.\" She lets the silence sit. \"You're performing too. Not badly.\"" },
    { jump: "out" },
    { label: "any" },
    { when: (s)=>!!(s.scenesDone || {}).jessica_tea && !!(s.flags || {}).tbook_read && ODD(s), say: "jessica", text: "\"You're in the terrace book, you know. Under my name, the first Thursday. I sign for people I'd like to see again.\" A small smile. \"It's a short list.\"" },
    { say: "jessica", text: (s) => "\"" + JV(s) + ".\" Unhurried, warm, finished." },
    ...DONE
  ]
});

scene("amb_ashton", {
  steps: [
    ...ROUTE("ashton", ["town", "theater"]),
    { label: "meet" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"Ashton Beaumont-Lyle, at your service, and at nobody else's until noon.\"" },
    { jump: "go" },
    { label: "town" },
    { text: "Ashton has the café's outside table and a paper cone of roses, and he's taking the thorns off them one at a time with a little silver knife. They go into his saucer.", when: (s) => s.day % 2 === 0 && !STORY.quest.done(s, "ashton") },
    Object.assign(LEARN("ashton_2"), { when: (s) => s.day % 2 === 0 && !STORY.quest.done(s, "ashton") }),   // nach „A Yellow Rose“ hat Rowan das Messer (71-q-ashton.js)
    { say: "ashton", text: "\"The café does a coffee that makes you forgive the island for having no proper tailor. Two of them, and you forgive the sea.\"" },
    { jump: "out" },
    { label: "theater" },
    { text: "On the stage of the Little Theater Ashton is rehearsing a death scene for a play nobody has cast him in, with real feeling and a rose." },
    LEARN("ashton_x_theater"),
    { say: "ashton", text: "\"It's for the festival. They'll need a corpse with presence. Don't laugh. All right, laugh, it's an improvement on the silence.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "ashton", text: "\"Vance. Splendid.\"" },
    ...DONE
  ]
});

scene("amb_victoria", {
  steps: [
    ...ROUTE("victoria", ["caf", "lobby", "boutique", "quad"]),
    { label: "meet" },
    MET("victoria", "Victoria Capulet"),
    { say: "victoria", text: "\"Victoria Capulet. You were on the ferry. You stood well away from my parasol, which I noticed and which I appreciated.\"" },
    LEARN("victoria_x_parasol", "victoria_9"),
    { jump: "go" },
    { label: "caf" },
    { say: "victoria", text: "\"I take breakfast at seven because the room is empty at seven. My sister takes it at seven to make sure I do.\"" },
    LEARN("victoria_8", "victoria_9"),
    { jump: "out" },
    { label: "lobby" },
    { say: "victoria", text: "\"The lobby clock is four minutes fast. I have told the desk. The desk has not acted. I shall tell it again on Thursday.\"" },
    LEARN("victoria_5"),
    { jump: "out" },
    { label: "boutique" },
    { say: "victoria", text: "\"This cloth is the color of a pigeon's neck when it turns. I should like a coat in it. I should like it to take a very long time.\"" },
    { jump: "out" },
    { label: "quad" },
    { say: "victoria", text: "\"The fountain has a flaw in the third tier. I like it better for that.\" A long, comfortable silence." },
    { jump: "out" },
    { label: "any" },
    { say: "victoria", text: "\"Good day.\"" },
    ...DONE
  ]
});

scene("amb_sunny", {
  steps: [
    ...ROUTE("sunny", ["pool"]),
    { label: "meet" },
    { label: "pool" },
    { text: "Sunny sits in the lifeguard's chair with a whistle in her teeth and her feet in the water, calling out stroke counts to swimmers who did not ask for them." },
    LEARN("sunny_1"),
    { when: (s)=>s.minutes < 600, say: "sunny", text: "\"Lane swimming! Commons lane's the end one by the drain, don't ask, Hedda's on it. Wanna race? You'll lose. It'll be great.\"" },
    { when: (s)=>s.minutes >= 600 && ODD(s), say: "sunny", text: "\"Coach Delgado says I've got an engine and no race. I said, give me a race. She said, give me a deck. Rude. Correct, but rude.\"" },
    Object.assign(LEARN("sunny_x_sport"), { when: (s)=>s.minutes >= 600 && ODD(s) }),
    { when: (s)=>s.minutes >= 600 && EVEN(s), say: "sunny", text: "\"No diving! That means you, Branden!\" She grins at you. \"He's not even here. It's preventative.\"" },
    MET("sunny", "Sunny Aldane"),
    { jump: "out" },
    { label: "any" },
    { say: "sunny", text: "\"Rowan! Swim later!\"" },
    ...DONE
  ]
});

scene("amb_marit", {
  steps: [
    ...ROUTE("marit", ["gate", "caf", "studio"]),
    { label: "meet" },
    MET("marit", "Marit Solberg"),
    { say: "marit", text: "\"And ENTERING from stage left: the Wildcard! Marit Solberg, at your service, and at the service of the back row!\"" },
    { jump: "go" },
    { label: "gate" },
    { when: ODD, say: "marit", text: "\"Practicing! The arch has the best echo on the island. 'And at number one on the ladder, two years running...'\" The arch answers. She sighs, delighted." },
    Object.assign(LEARN("lilia_x_number_one", "marit_1"), { when: ODD }),
    { when: EVEN, say: "marit", text: "\"Ladies and gentlemen, the gate is OPEN!\" Quieter, an ordinary aside: \"It's always open. I just like saying it.\"" },
    { jump: "out" },
    { label: "caf" },
    { say: "marit", text: "\"The Mess is the only room where I can project and get away with it. Everybody else is louder. It's glorious.\"" },
    { jump: "out" },
    { label: "studio" },
    { say: "marit", text: "\"Guest commentator! Two minutes! Bex says if I say 'thunderous' once more she'll cut my mic.\" A beat. \"Thunderous.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "marit", text: "\"The Wildcard, ladies and gentlemen!\"" },
    ...DONE
  ]
});

scene("amb_rana", {
  steps: [
    ...ROUTE("rana", ["terraces"]),
    { label: "meet" },
    { label: "terraces" },
    { when: (s)=>s.minutes < 720, text: "Rana has the top terrace to herself, a deck spread out in six piles on the stone. She does not look up." },
    { when: (s)=>s.minutes >= 720, text: "The terraces are empty but for Rana, cross-legged under the one lamp that works, shuffling with her back to everybody." },
    { when: ODD, say: "rana", text: "\"What? Busy.\" Then, before you can go: \"Twenty-two or twenty-three Potions. Which. Don't say 'it depends'.\"" },
    Object.assign(LEARN("rana_4"), { when: ODD }),
    { when: EVEN, say: "rana", text: "\"If you're here to stare, the view's better from the bottom step.\" A card flips. \"If you're here to test a deck, sit.\"" },
    Object.assign(LEARN("rana_like_3"), { when: EVEN }),
    MET("rana", "Rana"),
    { jump: "out" },
    { label: "any" },
    { say: "rana", text: "\"What.\"" },
    ...DONE
  ]
});

scene("amb_teobalt", {
  steps: [
    ...ROUTE("teobalt", ["lib", "lobby"]),
    { label: "meet" },
    { label: "lib" },
    { when: (s)=>at("teobalt", s) === "lib", say: "teobalt", text: "\"Rowan. Good morning. I'm making a list of every room on campus and its opening hours. The Library is right on time. Item one: commendable.\"" },
    Object.assign(LEARN("teobalt_habit"), { when: (s)=>at("teobalt", s) === "lib" }),
    { when: (s)=>at("teobalt", s) === "lib", jump: "out" },
    { label: "lobby" },
    { say: "teobalt", text: "\"The sign-in book has three columns, and people use four. I'm drawing a fifth, for the people who use four. It's a matter of respect.\"" },
    LEARN("teobalt_1"),
    MET("teobalt", "Teobalt Fullington"),
    { jump: "out" },
    { label: "any" },
    { say: "teobalt", text: "\"Rowan. On time, as ever.\" A small, pleased tick on his clipboard." },
    ...DONE
  ]
});

scene("amb_freddie", {
  steps: [
    ...ROUTE("freddie", ["tide", "store"]),
    { label: "meet" },
    MET("freddie", "Freddie Camara"),
    { say: "freddie", text: "\"Jacketless! Freddie. Anything but Winifred. You look like somebody who'd hold a towel.\"" },
    LEARN("freddie_x_winifred"),
    { jump: "go" },
    { label: "tide" },
    { text: "In the rock pools of Driftwood Cove a red-haired girl in diving goggles is lying flat on her stomach, nose an inch from the water." },
    { say: "freddie", text: "\"Shh. There's a crab in there with a shell that's a bottle cap. A BOTTLE CAP. I'm drawing him as a card. He doesn't know yet.\"" },
    LEARN("freddie_x_sea_creatures"),
    { jump: "out" },
    { label: "store" },
    { say: "freddie", text: "\"Sketchbooks. Waterproof ones. They've got two, I need nine. I've ordered seven. Cati says the sea will bring them Saturday.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "freddie", text: "\"Rowan! Swim round the island with me! Not today. Soon.\"" },
    LEARN("freddie_x_swimmer"),
    ...DONE
  ]
});

scene("amb_hedda", {
  steps: [
    ...ROUTE("hedda", ["sw", "jobs", "laundry"]),
    { label: "meet" },
    MET("hedda", "Hedda Njord"),
    { say: "hedda", text: "\"Hedda Njord. Bungalow 2. You'll have seen my petition. Everybody has. Not everybody has signed it.\"" },
    LEARN("hedda_x_dorm", "hedda_4"),
    { jump: "go" },
    { label: "sw" },
    { text: "Outside the pool Hedda has set up a folding table and a board: LANES IN DORM COLORS? THE COMMONS LANE IS NEXT TO THE DRAIN. SIGN HERE." },
    { say: "hedda", text: "\"Four lanes. Spectral gets two. Rare gets one. We get the drain. Is that a coincidence? Figures don't lie. Sign.\"" },
    LEARN("hedda_4"),
    { jump: "out" },
    { label: "jobs" },
    { say: "hedda", text: "\"The Job Board is a public notice board. I've checked. Which means a petition is a notice. Which means it stays up.\"" },
    { jump: "out" },
    { label: "laundry" },
    { text: "Hedda stands at the laundry's rota board with a marker, crossing out last week and writing next week in capitals." },
    { say: "hedda", text: "\"Nobody follows the rota. Do you know why? Because nobody voted on the rota. Democracy, Rowan. Even for socks.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "hedda", text: "\"Rowan! Sign something!\"" },
    ...DONE
  ]
});

scene("amb_trixie", {
  steps: [
    ...ROUTE("trixie", ["sw", "green"]),
    { label: "meet" },
    MET("trixie", "Trixie Hollis"),
    { say: "trixie", text: "\"Hello! Trixie. Bungalow 2. Hold still, there's a ladybird on your collar. No, she's going. Bye!\"" },
    LEARN("trixie_x_dorm", "trixie_habit"),
    { jump: "go" },
    { label: "sw" },
    { text: "Trixie is crouched in the hedge by the infirmary path, absolutely still, talking to something you can't see." },
    { say: "trixie", text: "\"Bees! The hedge is full of them. They've built under the bench and nobody's noticed. Don't tell anyone. Do tell Mr. Grieve. Actually, don't.\"" },
    LEARN("trixie_1"),
    { jump: "out" },
    { label: "green" },
    { say: "trixie", text: "\"The greenhouse has a jasmine that only opens after four. I come at four. It's not a very busy schedule, but it's mine.\"" },
    LEARN("trixie_like_4"),
    { jump: "out" },
    { label: "any" },
    { say: "trixie", text: "\"Rowan! How are you? Properly, I mean.\"" },
    LEARN("trixie_8"),
    ...DONE
  ]
});

scene("amb_maisie", {
  steps: [
    ...ROUTE("maisie", ["east", "harbor"]),
    { label: "meet" },
    MET("maisie", "Maisie Voltage"),
    { say: "maisie", text: "\"Ey up. Maisie. Welding goggles, bungalow 4. Hold this end, will you?\"" },
    LEARN("maisie_habit", "maisie_x_dorm"),
    { jump: "go" },
    { label: "east" },
    { text: "Maisie is sitting on an upturned crate behind the workshops, goggles pushed up, with half a projector lamp in her lap and the other half in a puddle." },
    { say: "maisie", text: "\"Found it in the skip behind the theatre. Perfectly good, this, just sulking. Like me dad's van. You hit it in the right place and it remembers itself.\"" },
    LEARN("maisie_2"),
    { jump: "out" },
    { label: "harbor" },
    { say: "maisie", text: "\"Boatyard skip. Best on the island. Brass, copper, a winch that only wants talking to.\" She pats a rusted lump. \"Don't you listen to them. You're lovely.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "maisie", text: "\"Ey up, Rowan!\"" },
    ...DONE
  ]
});

scene("amb_fiona", {
  steps: [
    ...ROUTE("fiona", ["lib"]),
    { label: "meet" },
    { label: "lib" },
    { text: "In the darkest alcove of the Library, under a reading lamp turned low, Fiona sits with a book of old sea ballads and an expression of deep, professional gloom." },
    { when: ODD, say: "fiona", text: "\"Rowan Vance. You have found me in my natural habitat.\" A slow pause. \"The fog is due at nine. I am waiting for it.\"" },
    Object.assign(LEARN("fiona_like_4"), { when: ODD }),
    { when: EVEN, say: "fiona", text: "\"Every ballad in this book ends with somebody walking into the sea.\" Her mouth twitches. \"I am on page forty. Nobody has walked in yet. I am getting impatient.\"" },
    Object.assign(LEARN("fiona_habit"), { when: EVEN }),
    MET("fiona", "Fiona Blackwood"),
    { jump: "out" },
    { label: "any" },
    { say: "fiona", text: "\"Rowan Vance.\" She does not look up from the ballads." },
    ...DONE
  ]
});

scene("amb_leona", {
  steps: [
    ...ROUTE("leona", ["cafe", "light", "arch", "lib"]),
    { label: "meet" },
    MET("leona", "Leona"),
    { say: "leona", text: "\"Hello, Rowan. Leona. Bungalow 4. The satchel.\"" },
    LEARN("leona_x_dorm"),
    { jump: "go" },
    { label: "cafe" },
    { text: "Leona has the window table of Café Cantrip, a pot of tea and a paperback with a cracked green spine." },
    { when: ODD, say: "leona", text: "\"Dorothy L. Sayers. Second read. I know who did it. I'm reading it to watch how she doesn't tell me.\"" },
    Object.assign(LEARN("leona_13"), { when: ODD }),
    { when: EVEN, say: "leona", text: "\"Knox's eighth rule: the detective mustn't find a clue he doesn't show the reader.\" She turns a page. \"People should follow it too.\"" },
    Object.assign(LEARN("leona_like_2"), { when: EVEN }),
    { jump: "out" },
    { label: "light" },
    { say: "leona", text: "\"A lighthouse is a locked-room mystery with a view. Agatha Christie would have liked it here, I think.\"" },
    LEARN("leona_13"),
    { jump: "out" },
    { label: "arch" },
    { text: "Leona has the corner table in the archive's reading room, a binder of old purchase ledgers open in front of her and her Design Lab reading pass laid square beside it, where anyone can see it." },
    { say: "leona", text: "\"Card frames, for Templating. Very dull.\" She turns a page without looking at it. \"You'd hate it. Everyone does. That's why it's quiet.\"" },
    { jump: "out" },
    { label: "lib" },
    { say: "leona", text: "\"The crime shelf is in the far corner, behind atlases nobody reads. I think that's deliberate. I think the librarian is a sensible person.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "leona", text: "\"Hello, Rowan.\"" },
    ...DONE
  ]
});

scene("amb_sammy", {
  steps: [
    ...ROUTE("sammy", ["theater", "lounge"]),
    { label: "meet" },
    { label: "theater" },
    { text: "In the back row of the Little Theater, his long black coat spread across two seats, Sammy is watching the rehearsal as if he were its ghost." },
    { say: "sammy", text: "\"Good evening, Rowan.\" Low, slow, almost ominous. Then, at normal speed: \"Sorry, is this seat yours? It's not. I'll move the coat anyway.\"" },
    LEARN("sammy_x_voice_act", "sammy_1"),
    MET("sammy", "Sammy Counts"),
    { jump: "out" },
    { label: "lounge" },
    { say: "sammy", text: "\"I'm practicing a sentence for when Fiona walks in.\" A pause, too slow. \"'You're late.' It's meant to be ominous.\" Ordinary speed: \"She's never late. I'll probably never get to use it.\"" },
    LEARN("sammy_x_practices_ominous", "sammy_x_admires_fiona"),
    MET("sammy", "Sammy Counts"),
    { jump: "out" },
    { label: "any" },
    { say: "sammy", text: "\"Rowan.\" A small bow, slightly too slow." },
    ...DONE
  ]
});

scene("amb_tobias", {
  steps: [
    ...ROUTE("tobias", ["laundry", "boat", "harbor"]),
    { label: "meet" },
    MET("tobias", "Tobias Crowe"),
    { say: "tobias", text: "\"Tobias. Crowe. We've crossed paths.\" A level look. \"Ain't no harm in it.\"" },
    { jump: "go" },
    { label: "laundry" },
    { text: "In the laundry Tobias is folding a basket of somebody else's shirts into squares you could build a wall with." },
    { say: "tobias", text: "\"Bungalow 5 left them in the drum overnight. They'd have soured. Ain't nobody paying me.\" A level look. \"Don't grass me up to them. They'll start leaving more.\"" },
    LEARN("tobias_x_quiet_favors"),
    { jump: "out" },
    { label: "boat" },
    { say: "tobias", text: "\"Saoirse's at practice. She said I could fix the latch if I left her them screws.\" He holds one up. \"It's a dead good lock. Somebody gave up on it.\"" },
    LEARN("tobias_like_3"),
    { jump: "out" },
    { label: "harbor" },
    { say: "tobias", text: "\"Harbour at night's the same everywhere. There's always some kid walking home who ain't meant to be.\" He watches the water. \"Not you. You're fine.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "tobias", text: "\"Vance.\"" },
    ...DONE
  ]
});

scene("amb_dmitri", {
  steps: [
    ...ROUTE("dmitri", ["row", "east"]),
    { label: "meet" },
    MET("dmitri", "Dmitri Volkov"),
    { say: "dmitri", text: "\"Dmitri.\" One word, paid for. \"Hammock.\"" },
    { jump: "go" },
    { label: "row" },
    { text: "Down on the beach behind the row Dmitri lies in a hammock under a blanket, though the sun is high, one hand trailing a card he is not reading." },
    { say: "dmitri", text: "\"Before noon I am a rumor.\" A long pause. \"Come back after dark. I will be a person.\"" },
    LEARN("dmitri_x_night_person"),
    { jump: "out" },
    { label: "east" },
    { when: (s)=>s.minutes < 1260, say: "dmitri", text: "\"Ah. Evening. Better.\" He sits up straighter, as if somebody had turned him on. \"I have a card that only works after midnight. Want to see why it's broken?\"" },
    Object.assign(LEARN("dmitri_10"), { when: (s)=>s.minutes < 1260 }),
    { when: (s)=>s.minutes >= 1260, say: "dmitri", text: "\"The workshops at night: nobody, nothing, one lamp. Perfect.\" He offers you half his tea. \"Sit. Tell me something true. I'll tell you if it's interesting.\"" },
    Object.assign(LEARN("dmitri_5", "dmitri_x_night_person"), { when: (s)=>s.minutes >= 1260 }),
    { jump: "out" },
    { label: "any" },
    { say: "dmitri", text: "\"Mm.\"" },
    ...DONE
  ]
});

scene("amb_viktor", {
  steps: [
    ...ROUTE("viktor", ["light", "sw"]),
    { label: "meet" },
    MET("viktor", "Viktor Hale"),
    { say: "viktor", text: "\"Viktor.\" He checks the compass, not you. \"North is that way. In case.\"" },
    LEARN("viktor_x_compass"),
    { jump: "go" },
    { label: "light" },
    { say: "viktor", text: "\"Two hundred and four steps to the lamp. In Corrigan's Reach in fifty-eight, the keeper was found at step two hundred and three. Nobody ever settled who counted them.\" A flat pause. \"Mind the rail.\"" },
    LEARN("viktor_12"),
    { jump: "out" },
    { label: "sw" },
    { say: "viktor", text: "\"The path from the pool to the infirmary is three hundred and twelve paces. At night, three hundred and twenty. You walk shorter in the dark.\"" },
    LEARN("viktor_2"),
    { jump: "out" },
    { label: "any" },
    { say: "viktor", text: "\"Rowan.\" A glance at the compass, as if you might have moved." },
    ...DONE
  ]
});

scene("amb_branden", {
  steps: [
    ...ROUTE("branden", ["lounge"]),
    { label: "meet" },
    MET("branden", "Branden Sunflower"),
    { say: "branden", text: "\"I'm Branden. National champion. Twice. Ten and under.\" He looks you up and down. \"You're ancient. That's fine. It's not your fault.\"" },
    LEARN("branden_1", "branden_x_ancient"),
    { jump: "go" },
    { label: "lounge" },
    { text: "Branden has taken the big armchair of the Student Lounge, a bag of marshmallows on one side and a burn deck spread out on the arms." },
    LEARN("branden_deck"),
    { when: ODD, say: "branden", text: "\"Time me. Go on. Time me. I can kill you in four turns. TECHNICALLY three, if you're bad.\"" },
    Object.assign(LEARN("branden_x_technically"), { when: ODD }),
    { when: EVEN, say: "branden", text: "\"Georgie's my nemesis. She doesn't know yet. That's how good I am at it.\" He eats a marshmallow, darkly." },
    Object.assign(LEARN("branden_x_georgie_nemesis"), { when: EVEN }),
    { jump: "out" },
    { label: "any" },
    { say: "branden", text: "\"Ancient one!\"" },
    ...DONE
  ]
});

scene("amb_anni", {
  steps: [
    ...ROUTE("anni", ["spectral", "gate", "spa"]),
    { label: "meet" },
    MET("anni", "Anneliese Brandt"),
    { say: "anni", text: "\"Anneliese Brandt. Anni. We have not been properly introduced. That is now corrected.\"" },
    { jump: "go" },
    { label: "spectral" },
    { when: ODD, say: "anni", text: "\"Good morning. The captain runs the cliff path at six, every day, in any weather. I have written down the times. She is never late.\"" },
    { when: EVEN, say: "anni", text: "\"Breakfast in the Tower is at half past seven. I am early, which is the only acceptable form of on time.\"" },
    { when: ODD, ...NOTE("lilia", "Runs the cliff path below Spectral Tower at six every morning, in any weather. Anni has written down the times.") },
    Object.assign(LEARN("lilia_2"), { when: ODD }),
    { jump: "out" },
    { label: "gate" },
    { say: "anni", text: "\"Town trips need a signature in the porter's book. Half the year has not signed. I am not reporting them. I am only counting.\"" },
    { jump: "out" },
    { label: "spa" },
    { say: "anni", text: "\"The spa is free for Tower residents. It would be wasteful not to come. I am being thrifty.\" She closes her eyes with great correctness." },
    { jump: "out" },
    { label: "any" },
    { say: "anni", text: "\"Good day, Mr. Vance.\"" },
    ...DONE
  ]
});

scene("amb_junho", {
  steps: [
    ...ROUTE("junho", ["shop", "store", "gate", "east", "lounge"]),
    { label: "meet" },
    MET("junho", "Park Jun-ho"),
    { say: "junho", text: "\"Park Jun-ho. The boxes. An observation: we've spoken without introductions. A proposed adjustment: hello.\"" },
    LEARN("junho_habit"),
    { jump: "go" },
    { label: "shop" },
    { text: "In the Sleeve & Binder Jun-ho is going through a long box of singles card by card, with the care of a man defusing them. Somebody in the back is whistling over a kettle." },
    { say: "junho", text: "\"The singles are sorted by color, then by cost, then by nothing. I've offered to fix the third part. Dex says the third part is the charm.\"" },
    LEARN("junho_5"),
    { jump: "out" },
    { label: "store" },
    { say: "junho", text: "\"Card boxes. Labeled ones. The store has the unlabeled kind, so I'm buying labels separately. It's a two-step process. I've accepted it.\"" },
    { jump: "out" },
    { label: "gate" },
    { say: "junho", text: "\"I'm carrying these to the Rare Hall, and then I'll come back for the rest. Feedback welcome. Lifting, also welcome.\"" },
    { jump: "out" },
    { label: "east" },
    { say: "junho", text: "\"The theater posters are aligned two degrees off. I've noted it. I'm not going to fix it. That's growth.\"" },
    LEARN("junho_5"),
    { jump: "out" },
    { label: "lounge" },
    { say: "junho", text: "\"Evening sort. Commons in one box, everything else in the other, and then I decide whether 'everything else' is a category.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "junho", text: "\"Rowan. Good. This is finished.\" He means the conversation, kindly." },
    ...DONE
  ]
});

scene("amb_eloise", {
  steps: [
    ...ROUTE("eloise", ["quad", "cafe"]),
    { label: "meet" },
    MET("eloise", "Eloise Lafayette"),
    { say: "eloise", text: "\"Oh, hello. Eloise. Red beret. You're... a sort of warm gray. That's a compliment. It's my favorite gray.\"" },
    LEARN("eloise_habit"),
    { jump: "go" },
    { label: "quad" },
    { text: "Eloise sits on the grass with a sketchbook on her knees and three pencils behind one ear, painting the fountain in watercolor the color of weak tea." },
    { say: "eloise", text: "\"Morning light on wet stone is lilac. Nobody believes me until nine, and then it's gone, and they still don't.\"" },
    LEARN("eloise_habit"),
    { jump: "out" },
    { label: "cafe" },
    { say: "eloise", text: "\"The café has a yellow wall that changes temperature at three. I'm painting it before and after. It's the same wall. It isn't.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "eloise", text: "\"Hello, warm gray.\"" },
    ...DONE
  ]
});

scene("amb_cas", {
  steps: [
    ...ROUTE("cas", ["boat", "quad", "light"]),
    { label: "meet" },
    MET("cas", "Cas Abernathy"),
    { say: "cas", text: "\"And here he comes, the Wildcard, stage right, looking for somebody to talk to. Caspian Abernathy. Cas. The voice you'll be sick of by spring.\"" },
    LEARN("cas_1"),
    { jump: "go" },
    { label: "boat" },
    { say: "cas", text: "\"Boats. I love boats. A boat is a sentence that knows where it's going.\" He pats a hull. \"Saoirse lets me sit here if I don't commentate. I'm failing.\"" },
    LEARN("cas_x_boats", "cas_1"),
    { jump: "out" },
    { label: "quad" },
    { when: ODD, say: "cas", text: "\"And on the lawn, a second-year has played a Potion into nothing at all, and the crowd, the crowd is... eating lunch. Tough room. Tough room.\"" },
    { when: (s)=>EVEN(s) && !KNOWS(s, "cas_x_dream_final"), say: "cas", text: "\"One day I'll call a final in the Great Arena with Lilia Mann on the table and four thousand people breathing in at once. Today, it's a frisbee.\"" },
    { when: (s)=>EVEN(s) && KNOWS(s, "cas_x_dream_final"), say: "cas", text: "\"Still practicing for that final in the Great Arena, folks. Today, it's a frisbee.\"" },
    Object.assign(LEARN("cas_x_dream_final"), { when: EVEN }),
    { jump: "out" },
    { label: "light" },
    { say: "cas", text: "\"And here they come round the point, the evening boats, one, two, three, in a line, and the lamp comes on right on cue. Folks, you cannot write this.\"" },
    { jump: "out" },
    { label: "any" },
    { say: "cas", text: "\"The Wildcard, folks.\"" },
    ...DONE
  ]
});

scene("amb_rafa", {
  steps: [
    ...ROUTE("rafa", ["fish", "harbor", "kitchen"]),
    { label: "meet" },
    MET("rafa", "Rafa Okonjo"),
    { say: "rafa", text: "\"Rafa. Bandana. We've met over a mug.\" He looks you over. \"You eaten?\"" },
    LEARN("rafa_habit"),
    { jump: "go" },
    { label: "fish" },
    { text: "The Fish Market is cold, wet and shouting. Rafa stands at a stall with his sleeves pushed up, arguing gently about the eyes of a red snapper." },
    { say: "rafa", text: "\"You look at the eyes. Clear eyes, good fish. Cloudy, it's been to a party.\" He points with his chin. \"That one's been to a party.\"" },
    { jump: "out" },
    { label: "harbor" },
    { say: "rafa", text: "\"Mama wants limes. The man with the limes wants to talk about his knee. I've heard about the knee three times. It's a good knee story.\"" },
    LEARN("rafa_2"),
    { jump: "out" },
    { label: "kitchen" },
    { say: "rafa", text: "\"Prep. Peel that, would you? Thin. Thinner. You're not angry at it.\"" },
    LEARN("rafa_2"),
    { jump: "out" },
    { label: "any" },
    { say: "rafa", text: "\"You eaten?\"" },
    ...DONE
  ]
});

scene("amb_eberhart", {
  steps: [
    ...ROUTE("eberhart", ["gate", "gym"]),
    { label: "meet" },
    MET("eberhart", "Eberhart von Düsterwald"),
    { say: "eberhart", text: "\"Eberhart von Düsterwald.\" A short bow. He waits." },
    LEARN("eberhart_habit"),
    { jump: "go" },
    { label: "gate" },
    { when: (s)=>s.minutes < 1080, say: "eberhart", text: "\"I walk the avenue between lessons. One length, there and back. It clears the head. You may walk also. Not talking is permitted.\"" },
    { when: (s)=>s.minutes >= 1080, say: "eberhart", text: "\"Evening. The gate is shut at ten. I check it. Nobody has asked me to.\"" },
    { jump: "out" },
    { label: "gym" },
    { say: "eberhart", text: "\"Training partner. You are on time?\" A glance at the clock. \"You are on time. Good. We begin.\"" },
    LEARN("eberhart_1"),
    { jump: "out" },
    { label: "any" },
    { say: "eberhart", text: (s) => "\"" + (((s && s.flags) || {}).eberhart_calls_rowan ? "Rowan" : "Vance") + ".\" A short bow." },   // O-195: Anrede ab Friend
    ...DONE
  ]
});

scene("amb_freya", {
  steps: [
    ...ROUTE("freya", ["spa"]),
    { label: "meet" },
    { label: "spa" },
    { text: "Freya is stretched out on the bench by the sauna door in a spa robe, hair wet, eyes half closed, as calm as a lake." },
    { when: ODD, say: "freya", text: "\"Cold water, then hot, then cold. Back home we'd run into the snow. Here I make do with a bucket.\" One eye opens. \"You've gone pink just from the steam.\"" },
    Object.assign(LEARN("freya_x_northern_home"), { when: ODD }),
    { when: EVEN, say: "freya", text: "\"Afternoons are for this. Evenings are for the porch.\" A slow smile. \"You know where the porch is.\"" },
    Object.assign(LEARN("freya_4"), { when: EVEN }),
    MET("freya", "Freya Nordlicht"),
    { jump: "out" },
    { label: "any" },
    { say: "freya", text: "\"Rowan.\" Level, amused, unhurried." },
    ...DONE
  ]
});

// ── Lilia Mann: Hinweise in der Großen Arena und vor ihrer Tür (Stellen über ppSpotProviders) ──
scene("amb_arena_banners", {
  steps: [
    { text: "Three long banners hang over the mouth of the players' tunnel, one for each unbeaten year: PIXEL ACADEMY · BATTLE TEAM, and a year stitched in gold." },
    { text: "The newest has a second line under the year, in smaller gold thread: CAPT. L. MANN." },
    { think: "Three years without a loss, and her name on the last one. The whole team trains right under it, and not one of them looks up." },
    LEARN("lilia_1", "lilia_x_captain"),
    NOTE("lilia", "Captain of the Battle Team through its unbeaten years; her name is stitched on the newest banner in the Great Arena."),
    { time: 2 }
  ]
});
scene("amb_arena_cabinet", {
  steps: [
    { text: "A glass cabinet by the stairs: the Interschool Cup, three engraved plates on its base, and a row of medals on faded ribbons." },
    { text: "Behind the cup, a framed photograph of the team on this stage under full lights. The captain stands in the middle and smiles straight into the lens: long dark-blue hair under a gold circlet, a red jacket, a pale-blue tie." },
    { text: "It is a lovely smile, warm and even. It is also exactly the smile on the Pro League poster by the doors, to the tooth, and it stops at her mouth. Her eyes have gone somewhere past the camera." },
    { think: "Everybody else in the picture is grinning at the lens. She's smiling at it, and looking at the next thing." },
    LEARN("lilia_x_looks"),
    NOTE("lilia", "In the team photo in the arena's trophy cabinet she smiles straight into the lens, the same smile as on the Pro League poster, with her eyes somewhere past the camera: long dark-blue hair under a gold circlet, red jacket, pale-blue tie."),
    { time: 2 }
  ]
});
scene("amb_arena_plinth", {
  steps: [
    { text: "Small brass plaques run round the plinth of the gilded trophy by the entrance: LADDER CHAMPION, one plaque for every year the Academy has had a ladder." },
    { text: "The last two say the same thing: L. MANN. Somebody has taped a newspaper clipping beside them, already curling at the corners: STUDENT TOPS KABOOM PRO TABLE AGAIN." },
    { think: "A student, at the top of a pro table. On weekends. Between essays." },
    LEARN("lilia_x_number_one", "lilia_x_pro_league"),
    NOTE("lilia", "Her name is on the last two LADDER CHAMPION plaques in the Great Arena. A clipping beside them: STUDENT TOPS KABOOM PRO TABLE AGAIN."),
    { time: 2 }
  ]
});
scene("amb_arena_bench", {
  steps: [
    { text: "By the players' tunnel stands the team bench: five kit bags, a cooler, a whiteboard of match-ups in three colors of marker, and one folding chair that nobody sits in." },
    { text: "A strip of tape on its backrest says L. M. A small camera on a tripod watches the stage from beside it, red light on, and nobody seems to be running it." },
    { think: "She isn't here. And somehow she's watching anyway." },
    LEARN("lilia_x_skips_practice", "lilia_x_camera"),
    NOTE("lilia", "Keeps a chair at the Battle Team bench that stays empty; a camera on a tripod records the stage beside it."),
    { time: 2 }
  ]
});
scene("amb_arena_notice", {
  steps: [
    VIEW,
    { text: "A glass notice case by the arena doors. BATTLE TEAM PRACTICE · WEEKDAYS 3–6 PM · STANDS OPEN DURING PRACTICE · NO FLASH. Under it, a typed sheet: LADDER · TOP TEN, the first line already printed in bold." },
    { when: (s)=>s.day === 1, text: "Somebody has chalked on the glass, in capitals: FIRST PRACTICE OF TERM · TUESDAY, 3 PM." },
    { text: "1. MANN, L. · 4TH YEAR · SPECTRAL. Pinned beside it, a poster for the Saturday stream: KABOOM PRO LEAGUE · LIVE ON THE TOP DECK. Most of it is one face, smiling the smile they print on everything. Somebody has circled the name under it and written OURS." },
    { think: "Two years at number one. And still in the case, every week, like a fixture." },
    LEARN("lilia_x_number_one", "lilia_x_spectral_fourth", "lilia_x_pro_league"),
    NOTE("lilia", "Listed first on the ladder sheet in the notice case outside the Great Arena: '1. MANN, L. · 4TH YEAR · SPECTRAL'."),
    { time: 2 }
  ]
});
scene("amb_arena_facade", {
  steps: [
    VIEW,
    { text: "Two long banners hang down the front of the Great Arena. The gold one only says THE GREAT ARENA." },
    { text: "The red one is newer: a hand holding a fan of five cards, and one line underneath: MANN · NO. 1 · TWO YEARS. Somebody has climbed up there and stuck a paper crown on the hand." },
    { think: "I'd like to see the person who climbed up there. I'd like more to see the person on the banner." },
    LEARN("lilia_x_number_one"),
    { time: 2 }
  ]
});

// Figuren auf die Karte (wie add() in 90-people.js; free: das Gespräch kostet keinen Weg und wechselt den Ort nicht)
PLAN.forEach((r, i) => {
  const [id, key, lid, spot] = r; if (!L[lid] || !STORY.scenes["amb_" + id]) return;
  const objs = (L[lid].objects = L[lid].objects || []), name = (W.cast[id] && W.cast[id].name) || id;
  const base = { sprite: id, scene: "amb_" + id, spot, free: true, _amb: true };
  const alias = (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || "Somebody";
  objs.push(Object.assign({}, base, { id: "amb_" + id + "_" + i, label: alias, when: (s) => !s.flags["met_" + id] && active(r, s) }));
  objs.push(Object.assign({}, base, { id: "amb_" + id + "_" + i + "_m", label: name, when: (s) => !!s.flags["met_" + id] && active(r, s) }));
});


})(defineWorld, defineScene);</script>
