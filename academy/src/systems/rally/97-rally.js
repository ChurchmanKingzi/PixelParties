<script>/* 97-rally.js */
// GESCHLOSSENES MODUL „Rallye“ (97-rally.js und 97a…97t). Story-Autoren müssen diese Dateien NICHT lesen. Schnittstelle (nur lesen):
//   STORY.rally.done(s) · live(s) · rank(s) Platz von Rowans Team · marbles(s) · tokens(s) · DAY, TEAM (Rowans Team). Alles andere ist intern.
// ERSTSEMESTER-RALLYE („Town Rally“, Tag 2 ab 16:00, Port Mulligan; angekündigt um 14:00, Inya holt Rowan um 15:50 ab) — KERN. Spielgestalter 6.12.2026 (Planung im Gespräch):
//   · Alte Stadttradition: Die First-Years werden zu Teams GELOST (alle Kragenfarben gemischt) und sammeln Murmeln aus Lavaglas an
//     Stationen in der Stadt. Ein POOL von zehn Stationen, FÜNF beliebige reichen. Wer an einer Station nie weiterkommt, nimmt eine andere.
//   · ZEIT: Während der Rallye steht die Spieluhr (window.ppTimeFrozen, _tail.html addTime). Sie springt NUR in festen Schritten: jede
//     Murmel +RL.STEP Minuten ab 16:00 (RL.advance). Laufen, Reden, Duelle, Niederlagen, Wiederholungen kosten keine Spielzeit.
//   · WERTUNG (Spielgestalter 8.12.2026: „Es zählen NUR Versuche“; vorher ein versteckter Echtzeit-Timer, der Laufen und Reden mitzählte
//     und Rowan trotz fast fehlerfreier Rallye weit hinten einsortierte): Rallye-Zeit = Stadtuhr beim Einlaufen mit fünf Murmeln (die Uhr
//     rückt NUR je Murmel um RL.STEP vor: immer 19:20, also 200 Minuten) + RL.MISS_PEN je Fehlversuch an einer Station (RL.MISS, RL.FAIL;
//     Meldung „+15 min“ sofort, Stand im HUD und auf dem Laufzettel) + RL.LOSS_PEN je verlorenem Brett im Gauntlet. Laufen, Reden,
//     Nachdenken kosten nichts. Die anderen Teams (RL.TEAMS) haben dieselbe Rechnung mit festen Werten (arr, miss, fin), passend zur Tafel
//     (sie laufen später ein als Rowan). Siegerteam: mehrere Booster pro Person.
//   · RALLYE-DECK: Jedes Team spielt dasselbe schwache, generische Creature-Deck (RL.BASE, nur Commons). Gewonnene Karten landen in der
//     Rallye-Sammlung (s.rally.owned); der Spieler baut sie SELBST ein (RL.EDIT: Deck-Builder des Spiels mit eigener Sammlung). Nichts
//     wird automatisch getauscht. Nach der Rallye behält er Deck und Karten (zweites Deck in S.decks, Karten in S.owned als common).
//   · RALLYE-MÜNZEN („Rally Tokens“, Messing mit Stadtwappen): liegen in der Stadt (RL.find), gibt es an Stationen und von Leuten
//     (RL.TOKENS). Ausgegeben werden sie EINMAL: bei der Fischauktion um 18:00 (Station „auction“, festes Ereignis, eine Chance).
//   · FINALE: Team-Gauntlet am Market Square, sobald fünf Murmeln da sind (Ereignis rl_finale_call). Alle drei des Teams spielen je
//     gegen einen Gegner; Ashton und Victoria haben VORGEGEBENE Ergebnisse, nur Rowans Partien zählen für die Wertung.
// DATEIEN: 97-rally.js (dieser Kern: Zustand, Uhr, Timer, Murmeln, Münzen, Kartenwahl, Deck, Laufzettel, Tafel, Anzeige, Ereignisse),
//   97a…97k (Stationen), 97t (Teams auf der Karte, Start, Finale, Siegerehrung). Schnittstelle: STORY.rally (unten, „API“).
// SPIELSTAND: s.rally = { phase: ""|"on"|"auction"|"finale"|"done", ms, m: { station: Reihenfolge }, tok, st: { station: {…} },
//   owned: { Karte: { common: n } }, deck, found: { id: 1 }, pen, fin: [], offer: [], log: [] }.
(function (world, scene) {
const W = STORY.world, L = W.locations;
const RL = STORY.rally = STORY.rally || {};
const HM = (h, m) => h * 60 + (m || 0);

// ═══════════ Konstanten ═══════════
RL.DAY = 2; RL.START = HM(16); RL.STEP = 40; RL.AUCTION = HM(18); RL.NEED = 5; RL.FACTOR = 3.5; RL.END = HM(20, 30);
RL.LOSS_PEN = 15;                       // Rallye-Minuten Aufschlag je verlorener Finalpartie
RL.MISS_PEN = 15;                       // Rallye-Minuten Aufschlag je Fehlversuch an einer Station
RL.TEAM = ["victoria", "ashton"];       // Rowans Team (gelost): Rowan (Commons, grau), Victoria (Rare, blau), Ashton (Spectral, weiß-gold)
RL.TOKEN = "Rally Token";               // Name der Münze im Text (Mehrzahl: Rally Tokens)

// Teams (gelost, ausdrücklich gemischt). Rivalen mit Szenen: inya, gideon, magnus, georgie, jessica. Die übrigen stehen nur auf der Tafel.
// arr: Einlauf mit fünf Murmeln (Minuten ab 16:00, passend zu m); miss: Fehlversuche an Stationen; fin: Ergebnis der drei Finalrunden
// (Teamsiege 0–3); m: wie viele Murmeln das Team zu welcher Uhrzeit hat (Tafel, ab 16:00 in RL.STEP-Schritten).
// Endzeiten (arr + 15 × miss + 15 × verlorene Bretter): Gideon 4:26, Georgie 4:37, Inya 4:42, Magnus 4:45, Rana 4:58, Jessica 5:05,
// Tobias 5:21, Fiona 5:28, Maisie 5:34, Branden 5:43, Sammy 6:15. Rowan: 3:20 + 0:15 (Ashton verliert fest) + 0:15 je Fehlversuch
// + 0:15, wenn er gegen Gideon verliert → fehlerfrei Platz 1; bis drei Fehlversuche (mit Sieg im Gauntlet) noch vorn, danach rutscht er ab.
RL.TEAMS = {
  rowan:   { members: ["rowan", "victoria", "ashton"] },
  inya:    { members: ["inya", "eberhart", "anni"], arr: 237, miss: 2, fin: 2, m: [0, 1, 2, 2, 3, 4, 5, 5] },
  gideon:  { members: ["gideon", "livvie", "noor"], arr: 251, miss: 0, fin: 2, m: [0, 1, 1, 2, 3, 4, 4, 5] },
  magnus:  { members: ["magnus", "baylee", "sunny"], arr: 240, miss: 1, fin: 1, m: [0, 1, 2, 3, 3, 4, 5, 5] },
  georgie: { members: ["georgie", "freya", "marit"], arr: 262, miss: 1, fin: 3, m: [0, 0, 1, 2, 3, 3, 4, 5] },
  jessica: { members: ["jessica", "nathan", "pippa"], arr: 260, miss: 1, fin: 1, m: [0, 1, 1, 2, 2, 3, 4, 5] },
  branden: { members: ["branden", "trixie", "cas"], arr: 268, miss: 3, fin: 1, m: [0, 0, 1, 1, 2, 3, 4, 5] },
  fiona:   { members: ["fiona", "ed", "teobalt"], arr: 253, miss: 4, fin: 2, m: [0, 1, 1, 2, 3, 3, 4, 5] },
  tobias:  { members: ["tobias", "hedda", "rafa"], arr: 246, miss: 3, fin: 1, m: [0, 1, 2, 2, 3, 4, 4, 5] },
  sammy:   { members: ["sammy", "leona", "eloise"], arr: 270, miss: 4, fin: 0, m: [0, 0, 1, 1, 2, 2, 3, 5] },
  maisie:  { members: ["maisie", "dmitri", "junho"], arr: 259, miss: 3, fin: 1, m: [0, 1, 1, 2, 2, 3, 4, 5] },
  rana:    { members: ["rana", "viktor", "mikoto"], arr: 253, miss: 2, fin: 2, m: [0, 1, 2, 2, 3, 3, 4, 5] },
};
RL.RIVALS = ["inya", "gideon", "magnus", "georgie", "jessica"];
// Teamnamen auf der Tafel: Fischname und die Vornamen aller drei (RL.teamLabel in 97t); ohne 97t „Team <Vorname des Kapitäns>“

// Startdeck „Siege Crew“ (Rallye-Decks gemessen 7.12.2026, CPU gegen CPU, je 48 Spiele): Ralzish/Orthos/Ingo, Schadens-Creatures und
// Artifacts, viel Gold über Wealth/Ingo, nur Commons, keine Playsets guter Karten (gute Karten je 1–2×). Gegen mittlere Structure Decks
// ≈ 29 % Siege (gewollt schwach), gegen die Rivalen-Rallye-Decks (academy/data/decks/rally/rally_<team>.txt, dieselbe Basis mit 6–9 Upgrades)
// 40 % roh, 62 % mit sechs Upgrades. Das Potion Deck wirkt nur über Alchemy (ohne Alchemy spielt die CPU keine einzige Potion);
// Level-3-Creatures kommen erst mit mehr Summoning Magic ins Spiel – darum sind Alchemy und Summoning Magic die stärksten Upgrades.
RL.BASE = RL.BASE || { id: "rally", name: "Town Rally", heroes: ["Wall Breaker General Ralzish", "Orthos, the Loyal Guard Dog", "Ingo, Investor of Evil"],
  main: { "Aggressive Town Guard": 2, "Alchemy": 1, "Bird": 4, "Book of Doom": 2, "Buttap": 2, "Cannon Tower": 1, "Capture Net": 2, "Cavalry": 2,
    "Doomed Pirate": 2, "Empty Armor": 2, "Field Cannon": 1, "Golden Ankh": 1, "Haressassin": 1, "Horned Demon": 3, "Play Money": 1, "Pocket Catapult": 3,
    "Powder Keg": 1, "Realmniversal Emperor": 1, "Smug Coin": 1, "Snow Cannon": 2, "Spearman": 2, "Summoning Magic": 7, "Suspicious Monster": 2,
    "The Golden Abomination": 1, "Toughness": 1, "Treasure Chest": 3, "Undurdle": 1, "Wealth": 3, "Wheels": 1, "Wire Hatchling": 2, "Zira Racer": 2 },
  potions: { "Healing Potion": 1, "Poison Vial": 1, "Resuscitation Potion": 1, "Tears of Creation": 2 } };
// Karten, die man an Stationen wählen kann (1 aus 3, RL.PICK): 38 generische Upgrades (Abilities zuerst, dann Creatures, Artifacts, Potions)
RL.UP = RL.UP || ["Alchemy", "Summoning Magic", "Performance", "Toughness",
  "Mr. Jiggles", "Haressassin", "Aggressive Town Guard", "Assault Eagle", "Angler Angel", "Field Cannon", "Cannon Tower", "3-Headed Giant",
  "Fruit Bat, Nosferapple", "The Spawn Mother", "Psychic Scout", "Wise Village Elder", "Monster Nest", "Duigno, the Flaming Phoenix",
  "Moonlight Butterfly", "Bomb Mite", "Empty Armor", "Lamenting Knight", "Potion Juggler",
  "Magnetic Glove", "Cute Cheese", "The Yeeting", "Dark Gear", "Deepsea Idol", "Field Standard", "Wheels", "Snow Cannon", "Alchemic Journal",
  "Resuscitation Potion", "Elixir of Quickness", "Monster in a Bottle", "Acid Vial", "Elixir of Immortality", "Magnetic Potion"];
// Abilities (beliebig viele Kopien im Deck): RL.PICK bietet sie immer wieder an
RL.ABILITIES = ["Alchemy", "Summoning Magic", "Performance", "Toughness", "Wealth"];

// ═══════════ Zustand ═══════════
const st = RL.st = (s) => { if (!s.rally || typeof s.rally !== "object") s.rally = { phase: "", ms: 0, m: {}, tok: 0, st: {}, owned: {}, deck: null, found: {}, pen: 0, fin: [], offer: [], log: [] }; return s.rally; };
const ph = (s) => (s && s.rally && s.rally.phase) || "";
RL.on = (s) => ph(s) === "on";                                         // freies Spielen in der Stadt
RL.live = (s) => ["on", "auction", "finale"].indexOf(ph(s)) >= 0;      // Rallye läuft (Uhr steht)
RL.done = (s) => ph(s) === "done";
RL.marbles = (s) => (s && s.rally ? Object.keys(s.rally.m || {}).length : 0);
RL.has = (s, id) => !!(s && s.rally && s.rally.m && s.rally.m[id]);
RL.sst = (s, id) => { const r = st(s); return (r.st[id] = r.st[id] || {}); };   // Zustand einer Station (frei belegbar: tries, stage, …)
RL.failed = (s, id) => !!(s && s.rally && s.rally.st && s.rally.st[id] && s.rally.st[id].failed);
RL.open = (s, id) => RL.on(s) && !RL.has(s, id) && !RL.failed(s, id) && RL.marbles(s) < RL.NEED;   // Station noch spielbar
RL.tokens = (s) => (s && s.rally ? s.rally.tok || 0 : 0);

// ═══════════ Stationen ═══════════
// RL.station({ id, name, place, host, clue, color, once }) — place: Ortsid (Stempelort o. ä.), clue: Rätselzeile für den Laufzettel,
// color: Murmelfarbe (Schlüssel aus MARBLE_COL), once: nur ein Versuch (Draft, Auktion). Die Szene schreibt jede Stationsdatei selbst.
RL.STATIONS = RL.STATIONS || {}; RL.ORDER = RL.ORDER || [];
RL.station = (d) => { if (!d || !d.id) return null; if (!RL.STATIONS[d.id]) RL.ORDER.push(d.id); RL.STATIONS[d.id] = Object.assign({ color: "red", once: false }, d); return RL.STATIONS[d.id]; };

// ═══════════ Uhr ═══════════
// Uhr steht, solange die Rallye läuft; RL.advance setzt sie in festen Schritten weiter (nur diese Stelle schreibt s.minutes)
window.ppTimeFrozen = (s) => RL.live(s);
RL.clockAt = (n) => RL.START + n * RL.STEP;
RL.advance = (s, n) => { s.minutes = Math.max(s.minutes, RL.START) + (n == null ? RL.STEP : n); };

// ═══════════ Wertung: nur Versuche ═══════════
// Früher ein Echtzeit-Timer (s.rally.ms); RL.CLOCK bleibt als Schritt in den Stationsszenen stehen, zählt aber nichts mehr.
let clockOn = false;
RL.CLOCK = (on) => ({ run: () => { clockOn = !!on; } });
// Fehlversuch an einer Station: +RL.MISS_PEN Rallye-Minuten, sofort als Meldung. s.rally.miss = Zahl, s.rally.missLog = [Station …]
RL.miss = (s, id) => {
  const r = st(s); r.miss = (r.miss || 0) + 1; (r.missLog = r.missLog || []).push(id);
  try { const d = RL.STATIONS[id] || {}; setTimeout(() => { try { toast("", "+" + RL.MISS_PEN + " min · failed attempt", (d.name ? d.name + ". " : "") + "Petra's register: " + RL.fmt(RL.score(S)) + " so far."); sfx("ui_cancel", .35); } catch (e) {} }, 400); } catch (e) {}
};
RL.MISS = (id) => ({ run: (s) => RL.miss(s, id) });
RL.misses = (s) => (s && s.rally && s.rally.miss) || 0;
// Rallye-Minuten bis jetzt: Stadtuhr seit 16:00 (rückt nur je Murmel vor) + Fehlversuche; dazu im Finale s.rally.pen (verlorene Bretter)
RL.minutes = (s) => Math.max(0, ((s && s.minutes) || RL.START) - RL.START);
RL.score = (s) => Math.min(RL.NEED, RL.marbles(s)) * RL.STEP + RL.misses(s) * RL.MISS_PEN + ((s && s.rally && s.rally.pen) || 0);
RL.fmt = (min) => { min = Math.max(0, Math.round(min)); const h = Math.floor(min / 60), m = min % 60; return (h ? h + " h " : "") + m + " min"; };

// ═══════════ Murmeln ═══════════
// Farben (Palette): Grundton, Licht, Schatten
const MARBLE_COL = { red: ["#b5171c", "#e94e53", "#6a1c14"], blue: ["#2f539d", "#4e82cb", "#14285a"], green: ["#29663f", "#5bbd7e", "#1a4128"],
  gold: ["#d1a148", "#fbc86a", "#8b5b04"], violet: ["#7e41ba", "#b278ed", "#47117e"], teal: ["#1788bd", "#7ce9dc", "#2d4362"],
  orange: ["#cf5f00", "#f29a3e", "#7d3911"], rose: ["#ec7f79", "#f9b3b3", "#9d342f"], pearl: ["#a5b0c0", "#e6e6e6", "#59606e"], obsidian: ["#3e3e51", "#7e7d9b", "#12101f"] };
RL.MARBLE_COL = MARBLE_COL;
const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// Murmel 12 × 12: Umriss, Grundton, Schatten unten rechts im Bayer-Raster, Lavaglas-Schliere im Lichtton, Glanzpunkt oben links
RL.marbleCanvas = (color, empty) => {
  const c = document.createElement("canvas"); c.width = 12; c.height = 12; c.setAttribute("data-pp-px", "aus");
  const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const [b, l, d] = MARBLE_COL[color] || MARBLE_COL.obsidian;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    const dx = x - 5.5, dy = y - 5.5, r = Math.sqrt(dx * dx + dy * dy);
    if (r > 5.6) continue;
    if (r > 4.6) { P(x, y, "#12101f"); continue; }
    if (empty) { if ((x + y) % 2 === 0) P(x, y, "#3e3e51"); continue; }
    let col = b; const t = (dx + dy) / 6.5;
    if (t > .25 && BAY[y & 3][x & 3] < Math.round((t - .25) * 22)) col = d;
    if (Math.abs(dy - Math.sin(dx * .9) * 1.6 - .5) < .7 && dx > -3.5 && dx < 3.5) col = l;   // Schliere
    P(x, y, col);
  }
  if (!empty) { P(3, 3, "#ffffff"); P(4, 3, l); P(3, 4, l); }
  return c;
};
// Schritt: Murmel der Station vergeben (einmal), Uhr +RL.STEP, Meldung mit Murmelbild und Ton; Fortschritt im Protokoll
RL.MARBLE = (id) => ({ run: (s) => {
  const r = st(s); if (r.m[id]) return;
  r.m[id] = Object.keys(r.m).length + 1; RL.advance(s); r.log.push([id, r.ms]);
  try {
    const d = RL.STATIONS[id] || {}, n = Object.keys(r.m).length;
    setTimeout(() => { try { const t = toast("up", "Marble: " + (d.name || id), n + " / " + RL.NEED + (n >= RL.NEED ? " · to the Market Square!" : "")); if (t) t.insertBefore(RL.marbleCanvas(d.color), t.firstChild); sfx("ping", .5); if (window.playSFX) window.playSFX("booster_glitter", { dedupe: 0, category: null, delay: 120 }); } catch (e) {} }, 60);
  } catch (e) {}
} });
// Station endgültig verloren (Draft, Auktion): kein weiterer Versuch
RL.FAIL = (id) => ({ run: (s) => { RL.sst(s, id).failed = s.day * 1440 + s.minutes; RL.miss(s, id); } });   // Station verloren = Fehlversuch

// ═══════════ Münzen ═══════════
RL.TOKENS = (n, why) => ({ run: (s) => { const r = st(s); r.tok = Math.max(0, (r.tok || 0) + n);
  try { setTimeout(() => { try { toast("", (n >= 0 ? "+" : "") + n + " " + RL.TOKEN + (Math.abs(n) === 1 ? "" : "s"), why || (r.tok + " in your pocket")); sfx(n >= 0 ? "gold_gain" : "ui_click", .35); } catch (e) {} }, 40); } catch (e) {} } });
// Fundstellen: RL.find({ id, map, tx, ty, n, text, label }) — Stelle auf der Karte, nur während der Rallye, einmal
RL.FINDS = RL.FINDS || [];
RL.find = (f) => { if (f && f.id && !RL.FINDS.some(x => x.id === f.id)) RL.FINDS.push(f); };

// ═══════════ Rallye-Sammlung und Kartenwahl ═══════════
const addCard = (s, n, k) => { const o = st(s).owned; const e = (o[n] = o[n] || {}); e.common = Math.max(0, (e.common || 0) + (k || 1)); };
RL.addCard = addCard;
// RL.showCard(Karte, Überschrift, Zeile): neue Karte in der Rallye-Box mit Kartenbild zeigen, wie jede gewonnene Karte (cards-ui.js io.revealCards)
RL.showCard = (c, head, body) => { try { setTimeout(() => { try { if (typeof io !== "undefined" && io && io.revealCards) io.revealCards([[c, 1, "common", { head: head || "Rally box", body: body || c }]]); else toast("", head || "Rally box", body || c); sfx("draw", .45); } catch (e) {} }, 40); } catch (e) {} };
// RL.PICK(o): drei Karten aus o.pool (Standard RL.UP), ohne die, von denen schon o.max (2) GEWONNENE Stück (über RL.BASE hinaus) in der Rallye-Sammlung liegen; Abilities immer; Spieler
// wählt eine. o.n: Anzahl Angebote (3). o.prompt: Text vor der Wahl.
RL.PICK = (o) => { o = o || {}; const n = o.n || 3, max = o.max || 2;
  const opt = (i) => { const x = { when: (s) => !!(st(s).offer || [])[i], steps: [{ run: (s) => { const c = st(s).offer[i]; if (c) { addCard(s, c, 1); st(s).offer = []; st(s).log.push(["pick", c]); RL.showCard(c, "Rally box", c); } } }] };
    Object.defineProperty(x, "text", { enumerable: true, get: () => { try { return "Take " + ((S.rally.offer || [])[i] || "a card"); } catch (e) { return "Take a card"; } } });
    Object.defineProperty(x, "hint", { enumerable: true, get: () => { try { const c = (S.rally.offer || [])[i]; return c ? RL.cardLine(c) : ""; } catch (e) { return ""; } } });
    // Kartenbild in der Auswahl (choose() in _tail.html)
    Object.defineProperty(x, "card", { enumerable: true, get: () => { try { return (S.rally.offer || [])[i] || ""; } catch (e) { return ""; } } });
    return x; };
  return [
    { run: (s) => { const pool = (typeof o.pool === "function" ? o.pool(s) : o.pool) || RL.UP, own = st(s).owned;
      const won = (c) => ((own[c] || {}).common || 0) - (((RL.BASE.main || {})[c] || 0) + ((RL.BASE.potions || {})[c] || 0));   // nur gewonnene Kopien zählen
      const free = pool.filter(c => RL.ABILITIES.indexOf(c) >= 0 || won(c) < max), out = [];
      while (out.length < n && free.length) out.push(free.splice(Math.floor(Math.random() * free.length), 1)[0]);
      st(s).offer = out; st(s).offerNone = out.length === 0; } },
    { when: (s) => (st(s).offer || []).length > 0, prompt: o.prompt || "Pick one for your rally deck. It goes into your rally box; you build it in yourself.", choice: [0, 1, 2, 3, 4].slice(0, n).map(opt) },
    { when: (s) => !!st(s).offerNone && !o.quiet, text: "(Your rally box has every card on offer already.)" },
  ]; };
RL.cardLine = (n) => { try { const c = window.PPCards && window.PPCards.card ? window.PPCards.card(n) : null; if (!c) return ""; return [c.t, c.lv != null && c.lv !== "" ? "Lv " + c.lv : "", c.hp ? c.hp + " HP" : ""].filter(Boolean).join(" · "); } catch (e) { return ""; } };

// ═══════════ Rallye-Deck ═══════════
const clone = (x) => JSON.parse(JSON.stringify(x));
RL.deck = (s) => { const r = st(s); if (!r.deck) r.deck = clone(RL.BASE); return r.deck; };
RL.init = (s) => { const r = st(s); r.deck = clone(RL.BASE); r.owned = {};
  for (const z of ["main", "potions"]) for (const [n, k] of Object.entries(RL.BASE[z] || {})) addCard(s, n, k);
  for (const h of RL.BASE.heroes) addCard(s, h, 1); };
// Duell mit dem Rallye-Deck: wie ein normaler Duell-Schritt, nur deckOverride = aktuelles Rallye-Deck (zur Laufzeit gelesen)
RL.DUEL = (o) => { const d = Object.assign({}, o); Object.defineProperty(d, "deckOverride", { enumerable: true, get: () => { try { return clone(RL.deck(S)); } catch (e) { return null; } } }); return d; };
// Prüfen wie cards-ui.js problems(), aber gegen die Rallye-Sammlung
RL.problems = (s) => { const d = RL.deck(s), own = st(s).owned, out = [], sum = (o) => Object.values(o || {}).reduce((a, k) => a + k, 0);
  if ((d.heroes || []).length !== 3) out.push("Needs exactly 3 Heroes.");
  if (sum(d.main) !== 60) out.push("Main deck needs exactly 60 cards (" + sum(d.main) + "/60).");
  const pot = sum(d.potions); if (pot !== 0 && (pot < 5 || pot > 15)) out.push("Potion Deck must have 0 or 5–15 cards.");
  const used = {}; for (const z of ["main", "potions"]) for (const [n, k] of Object.entries(d[z] || {})) used[n] = (used[n] || 0) + k; for (const h of d.heroes || []) used[h] = (used[h] || 0) + 1;
  for (const [n, k] of Object.entries(used)) { const have = (own[n] || {}).common || 0; if (k > have) out.push(n + ": the rally box has " + have + ", the deck uses " + k + "."); }
  return out.length ? out : (window.PPCards && window.PPCards.rules && window.PPCards.rules(d)) || []; };   // dieselben Regeln prüft der Server
// Deck-Builder mit der Rallye-Sammlung (game-bridge.js io.editCustomDeck); im Artefakt ohne Spiel: Hinweis
RL.edit = async () => {
  if (typeof io === "undefined" || !io || typeof io.editCustomDeck !== "function") { try { toast("", "Rally deck", "The deck builder only opens in the game."); } catch (e) {} return; }
  const was = clockOn; clockOn = false;
  try { const res = await io.editCustomDeck(clone(RL.deck(S)), clone(st(S).owned)); if (res && res.heroes) mutate(s => { const d = clone(res); d.id = "rally"; d.name = RL.deck(s).name || "Town Rally"; st(s).deck = d; }); }
  catch (e) { console.warn("[Rallye] Deck", e); }
  clockOn = was;
};
RL.EDIT = { fx: "rl:edit" };
// Nach der Rallye: Deck und Karten gehören Rowan (zweites Deck), Münzen verfallen (97t tauscht Reste vorher ein)
RL.keep = (s) => { const r = st(s);
  s.owned = s.owned || {}; s.collection = s.collection || {};
  for (const [n, byR] of Object.entries(r.owned || {})) { const k = byR.common || 0; if (!k) continue; const o = (s.owned[n] = s.owned[n] || {}); o.common = (o.common || 0) + k; s.collection[n] = (s.collection[n] || 0) + k; }
  if (!Array.isArray(s.decks)) s.decks = s.deck ? [clone(s.deck)] : [];
  const d = clone(RL.deck(s)); d.id = "rally" + s.day; d.name = "Town Rally";
  if (!s.decks.some(x => x && x.id === d.id)) s.decks.push(d); };

// ═══════════ io.fx-Haken für Rallye-Minispiele ═══════════
// Stationen melden asynchrone Abläufe an: RL.fx("rl:name", async (io, arg) => {…}); in Szenen { fx: "rl:name" } (wartet).
RL.FX = RL.FX || {};
RL.fx = (name, f) => { RL.FX[name] = f; };
RL.fx("rl:edit", async () => { await RL.edit(); });
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => {
  try { if (typeof io === "undefined" || !io) return; const fx0 = io.fx;
    io.fx = async (name, ms) => { if (typeof name === "string" && name.indexOf("rl:") === 0) { const k = name.split("|")[0], f = RL.FX[k]; if (f) { try { return await f(io, name.slice(k.length + 1)); } catch (e) { console.error("[Rallye] fx", name, e); } } return; } return fx0 ? fx0(name, ms) : undefined; };
  } catch (e) { console.warn("[Rallye] fx", e); }
});

