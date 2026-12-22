<script>/* 71-q-livvie.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: LIVVIE — „Two Columns“ (QUESTS.md › Livvie; Rahmen 70-quests.js). Ein Brief von zu Hause: Livvies Mutter hat die
// Nachtschichten verloren, Danny lag zwei Nächte mit der Brust im Krankenhaus, die Miete ist zwei Monate im Rückstand, der Vermieter will
// 800 Bucks bis zu einem festen Stichtag (Entwurf: Monatsende, O-244). Das Geld muss mit der Fähre in zehn Tagen hinaus. Livvies Plan: aus der Spalte für nächstes Jahr. Rowan hilft
// ihr, beides zu retten. Kein Fehlschlag: das Geld geht immer hinaus, nur die Spalte zahlt den Rest. Die Rechnung und Livvies Blatt sind
// das geschlossene Modul STORY.columns (71-q-livvie-sheet.js). Szenen q_livvie_…, Flags/Vars q_livvie_…. KEIN Questlog, keine Toasts.
//
// WANN: Start Tag 24–52 an einem Fährtag (Mi 14:00–17:00 nach dem Unterricht, Sa 09:30–17:00) am Postfenster im Campus Store (Cati hat
//   dort an Fährtagen ab 09:30 Dienst). Fährtag des Endes: die erste Fähre mindestens zehn Tage später (Mi → Sa +10, Sa → Mi +11),
//   höchstens Tag 62 (Ausgangssperre ab 67, O-231). Nicht an Sperrtagen (BLOCK, auch Prüfungstage 47–49) für Start und Fährtag.
//   Livvie ist nie Wirtin des Visitors (Rahmen sperrt; NOT_HOST).
// ABLAUF
//   Start q_livvie_start: Livvie liest am Postfenster einen Brief und geht nicht weiter. „The column goes back to March. I've done the
//     sum. I'll do it.“ — „Have you got any work. Any at all. I'm not proud. I've not got room for proud.“ Cati nennt die Hürde (2 SC je
//     Buck, 100 Bucks je Kopf und Monat). Stufe 1, Kalender (Fährtag), STORY.columns.begin.
//   STUFE 1, die zehn Tage (mehr Wege als Zeit; jeder Weg kostet Gänge und Tageszeit):
//     Hinweise (Suchen ist Knobeln): Tomi („a hundred a head, a month, and they look at your face“ → fremde Namen; bietet seinen Platz an,
//     Rowan kann ablehnen), Cati (die Fährcrew tauscht 3 SC für 2 Bucks an der Gangway, ~150 Bucks je Fähre; Rowan muss es Livvie sagen,
//     sie steht dann jeden Fährmorgen an der Gangway), Dex (Sammler zahlen direkt an die Mutter: Rowans beste Karte; Livvies Probeblatt
//     → 25 Bucks + Preisschilder 50 SC), Gideon (1:1 ohne Grenze, „a small favor, later“; Rowan warnt sie oder lässt es zu →
//     Flag livvie_owes_gideon erst am Fährtag und nur, wenn die Rechnung seinen Tausch wirklich gebraucht hat; O-251: zuerst die Namen,
//     Gideon nur für den Rest, die Fährcrew tauscht auch bei offenem Gideon). Rowans Socke (30 Bucks), Rowans Name am Schalter (zuletzt; sein Monat ist dann weg, Dee merkt es).
//     Namen der Freunde: Tobias, Rana, Inya, Baylee, Nathan (ab Zuneigung Friendly; Tomi immer).
//     Geld: Schenken (jede Summe; „Yes. Thank you.“), Imara schiebt ihr die besseren Schichten zu (+10 SC am Tag), Aufträge (Tinka:
//     Etiketten für die Hutschachteln bis Samstag, 60 SC [NEU]; Campus Store: neuer Postkartensatz, braucht Imaras Unterschrift, 80 SC;
//     Dex: Preisschilder), Merricks Hutstock für Tinka (15 SC kaufen, 40 SC verkaufen; Waage und Nähmaschine OPEN O-238), Mamas Dose beim
//     Abendessen (q_livvie_tin; Namen in die Spalte, Freunde ab Friend bieten ihren Platz an), der Crystal Well (q_livvie_well: an Tomi
//     für sechzig geschehen lassen, Tomi den echten Preis abringen, selbst kaufen und zurückgeben → oben im Deck, über Dex aufs Festland).
//     Essen (q_livvie_ward): ohne Mama, Rafa oder zweimal „I made too much“ bis Questtag 5 fällt sie am Morgen des Questtags 6 am
//     Zeichentisch um (liegen der Tag oder der Folgetag auf Sperrtagen wie den Prüfungen 47–49: Questtag 7 oder 8, sonst gar nicht;
//     Camille, zwei verlorene Tage ohne Lohn, die der Spalte fehlen; Rana sagt es Rowan, q_livvie_faint, an einem der beiden Tage).
//     Lohn: ihr gewöhnlicher Terrassenlohn steckt im Zuwachs der Spalte (STORY.columns.base); in die Dose geht nur Imaras Aufschlag.
//     Brant (q_livvie_brant, die ersten zwei Werktage ab Questtag 3 bis 6, Terraces während Livvies Dienst): „Eight hundred. You call my games my way
//     till end of term. And you say thank you. Out loud.“ — „No.“ Rowan hält sich heraus oder fordert ihn nach der Charter (Lucas als
//     Zeuge; Einsatz Brants 800 gegen Rowans beste übrige Karte, ohne Karte hundert Coins). Gewinn: abends 21:00 zählt Gideon die 800 am
//     Tor der Rare Hall ab und schreibt den dritten Schuldschein (q_livvie_prize; Flag gideon_brant_iou3); Rowan gibt sie Livvie (oder
//     nicht): „It's both, a gift and a result. Thank you.“ Verlust: die Karte, später „You lost a card for me. That's going in the other
//     column as well.“ Ist Brant ausgehöhlt (brant_hollowed) oder nie werktags erreichbar: entfällt; verpasst Rowan ihn, hört er davon.
//     Duell-Deck: Quest-Fassung academy_brant_charter (academy/data/decks/figures/brant_charter.txt; Heroes und Chaorc-Kern wie „Pyre“:
//     Cannon Fodder, Corpse Cannibal, Pyre Grill Master, Rider Warg, dazu Town Guard, Chosen Sacrifice, Suspicious Monster, Harpyformer
//     Choir; O-246, Spielgestalter 18.12.2026 „wie empfohlen“, auf ~60 % für Rowan verstärkt: Brants Gold geht in Artifacts — 4 Pocket
//     Catapult, 4 Shield of Death, 3 Shield of Life, 2 Lifeforce Howitzer —, dazu 3 Pyraga, 2 Cavalry, 2 Skeleton Mage; 8 Summoning
//     Magic, 4 Occultism. Ohne Fireball/Friendly Fireballer, Ruin Mourner, Interception (braucht Destruction Magic) und ohne Potions: Brant
//     hat nichts, was aus dem Potion Deck zieht, und 3 Acid Vial waren über der Grenze von 2). Matchup CPU gegen CPU gegen Rowans Startdeck
//     (academy_rowan, PP_TRAIN-Eval, horizon 2, 4000 ms/24 Pulls, Messung 18.12.2026): alte Charter-Fassung Rowan 24 von 25 (96 %);
//     neue Fassung Rowan 75 von 120 (62,5 %; Brant gepinnt 49 von 80, Rowan gepinnt 26 von 40). Ziel ~60 % (O-246). Bibel-„Pyre“ unverändert.
//   STICHTAG: Der Vermieter will das Geld bis Fährtag + 3 (als Datum genannt, DUE); die nächste Fähre käme zu spät (OPEN O-244).
//   ENDE q_livvie_end (Fährtag 07:00–09:20, Postschalter am Hafen): STORY.columns.settle, die Postanweisungen gehen hinaus; beide Spalten;
//     Livvie schreibt der Mutter den ersten wahren Brief und liest Rowan den ersten Satz vor (livvie_9). Andenken „Livvie's Receipt“
//     (Einlieferungsschein von Rowans Postanweisung oder Kassenbon des Hafenschalters, Bleistiftkarte hinten). QUEST.finish (Skill „Earned“).
//     Verpasst: am Morgen danach rechnet das Modul ab; Option „Did the boat go all right?“ holt das Ende nach (q_livvie_after); fragt Rowan
//     sieben Tage nicht, endet die Quest still als geschafft (q_livvie_owed), der Schein wartet auf die Frage.
// FOLGEN: Post (Carols Dank mit Dannys Zeichnung, zwei Fähren später, wenn Rowan beigetragen hat; Dees nächster Brief merkt den leeren
//   Monat über STORY.post.deeExtra, wenn Rowans Name gebraucht wurde und er Dee schon Geld geschickt hat). Flags livvie_owes_gideon,
//   livvie_sold_well, livvie_well_top, livvie_fainted, livvie_fainted_quest (O-239: höchstens eine Ohnmacht je Lauf; liest livvie_fainted_d23 für „again“), gideon_brant_iou3; Spalte STORY.columns.year/taken/back für „Nine Thousand“.
// GELESEN: met_*, <id>_hollowed, memories_back_<id>, brant_hollowed, s.post (room, homeTo), STORY.livvieWork.terrOn, STORY.trade.spare,
//   KNOWS livvie_2/livvie_6/dee_*, Zuneigung (BOND).
// NEUE FLAGS: q_livvie_names, q_livvie_tomi_asked, q_livvie_tomi_kept, q_livvie_crew_hint, q_livvie_crew_told, q_livvie_dex_hint,
//   q_livvie_dex_card, q_livvie_proof, q_livvie_tags, q_livvie_gid_offer, q_livvie_gid_told, q_livvie_warned, q_livvie_sock, q_livvie_gave,
//   q_livvie_imara, q_livvie_cards_asked, q_livvie_cards_signed, q_livvie_cards_done, q_livvie_labels_asked, q_livvie_labels_done,
//   q_livvie_merrick_hint, q_livvie_hatstand, q_livvie_hatstand_sold, q_livvie_mama, q_livvie_tin_done, q_livvie_tin_seen, q_livvie_rafa,
//   q_livvie_well_done, q_livvie_brant_done, q_livvie_won, q_livvie_lost, q_livvie_lost_said, q_livvie_brant_heard, q_livvie_prize,
//   q_livvie_prize_given, q_livvie_ward_seen, q_livvie_faint_told, q_livvie_true, q_livvie_ended, q_livvie_owed, q_livvie_ask_<id>,
//   q_livvie_home_sent; Vars q_livvie_d0, q_livvie_ferry, q_livvie_mama_day, q_livvie_faint_day, q_livvie_fedn, q_livvie_fedday,
//   q_livvie_labels_due, q_livvie_labels_drawn, q_livvie_imara_day, q_livvie_paid_to, q_livvie_brant_day, q_livvie_payday,
//   q_livvie_ante_card, q_livvie_ante_rar, q_livvie_no_<id>, q_livvie_stayed_day, q_livvie_quiet_seen (O-250).
// NEUE FAKTEN: data/knowledge/k85-q-livvie.json. NEUER GEGENSTAND: „Livvie's Receipt“ (sprites-items.js).
// NEU AUF DER KARTE (71-q-livvie-sheet.js): Tinkas Hutschachteln, Mamas Blechdose, der Postkartenständer im Campus Store.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, Q = STORY.quest, C = STORY.columns;
const ID = "livvie";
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
const LI = (t, o) => SAY("livvie", t, o);
const CA = (t, o) => SAY("cati", t, o);
const TO = (t, o) => SAY("tomi", t, o);
const GI = (t, o) => SAY("gideon", t, o);
const BR = (t, o) => SAY("brant", t, o);
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const MIN = (h, m) => h * 60 + (m || 0);
const NOT_HOST = (id) => (s) => { try { return !!(s.flags || {})["memories_back_" + id]
  || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id) => (s) => !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s);
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const BONDN = (s, id) => { try { return BOND(s, id); } catch (e) { return 1; } };
const KN = (k) => (s) => KNOWS(s, k);
// Nathans Charter-Weg (71-q-nathan.js): Rowan spielte selbst gegen Brant (gewonnen/verloren) bzw. saß auf Nathans Bank
const CH_WON = AND(F("q_nathan_rowan_plays"), F("q_nathan_won")), CH_LOST = AND(F("q_nathan_rowan_plays"), F("q_nathan_lost")), CH_BENCH = AND(F("q_nathan_nathan_plays"), OR(F("q_nathan_won"), F("q_nathan_lost")));
const RECEIPT = "Livvie's Receipt";
const DAYS_ = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1), 2 = Mittwoch, 5 = Samstag
const DAYNAME = (d) => DAYS_[DOW(d)];
const WHEN = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : DAYNAME(d);
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
// Kalender (Bibel calendar.TERMS: Tag 1 = Montag, 1. September): Stichtag des Vermieters = Fährtag + 3 (die Post braucht drüben noch
// ein, zwei Tage; die nächste Fähre käme zu spät). Statt „Monatsende“ (OPEN O-244: die Starttage 24–52 lassen kein festes Monatsende zu).
const ORDS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth",
  "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth", "twenty-first", "twenty-second", "twenty-third",
  "twenty-fourth", "twenty-fifth", "twenty-sixth", "twenty-seventh", "twenty-eighth", "twenty-ninth", "thirtieth", "thirty-first"];
const MONTHS_ = [["September", 30], ["October", 31], ["November", 30], ["December", 31]];
const CAL = (d) => { let n = d; for (const [m, len] of MONTHS_) { if (n <= len) return [m, n]; n -= len; } return ["December", 31]; };
const DUE_DAY = (s) => FERRY(s) + 3;
const DUE = (s) => { const [m, n] = CAL(DUE_DAY(s)); return "the " + ORDS[n] + " of " + m; };
const DUE_SHORT = (s) => "the " + ORDS[CAL(DUE_DAY(s))[1]];
const ME_NAME = (s) => { try { return PNAME(s); } catch (e) { return "Rowan"; } };
const n0 = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ═══════════════ Tage ═══════════════
// Sperrtage wie in 71-q-gideon.js (Bibel-Kalender: the bang 26, crater morning 27 …) und die Prüfungstage 47–49 (midterms_1)
const BLOCK = new Set([12, 19, 20, 23, 26, 27, 47, 48, 49]);
const FERRYDAY = (d) => DOW(d) === 2 || DOW(d) === 5;
const FERRY_OF = (d) => { let x = d + 10; while (!FERRYDAY(x)) x++; return x; };
const LAST_FERRY = 62;
const START_WIN = (s) => DOW(s.day) === 2 ? s.minutes >= MIN(14) && s.minutes < MIN(17) : DOW(s.day) === 5 ? s.minutes >= MIN(9, 30) && s.minutes < MIN(17) : false;
const START_OK = (s) => s.day >= 24 && s.day <= 52 && FERRYDAY(s.day) && !BLOCK.has(s.day) && !BLOCK.has(FERRY_OF(s.day))
  && FERRY_OF(s.day) <= LAST_FERRY && UP(ID)(s);
const D0 = (s) => V(s, "q_livvie_d0") || C.d0(s) || s.day;
const FERRY = (s) => V(s, "q_livvie_ferry") || C.ferry(s) || 0;
const QDAY = (s) => s.day - D0(s) + 1;                            // Questtag (Starttag = 1)
const TEN = (s) => AT_STAGE(1)(s) && s.day <= FERRY(s);            // die zehn Tage (bis zum Fährmorgen)
const OPEN_ = (s) => TEN(s) && !(s.day === FERRY(s) && s.minutes >= MIN(9, 30));
// Brant: die ersten zwei Werktage ab Questtag 3 (bis Questtag 6), nicht an Sperrtagen und nicht auf Livvies Krankenstation
// (Lucas Brennan ist werktags Floor Judge auf den Terraces). Start Samstag: Questtag 3 und 4 wie im Entwurf; Start Mittwoch:
// Freitag und Montag. Ohne Ausweichen fiel Brant bei Start Tag 24/45 (Freitag gesperrt) ganz aus (O-248).
const BRANT_DAYS = (s) => { const f = FAINT_DAY(s);
  return [2, 3, 4, 5].map(k => D0(s) + k).filter(d => DOW(d) <= 4 && !BLOCK.has(d) && !(f && (d === f || d === f + 1))).slice(0, 2); };
const BRANT_OK = (s) => !(s.flags || {}).brant_hollowed && UP("brant")(s);
// Mamas Dose: frühestens am Tag nach der Bitte, nicht an Abenden mit eigenem Programm in den Commons (Bibel-Kalender) und nicht an
// Livvies Tagen auf der Krankenstation
const NO_TIN = new Set([26, 36, 42, 44, 54, 55]);
const FAINT_DAY = (s) => V(s, "q_livvie_faint_day") || 0;
const IN_WARD = (s) => !!FAINT_DAY(s) && (s.day === FAINT_DAY(s) || s.day === FAINT_DAY(s) + 1);
const TIN_DAY = (s, from) => { let d = from; while (NO_TIN.has(d) || BLOCK.has(d) || (FAINT_DAY(s) && (d === FAINT_DAY(s) || d === FAINT_DAY(s) + 1))) d++; return d; };
// derselbe Tag, aber vor dem Fährtag; gibt es keinen freien, der letzte Abend vor der Fähre, an dem sie nicht auf Station ist (null: keiner)
const TIN_PICK = (s, from) => { const d = TIN_DAY(s, from); if (d < FERRY(s)) return d;
  for (let x = FERRY(s) - 1; x >= from; x--) if (!(FAINT_DAY(s) && (x === FAINT_DAY(s) || x === FAINT_DAY(s) + 1))) return x; return null; };
// Essen: versorgt, wenn Mama oder Rafa es übernehmen oder Rowan an zwei Tagen „I made too much“ gesagt hat
const FAINT_OK = (s, d) => d >= D0(s) + 5 && d <= D0(s) + 7 && !BLOCK.has(d) && !BLOCK.has(d + 1) && d + 1 < FERRY(s);
const FED = (s) => F("q_livvie_mama")(s) || F("q_livvie_rafa")(s) || (V(s, "q_livvie_fedn") || 0) >= 2;
// Rowans beste Karte (wie 71-q-nathan.js): höchste Seltenheit (nie Common) unter den ÜBRIGEN Kopien, nie eine aus seinen Decks
const RORD = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const RLAB = { uncommon: "Uncommon", rare: "Rare", prismatic: "Prismatic", super: "Super Rare", storm: "Storm Rare", spectral: "Spectral", stained: "Stained Rare", umbra: "Umbra" };
const BUCKS_OF = { uncommon: 8, rare: 20, prismatic: 35, super: 50, storm: 60, spectral: 80, stained: 100, umbra: 120 };   // Dex' Käufer, nach Provision
const SPARE = (s, c) => { try { return (STORY.trade && STORY.trade.spare) ? STORY.trade.spare(s, c).by || {} : {}; } catch (e) { return {}; } };
const BEST = (s) => { let b = null;
  for (const c of Object.keys(s.owned || {})) for (const [r, n] of Object.entries(SPARE(s, c))) {
    const k = RORD.indexOf(r); if (!n || k < 1) continue; if (!b || k > b[2] || (k === b[2] && c < b[0])) b = [c, r, k]; }
  return b; };
const TAKE_CARD = (s, c, r) => { if (!(c && s.owned && s.owned[c] && (SPARE(s, c)[r] || 0) > 0)) return false;
  const o = s.owned[c]; o[r] = Math.max(0, (o[r] || 0) - 1); if (!o[r]) delete o[r]; if (!Object.keys(o).length) delete s.owned[c];
  s.collection = s.collection || {}; s.collection[c] = Math.max(0, (s.collection[c] || 0) - 1); if (!s.collection[c]) delete s.collection[c]; return true; };
const ANTE = (s) => { const c = V(s, "q_livvie_ante_card"), r = V(s, "q_livvie_ante_rar"); return c ? "your " + (RLAB[r] || "Rare") + " " + c : "a hundred of your coins"; };
const PAY_ANTE = { run: (s) => { const c = V(s, "q_livvie_ante_card"), r = V(s, "q_livvie_ante_rar");
  if (!TAKE_CARD(s, c, r)) s.coins = Math.max(0, (s.coins || 0) - 100); }, _h: ["q_livvie_ante"] };
const CAN_ANTE = (s) => !!BEST(s) || (s.coins || 0) >= 100;
const RANKNAME = (s) => { const n = s && s.vars && s.vars.ladder; if (!n) return "Wildcard"; if (n < 100) return cap(WORDS(n));
  const r = n - 100; return "One-" + (r === 0 ? "Hundred" : r < 10 ? "Oh-" + cap(WORDS(r)) : cap(WORDS(r))); };
// Hat Rowan selbst etwas beigetragen (für Carols Brief)?
const GAVE = (s) => F("q_livvie_sock")(s) || F("q_livvie_gave")(s) || F("q_livvie_prize_given")(s) || F("livvie_well_top")(s) || C.rowanUsed(s) > 0;

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "Two Columns",
  start: "q_livvie_start",
  window: START_OK,
  cheat: (s) => {
    if (s.day < 24) s.day = 24;
    while (!START_OK(s) && s.day < 52) s.day++;
    s.minutes = DOW(s.day) === 5 ? MIN(10) : MIN(14, 20);
    s.flags = s.flags || {}; s.flags.met_livvie = true; s.flags.met_cati = true;
  }
});

// ═══════════════ Start (Postfenster im Campus Store) ═══════════════
scene("q_livvie_start", {
  background: "campus_store", endAt: "@stay",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_livvie_d0", (s) => s.day), SET("q_livvie_ferry", (s) => FERRY_OF(s.day)), SET("q_livvie_paid_to", (s) => s.day),
    C.begin((s) => FERRY_OF(s.day)),
    { show: ["livvie", "cati"] },
    N("The post window at the back of the Campus Store has a queue of one, and the one isn't moving. Livvie is standing at the brass grille with a letter open in both hands. She reads it to the end and then starts again from the top, the way she checks a sum."),
    CA(`"Next, please," Cati says, very quietly, to nobody in particular. Then she sees you over Livvie's shoulder and shakes her head, once. Not yet.`),
    N("Livvie folds the letter in three, along the creases it came with, and puts it in the pocket of her cardigan. Then she takes it out again."),
    { choice: [
      OPT(`"Livvie? What's happened?"`, []),
      OPT(`"Bad news from home?"`, []),
      OPT("Wait until she turns round.", [N("You wait. Cati sorts a stack of postcards that doesn't need sorting. After a while Livvie turns round, and isn't surprised to find you there.")])
    ] },
    LI(`"Mom's lost her nights." Quick and flat, like a figure read off a slip. "The care home's cut the night shifts. And Danny was in hospital two nights with his chest. He's home. He's fine. He's nine; he says the hospital did good toast."`),
    LI((s) => `"Rent's two months behind. The landlord wants eight hundred Bucks by ${DUE(s)}, or the house goes." She looks at the letter without opening it. "She didn't ask. She'd never ask. She wrote it like it was the weather."`),
    CA((s) => `"The boat on ${DAYNAME(FERRY(s))} week," Cati says. "That's the last one that gets anything over there before ${DUE_SHORT(s)}. The one after lands the day the landlord knocks."`),
    { when: KN("livvie_2"), ...LI(`"I've a column for next year. You know about next year."`) },
    { when: NOT(KN("livvie_2")), ...LI(`"I've a column. It's for next year. I'm here on one year, and the second one I pay for myself. That's the deal."`) },
    LI(`"The column goes back to March. I've done the sum. I'll do it."`),
    N("She says it the way you'd say the ferry's on time. She has a pencil in her hand; you don't think she knows she took it out."),
    LI(`"Have you got any work. Any at all." She doesn't lift it at the end; it isn't a question. "I'm not proud. I've not got room for proud."`),
    { choice: [
      OPT(`"I'll find you work."`, [LI(`"Thanks. Anything with a number on it."`)]),
      OPT(`"Let me help with the money."`, [LI(`"Yes. Thank you." No fuss at all; she just says it. "Work's better, though. Work's still there next week."`)]),
      OPT(`"Is there anything else? Not money."`, [LI(`"Not at a window." A look, down, then back. "Later, maybe."`)])
    ] },
    CA(`"Can I say the other thing, Livvie? Because somebody should say it before you do the sum again."`),
    CA(`"Island coins going out: two a Buck, and a hundred Bucks a head a month. Academy rule, not mine. I'd round it for you if rounding helped."`),
    LI(`"I know the rule." She puts the pencil behind her ear. "Eight hundred Bucks is sixteen hundred coins and eight months of the window. I've got ten days."`),
    LI(`"The sum's fine. It's the door that's narrow."`),
    { think: "Eight hundred Bucks. Ten days. A door a hundred wide. Somebody on this island knows a way round it. People send money home every week." },
    N("She takes a plain sheet off the clipboard and writes her answer home standing up, quick and cheerful, two minutes, done. You can read it upside down. FOOD'S GOOD. GOT WORK. TELL DANNY THE TOAST HERE IS NO MATCH FOR THE HOSPITAL'S. XX"),
    LI(`"It's all true," she says, before you've said anything, and pushes it through the grille.`),
    LI((s) => `"I'm on the Terraces till ${DOW(s.day) === 5 ? "five" : "six"}. Find me if you find anything. Work first."`),
    N("The door of the Campus Store sticks. She shoulders it open and is gone."),
    { exit: "livvie" },
    LEARN("livvie_6", "livvie_2", "livvie_x_q_letter"),
    TELL(ID, "rowan_x_q_livvie_letter"),
    NOTE(ID, "A letter from home: her mom lost her night shifts, Danny was in hospital, and the landlord wants eight hundred Bucks inside a fortnight. \"The column goes back to March. I've done the sum. I'll do it.\""),
    NOTE("cati", "Said the rule out loud for Livvie at the window: two coins a Buck going out, a hundred Bucks a head a month."),
    { time: 15 }
  ]
});

// ═══════════════ Das Blatt ansehen ═══════════════
scene("q_livvie_sheet", {
  steps: [
    { when: NF("q_livvie_sheet_seen"), ...N("Livvie takes a sheet out of her cardigan pocket, folded small: the one from the inside of her wardrobe door, copied out. Two columns, a pencil line down the middle, and along the bottom a strip of names.") },
    { when: F("q_livvie_sheet_seen"), ...N("She unfolds the sheet on her knee without being asked twice.") },
    { fx: async (C0, S0) => C.open(S0) },
    { flag: "q_livvie_sheet_seen" },
    LEARN("livvie_x_q_kind_column"),
    { when: (s) => !!C.result(s), ...LI(`"Both columns. That's the whole of it. I don't keep a third."`) },
    { when: (s) => !C.result(s), ...LI((s) => C.short(s) > 0 ? `"That's today. Today's not the boat."` : `"That's today. If today was the boat, next year'd be safe. Today's not the boat."`) },
    { talk: true, time: 2 }
  ]
});

// ═══════════════ Brant und die Rolle (Terraces) ═══════════════
const BRANT_IN = [MET("brant", "Brant Kessler")];
scene("q_livvie_brant", {
  background: "duel_terraces", endAt: "@stay",
  steps: [
    { show: ["livvie", "brant"] },
    ...BRANT_IN,
    N("Livvie has the unranked tables at the bottom of the Terraces: the whistle on a string, the scoresheets weighed down with a stone. Three games going, one finishing."),
    N("Brant Kessler comes down the steps two at a time, with a paper roll of coins in his fist, and stops at her table. He drops the roll on the scoresheet. It lands heavy."),
    BR(`"Eight hundred." Loud enough for three tables. "You call my games my way till end of term. And you say thank you. Out loud."`),
    N("Every table within hearing has stopped pretending not to listen."),
    N("Livvie looks at the roll. Then she puts two fingers on it and slides it back across the table to him, exactly as far as it came."),
    LI(`"No."`),
    N("That's all. She picks up her whistle."),
    BR(`"Relax, it's a joke." He laughs a beat early. Nobody joins in. He doesn't pick up the roll.`),
    { think: "Exactly the sum. Thrown on her table in front of everybody, so they'd all watch her pick it up." },
    { run: (s) => { const b = BEST(s); s.vars = s.vars || {}; s.vars.q_livvie_ante_card = b ? b[0] : null; s.vars.q_livvie_ante_rar = b ? b[1] : null; } },
    { flag: "q_livvie_brant_done" }, SET("q_livvie_brant_day", (s) => s.day),
    { choice: [
      OPT("Stay out of it.", [
        N("Brant scoops the roll up, grinning, and goes back up the steps. Livvie blows for the next game. Her hand doesn't shake at all."),
        { exit: "brant" },
        N("It's only later, at the end of her shift, that she goes quiet, and stays quiet."),
        SET("q_livvie_stayed_day", (s) => s.day),
        NOTE(ID, "Pushed Brant's roll of eight hundred back across the table in front of everyone: \"No.\" Nothing else."),
        { time: 10 }, { end: true } ]),
      OPT(`"Brant Kessler. I challenge you under the Charter."`, [], { when: CAN_ANTE })
    ] },
    N("Out loud, by name, the way they said it at Orientation. The tables go from listening to watching."),
    { show: "lucas" },
    SAY("lucas", `"That's a Charter challenge, then." Lucas Brennan has come down from the floor judge's stool with his clipboard against his chest. "Said out loud, by name. It wants a witness. Miss Thana can't be one; she's a party." He clears his throat. "So it's me. No rush."`),
    MET("lucas", "Lucas Brennan"),
    N((s) => "The Charter wants the ante said, too: his eight hundred, against " + ANTE(s) + "."),
    // Stand Rowan (oder Nathan mit Rowan auf der Bank) schon einmal unter dem Charter gegen ihn (71-q-nathan.js)?
    BR((s) => `${CH_WON(s) ? `"You again." For once the laugh doesn't come early. It doesn't come at all.` : CH_LOST(s) ? `"${RANKNAME(s)}. Again." He holds his hand out, palm up, as if he could wait for it. "You like giving me things."`
      : CH_BENCH(s) ? `"Whisper's bench-warmer." He looks at the crowd, not at you. "Standing up all by yourself."` : `"${RANKNAME(s)}." He looks past you, at who's watching, and only then at you.`} ${V(s, "q_livvie_ante_card") ? `"That ${V(s, "q_livvie_ante_card")}. I'll borrow that."` : `"Coins, then. A hundred. Commons always pays in coins."`}${CH_WON(s) ? " He sits." : " The early laugh."} "Fine. Sit down."`),
    LI(`"I'll not take his money." Quietly, to you, while Brant shuffles. Then she looks at the roll on the table, and at you. "If you win it, it's not his. Prize money's not a gift. It's a result."`),
    { duel: "q_livvie_charter", arena: "dueltisch", opponent: "brant", opponentName: "Brant Kessler", deckId: "brant_charter", mustWin: false,
      onWin: [{ show: ["livvie", "brant"], for: 4 }, { flag: "q_livvie_won" }, SET("q_livvie_payday", (s) => s.day),
        N("Nobody cheers. The tables simply go back to being noisy, one after another, as if somebody had opened a window. Brant picks up the roll and weighs it in his hand, and up close it turns out to be mostly paper."),
        BR(`"You'll have it tonight." Not to you; to the table. "Rare Hall. Nine o'clock."`),
        N("He goes up the steps one at a time."),
        { exit: "brant" },
        AFF(ID, 2, "Played him for it"),
        NOTE(ID, "Watched you win the Charter Duel against Brant for his eight hundred. \"Prize money's not a gift. It's a result.\"")],
      onLose: [{ show: ["livvie", "brant"], for: 3 }, { flag: "q_livvie_lost" }, PAY_ANTE,
        N((s) => "He finishes it the way he does everything, with more on the table than anybody needs. The Charter was said out loud, so you lay down " + ANTE(s) + ", next to the roll. He pockets both without counting either."),
        BR(`"Pleasure, Commons." He is already looking at the next table.`),
        { exit: "brant" },
        { show: "livvie" },
        N("Livvie says nothing at all. She blows for the next game."),
        AFF(ID, 1, "Played him for it anyway"),
        NOTE(ID, "Watched you lose a Charter Duel to Brant on her account. Said nothing at the table.")] },
    { time: 25 }
  ]
});

// ═══════════════ Am Abend: Gideon zahlt Brants 800 (Rare Hall) ═══════════════
const PAY_OPEN = (s) => F("q_livvie_won")(s) && NF("q_livvie_prize")(s);
scene("q_livvie_prize", {
  steps: [
    { when: NOT(UP("gideon")), jump: "lucas" },
    { show: "gideon" },
    N((s) => s.location === "rare_lobby" || s.location === "main_gate" ? (s.minutes < MIN(21) ? "A few minutes before nine" : "At nine") + " the door of Rare Hall opens, and it isn't Brant who comes out. It's Gideon Pryce, gloves on, with a small cloth bag that clinks when he sets it down on the low wall by the steps."
      : "Gideon Pryce has a small cloth bag in his gloved hand, and he sets it down between you without being asked what it is."),
    GI(`"Mr. Kessler sends his regrets. He sends them through me. He has nothing else to send."`),
    N("He counts it out without a word: eight hundred, in stacks of fifty, onto your palms and then into your pockets. He doesn't hurry, and he doesn't miscount."),
    N("Then he takes a slip from his notebook, writes three lines on it in his small upright hand, and puts it back between two others exactly like it."),
    GI(`"Three." He closes the notebook. "Good night, Mr. Vance."`),
    { exit: "gideon" },
    { flag: "gideon_brant_iou3" },
    LEARN("gideon_x_q_brant_iou"),
    NOTE("gideon", "Counted Brant's eight hundred into your hands at the Rare Hall gate and wrote a third IOU in Brant's name. \"He has nothing else to send.\""),
    { jump: "done" },
    { label: "lucas" },
    { show: "lucas" },
    N((s) => (s.location === "rare_lobby" || s.location === "main_gate") && V(s, "q_livvie_payday") === s.day && s.minutes >= MIN(20, 45)
      ? (s.minutes < MIN(21) ? "A few minutes before nine" : "At nine") + " Lucas Brennan comes out of Rare Hall with a thick envelope held in both hands, as if it might go off."
      : "Lucas Brennan takes a thick envelope out from under his clipboard and holds it in both hands, as if it might go off."),
    SAY("lucas", `"Mr. Kessler borrowed it from somebody. I didn't ask who." He holds it out. "The Charter's the Charter. Here."`),
    { exit: "lucas" },
    { label: "done" },
    { run: (s) => { s.coins = (s.coins || 0) + 800; } },
    { flag: "q_livvie_prize" },
    { think: "Eight hundred coins. Mine, by the Charter. It was never going to be mine." },
    { time: 10 }
  ]
});

// ═══════════════ Mamas Dose (Abendessen in Mama's Kitchen) ═══════════════
// Wer gibt: Commons-Bewohner, die nicht ausgehöhlt sind und Rowan oder Livvie kennen; Betrag nach Zuneigung zu Rowan; Mama gibt fünfzig.
// Wer ab Friend (zu Rowan) ist und noch keinen Platz am Schalter angeboten hat, bietet ihn an.
const TIN_FOLK = ["nathan", "baylee", "rana", "inya", "tomi", "tobias", "maisie", "fiona", "hedda", "trixie", "ed", "sammy", "viktor", "dmitri", "leona", "freya"];
const LIVVIE_ROOM = new Set(["rana", "inya"]);
const SLOT_FOLK = ["nathan", "baylee", "rana", "inya", "tobias"];
const tinGivers = (s) => TIN_FOLK.filter(id => UP(id)(s) && (MET_(id)(s) || LIVVIE_ROOM.has(id)) && (BONDN(s, id) >= 1 || LIVVIE_ROOM.has(id)));
const tinSum = (s) => 50 + tinGivers(s).reduce((a, id) => a + 5 + 5 * Math.max(1, BONDN(s, id)), 0);
const tinSlots = (s) => SLOT_FOLK.filter(id => UP(id)(s) && BONDN(s, id) >= 2 && !C.hasSlot(s, id) && tinGivers(s).indexOf(id) >= 0);
const NM = (id) => C.nameOf(null, id);
const TIN_RUN = { run: (s) => {
  if ((s.flags || {}).q_livvie_tin_done) return;
  const g = tinGivers(s);
  C.gift(50, "Mama", "fifty coins in the tin first, before anybody else").run(s);
  for (const id of g) C.gift(5 + 5 * Math.max(1, BONDN(s, id)), NM(id), WORDS(5 + 5 * Math.max(1, BONDN(s, id))) + " coins in Mama's tin").run(s);
  for (const id of tinSlots(s)) { C.slot(id).run(s); C.kind(NM(id), "their name at the harbor counter, offered over dinner").run(s); }
  C.set("tin").run(s); s.flags.q_livvie_tin_done = true; }, _h: ["q_livvie_tin"] };
const TIN_OPEN = (s) => TEN(s) && F("q_livvie_mama")(s) && NF("q_livvie_tin_done")(s) && V(s, "q_livvie_mama_day") === s.day
  && s.minutes >= MIN(18) && s.minutes < MIN(19, 45) && UP("odalys")(s);
scene("q_livvie_tin", {
  background: "commons_kitchen", endAt: "commons_kitchen",
  steps: [
    { show: ["odalys", "livvie"] },
    N((s) => "Dinner at six, and the long table is full: elbows, plates, " + (UP("nathan")(s) ? "Nathan" : "somebody") + " explaining something with a fork. Livvie comes in last from her shift and sits at the end of the bench with her pencil still behind her ear."),
    N("When the plates are clean Mama puts an old biscuit tin on the table, a slot cut in the lid with a knife, and pushes it toward the nearest elbow. She doesn't make a speech. She goes back to the stove and starts singing at the pans."),
    N((s) => { const g = tinGivers(s).map(NM); return g.length ? "The tin goes down the table. Nobody says what it's for; everybody knows. " + (g.length > 2 ? g.slice(0, -1).join(", ") + " and " + g[g.length - 1] : g.join(" and ")) + ": coins in, and pass it on. Somebody puts in a button by mistake and takes it back out." : "The tin goes down the table, and the table is thin tonight. It comes back light. Mama looks at it and puts in fifty of her own, without hurrying, before it reaches the end."; }),
    { choice: [
      OPT("Put in twenty coins as it passes.", [{ run: (s) => { s.coins -= 20; } }, C.gift(20, ME_NAME, "twenty coins in Mama's tin"), { flag: "q_livvie_gave" }], { when: (s) => (s.coins || 0) >= 20 }),
      OPT("Pass it on. You've done your part.", [])
    ] },
    N("At the end of the bench the tin stops in front of Livvie. She looks at it for a while. Then she takes out the sheet from her cardigan pocket and, one by one, writes every name down."),
    { when: (s) => tinSlots(s).length > 0, ...N((s) => { const L = tinSlots(s).map(NM); return (L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L[0]) + ", passing the salt, without looking up: \"Put my name down at the counter as well.\" She writes " + (L.length > 1 ? "those" : "that") + " in the other column."; }) },
    LI((s) => `"Thank you." To the whole table, once, plain. Nobody claps.${UP("nathan")(s) && UP("baylee")(s) && tinGivers(s).indexOf("nathan") >= 0 && tinGivers(s).indexOf("baylee") >= 0 ? " Nathan starts to and Baylee puts a hand on his arm." : ""}`),
    SAY("odalys", `"Eat," Mama says, and puts a second plate in front of her. "Now you have nothing to count. Eat."`),
    TIN_RUN,
    { flag: "q_livvie_tin_seen" },
    AFF(ID, 2, "Mama's tin"),
    AFF("odalys", 1, "Asked me for the tin"),
    LEARN("livvie_x_q_tin"),
    NOTE(ID, "Took Mama's tin in front of the whole table, because nobody made a show of it, and wrote every name down. \"Thank you.\""),
    { time: 45 }
  ]
});

// ═══════════════ Stimmungen: Crystal Well, Brant gehört, Karte verloren, Dose verpasst ═══════════════
// Einmalige Stimmungen setzen ihr Erledigt-Flag selbst; damit die Hülle (99-talk-route.js) danach nicht noch die gewohnte Stufen-Szene
// spielt, gilt eine Stimmung im selben Gespräch weiter. „Dasselbe Gespräch“ = dieselbe Gesprächsabrechnung ix (playTalk in _tail.html);
// nur flüchtig im Fenster gemerkt, nie im Spielstand.
const TALK_NOW = () => { try { return typeof ix !== "undefined" ? ix : null; } catch (e) { return null; } };
const MOOD_MARK = (k) => ({ run: () => { if (typeof window !== "undefined") window.__ppLivvieMood = { k, ix: TALK_NOW() }; } });
const MOOD_NOW = (k) => () => { const m = typeof window !== "undefined" ? window.__ppLivvieMood : null, t = TALK_NOW();
  return !!(m && t && m.k === k && m.ix === t); };
const WELL_DUE = (s) => TEN(s) && QDAY(s) >= 4 && NF("q_livvie_well_done")(s) && !IN_WARD(s) && s.day < FERRY(s);
scene("q_livvie_well", {
  steps: [
    { show: "livvie" }, MOOD_MARK("well"),
    LI(`"Quick thing." She has a card in her hand, in a sleeve, and she isn't looking at it. "I'm selling the Crystal Well. Tomi'll give me sixty. He says it's worth a hundred and ten, and he hasn't got a hundred and ten, and he's not lying about either."`),
    LI((s) => `"It's the best card in the deck. It's sixty coins. It's ${FERRY(s) - s.day === 1 ? "one day" : WORDS(Math.max(1, FERRY(s) - s.day)) + " days"}." She says them like three lines in a column.`),
    { choice: [
      OPT(`"It's your card."`, [
        LI(`"It is."`), N("She puts the card back in her pocket, to take to Tomi the minute you're done, before she can change her mind. She never says how it went; the sheet says it later, in pencil: CRYSTAL WELL, 60."),
        C.earn(60), { flag: "livvie_sold_well" } ]),
      OPT(`"Let's go and find Tomi. Sixty isn't the price."`, [
        { show: "tomi" },
        N("Tomi is where Tomi always is, with the binder open on his knee. He sees the two of you coming and shuts it."),
        TO(`"Wildcard. You're bad for business." He looks at the card in Livvie's hand and then at the ledger, and for once doesn't open it. "A hundred and ten. That's the price; it was always the price. Fifty of it's my gran's, and it goes back to my gran when I sell it on."`),
        LI(`"That's not sixty."`), TO(`"No. Sixty was what was in my pocket. A hundred and ten is what's in my book."`),
        C.earn(110), { flag: "livvie_sold_well" }, AFF("tomi", 1, "Paid her the book price"),
        { exit: "tomi" } ], { when: UP("tomi") }),
      OPT(`"Sell it to me. A hundred and ten."`, [
        { run: (s) => { s.coins -= 110; } }, C.earn(110),
        LI(`"Yes." She takes the coins and counts them, and gives you the card, and then you give it back to her.`),
        LI(`"…Thank you." She puts it in her deck box. Not in the middle: on the top.`),
        C.kind(ME_NAME, "bought the Crystal Well for a hundred and ten and gave it back"),
        { flag: "livvie_well_top" }, { flag: "q_livvie_gave" }, AFF(ID, 2, "Gave the Crystal Well back") ], { when: (s) => (s.coins || 0) >= 110 }),
      OPT(`"Dex has a buyer on the mainland. He pays in Bucks, straight to your mom."`, [
        LI(`"In Bucks." She turns the card over once. "Then it's not sixty. Then it's not coins at all."`),
        N("She'll take it to the Sleeve & Binder herself, later, on her own. The sheet says it that evening: CRYSTAL WELL, 50 B, KILNWORTH."),
        C.cash("dex", 50), { flag: "livvie_sold_well" } ], { when: F("q_livvie_dex_hint") })
    ] },
    { flag: "q_livvie_well_done" },
    LEARN("livvie_x_q_well"),
    { talk: true, time: 3 }
  ]
});
scene("q_livvie_lost_mood", {
  steps: [
    { show: "livvie" }, MOOD_MARK("lost"),
    N("Livvie looks at you for a long moment before she says anything."),
    LI((s) => `"You lost ${V(s, "q_livvie_ante_card") ? "a card" : "a hundred coins"} for me." She takes out the sheet and writes a line on it, small, and turns it so you can see where. "That's going in the other column as well."`),
    C.kind(ME_NAME, (s) => V(s, "q_livvie_ante_card") ? "lost a card to Brant, on her account" : "lost a hundred coins to Brant, on her account"),
    { flag: "q_livvie_lost_said" },
    { time: 1, talk: true }
  ]
});
scene("q_livvie_brant_mood", {
  steps: [
    { show: "livvie" }, MOOD_MARK("brant"),
    LI((s) => `"Brant Kessler threw a roll on my table on ${DAYNAME(V(s, "q_livvie_brant_day") || BRANT_DAYS(s)[0] || s.day - 1)}." As if it were a score. "Eight hundred. He wanted me to say thank you for it. Out loud."`),
    LI(`"I said no." A pause. "It was the right number. That's the bit I keep thinking about."`),
    { flag: "q_livvie_brant_heard" },
    { time: 1, talk: true }
  ]
});
// Nach „Stay out of it.“ (O-250): am selben Tag grüßt sie nicht mit der gewöhnlichen Schicht-Begrüßung, sondern still (einmal am Tag)
scene("q_livvie_quiet_mood", {
  steps: [
    { show: "livvie" }, MOOD_MARK("quiet"),
    LI(`"Don't." Before you've said anything. "I know you saw. Everybody saw. I'd sooner talk about something with a number in it."`),
    N("So she does: the tables, the price of sleeves, the boat. Every number is right, and none of them is eight hundred."),
    SET("q_livvie_quiet_seen", (s) => s.day),
    { time: 1, talk: true }
  ]
});
scene("q_livvie_tin_mood", {
  steps: [
    { show: "livvie" }, MOOD_MARK("tin"),
    LI(`"Mama's tin went round last night." She doesn't look up from the sheet. "I've written them all down. You weren't there. That's fine. You'll be in it anyway; you're the one who asked her."`),
    { flag: "q_livvie_tin_seen" },
    { time: 1, talk: true }
  ]
});
STORY.talkMood = STORY.talkMood || [];
STORY.talkMood.push(
  // zuerst (der erste passende Eintrag gewinnt): am Tag von „Stay out of it.“ grüßt sie still, der Crystal Well wartet aufs nächste Gespräch
  { id: ID, when: OR(MOOD_NOW("quiet"), (s) => TEN(s) && V(s, "q_livvie_stayed_day") === s.day && V(s, "q_livvie_quiet_seen") !== s.day && !IN_WARD(s)),
    scene: "q_livvie_quiet_mood" },
  { id: ID, when: OR(MOOD_NOW("lost"), (s) => F("q_livvie_lost")(s) && NF("q_livvie_lost_said")(s) && s.day > (V(s, "q_livvie_brant_day") || 0) && !IN_WARD(s)), scene: "q_livvie_lost_mood" },
  { id: ID, when: OR(MOOD_NOW("tin"), (s) => TEN(s) && F("q_livvie_tin_done")(s) && NF("q_livvie_tin_seen")(s) && !IN_WARD(s)), scene: "q_livvie_tin_mood" },
  { id: ID, when: OR(MOOD_NOW("brant"), (s) => TEN(s) && NF("q_livvie_brant_done")(s) && NF("q_livvie_brant_heard")(s) && BRANT_OK(s) && BRANT_DAYS(s).length > 0
    && s.day > Math.max.apply(null, BRANT_DAYS(s)) && !IN_WARD(s)), scene: "q_livvie_brant_mood" },
  { id: ID, when: OR(MOOD_NOW("well"), WELL_DUE), scene: "q_livvie_well" }
);
// Kleine Geschenke (O-249): solange sie jede Münze für die 800 zählt, steckt Livvie Rowan nichts zu (Sperre in 49c-small-gifts.js)
if (STORY.smallGift && STORY.smallGift.pause) STORY.smallGift.pause((s, id) => id === ID && AT_STAGE(1)(s));

// ═══════════════ Ohnmacht und Krankenstation ═══════════════
// HÖCHSTENS EINE OHNMACHT JE DURCHLAUF (O-239, Spielgestalter 18.12.2026 „wie empfohlen“): Die Quest-Ohnmacht setzt neben livvie_fainted
// das eindeutige Flag livvie_fainted_quest. Die kanonische Ohnmacht von Tag 23 (Bibel livvie_e2, noch nicht gebaut) muss bei
// livvie_fainted_quest entfallen (falls sie je nach einem Queststart liegt) und setzt selbst livvie_fainted_d23. Liegt livvie_fainted_d23
// schon vor, sagt die Quest „again“: Rana/Inya/Nathan, Rowans Gedanke und Camille erzählen sie als zweite (AGAIN unten).
const AGAIN = F("livvie_fainted_d23");
const FAINT_TELLER = (s) => UP("rana")(s) ? "rana" : UP("inya")(s) ? "inya" : "nathan";
scene("q_livvie_faint", {
  steps: [
    { when: (s) => FAINT_TELLER(s) === "rana", show: "rana" },
    { when: (s) => FAINT_TELLER(s) === "inya", show: "inya" },
    { when: (s) => FAINT_TELLER(s) === "nathan", show: "nathan" },
    { when: (s) => FAINT_TELLER(s) === "rana", ...SAY("rana", (s) => AGAIN(s) ? `"Thana fainted again." Rana has come straight at you, which she never does. "Design Lab. Same table as last time. She'd been there since six."`
      : `"Thana fainted." Rana has come straight at you, which she never does. "Design Lab. Face first into the drawing board. She'd been there since six."`) },
    { when: (s) => FAINT_TELLER(s) === "rana", ...SAY("rana", `"Camille's got her. Camille says two days. Thana says one." A beat. "Camille's winning."`) },
    { when: (s) => FAINT_TELLER(s) === "inya", ...SAY("inya", (s) => AGAIN(s) ? `"Livvie fainted again. In the Design Lab, at the drawing table, like before. I wasn't there. Wren was. Wren carried her."`
      : `"Livvie fainted. In the Design Lab, at the drawing table. I wasn't there. Wren was. Wren carried her."`) },
    { when: (s) => FAINT_TELLER(s) === "inya", ...SAY("inya", `"She's in the infirmary. Two days, Camille says. I've written it down so she can't argue with it."`) },
    { when: (s) => FAINT_TELLER(s) === "nathan", ...SAY("nathan", (s) => AGAIN(s) ? `"ROWAN. Livvie FAINTED. AGAIN! At the drawing table! Wren had to carry her! She's in the infirmary for TWO DAYS!"`
      : `"ROWAN. Livvie FAINTED. At the drawing table! Wren had to carry her! She's in the infirmary for TWO DAYS!"`) },
    { when: NOT(AGAIN), think: "She's been saying \"I've eaten\" all week. I knew what it meant." },
    { when: AGAIN, think: "She's been saying \"I've eaten\" all week. I knew what it meant. I knew it the first time, too." },
    { flag: "q_livvie_faint_told" },
    LEARN("livvie_x_q_fainted"),
    { time: 5 }
  ]
});
scene("q_livvie_ward", {
  steps: [
    { when: F("q_livvie_ward_seen"), jump: "again" },
    { show: ["livvie", "camille"] },
    N("The infirmary blinds are half down. Livvie is sitting up in the second bed with the temperature chart off its hook and on her knees, drawing on the back of it."),
    { when: AGAIN, ...SAY("camille", `"Twice this term." Nurse Moreau has her chart from last time on the clipboard, under the new one. "The first time it was the heat, apparently."`) },
    SAY("camille", `"She told me she had breakfast." Nurse Moreau doesn't lower her voice. "She told me very fast. When people tell me very fast, I take the toast round myself."`),
    SAY("camille", `"Two days. I'm not asking."`),
    LI(`"Two days is two afternoons of tables." She doesn't look up from the chart. "Twelve coins. I've done the sum."`),
    { choice: [
      OPT(`"Then I'll sit here and make it worth twelve coins."`, [LI(`"That's not how sums work." But she moves the chart over so there's room for you to see what she's drawing: a card, of course, on the back of her own temperature.`)]),
      OPT(`"Eat the toast, Livvie."`, [LI(`"I've ea…" She stops. Camille is looking at her. "…I'll eat the toast."`)]),
      OPT("Say nothing. Sit for a bit.", [N("You sit. After a while she starts to talk about the Terraces, and the price of sleeves, and nothing at all, and it's the most she's ever said to you without a number in it.")])
    ] },
    { flag: "q_livvie_ward_seen" },
    AFF(ID, 2, "Came to the ward"),
    NOTE(ID, "Fainted at the drawing table in the Design Lab and spent two days in the infirmary. \"Two days is two afternoons of tables.\""),
    { time: 30 },
    { end: true },
    { label: "again" },
    { show: "livvie" },
    N("Livvie is asleep, for once, with the pencil still in her hand and the temperature chart sliding off the blanket. You put the chart back on its hook."),
    { time: 5 }
  ]
});

// ═══════════════ Fährmorgen: die Crew an der Gangway ═══════════════
const CREW_SEEN = (s) => TEN(s) && C.crewDone(s, s.day) && V(s, "q_livvie_crewseen") !== s.day;
scene("q_livvie_crew", {
  steps: [
    { show: "livvie" },
    { when: (s) => V(s, "q_livvie_crewseen") === s.day, jump: "again" },
    N("The Second Chance is tied up and steaming gently. At the bottom of the gangway Livvie is doing business with two deckhands in salt-white jerseys, a pencil in her teeth and the coins counted out on an upturned crate in stacks of three."),
    N("Each stack of three becomes two mainland notes, smoothed flat and folded into the sheet. The deckhands seem to find it very funny that anybody would want their paper. Livvie doesn't find anything funny before eight."),
    LI(`"Three for two." Round the pencil. "I'd do this every boat if I could. They only want what they can drink."`),
    SET("q_livvie_crewseen", (s) => s.day),
    { time: 10 },
    { end: true },
    { label: "again" },
    N("Livvie is still at the crate, counting in threes. She lifts the pencil an inch without looking up: not now, not before the boat's gone."),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Ende: Postschalter am Hafen, Fährmorgen ═══════════════
const END_OPEN = (s) => AT_STAGE(1)(s) && s.day === FERRY(s) && s.minutes >= MIN(7) && s.minutes < MIN(9, 20) && NF("q_livvie_ended")(s);
const RES = (s) => C.result(s) || { out: { cash: 0, gid: 0, slots: 0, rowan: 0, bursar: 0 }, taken: 0, back: 0, mum: 0 };
const NAMES_SENT = (s) => { const L = C.slots(s).filter(id => id !== "rowan" || RES(s).out.rowan > 0).map(id => C.nameOf(s, id)); return L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L[0]; };
// Gideons Gefallen wird erst geschuldet, wenn sein Tausch am Fährtag wirklich gebraucht wurde
const OWES = { run: (s) => { const r = C.result(s); if (r && r.out.gid > 0) s.flags.livvie_owes_gideon = true;
  // Stand der Post an Dee beim Abrechnen (Dees nächster Brief merkt den leeren Monat nur, wenn seitdem nichts dazukam)
  if (r && s.vars.q_livvie_dee_at == null) s.vars.q_livvie_dee_at = ((s.post || {}).homeTo || {}).dee || 0; }, _h: ["livvie_owes_gideon"] };
const END_STEPS = (late) => [
  { show: "livvie" },
  late ? N("Livvie looks at you for a moment as if deciding which line to start at, and then starts at the top, the way she always does.")
    : N("The harbor post counter opens at seven on boat mornings. Livvie is already at the grille with her list: names down the left, figures down the right, every line ruled. The clerk behind the grille has the look of somebody who has been handed a list by Livvie before."),
  { when: (s) => !late, run: (s) => { if (!C.result(s)) C.settle().run(s); } },
  OWES,
  N((s) => { const r = RES(s), o = r.out, L = [];
    if (o.slots) L.push(C.slots(s).filter(id => id !== "rowan" || o.rowan > 0).length > 1 ? "money orders, one under each name on her list (" + NAMES_SENT(s) + ")" : "a money order under her own name");
    if (o.cash) L.push(o.cash + " Bucks that were already Bucks");
    if (o.gid) L.push(o.gid + " Bucks that came by way of Gideon Pryce");
    if (o.bursar) L.push(o.bursar + " Bucks from the Academy office, against next year's fees");
    return (late ? "It went on the boat: " : "It goes out in pieces: ") + (L.length > 2 ? L.slice(0, -1).join("; ") + "; and " + L[L.length - 1] : L.length === 2 ? L.join(", and ") : L[0] || "eight hundred Bucks") + ". Eight hundred, to the Bucks, to an address in Kilnworth."; }),
  { when: (s) => RES(s).out.rowan > 0, ...N((s) => late ? "Under your name: " + RES(s).out.rowan + " Bucks, at two coins a Buck. Your month at the window went with it."
    : "Under your name: " + RES(s).out.rowan + " Bucks, at two coins a Buck. Your month at the window goes with it.") },
  LI((s) => { const t = RES(s).taken; return t <= 0 ? `"Next year's not touched." She says it twice, as if the first time might have been a rounding error.`
    : t < 500 ? `"Next year's ${n0(t)} lighter." She writes it in ink. "I can carry ${n0(t)}."`
    : `"${n0(t)} out of next year." Flat. "I said I'd do it, and I've done it. It's a column. It comes back."`; }),
  { when: (s) => RES(s).back > 0, ...LI((s) => `"And ${n0(RES(s).back)} I earned this week goes back in. That's the first time it's gone that way in a fortnight."`) },
  { when: (s) => RES(s).mum > 0, ...LI((s) => RES(s).taken > 0 ? `"There's ${n0(RES(s).mum)} given for Mom that couldn't get out on this boat. No name left to send it under. It goes on the next. It was given for her."`
    : `"And ${n0(RES(s).mum)} over. Given for Mom, so it goes to Mom, on the next boat. Not in my column. It was given for her."`) },
  // O-251: zuerst die Namen, Gideon nur für den Rest (STORY.columns.plan); unbenutzt bleiben die Namen nur, wenn schon Bucks alles tragen
  { when: (s) => !RES(s).out.slots && C.slots(s).length > 1, ...LI((s) => `"The names stayed on the list. There was nothing left to send under them."${C.hasSlot(s, "tomi") ? " A beat. \"Tell Tomi his gran's not waiting.\"" : ""}`) },
  { when: (s) => RES(s).out.slots > 0 && RES(s).out.gid > 0, ...LI(`"Every name on the list went first. Mr. Pryce got what wouldn't fit under them, and not a coin more."`) },
  { when: (s) => C.gid(s) === true && !RES(s).out.gid && RES(s).out.slots > 0, ...LI(`"Mr. Pryce got nothing. The names carried it." She draws a second line through the box with his name in it. "I owe him nothing. That's the best line on the sheet."`) },
  { when: F("livvie_owes_gideon"), ...LI(`"And I owe Gideon Pryce a favor. Later. It's on the sheet, in its own box, with a line round it."`) },
  { when: NF("q_livvie_true"), fx: async (C0, S0) => C.open(S0) },
  late ? N("Then she takes a sheet of plain paper out of the back of her clipboard: her copy of the letter that went with the money, written at the harbor counter while the boat was in. The last one you watched her write took two minutes and ended in kisses. This one runs to both sides.")
  : N("Then she takes a sheet of plain paper out of the back of her clipboard and writes to her mother, standing at the counter, without stopping. The last one you watched her write took two minutes and ended in kisses. This one takes longer."),
  late ? N("She finds the first line with her pencil and reads it to herself. Then, after a moment, to you.") : N("At the end she reads the first line to herself. Then, after a moment, to you."),
  LI(`"'Mom. It's hard here. It's harder than I've been saying. I'm not on my own.'"`),
  N("She looks at it."),
  LI(`"That's the first true one. The rest are true as well. They're just less."`),
  { flag: "q_livvie_true" },
  late ? N((s) => RES(s).out.rowan > 0 ? "Then she takes the counter slip for the money order in your name out from behind the letter, turns it over, and draws on the back of it in pencil, fast, the way she draws on receipts."
    : "Then she takes the harbor counter's receipt out from behind the letter, turns it over, and draws on the back of it in pencil, fast, the way she draws on receipts.")
  : N((s) => RES(s).out.rowan > 0 ? "Before she hands the letter over she takes the counter slip for the money order in your name, turns it over, and draws on the back of it in pencil, fast, the way she draws on receipts."
    : "Before she hands the letter over she asks the clerk for a receipt, for nothing, for the counter's own sake. She turns it over and draws on the back of it in pencil, fast, the way she draws on receipts."),
  LI(`"It's a card. For you." She holds it out. "It costs nothing and it does nothing on its own. It's waiting for its friend. Don't read anything into that."`),
  { item: RECEIPT },
  AFF(ID, 3, "Ten days"),
  LEARN("livvie_9", "livvie_x_q_true_line"),
  TELL(ID, late ? "rowan_x_q_livvie_columns_late" : "rowan_x_q_livvie_columns"),
  { when: (s) => !!RES(s).out.slots, ...NOTE(ID, "Sent eight hundred Bucks home on the boat, under every name on her list. Wrote her mom the first true letter: \"It's hard here. It's harder than I've been saying. I'm not on my own.\"") },
  { when: (s) => !RES(s).out.slots, ...NOTE(ID, "Sent eight hundred Bucks home on the boat. Wrote her mom the first true letter: \"It's hard here. It's harder than I've been saying. I'm not on my own.\"") },
  { run: (s) => { if (!(s.flags || {}).q_livvie_home_sent && GAVE(s) && STORY.post && STORY.post.send) { s.flags.q_livvie_home_sent = true; HOME_POST(s); } } },
  { flag: "q_livvie_ended" },
  { run: (s) => { if (RUN(s)) QUEST.finish(ID).run(s); } },
  { time: late ? 10 : 40 }
];
scene("q_livvie_end", { background: "harbor", endAt: "harbor", steps: END_STEPS(false) });
scene("q_livvie_after", { steps: END_STEPS(true) });

// ═══════════════ Post von zu Hause (Carol, mit Dannys Zeichnung) ═══════════════
const CA_HAND = (t) => "*" + t + "*";
function HOME_POST(s) {
  const P = STORY.post, at = P.nextFerry(P.nextFerry(s.day + 1) + 1);
  P.send(s, { type: "livvie_home", kind: "letter", at, title: "a letter from Kilnworth", log: true, flag: "q_livvie_carol",
    env: "A thin brown envelope from Kilnworth, addressed in careful joined-up handwriting to \"Rowan, c/o Olivia Thana, The Commons\". Cati hands it over without a glance at the back.",
    lines: [CA_HAND((s.flags || {}).q_livvie_sock ? "Dear Rowan. Olivia says you're the one with the sock. I don't know what that means and I'm not going to ask her."
        : "Dear Rowan. Olivia says you're the one who kept turning up. She says it like it's a figure, so I know it's a big one."),
      CA_HAND("Thank you. I'm not good at the rest of it, so I'll stop there. Carol Thana."),
      "Folded inside, on the back of a cereal box: a felt-pen drawing of a card game, very serious, every card with its cost in the corner. One of the players has your hair. On the back, in capitals: POSTAGE 1 BUCK. DANNY."] });
}
// Dees nächster Brief merkt den leeren Monat (96-mail.js, STORY.post.deeExtra), wenn Rowans Name gebraucht wurde und er ihr schon
// einmal etwas geschickt hat
const PO = STORY.post = STORY.post || {};                    // 96-mail.js lädt später und ergänzt dasselbe Objekt
(PO.deeExtra = PO.deeExtra || []).push((s, L) => {
  const f = s.flags || {}, r = C.result(s);
  if (!r || !r.out.rowan || f.q_livvie_dee_noticed || s.day < r.day) return;
  const dee = ((s.post || {}).homeTo || {}).dee || 0;
  if (!(dee > 0) || dee !== (s.vars || {}).q_livvie_dee_at) return;
  f.q_livvie_dee_noticed = true;
  L.push("*No money order from you this month. Good. Keep it. Whatever you did with it, I hope it was for a person and not for a pair of shoes.*");
});

// ═══════════════ Ereignisse ═══════════════
const CAMPUS_LOCS = new Set(["commons_beach", "commons_room", "commons_kitchen", "job_board", "duel_terraces", "campus_store", "design_lab", "cafeteria",
  "student_lounge", "main_gate", "rare_lobby", "library", "quad", "great_arena", "gym", "greenhouse", "card_shop", "main_street"]);
W.events.push(
  { id: "ev_q_livvie_start", scene: "q_livvie_start", from: "09:30", to: "17:00",
    when: (s) => START_OK(s) && START_WIN(s) && Q.ready(s, ID) && s.location === "campus_store" },
  { id: "ev_q_livvie_brant", scene: "q_livvie_brant", from: "15:00", to: "17:40",
    when: (s) => TEN(s) && NF("q_livvie_brant_done")(s) && BRANT_OK(s) && BRANT_DAYS(s).indexOf(s.day) >= 0 && s.location === "duel_terraces"
      && STORY.livvieWork && STORY.livvieWork.terrOn(s) && !IN_WARD(s) },
  { id: "ev_q_livvie_prize", scene: "q_livvie_prize", from: "20:45", to: "22:00",
    when: (s) => PAY_OPEN(s) && V(s, "q_livvie_payday") === s.day && (s.location === "rare_lobby" || s.location === "main_gate") },
  { id: "ev_q_livvie_tin", scene: "q_livvie_tin", from: "18:00", to: "19:45", when: (s) => TIN_OPEN(s) && s.location === "commons_kitchen" },
  { id: "ev_q_livvie_faint", scene: "q_livvie_faint", from: "10:30", to: "20:00",
    when: (s) => TEN(s) && IN_WARD(s) && NF("q_livvie_faint_told")(s) && CAMPUS_LOCS.has(s.location) },
  { id: "ev_q_livvie_end", scene: "q_livvie_end", from: "07:00", to: "09:20", when: (s) => END_OPEN(s) && s.location === "harbor" }
);

// ═══════════════ Bühnenplätze (STORY.stageAt) ═══════════════
STORY.stageAt = STORY.stageAt || [];
STORY.stageAt.push({ id: ID, lid: "campus_store", spot: ["gate__1", 12, 6], tag: "q_livvie_start", own: true, scene: "q_livvie_start",
  when: (s) => { try { return !!s && START_OK(s) && START_WIN(s) && Q.ready(s, ID); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "harbor", spot: ["harbour", 36, 37], tag: "q_livvie_end", own: true, scene: "q_livvie_end",
  when: (s) => { try { return !!s && END_OPEN(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "commons_kitchen", spot: ["commons__0", 6, 11], tag: "q_livvie_tin", own: true, scene: "q_livvie_tin",
  when: (s) => { try { return !!s && TIN_OPEN(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "infirmary", spot: ["campus_sw__0", 4, 6], tag: "q_livvie_ward", own: true, scene: "q_livvie_ward",
  when: (s) => { try { return !!s && TEN(s) && IN_WARD(s); } catch (e) { return false; } } });
STORY.stageAt.push({ id: ID, lid: "ferry_dock", spot: ["gate", 36, 35], tag: "q_livvie_crew", own: true, scene: "q_livvie_crew",
  when: (s) => { try { return !!s && TEN(s) && C.crewDone(s, s.day) && s.day !== FERRY(s) && s.minutes >= MIN(7) && s.minutes < MIN(8, 40); } catch (e) { return false; } } });   // am Fährtag selbst steht sie am Postschalter
STORY.stageAt.push({ id: "gideon", lid: "rare_lobby", spot: ["gate", 18, 19], tag: "q_livvie_prize", own: true, scene: "q_livvie_prize",
  when: (s) => { try { return !!s && PAY_OPEN(s) && UP("gideon")(s) && V(s, "q_livvie_payday") === s.day && s.minutes >= MIN(20, 45) && s.minutes < MIN(22); } catch (e) { return false; } } });

// ═══════════════ Morgens: Lohn, Crew, Ohnmacht, Dose, Abrechnung, Ende still (STORY.earlyWake; liefert nie eine Weckzeit) ═══════════════
const WAGE = 6, BETTER = 10;   // Livvies Terrassen-Lohn (zwei Coins die Stunde, drei Stunden; „Twelve coins“ für zwei Tage) und Imaras Aufschlag
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => {
  try {
    const v = s.vars = s.vars || {}, f = s.flags = s.flags || {};
    // still beendet: der Schein wartet auf die Frage (q_livvie_after)
    if (RUN(s) && STG(s) === 2 && s.day - FERRY(s) >= 7) { f.q_livvie_owed = true; QUEST.finish(ID).run(s); return null; }
    if (!AT_STAGE(1)(s)) return null;
    const fy = FERRY(s);
    // Lohn der Vortage: der gewöhnliche Terrassenlohn steckt schon im Zuwachs der Spalte (STORY.columns.base, 25 SC am Tag) und geht
    // nicht in die Dose (sonst doppelt gezählt); Imaras Aufschlag ab dem Tag ihrer Zusage schon. Auf der Krankenstation fällt beides aus,
    // der gewöhnliche Lohn fehlt dann der Spalte (C.miss).
    for (let d = (v.q_livvie_paid_to || D0(s)) + 1; d < s.day && d < fy; d++) {
      if (FAINT_DAY(s) && (d === FAINT_DAY(s) || d === FAINT_DAY(s) + 1)) { C.miss(WAGE).run(s); continue; }
      if (v.q_livvie_imara_day && d >= v.q_livvie_imara_day) C.earn(BETTER).run(s);
    }
    v.q_livvie_paid_to = Math.max(v.q_livvie_paid_to || 0, Math.min(s.day - 1, fy - 1));
    // Mamas Dose ohne Rowan: am Morgen danach eingetragen
    if (f.q_livvie_mama && !f.q_livvie_tin_done && v.q_livvie_mama_day && s.day > v.q_livvie_mama_day) TIN_RUN.run(s);
    // die Fähre ist weg: abrechnen, Stufe 2 (Ende nachholen über q_livvie_after)
    if (s.day > fy) { if (!C.result(s)) C.settle().run(s); OWES.run(s); QUEST.stage(ID, 2).run(s); return null; }
    // Fährmorgen: die Crew tauscht, wenn Livvie davon weiß
    if (FERRYDAY(s.day) && f.q_livvie_crew_told) C.crew().run(s);
    // Ohnmacht am Morgen des Questtags 6, wenn niemand sie mitversorgt hat (liegen Tag oder Folgetag auf Sperrtagen, z. B. den
    // Prüfungen 47–49, oder wäre sie am Fährmorgen noch auf Station: ein, zwei Tage später, sonst gar nicht)
    if (!FAINT_DAY(s) && FAINT_OK(s, s.day) && !FED(s)) {
      v.q_livvie_faint_day = s.day; f.livvie_fainted = true; f.livvie_fainted_quest = true;
      if (v.q_livvie_mama_day && (v.q_livvie_mama_day === s.day || v.q_livvie_mama_day === s.day + 1)) v.q_livvie_mama_day = TIN_PICK(s, s.day + 2);
    }
  } catch (e) {}
  return null;
});

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
(window.ppDatesExtra = window.ppDatesExtra || []).push(
  { day: (s) => AT_STAGE(1)(s) && FERRY(s) ? FERRY(s) : null, at: "07:00", short: "Livvie: the boat",
    title: "Livvie's money orders go out with the boat. Harbor post counter, from seven", place: "harbor", known: (s) => AT_STAGE(1)(s) },
  { day: (s) => TEN(s) && F("q_livvie_mama")(s) && NF("q_livvie_tin_done")(s) ? V(s, "q_livvie_mama_day") || null : null, at: "18:00", short: "Mama's tin",
    title: "Dinner at Mama's Kitchen. The tin goes round for Livvie", place: "commons_kitchen", known: F("q_livvie_mama") },
  { day: (s) => PAY_OPEN(s) && V(s, "q_livvie_payday") ? V(s, "q_livvie_payday") : null, at: "21:00", short: "Brant's 800",
    title: "Brant's eight hundred, at the Rare Hall gate", place: "rare_lobby", known: F("q_livvie_won") }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const OPTS = {};
const MONEY_OK = (s) => OPEN_(s) && !IN_WARD(s);
// ── Livvie: das Blatt, „I made too much“, und ein Knoten „About the eight hundred…“ ──
const GIFT = (n) => OPT(n === "all" ? "Everything I've got." : n + " coins.", [
  { run: (s) => { const k = n === "all" ? (s.coins || 0) : n; s.vars.q_livvie_giftn = k; s.coins = Math.max(0, (s.coins || 0) - k); } },
  C.gift((s) => V(s, "q_livvie_giftn"), ME_NAME, (s) => n0(V(s, "q_livvie_giftn")) + " coins"),
  { when: NF("q_livvie_gave"), ...LI(`"Yes. Thank you." The hand with the pencil in it shakes once, and then doesn't.`) },
  { when: NF("q_livvie_gave"), ...AFF(ID, 2, "Gave without making a thing of it") },
  { when: F("q_livvie_gave"), ...LI(`"Thank you." It goes in the column. You watch it go in.`) },
  { flag: "q_livvie_gave" }
], { when: (s) => n === "all" ? (s.coins || 0) > 0 : (s.coins || 0) >= n });
const HUB = [
  OPT(`"What can I do?"`, [
    LI(`"Find me work. Anything with a number on it." She thinks, which with Livvie looks like adding. "Tinka's wanted a hat stand since the first week of term. Merrick's had one in his junk box since August. Somebody should introduce them."`),
    { flag: "q_livvie_merrick_hint" },
    LI(`"And Tomi knows that window better than anyone. I asked him how the hundred works. He gave me the rule. He didn't give me the way round it. He might give it to you."`, { when: NF("q_livvie_names") })
  ]),
  OPT(`"I want to put some coins in."`, [
    { choice: [GIFT(25), GIFT(50), GIFT(100), GIFT(250), GIFT("all"), OPT("Not just now.", [])] }
  ]),
  OPT(`"Here. Mainland notes. They were in my sock."`, [
    N("You hold them out: the folded notes from the first day, the ones that are worth exactly nothing past the arch. Thirty Bucks, more or less, soft as cloth."),
    N("Livvie takes them and says nothing for a long time. Then she smooths them flat on her knee, one by one, and counts them twice."),
    LI(`"Thank you."`),
    C.cash("sock", 30, ME_NAME, "thirty Bucks in mainland notes, out of his sock"),
    { flag: "q_livvie_sock" }, AFF(ID, 2, "The notes from his sock"), LEARN("livvie_x_q_sock")
  ], { when: NF("q_livvie_sock") }),
  OPT(`"Put my name down at the harbor counter."`, [
    LI(`"Yours goes last." She writes it at the bottom of the list. "You've got your own people over there. Your aunt. I'll not use you first."`),
    C.slot("rowan"), C.kind(ME_NAME, "his name at the harbor counter, last")
  ], { when: (s) => F("q_livvie_names")(s) && !C.hasSlot(s, "rowan") }),
  OPT(`"The ferry crew swaps Bucks for coins at the gangway. Three for two."`, [
    LI(`"Three for two." She's done it in her head before you've finished. "That's a quarter off the window. Every boat?"`),
    LI(`"Then I'll be at the gangway when she ties up. I'm up anyway."`),
    { flag: "q_livvie_crew_told" }, LEARN("cati_x_q_crew")
  ], { when: (s) => F("q_livvie_crew_hint")(s) && NF("q_livvie_crew_told")(s) }),
  OPT(`"Gideon will change coins into Bucks. One for one. No limit."`, [
    LI(`"One for one." The pencil stops. "Nobody does one for one. What does he want?"`),
    { choice: [
      OPT(`"Ask him."`, [
        LI(`"One for one is one for one." She writes MR. PRYCE in its own box, with a line round it. "I'll take it. For what won't fit under the names. Names first."`),
        C.gideon(true) ]),
      OPT(`"A favor. Later. From you."`, [
        { flag: "q_livvie_warned" }, AFF(ID, 1, "Told me what it costs"),
        { when: (s) => C.short(s) >= 300, ...LI(`"I know what a favor from Gideon Pryce is. It's a door you leave open." She writes MR. PRYCE in its own box anyway, with a line round it. "I'll pay it. Later's a column as well. But the names go first, every one of them. He gets what's left."`) },
        { when: (s) => C.short(s) >= 300, ...C.gideon(true) },
        { when: (s) => C.short(s) < 300, ...LI(`"Then no." She doesn't even write it down. "I'd sooner owe next year than him. Next year doesn't ask for favors."`) },
        { when: (s) => C.short(s) < 300, ...C.gideon(false) } ])
    ] },
    { flag: "q_livvie_gid_told" }
  ], { when: (s) => F("q_livvie_gid_offer")(s) && NF("q_livvie_gid_told")(s) }),
  OPT(`"Dex has a buyer on the mainland. He wants to see one of your receipts."`, [
    LI(`"One of mine." She looks at you, then down, then at the pencil. "Wren said one was real. Wren says things."`),
    N("But she takes a receipt out of the back of her clipboard, a long one from the Campus Store, and on the back of it, very small and very exact, is a card that costs nothing and gives everything away. She holds it out by the corner."),
    LI(`"Don't fold it."`),
    { flag: "q_livvie_proof" }, LEARN("livvie_4")
  ], { when: (s) => F("q_livvie_dex_hint")(s) && NF("q_livvie_proof")(s) }),
  OPT(`"Tinka wants labels for her hat boxes. By Saturday."`, [
    LI(`"Hat boxes." The pencil is already moving. "Round ones want the lettering on a curve. Twelve?" She doesn't wait. "Tomorrow. They'll be on my porch after breakfast. Take them over before she changes her mind."`),
    SET("q_livvie_labels_drawn", (s) => s.day)
  ], { when: (s) => F("q_livvie_labels_asked")(s) && !V(s, "q_livvie_labels_drawn") }),
  OPT(`"Brant's eight hundred. It's yours."`, [
    { run: (s) => { s.coins -= 800; } },
    C.gift(800, ME_NAME, "eight hundred coins, won under the Charter"),
    LI(`"It's both, a gift and a result." She counts it once and writes it down. "Thank you."`),
    { flag: "q_livvie_prize_given" }, { flag: "q_livvie_gave" }, AFF(ID, 3, "Brought me the prize")
  ], { when: (s) => F("q_livvie_prize")(s) && NF("q_livvie_prize_given")(s) && (s.coins || 0) >= 800 }),
  OPT("Never mind.", [])
];
OPTS.livvie = [
  { text: "\"About the eight hundred…\"", when: MONEY_OK,
    steps: [ME("\"About the eight hundred…\""),
      LI((s) => FERRY(s) - s.day > 1 ? `"${DAYNAME(FERRY(s))}'s boat. ${cap(WORDS(FERRY(s) - s.day))} days." She doesn't need to look anything up.` : `"${FERRY(s) === s.day ? "The boat's this morning" : "The boat's tomorrow"}. I've the list ready."`),
      { choice: HUB },
      { talk: true, time: 2 }] },
  { text: "\"Can I see the columns?\"", when: (s) => C.on(s) && (MONEY_OK(s) || !!C.result(s)),
    steps: [ME("\"Can I see the columns?\""), { scene: "q_livvie_sheet" }] },
  { text: "\"I made too much.\"", when: (s) => MONEY_OK(s) && V(s, "q_livvie_fedday") !== s.day,
    steps: [ME("\"I made too much.\""),
      N("You hold out the other half of what you've got. It was always going to be two halves."),
      LI(`"I've eaten."`),
      N("A pause. Then she takes it, and eats it standing up while she adds something in the margin, and doesn't say anything else about it."),
      { run: (s) => { s.vars.q_livvie_fedday = s.day; s.vars.q_livvie_fedn = (s.vars.q_livvie_fedn || 0) + 1; } },
      { when: (s) => V(s, "q_livvie_fedn") === 1, ...AFF(ID, 1, "Made too much") },
      { talk: true, time: 3 }] },
  { text: "\"Did the boat go all right?\"", when: (s) => (AT_STAGE(2)(s) || (F("q_livvie_owed")(s) && NF("q_livvie_ended")(s))) && NF("q_livvie_ended")(s),
    steps: [ME("\"Did the boat go all right?\""), { scene: "q_livvie_after" }] }
];
// ── Tomi: die Namen am Schalter ──
OPTS.tomi = [
  { text: "\"Is there any way round the hundred a month?\"", when: (s) => OPEN_(s) && NF("q_livvie_names")(s) && UP("tomi")(s),
    steps: [ME("\"Is there any way round the hundred a month?\""),
      TO(`"Wildcard. Is this about Livvie? It's about Livvie." He doesn't open the binder. "A hundred a head, a month, and they look at your face. That's the whole rule."`),
      TO(`"Read it again. A head. Not the head that needs it. Any head. I send my gran's every second Friday, and nobody at that counter has ever asked me what for. They ask whose name."`),
      { think: "Any head. Anyone could send money to her mom in their own name. A hundred each." },
      { flag: "q_livvie_names" }, LEARN("tomi_x_q_heads"),
      NOTE("tomi", "Told you the money-order rule the way he reads it: \"A hundred a head, a month, and they look at your face.\" Any head."),
      { talk: true, time: 3 }] },
  { text: "\"Would you put your name down for Livvie?\"", when: (s) => OPEN_(s) && F("q_livvie_names")(s) && NF("q_livvie_tomi_asked")(s) && UP("tomi")(s),
    steps: [ME("\"Would you put your name down for Livvie?\""),
      TO(`"My name's got a gran on it, Wildcard. Every second Friday." He looks at the ledger he hasn't opened. "…It's her name on the next one, though. Isn't it. Gran can wait a month. Gran's waited for worse."`),
      { choice: [
        OPT(`"Then put it down. Thank you."`, [C.slot("tomi"), C.kind("Tomi", "his name at the counter; his gran waits a month"), AFF("tomi", 1, "Took my name for her"),
          TO(`"Write it down that it's my name and her coins. I want it clean."`)]),
        OPT(`"No. Keep it for your gran."`, [{ flag: "q_livvie_tomi_kept" }, C.kind("Tomi", "offered his name at the counter; kept it for his gran"),
          TO(`"Okay." Flat and quick, no patter in it. Then the patter comes back. "Write it down that I offered. I write everything down."`), AFF("tomi", 2, "Let me keep it for Gran")])
      ] },
      { flag: "q_livvie_tomi_asked" },
      { talk: true, time: 2 }] }
];
// ── Cati: die Crew, die Postkarten ──
OPTS.cati = [
  { text: "\"Is there a cheaper way to get coins off the island?\"", when: (s) => OPEN_(s) && NF("q_livvie_crew_hint")(s),
    steps: [ME("\"Is there a cheaper way to get coins off the island?\""),
      CA(`"Off the record? There's no record." She leans on the grille. "The Second Chance's crew get shore leave in town, and town takes coins. Captain Stroud pays them in Bucks. So on a boat morning, at the bottom of the gangway, they'll swap. Three coins for two Bucks."`),
      CA(`"Only as much as they mean to drink ashore, mind. A hundred and fifty Bucks a boat, about. And only down there while she's tied up. Up here it's the Academy's rule and my window."`),
      CA(`"You didn't hear it from me. I'm on the lines that morning. I hear everything."`),
      { flag: "q_livvie_crew_hint" }, LEARN("cati_x_q_crew"),
      { talk: true, time: 2 }] },
  { text: "\"Would the store take a new set of postcards? Livvie would draw them.\"", when: (s) => OPEN_(s) && NF("q_livvie_cards_asked")(s) && s.location === "campus_store",
    steps: [ME("\"Would the store take a new set of postcards? Livvie would draw them.\""),
      CA(`"The rack's had the same eight since before I came. The island without any students on it. Tourists love it. Students hate it, which is a sign it's honest."`),
      CA(`"A new set, I'd take. But the store's Academy money, and Academy money to a student wants a council signature on the order. Imara signs. Imara reads before she signs."`),
      { flag: "q_livvie_cards_asked" },
      { talk: true, time: 2 }] },
  { text: "\"Imara's signed for the postcards.\"", when: (s) => OPEN_(s) && F("q_livvie_cards_signed")(s) && NF("q_livvie_cards_done")(s) && s.location === "campus_store",
    steps: [ME("\"Imara's signed for the postcards.\""),
      CA(`"Look at that. Twice." She holds the slip up to the light like a banknote. "Eighty to Miss Thana, paid on order. I'll put it in an envelope with her name on, and she'll count it in front of me, and I'll let her."`),
      C.earn(80), C.set("cards"), { flag: "q_livvie_cards_done" },
      NOTE("cati", "Ordered a new set of postcards from Livvie for the store rack, on Imara's signature. Eighty coins, paid on order."),
      { talk: true, time: 2 }] }
];
// ── Imara: die besseren Schichten, die Unterschrift ──
OPTS.imara = [
  { text: "\"Could Livvie have the better-paid shifts this week?\"", when: (s) => OPEN_(s) && NF("q_livvie_imara")(s),
    steps: [ME("\"Could Livvie have the better-paid shifts this week?\""),
      SAY("imara", `"I've been giving her the better ones since the first week." Without looking up from the board. "She's been noticing, and not saying, and I've been noticing her not saying."`),
      SAY("imara", `"This week I'll do it where she can see. She can't turn down a figure that's on the board." She checks it aloud. "Ten more a day, give or take. Take."`),
      { flag: "q_livvie_imara" }, SET("q_livvie_imara_day", (s) => s.day), C.kind("Imara", "the better shifts, on purpose this time"),
      { talk: true, time: 2 }] },
  { text: "\"Would you sign an order for Livvie? Postcards, for the store.\"", when: (s) => OPEN_(s) && F("q_livvie_cards_asked")(s) && NF("q_livvie_cards_signed")(s),
    steps: [ME("\"Would you sign an order for Livvie? Postcards, for the store.\""),
      SAY("imara", `"Show me the order." You haven't got one. She writes one out on a slip from her own pad, reading it to herself as she goes: one set of eight, student design, eighty SC.`),
      SAY("imara", `"Paid on order, because a job agreed today is owed today." She signs it, then signs the copy. "Take it to Cati before somebody tells me the budget."`),
      { flag: "q_livvie_cards_signed" },
      { talk: true, time: 2 }] }
];
// ── Tinka: Etiketten, Hutstock ──
const NEXT_SAT = (d) => { let x = d + 1; while (DOW(x) !== 5) x++; return x; };
OPTS.tinka = [
  { text: "\"Do your hat boxes need labels? Livvie draws.\"", when: (s) => OPEN_(s) && NF("q_livvie_labels_asked")(s),
    steps: [ME("\"Do your hat boxes need labels? Livvie draws.\""),
      SAY("tinka", `"Labels!" As if you'd said fireworks. "Aurèle writes them by hand. Nobody can read Aurèle. Customers think he's written rude things. Sometimes he has."`),
      SAY("tinka", (s) => `"Twelve. Round ones, for the boxes on the stack. By Saturday${NEXT_SAT(s.day) === s.day + 1 ? ", which is tomorrow, so hurry" : ""}. Sixty if they're pretty. If they're prettier than his hats, also sixty, and I don't tell him."`),
      { flag: "q_livvie_labels_asked" }, SET("q_livvie_labels_due", (s) => NEXT_SAT(s.day)),
      { talk: true, time: 2 }] },
  { text: "\"Livvie's labels for the hat boxes.\"", when: (s) => F("q_livvie_labels_asked")(s) && NF("q_livvie_labels_done")(s) && !!V(s, "q_livvie_labels_drawn")
      && s.day > V(s, "q_livvie_labels_drawn") && s.day <= V(s, "q_livvie_labels_due") && s.day <= FERRY(s) && AT_STAGE(1)(s),
    steps: [ME("\"Livvie's labels for the hat boxes.\""),
      SAY("tinka", `"Oh." She holds one up to the window. Round, a ruled border, the name of the hat in letters that follow the curve as if they'd been poured. "Oh, these are better than the hats. Don't tell him."`),
      SAY("tinka", `"Sixty. And tell her the beige one makes me laugh. She'll know which."`),
      C.earn(60), C.set("labels"), { flag: "q_livvie_labels_done" },
      { talk: true, time: 2 }] },
  { text: "\"I've got a hat stand for you. Livvie spotted it.\"", when: (s) => F("q_livvie_hatstand")(s) && NF("q_livvie_hatstand_sold")(s) && AT_STAGE(1)(s) && s.day <= FERRY(s),
    steps: [ME("\"I've got a hat stand for you. Livvie spotted it.\""),
      SAY("tinka", `"Since the FIRST WEEK I want this hat stand!" She takes it off you with both arms. "Merrick would want fifty. Merrick wants fifty for air. Forty, and I carry it myself."`),
      N("She doesn't carry it herself. You put it where she points, twice, and then back where it was."),
      C.earn(40), { flag: "q_livvie_hatstand_sold" },
      { talk: true, time: 3 }] }
];
// ── Merrick: der Hutstock aus der Kiste ──
OPTS.merrick = [
  { text: "\"Livvie says there's a hat stand in your junk box.\"", when: (s) => OPEN_(s) && F("q_livvie_merrick_hint")(s) && NF("q_livvie_hatstand")(s),
    steps: [ME("\"Livvie says there's a hat stand in your junk box.\""),
      SAY("merrick", `"Miss Thana says! Miss Thana knows the price of everything on this square, my friend, and the value of most of it!" He digs. A bentwood hat stand comes up out of the box like a heron. "Fifteen coins, fifteen coins, and it stands up on its own!"`),
      { choice: [
        OPT("Pay fifteen coins and carry it off.", [{ run: (s) => { s.coins -= 15; } }, { flag: "q_livvie_hatstand" },
          SAY("merrick", `"Sold to the young gentleman with the honest face and the long arms!"`)], { when: (s) => (s.coins || 0) >= 15 }),
        OPT(`"Not today."`, [SAY("merrick", `"It'll wait! Nobody's wanted it since August!"`)])
      ] },
      { talk: true, time: 3 }] }
];
// ── Dex: Käufer auf dem Festland, Probeblatt ──
OPTS.dex = [
  { text: "\"Do your collectors pay in Bucks?\"", when: (s) => OPEN_(s) && NF("q_livvie_dex_hint")(s),
    steps: [ME("\"Do your collectors pay in Bucks?\""),
      SAY("dex", `"Son, collectors pay in whatever they've got, and what they've got over there is Bucks." He doesn't look up from the binder he's grading.`),
      SAY("dex", `"A buyer over there can pay anybody over there. Somebody's mother, say. I take my commission off the top first. That's the only rule I've got and I've never broken it."`),
      SAY("dex", `"But it's got to be something somebody over there wants. Not coins. A card worth the postage. Or something of the girl's; Wren's been round here twice saying her receipts are real."`),
      { flag: "q_livvie_dex_hint" }, LEARN("dex_x_q_buyer"),
      { talk: true, time: 3 }] },
  { text: "\"Sell a card to your buyer. The money goes to Livvie's mom.\"", when: (s) => OPEN_(s) && F("q_livvie_dex_hint")(s) && NF("q_livvie_dex_card")(s) && !!BEST(s),
    steps: [ME("\"Sell a card to your buyer. The money goes to Livvie's mom.\""),
      { run: (s) => { const b = BEST(s); s.vars.q_livvie_dex_c = b ? b[0] : null; s.vars.q_livvie_dex_r = b ? b[1] : null; } },
      SAY("dex", (s) => `"Let's see what you've got that you're not using." He goes through your spares without comment until he stops at one. "The ${RLAB[V(s, "q_livvie_dex_r")] || "Rare"} ${V(s, "q_livvie_dex_c")}. ${cap(WORDS(BUCKS_OF[V(s, "q_livvie_dex_r")] || 20))} Bucks to her mother, after mine. I name a price once."`),
      { choice: [
        OPT("Hand it over.", [
          { run: (s) => { TAKE_CARD(s, V(s, "q_livvie_dex_c"), V(s, "q_livvie_dex_r")); } },
          C.cash("dex", (s) => BUCKS_OF[V(s, "q_livvie_dex_r")] || 20, ME_NAME, (s) => "a " + (RLAB[V(s, "q_livvie_dex_r")] || "Rare") + " " + V(s, "q_livvie_dex_c") + ", sold to Dex's buyer"),
          { flag: "q_livvie_dex_card" }, { flag: "q_livvie_gave" },
          SAY("dex", `"Kilnworth. I'll put it on the order. She'll have it before the landlord's date, or my buyer hears from me."`) ]),
        OPT(`"Not that one."`, [SAY("dex", `"Then not that one."`)])
      ] },
      { talk: true, time: 3 }] },
  { text: "\"Livvie's proof sheet.\"", when: (s) => OPEN_(s) && F("q_livvie_proof")(s) && NF("q_livvie_tags")(s),
    steps: [ME("\"Livvie's proof sheet.\""),
      N("Dex holds the receipt by its edges and looks at the back of it for a long time, under the lamp, the way he looks at a first print."),
      SAY("dex", `"Collector up north buys oddities. Twenty-five Bucks, straight to the mother, for this one. And don't tell her it was the receipt he wanted. It wasn't."`),
      SAY("dex", `"And I'll want price tags. Forty, by hand, for the glass case. Fifty coins. Tell her not to make them better than the cards."`),
      C.cash("dex", 25), C.earn(50), { flag: "q_livvie_tags" },
      { talk: true, time: 3 }] }
];
// ── Gideon: das Angebot, Brants Geld nachgereicht ──
OPTS.gideon = [
  { text: "\"You've still got your mainland notes.\"", when: (s) => OPEN_(s) && NF("q_livvie_gid_offer")(s) && UP("gideon")(s),
    steps: [ME("\"You've still got your mainland notes.\""),
      GI(`"Mr. Vance. You remember the pier." The thin smile. "Wallpaper. I have rather a lot of wallpaper."`),
      GI(`"For Miss Thana I'd change it one for one. As much as she likes. No grille, no form, nobody looking at anybody's face."`),
      GI(`"And she'd owe me a small favor. Later. Nothing that needs a name tonight."`),
      { flag: "q_livvie_gid_offer" }, LEARN("gideon_x_q_livvie_offer"),
      NOTE("gideon", "Offered to change Livvie's coins into his mainland notes, one for one, no limit. For \"a small favor. Later.\""),
      { talk: true, time: 2 }] },
  { text: "\"Brant said you'd have something for me.\"", when: (s) => PAY_OPEN(s) && UP("gideon")(s) && !(V(s, "q_livvie_payday") === s.day && s.minutes < MIN(20, 45)),
    steps: [ME("\"Brant said you'd have something for me.\""), { scene: "q_livvie_prize" }] }
];
// ── Lucas: Brants Geld, wenn Gideon nicht da ist (ausgehöhlt oder Wirt) und Rowan den Abend verpasst hat ──
OPTS.lucas = [
  { text: "\"Brant said I'd get his eight hundred.\"", when: (s) => PAY_OPEN(s) && !UP("gideon")(s) && !(V(s, "q_livvie_payday") === s.day && s.minutes < MIN(20, 45)),
    steps: [ME("\"Brant said I'd get his eight hundred.\""), { scene: "q_livvie_prize" }] }
];
// ── Mama und Rafa: Dose und Essen ──
OPTS.odalys = [
  { text: "\"Could the Commons do something for Livvie?\"", when: (s) => OPEN_(s) && NF("q_livvie_mama")(s) && TIN_PICK(s, s.day + 1) != null,
    steps: [ME("\"Could the Commons do something for Livvie?\""),
      SAY("odalys", `"I know." She doesn't turn round from the stove. "I know everything in this kitchen before it is in this kitchen."`),
      SAY("odalys", (s) => `She points the spoon at you. "${TIN_PICK(s, s.day + 1) === s.day + 1 ? "Tomorrow" : cap(DAYNAME(TIN_PICK(s, s.day + 1)))}, at dinner. You say nothing. I say nothing. The tin goes round. And she eats. I am watching her plate from now."`),
      { flag: "q_livvie_mama" }, SET("q_livvie_mama_day", (s) => TIN_PICK(s, s.day + 1)), C.kind("Mama", "watched her plate, every night"),
      { talk: true, time: 2 }] }
];
OPTS.rafa = [
  { text: "\"Livvie's not eating again.\"", when: (s) => OPEN_(s) && NF("q_livvie_rafa")(s) && MET_("rafa")(s),
    steps: [ME("\"Livvie's not eating again.\""),
      SAY("rafa", `"I know. I see her plate. I see the plate she doesn't have."`),
      SAY("rafa", `"I'll make too much. I always make too much. This week I'll make too much where she's standing."`),
      { flag: "q_livvie_rafa" }, C.kind("Rafa", "made too much, every night, where she was standing"),
      { talk: true, time: 2 }] }
];
// ── Freunde: ihr Name am Schalter (ab Friendly; darunter eine Absage, an dem Tag nicht noch einmal) ──
const ASKN = "\"Would you send a money order for Livvie? Her coins, your name.\"";
const NAMEASK = (id, yes, no) => ({ text: ASKN,
  when: (s) => OPEN_(s) && F("q_livvie_names")(s) && NF("q_livvie_ask_" + id)(s) && !C.hasSlot(s, id) && V(s, "q_livvie_no_" + id) !== s.day && UP(id)(s),
  steps: [ME(ASKN),
    { when: (s) => BONDN(s, id) < 1, jump: "no" },
    ...yes, C.slot(id), C.kind(NM(id), "their name at the harbor counter"), { flag: "q_livvie_ask_" + id }, { talk: true, time: 2 }, { end: true },
    { label: "no" }, ...no, SET("q_livvie_no_" + id, (s) => s.day), { talk: true, time: 1 }] });
OPTS.rana = [NAMEASK("rana",
  [SAY("rana", `"Thana's?" A long look. "Fine."`), SAY("rana", `"Don't tell her I said fine first. She'll write it down."`)],
  [SAY("rana", `"If Thana wants my name, Thana can ask for it." A beat. "She won't. That's her problem, not yours."`)])];
OPTS.inya = [NAMEASK("inya",
  [SAY("inya", `"A money order is a promise with a stamp on it." She takes out the notebook. "I keep promises. Put me down. I'll check you did."`)],
  [SAY("inya", `"Livvie hasn't asked me. I only sign what the person it's for has asked for. That's policy. It's a good policy."`)])];
OPTS.baylee = [NAMEASK("baylee",
  [SAY("baylee", `"Yup."`), N("A pause."), SAY("baylee", `"Name's not doing anything else."`)],
  [SAY("baylee", `"Don't know you that well."`), N("A pause."), SAY("baylee", `"Get her to ask."`)])];
OPTS.nathan = [NAMEASK("nathan",
  [SAY("nathan", `"YES. Obviously YES. Do I have to write it? I'll write it. NATHAN WHISPER. Big letters, so they can see it from the boat."`)],
  [SAY("nathan", `"I would! I WOULD! But I don't know if I'm allowed, and I don't know you that well yet, and Mama says never sign anything you can't read upside down."`)])];
OPTS.tobias = [NAMEASK("tobias",
  [SAY("tobias", `"Her coins, my name." A level look. "Ain't nothing to it. Put it down."`), SAY("tobias", `"And you never asked me, Vance. Yeah?"`)],
  [SAY("tobias", `"Ain't my business, Vance. I ain't lending my name to a bloke I barely know."`)])];
STORY.talkExtra.push((id) => OPTS[id] || null);
})(defineWorld, defineScene);
</script>
