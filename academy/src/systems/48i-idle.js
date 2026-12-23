<script>/* 48i-idle.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Zeitvertreib in der Welt (Spielgestalter 18.12.2026, „sehr wichtig“: „Es sollte organische, diegetische Wege
// geben, ein wenig Zeit totzuschlagen – vielleicht 10, 15 Minuten, wenn man z. B. auf den Unterricht wartet.“).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// STELLEN (Klickstellen über window.ppSpotProviders: blinken wie alle Ortsaktionen als Pixel-Karo im Sekundentakt, auch aus der Ferne
//   (Gegenlesen 18.12.2026: als versteckte Stellen, die erst aus 2–3 Kacheln blinken, fand ein neuer Spieler den Brunnen in der freien
//   Stunde nicht). Spielgestalter 18.12.2026: Sie blinken IMMER, auch nach der Benutzung (nie „subtil“ oder versteckt machen).
//   Name als Schild, wenn Rowan davorsteht; jede Stelle im Browser geprüft, Stand 18.12.2026):
//   Quad (campus_core)      fountain  35/33  „Sit by the fountain“          Brunnenrand vor dem bronzenen Gründer
//                           bench     44/20  „Sit on the shady bench“       Bank unter Palme und Sonnenschirm neben dem großen Duelltisch
//                           notice    46/25  „Read the notice board“        Anschlagbrett am Quad (ersetzt dort den Blicktext NOTICES.quad)
//   Monia Hall (campus_core) steps    15/13  „Sit on the Monia Hall steps“  Stufen unter dem Säulenvorbau (bei Regen: darunter); Ort quad
//                                    (Hintergrund: der Quad, nicht der Saal), Termine in lecture_hall gelten als „hier“
//   Library (campus_core__0) library  7/15   „Pull a book off the shelf“    Regal unten links und der rote Ohrensessel
//   The Mess (campus_core__7) mess    9/12   „A cup of tea in the Mess“     Tresen mit Teeurne; nur zu den Öffnungszeiten (STORY.ambient)
//   Commons (commons)       porch     48/22  „Sit on the porch steps“       Treppe von Bungalow 7 (Regen: unter dem Dachvorsprung)
//                           shore     28/42  „Skim stones“                  Wasserkante der Bucht hinter der Reihe
//   Ferry Dock (gate)       pier      36/49  „Sit on the end of the pier“   Steg der Akademie (Möwen, Wasser)
//   Port Mulligan (harbour) jetty     37/44  „Sit on the harbor jetty“      Holzsteg zwischen den Booten
//   Market Square (market)  market    34/38  „Sit by the fish fountain“     Bank neben dem Fischbrunnen
//   Draußen: bei Sturm, Schnee oder Hagel nie; bei Regen nur Stellen mit Dach (steps, porch). Kein Angebot, solange die Zeit steht (Rallye, ppTimeFrozen),
//   jemand Rowan begleitet (follow_*), oder der Werktag gerade Frühstück/Unterricht ist (STORY.weekday.phase).
//
// ABLAUF (Szene idle_<stelle>, ohne eigenen Hintergrund: der Ort bleibt, Rowan steht danach, wo er stand)
//   Auswahl: eine oder zwei Tätigkeiten (je 10 oder 15 Minuten, fest je Tätigkeit), „… until <Uhrzeit>.“ wenn ein fester Termin in den
//   nächsten 45 Minuten ansteht (until), „Not now.“ (keine Zeit). Danach 1–3 Kästen: eine Zeile der Tätigkeit (Erzählung oder Gedanke) aus einem
//   Vorrat je Stelle (Tageszeit, Wetter, Wochentag, Abschnitt des Schuljahrs, Akt), die Zeit vergeht (ausdrücklich, voll; kein talk), dann selten
//   eine Beobachtung (bekannte Figur kommt laut Tagesplan vorbei oder ist da; am Wasser ein Fisch fürs Fischbuch), beim Warten auf einen
//   Kalendertermin ein Gedanke zum Aufbruch.
//   Zeit: läuft über io.addTime (wie wait15 in _tail.html). Wird unterwegs ein Ereignis fällig (hasPending), endet das Sitzen genau dann (ohne Beobachtung und Aufbruchsgedanken);
//   danach spielt das Gespräch (conversation → afterScene) das Fällige wie nach „Wait 15 minutes“. In der freien Stunde deckelt
//   window.ppTimeClamp (46c-weekday.js) ohnehin auf 08:55.
// TERMINE (until): (1) Werktag in der freien Stunde (STORY.weekday.phase = "free"): Abholen um T.pickup (08:55), Rowan bleibt sitzen, das
//   Abholen (wd_a_<tag>) läuft danach von selbst, egal wo im Kerngebiet er sitzt. (2) Sonst der früheste bekannte Kalendertermin des Tages
//   (window.ppDates samt ppDatesExtra, also auch Quest-Termine; known(s) muss gelten): liegt sein Ort woanders, endet das Warten zehn Minuten
//   vorher (auf fünf Minuten abgerundet, Weg), sonst zur Uhrzeit des Termins. Nur, wenn das Ende 5–45 Minuten (Anschlagbrett: 20) entfernt ist.
//
// SCHNITTSTELLE (STORY.idle)
//   spots                 die Stellen (Kennung, Karte, Zelle, Ort, Name) — nur lesen
//   offer(s)              Kennungen der Stellen, die jetzt angeboten werden (Wetter, Uhrzeit, Türen)
//   until(s, lid)         (lid: Ort oder Liste von Orten) der Termin, bis zu dem Rowan jetzt warten könnte: { end, at, what, where } (Minuten des Tages) oder null
//   seen(s, id)           wie oft Rowan an dieser Stelle die Zeit vertrieben hat (keine Anzeige, nur für andere Dateien)
//   sitting(s, id)        sitzt Rowan gerade noch dort (Sitzung vor höchstens fünf Minuten zu Ende)? 45b-bedtime.js: Heimweg von der Veranda
// SPIELSTAND (nur hier geschrieben): s.vars.idle = { h: { <stelle>:<vorrat>: [zuletzt gezeigte Zeilen], <stelle>:obs: [letzte Beobachtungen] },
//   n: { <stelle>: Anzahl }, last: [stelle, tag, minute] (Ende der letzten Sitzung), cur: {…} (nur
//   während der Szene) }. Keine Flags, kein Wissen, keine Zuneigung, keine Anzeige von Fortschritt.
// Fischbuch: STORY.fishbook.see(<art>) (nur Arten, die an der Stelle und zur Tageszeit passen, sprites-trinkets.js: where/when).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const HM = (t) => { const p = String(t).split(":"); return (+p[0]) * 60 + (+p[1]); };
const cur = () => (typeof S !== "undefined" ? S : null);
const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; };
const DOW = (d) => ((d - 1) % 7 + 7) % 7;   // 0 = Montag
const MARKET = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];   // Night Market (94-town-0.js MARKET, Bibel)
const V = (s) => { s.vars = s.vars || {}; return s.vars.idle || (s.vars.idle = { h: {}, n: {} }); };
const peek = (s) => (s && s.vars && s.vars.idle) || { h: {}, n: {} };
const met = (s, id) => !!((s && s.flags) || {})["met_" + id];

// ── Uhrzeit in Worten (Hausstil: „five to nine“, „half past seven“) ──
const NUM = (n) => { try { return WORDS(n); } catch (e) { return String(n); } };
function clock(m) {
  m = ((Math.round(m) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60, hn = (x) => { const k = x % 24; return k === 0 ? "midnight" : k === 12 ? "noon" : NUM(k % 12); };
  if (mm === 0) { const k = h % 24; return k === 0 || k === 12 ? hn(h) : NUM(k % 12) + " o'clock"; }
  if (mm === 15) return "a quarter past " + hn(h);
  if (mm === 30) return "half past " + hn(h);
  if (mm === 45) return "a quarter to " + hn(h + 1);
  if (mm < 30) return NUM(mm) + (mm % 5 ? " minutes" : "") + " past " + hn(h);
  return NUM(60 - mm) + ((60 - mm) % 5 ? " minutes" : "") + " to " + hn(h + 1);
}

// ── Lage: Tageszeit, Wetter, Woche ──
function ctx(s) {
  const m = s.minutes, d = s.day, dow = DOW(d);
  const tod = m < 300 ? "night" : m < 420 ? "dawn" : m < 660 ? "morning" : m < 840 ? "midday" : m < 1050 ? "afternoon" : m < 1200 ? "evening" : "night";
  let wx = "clear"; try { if (STORY.weather && STORY.weather.now) wx = STORY.weather.now(s) || "clear"; } catch (e) { wx = "clear"; }
  return { m, d, dow, tod, wx, wet: wx === "rain" || wx === "storm", fog: wx === "fog", cloudy: wx === "cloudy" || wx === "fog",
    light: tod !== "night", wknd: dow >= 5, act2: d >= 27, week1: d <= 7, exams: d >= 43 && d <= 49,   // Lernwoche 43–46, Zwischenprüfungen 47–49 (Bibel)
    market: MARKET.indexOf(d) >= 0 };
}
// Bedingungen für Zeilen (c = ctx)
const TOD = (...t) => (c) => t.indexOf(c.tod) >= 0;
const DAY = (c) => c.light && c.tod !== "dawn";
const DRY = (c) => !c.wet;
const SUN = (c) => !c.wet && !c.cloudy && c.light && c.tod !== "dawn";
const AND = (...f) => (c, s) => f.every((g) => g(c, s));
const WET = (c) => c.wet, FOG = (c) => c.fog, GRAY = (c) => c.cloudy && !c.wet;
const WKND = (c) => c.wknd;
const LATE = (c) => c.m >= 1290 || c.m < 300;   // ab halb zehn: Mamas Ruhe ab zehn, die Fenster gehen aus
const ACT2 = (c) => c.act2;
// Andeutungen von Akt 2 wie diese sind erlaubt (Spielgestalter 18.12.2026).
// Bibel (places commons_beach, D27+): an der Reihe gehen Möwen und Katzen binnen einer Woche, die Geckos verstummen, die Nacht ist zu still
const BIRDS = (c) => c.d < 27;
// Zeile: L(text, bedingung), Gedanke: TH(text, bedingung)
const L = (t, c) => ({ t, c: c || null });
const TH = (t, c) => ({ t, c: c || null, th: true });

// ═══════════════ Die Stellen ═══════════════
// lid: Ort (S.location, Hintergrund des Gesprächs), at: weitere Orte, an denen ein Termin „hier“ ist, out: draußen (Wetter), roof: Dach bei Regen, from/to: Uhrzeit, room: Raum mit Türregel (STORY.ambient.lockText), here: Orte, an denen
// eine Figur „da“ ist, until: Verb der Warte-Option, max: längste Wartezeit, water: Fischarten [id, Tageszeiten …]
const SPOTS = [
  { id: "fountain", label: "Sit by the fountain", map: "campus_core", tx: 35, ty: 33, lid: "quad", out: true, from: "06:00", to: "23:00", here: ["quad"],
    until: "Sit here until", acts: [
      { text: "Sit on the rim a while.", hint: "A quarter hour", min: 15, pool: "rim" },
      { text: "Look for coins in the basin.", hint: "Ten minutes", min: 10, pool: "coins", when: (c) => c.light }] },
  { id: "bench", label: "Sit on the shady bench", map: "campus_core", tx: 44, ty: 20, lid: "quad", out: true, from: "06:00", to: "23:00", here: ["quad"],
    until: "Sit here until", acts: [
      { text: "Sit and let the Quad go by.", hint: "A quarter hour", min: 15, pool: "shade" },
      { text: "Go over your deck in your head.", hint: "Ten minutes", min: 10, pool: "deck" }] },
  { id: "notice", label: "Read the notice board", map: "campus_core", tx: 46, ty: 25, lid: "quad", out: true, from: "06:00", to: "22:00", here: ["quad"],
    until: "Keep reading until", max: 20, acts: [
      { text: "Read it top to bottom.", hint: "Ten minutes", min: 10, pool: "notice" }] },
  { id: "steps", label: "Sit on the Monia Hall steps", map: "campus_core", tx: 15, ty: 13, lid: "quad", at: ["lecture_hall"], out: true, roof: true, from: "06:00", to: "22:30", here: ["quad"],
    until: "Sit here until", acts: [
      { text: "Sit on the steps a while.", hint: "A quarter hour", min: 15, pool: "steps" }] },
  { id: "library", label: "Pull a book off the shelf", map: "campus_core__0", tx: 7, ty: 15, lid: "library", room: "campus_core__0", from: "08:00", to: "22:00", here: ["library"],
    until: "Read until", acts: [
      { text: "Read a few pages in the armchair.", hint: "A quarter hour", min: 15, pool: "book" },
      { text: "Leaf through an old tournament binder.", hint: "Ten minutes", min: 10, pool: "binder" }] },
  { id: "mess", label: "A cup of tea in the Mess", map: "campus_core__7", tx: 9, ty: 12, lid: "cafeteria", room: "campus_core__7", from: "07:00", to: "20:30", here: ["cafeteria"],
    until: "Stay over your tea until", acts: [
      { text: "Take a mug of tea to a table.", hint: "A quarter hour", min: 15, pool: "tea" },
      { text: "A coffee, standing at the counter.", hint: "Ten minutes", min: 10, pool: "coffee" }] },
  { id: "porch", label: "Sit on the porch steps", map: "commons", tx: 48, ty: 22, lid: "commons_beach", out: true, roof: true, from: "05:00", to: "24:00", here: ["commons_beach", "bonfire_pit", "commons_shore"],
    until: "Sit here until", acts: [
      { text: "Sit on the top step a while.", hint: "A quarter hour", min: 15, pool: "porch" }] },
  { id: "shore", label: "Skim stones", map: "commons", tx: 28, ty: 42, lid: "commons_shore", out: true, from: "05:30", to: "22:30", here: ["commons_shore", "commons_beach", "bonfire_pit"],
    until: "Stay by the water until", water: [["fish_crab", "any"], ["fish_stingray", "day"]], acts: [
      { text: "Skim stones.", hint: "Ten minutes", min: 10, pool: "skim", when: (c) => c.light && c.tod !== "dawn" && c.m < 1170 },
      { text: "Sit and watch the water.", hint: "A quarter hour", min: 15, pool: "water" }] },
  { id: "pier", label: "Sit on the end of the pier", map: "gate", tx: 36, ty: 49, lid: "ferry_dock", out: true, from: "05:30", to: "23:00", here: ["ferry_dock", "main_gate"],
    until: "Stay on the pier until", water: [["fish_mackerel", "day"], ["fish_sardine", "night"], ["fish_squid", "night"], ["fish_crab", "any"]], acts: [
      { text: "Dangle your feet over the water.", hint: "A quarter hour", min: 15, pool: "pier" },
      { text: "Watch the gulls.", hint: "Ten minutes", min: 10, pool: "gulls", when: (c) => c.light && BIRDS(c) }] },
  { id: "jetty", label: "Sit on the harbor jetty", map: "harbour", tx: 37, ty: 44, lid: "harbor", out: true, from: "05:00", to: "22:30", here: ["harbor", "night_market"],
    until: "Stay on the jetty until", water: [["fish_mackerel", "day"], ["fish_stingray", "day"], ["fish_boot", "any"], ["fish_squid", "night"], ["fish_sardine", "night"]], acts: [
      { text: "Watch the boats.", hint: "A quarter hour", min: 15, pool: "boats" }] },
  { id: "market", label: "Sit by the fish fountain", map: "market", tx: 34, ty: 38, lid: "w_market", out: true, from: "07:00", to: "22:00", here: ["w_market"],
    until: "Stay on the bench until", acts: [
      { text: "Sit on the bench a while.", hint: "A quarter hour", min: 15, pool: "square" }] }
];
const BY = {}; SPOTS.forEach((sp, i) => { sp.i = i; BY[sp.id] = sp; });

// ═══════════════ Was Rowan dabei erlebt ═══════════════
// Je Vorrat Zeilen mit Bedingung (Tageszeit, Wetter, Woche). Bedingte Zeilen werden bevorzugt; kürzlich gezeigte nicht wiederholt.
const POOLS = {
  rim: [
    L("You sit on the warm stone rim with your back to the bronze founder. The water talks to itself behind you, and the Quad goes about its business.", SUN),
    L("Now and then the breeze carries the spray over, cool on the back of your neck. You let it.", SUN),
    L("You sit on the rim and watch the Quad: people with somewhere to be, and you, for once, without."),
    L("A pigeon lands on the founder's raised fan of cards, considers the view, and stays. The two of you watch the Quad for a while.", DAY),
    L("You trail two fingers in the basin. The water is colder than the day has any right to make it.", AND(SUN, TOD("midday", "afternoon"))),
    L("Morning on the Quad: the paving still dark from the sweeper, the clock tower getting ready for the quarter.", AND(DRY, TOD("dawn", "morning"))),
    L("The lamps round the Quad come on, one and then the rest. The fountain keeps going in the dusk, louder for it.", TOD("evening")),
    L("At night the fountain is the only thing on the Quad still talking. You sit and listen to it go round.", TOD("night")),
    L("Under a gray sky the water looks grayer, and the founder looks as if somebody he was waiting for is late.", GRAY),
    L("Mist sits on the Quad. The top of the clock tower comes and goes, and the fountain carries on regardless.", FOG),
    L("Weekend quiet. Nobody is crossing the Quad to anywhere, and the fountain sounds twice as loud for it.", AND(WKND, TOD("morning"))),
    L("You count the benches round the fountain, then the lamps. You count them again, to see if anything has changed. Nothing has."),
    L("Half the people crossing the Quad are reading as they walk. Nobody walks into the fountain. It is a near thing, twice.", (c) => c.exams && DAY(c)),
    L("Not a week on the island, and you already have a side of the rim you prefer.", (c) => c.week1 && c.d >= 3),
    L("The fountain sounds exactly the way it did in the first week. You aren't sure why you needed to check.", ACT2),
    TH("Nobody needs me for a quarter of an hour. Strange feeling."),
    TH("If I sit here long enough, will the founder blink first?", DAY)
  ],
  coins: [
    L("Through the ripples: coins, mostly, a hair clip, and one card face up on the bottom, gone soft and pale. A Common. Somebody's luck."),
    L("A scatter of Smug Coins on the bottom, and some mainland change that won't spend out here. Wishes in two currencies."),
    L("Somebody has thrown in a whole sleeved card. Through the water you can just make out the frame: a Creature, upside down. Well wished."),
    L("You don't take anything out. It feels like a rule nobody has needed to write down."),
    L("The coins nearest the founder are the oldest, green at the edges. The newest lie by the rim, where people stood and didn't throw very hard."),
    L("Today's sun makes the bottom of the basin flicker gold. It's mostly brass and one bottle cap, but it flickers.", SUN),
    TH("If I threw one in, what would I even wish for? A better first turn, probably.")
  ],
  shade: [
    L("The bench by the big duel table sits under a palm and a striped parasol. You stretch your legs out and let the Quad come to you."),
    L("Somebody has scratched a scoreline into the armrest: 3–2. No names. Whoever it was, it mattered."),
    L("Nobody is playing at the big duel table beside you. Someone will want it later. For now it's yours to look at."),
    L("Towels on the grass, nobody on them: whoever left them is coming back. You keep an eye on them without being asked.", AND(DRY, DAY)),
    L("The clock tower strikes the quarter. On the far side of the Quad a door opens, lets out a burst of talk, and shuts on it again.", DAY),
    L("A gecko comes out from under the bench, does a few push-ups on the warm stone, and leaves unimpressed.", SUN),
    L("The shade has gone long and blue across the grass. The parasol flaps once and settles.", TOD("evening")),
    L("Early enough that the grass is still wet. The bench isn't, quite. You sit on your bag.", AND(DRY, TOD("dawn", "morning"))),
    L("Weekend on the Quad: nobody in a hurry, and the parasol stuck at the tilt nobody has fixed all week.", AND(WKND, DAY)),
    L("Under the clouds the colors of the Quad go quiet. The parasol hardly bothers to move.", GRAY),
    L("Night on the Quad. The lamps make small yellow rooms on the paving, and you sit just outside one.", TOD("night")),
    TH("I could get used to having nothing to do. I won't. But I could.")
  ],
  deck: [
    L("You play your opening hand out in your head, three times, three different ways. Two of them win. You'll take two."),
    L("There's a card you keep cutting and keep putting back. Today you cut it again. In your head, at least."),
    L("You go through your Heroes one at a time, and what each of them wants on the first turn, until the order feels like something you could do asleep."),
    L("There's one matchup you always lose. You turn it over for a while from the other side of the table. Nothing yet. Something, nearly."),
    L("A Spell you never draw when you need it. You count your copies again. Still the same number. Still never there."),
    L("You build the deck you'd play if you owned every card on the island. Then you put it away. It's a lovely deck. It's not yours."),
    TH("Maybe the deck builds itself if I stop poking at it. Worth a try. It won't work.")
  ],
  notice: [
    L("Club posters, mostly. The gardening club wants hands, the photo club wants film, and the astronomy club wants, in capitals, CLEAR SKIES."),
    L("A lost deck box, blue. REWARD: GRATITUDE. Under it, in a different pen: HOW MUCH GRATITUDE."),
    L("A campus map with YOU ARE HERE rubbed off by fingers. You find where you are without it. That feels like something."),
    L("A card for the Judge Circle: MONDAYS, 7 PM, SEMINAR ROOM 2B. BRING A RULING YOU GOT WRONG."),
    L("BATTLE TEAM PRACTICE · WEEKDAYS 3–6 · STANDS OPEN. Somebody has drawn a small, very determined stick figure next to it."),
    L("Handwritten trade offers, three deep: WANT, HAVE, and one at the bottom that just says ANYTHING SHINY."),
    L("A roommate complaint, typed, addressed TO WHOM IT CONCERNS. Somebody has written underneath: IT CONCERNS ALL OF US NOW."),
    L("The Top Deck wants questions for its rules quiz. The envelope pinned under the notice is full, and the one sticking out of the top just says WHY."),
    L("The outdoor club's poster: a drawing of the volcano, a dotted path up its side, and SENSIBLE SHOES in letters bigger than the volcano."),
    L("Monday: somebody has pinned a copy of the new ladder sheet over last week's, the corners not even curled yet.", (c) => c.dow === 0 && c.d >= 8),
    L("SWIM SQUAD · WEDNESDAYS · THE POOL. Under it, in a different pen: BRING YOUR OWN TOWEL. THIS MEANS YOU.", (c) => c.dow === 1 || c.dow === 2),
    L("You read the notices by the nearest lamp, which only reaches the bottom half. The top half will have to keep.", TOD("night", "evening")),
    TH("None of this is my problem. It's restful.")
  ],
  steps: [
    L("You sit on the warm top step of Monia Hall, between two columns, and watch the path down to the Quad.", SUN),
    L("The name plate by the door catches the light: MONIA HALL, and under it, smaller, two words in somebody's handwriting: Thank you. Who to, it doesn't say.", DAY),
    L("The steps are already a little polished in the middle, where everybody sits, which is exactly where you are. You sit a little to the left, out of respect."),
    L("From up here you can see the clock tower, a slice of the Quad and the back of everybody's head. It's a good spot for nothing in particular.", AND(DRY, DAY)),
    L("The stone is still cool from the night. Somewhere inside a door is propped, and the hall breathes out floor polish.", TOD("dawn", "morning")),
    L("Afternoon sun on the steps. You close your eyes for a bit, and the Quad goes on without needing you.", AND(SUN, TOD("afternoon"))),
    L("The columns throw long bars of shadow down the steps. You sit in one, then, as it moves, in the next.", AND(DRY, TOD("evening"))),
    L("Night. The hall is dark behind you, and the lamp at the foot of the path buzzes faintly to itself.", AND(DRY, TOD("night"))),
    L("Rain on the Quad. You sit back under the portico with your knees up, dry by about a foot, and watch the path turn into a stream.", WET),
    L("Rain comes off the portico roof in a fringe. Behind it the Quad goes soft and gray, and the clock tower turns into a rumor.", WET),
    L("The rain drums on the portico. Every so often somebody runs past with a bag over their head, and you feel very wise.", AND(WET, DAY)),
    L("No lectures at the weekend. Nobody comes up the steps but you, and a pigeon who seems to think it has an appointment.", AND(WKND, DAY)),
    L("A few days ago you sat in there with the whole first year, being welcomed. From out here it looks smaller.", (c) => c.d >= 3 && c.d <= 7),
    TH("Nobody tells you how much of school is sitting on steps. Good. Nobody should.")
  ],
  book: [
    L("You take down a rule digest at random and open it on a page about timing. It is drier than the sand outside, and somehow you read four pages."),
    L("A set guide, dog-eared by somebody who disagreed with it in the margins. The margins are better than the book."),
    L("A slim book about the birds of the island, with drawings. You find the gull. The gull, it turns out, is several gulls."),
    L("You sink into the red armchair with a book you chose for its spine. It is about tides. You learn more about tides than you meant to."),
    L("The library clock ticks louder than a clock should. Somewhere between the shelves a page turns, and the whole room hears it."),
    L("A guide to the early sets, the cards in the pictures already faded. You turn the pages slowly. The game was younger then. So was everybody."),
    L("Morning light through the tall window, and the room still smells of whatever the night cleaning used. You have the armchair to yourself.", TOD("morning")),
    L("The lamps are on. The book you take down falls open at a page somebody before you stopped on, and you start there too.", TOD("evening", "night")),
    L("Exam week: every table taken, every chair turned toward a book. You read standing up, out of solidarity.", (c) => c.exams),
    L("Rain on the tall window. You read the same page twice and don't mind.", WET),
    TH("I could get used to this chair. That's the danger.")
  ],
  binder: [
    L("A binder of old tournament reports, shelved by year. Decklists in pencil, round by round, and a game somebody won on the last card of their deck. There's a star next to it."),
    L("Somebody's write-up of a final from twenty-odd years ago, told like a match on the radio. Every Hero gets an adjective. Every Spell gets two."),
    L("The oldest binder on the shelf is soft at the corners. The handwriting changes three times inside it. It got passed along."),
    L("You find a game where the losing player wrote one line under the score: NEXT YEAR. You check the next binder. It doesn't say."),
    L("Pages of pairings and table numbers. Somewhere in them is a whole afternoon of shaking hands. You know the feeling.")
  ],
  tea: [
    L("Tea from the big urn, which has been on since breakfast and tastes like it. You take it to the end of the blue table and drink it slowly, because it's hot, and because you can."),
    L("You sit at the teal table with your mug. The Mess hums round you: trays, chairs, a laugh that starts at one table and dies out at another."),
    L("The chalkboard over the counter has the day's menu and, scrawled under it, somebody's rulings question. Somebody else has answered it, wrongly. You work out the right answer over your tea."),
    L("Breakfast hour: the smell of toast over everything and every table half full. You've already eaten at Mama's. The tea is just for company.", (c, s) => c.m < 570 && !!((s.flags || {})["wd" + s.day + "_bf"])),
    L("Breakfast hour: the smell of toast over everything and every table half full. You hold your tea and let the room wake up round you.", (c, s) => c.m < 570 && !((s.flags || {})["wd" + s.day + "_bf"])),
    L("Lunchtime. You find the last free chair at the purple table and nurse your tea while the room fills and empties.", (c) => c.m >= 690 && c.m < 840),
    L("Dinner smells from the kitchen hatch. You'll eat at Mama's; the tea is just something warm to hold.", (c) => c.m >= 1050),
    L("Rain on the windows, and everybody has come in out of it at once. You hold your mug in both hands and listen to the room steam.", WET),
    L("The water cooler by the wall gulps to itself every few minutes. You find yourself waiting for it."),
    TH("Tea's free. Sitting's free. I should do more things that are free.")
  ],
  coffee: [
    L("Coffee from the urn, black, because the milk jug is empty and nobody is admitting it. You drink it at the counter in four careful sips."),
    L("You drink your coffee by the vending machine and read its buttons. Several of them promise more than a vending machine can deliver."),
    L("The coffee is bad in a reliable way. You finish it anyway and stack your cup with the others."),
    L("You stand at the counter with your coffee and read the four banners on the wall, one for each table's color, till you could draw them from memory.")
  ],
  porch: [
    L("You sit on the top step of bungalow 7 with your elbows on your knees. The row does what the row does: doors, voices, somebody's radio.", (c) => !LATE(c)),
    L("From the step you can see a strip of sea between the roofs. It changes color twice while you watch.", DAY),
    L("A gecko on the post beside you. You hold still. It holds still. After a while it decides you're furniture and goes back to hunting moths.", BIRDS),
    L("Morning on the row: towels over every rail, and the smell of coffee drifting over from Mama's Kitchen.", AND(DRY, TOD("dawn", "morning"))),
    L("The boards of the step are hot from the sun. Down on the sand the sea comes in, thinks about it, and goes out.", AND(SUN, TOD("midday", "afternoon"))),
    L("Evening on the row. The sand goes blue, then gray, and somewhere above your head the first gecko starts up.", AND(DRY, TOD("evening"), BIRDS)),
    L("Night on the row, and it is quieter than it should be. You can't think what's missing. You sit a while longer anyway.", AND(DRY, TOD("night"), (c) => c.d >= 30)),
    L("Night. Down the row the windows go dark one at a time. You stay out until the surf is the loudest thing left.", LATE),
    L("Rain drums on the roof and runs off the eaves in a fringe. You sit right at the back of the step, dry, and watch the sand go dark.", WET),
    L("The rain has emptied the row. On every porch somebody sits at the back, knees up, watching the same rain.", AND(WET, DAY)),
    L("Weekend: the row sleeps late. The only thing awake is the sea, and it isn't in a hurry.", AND(WKND, TOD("dawn", "morning"))),
    L("Fog has come in off the cove. The next bungalow is a shape, and the one after that is a rumor.", FOG),
    TH("My step. A few days ago I didn't have a step.", (c) => c.d <= 10),
    TH("Bungalow 7. Somehow it's become where I sit when there's nothing to do. That's what home is, probably.", (c) => c.d > 10)
  ],
  skim: [
    L("You hunt along the waterline for flat stones and find four good ones. The first sinks. The second skips three times, and you look round to see if anyone saw."),
    L("Six skips. You count them twice in your head to be sure. Nobody saw. It still counts."),
    L("The sea is too lively for skimming. Every stone you send gets swallowed on its second bounce. You keep going on principle.", (c) => c.cloudy),
    L("You find the perfect stone: flat, round, heavy enough. You can't bring yourself to throw it, and it goes in your pocket instead."),
    L("A gull follows your third stone out, lands where it sank, and looks back at you as though you owe it something.", BIRDS),
    L("The tide has gone out a little and left flat stones in the wet sand. You skim until your arm complains.", TOD("morning")),
    L("The water's gone glassy in the evening calm. Your stones skip long and low across it, leaving rings that take ages to fade.", AND(DRY, TOD("evening")))
  ],
  water: [
    L("You sit at the edge of the wet sand and let the small waves reach for your shoes. They never quite get there."),
    L("The tide comes in a little while you watch. You move back once. It's very polite about it."),
    L("Out past the cove there's a dark line on the water where the wind is. It doesn't come any closer.", DAY),
    L("The cove is gray and glassy at this hour. Somewhere out there a fish jumps once, and the rings spread nearly to your feet.", TOD("dawn")),
    L("Night on the shore. The water is black and the foam is white, and that's all the color there is.", TOD("night")),
    L("Fog over the cove. The sea is a sound more than a sight, and you sit and listen to it.", FOG),
    L("The sun sits low over the water and lays a bright road across it, straight to you. You don't take it anywhere.", AND(SUN, TOD("evening"))),
    TH("The sea keeps saying the same thing. I keep listening anyway.")
  ],
  pier: [
    L("You sit on the edge of the pier with your feet over the water. The boards are warm, and the sea under them is a deep, honest blue.", SUN),
    L("Small fish hang in the shadow of the pier, all facing the same way, waiting for something. You wait with them.", DAY),
    L("The water slaps the pilings in no particular rhythm. After a while you stop trying to find one."),
    L("Ferry morning: the mail sacks wait on the luggage cart at the top of the pier, tied and labeled for the boat. Somebody's letters are in there. Maybe even yours.", (c) => (c.dow === 2 || c.dow === 5) && c.m < 630 && c.light),
    L("The sun goes down and leaves the water lit from underneath. You sit until your feet are in shadow.", AND(SUN, TOD("evening"))),
    L("At night the pier is the edge of everything. Past the end of it there is only dark water and a few lights, very far off.", TOD("night")),
    L("Fog. The pier ends in nothing in particular. You sit at the edge of it and listen to water you can't see.", FOG),
    L("Under the clouds the sea has gone the color of slate, and the swell lifts the boards under you, ever so slightly.", GRAY),
    TH("The mainland's that way. Somewhere. From here it doesn't seem very likely.")
  ],
  gulls: [
    L("The gulls on the pilings have a seating plan. One arrives, and they all move up one. One leaves, and nobody moves at all."),
    L("A gull lands two boards away and walks toward you, very casual, looking at your bag. You look at the gull. It decides you're poor."),
    L("Two gulls argue over nothing on a piling. A third flies in, takes the nothing, and leaves. The argument carries on without it."),
    L("One gull rides the wind over the water without moving a feather for a whole minute. Show-off.", DRY),
    L("Early gulls, loud ones. They've been up for hours and want everyone to know.", TOD("dawn", "morning"))
  ],
  boats: [
    L("You sit at the end of the jetty and watch the boats knock against their fenders. Every stern has a name on it, and you read them all."),
    L("A fishing boat comes in low in the water with gulls in a cloud behind it. On the quay, crates are already waiting.", AND(DAY, DRY)),
    L("The harbor smells of diesel, salt and fish, in that order. Then the wind changes, and it's fish first."),
    L("Ropes creak. Water slaps the stones. On the far side of the harbor a radio plays something with an accordion in it, very small."),
    L("Morning in the harbor: nets hung to dry, crates stacked, the fish market hosing its floor into the sea.", AND(DRY, TOD("dawn", "morning"))),
    L("Evening. The boats are all in, and the water between them goes gold and then gray.", AND(DRY, TOD("evening"))),
    L("Up behind you the Night Market is setting up: lanterns going up on strings, the first smoke from the skewer stalls.", (c) => c.market && c.m >= 1050),
    L("The harbor lamps make long wobbling lines on the black water. A boat creaks somewhere, settling in for the night.", TOD("night")),
    L("Fog in the harbor. The masts nearest you are masts; the rest are pencil lines; the far side isn't there at all.", FOG),
    TH("Port Mulligan doesn't need me for anything. It's very relaxing.")
  ],
  square: [
    L("The bronze fish on its column spits its thin arc into the basin, over and over, with the patience of something that has never once missed."),
    L("Market Square goes past you: baskets, bicycles, a dog with a purpose. Everybody has an errand but you.", AND(DAY, DRY)),
    L("The café tables by the fountain are full of people doing nothing very slowly. You join in from your bench.", AND(DAY, DRY)),
    L("One stall's pyramid of oranges has a gap at the top where somebody bought the best one. You find you mind, on its behalf.", AND(DAY, DRY, WKND)),
    L("Market morning: awnings going up, crates coming off carts, and the fish fountain the only thing on the square properly awake.", AND(DRY, TOD("morning"))),
    L("The stalls are packing up. The awnings come down one after another, clatter by clatter, and the square gets bigger.", AND(DRY, TOD("evening"))),
    L("The square at night: the fountain, the lamps, and the scrape of the bench when you shift on it.", TOD("night")),
    L("Weekend crowd on the square: students in their Saturday clothes, trying to look as though they live here.", AND(WKND, DAY, DRY)),
    TH("I could sit here and be a local. For ten minutes, anyway.")
  ]
};

// Beobachtungen: bekannte Figuren in der Nähe (Tagesplan, STORY.talkHelp.place) — nur Namen, kein Gespräch, keine Zuneigung, kein neues Wissen
const HERE = [
  (n) => "When you look up, " + n + " is nearby, busy with something else, and doesn't look over.",
  (n) => n + " is here too, a little way off. Neither of you makes it a conversation, and that's fine.",
  (n) => "Across the way, " + n + " catches your eye and nods. You nod back. That's the whole exchange."
];
const PASS = [
  (n) => n + " comes by on the way somewhere and lifts a hand without stopping.",
  (n) => n + " goes past, deep in thought, and doesn't see you. You don't call out.",
  (n) => "For a moment " + n + " is in view, on some business of the day. Then the view is just the view again."
];
// Fische (sprites-trinkets.js): gesehen, nicht gefangen
const FISH = {
  fish_crab: "A rock crab sidles out from under a stone, waves both claws at you, and sidles back. You get the message.",
  fish_stingray: "Something flat and gray glides over the sand a hand's depth down: a little stingray. One flick, and it's somewhere else.",
  fish_mackerel: "A flicker of striped backs under the surface: mackerel, a whole school, turning all together and gone again.",
  fish_sardine: "Where the lamplight meets the water, a cloud of tiny silver fish turns, and turns again. Sardines, a hundred small mirrors.",
  fish_squid: "A pale squid drifts up into the lamplight under the boards, goes pink when you lean over, and sinks away.",
  fish_boot: "In the clear water by the jetty there's a boot: somebody's old boot, settled on the bottom, with a crab at home in the toe."
};

// ═══════════════ Wann wird eine Stelle angeboten? ═══════════════
const inHours = (sp, m) => { const a = HM(sp.from), b = HM(sp.to); return a <= b ? m >= a && m < b : m >= a || m < b; };
function offered(sp, s) {
  if (!s) return false;
  try { if (typeof window !== "undefined" && typeof window.ppTimeFrozen === "function" && window.ppTimeFrozen(s)) return false; } catch (e) {}
  if (Object.keys(s.flags || {}).some((k) => k.indexOf("follow_") === 0 && s.flags[k])) return false;
  try { const ph = STORY.weekday && STORY.weekday.phase ? STORY.weekday.phase(s) : null; if (ph === "bf" || ph === "school") return false; } catch (e) {}
  if (!inHours(sp, s.minutes)) return false;
  if (sp.out) { const c = ctx(s); if (c.wx === "storm" || c.wx === "snow" || c.wx === "hail") return false; if (c.wet && !sp.roof) return false; }   // Schnee/Hagel (übernatürlich, weather.js): draußen nichts
  if (sp.room) { try { if (STORY.ambient && STORY.ambient.lockText && STORY.ambient.lockText(sp.room, s)) return false; } catch (e) {} }
  return true;
}

// ═══════════════ Termine (until) ═══════════════
const val = (v, s) => (typeof v === "function" ? v(s) : v);
function until(s, lid) {
  if (!s) return null;
  const now = s.minutes;
  // (1) Werktag, freie Stunde: Abholen um 08:55 (46c-weekday.js); das Abholen läuft danach von selbst, egal wo Rowan im Kerngebiet sitzt.
  //     Kalendertermine zählen in der freien Stunde nicht: der einzige dort („Classes begin“, Tag 3, 08:40 auf dem Quad) ist derselbe
  //     Unterricht, und um 08:40 geschieht nichts (Gegenlesen 18.12.2026: Warten bis 08:40 ließ Rowan ohne Folge sitzen).
  try {
    const wd = STORY.weekday;
    if (wd && wd.phase && wd.phase(s) === "free" && wd.T) {
      const end = wd.T.pickup;
      return end > now ? { end, at: end, what: "class", where: null, pickup: true } : null;
    }
  } catch (e) {}
  let best = null;
  // (2) bekannte Kalendertermine dieses Tages (calendar-ui.js: window.ppDates, mit den Terminen aus ppDatesExtra)
  try {
    const list = (typeof window !== "undefined" && Array.isArray(window.ppDates)) ? window.ppDates : [];
    for (const d of list) {
      if (!d) continue;
      let day = null, at = null, known = true, place = null, short = "";
      try { day = val(d.day, s); at = val(d.at, s); known = !d.known || !!d.known(s); place = val(d.place, s); short = val(d.short, s) || val(d.title, s) || ""; } catch (e) { continue; }
      if (day !== s.day || !known || typeof at !== "string" || !/^\d+:\d+$/.test(at)) continue;
      const atm = HM(at); if (!(atm > now)) continue;
      const end = place && (Array.isArray(lid) ? lid.indexOf(place) < 0 : place !== lid) ? Math.floor((atm - 10) / 5) * 5 : atm;
      if (end <= now) continue;
      if (!best || end < best.end) best = { end, at: atm, what: String(short), where: place || null, pickup: false };
    }
  } catch (e) {}
  return best;
}
const untilFor = (sp, s) => { const u = until(s, [sp.lid].concat(sp.at || [])); if (!u) return null; const d = u.end - s.minutes; return d >= 5 && d <= (sp.max || 45) ? u : null; };

// ═══════════════ Zeilen wählen ═══════════════
function pick(s, sp, poolId, salt) {
  const c = ctx(s), pool = POOLS[poolId] || [];
  const ok = []; pool.forEach((x, i) => { let y = true; try { y = !x.c || !!x.c(c, s); } catch (e) { y = false; } if (y) ok.push(i); });
  if (!ok.length) return null;
  const st = V(s), key = sp.id + ":" + poolId, recent = (st.h[key] = st.h[key] || []);
  let cand = ok.filter((i) => recent.indexOf(i) < 0); if (!cand.length) cand = ok;
  // bedingte Zeilen (Wetter, Tageszeit, Woche) zählen dreifach: die Lage soll man spüren
  const weighted = []; cand.forEach((i) => { const n = pool[i].c ? 3 : 1; for (let k = 0; k < n; k++) weighted.push(i); });
  const i = weighted[hsh(s.day * 1440 + s.minutes, sp.i * 97 + (salt || 0) + recent.length) % weighted.length];
  recent.push(i); while (recent.length > Math.min(6, Math.max(1, ok.length - 1))) recent.shift();
  return pool[i];
}
// Wo stehen die bekannten Figuren gerade (Ort der Geschichte)? Nur die, die Rowan kennt; nie Gefallene oder der Wirt (ab Tag 27)
function places(s) {
  const out = {};
  try {
    const P = STORY.talkHelp && STORY.talkHelp.place; if (!P) return out;
    const ids = Object.keys((typeof DATA !== "undefined" && DATA.people) || {});
    let host = null; try { host = s.day >= 27 && typeof STORY.visitorHost === "function" ? STORY.visitorHost(s) : null; } catch (e) { host = null; }
    for (const id of ids) {
      if (id === "rowan" || !met(s, id) || (s.flags || {})[id + "_hollowed"] || id === host) continue;
      const p = P(id, s); if (p) out[id] = p;
    }
  } catch (e) {}
  return out;
}
function observe(s, sp, before) {
  // Wurf je Sitzung (Uhrzeit und Zähler der Stelle), nicht je Stunde: sonst bringt jede Sitzung derselben Stunde dieselbe Beobachtung
  const st = V(s), n = (st.n[sp.id] || 0), last = st.h[sp.id + ":obs"] || [];
  const out = observe1(s, sp, before, hsh(s.day * 1440 + s.minutes, sp.i * 131 + 7 + n) % 4);
  if (!out) return null;
  if (last.indexOf(out.k) >= 0) return null;                         // dieselbe Figur, derselbe Fisch: nicht gleich noch einmal
  last.push(out.k); while (last.length > 2) last.shift(); st.h[sp.id + ":obs"] = last;
  if (out.see) { try { if (STORY.fishbook && STORY.fishbook.see) STORY.fishbook.see(out.see).run(s); } catch (e) {} }
  return out.t;
}
function observe1(s, sp, before, roll) {
  // selten (etwa jede vierte Sitzung): eine bekannte Figur ist da oder kommt vorbei
  if (roll === 0) {
    const after = places(s), H = sp.here || [sp.lid], inH = (p) => H.indexOf(p) >= 0;
    const ids = Object.keys(Object.assign({}, before, after)).sort();
    const here = ids.filter((id) => inH(after[id]) && inH(before[id]));
    const pass = ids.filter((id) => inH(after[id]) !== inH(before[id]));
    const k = hsh(s.day, sp.i * 17 + s.minutes);
    if (pass.length) { const id = pass[k % pass.length]; return { k: id, t: PASS[(k >>> 3) % PASS.length]("[[" + id + "|somebody you know]]") }; }
    if (here.length) { const id = here[k % here.length]; return { k: id, t: HERE[(k >>> 3) % HERE.length]("[[" + id + "|somebody you know]]") }; }
    return null;
  }
  // am Wasser: ein Fisch fürs Fischbuch (nur Arten, die hier und zu dieser Tageszeit vorkommen)
  if (roll === 1 && sp.water) {
    const c = ctx(s), night = c.m >= 1110 || c.m < 360;                // Nachtfische erst nach Sonnenuntergang (Laternen an), bis kurz vor Tag
    const ok = sp.water.filter((w) => w[1] === "any" || (w[1] === "night" ? night : !night && !c.fog));
    if (!ok.length) return null;
    const f = ok[hsh(s.day * 1440 + s.minutes, sp.i * 53 + 3) % ok.length][0];
    return FISH[f] ? { k: f, t: FISH[f], see: f } : null;
  }
  return null;
}
// Zeit vergehen lassen; wird unterwegs etwas fällig (Ereignis, Tagesende), endet das Sitzen genau dann
function pass(s, io, m) {
  let k = m;
  try {
    if (typeof hasPending === "function" && s === cur() && !hasPending()) {
      const d0 = s.day, m0 = s.minutes;
      try { for (let i = 1; i <= m; i++) { let mm = m0 + i, dd = d0; if (mm >= 1440) { mm -= 1440; dd++; } s.day = dd; s.minutes = mm; if (hasPending()) { k = i; break; } } }
      finally { s.day = d0; s.minutes = m0; }
    }
  } catch (e) { k = m; }
  if (k > 0 && io && io.addTime) io.addTime(k);
  return k;
}

// ═══════════════ Szenen ═══════════════
const C = (s) => V(s).cur || {};
const has = (k) => (s) => !!C(s)[k];
const TAIL = [
  { when: (s) => has("a")(s) && !C(s).ath, text: (s) => C(s).a || "" },
  { when: (s) => has("a")(s) && !!C(s).ath, think: true, text: (s) => C(s).a || "" },
  // unterbrochen (ein Ereignis wird fällig): keine Beobachtung, kein Gedanke zum Aufbruch — das Ereignis übernimmt
  { run: (s, io) => { try { const c = C(s), m = c.m || 0, k = pass(s, io, m); if (k < m) { c.b = null; c.c = ""; } else c.b = observe(s, BY[c.sp], c.p0 || {}); c.p0 = null; } catch (e) {} } },
  { when: has("b"), text: (s) => C(s).b || "" },
  { when: has("c"), think: true, text: (s) => C(s).c || "" },
  { run: (s) => { try { const st = V(s), c = st.cur || {}; st.n[c.sp] = (st.n[c.sp] || 0) + 1; st.last = [c.sp, s.day, s.minutes]; delete st.cur; } catch (e) {} } }
];
// Beginn einer Tätigkeit: Zeile wählen, Figuren vorher merken (wer vorbeikommt), Zeit merken
const begin = (sp, act) => ({ run: (s) => { try {
  const st = V(s), ln = pick(s, sp, act.pool, 0);
  st.cur = { sp: sp.id, m: act.min, a: ln ? ln.t : "", ath: !!(ln && ln.th), p0: places(s) };
} catch (e) {} } });
const beginUntil = (sp) => ({ run: (s) => { try {
  const st = V(s), u = untilFor(sp, s), act = sp.acts[0], ln = pick(s, sp, act.pool, 5);
  if (!u) { st.cur = { sp: sp.id, m: act.min, a: ln ? ln.t : "", ath: !!(ln && ln.th), p0: places(s) }; return; }
  const c = u.pickup ? "" : u.where && [sp.lid].concat(sp.at || []).indexOf(u.where) < 0
    ? u.what + " at " + clock(u.at) + ". Time to go."
    : ((t) => t.charAt(0).toUpperCase() + t.slice(1))(clock(u.at)) + ". " + u.what + ", right here.";
  st.cur = { sp: sp.id, m: Math.max(0, u.end - s.minutes), a: ln ? ln.t : "", ath: !!(ln && ln.th), c, p0: places(s) };
} catch (e) {} } });
// Text der Warte-Option: „Sit here until five to nine.“ (zur Laufzeit; in Prüfläufen ohne Spielstand ein fester Text)
const untilOpt = (sp) => ({
  get text() { const s = cur(); const u = s ? untilFor(sp, s) : null; return u ? sp.until + " " + clock(u.end) + "." : sp.until + " it's time."; },
  hint: (s) => { const u = untilFor(sp, s); return !u ? "" : u.pickup ? "Class at nine" : String(u.what).slice(0, 28); },
  when: (s) => !!untilFor(sp, s),
  steps: [beginUntil(sp)].concat(TAIL)
});
for (const sp of SPOTS) {
  const opts = sp.acts.map((act) => ({ text: act.text, hint: act.hint, when: act.when ? (s) => { try { return !!act.when(ctx(s)); } catch (e) { return false; } } : undefined,
    steps: [begin(sp, act)].concat(TAIL) }));
  opts.push(untilOpt(sp));
  opts.push({ text: "Not now.", steps: [] });
  scene("idle_" + sp.id, { steps: [{ choice: opts }] });
}

STORY.idle = {
  spots: SPOTS.map((sp) => ({ id: sp.id, label: sp.label, map: sp.map, tx: sp.tx, ty: sp.ty, lid: sp.lid })),
  offer: (s) => { s = s || cur(); return SPOTS.filter((sp) => offered(sp, s)).map((sp) => sp.id); },
  until: (s, lid) => until(s || cur(), lid || null),
  seen: (s, id) => (peek(s || cur()).n || {})[id] || 0,
  // wo Rowan zuletzt saß und ob er dort gerade noch sitzt (Ende der Sitzung höchstens fünf Minuten her): 45b-bedtime.js (Veranda von Bungalow 7)
  sitting: (s, id) => { const l = peek(s || cur()).last; s = s || cur(); return !!(l && s && l[0] === id && l[1] === s.day && s.minutes - l[2] >= 0 && s.minutes - l[2] <= 5); },
  clock
};

// ═══════════════ Auf der Karte ═══════════════
if (typeof window !== "undefined" && typeof document !== "undefined") {
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = cur(); if (!s) return [];
    return SPOTS.filter((sp) => offered(sp, s)).map((sp) => ({ id: sp.lid + ":idle_" + sp.id, label: sp.label, map: sp.map, tx: sp.tx, ty: sp.ty, lid: sp.lid,
      action: { id: "idle_" + sp.id, scene: "idle_" + sp.id } }));
  });
}
})(defineWorld, defineScene);
</script>