// ═══════════ Figuren und Stellen ═══════════
// RL.npc(id, lid, [map, x, y], scene, cond, o): Figur nur während der Rallye (cond(s) zusätzlich). Weil sie in W.locations steht, gilt die
// Figur in 94-town-0.js als „beschäftigt“ und ihr normaler Platz bleibt leer (busy), ebenso bei 90-people.js-Plätzen mit when.
RL.npc = (id, lid, spot, sc, cond, o) => { if (!L[lid]) { console.warn("[Rallye] Ort fehlt:", lid); return; }
  const objs = (L[lid].objects = L[lid].objects || []), key = "rl_" + id + "@" + lid + (o && o.tag ? "#" + o.tag : "");
  const meet = (s) => !!(s.flags || {})["met_" + id], name = (W.cast[id] && W.cast[id].name) || (DATA.people[id] && DATA.people[id].name) || id;
  const base = Object.assign({ sprite: id, scene: sc, spot, free: true }, o || {});
  objs.push(Object.assign({}, base, { id: key, label: (DATA.alias && DATA.alias[id]) || name, when: (s) => RL.live(s) && (!cond || cond(s)) && !meet(s) }));
  objs.push(Object.assign({}, base, { id: key + "_m", label: name, when: (s) => RL.live(s) && (!cond || cond(s)) && meet(s) }));
};
// Stellen (Fundstellen der Münzen, Stationsaushänge): window.ppSpotProviders
RL.SPOTS = RL.SPOTS || [];   // weitere Stellen anderer Rallye-Dateien: () => [{ id, label, map, tx, ty, act }]
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    if (typeof S === "undefined" || !S || !RL.on(S)) return [];
    const out = [];
    for (const f of RL.FINDS) if (!st(S).found[f.id]) out.push({ id: "rlf:" + f.id, label: f.label || "Something glints", map: f.map, tx: f.tx, ty: f.ty, act: () => RL.pickUp(f) });
    for (const p of RL.SPOTS) { try { out.push(...(p() || [])); } catch (e) {} }
    return out;
  });
}
RL.pickUp = (f) => { if (typeof S === "undefined" || !S || st(S).found[f.id] || busy) return;
  mutate(s => { const r = st(s); r.found[f.id] = 1; r.tok = (r.tok || 0) + (f.n || 1); });
  try { CMAP.say("Rally Token", f.text || ("A brass " + RL.TOKEN + " with the town crest, wedged where nobody looks. Somebody hid it for the rally."), true); } catch (e) {}
  try { toast("", "+" + (f.n || 1) + " " + RL.TOKEN + ((f.n || 1) === 1 ? "" : "s"), st(S).tok + " in your pocket"); sfx("gold_gain", .35); } catch (e) {}
  try { refresh(); } catch (e) {} };

