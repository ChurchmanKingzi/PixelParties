<script>/* 71-q-freddie.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: FREDDIE — „Every Creature in the Sea“ (QUESTS.md › Freddie; Rahmen 70-quests.js). Hinten in Freddies wasserfestem
// Skizzenbuch sind drei Seiten leer bis auf einen Titel und das, was sie gehört hat: nicht was es ist, nicht wo. Wüsste sie es, würde sie
// selbst hintauchen. Rowan sammelt die Spuren (jede von einer benannten Figur, bruchstückhaft, oft Seemannsgarn), sagt Freddie Ort, Zeit
// und Bedingung an, und sie taucht. Falsch geraten kostet nur Zeit: leeres Wasser, „well swum“, und eine weitere Spur. Kein Duell.
// Geschlossene Module: Hinweisbuch STORY.seabook (71-q-freddie-book.js, Pockets › Sketchbook), die drei Rätsel STORY.blankpages
// (71-q-freddie-pages.js), Fischbuch STORY.fishbook (systems/48s-fishbook.js). Szenen q_freddie_…, Flags/Vars q_freddie_….
// KEIN Questlog, keine Toasts. Kalender nur für feste Termine (die Nacht nach dem Sturm, der Morgen am Strand, der erste Vormittag an
// der Boje); sonst erinnert Freddie im Gespräch („When are we diving?“) und das Skizzenbuch zeigt, was Rowan gehört hat.
//
// WANN: Tag 8–70 (ab den Job-Aushängen, Freddies Tagesplan mit Kasse steht), nicht an BLOCK-Tagen. Start bei den Tide Pools 13:00–16:30,
//   Freddie laut Tagesplan dort, trocken. In Sunny-Läufen ist Freddie Opfer: der Rahmen sperrt den Start ab Tag 26 bis memories_back_freddie;
//   eine laufende Quest schützt sie (STORY.quest.protects). Freddie ist nie Wirt; keine Visitor-Fassung nötig.
// ABLAUF
//   Start q_freddie_start (Tide Pools): drei leere Seiten, Freddie leiht Rowan das Skizzenbuch (Gegenstand). Stufe 1 = Seite 1.
//   SEITE 1 „The Mermaid's Doily“ (Weißfleck-Kugelfisch, baut Sandkreise). Spuren (Gesprächsoptionen, je einmal, Notiz im Buch):
//     Hob (Hafen): Seemannsgarn, Deckchen „bigger than my table“, angeblich „out by the harbor mouth“ (falsch, Widerspruch bleibt
//       sichtbar); mit der Pfeife aus dem Mund die Bedingung: spiegelglatte See nach stiller Nacht, Wasser „clear as gin“. Nennt Odhran und
//       den alten Riis am Fernrohr.
//     Odhran (Mole, 05:30–11:30): weiße Ringe, auf seinem Hocker am Molenkopf, Kirchturm über der linken Schulter, geradeaus hinter der
//       Rutenspitze. Nennt die Schwimmerin mit der Stoppuhr.
//     Senna (NEU auf der Karte: Mole 07:00–08:15 während der Quest): ein „white wheel“ auf dem Sand, sonntags vom Commons-Strand aus
//       geschwommen, auf die rote Boje zu, den Leuchtturm „right on top of it“.
//     Halvard (NEU: Lookout Terrace am Cliff Walk 07:00–12:00 während der Quest): Eintrag der Gwennol in seiner Schiffsliste (Uhrturm der
//       Academy in Linie mit dem Musikpavillon), erklärt Peilen mit Deckpeilungen; gibt Rowan eine Abschrift (Gegenstand
//       „Halvard's Ship List“; war Rowan auf Seite 1 nicht bei ihm, gibt er sie auf Seite 2, q_freddie_hal_gave2).
//     Hesper (Main Street): verkauft die Inselkarte (Gegenstand „Island Map“, 6 SC, Laden-Option; O-208: ab dem Start der Quest dauerhaft
//       im Sortiment, auch nach ihrem Ende, solange Rowan die Karte nicht hat).
//     Ansagen (Option bei Freddie „About the Mermaid's Doily…“): Kreuzpeilung auf Hespers Karte (STORY.blankpages.chart). Danach taucht
//     Freddie am nächsten ruhigen Morgen (07:00 klar oder bewölkt, keine Nässe/Sturm/Nebel seit dem Vorabend 18 Uhr) 07:00–08:30 am
//     Molenkopf; Rowan schnorchelt an der Oberfläche mit Maske und ihrer orangen Schwimmboje. Nicht ruhig: einmal am Tag ein Gedanke
//     am Molenkopf (q_freddie_rough). Richtig: Kugelfisch, Fischbuch, Zeichnung, Stufe 2. Falsch: leer, „well swum“, neue Spur (1. Mal
//     Hob nimmt den Hafen zurück, 2. Mal Halvard: „Where three cross. Not near. On.“), neu ansagen.
//   SEITE 2 „A Ghost in a Red Scarf“ (Decken-Oktopus). Spuren: Bess (Net Green; Constance widerspricht: der Vater kam aus dem Mulligan),
//     Halvard (Randnotizen „red in the water“, dreißig Jahre, mit Wetter), Hob (rotes Positionslicht um vier vor dem Point = er selbst).
//     Ansagen (Option „About the ghost in the red scarf…“): Musterrätsel in der Liste (STORY.blankpages.table). WHEN falsch: Freddie
//     widerlegt es mit einer Zeile (nur Gesprächszeit). WHEN richtig: Halvards Barometer kündigt einen Sturm an; gebucht über
//     STORY.weather.book (Sturmtag D = 2–8 Tage voraus, nicht an Sperr- oder Trocken-Tagen, 14–21 Uhr Sturm, danach klar bis 7 Uhr).
//     Kalendereintrag. In der Nacht D→D+1 klopft Freddie an Rowans Fensterladen (Haken in sleep, 45-days.js; Vorbild 71-q-dmitri.js),
//     zur gewählten Zeit an den gewählten Ort; wach unterwegs: dasselbe als Ereignis am Ort (praktisch selten: pp_late_sleep schickt ab
//     Mitternacht ins Bett, dann klopft sie). Freddie geht nachts NICHT ins Wasser (Sunnys Regel); man sieht vom Molenkopf mit der Laterne.
//     Ein gebuchter Sturm meidet Tage mit festem Termin (weather.js hält deren Fenster trocken, FIXED_DRY). Richtig (zwei bis drei,
//     Molenkopf): Oktopus, Stufe 3. Falsch: leer (am Point um vier, nicht sonntags: Hobs Licht), „well swum“, neu buchen. Verpasst
//     (Rowan schlief nicht in Bungalow 7, z. B. bei Freya; NIGHT_PAST bzw. earlyWake): Option „The next storm, then.“, dort erzählt
//     Freddie einmal, dass sie allein saß (q_freddie_nsorry), und bucht neu.
//   SEITE 3 „Grass That Ducks“ (Röhrenaale). Spuren: Senna (das „Gras“ hinter der einzigen Lücke im Riff bei der Boje duckt sich jeden
//     Morgen), Maud (Seeschwalben tauchen dort nur vormittags, nicht vor der Neun-Uhr-Glocke, nie nach Mittag), Hob (Schatten = Möwe),
//     Halvard (Schattenlänge je Stunde). Ansagen (Option „About the grass that ducks…“): Uhrzeit (zwanzig vor sieben und nach dem
//     Mittag widerlegt Freddie sofort; neun, zehn oder elf → ab dem nächsten erlaubten Tag ab dieser Stunde bis zwölf am Molenkopf).
//     Vor Ort (q_freddie_eels) das Raster (STORY.blankpages.grid): je Versuch 20 Minuten (samt Warten); lösbar nur um elf und um das
//     Feld herum, am Rand einmal „Hold still“ (ohne Halt eigene Rückmeldung „nohold“). Ab zwölf: am nächsten erlaubten Tag wieder
//     (EEL_NEXT, Kalender). Fragt Rowan bei Freddie erneut, erinnert sie an die Verabredung (oder daran, dass er nicht kam). Gefunden: Aale, Stufe 4, Freddie sagt (nebenbei, ohne zu bitten), dass sie morgen um zwanzig vor sieben
//     zur Boje schwimmt, dort alle drei fertig zeichnet und gegen halb acht herauskommt.
//   SCHLUSS q_freddie_beach (Commons-Strand, 07:20–08:05 am nächsten Tag ohne Sperre, BEACH_DAY; der Kalendereintrag hält den Morgen
//     trocken, darum kein Regenzweig, O-214): Rowan wartet, als sie herauskommt. Sie wird still.
//     Sie nimmt das Skizzenbuch zurück und reißt eine Seite heraus: Rowan als Meerestier-Karte, mit wasserfestem Stift („WAITS ON THE
//     BEACH“, Gegenstand „Freddie's Drawing“). QUEST.finish (Skill „Well Swum“). Nicht da: am nächsten Morgen steckt die Zeichnung im
//     Fensterladen, ohne Gespräch (q_freddie_left, Haken nach „dawn“ in sleep; OPEN O-212), ebenfalls QUEST.finish.
// SICHERHEIT: Freddie taucht nur bei ruhiger See und Tageslicht; Rowan bleibt an der Oberfläche (Maske, Freddies orange Schwimmboje, an der
//   Boje festhalten), taucht nie; nachts geht niemand ins Wasser. Gezeiten gibt es im Spiel nicht.
// SPRECHER UND MUNDART (OPEN O-209): Inselmundart nur Hob (Satzbau/Wortwahl; „I'll not“, „lad“). Odhran irisch-weich ohne Liste,
//   Halvard norwegisch-trocken („Stroke.“), Senna knapp mit Italienisch darunter, Bess und Maud wie in 94-town-c.js/96-outer.js.
//   Senna und Halvard sprechen hier zum ersten Mal (Bibel cast.CAST, Sprites vorhanden); sie stehen nur während der Quest auf der Karte.
// TERMINE UND VERFALL: Kein fester Termin außer der Nacht und dem Strandmorgen. 14 Tage ohne Fortschritt (Stufe, Notiz, Plan, Versuch)
//   → still QUEST.fail, Flag q_freddie_lapsed, das Skizzenbuch geht zurück; einmal die Option „Your sketchbook…“ (Vorbild 71-q-ed.js).
//   Sperrtage über NEXT_OK. Der Strandmorgen verfällt nicht (Ersatz am Morgen danach).
// STIMMUNG (talkMood): keine Phase, in der Freddie anders gestimmt wäre (falsche Vermutungen nimmt sie sportlich; die allein verbrachte
//   Nacht erzählt sie in q_freddie_rebook, ohne Groll); bewusst ohne Eintrag. Ihre Alltagszeile über die leeren Seiten (93-talk-g2.js)
//   läuft nur vor dem Start.
//
// GELESEN: met_freddie, met_hob, met_odhran, met_bess, met_maud, met_hesper, met_senna, met_halvard, <id>_hollowed, memories_back_<id>,
//   freddie_held_jacket (FR_NAME), tf_together, freddie_jumped; Gegenstand „Island Map“ (sprites-items.js); STORY.weather.at/book;
//   vars.sleep_wake (45-days.js).
// NEUE FLAGS: q_freddie_lapsed, q_freddie_lapsed_told, q_freddie_after_told, q_freddie_map_hesper, q_freddie_nmiss, q_freddie_waited,
//   q_freddie_left_done; Vars q_freddie_d0, q_freddie_dive (geplanter Tauchgang Seite 1: 1), q_freddie_dday, q_freddie_dok, q_freddie_miss1,
//   q_freddie_wxday, q_freddie_sday/nday/nt/nw/nok/nseen/nmissd (Nacht), q_freddie_miss2, q_freddie_eh/eday/etry/etday/eleft (Seite 3),
//   q_freddie_fday (Strandmorgen), q_freddie_end (beach|left), q_freddie_sig/sigday, q_freddie_lapsed (Stufe), q_freddie_hal (Gesprächsrunde),
//   q_freddie_hal_gave2, q_freddie_nsorry, q_freddie_p1day/p2day, q_freddie_fdone.
// NEUE FAKTEN: data/knowledge/k82-q-freddie.json. NEUE GEGENSTÄNDE: „Freddie's Sketchbook“, „Halvard's Ship List“, „Freddie's Drawing“
//   (sprites-items.js); drei Fische (sprites-trinkets.js, story: true). NEU AUF DER KARTE: die rote Boje vor dem Molenkopf (Atlas „buoy“).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest;
const BOOK = STORY.seabook, BP = STORY.blankpages, FB = STORY.fishbook;
const ID = "freddie";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => { const st = Object.assign({ say: id, text }, o || {});
  if (!("alias" in st)) Object.defineProperty(st, "alias", { enumerable: true, configurable: true, get: () => AL(id) }); return st; };
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const FR = (t, o) => SAY("freddie", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const PLACE = (id, s) => { try { const P = STORY.talkHelp && STORY.talkHelp.place; return P ? P(id, s) : null; } catch (e) { return null; } };
const KN = (k) => (s) => KNOWS(s, k);
const HAS = (n) => (s) => !!((s.items || {})[n]);
const MAP = "Island Map", SKETCH = "Freddie's Sketchbook", LIST = "Halvard's Ship List", DRAWING = "Freddie's Drawing";
const NOTED = (k) => (s) => !!(BOOK && BOOK.has(s, k));
const NOTE_ = (k) => (BOOK && BOOK.add) ? BOOK.add(k) : { run: () => {} };
const DRAW = (p) => (BOOK && BOOK.draw) ? BOOK.draw(p) : { run: () => {} };
const SEE = (id) => (FB && FB.see) ? FB.see(id) : { run: () => {} };
const LAST = (s, k) => (BP && BP.last) ? BP.last(s, k) : null;
const CLEAR = (k) => (BP && BP.clear) ? BP.clear(k) : { run: () => {} };
const WX = (d, m) => { try { return (STORY.weather && STORY.weather.at) ? STORY.weather.at(d, m) : null; } catch (e) { return null; } };
const WET = (s) => { try { return !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s)); } catch (e) { return false; } };
const FR_NAME = (s) => (s.flags || {}).freddie_held_jacket ? "Jacket man" : "Rowan";
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAYNAME = (d) => DAYS_[((d - 1) % 7 + 7) % 7];
const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// ═══════════════ Tage ═══════════════
// Sperrtage (Lehren aus den ersten Quests): Ladder-Ruf, Cup, Sturm, die Nacht an der Tür und der Morgen danach, Zwischenprüfungen
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47]);
const NEXT_OK = (d) => { while (BLOCK.has(d)) d++; return d; };
const START_OK = (s) => s.day >= 8 && s.day <= 70 && !BLOCK.has(s.day) && UP(ID)(s);
// Tage, an denen ein fester Abend trocken bleibt (weather.js DRY und feste Ereignisse): dort keinen Sturm buchen
const NOSTORM = new Set([5, 6, 7, 12, 13, 18, 24, 25]);
// Nächte mit fester Szene der Hauptgeschichte (Viktors Ruinen-Nacht, 58-arc1-inside.js umb_ruins_ask/go: Tag 15, sonst 17, 22:00 bis zum
// Morgengrauen): dort keinen Sturm buchen, sonst klopft Freddie an einen leeren Fensterladen (Spiel-QA 14.12.2026; O-214 vom Spielgestalter
// bestätigt)
const BUSYNIGHT = new Set([15, 17]);
// Ruhige See am Morgen d: von 18 Uhr am Vorabend bis 7 Uhr kein Sturm, um 7 und 8 Uhr weder Regen noch Sturm noch Nebel
const CALM = (d) => { const bad = (w) => w === "storm"; for (let h = 18; h < 24; h++) if (bad(WX(d - 1, h * 60))) return false;
  for (let h = 0; h <= 8; h++) { const w = WX(d, h * 60); if (bad(w) || (h >= 7 && (w === "rain" || w === "fog"))) return false; } return true; };

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Every Creature in the Sea",
  start: "q_freddie_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 8) s.day = 9;
    while (!START_OK(s) && s.day < 70) s.day++;
    s.minutes = MIN(13, 30);
    s.flags = s.flags || {}; s.vars = s.vars || {};
    s.flags.met_freddie = true;
  }
});

// ═══════════════ Senna und Halvard (Bibel cast.CAST; Sprites und W.cast vorhanden, bisher ohne Gespräch) ═══════════════
const REG = (id, o) => {
  if (typeof DATA === "undefined") return;
  DATA.px = DATA.px || []; if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
  DATA.people = DATA.people || {}; if (!DATA.people[id]) DATA.people[id] = { name: o.name, first: o.first, romance: false, deck: null, bonds: [] };
  DATA.alias = DATA.alias || {}; if (!DATA.alias[id]) DATA.alias[id] = o.alias;
};
REG("senna", { name: "Senna Marchetti", first: "Senna", alias: "Swimmer with a stopwatch" });
REG("halvard", { name: "Halvard Riis", first: "Halvard", alias: "Old man at the telescope" });

// ═══════════════ Das Hinweisbuch: Notizen (STORY.seabook.def; Quelle, was, Widerspruch) ═══════════════
if (BOOK && BOOK.def) {
  const D = BOOK.def;
  // Seite 1
  D("hob1", { page: 1, src: "Hob", text: "Mermaids knit doilies on the sea floor. He's seen one bigger than his kitchen table, \"out by the harbor mouth\". The rest was a kraken.", vs: ["odh1", "senna1", "halv1"] });
  D("hob_calm", { page: 1, src: "Hob, pipe out", text: "It only shows on a morning flat as a plate, after a still night, with the water clear as gin. (He took the pipe out of his mouth for this bit.)" });
  D("odh1", { page: 1, src: "Odhran", text: "White rings on the bottom, like lace, once. He was on his stool at the very end of the breakwater, the church tower right over his left shoulder the way it always is, and the rings dead ahead, out past the tip of his rod.", vs: ["hob1"] });
  D("senna1", { page: 1, src: "Senna", text: "Swam over \"a white wheel on the sand\" on a Sunday swim from the Commons beach. She swims at the red buoy with the lighthouse sitting right on top of it; that's how you swim straight.", vs: ["hob1"] });
  D("halv1", { page: 1, src: "Halvard's list", text: "Crab boat GWENNOL, hauling pots, flat calm: \"White rings on the bottom, cartwheel size. Academy clock in line with the bandstand.\"", vs: ["hob1"] });
  D("halv_transit", { page: 1, src: "Halvard", text: "Two marks in one line and you are somewhere on that line. Two lines: where they cross. Three: certain. The only honest sheet of this coast is Hesper Quigley's." });
  D("miss1", { page: 1, src: "Freddie", text: "Dove where your X was. Sand, a sulky wrasse, no doily. WELL SWUM. (She wrote that.)" });
  D("hob2", { page: 1, src: "Hob, pipe out", text: "\"Harbor mouth\" was to keep a lad off his pots. It's off the end of the breakwater, out past Odhran. Somewhere." , vs: ["hob1"] });
  D("halv_cross", { page: 1, src: "Halvard", text: "Rule each line through BOTH marks and right across the sheet. The X goes where all three cross. Not near. On." });
  // Seite 2
  D("bess1", { page: 2, src: "Bess", text: "Her da saw it coming home along the breakwater at two in the morning, the night after the big blow. A ghost in a red scarf, IN the water, not on it. It waved." });
  D("const1", { page: 2, src: "Constance", text: "Their da had been at the Mulligan.", vs: ["bess1"] });
  D("halv_red", { page: 2, src: "Halvard", text: "Thirty years of \"red in the water\" in the margins of his lists, written from his window on the Terraces. Every night he watches, he writes the weather down too." });
  D("hob_lamp", { page: 2, src: "Hob", text: "A red light off the Point at four in the morning is his port lamp. He goes round the Point to his pots at four, has done for thirty years. \"That's me, not a ghost.\"" });
  D("miss2", { page: 2, src: "Freddie", text: "Sat out the whole night where you said. Nothing in the water but dark. WELL SWUM." });
  // Seite 3
  D("senna3", { page: 3, src: "Senna", text: "Behind the red buoy, just inside the only gap in the reef, the grass ducks. Every morning at seven, before she's even over it. The terns dive there too; the bird woman on Sandpiper Spit counts them." });
  D("maud1", { page: 3, src: "Maud", text: "The terns dive behind the red buoy only in the forenoon. Not before the nine o'clock bell. Never after noon. Something comes up off the bottom for them then." });
  D("hob_shadow", { page: 3, src: "Hob", text: "Never let your shadow go over the water you're fishing. A fish sees a shadow and thinks gull." });
  D("halv_sun", { page: 3, src: "Halvard", text: "In the forenoon the sun is in the east, so a shadow lies to the west. At nine, a swimmer's shadow on the sand is three lengths of her; at ten, two; at eleven, one; at noon, under her." });
  D("miss3", { page: 3, src: "Freddie", text: "The whole field went down into the sand at once, like a carpet being pulled. Something I did. WELL SWUM." });
}

// ═══════════════ Start (Tide Pools, nachmittags) ═══════════════
scene("q_freddie_start", {
  background: "tide_pools",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1), SET("q_freddie_d0", (s) => s.day),
    { show: "freddie" },
    N("Freddie is sitting cross-legged on a flat rock at the edge of the biggest pool, with her goggles on her forehead and a fat pencil stuck through her wet hair. Her sketchbook is open on her knees. She isn't drawing in it."),
    FR((s) => `"${FR_NAME(s)}! Come here. Come and look at the saddest thing on this whole island."`),
    N("She flips to the back of the book. Page after page of creatures in six quick lines, every one labeled in capitals: CRAB (SQUATTER). GERALD (STARFISH, RUDE). Then three pages with only a title at the top."),
    FR(`"Every creature in the bay, I've got. Except these. People keep TELLING me about them. Nobody ever tells me what they are, or where."`),
    FR(`"*The Mermaid's Doily*. That's Hob, at the harbor. Lace on the sea floor, bigger than a table. Mermaids knit it, he says. He also says a kraken apologized to him."`),
    FR(`"*A Ghost in a Red Scarf*. Bess Kalloway's dad saw it, in the water, at night. It waved at him. I'd like to be waved at."`),
    FR(`"*Grass That Ducks*. The stopwatch lady who swims to the red buoy says there's grass out there that ducks when she swims at it. So I swam out after lunch and looked. Sand." She shuts her eyes. "Just sand."`),
    FR(`"If I knew where, I'd already be in. I always know where. That's the whole problem. I'm good at the swimming bit and hopeless at the asking bit."`),
    FR(`"FACT: a parrotfish sleeps in a bubble of its own snot. Every single night. I found that out by asking. I want it to be like that again."`),
    { choice: [
      OPT(`"Lend me the book. I'll do the asking."`, [
        FR(`"Really?" She holds it to her chest for a second, which is not like her. Then she shoves it at you. "Take it. Write down everything, and who said it. EVEN the kraken."`),
        AFF(ID, 2, "Offered to do the asking") ]),
      OPT(`"You tell me what you heard, I'll find out the rest."`, [
        FR(`"Deal. You ask. I'll dive." She tears nothing out; she just hands you the whole book. "Write in it. Everything, and who said it. I'll want to know who."`),
        AFF(ID, 1, "Offered to help with the blank pages") ]),
      OPT(`"Why not just ask them properly yourself?"`, [
        FR(`"Because I ask, and then I see something in a rock pool, and then I'm in the rock pool." She considers. "You're good at standing still. You'd be good at asking."`),
        N("She puts the sketchbook in your hands before you can argue.") ])
    ] },
    { item: SKETCH },
    FR(`"Start with the doily. Hob's had it in his mouth the longest. And when you know where, tell me, and I'll go and look, and you can float on top and watch. I've got a spare mask."`),
    FR(`"Don't tell me how sure you are. I'll go anyway. If it's wrong, it's wrong, and I've had a swim."`),
    LEARN("freddie_x_q_blank_pages"),
    NOTE(ID, "Three pages at the back of her sketchbook are blank: the Mermaid's Doily (Hob), a Ghost in a Red Scarf (Bess Kalloway's father), Grass That Ducks (the swimmer with the stopwatch). She lent you the book to do the asking."),
    { time: 15 }
  ]
});

// ═══════════════ Senna (Mole, morgens; nur während der Quest auf der Karte) ═══════════════
const SE = (t, o) => SAY("senna", t, o);
const MEET_SENNA = [
  N("At the steps at the end of the breakwater, a lean woman in a towel robe is doing shoulder circles with a brass stopwatch swinging on a cord round her neck. Her goggles have left two pale rings round her eyes that look permanent."),
  SE(`"You're standing on my towel spot. No, stay. You can hold the watch."`),
  ME(`"I'm Rowan. From the Academy."`),
  SE(`"Senna. Senna Marchetti." She shakes your hand like she's timing it. "Two thousand strokes to the buoy and back, every day. Cold? It's water. It's always water."`),
  MET("senna", "Senna Marchetti"), LEARN("senna_1")
];
scene("q_freddie_senna", {
  steps: [
    { show: "senna" },
    { when: NF("met_senna"), jump: "meet" },
    N("Senna is on the steps at the end of the breakwater with the stopwatch in her fist, timing something only she can see."),
    { jump: "know" },
    { label: "meet" }, ...MEET_SENNA,
    { label: "know" },
    { when: AND(AT_STAGE(1), NOT(NOTED("senna1"))), jump: "p1" },
    { when: AND(AT_STAGE(3), NOT(NOTED("senna3"))), jump: "p3" },
    { jump: "small" },
    // Seite 1
    { label: "p1" },
    { choice: [
      OPT(`"Have you ever seen anything on the bottom out here? Rings, or lace?"`, []),
      OPT(`"Freddie Camara's looking for a mermaid's doily. Have you seen one?"`, [SE(`"The girl in the gold jacket. Swims like a happy dog. Doesn't count anything."`)])
    ] },
    SE(`"Doily, no. A wheel. Once." She looks out at the buoy as if it might still be there. "A white wheel on the sand, with spokes, and lace round the rim. Like somebody had drawn a plate on the bottom with a finger."`),
    SE(`"Sunday. I take the Academy swimmers out from your beach on Sundays, the long way. You swim at the red buoy with the lighthouse sitting right on top of it, like a candle on a cake. That's how you swim straight. They never swim straight."`),
    SE(`"Somewhere on that line I went over it. I didn't stop. You don't stop." A pause. "I counted the strokes after, to remember. Then I forgot to write the number. That has never happened before or since."`),
    NOTE_("senna1"), LEARN("senna_x_q_wheel"),
    NOTE("senna", "Once swam over a white wheel on the sand on the line from the Commons beach to the red buoy, with the lighthouse right on top of the buoy."),
    { talk: true, time: 3 }, { end: true },
    // Seite 3
    { label: "p3" },
    { choice: [
      OPT(`"Freddie says you told her about grass that ducks."`, []),
      OPT(`"Tell me about the grass under the buoy."`, [])
    ] },
    SE(`"Grass is a bad word for it. It's the only word I've got."`),
    SE(`"There's a reef runs out behind the buoy. One gap in it, right next to the buoy. I go through the gap every morning, and on the sand inside there's a field of something thin, standing up like hair. Then I'm over it and it isn't there. Every morning. Before I'm even close."`),
    SE(`"I told the girl. She went after lunch. Of course she went after lunch." The stopwatch, checked, mid-sentence. "Nobody believes in mornings anymore."`),
    // Wegweiser zu Maud (sonst fände man ihre Spur nur zufällig; Spiel-QA 14.12.2026)
    SE(`"The terns believe in them. They dive back there half the morning. The bird woman out on Sandpiper Spit counts every one of them. Ask her when."`),
    NOTE_("senna3"), LEARN("senna_x_q_grass"),
    { talk: true, time: 3 }, { end: true },
    // sonst
    { label: "small" },
    SE(`"Seven minutes to the buoy today. Don't talk to me after. I'll be counting."`, { when: (s) => s.day % 3 === 0 }),
    SE(`"Weather is a story people tell to stay in bed. You're up. Good."`, { when: (s) => s.day % 3 === 1 }),
    SE(`"The girl in the gold jacket came past at twenty to seven, singing. Underwater. I could hear it from the steps."`, { when: (s) => s.day % 3 === 2 }),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Halvard (Lookout Terrace, vormittags; nur während der Quest auf der Karte) ═══════════════
const HA = (t, o) => SAY("halvard", t, o);
const MEET_HALVARD = [
  N("By the coin telescope on the Lookout Terrace stands a tall old man with a white beard and a pilot's peaked cap, every button of his navy jacket done up. He has a tally book open on the rail and a pencil behind one ear."),
  HA(`"Do not put a coin in that. It has had forty-one of mine. I have them written down."`),
  ME(`"I'm Rowan. From the Academy."`),
  HA(`"Halvard Riis. Harbor pilot, thirty years. Now I count the ships instead of bringing them in. It is the same job, sitting down."`),
  MET("halvard", "Halvard Riis"), LEARN("halvard_1")
];
const HAL_ROUND = (k) => SET("q_freddie_hal", (s) => Object.assign({}, V(s, "q_freddie_hal") || {}, { [k]: s.day }));
scene("q_freddie_halvard", {
  steps: [
    { show: "halvard" },
    { when: NF("met_halvard"), jump: "meet" },
    N("Halvard is at the telescope rail with the tally book open. He finishes a stroke before he looks up."),
    { jump: "know" },
    { label: "meet" }, ...MEET_HALVARD,
    { label: "know" },
    { when: AND(AT_STAGE(1), NOT(NOTED("halv1"))), jump: "p1" },
    { when: AND(AT_STAGE(1), NOTED("halv1"), (s) => (V(s, "q_freddie_miss1") || 0) >= 2, NOT(NOTED("halv_cross"))), jump: "p1b" },
    { when: AND(AT_STAGE(2), NOT(NOTED("halv_red"))), jump: "p2" },
    { when: AND(AT_STAGE(3), NOT(NOTED("halv_sun"))), jump: "p3" },
    { jump: "small" },
    // Seite 1: die Gwennol, Peilen
    { label: "p1" },
    { choice: [
      OPT(`"Hob says you write down everything that floats. Have you ever written down white rings on the sea floor?"`, [], { when: NOTED("hob1") }),
      OPT(`"Do you ever write down anything that isn't a ship? White rings on the sea floor, say?"`, [], { when: NOT(NOTED("hob1")) }),
      OPT(`"Do your lists have anything about a 'mermaid's doily'?"`, [HA(`"Mermaids, no. I do not write down mermaids. Hob tells me about them every winter and I do not write them down."`)])
    ] },
    N("He doesn't answer. He takes the elastic band off the tally book, turns back through years of ships, and stops at a page with a thumb on it, as if he always knew where it was."),
    HA(`"Crab boat Gwennol. Hauling pots, flat calm, a morning in June. Skipper's words, I wrote them as he said them: 'White rings on the bottom, size of a cartwheel. Academy clock in line with the bandstand.'"`),
    HA(`"He did not say where on the line. Skippers never say where on the line. They say the line, and they think that is where."`),
    { choice: [
      OPT(`"In line with? What does that mean?"`, []),
      OPT(`"So how do you find where on the line?"`, [])
    ] },
    HA(`"A transit. You stand so two marks on the land are one behind the other: the clock tower exactly behind the bandstand. Then you are somewhere on the line through both. Not one meter off it."`),
    HA(`"One transit is a line. Two transits cross: there you are. Three, and you are certain, and certain is the only good thing to be at sea." He adds a stroke to the tally while you think about it. "Collier, outbound. Stroke."`),
    HA(`"You will want a chart. Not the thing they sell at the ferry with a sea serpent on it. Hesper Quigley's sheet, on Main Street. It is the only honest chart of this coast."`),
    N("He tears a page out of the back of the tally book, which plainly hurts him, and copies the Gwennol's entry onto it in square capitals. Then, after a moment's thought, a good many other pages too, folded into a packet."),
    HA(`"A fair copy. I keep two of everything. One is for lending."`),
    { item: LIST },
    NOTE_("halv1"), NOTE_("halv_transit"), HAL_ROUND("p1"),
    LEARN("halvard_x_q_transit"),
    NOTE("halvard", "Retired harbor pilot who keeps a tally of every ship. Lent you a fair copy of his lists; the crab boat Gwennol saw white rings with the Academy clock in line with the bandstand."),
    { talk: true, time: 5 }, { end: true },
    // Seite 1 nach zwei leeren Tauchgängen
    { label: "p1b" },
    ME(`"We've dived twice now where the lines put us. Nothing."`),
    HA(`"Show me."`),
    N("You show him the X on Hesper's map. He looks at it for a long time with his pencil behind his ear and doesn't take it down."),
    HA(`"A line is not a direction. It goes through both marks and on, all the way across the sheet, and the sea does not care where you stopped drawing."`),
    HA(`"Where three cross. Not near. On." He hands you back the map. "Stroke."`),
    NOTE_("halv_cross"), { talk: true, time: 3 }, { end: true },
    // Seite 2: Randnotizen
    { label: "p2" },
    { choice: [
      OPT(`"Bess Kalloway says her father saw a ghost in a red scarf, in the water, at night."`, []),
      OPT(`"Have you ever seen anything red in the water? At night?"`, [])
    ] },
    HA(`"Kalloway." He nods once. "Yes. He came up the Terraces at three in the morning and knocked on my door to tell me. I wrote it down. Then I went back to bed. Then I did not sleep."`),
    // ohne Abschrift (Seite 1 ohne Halvard gelöst): er gibt sie jetzt, sonst hinge Seite 2 fest (Var q_freddie_hal_gave2)
    SET("q_freddie_hal_gave2", (s) => HAS(LIST)(s) ? 0 : 1),
    HA(`"Turn the copy over. The margins."`, { when: (s) => !V(s, "q_freddie_hal_gave2") }),
    N("On the back of the pages he gave you, beside the ships, in smaller pencil: dates, times, weather. And here and there, boxed: RED IN THE WATER.", { when: (s) => !V(s, "q_freddie_hal_gave2") }),
    N("He takes the elastic band off the tally book, tears a page out of the back, which plainly hurts him, and starts copying in square capitals. It turns into a good many pages, folded into a packet.", { when: (s) => !!V(s, "q_freddie_hal_gave2") }),
    HA(`"A fair copy. I keep two of everything. One is for lending. Look at the margins."`, { when: (s) => !!V(s, "q_freddie_hal_gave2") }),
    { when: (s) => !!V(s, "q_freddie_hal_gave2"), item: LIST },
    N("Beside the ships, in smaller pencil: dates, times, weather. And here and there, boxed: RED IN THE WATER.", { when: (s) => !!V(s, "q_freddie_hal_gave2") }),
    HA(`"I sleep badly. I watch from my window on the Terraces: the breakwater, the Point, the harbor. Thirty years. When I do not sleep, I write down the weather, and anything that is not weather."`),
    HA(`"Some of those boxes are a ghost, and some are not. I have never sorted them. Sorting is not counting. Counting I do."`),
    NOTE_("halv_red"), HAL_ROUND("p2"), LEARN("halvard_x_q_red"),
    { talk: true, time: 4 }, { end: true },
    // Seite 3: Sonne und Schatten
    { label: "p3" },
    { choice: [
      OPT(`"How long is a shadow on the water in the morning?"`, []),
      OPT(`"Which way does a swimmer's shadow fall, out by the buoy, in the morning?"`, [])
    ] },
    HA(`"Morning sun is in the east. So a shadow lies west. Always away from the sun; that is the only thing a shadow knows."`),
    HA(`"Length goes with the hour. At nine a mast throws three lengths of itself onto the water; at ten, two; at eleven, one. At noon it stands on its own feet and throws nothing." He taps the pencil on the rail, three, two, one. "A swimmer is a short mast lying down. The same rule, on the sand under her."`),
    NOTE_("halv_sun"), HAL_ROUND("p3"), LEARN("halvard_x_q_sun"),
    { talk: true, time: 3 }, { end: true },
    // sonst
    { label: "small" },
    HA(`"Second Chance, inbound, eleven minutes late. Stroke."`, { when: (s) => s.day % 3 === 0 }),
    HA(`"No fog today. Good. I do not like fog. Fog is a ship you cannot count."`, { when: (s) => s.day % 3 === 1 }),
    HA(`"The girl with the red hair swam past the end of the breakwater at a quarter to seven. I do not write down swimmers. I wrote her down."`, { when: (s) => s.day % 3 === 2 }),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Seite 1: die Karte bei Freddie ═══════════════
const DOILY_PLAN = (s) => V(s, "q_freddie_dive") === 1;
scene("q_freddie_chart", {
  steps: [
    FR(`"The doily! You know where?"`),
    { when: NOT(HAS(MAP)), jump: "nomap" },
    N("You spread Hesper's map out on the nearest flat surface. Freddie holds down two corners with her hands and one with her chin."),
    CLEAR("chart"),
    { fx: async (C, S0) => { if (BP && BP.chart) await BP.chart(S0); } },
    { when: (s) => !LAST(s, "chart"), jump: "later" },
    N((s) => { const r = LAST(s, "chart"); return r && r.lines && r.lines.length ? `You've ruled ${NUMW[r.lines.length]} pencil line${r.lines.length > 1 ? "s" : ""} across the sea and put an X where you think it is.` : "You've put an X in the sea without ruling a single line. Freddie doesn't comment. She's looking at the X like it's a present."; }),
    FR(`"THERE?" She puts her finger on it, and then her nose. "I've swum right past there. I've swum past everything."`),
    SET("q_freddie_dive", 1), SET("q_freddie_dday", (s) => s.day), SET("q_freddie_dok", (s) => { const r = LAST(s, "chart"); return r && r.ok ? 1 : 0; }),
    FR(`"Next flat morning. Hob says flat. I'll be at the end of the breakwater from seven. I'll bring the spare mask and my float, and you hang on to the float and look down, and I'll do the down part."`),
    FR(`"If it's rough I won't go. Not because of me. Because of the looking. You can't see a doily through soup."`),
    AFF(ID, 1, "Worked out where the doily might be"),
    { talk: true, time: 3 }, { end: true },
    { label: "nomap" },
    FR(`"Not without a proper map. Hesper's, on Main Street. The one up at the lodge has the volcano in the wrong place. I checked. By swimming."`),
    { talk: true, time: 1 }, { end: true },
    { label: "later" },
    FR(`"Fold it up, then. It'll keep. The sea's not going anywhere. That's the best thing about it."`),
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Seite 1: der Tauchgang (Molenkopf, ruhiger Morgen) ═══════════════
const DIVE1 = (s) => AT_STAGE(1)(s) && DOILY_PLAN(s) && s.day > (V(s, "q_freddie_dday") || 0) && !BLOCK.has(s.day) && UP(ID)(s);
const DIVE_HOURS = (s) => s.minutes >= MIN(7) && s.minutes < MIN(8, 30);
// beim ersten Tauchgang ausführlich; nach einem leeren Versuch kürzer und anders (keine wortgleiche Wiederholung, q_freddie_miss1)
const FIRST_DIVE = (s) => !V(s, "q_freddie_miss1");
const MASK_IN = [
  N("Freddie is sitting on the last step at the end of the breakwater with her fins on, two masks round her wrist, and a bright orange float on a cord tied round her waist.", { when: FIRST_DIVE }),
  FR(`"It's FLAT. Look at it. Hob was right about one thing. That's two things this year."`, { when: FIRST_DIVE }),
  N("She fits the spare mask on you herself, checks the strap, and puts the float's handle in your hand. \"Hold this. Float. Look down. Don't come down after me, I'll come up. I always come up.\"", { when: FIRST_DIVE }),
  N("The water is cold for exactly one second. Then it's just water, and under you, through the glass, the bottom opens out: sand and weed and the long shadows of rocks, all of it closer than you thought.", { when: FIRST_DIVE }),
  N("Freddie is on the last step again with the fins on and the orange float tied round her waist, holding the spare mask out to you before you've even stopped walking.", { when: NOT(FIRST_DIVE) }),
  FR(`"Flat again! Second X. I've got a good feeling about this X. I had a good feeling about the last one too, but this one's newer."`, { when: NOT(FIRST_DIVE) }),
  N("This time you know the cold is coming, which doesn't help at all. Then the float's handle is in your hand and the bottom is opening out under the glass.", { when: NOT(FIRST_DIVE) }),
];
scene("q_freddie_dive1", {
  background: "commons_shore",
  steps: [
    { show: "freddie" },
    ...MASK_IN,
    N((s) => { const r = LAST(s, "chart"), n = (r && r.lines && r.lines.length) || 0;
      return n >= 2 ? "She swims you out along your pencil lines, checking the shore over her shoulder the way you showed her: the marks lining up one behind the other, then the next pair."
        : n === 1 ? "She swims you out along your one pencil line, checking the shore over her shoulder the way you showed her, and stops where the X says, which is somewhere on it."
        : "She swims you out to where the X is, more or less, judging it by the shore. There aren't any lines to check it by. She doesn't seem to mind."; }),
    { when: (s) => V(s, "q_freddie_dok") === 1, jump: "found" },
    // falsch: leer
    N("She dives. You watch her go down, red hair, gold jacket, getting smaller, and turn along the bottom like a seal looking for its keys. She comes up. She goes down again."),
    N("Sand. A wrasse that looks offended. A crab, sideways. No lace."),
    FR(`"Well swum," she says, coming up beside you, first, because that's the rule: whoever's wrong says it first. Then: "I was wrong to go, so it's me. Both of us, really."`),
    SET("q_freddie_miss1", (s) => (V(s, "q_freddie_miss1") || 0) + 1), SET("q_freddie_dive", 0),
    NOTE_("miss1"),
    FR(`"Same again, then? Put another X. I like Xs. Every X is a swim."`, { when: (s) => V(s, "q_freddie_miss1") === 1 }),
    FR(`"Don't look like that. A wrong X is just a swim with a reason."`, { when: (s) => V(s, "q_freddie_miss1") >= 2 }),
    AFF(ID, 1, "Went in with her, even when it was wrong"),
    { exit: "freddie" },
    { time: 45 }, { end: true },
    // richtig: der Kugelfisch
    { label: "found" },
    N("She dives. For a long time there's only her shape going down, and the float bobbing in your hand. Then she stops in midwater and points straight down with her whole arm, and doesn't move."),
    N("On the sand under her is a circle as wide as a cartwheel: ridges running out from the middle like spokes, ringed with smaller ridges, and round the rim a border of fine little grooves, delicate as lace."),
    N("In the middle of it, fanning one fin, there is a fish. A small fat one, brown and spotted white, about the length of your hand. As you watch, it lies on its side and flicks one more groove into the sand, perfectly."),
    N("Freddie comes up beside you so fast she nearly takes the float with her. She spits out her snorkel."),
    FR(`"IT'S A FISH." Then, because she can't help it: "It's an architect. It's a fish that's an architect. It does that on purpose, Rowan, it's building it."`),
    FR(`"FACT: it makes it to get somebody to come. And somebody comes. And then it leaves." She looks at the circle for a while. "That's very good card text."`),
    N("She hangs off the float and draws it on her arm with the fat pencil, six lines, because the book is in your pocket on the steps. Back on the breakwater she copies it onto the page. THE MERMAID'S DOILY. Underneath, in capitals: IT'S A FISH. IT'S AN ARCHITECT. And in the text box, because she has decided what it does: BUILDS SOMETHING SO GOOD THAT SOMEBODY COMES. THEN LEAVES."),
    SEE("fish_whitespot_puffer"), DRAW(1),
    QUEST.stage(ID, 2), SET("q_freddie_dive", 0), SET("q_freddie_p1day", (s) => s.day),
    AFF(ID, 3, "Found the Mermaid's Doily"),
    LEARN("freddie_x_q_doily"),
    NOTE(ID, "The Mermaid's Doily is a small white-spotted pufferfish that builds a circle in the sand, off the end of the breakwater. She drew it: IT'S A FISH. IT'S AN ARCHITECT."),
    FR(`"Next page. The ghost. Bess Kalloway's on the Net Green most days, mending. She'll tell you. She'll tell you while her sisters tell you something else."`),
    { exit: "freddie" },
    { time: 60 }
  ]
});
// nicht ruhig: Rowan kommt zum Molenkopf, Freddie nicht (einmal am Tag ein Gedanke)
scene("q_freddie_rough", {
  steps: [
    SET("q_freddie_wxday", (s) => s.day),
    { think: true, text: (s) => WX(s.day, s.minutes) === "fog" ? "No Freddie. The fog is sitting right down on the water at the end of the breakwater; you couldn't see the bottom through it, or the buoy. The next flat morning, then."
      : "No Freddie. The sea's choppy and gray at the end of the breakwater; you couldn't see the bottom through it. The next flat morning, then." }
  ]
});

// ═══════════════ Seite 2: die Liste bei Freddie ═══════════════
// Ein Termin mit festem Tag hält in weather.js sein Fenster trocken (ab einer Stunde vorher) und gewinnt gegen die Buchung: solche Tage
// meiden, sonst kündigt Halvard einen Sturm an, der nicht kommt.
const HM = (t) => { const m = /^(\d+):(\d+)$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
const FIXED_DRY = (s, d) => (W.events || []).some(e => { try { if (!e || e.from == null) return false;
  const ed = typeof e.day === "function" ? e.day(s) : e.day; if (ed !== d) return false;
  const a = HM(e.from), b = e.to ? HM(e.to) : a + 120; return a != null && a - 60 < MIN(21) && b > MIN(14); } catch (x) { return false; } });
const STORM_DAY = (s) => {
  for (let d = s.day + 2; d <= s.day + 8; d++) if (!BLOCK.has(d) && !BLOCK.has(d + 1) && !NOSTORM.has(d) && !BUSYNIGHT.has(d) && !FIXED_DRY(s, d)) return d;
  for (let d = s.day + 2; d <= s.day + 8; d++) if (!BLOCK.has(d) && !BLOCK.has(d + 1) && !NOSTORM.has(d) && !BUSYNIGHT.has(d)) return d;
  return NEXT_OK(s.day + 2);
};
const TIME_OF = { one: MIN(1), two: MIN(2), four: MIN(4) };
// die verabredete Nacht ist vorbei, ohne dass sie lief (Rowan schlief anderswo, z. B. bei Freya; earlyWake merkt es erst beim nächsten sleep)
const NIGHT_PAST = (s) => { const n = V(s, "q_freddie_nday"); if (!n || V(s, "q_freddie_nseen") === n) return false;
  return s.day > n || (s.day === n && s.minutes < MIN(12) && s.minutes >= (TIME_OF[V(s, "q_freddie_nt") || "two"] || MIN(2)) + 30); };
const NIGHT_PLAN = (s) => !!V(s, "q_freddie_nday") && !NIGHT_PAST(s);
// Rowan war nicht da: Freddie saß allein (einmal je verpasster Nacht erzählt, Var q_freddie_nsorry)
const ALONE = (s) => NIGHT_PAST(s) || (!!V(s, "q_freddie_nmissd") && V(s, "q_freddie_nmissd") !== V(s, "q_freddie_nsorry"));
const TIME_WORDS = { one: "one o'clock", two: "two o'clock", four: "four o'clock" };
const PLACE_WORDS = { mole: "the end of the breakwater", point: "the Point", harbor: "the harbor steps" };
const BOOK_STORM = { run: (s) => {
  const d = STORM_DAY(s), v = s.vars;
  v.q_freddie_sday = d; v.q_freddie_nday = d + 1; delete v.q_freddie_nmissd;
  try { const Wx = STORY.weather; if (Wx && Wx.book) { Wx.book(s, d, 14, 21, "storm"); Wx.book(s, d, 21, 24, "clear"); Wx.book(s, d + 1, 0, 7, "clear"); } } catch (e) {}
}, _h: ["weather_book"] };
const ANSWER = (s) => LAST(s, "table") || {};
const TAKE_ANSWER = { run: (s) => { const a = ANSWER(s), v = s.vars; v.q_freddie_nt = a.time || "two"; v.q_freddie_nw = a.where || "mole"; v.q_freddie_nok = a.ok ? 1 : 0; }, _h: ["set", "q_freddie_nt"] };
scene("q_freddie_table", {
  steps: [
    FR(`"The ghost! Did you find out when?"`),
    { when: NOT(HAS(LIST)), jump: "nolist" },
    { when: NOT(NOTED("halv_red")), jump: "nomargin" },
    N("You unfold Halvard's copy on the nearest flat surface. Freddie reads the margins upside down, which she says is faster."),
    CLEAR("table"),
    { fx: async (C, S0) => { if (BP && BP.table) await BP.table(S0); } },
    { when: (s) => !LAST(s, "table"), jump: "later" },
    { when: (s) => ANSWER(s).when === "storm", jump: "wstorm" },
    { when: (s) => ANSWER(s).when === "any", jump: "wany" },
    // WHEN richtig: Sturm abwarten
    ME((s) => `"The night after a storm. ${TIME_WORDS[ANSWER(s).time] === "two o'clock" ? "Between two and three" : "Around " + TIME_WORDS[ANSWER(s).time]}, off ${PLACE_WORDS[ANSWER(s).where]}."`),
    FR(`"After a storm." She says it like the name of a ship. "So we need a storm."`),
    TAKE_ANSWER, BOOK_STORM,
    FR((s) => `"Halvard's got a barometer on his landing. I asked him this morning, for no reason, because I like the word. He said it's falling, and there'll be a proper blow on ${DAYNAME(V(s, "q_freddie_sday"))}, afternoon. And then 'Stroke.' I think that was a separate thing."`),
    FR((s) => `"So the night after. ${DAYNAME(V(s, "q_freddie_nday"))}, the early bit. I'll come and knock on your shutter. Not in the water, though. Not at night. That's Sunny's rule, and I keep it, mostly to annoy her by keeping it."`),
    FR(`"We'll take a lantern and sit on the steps and look. If it's there, it'll be in the light. Ghosts like light. FACT: I made that up."`),
    AFF(ID, 1, "Worked out when the ghost comes"),
    { talk: true, time: 3 }, { end: true },
    { label: "wstorm" },
    ME(`"On a storm night."`),
    FR(`"In a storm? Nobody's out in a storm. Not even Halvard's pencil." She runs a finger down the margins. "And look: the ones that say IN the water, they all say calm. Every one. The only storm one is a question mark."`),
    FR(`"Try again. I like this. It's like sums, but with ghosts."`),
    { talk: true, time: 3 }, { end: true },
    { label: "wany" },
    ME(`"Any night. You just have to wait long enough."`),
    FR(`"He's watched EVERY night for thirty years, and there's a dozen boxes. If it was any night, the whole margin would be red." She taps the day-before column. "Look what's in here, next to the ones that are in the water."`),
    { talk: true, time: 3 }, { end: true },
    { label: "nolist" },
    FR(`"Bess says her dad told Halvard. The man at the telescope. He writes everything down, Hob says. Everything that floats and some things that don't."`),
    { talk: true, time: 1 }, { end: true },
    { label: "nomargin" },
    FR(`"That's ships. Lovely ships, but ships. Ask him about the ghost. Bess says her dad went and knocked on his door about it."`),
    { talk: true, time: 1 }, { end: true },
    { label: "later" },
    FR(`"Fold it up, then. Ghosts are patient. They've got nothing else on."`),
    { talk: true, time: 2 }
  ]
});
// nach einer verpassten oder leeren Nacht: neu buchen, ohne die Liste neu zu lesen
scene("q_freddie_rebook", {
  steps: [
    FR((s) => `"I sat out ${({ mole: "on the steps at the end of the breakwater", point: "on the rocks at the Point", harbor: "on the harbor steps" })[NW(s)] || "on the steps"} with the lantern till the oil ran out. Just me and the sea." She shrugs, which takes her whole body. "It was quite nice, apart from the bit where it was only me. Nothing came. Maybe it doesn't come for one."`, { when: ALONE }),
    SET("q_freddie_nsorry", (s) => V(s, "q_freddie_nmissd") || V(s, "q_freddie_nday") || 0),
    FR(`"The next storm, then. Same time, same place?"`),
    { choice: [
      OPT(`"Same time, same place."`, [], { goto: "book" }),
      OPT(`"No. Let me look at the list again first."`, [FR(`"Look, then. I'll be here. I'm always here, or in there."`), { talk: true, time: 1 }], { goto: "out" })
    ] },
    { label: "book" },
    BOOK_STORM,
    FR((s) => `"Halvard says ${DAYNAME(V(s, "q_freddie_sday"))}. He's never wrong about weather. He's only wrong about the coin telescope, and he says that's the telescope's fault."`),
    FR((s) => `"I'll knock, the night after. ${DAYNAME(V(s, "q_freddie_nday"))}, early. Bring a sweater."`),
    { talk: true, time: 2 },
    { label: "out" }
  ]
});

// ═══════════════ Seite 2: die Nacht (aus sleep, oder wach am Ort) ═══════════════
const NT = (s) => V(s, "q_freddie_nt") || "two", NW = (s) => V(s, "q_freddie_nw") || "mole";
const NIGHT_LID = { mole: "w_breakwater_end", point: "w_point_wreck", harbor: "harbor" };
scene("q_freddie_night", {
  steps: [
    { run: (s) => { const v = s.vars; v.q_freddie_nseen = v.q_freddie_nday; if (v.sleep_wake) s.day = v.sleep_wake; s.minutes = Math.max(s.minutes < MIN(12) ? s.minutes : 0, TIME_OF[NT(s)] - 20); }, _h: ["time_set"] },
    { when: (s) => !!V(s, "sleep_wake"), jump: "knock" },
    // wach unterwegs: Freddie ist schon da
    { show: "freddie" },
    N("Freddie is already there, sitting on the cold stone with a lantern between her knees and a sweater three sizes too big pulled down over them."),
    FR(`"You came! I was going to knock. I've been practicing my knock on the lantern."`),
    { jump: "watch" },
    { label: "knock" },
    { bg: "commons_room" },
    { fx: "fadein", ms: 600 },
    N("Tap. Tap-tap. On the shutter, right by your ear."),
    { show: "freddie" },
    N("Through the slats there's a lantern, and behind the lantern there's Freddie, in a sweater three sizes too big and her goggles on her forehead for no reason at all."),
    FR(`"It's time," she whispers, which for Freddie is about normal speaking volume. "Don't wake anybody. They'd all want to come, and then it's a party, and ghosts hate parties."`),
    N("You find your shoes in the dark. Across the room, somebody turns over in their sleep and goes quiet again."),
    { when: (s) => NW(s) === "mole", bg: "commons_shore" },
    { when: (s) => NW(s) === "point", bg: "headland" },
    { when: (s) => NW(s) === "harbor", bg: "harbor" },
    { show: "freddie" },
    N((s) => `The storm has blown itself out and left the sky scrubbed. You go down to ${PLACE_WORDS[NW(s)]} with the lantern swinging between you and the sea flat and black and breathing.`),
    { label: "watch" },
    { when: (s) => V(s, "q_freddie_nok") === 1, jump: "found" },
    { when: (s) => NW(s) === "point" && NT(s) === "four" && DAYNAME(s.day) !== "Sunday", jump: "lamp" },   // Hob fährt sonntags nicht raus
    // leer
    N("You sit on the cold stone and hold the lantern out over the water. Freddie lies on her front with her chin on her hands and watches the edge of the light."),
    N("An hour of it. The water does nothing but be water. Once a fish jumps, and Freddie sits up so fast she nearly takes the lantern into the sea."),
    FR(`"Well swum," she says at last, first, even though nobody swam. "That's me saying it. I picked the wrong night to be wrong on."`),
    NOTE_("miss2"),
    { jump: "after" },
    // am Point um vier: Hobs Licht
    { label: "lamp" },
    N("You wait at the Point with the lantern hooded. A little after four, out of the harbor, comes a red light, low on the water, moving steadily east round the Point."),
    FR(`"There! Red! It's..." She stops. "It's got an engine."`),
    N("A diesel coughs. The red light goes on round the Point toward the lobster pots, and somebody on board is singing very badly about a sailor."),
    FR(`"That's a BOAT." She starts to laugh and can't stop. "That's Hob. That's Hob's song. Ghost in a red scarf, my foot. Well swum. Well swum, both of us."`),
    NOTE_("hob_lamp"), NOTE_("miss2"),
    { label: "after" },
    SET("q_freddie_miss2", (s) => (V(s, "q_freddie_miss2") || 0) + 1), SET("q_freddie_nday", null),
    { flag: "q_freddie_nmiss" },
    AFF(ID, 1, "Sat up all night with me for nothing"),
    { time: 70 },
    { jump: "home" },
    // richtig: der Oktopus
    { label: "found" },
    N("You sit on the bottom step with the lantern held out over the water. It makes a round green room in the sea, with sand at the bottom of it and little things turning over in the light."),
    N("Half past two comes and goes. Freddie doesn't talk. You have never known her not talk for this long. She lies on the stone with her chin over the edge and her eyes very wide."),
    N("Then, at the edge of the light, something red."),
    N("It comes up out of the dark slowly, a long sheet of red and violet, drifting, folding and unfolding like a scarf somebody has let go of underwater. At the top of it, small and pale, is an octopus, no bigger than your hand. The scarf is part of her."),
    N("She turns in the light. The scarf opens out wide, wider than the step is long, and ripples, and for a moment two of her arms lift, slow, up and over."),
    FR(`"She waved," Freddie whispers. "Rowan. She WAVED."`),
    N("Then the scarf folds back on itself, and the red goes down into the black, and there's only sand at the bottom of the green room, and the lantern humming."),
    FR(`"FACT: I don't know any facts about that. I don't know a single fact." She is laughing and crying at the same time and doesn't seem to mind which. "That's the first time that's ever happened to me."`),
    N("She draws it by lantern light on the step, with you holding the lantern and her tongue between her teeth. A GHOST IN A RED SCARF. Underneath: SHE WAVED. DEFINITE. The text box she leaves empty for a long time, pencil hovering. Then, very small: WAVES."),
    SEE("fish_blanket_octopus"), DRAW(2),
    QUEST.stage(ID, 3), SET("q_freddie_nday", null), SET("q_freddie_p2day", (s) => s.day),
    AFF(ID, 3, "Saw the ghost in the red scarf"),
    LEARN("freddie_x_q_octopus"),
    NOTE(ID, "The ghost in the red scarf is a blanket octopus. You saw it together by lantern light off the end of the breakwater, at half past two, the night after a storm. She drew it: SHE WAVED. DEFINITE."),
    FR(`"Last page. The grass. Senna's at the breakwater every morning at seven, and she'll tell you the same thing she told me, and this time I'll LISTEN to it."`),
    { time: 70 },
    { label: "home" },
    { when: (s) => !!V(s, "sleep_wake"), jump: "bed" },
    N("She goes off up the hill to the Tower with the lantern, swinging it, and you are left with the dark and the sea."),
    { exit: "freddie" },
    { end: true },
    { label: "bed" },
    N("She walks you back up to the row and goes off up the hill to the Tower with the lantern, swinging it. You watch the light all the way."),
    { exit: "freddie" },
    { bg: "commons_room" }
  ]
});

// ═══════════════ Seite 3: die Uhrzeit bei Freddie ═══════════════
const EEL_PLAN = (s) => !!V(s, "q_freddie_eh");
const PLAN_EELS = (h) => [SET("q_freddie_eh", h), SET("q_freddie_eday", (s) => NEXT_OK(s.day + 1)), SET("q_freddie_etry", 0)];
const HOURW = ["", "", "", "", "", "", "", "", "", "nine", "ten", "eleven"];
// der nächste Tag, an dem Freddie am Molenkopf wartet (heute schon gegangen oder Sperrtag: der nächste erlaubte)
const EEL_NEXT = (s) => { let d = Math.max(V(s, "q_freddie_eday") || s.day, s.day); if (V(s, "q_freddie_eleft") === d) d++; return NEXT_OK(d); };
const DAYWORD = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : "on " + DAYNAME(d);
scene("q_freddie_when", {
  steps: [
    FR(`"The grass! When do we go?"`, { when: NOT(EEL_PLAN) }),
    FR((s) => `"I've been on that step every morning from ${HOURW[V(s, "q_freddie_eh")]}. The grass was there. You weren't." Not cross; she says it like the weather. "Same time, or a different one?"`,
      { when: (s) => EEL_PLAN(s) && !V(s, "q_freddie_etday") && s.day > (V(s, "q_freddie_eday") || 999) }),
    FR((s) => `"We said ${HOURW[V(s, "q_freddie_eh")]}. Do you want to change it? You can change it."`,
      { when: (s) => EEL_PLAN(s) && !(!V(s, "q_freddie_etday") && s.day > (V(s, "q_freddie_eday") || 999)) }),
    { prompt: "When should she swim out?", choice: [
      OPT(`"Twenty to seven, with your swim."`, [
        FR(`"I swim right over there EVERY morning at twenty to seven. Grass? I've never seen grass. I've seen Senna. Senna's not grass."`),
        { talk: true, time: 2 }], { goto: "out" }),
      OPT(`"After lunch."`, [
        FR(`"That's when I went! Sand!" She thinks about it. "Unless it's only grass in the mornings. Is it only grass in the mornings? That's a very rude sort of grass."`),
        { talk: true, time: 2 }], { goto: "out" }),
      OPT(`"Nine o'clock."`, PLAN_EELS(9), { goto: "plan" }),
      OPT(`"Ten o'clock."`, PLAN_EELS(10), { goto: "plan" }),
      OPT(`"Eleven o'clock."`, PLAN_EELS(11), { goto: "plan" }),
      OPT(`"Let me think about it."`, [FR(`"Think, then. I'll be in the water. I think better wet."`), { talk: true, time: 1 }], { goto: "out" })
    ] },
    { label: "plan" },
    FR((s) => `"${(s.vars || {}).q_freddie_eday === s.day + 1 ? "Tomorrow" : DAYNAME(V(s, "q_freddie_eday"))}, then. ${["", "", "", "", "", "", "", "", "", "Nine", "Ten", "Eleven"][V(s, "q_freddie_eh")]} o'clock, end of the breakwater. I'll bring the masks, you bring the telling. You hang on the buoy and tell me where to go, and I'll go EXACTLY there."`),
    FR(`"And if it ducks, we wait and try again. Grass can't duck forever. It's not that sort of grass. I don't know what sort of grass it is."`),
    { when: (s) => NEXT_OK(s.day + 1) !== s.day + 1, text: "\"Not tomorrow, though. There's a thing on. There's always a thing on.\"", say: "freddie" },
    { talk: true, time: 3 },
    { label: "out" }
  ]
});

// ═══════════════ Seite 3: an der Boje (Raster) ═══════════════
const EEL_DUE = (s) => AT_STAGE(3)(s) && EEL_PLAN(s) && s.day >= (V(s, "q_freddie_eday") || 999) && !BLOCK.has(s.day) && V(s, "q_freddie_eleft") !== s.day && UP(ID)(s);
const EEL_HOURS = (s) => s.minutes >= MIN(V(s, "q_freddie_eh") || 9) && s.minutes < MIN(12);
// Kein Wetterzweig (O-214, Spielgestalter „wie empfohlen“): der Kalendereintrag „Freddie: the grass“ hält das Fenster ab der verabredeten
// Stunde trocken (weather.js dryWindows), eine Regenprüfung griffe dort nie.
const GRID_R = (s) => LAST(s, "grid");
// Der Strandmorgen: der nächste erlaubte Tag. Kein Wetterzweig (O-214): sein Kalendereintrag (07:30) hält den Morgen trocken.
const BEACH_DAY = (d0) => NEXT_OK(d0);
scene("q_freddie_eels", {
  background: "commons_shore",
  steps: [
    { show: "freddie" },
    { when: (s) => V(s, "q_freddie_etday") === s.day, jump: "again" },
    SET("q_freddie_etday", (s) => s.day),
    N("Freddie is waiting on the last step with both masks and the orange float. Out past the end of the breakwater, the red buoy leans on its chain, and behind it a line of dark water marks the reef."),
    FR(`"You hang on the buoy. I'll go where you say, one bit at a time, and I'll stop when you say stop. I'm very good at doing what I'm told. Five brothers. I had to learn it to get the bathroom."`),
    N("You swim out with her and take hold of the buoy's cold iron ring. From here, through the mask, you can see straight down through the gap in the reef: a patch of pale sand, and on it, faintly, something like a field of thin gray hair, swaying."),
    { jump: "try" },
    { label: "again" },
    N("Back on the buoy. Down through the gap, the gray field has come up out of the sand again, swaying as if nothing happened."),
    { label: "try" },
    CLEAR("grid"),
    { fx: async (C, S0) => { if (BP && BP.grid) await BP.grid(S0); } },
    { when: (s) => !GRID_R(s), jump: "later" },
    { when: (s) => GRID_R(s).ok, jump: "found" },
    SET("q_freddie_etry", (s) => (V(s, "q_freddie_etry") || 0) + 1),
    { time: 20 },   // ein Versuch samt Warten, bis die Köpfe wieder oben sind
    FR(`"Well swum." She surfaces beside the buoy and pushes the mask up. "Me first. That's the rule. It went DOWN, Rowan, all of it, like a carpet being pulled."`, { when: (s) => !/^(far|nohold)$/.test(GRID_R(s).why) && V(s, "q_freddie_etry") === 1 }),
    FR(`"Gone again." Snorkel out. "Something I did. I don't know what I did. I did what you said, I'm very sure of that."`, { when: (s) => !/^(far|nohold)$/.test(GRID_R(s).why) && V(s, "q_freddie_etry") > 1 }),
    FR(`"I couldn't see anything from there. I need to be right at the edge of it. Closer, but nicer."`, { when: (s) => GRID_R(s).why === "far" }),
    FR(`"They were COMING UP. Little heads, right by my hand. And then I thought, I'll go up and tell you, and I came up." She looks at the sky. "You should have told me to stop. I'd have stopped."`, { when: (s) => GRID_R(s).why === "nohold" }),
    Object.assign(NOTE_("miss3"), { when: (s) => GRID_R(s).why !== "nohold" && GRID_R(s).why !== "far" }),
    { when: (s) => s.minutes >= MIN(12), jump: "noon" },
    N("You both hang on the buoy and wait. It takes a long time. Then, one by one, the thin heads come back up out of the sand.", { when: (s) => GRID_R(s).why !== "nohold" && GRID_R(s).why !== "far" }),
    { choice: [
      OPT(`"Again."`, [FR(`"Again!"`)], { goto: "try" }),
      OPT(`"Let's leave it for today."`, [SET("q_freddie_eleft", (s) => s.day),
        FR((s) => `"Same time ${DAYWORD(s, EEL_NEXT(s))}, then. I'll be on the step."`), { exit: "freddie" }, { time: 15 }], { goto: "out" })
    ] },
    { label: "noon" },
    N("Noon. Behind the buoy, the terns have stopped diving. You wait, and nothing comes back up out of the sand."),
    FR(`"They've gone to bed. Grass that goes to bed at lunch. I'm going to have to draw it in a nightcap."`),
    SET("q_freddie_eleft", (s) => s.day),
    FR((s) => `"${DAYWORD(s, EEL_NEXT(s)).replace(/^on /, "").replace(/^./, (c) => c.toUpperCase())}, then. Same time: ${HOURW[V(s, "q_freddie_eh")]}. Unless you want to change it. You can change it. Tell me before."`),
    { exit: "freddie" },
    { time: 15 }, { end: true },
    { label: "later" },
    FR(`"Not now? Fine. I'll float. Floating is like waiting, but you're wet, which is better."`),
    { talk: true, time: 2 }, { end: true },
    // gefunden: die Aale
    { label: "found" },
    { time: 20 },
    { show: "freddie", for: 4 },
    N("She hangs at the edge of the sand with her arms out, not moving a fin, her short shadow lying away from the field on the bare sand. You can see her counting under her breath into the snorkel."),
    N("And the field comes up all round her. Hundreds of them: thin gray bodies standing up out of their holes like grass, every one bowed the same way into the current, every one with a tiny face and two dark eyes, picking at the water."),
    N("Freddie doesn't move for a long time. When she finally comes up, she comes up very slowly, as if she's leaving a room where somebody is asleep."),
    FR(`"Eels." Quietly, for her. "They're EELS. Hundreds. They live in the sand, standing up, and they eat what the water brings them, and when anything comes near they go down into the floor."`),
    FR(`"They're shy, Rowan. A whole field of shy. And they let me look." She hangs on the buoy beside you. "Because you told me where to be, and when to be still. I'm never still. I was still."`),
    N("On the step afterwards she draws them, a field of short lines that are somehow, exactly, eels. GRASS THAT DUCKS. Underneath: IT'S EELS. HUNDREDS. SHY. And in the text box: ONLY COMES UP FOR SOMEBODY WHO KEEPS STILL."),
    SEE("fish_garden_eel"), DRAW(3),
    QUEST.stage(ID, 4), SET("q_freddie_eh", null), SET("q_freddie_fday", (s) => BEACH_DAY(s.day + 1)),
    AFF(ID, 3, "Found the grass that ducks"),
    LEARN("freddie_x_q_eels"),
    NOTE(ID, "The grass that ducks is a field of garden eels behind the red buoy, inside the gap in the reef. They come up only in the forenoon, and only for somebody who is still and keeps their shadow off them."),
    { show: "freddie", for: 3 },
    N("She sits with the three pages open on her knees and looks at them. Then she closes the book and gives it back to you to hold, and doesn't seem to notice she's done it."),
    FR((s) => `"Right. ${(s.vars || {}).q_freddie_fday === s.day + 1 ? "Tomorrow" : DAYNAME(V(s, "q_freddie_fday"))} I'm swimming out to the buoy at twenty to seven, like always, and I'm going to hang on it and draw all three properly. On the float. Waterproof pencil. Then I'll come in, and the book's DONE. Half past seven, about. I'm saying it out loud so it's true."`),
    N("She doesn't ask you to come. She says it to the sea."),
    { exit: "freddie" },
    { time: 30 },
    { label: "out" }
  ]
});

// ═══════════════ Schluss: der Strand ═══════════════
const DRAWING_STEPS = [
  { item: SKETCH, n: -1 },
  { item: DRAWING },
  SET("q_freddie_fdone", (s) => s.day),
  QUEST.finish(ID)
];
scene("q_freddie_beach", {
  background: "commons_shore",
  steps: [
    SET("q_freddie_end", "beach"),
    N("The cove behind the row is flat and empty. Far out, the red buoy, and on it a small orange dot that is Freddie's float, and a smaller dark dot that is Freddie, hanging there, drawing."),
    N("You sit on the sand above the waterline with her sketchbook on your knees, and wait."),
    N("Down by the waterline there's a clipboard-shaped dent in the sand and a neat row of footprints going away up the beach: Teobalt timed her out at twenty to seven and went off to his rota at seven, the way he does.", { when: F("tf_together") }),
    N("After a while the dark dot lets go of the buoy and starts back: a long, easy crawl, splashing far too much, the way she always swims. She doesn't look up on the way in. She never does."),
    { show: "freddie" },
    N("She stands up in the shallows, pushes the mask up onto her forehead, and sees you."),
    N("She stops. The water runs off her. For a moment she doesn't say anything at all, which you have never seen."),
    FR(`"Oh," she says. Not loud.`),
    { choice: [
      OPT(`"Well swum."`, [N("She laughs, once, a bit wet. \"That's not how it works. Nobody lost.\"")]),
      OPT(`"You said half past seven."`, [FR(`"I did say that." She looks at you as if you've done a trick. "I say lots of things."`)]),
      OPT(`Hold out her sketchbook.`, [N("She takes it, very carefully, with both wet hands, and holds it against her chest.")])
    ] },
    { flag: "q_freddie_waited" },
    FR(`"At home nobody ever waited on the beach. That was the point of the sea. It was mine, because nobody came." She wipes her nose with the back of her hand. "I didn't know I wanted somebody to. That's a stupid thing not to know about yourself."`, { when: AND(NF("tf_together"), NOT(KN("freddie_x_nobody_waited"))) }),
    FR(`"I told you that. About nobody waiting on the beach. I didn't think you'd kept it. Nobody keeps what I say; there's too much of it." She wipes her nose with the back of her hand. "You kept it."`, { when: AND(NF("tf_together"), KN("freddie_x_nobody_waited")) }),
    FR(`"Teobalt waits for the lanes. That's the lanes; he's got a watch, he loves it." She wipes her nose with the back of her hand. "Nobody's ever waited for the other bit. The bit where I'm just out there, and nobody's counting, and I come in."`, { when: F("tf_together") }),
    N("She sits down next to you on the sand, dripping on everything, and opens the book on her knees. The three pages, finished. And then she turns past them to a fresh page and gets out the waterproof pen."),
    N("She draws for a while, with her tongue between her teeth and her shoulder turned so you can't see. Then she tears the page out, slowly, along the stitching, which you would have bet money she'd never do to that book."),
    N("It's you. As a card. Six lines, an octopus sitting on a beach with all eight arms folded, holding a towel in one of them. Title bar, in capitals: YOU (DEFINITE). Cost: none. Text box: WAITS ON THE BEACH."),
    FR(`"It doesn't do anything else. It doesn't need to." She pushes it into your hands. "It's waterproof. In case you're stupid about it. Not that you would be."`),
    ...DRAWING_STEPS,
    AFF(ID, 5, "Waited on the beach"),
    LEARN("freddie_x_nobody_waited", "freddie_x_q_waited"),
    NOTE(ID, "Finished the last three pages of her sketchbook. When she came in from the buoy and you were waiting on the beach, she went quiet, and drew you as a card: YOU (DEFINITE). Cost: none. WAITS ON THE BEACH."),
    FR(`"Right." Back to full volume, all at once. "Breakfast! Mama's doing the eggs with the stuff in. Come on. I'm starving. Floating is EXHAUSTING."`),
    { exit: "freddie" },
    { time: 30 }
  ]
});
// nicht gewartet: am Morgen danach steckt die Zeichnung im Fensterladen (aus sleep nach „dawn“)
scene("q_freddie_left", {
  steps: [
    SET("q_freddie_end", "left"), { flag: "q_freddie_left_done" },
    N("Something is stuck in the slats of your shutter, folded small: a page torn out along the stitching of a waterproof sketchbook."),
    N("It's you, as a card, in six lines of waterproof pen: an octopus with all eight arms folded, one of them holding a towel. Title bar, in capitals: YOU (DEFINITE). Cost: none. The text box is empty except for a small drawing of a beach, with nobody on it."),
    N("On the back, in the same capitals: THE BOOK'S FINISHED. ALL THREE. THANK YOU FOR THE ASKING. — F."),
    { think: "She said half past seven. She said it to the sea, but she said it." },
    ...DRAWING_STEPS,
    AFF(ID, 2, "Did the asking for the blank pages"),
    LEARN("freddie_x_q_finished"),
    NOTE(ID, "Finished the last three pages of her sketchbook and left you a drawing of yourself as a card in your shutter: YOU (DEFINITE). The text box shows an empty beach.")
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events.push(
  // Start: Tide Pools, Freddie laut Tagesplan dort
  { id: "ev_q_freddie_start", scene: "q_freddie_start", from: "13:00", to: "16:30",
    when: (s) => START_OK(s) && !WET(s) && s.location === "tide_pools" && PLACE(ID, s) === "tide_pools" && Q.ready(s, ID) },
  // Seite 1: am Molenkopf, aber die See ist nicht ruhig
  { id: "ev_q_freddie_rough", scene: "q_freddie_rough", once: false, from: "07:00", to: "08:30",
    when: (s) => DIVE1(s) && !CALM(s.day) && s.location === "w_breakwater_end" && V(s, "q_freddie_wxday") !== s.day },
  // Seite 2: wach unterwegs in der Nacht, am verabredeten Ort
  { id: "ev_q_freddie_night_awake", scene: "q_freddie_night", once: false, from: "00:30", to: "04:50",
    when: (s) => AT_STAGE(2)(s) && V(s, "q_freddie_nday") === s.day && V(s, "q_freddie_nseen") !== s.day && s.location === NIGHT_LID[NW(s)]
      && s.minutes >= TIME_OF[NT(s)] - 30 && s.minutes < TIME_OF[NT(s)] + 30 },
  // Schluss: Rowan ist am Commons-Strand, wenn sie hereinkommt
  { id: "ev_q_freddie_beach", scene: "q_freddie_beach", from: "07:20", to: "08:05",
    when: (s) => AT_STAGE(4)(s) && V(s, "q_freddie_fday") === s.day && s.location === "commons_shore" && UP(ID)(s) }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
const QUEST_ON = (s) => RUN(s) && STG(s) >= 1 && STG(s) <= 3;
// Freddie am Molenkopf: Tauchgang Seite 1 (ruhiger Morgen) und Seite 3 (ab der vereinbarten Stunde bis zwölf; der Kalender hält es trocken)
STORY.stageAt.push({ id: ID, lid: "w_breakwater_end", spot: ["breakwater", 47, 29], tag: "q_freddie_dive1", own: true, scene: "q_freddie_dive1",
  when: (s) => { try { return !!s && DIVE1(s) && DIVE_HOURS(s) && CALM(s.day); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "w_breakwater_end", spot: ["breakwater", 47, 29], tag: "q_freddie_eels", own: true, scene: "q_freddie_eels",
  when: (s) => { try { return !!s && EEL_DUE(s) && EEL_HOURS(s); } catch (e) { return false; } } });
// Senna an den Stufen am Molenkopf (Bibel: jeden Morgen zur roten Boje), solange die Quest läuft; nicht im Sturm
// Aushänge (96-jobs_d.js): Solange Rowan Sennas Stoppuhr-Job hat (d_senna) oder ihn heute schon gemacht hat, schwimmt Senna um sieben
// zur Boje und steht nicht auf den Molenstufen; solange Halvards Zählbuch-Job auf Stufe 0 steht (d_ships), ist er beim Zahnarzt und das
// Buch liegt allein am Fernrohr (O-349).
const JOBS_ = () => (STORY.jobs && typeof STORY.jobs.active === "function" ? STORY.jobs : null);
const JOB_SWIM = (s) => { const J = JOBS_(); return !!J && (J.active(s, "d_senna") || ((s.vars || {}).d_senna_last === s.day)); };
const JOB_DENTIST = (s) => { const J = JOBS_(); return !!J && J.active(s, "d_ships") && J.stage(s, "d_ships") === 0; };
STORY.stageAt.push({ id: "senna", lid: "w_breakwater_end", spot: ["breakwater", 45, 29], tag: "q_freddie_senna", own: true, scene: "q_freddie_senna",
  when: (s) => { try { return !!s && QUEST_ON(s) && s.minutes >= MIN(7) && s.minutes < MIN(8, 15) && WX(s.day, s.minutes) !== "storm" && UP("senna")(s) && !JOB_SWIM(s); } catch (e) { return false; } } });
// Halvard am Münzfernrohr der Lookout Terrace (Bibel: morgens und mittags dort), solange die Quest läuft
STORY.stageAt.push({ id: "halvard", lid: "w_cliff_lookout", spot: ["cliff_walk", 20, 10], tag: "q_freddie_halvard", own: true, scene: "q_freddie_halvard",
  when: (s) => { try { return !!s && QUEST_ON(s) && s.minutes >= MIN(7) && s.minutes < MIN(12) && WX(s.day, s.minutes) !== "fog" && UP("halvard")(s) && !JOB_DENTIST(s); } catch (e) { return false; } } });

// ═══════════════ sleep (45-days.js): die Nacht nach dem Sturm, der Morgen mit der Zeichnung ═══════════════
// Die Nacht gleich nach dem Licht-aus (fadeout nach bedtime), wie 71-q-dmitri.js: Freddie klopft zur gewählten Zeit (20 Minuten vorher),
// danach zurück ins Bett und der gewohnte Schlafsatz. Der Morgen nach dem verpassten Strand: nach „dawn“.
const NIGHT_DUE = (s) => AT_STAGE(2)(s) && NIGHT_PLAN(s) && (V(s, "sleep_wake") || s.day) === V(s, "q_freddie_nday") && V(s, "q_freddie_nseen") !== V(s, "q_freddie_nday")
  && (s.minutes >= MIN(12) || s.minutes < TIME_OF[NT(s)] + 30) && UP(ID)(s);   // nach Mitternacht ins Bett: sie klopft noch, bis eine halbe Stunde nach der Zeit
const LEFT_DUE = (s) => AT_STAGE(4)(s) && !!V(s, "q_freddie_fday") && s.day > V(s, "q_freddie_fday") && NF("q_freddie_left_done")(s);
(function () {
  const sl = STORY.scenes && STORY.scenes.sleep, st = sl && sl.steps; if (!Array.isArray(st) || sl._qfreddie) return; sl._qfreddie = true;
  const h = st.findIndex(x => x && x.scene === "haunt_light");
  const f = st.findIndex((x, i) => i > st.findIndex(y => y && y.label === "night") && x && x.fx === "fadeout");
  if (h >= 0 && f >= 0 && f < h) st.splice(f + 1, 0, { when: NIGHT_DUE, scene: "q_freddie_night" });
  const k = st.findIndex(x => x && x.label === "dawn");
  if (k >= 0) st.splice(k + 1, 0, { when: LEFT_DUE, scene: "q_freddie_left" });
})();

// ═══════════════ Morgens: verpasste Nacht, Verfall (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const LAPSE_DAYS = 14;
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    if (!RUN(s)) return null;
    const v = s.vars, f = s.flags || {};
    // die Nacht ist vorbei, und Freddie hat nicht geklopft (Rowan war wach und nicht am Ort): sie war allein dort
    if (STG(s) === 2 && v.q_freddie_nday && s.day >= v.q_freddie_nday && v.q_freddie_nseen !== v.q_freddie_nday) {
      v.q_freddie_nmissd = v.q_freddie_nday; v.q_freddie_nday = null; f.q_freddie_nmiss = true;
    }
    const sig = [STG(s), BOOK ? BOOK.count(s) : 0, v.q_freddie_dive || 0, v.q_freddie_miss1 || 0, v.q_freddie_nday || "-", v.q_freddie_miss2 || 0,
      v.q_freddie_eh || "-", v.q_freddie_etry || 0, f.q_freddie_map_hesper ? 1 : 0].join(":");
    if (v.q_freddie_sig !== sig) { v.q_freddie_sig = sig; v.q_freddie_sigday = s.day; return null; }
    if (STG(s) === 4) return null;                                         // der Strandmorgen verfällt nicht (Ersatz am Morgen danach)
    if (s.day - (v.q_freddie_sigday || s.day) < LAPSE_DAYS) return null;
    // ein noch ausstehender gebuchter Sturm wird zurückgenommen (Abbruch)
    if (v.q_freddie_sday && v.q_freddie_sday >= s.day && STORY.weather && STORY.weather.unbook) { STORY.weather.unbook(s, v.q_freddie_sday); STORY.weather.unbook(s, v.q_freddie_sday + 1); }
    v.q_freddie_lapsed = STG(s); f.q_freddie_lapsed = true; v.q_freddie_dive = 0; v.q_freddie_nday = null; v.q_freddie_eh = null;
    if (s.items && s.items[SKETCH]) delete s.items[SKETCH];
    QUEST.fail(ID).run(s);
  } catch (e) {}
  return null;
});

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
// die Nacht: ein Eintrag je verabredetem Ort (place ist im Kalender ein fester Ort)
DX.push(...["mole", "point", "harbor"].map((w) => (
  { day: (s) => AT_STAGE(2)(s) && V(s, "q_freddie_nday") && NW(s) === w ? V(s, "q_freddie_nday") : null, at: (s) => ({ one: "01:00", two: "02:00", four: "04:00" })[NT(s)] || "02:00",
    short: "Freddie: the ghost", title: "The night after the storm: Freddie knocks on your shutter, and you go and look for the ghost in the red scarf",
    place: NIGHT_LID[w], known: (s) => AT_STAGE(2)(s) && !!V(s, "q_freddie_nday") && NW(s) === w })));
DX.push(
  { day: (s) => AT_STAGE(3)(s) && V(s, "q_freddie_eh") ? EEL_NEXT(s) : null,
    at: (s) => String(V(s, "q_freddie_eh") || 9).padStart(2, "0") + ":00", short: "Freddie: the grass", title: "Freddie at the end of the breakwater with two masks: the grass that ducks",
    place: "w_breakwater_end", known: (s) => AT_STAGE(3)(s) && !!V(s, "q_freddie_eh") },
  { day: (s) => AT_STAGE(4)(s) ? V(s, "q_freddie_fday") || null : null, at: "07:30", short: "Freddie comes in", title: "Freddie swims in from the red buoy with the last three drawings (about half past seven)",
    place: "commons_shore", known: (s) => AT_STAGE(4)(s) }
);

// ═══════════════ Die rote Boje (Atlas „buoy“, bisher ungenutzt) vor dem Molenkopf ═══════════════
if (typeof window !== "undefined") (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || D.__freddieBuoy) return D;
  const m = D.maps.breakwater, i = D.names.indexOf("buoy"); if (!m || !Array.isArray(m.objs) || i < 0) return D;
  D.__freddieBuoy = true;
  m.objs.push([i, 55 * 16 + 8, 31 * 16 + 14]);   // tiefes Wasser vor dem Molenkopf (Kachel 55/31), vom Bohlenende aus zu sehen
  return D;
});

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const SHOPS_OPEN = F("town_shops_open");
const OPTS = {};
OPTS.freddie = [
  { text: "\"About the Mermaid's Doily…\"", when: (s) => AT_STAGE(1)(s) && !DOILY_PLAN(s),
    steps: [ME("\"About the Mermaid's Doily…\""), { scene: "q_freddie_chart" }] },
  { text: "\"When are we diving?\"", when: (s) => AT_STAGE(1)(s) && DOILY_PLAN(s),
    steps: [ME("\"When are we diving?\""),
      FR(`"The next flat morning! From seven, at the end of the breakwater. If it's choppy, I won't be there, because you can't see anything through chop. I'll be somewhere else, being annoyed."`),
      // Sperrtage (BLOCK): kein Tauchgang, und Freddie sagt es (nicht „tomorrow looks like glass“ für einen Tag, an dem sie nicht kommt)
      FR(`"Not tomorrow, though. There's a thing on tomorrow. Everybody's going to be at the thing, even me."`, { when: (s) => BLOCK.has(s.day + 1) }),
      FR((s) => CALM(s.day + 1) ? `"Halvard says tomorrow looks like glass. He said it to his tally book, but I heard."` : `"Halvard says tomorrow's lumpy. He said it to his tally book. I heard anyway."`, { when: (s) => !BLOCK.has(s.day + 1) }),
      { talk: true, time: 1 }] },
  { text: "\"About the ghost in the red scarf…\"", when: (s) => AT_STAGE(2)(s) && !NIGHT_PLAN(s),
    steps: [ME("\"About the ghost in the red scarf…\""), { scene: "q_freddie_table" }] },
  // nur nach einer verpassten Nacht (ALONE): nach einer gemeinsam leer verbrachten (oder Hobs Licht) wäre „same time, same place“ derselbe
  // Fehler noch einmal; dann führt „About the ghost…“ zurück an die Liste
  { text: "\"The next storm, then.\"", when: (s) => AT_STAGE(2)(s) && !NIGHT_PLAN(s) && ALONE(s) && !!V(s, "q_freddie_nt"),
    steps: [ME("\"The next storm, then.\""), { scene: "q_freddie_rebook" }] },
  { text: "\"When's the night?\"", when: (s) => AT_STAGE(2)(s) && NIGHT_PLAN(s),
    steps: [ME("\"When's the night?\""),
      FR((s) => `"The storm's ${V(s, "q_freddie_sday") === s.day ? "today" : V(s, "q_freddie_sday") === s.day + 1 ? "tomorrow" : "on " + DAYNAME(V(s, "q_freddie_sday"))}. Then the night after, I'll knock. ${TIME_WORDS[NT(s)].charAt(0).toUpperCase() + TIME_WORDS[NT(s)].slice(1)}, give or take. Go to bed early. I won't."`),
      { talk: true, time: 1 }] },
  { text: "\"About the grass that ducks…\"", when: (s) => AT_STAGE(3)(s) && !(EEL_PLAN(s) && EEL_DUE(s) && EEL_HOURS(s)),
    steps: [ME("\"About the grass that ducks…\""), { scene: "q_freddie_when" }] },
  { text: "\"The book…\"", when: (s) => Q.done(s, ID) && s.day > (V(s, "q_freddie_fdone") || 0) && NF("q_freddie_after_told")(s),
    steps: [ME("\"The book…\""),
      FR(`"Finished! All of it." She looks pleased and then, for a second, not. "The new one starts with the crab under bungalow four. I never did him properly. He moved."`),
      FR(`"I've got your card on my wall. The real one. I mean the drawing of the drawing." She waves a hand. "You know what I mean."`, { when: F("q_freddie_waited") }),
      FR(`"I came in and looked up. I don't usually look up." A grin. "Habit. A new one."`, { when: NOT(F("q_freddie_waited")) }),
      { flag: "q_freddie_after_told" }, { talk: true, time: 1 }] },
  { text: "\"Your sketchbook…\"", when: AND(F("q_freddie_lapsed"), NF("q_freddie_lapsed_told")),
    steps: [ME("\"Your sketchbook…\""),
      FR(`"Oh, I've got it back. Mama found it in the kitchen and knew whose it was by the fish." Bright as ever. "The blank pages are still blank. Some things want to be found by somebody else, I think. Or later. Or never."`),
      N("She says it lightly. She doesn't open the book to the back."),
      { flag: "q_freddie_lapsed_told" }, { talk: true, time: 1 }] }
];
// Hinweise: je einmal, solange die Seite offen ist
const ON1 = AT_STAGE(1), ON2 = AT_STAGE(2), ON3 = AT_STAGE(3);
OPTS.hob = [
  { text: "\"Freddie Camara says you've seen a mermaid's doily.\"", when: (s) => ON1(s) && !NOTED("hob1")(s) && UP("hob")(s),
    steps: [ME("\"Freddie Camara says you've seen a mermaid's doily.\""),
      SAY("hob", `"The girl who swims in her jacket. She asked me twice and swam off both times before I got to the mermaids."`),
      SAY("hob", `"Mermaids knit, you know. Everyone knows that. Long winters, nothing on the radio. And what they knit, they lay out on the bottom to show off. I've seen one bigger than my kitchen table. Out by the harbor mouth, it was."`),
      SAY("hob", `"Then a kraken came along and sat on it. Polite about it, krakens." He sucks the cold pipe. "That's the forty percent. Now here's the sixty."`),
      N("He takes the pipe out of his mouth."),
      SAY("hob", `"It only shows on a morning flat as a plate, after a still night, with the water clear as gin. Any chop, any murk, and it's not there. I've looked a hundred mornings and seen it twice."`),
      SAY("hob", `"Ask old Odhran on the breakwater. He's sat there forty years and he's seen it, and he'll not tell it as well as me. And old Riis, up at the telescope on the Cliff Walk. He writes down every boat that so much as coughs."`),
      NOTE_("hob1"), NOTE_("hob_calm"), LEARN("hob_x_q_doily"),
      { talk: true, time: 3 }] },
  { text: "\"We looked by the breakwater. Nothing.\"", when: (s) => ON1(s) && (V(s, "q_freddie_miss1") || 0) >= 1 && NOTED("hob1")(s) && !NOTED("hob2")(s) && UP("hob")(s),
    steps: [ME("\"We looked off the breakwater. Nothing. And you said the harbor mouth.\""),
      SAY("hob", `"Did I." He takes the pipe out, looks at it, and doesn't put it back.`),
      SAY("hob", `"I said harbor mouth because there was a lad from the other boat standing behind you with his ears out, and his pots are by mine. It's off the end of the breakwater. Out past Odhran, somewhere. I never could find it twice."`),
      NOTE_("hob2"), { talk: true, time: 2 }] },
  { text: "\"Halvard's list has a red light off the Point, around four.\"", when: (s) => ON2(s) && NOTED("halv_red")(s) && !NOTED("hob_lamp")(s) && UP("hob")(s),
    steps: [ME("\"Halvard's list has a red light off the Point, around four in the morning. More than once.\""),
      SAY("hob", `"More than once? Every morning but Sundays for thirty years." He looks hurt. "That's my port lamp. Red on the left, green on the right. I go round the Point to my pots at four."`),
      SAY("hob", `"He's never put me in his book by name. Thirty years. I wave."`),
      NOTE_("hob_lamp"), LEARN("hob_x_q_port_lamp"), { talk: true, time: 2 }] },
  { text: "\"Senna says the grass under the buoy ducks when she swims at it.\"", when: (s) => ON3(s) && !NOTED("hob_shadow")(s) && UP("hob")(s),
    steps: [ME("\"Senna says there's grass under the red buoy that ducks when she swims at it.\""),
      SAY("hob", `"Course it does. She swims at it with the sun behind her, every morning at seven, like a woman going to war."`),
      SAY("hob", `"First thing my father told me in a boat: never let your shadow go over the water you're fishing. A fish sees a shadow and thinks gull, and it's gone. Sun in your face, lad. Always fish with the sun in your face."`),
      NOTE_("hob_shadow"), { talk: true, time: 2 }] }
];
OPTS.odhran = [
  { text: "\"Have you ever seen white rings on the bottom out here?\"", when: (s) => ON1(s) && !NOTED("odh1")(s) && UP("odhran")(s),
    steps: [ME("\"Have you ever seen white rings on the bottom out here? Like lace?\""),
      SAY("odhran", `"Ah, now." He pours you a tea before you can stop him. "Once. A morning like glass. I'd my line out and nothing on it, the way I like it."`),
      SAY("odhran", `"I was sat where I always sit, the very end, on the stool. Church tower right over my left shoulder, the way it always is when I'm sat right. And there, dead ahead, out past the tip of the rod, white rings on the sand, lace on lace. Like somebody had laid the good tablecloth out on the bottom for visitors. I nearly went in after it."`),
      SAY("odhran", `"Never saw it again. You'd want to ask the swimming lady with the stopwatch. She goes over that water every morning, counting. She'll have counted it."`),
      NOTE_("odh1"), LEARN("odhran_x_q_rings"),
      { talk: true, time: 3 }] }
];
OPTS.bess = [
  { text: "\"Freddie says your father saw a ghost in a red scarf.\"", when: (s) => ON2(s) && !NOTED("bess1")(s) && UP("bess")(s),
    steps: [ME("\"Freddie Camara says your father saw a ghost in a red scarf. In the water.\""),
      SAY("bess", `"He DID, dear, and nobody ever believed him but me. The night after the big blow, the summer I was courting. He was coming home along the breakwater at two in the morning..."`),
      SAY("constance", `"From the Mulligan."`),
      SAY("bess", `"...along the breakwater, Constance, at two in the morning, and there she was. In the water, not on it. A lady in a red scarf, floating, and she lifted her arm and waved at him. He waved back. He was a polite man."`),
      SAY("constance", `"He was a man who had been at the Mulligan since six."`),
      SAY("bess", `"He went straight up the Terraces and knocked up Mr. Riis to tell him, and Mr. Riis wrote it down. If it's written down, Constance, it happened."`),
      NOTE_("bess1"), NOTE_("const1"), LEARN("bess_x_q_ghost"),
      { talk: true, time: 3 }] }
];
OPTS.maud = [
  { text: "\"Do the terns ever dive out by the red buoy?\"", when: (s) => ON3(s) && !NOTED("maud1")(s) && UP("maud")(s),
    steps: [ME("\"Do the terns ever dive out by the red buoy?\""),
      N("Maud lowers her binoculars very slowly, as if you'd asked about a mutual friend."),
      SAY("maud", `"Every day." A whisper. "Behind the buoy, inside the reef. Only in the forenoon. Not before the nine o'clock bell, and never after noon. Something comes up off the bottom for them then, and they know it, and they come."`),
      SAY("maud", `"Thirty-four years I've written it in the count. Nobody's ever asked me why. I don't know why. The terns do."`),
      NOTE_("maud1"), LEARN("maud_x_q_terns"),
      { talk: true, time: 2 }] }
];
OPTS.hesper = [
  // O-208 (Spielgestalter „wie empfohlen“): 6 SC; die Karte bleibt ab dem Start der Quest dauerhaft in Hespers Sortiment, auch danach
  { text: "Ask about a map of the island.", hint: "Shop", when: (s) => Q.started(s, ID) && !HAS(MAP)(s) && SHOPS_OPEN(s) && UP("hesper")(s),
    steps: [ME("\"Do you sell a proper map of the island? One you can do bearings on?\""),
      SAY("hesper", `"Bearings! Oh, a proper one. Nobody asks for the proper one. They want the one with the sea serpent."`),
      SAY("hesper", `"This is the survey sheet, on a heavy rag paper that won't stretch when it's damp. Every rock is where the rock is. Every steeple is where the steeple is. Mr. Riis checked it with his own instruments and found two mistakes, and they were the printer's." She smooths it lovingly. "I'm sorry, I do go on. Six Smug Coins. It's a lot of very good paper."`),
      { choice: [
        OPT("Buy the map. (6 Smug Coins)", [{ coins: -6 }, { item: MAP }, { flag: "q_freddie_map_hesper" },
          SAY("hesper", `"Fold it along the old folds, please. It likes its old folds."`)], { when: (s) => (s.coins || 0) >= 6 }),
        OPT("\"I'll come back for it.\"", [SAY("hesper", `"Of course. It will be here. It's very patient, for paper."`)])
      ] }] }
];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
