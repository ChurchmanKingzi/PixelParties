<script>/* 71-q-gideon-file.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Die Akte (Quest „The File“, 71-q-gideon.js; QUESTS.md › Gideon, Schritt 3 bis 6). Ein Mann, dem Gideons Familie
// Geld schuldet, will bis Sonntag ein Papier über Rowan. Rowan und Gideon bauen eine Akte, die ganz wahr und ganz nutzlos ist.
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DAS MATERIAL: Karteikarten im Kasten (s.vars.gfile.box). Jede Karte hat eine Überschrift, an die sie gehört (fits), einen kurzen Titel
//   (Pixelschrift auf der Karte), wer es gesagt hat und was (say, im Wortlaut: daraus muss der Spieler die Quelle erschließen) und
//   verdeckte Eigenschaften: wahr (tru), prüfbar über welche der sechs Quellen, die der Mann schon liest (src: file = die Aufnahmeakte,
//   corridor = Annis Flurbuch, ladder = das Ladder-Brett samt öffentlicher Replays, ledger = Zeyneps Ledger, post = Catis Postheft,
//   terrace = das Terrassenbuch, 71-q-gideon-book.js), benutzbar (use: { kind, id }: ein Hebel oder ein Name, über den er an jemanden
//   herankommt), hat er schon (known: steht in der Aufnahmeakte). Rowans eigene Karten legt start() in den Kasten; die übrigen gibt
//   give(key) (Gesprächsoptionen der Quest, das Terrassenbuch, Gideons Aushilfe).
// DAS RÄTSEL (open(s), Pixel-Oberfläche, Maus): sechs Überschriften (Family, Money, Habits, Game, Friends, Weakness), darunter der Kasten.
//   Klick auf eine Karte hebt sie an (blinkt), Klick auf eine Überschrift legt sie dort ab (die alte geht zurück in den Kasten); Ziehen
//   geht auch. Klick auf eine abgelegte Karte nimmt sie wieder heraus. Unter der Leinwand der Wortlaut der Karte, auf die der Zeiger
//   zeigt (oder der angehobenen). Knöpfe: „Hand Gideon the draft“, „Clear the file“, „Not tonight“. Der letzte Entwurf liegt beim
//   Öffnen wieder auf dem Tisch.
// DIE REGELN (judge, eindeutig): Gideon nennt GENAU EINEN Einwand je Entwurf, den ersten in dieser Reihenfolge (Überschriften jeweils
//   von Family bis Weakness): 1 leere Überschrift, 2 Karte unter der falschen Überschrift, 3 benutzbar (Hebel oder Name), 4 unwahr,
//   5 von keiner der sechs Quellen gedeckt, 6 mehr als eine Karte, die er schon hat („He counts padding.“; der Einwand nennt die
//   zweite). Kein Einwand: die Akte ist sauber.
// LÖSBARKEIT (geprüft für alle Flag-Kombinationen, ok(s) unten): Family hat immer „Aunt Dee“ (known), Game immer „Terraces“; Money
//   „No post“/„18 grams“ (Cati, nur ohne Geld nach Hause, s.post.home) oder „Prize“ (Zeyneps Ledger, Placements PW); Habits „Out by
//   ten“ (Anni ab Friendly) oder „Post day“ (Rowan, wenn er je etwas geschickt hat); Weakness „Worst rate“ (Magnus) oder „Turn three“
//   (Georgie ab Friendly); Friends nur „Mr. Pryce“ aus dem Terrassenbuch. Ist für eine Überschrift keine gültige Karte mehr zu
//   bekommen (Geber fehlt, ausgehöhlt, Wirt, zu wenig Zuneigung), gibt Gideon mit seinem Einwand eine Aushilfskarte (assist_*),
//   aus Quellen, die er selbst kennt. Darum ist jede Akte lösbar.
// FOLGEN (send(s, how)): am Sonntag schickt Gideon die beste Fassung (wenigste Verstöße; bei Gleichstand die spätere), ohne Entwurf
//   seine eigene, wahre Akte (how "own": Tante Dees Waschsalon, Hebel „rent“). Gespeichert in s.vars.gfile.sent: { day, how, slots,
//   clean, levers: [kind], exposed: [id], empty, unver, pad, quote }. Für spätere Szenen (marrow_e1/e2, nicht gebaut):
//   quote(s) zitiert einen harmlosen Eintrag in Marrows Mund („I understand …“), lever(s) nennt den ersten Hebel (rent, money_home,
//   phone, stage_fright, pride), exposed(s) die bloßgestellte Figur.
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf wie 71-q-georgie-stitch.js), Rahmen aus
//   harten box-shadow-Ringen, 3×5-Pixelschrift, Blinken per Takt (400 ms, steps). Klänge: Karte anheben (ui_click), ablegen (placement),
//   zurück in den Kasten (discard), Unmögliches (ui_error), Akte leeren (booster_strip), Entwurf übergeben (reveal), Öffnen (shuffle).
//
// SCHNITTSTELLE (STORY.gfile)
//   start()            Schritt: Rowans eigene Karten in den Kasten (einmal; je nach Stand: Money order nur mit s.post.home > 0)
//   give(key)          Schritt: Karte in den Kasten (einmal)            has(s, key), box(s), count(s) (Zahl der Entwürfe)
//   open(s)            im fx-Schritt: Promise mit dem Entwurf { slots } (null = geschlossen ohne Übergabe oder keine Oberfläche)
//   record()           Schritt: den zuletzt übergebenen Entwurf werten und merken (s.vars.gfile.last = Urteil)
//   last(s)            letztes Urteil { ok, rule, h, k, k2, assist } oder null;  objection(s) Gideons Satz dazu;  assistLine(s)
//   includes(s, key)   steht die Karte im letzten Entwurf?             clean(s) war ein Entwurf sauber?
//   send(how)          Schritt: am Sonntag abschicken (einmal); sent(s), result(s), quote(s), lever(s), exposed(s)
//   judge(s, slots)    reine Prüfung;  ok(s) gibt es (jetzt oder später) für jede Überschrift eine gültige Karte?
//   CARDS, HEADS, SOURCES
// SPIELSTAND (nur hier geschrieben): s.vars.gfile = { box: [keys], slots, drafts: [{ day, slots, n }], last, pending, sent, started,
//   hints: { h: n } }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const SV = (s) => { s.vars = s.vars || {}; const g = s.vars.gfile || (s.vars.gfile = {}); g.box = g.box || []; g.drafts = g.drafts || []; g.hints = g.hints || {}; return g; };
const peek = (s) => (((s && s.vars) || {}).gfile) || {};
const FL = (s, k) => !!(((s && s.flags) || {})[k]);
const NOT_HOST = (id, s) => { try { return FL(s, "memories_back_" + id) || !(s.day >= 27 && typeof STORY.visitorHost === "function" && STORY.visitorHost(s) === id); } catch (e) { return true; } };
const UP = (id, s) => !FL(s, id + "_hollowed") && NOT_HOST(id, s);
const BONDN = (s, id) => { try { return typeof BOND === "function" ? BOND(s, id) : 1; } catch (e) { return 1; } };
const MET = (s, id) => FL(s, "met_" + id);
const KNOWSK = (s, k) => { try { return typeof KNOWS === "function" ? KNOWS(s, k) : false; } catch (e) { return false; } };
const POST = (s) => (s && s.post) || {};
const HOME = (s) => (POST(s).home || 0) > 0;
const SENT_ANY = (s) => (POST(s).n || 0) > 0;
const LETTERS = (s) => KNOWSK(s, "cati_7") || ((POST(s).out || []).some(o => o && o.kind === "letter"));
const PW = (s) => ["placement_rana", "placement_r2", "placement_r3"].filter(k => (s.duels || {})[k] === "won").length;
const LOST_GEORGIE = (s) => { const d = s.duels || {}; const ks = Object.keys(d).filter(k => k.indexOf("georgie") >= 0); return ks.some(k => d[k] === "lost") && !ks.some(k => d[k] === "won"); };
const me = (s) => { try { return INIT(s) + ". " + LNAME(s); } catch (e) { return "Vance"; } };

// ═══════════════ Überschriften und Quellen ═══════════════
const HEADS = [["family", "Family"], ["money", "Money"], ["habits", "Habits"], ["game", "Game"], ["friends", "Friends"], ["weakness", "Weakness"]];
const HN = {}; for (const [k, n] of HEADS) HN[k] = n;
const SOURCES = { file: "the admission file", corridor: "Miss Brandt's corridor book", ladder: "the ladder board", ledger: "Miss Arslan's ledger",
  post: "Miss Fagundes's post book", terrace: "the terrace book" };

// Pippas Abzug: die Figur, der Rowan am nächsten ist (unter denen, die Pippa fotografiert haben könnte), und wo
const PHOTO_WHO = [["freya", "on the jetty after dark"], ["tobias", "on the Spectral stairs"], ["inya", "outside the arcade"], ["fiona", "at the bonfire pit"],
  ["maisie", "by the Commons generator"], ["nathan", "on the bungalow steps"]];
const AFFV = (s, id) => { try { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; return (A[id] != null ? A[id] : (A["default"] != null ? A["default"] : 8)) + (((s.vars || {})["aff_" + id]) || 0); } catch (e) { return 0; } };
const photoOf = (s) => { let best = PHOTO_WHO[PHOTO_WHO.length - 1], bv = -1e9;
  for (const p of PHOTO_WHO) { if (!MET(s, p[0]) || !UP(p[0], s)) continue; const v = AFFV(s, p[0]); if (v > bv) { bv = v; best = p; } }
  return best; };
const NAMEOF = (id) => { try { return (DATA && DATA.chars && DATA.chars[id] && DATA.chars[id].name) || id.charAt(0).toUpperCase() + id.slice(1); } catch (e) { return id.charAt(0).toUpperCase() + id.slice(1); } };
const FULL = { freya: "Freya Nordlicht", tobias: "Tobias Crowe", inya: "Inya Bell", fiona: "Fiona Blackwood", maisie: "Maisie Voltage", nathan: "Nathan Whisper" };
const PRIZE = (s) => ["a Resuscitation Potion from the council's tin", "fifteen Smug Coins from the council's tin", "one Booster Pack", "two Booster Packs and a prismatic Gathering Storm"][PW(s)];

// ═══════════════ Die Karten ═══════════════
// who: rowan | <figur> | book | gideon. avail(s): könnte Rowan sie (noch) bekommen? (für die Aushilfe; Rowans eigene sind immer da)
const T = () => true;
const CARDS = {
  // Rowans eigene (start)
  aunt: { h: "family", label: "AUNT DEE", who: "rowan", known: true, src: () => "file", tru: T,
    say: () => "Yours: \"Raised by my Aunt Dee, over her laundromat, in a port town up north where it rains.\" (He has it already: it's in the admission file.)",
    m: "you were raised by an aunt" },
  sundays: { h: "family", label: "SUNDAY CALL", who: "rowan", src: () => null, tru: T, use: () => ({ kind: "aunt_phone", id: "dee" }),
    say: () => "Yours: \"Aunt Dee phones the Commons on Sundays. I take it on the porch.\"" },
  laundry: { h: "money", label: "LAUNDROMAT", who: "rowan", known: true, src: () => "file", tru: T, use: () => ({ kind: "rent" }),
    say: () => "Yours: \"The laundromat's never had a good year. The boiler, mostly.\" (The household income is on the scholarship form in the admission file.)" },
  phone: { h: "money", label: "OLD PHONE", who: "rowan", src: () => null, tru: T, use: () => ({ kind: "phone" }),
    say: () => "Yours: \"My phone's cracked corner to corner. I folded sheets for a year to pay for it.\"" },
  money_order: { h: "money", label: "MONEY ORDER", who: "rowan", src: () => "post", tru: HOME, use: () => ({ kind: "money_home" }),
    say: () => "Yours: \"I send part of the stipend home. Money orders, at Cati's window.\"" },
  post_day: { h: "habits", fits: ["habits"], label: "POST DAY", who: "rowan", src: () => "post", tru: SENT_ANY,
    say: () => "Yours: \"I write home most weeks. Cati has every one in her book.\"", m: "you write home most weeks" },
  top10: { h: "game", label: "TOP TEN", who: "rowan", known: true, src: () => "ladder", tru: T, use: () => ({ kind: "pride" }),
    say: () => "Yours: \"Top ten on the online ladder, as Best_Tarleinn.\" (The handle is in the admission file.)" },
  one_deck: { h: "game", label: "ONE DECK", who: "rowan", known: true, src: () => "file", tru: T,
    say: () => "Yours: \"One deck for two years. Gather That Storm. Never changed a slot.\" (He has it already: you applied with it.)", m: "you have played one deck for two years" },
  afternoons: { h: "game", label: "TERRACES", who: "rowan", src: () => "ledger", tru: T,
    say: () => "Yours: \"Most afternoons I'm at the Duel Terraces. Zeynep stamps every result.\"", m: "you spend your afternoons on the Terraces" },
  hands: { h: "weakness", label: "SHAKY HANDS", who: "rowan", src: () => null, tru: T, use: () => ({ kind: "stage_fright" }),
    say: () => "Yours: \"My hands shake at a real table until the first card's down.\"" },
  // aus Gesprächen (71-q-gideon.js, „What would you tell a stranger about me?“)
  snores: { h: "habits", label: "SNORES", who: "nathan", src: () => null, tru: T,
    say: () => "Nathan: \"He SNORES! Not like me. Like a kettle that's thinking about it. And he eats two breakfasts, which, fine, so do I.\"",
    avail: (s) => UP("nathan", s) && BONDN(s, "nathan") >= 1, m: "you eat two breakfasts" },
  bestfriend: { h: "friends", label: "NATHAN", who: "nathan", known: true, src: () => "file", tru: T, use: () => ({ kind: "name", id: "nathan" }),
    say: () => "Nathan: \"Best friend: me. Nathan Whisper. Bungalow seven, top bunk. Put that in big letters.\"" },
  sea: { h: "habits", label: "BEFORE SIX", who: "baylee", src: () => null, tru: T,
    say: () => "Baylee: \"Gets up before six.\" A pause. \"Looks at the sea.\"", avail: (s) => UP("baylee", s) && BONDN(s, "baylee") >= 1, m: "you are up before six" },
  round: { h: "habits", label: "OUT BY TEN", who: "anni", src: () => "corridor", tru: T,
    say: () => "Anni: \"Mr. Vance is off Spectral Point before my round at ten. Every time. It is in my book.\"",
    avail: (s) => MET(s, "anni") && UP("anni", s) && BONDN(s, "anni") >= 1, m: "you are always off Spectral Point by ten" },
  grams: { h: "money", label: (s) => HOME(s) ? "26 GRAMS" : LETTERS(s) ? "18 GRAMS" : "NO LETTERS", who: "cati", src: () => "post", tru: T,
    use: (s) => HOME(s) ? { kind: "money_home" } : null,
    say: (s) => HOME(s) ? "Cati: \"Your letters home weigh twenty-six grams when there's a money order in. Eighteen when there isn't. It's in my book.\""
      : LETTERS(s) ? "Cati: \"Your letters home weigh eighteen grams. Every one. Paper and nothing else. It's in my book.\""
      : "Cati: \"Not one letter out under your name. Postcards, I read those out, there's nothing in a postcard but weather. It's in my book.\"",
    avail: (s) => MET(s, "cati") && UP("cati", s), m: (s) => LETTERS(s) ? "your letters home are very light" : "you send nothing home but postcards" },
  prize: { h: "money", label: "PRIZE", who: "zeynep", src: () => "ledger", tru: T,
    say: (s) => "Zeynep: \"Placement afternoon: " + PRIZE(s) + ". The only money paid to you on this island that is written anywhere. It is in the ledger.\"",
    avail: (s) => MET(s, "zeynep") && UP("zeynep", s), m: "the council paid you a placement prize and nothing else" },
  worst_rate: { h: "weakness", label: "WORST RATE", who: "magnus", src: () => "ladder", tru: T,
    say: () => "Magnus: \"Worst matchup on the ladder: slow control decks. Forty-four point one. Fifteen out of thirty-four. It's on the board. Anyone can read it.\"",
    avail: (s) => MET(s, "magnus") && UP("magnus", s), m: "you are weakest against slow decks" },
  turn3: { h: "weakness", label: "TURN THREE", who: "georgie", src: () => "ladder", tru: T,
    say: () => "Georgie: \"Your turn three is usually wrong.\" She considers. \"It's in your replays. Everyone's replays are public. I watched forty.\"",
    avail: (s) => MET(s, "georgie") && UP("georgie", s) && BONDN(s, "georgie") >= 1, m: "your third turn is the weak one" },
  never_georgie: { h: "weakness", label: "MISS SANTA", who: "georgie", src: () => "ledger", tru: LOST_GEORGIE, use: () => ({ kind: "name", id: "georgie" }),
    say: () => "Georgie, very quietly: \"And you've never beaten me. Zeynep wrote it down each time.\"" },
  photo: { h: "friends", label: "THE PRINT", who: "pippa", src: () => null, tru: T, use: (s) => ({ kind: "name", id: photoOf(s)[0] }),
    say: (s) => "Pippa: a print of you and " + (FULL[photoOf(s)[0]] || NAMEOF(photoOf(s)[0])) + ", " + photoOf(s)[1] + ". \"I'd show a stranger this. It's the truest one I've got.\"" },
  // aus dem Terrassenbuch (nach dem Geständnis)
  pryce: { h: "friends", label: "MR. PRYCE", who: "book", src: () => "terrace", tru: T,
    say: (s) => "The terrace book: \"G. Pryce. Guest: " + me(s) + ".\" Plays Mr. Pryce on the Spectral terrace, in the evenings.", m: "you play Mr. Pryce in the evenings" },
  // Gideons Aushilfe (nur, wenn für eine Überschrift sonst nichts Gültiges mehr zu bekommen ist)
  assist_money: { h: "money", label: "PRIZE", who: "gideon", src: () => "ledger", tru: T,
    say: (s) => "Gideon: \"The placement tin. " + PRIZE(s).charAt(0).toUpperCase() + PRIZE(s).slice(1) + ". Miss Arslan writes every prize down.\"", m: "the council paid you a placement prize and nothing else" },
  assist_habits: { h: "habits", label: "SIGNED IN", who: "gideon", src: () => "terrace", tru: T,
    say: () => "Gideon: \"Signed in on the terrace, of an evening; out before ten. I sign; the book keeps the times.\"", m: "you never stay on the terrace past ten" },
  assist_weak: { h: "weakness", label: "ON THE DRAW", who: "gideon", src: () => "ladder", tru: T,
    say: () => "Gideon: \"Your rate going second is worse than going first. Forty-six and a bit. Mr. Prospero would give you the decimal.\"", m: "you lose more going second" },
  assist_family: { h: "family", label: "AUNT DEE", who: "gideon", known: true, src: () => "file", tru: T,
    say: () => "Gideon: \"Raised by an aunt. He has it already.\"", m: "you were raised by an aunt" },
  assist_game: { h: "game", label: "TERRACES", who: "gideon", src: () => "ledger", tru: T,
    say: () => "Gideon: \"Plays the Terraces most afternoons; Miss Arslan stamps it.\"", m: "you spend your afternoons on the Terraces" }
};
for (const k of Object.keys(CARDS)) { const c = CARDS[k]; c.k = k; c.fits = c.fits || [c.h]; }
const LBL = (s, k) => { const c = CARDS[k]; return typeof c.label === "function" ? c.label(s) : c.label; };
const SAYC = (s, k) => { const c = CARDS[k]; return typeof c.say === "function" ? c.say(s) : c.say; };
const USE = (s, k) => { const c = CARDS[k]; return c.use ? c.use(s) : null; };
const SRC = (s, k) => CARDS[k].src(s);
const TRU = (s, k) => !!CARDS[k].tru(s);
const VALID = (s, k, h) => { const c = CARDS[k]; return c.fits.indexOf(h) >= 0 && !USE(s, k) && TRU(s, k) && !!SRC(s, k); };

// ═══════════════ Prüfen ═══════════════
function judge(s, slots) {
  slots = slots || {};
  for (const [h] of HEADS) if (!slots[h] || !CARDS[slots[h]]) return { ok: false, rule: "empty", h };
  for (const [h] of HEADS) if (CARDS[slots[h]].fits.indexOf(h) < 0) return { ok: false, rule: "misfiled", h, k: slots[h] };
  for (const [h] of HEADS) if (USE(s, slots[h])) return { ok: false, rule: "usable", h, k: slots[h] };
  for (const [h] of HEADS) if (!TRU(s, slots[h])) return { ok: false, rule: "untrue", h, k: slots[h] };
  for (const [h] of HEADS) if (!SRC(s, slots[h])) return { ok: false, rule: "unsourced", h, k: slots[h] };
  const kn = HEADS.map(([h]) => h).filter(h => CARDS[slots[h]].known);
  if (kn.length > 1) return { ok: false, rule: "padding", h: kn[1], k: slots[kn[1]], k2: slots[kn[0]] };
  return { ok: true };
}
// alle Verstöße zählen (für „die beste Fassung“)
function faults(s, slots) {
  slots = slots || {}; let n = 0, kn = 0;
  for (const [h] of HEADS) { const k = slots[h]; if (!k || !CARDS[k]) { n += 2; continue; }
    if (CARDS[k].fits.indexOf(h) < 0 || USE(s, k) || !TRU(s, k) || !SRC(s, k)) n++; if (CARDS[k].known) kn++; }
  return n + Math.max(0, kn - 1);
}
// Lösbarkeit: gibt es für jede Überschrift eine gültige Karte (im Kasten, noch zu bekommen oder als Aushilfe) und geht die Polsterregel auf?
const obtainable = (s, h) => Object.keys(CARDS).some(k => { const c = CARDS[k]; if (c.who === "gideon" || !VALID(s, k, h)) return false;
  if ((peek(s).box || []).indexOf(k) >= 0) return true; if (c.who === "book") return true; if (c.who === "rowan") return OWN_IF[k] ? OWN_IF[k](s) : true;
  return !!(c.avail && c.avail(s)); });
const ASSIST = { money: "assist_money", habits: "assist_habits", weakness: "assist_weak", family: "assist_family", game: "assist_game" };
function ok(s) {
  for (const [h] of HEADS) if (!obtainable(s, h) && !ASSIST[h]) return false;
  // höchstens eine bekannte Karte: Family ist immer bekannt; alle anderen Überschriften brauchen eine unbekannte gültige
  for (const [h] of HEADS) { if (h === "family") continue; const any = Object.keys(CARDS).some(k => !CARDS[k].known && VALID(s, k, h)); if (!any) return false; }
  return true;
}

// ═══════════════ Gideons Einwände ═══════════════
const WHY_USE = {
  sundays: "\"Sunday calls.\" Something goes over his face and is gone. \"A name, a day and an hour. He would ring her himself, Mr. Vance, very kindly, and ask after you. Sundays are spoken for.\"",
  laundry: "\"Your aunt's laundromat.\" Very quietly. \"He'd pay her rent, Mr. Vance. Gladly. And from then on he'd own the both of you.\"",
  phone: "\"A cracked phone.\" A small, dry breath. \"He'd send you a new one in a box with a ribbon. You'd say no. You'd say no the second time. It's the fourth box I worry about.\"",
  money_order: "\"Money going home.\" He doesn't look up. \"Then money is short at home, and he has a great deal of it. That isn't a heading; it's a handle.\"",
  grams: "\"Twenty-six grams.\" He taps the number. \"Eight of them are a money order. He reads Miss Fagundes's book, Mr. Vance; he'll do that sum faster than I did.\"",
  top10: "\"Top ten.\" Courteous. \"Pride is a handle too. He'd find you a sponsor, or threaten the ranking. Leave him nothing to polish and nothing to break.\"",
  hands: "\"Shaking hands.\" He lays two gloved fingers on the card, as if to keep it still. \"Stage fright is a fear, Mr. Vance. He'll promise a cure. He has a man for everything.\"",
  bestfriend: "\"Mr. Whisper.\" He sets the card aside, very gently. \"Every name under Friends is a door he can knock on. Mr. Whisper would open it and offer him a sandwich.\"",
  never_georgie: "\"Miss Santa.\" His voice goes even quieter, which you would not have thought possible. \"She is fourteen. He would not hesitate for a moment. No names.\"",
  photo: null
};
const WHY_SRC = {
  sea: "\"Before six, looking at the sea.\" For a moment he doesn't say anything at all. \"It's the best thing in the file. Nobody wrote it down. Keep it that way, and take it out.\"",
  snores: "\"Mr. Whisper's evidence.\" Dry. \"Mr. Whisper is not a source; he is a megaphone. Nobody wrote it down, so he can't check it, and what he can't check, he goes and looks at himself.\""
};
// Namen der Karten, die er schon hat, im Einwand zur Polsterregel (Spieltest 15.12.2026: aus den Großbuchstaben-Titeln wurde „Aunt dee“)
const PADN = { aunt: "Aunt Dee", assist_family: "Aunt Dee", one_deck: "one deck for two years", laundry: "the laundromat", top10: "top ten", bestfriend: "Mr. Whisper" };
function objection(s, r) {
  r = r || (peek(cur(s)).last) || null; s = cur(s); if (!r) return "";
  if (r.ok) return "";
  const H = HN[r.h], k = r.k;
  if (r.rule === "empty") return "\"" + H + " is empty.\" He turns the page round so you can see it. \"He sends empty headings back, Mr. Vance, and then he asks someone else. Someone less careful.\"";
  if (r.rule === "misfiled") return "\"This isn't " + H + ".\" He lifts the card out with two gloved fingers and holds it over " + HN[CARDS[k].h] + ". \"He files things where they go. So must we.\"";
  if (r.rule === "usable") {
    if (k === "photo") { const p = photoOf(s); return "\"Miss Lund's print.\" He looks at it for a long moment. \"" + (FULL[p[0]] || NAMEOF(p[0])) + ", by name and by place. He would know exactly where to stand. No names, Mr. Vance.\""; }
    return WHY_USE[k] || "\"He could use that.\" Flatly. \"Anything he could pay for, cure or reach through comes out.\"";
  }
  if (r.rule === "untrue") return "\"It isn't true.\" He says it without any weight at all. \"He checks everything against a second source. A lie in the file and he reads the rest as lies too.\"";
  if (r.rule === "unsourced") return WHY_SRC[k] || "\"Who wrote that down?\" He waits. \"Nobody. Then he can't check it, and what he can't check, he goes and looks at himself.\"";
  if (r.rule === "padding") { const A = PADN[r.k2] || LBL(s, r.k2).toLowerCase(), B = PADN[k] || LBL(s, k).toLowerCase();
    return "\"" + A.charAt(0).toUpperCase() + A.slice(1) + ", and " + B + ". He has both already.\" He taps them in turn. \"One thing he has, he forgives; it looks like honesty. Two, and he counts padding.\""; }
  return "";
}
// Hinweis, wenn die Lösung noch nicht im Kasten liegt (Friends: das Terrassenbuch; sonst die Quelle, die noch zu holen ist)
function hint(s, r) {
  if (!r || r.ok) return "";
  const box = peek(s).box || [], h = r.h, n = (peek(s).hints || {})[h] || 0;
  const have = box.some(k => VALID(s, k, h));
  if (have) return "";
  if (h === "friends") return n <= 1 ? "\"Whoever you put there, he can reach. Unless it's somebody he already has.\"" : "\"Read the book by the terrace door, Mr. Vance. Read the last lines.\"";
  if (h === "money") return "\"Money is the hard one. Find me something about money that's written down and makes you dull. Miss Fagundes weighs things. Miss Arslan pays things.\"";
  if (h === "weakness") return "\"A weakness he can't buy or cure. Something that only matters at a table. People who watch your games would know.\"";
  if (h === "habits") return "\"A habit somebody writes down. Miss Brandt writes everything down.\"";
  return "";
}

// ═══════════════ Schritte und Abfragen ═══════════════
const addBox = (s, k) => { const g = SV(s); if (g.box.indexOf(k) < 0) g.box.push(k); };
// Rowans eigene Karten, die vom Stand abhängen (kommen dazu, sobald sie stimmen: beim Öffnen und beim Werten)
const OWN_IF = { money_order: HOME, post_day: SENT_ANY };
const seed = (s) => { const g = SV(s); if (!g.started) return; for (const k of Object.keys(OWN_IF)) if (OWN_IF[k](s)) addBox(s, k); };
function start() { return { run: (s) => { const g = SV(s); if (g.started) return; g.started = s.day;
  for (const k of ["aunt", "sundays", "laundry", "phone", "top10", "one_deck", "afternoons", "hands"]) addBox(s, k);
  seed(s); }, _h: ["gfile_start"] }; }
function record() { return { run: (s) => {
  const g = SV(s), d = g.pending; g.pending = null; if (!d || !d.slots) { g.last = null; return; }
  const r = judge(s, d.slots);
  g.slots = Object.assign({}, d.slots);
  g.drafts.push({ day: s.day, slots: Object.assign({}, d.slots), n: faults(s, d.slots) });
  if (!r.ok) { g.hints[r.h] = (g.hints[r.h] || 0) + 1;
    // Aushilfe: für jede Überschrift, für die nichts Gültiges mehr zu bekommen ist, auf einmal (sonst kostete jede einen Abend)
    const add = HEADS.map(([h]) => h).filter(h => !obtainable(s, h) && ASSIST[h] && g.box.indexOf(ASSIST[h]) < 0);
    if (add.length) { for (const h of add) addBox(s, ASSIST[h]); r.assist = add.map(h => ASSIST[h]); } }
  g.last = r; if (r.ok) g.clean = s.day;
}, _h: ["gfile_record"] }; }
const best = (s) => { const D = peek(s).drafts || []; let b = null; for (const d of D) if (!b || d.n <= b.n) b = d; return b; };
const OWN = { family: "aunt", money: "laundry", habits: "snores", game: "top10", friends: "bestfriend", weakness: "hands" };
function summarize(s, slots, how) {
  const levers = [], exposed = []; let empty = 0, unver = 0, kn = 0, quote = null;
  for (const [h] of HEADS) { const k = slots[h]; if (!k || !CARDS[k]) { empty++; continue; }
    const u = USE(s, k); if (u) { if (u.kind === "name") exposed.push(u.id); else levers.push(u.kind); }
    if (!SRC(s, k) || !TRU(s, k)) unver++; if (CARDS[k].known) kn++; }
  for (const h of ["habits", "game", "money", "weakness", "friends", "family"]) { const k = slots[h]; if (k && CARDS[k] && CARDS[k].m && !USE(s, k) && SRC(s, k) && TRU(s, k)) {
    quote = typeof CARDS[k].m === "function" ? CARDS[k].m(s) : CARDS[k].m; break; } }
  return { day: s.day, how, slots: Object.assign({}, slots), clean: judge(s, slots).ok, levers, exposed, empty, unver, pad: kn > 1, quote };
}
function send(how) { return { run: (s) => { const g = SV(s); if (g.sent) return;
  const b = how === "own" ? null : best(s);
  g.sent = b ? summarize(s, b.slots, "draft") : summarize(s, OWN, "own");
}, _h: ["gfile_send", how || "draft"] }; }

// ═══════════════ Oberfläche ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
const C = { K: "#08060c", frame: "#12101f", desk: "#3a2412", deskL: "#4a2a10", folder: "#e0c085", folderD: "#a89370", folderL: "#f7e0b5",
  paper: "#fff8e8", paperD: "#ebdcc1", ink: "#1a1a2e", rule: "#c0141c", line: "#89abdc", sel: "#ff7d00", hov: "#ffdd00", slot: "#b29466",
  bad: "#ef2929", good: "#3b9159", text: "#f7e0b5", dim: "#7e7d9b" };
const GIVER = { rowan: "#3866f0", nathan: "#ff7d00", baylee: "#5b9438", anni: "#c0141c", cati: "#c79e05", zeynep: "#323232", magnus: "#fc69c6",
  georgie: "#3b9159", pippa: "#a952ff", book: "#6a1c14", gideon: "#e6e6e6" };
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// 3×5-Pixelschrift (Großbuchstaben, Ziffern, . ' - ? , :), fünf Zeilen zu drei Pixeln, Vorschub 4
const GL = {
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."], G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", ".#."], K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"], O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", "##.", ".##"], R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], W: ["#.#", "#.#", "###", "###", "#.#"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"], "3": ["##.", "..#", ".#.", "..#", "##."],
  "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "##.", "..#", "##."], "6": [".##", "#..", "###", "#.#", "###"], "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"], "9": ["###", "#.#", "###", "..#", "##."],
  ".": ["...", "...", "...", "...", ".#."], "'": [".#.", ".#.", "...", "...", "..."], "-": ["...", "...", "###", "...", "..."], "?": ["##.", "..#", ".#.", "...", ".#."],
  ",": ["...", "...", "...", ".#.", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], " ": ["...", "...", "...", "...", "..."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
const textW = (t) => String(t).length * 4 - 1;
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const text = (g, x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r * 3 + c] === "#") R(g, x + i * 4 + c, y + r, 1, 1, col); } };
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 250) / CH) || 2));
};

// Maße in Leinwand-Pixeln
const CWD = 212, CARD_W = 48, CARD_H = 18;
let CHT = 165;   // Höhe nach Kartenzahl (open): Kasten mit mindestens drei Reihen
const SLOT = (i) => ({ x: 4 + (i % 3) * 69, y: 14 + Math.floor(i / 3) * 36, w: 66, h: 33 });
const TRAY_Y = 90;
const TRAY = (i) => ({ x: 4 + (i % 4) * 51, y: TRAY_Y + 10 + Math.floor(i / 4) * 21, w: CARD_W, h: CARD_H });

function open(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    s = cur(s); const g0 = SV(s); seed(s);
    CHT = TRAY_Y + 12 + Math.max(3, Math.ceil(g0.box.length / 4)) * 21;
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const cell = cellOf(CWD, CHT);
    o.hidden = false;
    // feste Höhe der Textzeile unter der Leinwand: sonst springt das mittig gesetzte Fenster beim Anheben einer Karte unter dem Zeiger weg
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(660, CWD * cell + 40) + 'px);margin:0 auto"><h2>' + esc("The File: " + LNAME(s) + ", " + INIT(s) + ".") + '</h2>'
      + '<p style="margin:0 0 6px">One card under each heading. Click a card, then a heading. Click a card in the file to take it out.</p>'
      + '<div id="gfCv"></div><p id="gfBar" style="margin:12px 0 6px;white-space:nowrap"></p><p id="gfInfo" style="height:6.6em;overflow-y:auto;margin:6px 0"></p></div>';
    const c = document.createElement("canvas"); c.width = CWD; c.height = CHT; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CWD * cell + "px;height:" + CHT * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.deskL + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("gfCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("gfInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("gfBar");
    const btn = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.onclick = fn; bar.appendChild(b); return b; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CWD, (e.clientY - r.top) / r.height * CHT]; };

    const st = { slots: Object.assign({}, g0.slots || {}), pick: null, hover: null, hoverSlot: -1, blink: 0, drag: null };
    for (const [h] of HEADS) if (st.slots[h] && g0.box.indexOf(st.slots[h]) < 0) delete st.slots[h];
    const inFile = (k) => HEADS.some(([h]) => st.slots[h] === k);
    const tray = () => g0.box.filter(k => !inFile(k));
    const hitSlot = (x, y) => { for (let i = 0; i < 6; i++) { const r = SLOT(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i; } return -1; };
    const hitTray = (x, y) => { const L = tray(); for (let i = 0; i < L.length; i++) { const r = TRAY(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return L[i]; } return null; };
    const cardAt = (k, x, y, sel, hov) => {
      R(g, x - 1, y - 1, CARD_W + 2, CARD_H + 2, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
      R(g, x, y, CARD_W, CARD_H, C.paper); R(g, x, y + CARD_H - 2, CARD_W, 2, C.paperD);
      R(g, x, y + 3, CARD_W, 1, C.rule); for (let ly = y + 10; ly < y + CARD_H - 2; ly += 4) R(g, x + 2, ly, CARD_W - 4, 1, C.line);
      R(g, x + CARD_W - 4, y, 4, 3, GIVER[CARDS[k].who] || C.dim);
      const L = LBL(s, k); text(g, x + Math.max(1, (CARD_W - textW(L)) >> 1), y + 5, L, C.ink);
    };
    const draw = () => {
      R(g, 0, 0, CWD, CHT, C.desk);
      for (let y = 0; y < CHT; y += 6) R(g, 0, y, CWD, 1, C.deskL);
      const ttl = "FILE: " + String(LNAME(s)).toUpperCase() + ", " + INIT(s) + ".";
      text(g, 4, 4, ttl.length > 50 ? ttl.slice(0, 50) : ttl, C.text);
      HEADS.forEach(([h, n], i) => {
        const r = SLOT(i), hov = st.hoverSlot === i && !!(st.pick || st.drag);
        R(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, hov ? C.hov : C.K);
        R(g, r.x, r.y, r.w, r.h, C.folder); R(g, r.x, r.y, r.w, 1, C.folderL); R(g, r.x, r.y + r.h - 1, r.w, 1, C.folderD);
        R(g, r.x + 2, r.y + 1, textW(n) + 4, 7, C.folderD); text(g, r.x + 4, r.y + 2, n, C.paper);
        const k = st.slots[h], cx = r.x + ((r.w - CARD_W) >> 1), cy = r.y + 11;
        if (k && st.drag !== k) cardAt(k, cx, cy, false, st.hover === k);
        else for (let x = cx; x < cx + CARD_W; x += 2) { R(g, x, cy, 1, 1, C.slot); R(g, x, cy + CARD_H - 1, 1, 1, C.slot); }
      });
      R(g, 0, TRAY_Y - 3, CWD, 1, C.K);
      text(g, 4, TRAY_Y + 2, "THE BOX: " + g0.box.length + " CARDS", C.text);
      tray().forEach((k, i) => { if (st.drag === k) return; const r = TRAY(i); cardAt(k, r.x, r.y, st.pick === k, st.hover === k); });
      if (st.drag && st.dragXY) { const [x, y] = st.dragXY; cardAt(st.drag, Math.round(x - CARD_W / 2), Math.round(y - CARD_H / 2), true, false); }
    };
    const show = (k) => { if (!k) { info(st.pick ? esc(SAYC(s, st.pick)) : (g0.last && !g0.last.ok ? "Last time Gideon said: " + esc(objection(s, g0.last)) : "&nbsp;")); return; }
      info("<b>" + esc(LBL(s, k)) + "</b> (" + esc(HN[CARDS[k].h]) + ")<br>" + esc(SAYC(s, k))); };
    const place = (k, i) => {
      const h = HEADS[i][0];
      for (const [hh] of HEADS) if (st.slots[hh] === k) delete st.slots[hh];
      const old = st.slots[h]; st.slots[h] = k; st.pick = null;
      snd("placement", 0.35, old ? 0.9 : 1.05); show(k); draw();
    };
    const takeOut = (i) => { const h = HEADS[i][0]; const k = st.slots[h]; if (!k) return; delete st.slots[h]; st.pick = null; snd("discard", 0.3, 1.1); show(null); draw(); };
    let downAt = null;
    c.onpointerdown = (e) => {
      const [x, y] = at(e); downAt = [x, y];
      const k = hitTray(x, y); const si = hitSlot(x, y);
      if (k) { st.pick = st.pick === k ? null : k; if (st.pick) snd("ui_click", 0.3); st.drag = null; st.dragCand = k; show(k); draw(); return; }
      if (si >= 0) {
        if (st.pick) { place(st.pick, si); return; }
        const kk = st.slots[HEADS[si][0]]; if (kk) { st.dragCand = kk; st.fromSlot = si; return; }
        snd("ui_error", 0.25); return;
      }
    };
    c.onpointermove = (e) => {
      const [x, y] = at(e);
      if (st.dragCand && downAt && Math.abs(x - downAt[0]) + Math.abs(y - downAt[1]) > 4) { st.drag = st.dragCand; st.dragCand = null; st.pick = null; }
      if (st.drag) { st.dragXY = [x, y]; st.hoverSlot = hitSlot(x, y); draw(); return; }
      const k = hitTray(x, y) || (() => { const si = hitSlot(x, y); return si >= 0 ? st.slots[HEADS[si][0]] : null; })();
      const si = hitSlot(x, y);
      if (k !== st.hover || si !== st.hoverSlot) { st.hover = k; st.hoverSlot = si; show(k); draw(); }
    };
    const up = (e) => {
      const [x, y] = e ? at(e) : [-1, -1];
      if (st.drag) { const k = st.drag; st.drag = null; st.dragXY = null; const si = hitSlot(x, y);
        if (si >= 0) place(k, si); else { for (const [hh] of HEADS) if (st.slots[hh] === k) { delete st.slots[hh]; snd("discard", 0.3, 1.1); } draw(); }
        st.fromSlot = null; downAt = null; return; }
      if (st.dragCand && st.fromSlot != null && e) { takeOut(st.fromSlot); }
      st.dragCand = null; st.fromSlot = null; downAt = null;
    };
    c.onpointerup = up; c.onpointerleave = () => { if (st.drag) { st.drag = null; st.dragXY = null; draw(); } st.dragCand = null; st.fromSlot = null; st.hover = null; st.hoverSlot = -1; draw(); };
    const timer = setInterval(() => { if (!st.pick) return; st.blink++; draw(); }, 400);
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppGfile && window.__ppGfile._live) window.__ppGfile._live = false;
      if (r) { const gg = SV(cur(s)); gg.pending = r; gg.slots = Object.assign({}, r.slots); } else { SV(cur(s)).slots = Object.assign({}, st.slots); } resolve(r); };
    btn("Hand Gideon the draft", () => { snd("reveal", 0.4); end({ slots: Object.assign({}, st.slots) }); });
    btn("Clear the file", () => { if (!HEADS.some(([h]) => st.slots[h])) { snd("ui_error", 0.25); return; } st.slots = {}; st.pick = null; snd("booster_strip", 0.3); show(null); draw(); });
    btn("The rules", () => { snd("ui_click", 0.25); info("1. One entry under every heading. 2. Nothing he can use: no money trouble he could pay, no fear he could cure, no name he could reach. 3. Every entry true, and written down somewhere he already reads: the admission file, Anni's corridor book, the ladder board, Zeynep's ledger, Cati's post book, the terrace book. 4. At most one thing he already has."); });
    btn("Not tonight", () => { snd("discard", 0.25, 0.8); end(null); });
    snd("shuffle", 0.3, 1.1);
    show(null); draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CWD * r.width, r.top + (y + 0.5) / CHT * r.height]; };
    window.__ppGfile = {
      _live: true,
      state: () => JSON.parse(JSON.stringify({ slots: st.slots, pick: st.pick, box: g0.box, tray: tray() })),
      card: (k) => { const L = tray(); const i = L.indexOf(k); if (i >= 0) { const r = TRAY(i); return scr(r.x + CARD_W / 2, r.y + CARD_H / 2); }
        for (let j = 0; j < 6; j++) if (st.slots[HEADS[j][0]] === k) { const r = SLOT(j); return scr(r.x + r.w / 2, r.y + 11 + CARD_H / 2); } return null; },
      slot: (h) => { const j = HEADS.findIndex(x => x[0] === h); if (j < 0) return null; const r = SLOT(j); return scr(r.x + r.w / 2, r.y + 4); },
      judge: () => judge(s, st.slots),
      solution: () => solution(s)
    };
  });
}
// eine gültige Lösung aus dem Kasten (für Prüfungen und den Rauchtest); null, wenn noch keine geht
function solution(s) {
  s = cur(s); const box = peek(s).box || [], out = {}; let known = 0;
  for (const [h] of HEADS) {
    const ok = box.filter(k => VALID(s, k, h)).sort((a, b) => (CARDS[a].known ? 1 : 0) - (CARDS[b].known ? 1 : 0));
    const pick = ok.find(k => !CARDS[k].known) || (known === 0 ? ok[0] : null);
    if (!pick) return null; if (CARDS[pick].known) known++; out[h] = pick;
  }
  return judge(s, out).ok ? out : null;
}

STORY.gfile = {
  HEADS, CARDS, SOURCES,
  start, record, send, judge, ok, open, solution,
  give: (key) => ({ run: (s) => { if (CARDS[key]) addBox(s, key); }, _h: ["gfile_give", key] }),
  has: (s, key) => (peek(cur(s)).box || []).indexOf(key) >= 0,
  box: (s) => (peek(cur(s)).box || []).slice(),
  count: (s) => (peek(cur(s)).drafts || []).length,
  last: (s) => peek(cur(s)).last || null,
  objection: (s) => objection(cur(s)),
  hint: (s) => hint(cur(s), peek(cur(s)).last),
  assistLine: (s) => { const r = peek(cur(s)).last; return r && r.assist ? [].concat(r.assist).map(k => SAYC(cur(s), k)).join(" ") : ""; },
  includes: (s, key) => { const sl = peek(cur(s)).slots || {}; return HEADS.some(([h]) => sl[h] === key); },
  lastDraftHas: (s, key) => { const D = peek(cur(s)).drafts || []; const d = D[D.length - 1]; return !!d && HEADS.some(([h]) => d.slots[h] === key); },
  clean: (s) => !!peek(cur(s)).clean,
  sent: (s) => !!peek(cur(s)).sent,
  result: (s) => peek(cur(s)).sent || null,
  quote: (s) => { const r = peek(cur(s)).sent; return r && r.quote ? "I understand " + r.quote + "." : null; },
  lever: (s) => { const r = peek(cur(s)).sent; return r && r.levers.length ? r.levers[0] : null; },
  exposed: (s) => { const r = peek(cur(s)).sent; return r && r.exposed.length ? r.exposed[0] : null; },
  label: (s, k) => CARDS[k] ? LBL(cur(s), k) : "",
  said: (s, k) => CARDS[k] ? SAYC(cur(s), k) : ""
};
})(defineWorld, defineScene);
</script>