// ═══════════ Sperren ═══════════
if (STORY.travel && STORY.travel.block) STORY.travel.block("rally", (s) => RL.live(s) ? "Not in the middle of the rally. Victoria and Ashton would never forgive you. Ashton might." : null);

// ═══════════ Laufzettel (Overlay) ═══════════
const esc_ = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
const CSS = ".rlSheet{max-width:720px}.rlSheet h2{margin:0 0 4px}.rlSheet .sub{color:var(--dim);margin:0 0 10px}" +
  ".rlSheet ol{list-style:none;margin:0;padding:10px;background:#ebdcc1;color:#12101f;box-shadow:0 0 0 3px #a89370,0 0 0 6px #12101f}" +
  ".rlSheet li{display:flex;gap:10px;align-items:flex-start;padding:5px 0;border-bottom:2px solid #ccb799}.rlSheet li:last-child{border-bottom:0}" +
  ".rlSheet li canvas{width:24px;height:24px;image-rendering:pixelated;flex:none}.rlSheet li b{font-weight:400}.rlSheet li small{display:block;color:#59606e}" +
  ".rlSheet li.done{color:#29663f}.rlSheet li.gone{color:#886c44;text-decoration:line-through}.rlSheet .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}" +
  "#rlHud{position:absolute;left:8px;top:34px;z-index:6;display:none;gap:4px;align-items:center;padding:4px 6px;background:#12101f;box-shadow:0 0 0 2px #a89370,0 0 0 4px #12101f;font-size:16px}" +
  "#rlHud canvas{width:24px;height:24px;image-rendering:pixelated}#rlHud .tok{color:var(--gold);margin:0 4px 0 6px}#rlHud .tm{color:#ebdcc1;margin:0 4px}#rlHud button{padding:0 6px;font-size:15px;box-shadow:none}";
let cssDone = false;
const ensureCss = () => { if (cssDone || typeof document === "undefined") return; cssDone = true; const e = document.createElement("style"); e.textContent = CSS; document.head.appendChild(e); };
RL.sheet = () => {
  if (typeof S === "undefined" || !S) return; ensureCss();
  const o = document.getElementById("overlay"); if (!o) return;
  const r = st(S), n = RL.marbles(S);
  const mi = RL.misses(S);
  let h = "<div class=\"rlSheet\"><h2>Town Rally · Team sheet</h2><p class=\"sub\">Any five marbles. " + n + " / " + RL.NEED + " so far · " + (r.tok || 0) + " " + RL.TOKEN + "s · Fish auction at six sharp, one chance only.<br>" +
    "Rally time so far: <b>" + RL.fmt(RL.score(S)) + "</b> (" + n + " × " + RL.STEP + " min for marbles" + (mi ? ", " + mi + " failed attempt" + (mi === 1 ? "" : "s") + " × " + RL.MISS_PEN + " min" : ", no failed attempts") + "). Only attempts count: walking and talking are free.</p><ol>";
  RL.ORDER.forEach((id, i) => { const d = RL.STATIONS[id], got = RL.has(S, id), gone = RL.failed(S, id);
    // d.progress(s) (optional): kurzer Zwischenstand der Station hinter der Notiz, z. B. „Cleared so far: 1 of 3.“ (97c)
    let pr = ""; if (!got && !gone && typeof d.progress === "function") { try { pr = String(d.progress(S) || ""); } catch (e) { pr = ""; } }
    h += "<li class=\"" + (got ? "done" : gone ? "gone" : "") + "\" data-m=\"" + esc_(d.color) + "\" data-e=\"" + (got ? "" : "1") + "\"><canvas></canvas><div><b>" + (i + 1) + ". " + esc_(d.clue || d.name) + "</b>" +
      "<small>" + (got ? "Marble collected: " + esc_(d.name) : gone ? "Closed for your team." : esc_(d.note || "") + (pr ? " " + esc_(pr) : "")) + "</small></div></li>"; });
  h += "</ol><div class=\"row\"><button id=\"rlDeck\">Rally deck</button><button id=\"rlBoard\">Scoreboard</button><button id=\"ovok\">Close</button></div></div>";
  o.hidden = false; o.innerHTML = h;
  o.querySelectorAll("li").forEach(li => { const cv = li.querySelector("canvas"), src = RL.marbleCanvas(li.dataset.m, li.dataset.e === "1"); cv.width = 12; cv.height = 12; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0); });
  document.getElementById("ovok").onclick = () => { o.hidden = true; o.innerHTML = ""; };
  document.getElementById("rlDeck").onclick = async () => { o.hidden = true; o.innerHTML = ""; await RL.edit(); };
  document.getElementById("rlBoard").onclick = () => RL.board();
  try { sfx("ui_click", .3); } catch (e) {}
};
// Tafel: Murmeln aller Teams zur aktuellen Uhrzeit (fester Plan RL.TEAMS[k].m), Rowans echter Stand
RL.teamName = (k) => { const t = RL.TEAMS[k]; if (!t) return k; if (typeof RL.teamLabel === "function") { try { const x = RL.teamLabel(k); if (x) return x; } catch (e) {} }
  if (k === "rowan") return "Team " + ((S && S.vars && S.vars.pn) || "Dexter");
  const c = (W.cast && W.cast[k]) || {}; return "Team " + String(c.name || k).split(" ")[0]; };
RL.boardRows = (s) => { const step = Math.max(0, Math.min(7, Math.floor((s.minutes - RL.START) / RL.STEP)));
  return Object.keys(RL.TEAMS).map(k => ({ k, name: RL.teamName(k), n: k === "rowan" ? RL.marbles(s) : (RL.TEAMS[k].m || [])[step] || 0 })).sort((a, b) => b.n - a.n || (a.k === "rowan" ? -1 : 0)); };
RL.board = () => {
  if (typeof S === "undefined" || !S) return; ensureCss();
  const o = document.getElementById("overlay"); if (!o) return;
  let h = "<div class=\"rlSheet\"><h2>Scoreboard · Market Square</h2><p class=\"sub\">Chalk, updated by Tomi every time somebody runs in with a marble.</p><ol>";
  for (const row of RL.boardRows(S)) h += "<li" + (row.k === "rowan" ? " class=\"done\"" : "") + "><div><b>" + esc_(row.name) + "</b><small>" + row.n + " / " + RL.NEED + " marbles</small></div></li>";
  h += "</ol><div class=\"row\"><button id=\"ovok\">Close</button></div></div>";
  o.hidden = false; o.innerHTML = h;
  document.getElementById("ovok").onclick = () => { o.hidden = true; o.innerHTML = ""; };
};

// ═══════════ Anzeige auf der Karte (Murmeln, Münzen, Laufzettel) ═══════════
let hudKey = "";
const hud = () => {
  if (typeof document === "undefined" || typeof S === "undefined") return;
  let el = document.getElementById("rlHud");
  const show = !!S && RL.live(S) && (() => { try { return view === "map"; } catch (e) { return false; } })();
  if (!show) { if (el) el.style.display = "none"; return; }
  ensureCss();
  if (!el) { const host = document.getElementById("mapRoot") || document.body; el = document.createElement("div"); el.id = "rlHud"; host.appendChild(el); }
  const ids = Object.keys(st(S).m).sort((a, b) => st(S).m[a] - st(S).m[b]), key = ids.join(",") + "|" + RL.tokens(S) + "|" + RL.misses(S);
  el.style.display = "flex";
  if (key === hudKey && el.childNodes.length) return; hudKey = key;
  el.innerHTML = "";
  for (let i = 0; i < RL.NEED; i++) { const id = ids[i]; el.appendChild(RL.marbleCanvas(id ? (RL.STATIONS[id] || {}).color : "obsidian", !id)); }
  const t = document.createElement("span"); t.className = "tok"; t.textContent = RL.tokens(S) + " tokens"; el.appendChild(t);
  // Rallye-Zeit bis jetzt (nur Murmeln und Fehlversuche zählen)
  const tm = document.createElement("span"); tm.className = "tm"; tm.textContent = RL.fmt(RL.score(S)) + (RL.misses(S) ? " (" + RL.misses(S) + " miss" + (RL.misses(S) === 1 ? "" : "es") + ")" : ""); el.appendChild(tm);
  const b = document.createElement("button"); b.textContent = "Sheet"; b.onclick = (e) => { e.stopPropagation(); RL.sheet(); }; el.appendChild(b);
  const b2 = document.createElement("button"); b2.textContent = "Deck"; b2.onclick = (e) => { e.stopPropagation(); RL.edit(); }; el.appendChild(b2);
};
if (typeof window !== "undefined" && window.setInterval) setInterval(() => { try { hud(); } catch (e) {} }, 400);

// ═══════════ Ereignisse ═══════════
// Ankündigung (14:00, nach der Tour: rl_notice) und Start (15:50, Inya holt Rowan ab: rl_start; Inhalt beider in 97t-rally-teams.js);
// Auktion (97k, Szene rl_auction); Finale (97t, Szene rl_finale). Spielgestalter 8.12.2026: Tour bis 14:00, die Zeit bis 16:00 ist frei.
const TOUR_OVER = (s) => !(s.flags || {}).or_tour_started || !!(s.flags || {}).or_tour_done || !!(s.flags || {}).or_tour_left;
W.events.push(
  { id: "rl_notice", scene: "rl_notice", day: RL.DAY, from: "14:00", to: "15:50", when: (s) => !ph(s) && TOUR_OVER(s) && !(s.flags || {}).rl_notice },
  { id: "rl_start", scene: "rl_start", day: RL.DAY, from: "15:50", to: "23:00", when: (s) => !ph(s) && TOUR_OVER(s) },
  { id: "rl_auction_call", scene: "rl_auction", day: RL.DAY, when: (s) => RL.on(s) && s.minutes >= RL.AUCTION && !RL.sst(s, "auction").done && !RL.failed(s, "auction") && !RL.has(s, "auction") },
  { id: "rl_finale_call", scene: "rl_finale", day: RL.DAY, when: (s) => RL.on(s) && RL.marbles(s) >= RL.NEED }
);
// Platzhalter, solange die Inhaltsdateien fehlen (werden von ihnen überschrieben, weil sie später laden)
if (!STORY.scenes.rl_notice) scene("rl_notice", { steps: [{ flag: "rl_notice" }, { text: "ACADEMY NOTICE: the Town Rally, Market Square, four o'clock." }] });
if (!STORY.scenes.rl_start) scene("rl_start", { steps: [
  { text: "Town Rally: the first-years are drawn into teams on the Market Square." },
  { run: (s) => { const r = st(s); r.phase = "on"; s.minutes = Math.max(s.minutes, RL.START); RL.init(s); s.flags.follow_victoria = true; s.flags.follow_ashton = true; } }] });
if (!STORY.scenes.rl_auction) scene("rl_auction", { steps: [{ run: (s) => { RL.sst(s, "auction").done = 1; } }] });
if (!STORY.scenes.rl_finale) scene("rl_finale", { steps: [{ run: (s) => { st(s).phase = "done"; RL.keep(s); s.flags.town_shops_open = true; s.flags.follow_victoria = false; s.flags.follow_ashton = false; s.minutes = Math.max(s.minutes, RL.END); } }] });
// Begleiter: Victoria und Ashton folgen Rowan während der Rallye (Gesprächsszenen rl_tv / rl_ta in 97t)
DATA.followers = DATA.followers || {};
DATA.followers.victoria = "rl_tv"; DATA.followers.ashton = "rl_ta";
if (!STORY.scenes.rl_tv) scene("rl_tv", { steps: [{ say: "victoria", text: "\"The sheet says five. I have counted them twice.\"" }] });
if (!STORY.scenes.rl_ta) scene("rl_ta", { steps: [{ say: "ashton", text: "\"Lead on, Vance. I'll supply the charm.\"" }] });
})(defineWorld, defineScene);
</script>
