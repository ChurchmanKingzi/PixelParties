<script>/* 71-q-noor-ruling.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Noors Akte zum Inselfinale und der nachgestellte Zug (Quest „The Ruling“, 71-q-noor.js; QUESTS.md › Noor).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DIE AKTE (Gegenstand „Noor's Case Notes“, Pockets › Case Notes, nur solange Rowan sie trägt): Noor führt jede Aussage mit Quelle und
//   ihrer Randnotiz (kept: zählt als Beweis; aside: verworfen, als Beweis, nicht als Mensch). Einträge: cards (die vier Kartentexte,
//   wörtlich aus data/cards.json), ansel (der Schiedsrichter: Entscheidung und Begründung), merrick_a/_b/_c (Merricks drei Fassungen),
//   vigo (Regel richtig, Zahl falsch), maeve (die Reihenfolge), photo (das Foto hinter dem Tresen: eine Karte in Merricks roter Hülle
//   in Vigos Hand), courier (Caldera Courier der Woche, falsche Karte).
// DER NACHGESTELLTE ZUG (table(s), Pixel-Oberfläche, Maus): Merricks Hand (zwei Karten: das Golden Ankh und eine Karte in roter Hülle)
//   mit Zähler, zwei Felder für Vigos Schritte in Reihenfolge, darunter die zwei Schritte (Toras: Thieving Strike; Arthor: Controlled
//   Attack). Klick auf einen Schritt hebt ihn an, Klick auf ein Feld legt ihn ab; Ziehen geht auch; Klick auf ein belegtes Feld nimmt den
//   Schritt heraus. „Play it through“ spielt den Zug Bild für Bild ab: der Zähler zeigt, wie viele Karten Merrick hält, als Arthor wirkt.
//   Richtig (Angriff, dann Spell): 1 Karte, kein Abwerfen geschuldet (Arthor: „while your opponent has more than 1 card“), das Ankh
//   bleibt. Falsch (Spell, dann Angriff): 2 Karten, Abwerfen geschuldet, Merrick wählt die andere Karte („of their choice“), dann
//   stiehlt Thieving Strike das Ankh. Ergebnis { order: [a, b], held: n } (n = Karten bei Arthors Spell).
// KARTENTEXTE (geprüft 15.12.2026 gegen data/cards.json und cards/effects/*.js): arthor-the-king-of-blackport.js prüft die Handgröße
//   erst, wenn der Spell aufgelöst ist (afterSpellResolved, „<= 1 → nichts“), und kennt keine Ausnahme für zusätzliche Actions
//   (controlled-attack.js: inherentAction); thieving-strike.js stiehlt nur, wenn ein gegnerisches Ziel ≥ 1 Schaden nahm.
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf wie 71-q-gideon-file.js), Rahmen aus
//   harten box-shadow-Ringen, 3×5-Pixelschrift, Bewegung in ganzen Pixeln im 33-ms-Takt, Blinken per Takt. Klänge: anheben (ui_click),
//   ablegen (placement), herausnehmen (discard), Unmögliches (ui_error), leeren (booster_strip), Öffnen (shuffle); im Ablauf: Angriff
//   (slash), Karte fliegt (booster_card_whoosh) und landet (booster_card_land), Spell (spell_cast), Prüfung der Hand (doom_tick),
//   Abwerfen (discard), kein Abwerfen (negate).
//
// SCHNITTSTELLE (STORY.ruling)
//   ITEM                 Name des Gegenstands („Noor's Case Notes“)
//   add(key)             Schritt: Eintrag in die Akte (einmal)            has(s, key), count(s) (Beweise außer cards/ansel), keys(s)
//   merrick(s)           Zahl der Fassungen Merricks                       nextMerrick(s) Schlüssel der nächsten Fassung oder null
//   table(s)             im fx-Schritt: Promise mit { order, held } (null = geschlossen ohne Abspielen oder keine Oberfläche)
//   record()             Schritt: das zuletzt abgespielte Ergebnis merken (s.vars.ruling.last; tries zählt mit)
//   last(s)              letztes Ergebnis oder null; right(s) war es die richtige Reihenfolge?; tries(s)
//   sure(s)              wie sicher Noor urteilt: 2 sicher (Foto und erste Reihenfolge richtig), 1 weniger sicher
//   text(s)              Wortlaut des Urteils (Abschrift; Zeuge über INIT/LNAME)
//   open()               Pockets auf dem Reiter Case Notes öffnen (nur Oberfläche)
//   NOTES                die Einträge
// SPIELSTAND (nur hier geschrieben): s.vars.ruling = { n: { key: Tag }, o: [keys], last, tries, pending }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const SV = (s) => { s.vars = s.vars || {}; const r = s.vars.ruling || (s.vars.ruling = {}); r.n = r.n || {}; r.o = r.o || []; return r; };
const peek = (s) => (((s && s.vars) || {}).ruling) || {};
const ITEM = "Noor's Case Notes";
const me = (s) => { try { return INIT(s) + ". " + LNAME(s); } catch (e) { return "Vance"; } };

// ═══════════════ Die Einträge ═══════════════
const NOTES = {
  cards: { src: "The cards, copied out by Noor", kept: true,
    text: "Arthor, the King of Blackport: \"Whenever this Hero casts a Spell while your opponent has more than 1 card in their hand, they must discard 1 card of their choice.\" Thieving Strike: \"If a target your opponent controls takes damage from this Attack, you may choose a random card from your opponent's hand and add it to your hand.\" Controlled Attack (a Spell): \"Choose a Hero your opponent controls. You may use that Hero's Abilities and active effect this turn as if you controlled it. This counts as an additional Action.\" Golden Ankh: \"Choose a defeated Hero you control and revive it with 100 HP. At the end of this turn, that Hero is defeated again. That effect cannot be negated.\"",
    note: "The text is the text. Nothing on the King's card says 'unless'. Thieving Strike is the one Attack for Toras on Mr. Stahl's printed list." },
  ansel: { src: "Ansel Pruitt, the judge", kept: true,
    text: "He called it at the table: the discard was void, the Ankh went back to Mr. Sloane's hand, play on. His reason: Controlled Attack counts as an additional Action, so it does not set off the King. He was not sure of the reason, which is why he wrote to the committee.",
    note: "The decision is a fact. The reason is a claim. Test the claim against the card." },
  merrick_a: { src: "Merrick Sloane, first telling", kept: false,
    text: "\"Three cards, my friend! Three! The Ankh, a Beer, and something with a dragon on it. And the big man says 'Discard,' and I give him my only hope.\"",
    note: "Set aside. He is not lying. He is telling it." },
  merrick_b: { src: "Merrick Sloane, second telling", kept: false,
    text: "\"Two. Definitely two. The Ankh and a Beer. Red sleeves, both of them; I have used red since I was a boy. One of them went somewhere. I was watching the King.\"",
    note: "Set aside as to the count. Kept: his sleeves were red." },
  merrick_c: { src: "Merrick Sloane, third telling", kept: false,
    text: "\"Just the Ankh and a prayer, my friend. That's all I had when the King came for me. The Ankh and a prayer.\"",
    note: "Set aside. Three counts from one witness are no count at all, even when one of them is right." },
  vigo: { src: "Vigo Stahl", kept: true,
    text: "\"He had two cards. I counted. And the King triggers on every Spell, additional Action or not.\" He counted at the start of his turn, before he moved anything.",
    note: "The rule is right. The count belongs to the start of the turn, not to the moment of the Spell." },
  maeve: { src: "Maeve Tolland, behind the bar", kept: true,
    text: "\"The big one swung first. Then the king did his trick.\" She did not see the cards. She saw the table.",
    note: "Order: Toras first, Arthor second. A witness who did not care which card was which is a good witness for order." },
  // Das Foto hängt in der Ash and Ante (old_lanes__15) hinter dem Tresen zwischen Flaschenregal und Fässern (x 251, Fuß 31, 14×11 Pixel),
  // Klickstelle „The photograph behind the bar“ (15/1); bei einem Umbau der Kneipenkarte mitziehen. Maeves Smalltalk sagt darum „behind the bar“.
  photo: { src: "The photograph behind the bar", kept: true,
    text: "Taken while Mr. Pruitt was thinking. Mr. Stahl's hand is fanned toward the camera: five cards in plain gray sleeves, and one in red. Only Mr. Sloane played in red.",
    note: "A red card in Mr. Stahl's hand. It came out of Mr. Sloane's. The Strike happened, and it happened before anybody called the judge." },
  courier: { src: "The Caldera Courier, the week of the final", kept: false,
    text: "\"STAHL'S KING STRIPS SLOANE; JUDGE PRUITT RULES FOR THE MARKET MAN.\" A quarter column. It has Toras swinging a Heavy Hit.",
    note: "Set aside. There was no Heavy Hit on Mr. Stahl's list. Journalists round." }
};
const ORDER = ["cards", "ansel", "vigo", "maeve", "photo", "merrick_a", "merrick_b", "merrick_c", "courier"];
const EVID = ["vigo", "maeve", "photo", "merrick_a", "courier"];   // zählt für count (Merrick einmal)

const has = (s, k) => !!((peek(cur(s)).n || {})[k]);
const count = (s) => EVID.filter(k => has(s, k)).length;
const merrick = (s) => ["merrick_a", "merrick_b", "merrick_c"].filter(k => has(s, k)).length;
const nextMerrick = (s) => ["merrick_a", "merrick_b", "merrick_c"].find(k => !has(s, k)) || null;
const add = (key) => ({ run: (s) => { if (!NOTES[key]) return; const r = SV(s); if (r.n[key] == null) { r.n[key] = s.day; r.o.push(key); } }, _h: ["ruling", key] });

// ═══════════════ Das Urteil (Abschrift) ═══════════════
const right = (s) => { const l = peek(cur(s)).last; return !!l && l.order[0] === "strike"; };
const sure = (s) => (has(s, "photo") && peek(cur(s)).firstRight) ? 2 : 1;
function text(s) {
  s = cur(s); if (!s) return "";
  const v = s.vars || {}, f = s.flags || {}, by = v.q_noor_req === "merrick" ? (f.q_noor_ansel ? "Mr. Sloane, and then Mr. Pruitt" : "Mr. Sloane") : "Mr. Pruitt";
  const S2 = sure(s) === 2;
  return "IN THE MATTER OF THE ISLAND FINAL, TWELVE YEARS AGO: STAHL AGAINST SLOANE, GAME THREE. Review asked for by " + by + ". "
    + (S2 ? "Finding: " : "Finding, on the balance of what could be found: ")
    + "At the start of Mr. Stahl's turn Mr. Sloane held two cards, one of them a Golden Ankh. "
    + (S2 ? "Toras attacked first with Thieving Strike and took one card at random: not the Ankh. "
      : "It is more likely than not that Toras attacked first with Thieving Strike and took one card at random: not the Ankh. ")
    + "Arthor then cast Controlled Attack. Arthor's effect asks for a discard only while the opponent holds more than one card. Mr. Sloane held one. No discard was owed. "
    + "A card given up to an instruction that did not apply goes back where it was, if nothing has been done with it since; nothing had. "
    + "Mr. Pruitt's ruling, that the Ankh return to Mr. Sloane's hand, was correct. His reason, that Controlled Attack does not set off the King because it counts as an additional Action, was not: the King answers every Spell he casts. "
    + "Mr. Stahl was right about the King and wrong about the count. He counted at the start of the turn; the card counts when the Spell is cast. "
    + "The result stands. N. Al-Sayed, Judge. Witness: " + me(s) + ".";
}

// ═══════════════ Oberfläche: der nachgestellte Zug ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
const C = { K: "#08060c", frame: "#12101f", desk: "#3a2412", deskL: "#4a2a10", felt: "#167927", feltD: "#0f2412", paper: "#fff8e8", paperD: "#ebdcc1",
  ink: "#1a1a2e", red: "#c0141c", redD: "#710122", gray: "#7f7f7f", grayD: "#535353", gold: "#f8ca21", goldD: "#8b5b04", sel: "#ff7d00", hov: "#ffdd00",
  slot: "#b29466", bad: "#ef2929", good: "#3b9159", text: "#f7e0b5", dim: "#7e7d9b", blue: "#3866f0" };
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// 3×5-Pixelschrift wie 71-q-gideon-file.js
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
  ",": ["...", "...", "...", ".#.", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], "!": [".#.", ".#.", ".#.", "...", ".#."], " ": ["...", "...", "...", "...", "..."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
const textW = (t) => String(t).length * 4 - 1;
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 260) / CH) || 2));
};

// Maße in Leinwand-Pixeln
const CWD = 200, CHT = 128;
const STEPS = { strike: { who: "TORAS", what: "THIEVING STRIKE", col: C.red }, spell: { who: "ARTHOR", what: "CONTROLLED ATTACK", col: C.blue } };
const TILE_W = 92, TILE_H = 15;
const SLOT = (i) => ({ x: 6 + i * 96, y: 58, w: TILE_W, h: TILE_H });
const TRAY = (i) => ({ x: 6 + i * 96, y: 90, w: TILE_W, h: TILE_H });
const CARD_W = 14, CARD_H = 19;
const HAND_X = (i, n) => 100 - ((n * (CARD_W + 4) - 4) >> 1) + i * (CARD_W + 4);
const HAND_Y = 14, VIGO_Y = 110, PILE = { x: 168, y: 14 };

function table(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    s = cur(s);
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const cell = cellOf(CWD, CHT);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(640, CWD * cell + 40) + 'px);margin:0 auto"><h2>The corner table: Vigo\'s turn, game three</h2>'
      + '<p style="margin:0 0 6px">Put Vigo\'s two moves in the order the evidence gives. Click a move, then a numbered space. Click a placed move to take it back.</p>'
      + '<div id="nrCv"></div><p id="nrBar" style="margin:12px 0 6px;white-space:nowrap"></p><p id="nrInfo" style="height:5.4em;overflow-y:auto;margin:6px 0"></p></div>';
    const c = document.createElement("canvas"); c.width = CWD; c.height = CHT; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CWD * cell + "px;height:" + CHT * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.deskL + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("nrCv").appendChild(c);
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const T = (x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl[r * 3 + k] === "#") R(x + i * 4 + k, y + r, 1, 1, col); } };
    const info = (t) => { const el = document.getElementById("nrInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("nrBar");
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CWD, (e.clientY - r.top) / r.height * CHT]; };

    // Zustand: Felder, angehobener Schritt, Merricks Hand, Abwurf, Vigos gestohlene Karte, fliegende Karte, Ergebniszeile
    const st = { slots: [null, null], pick: null, hover: null, hoverSlot: -1, blink: 0, drag: null, dragXY: null, busy: false, done: null,
      hand: ["other", "ankh"], pile: [], vigo: [], fly: null, line: "", lineCol: C.text, mark: -1, check: false };
    const inSlot = (k) => st.slots.indexOf(k) >= 0;
    const tray = () => ["spell", "strike"].filter(k => !inSlot(k));
    const hitSlot = (x, y) => { for (let i = 0; i < 2; i++) { const r = SLOT(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i; } return -1; };
    const hitTray = (x, y) => { const L = tray(); for (let i = 0; i < L.length; i++) { const r = TRAY(i); if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return L[i]; } return null; };
    const cardFace = (k, x, y) => {
      R(x - 1, y - 1, CARD_W + 2, CARD_H + 2, C.K);
      if (k === "ankh") { R(x, y, CARD_W, CARD_H, C.gold); R(x, y + CARD_H - 2, CARD_W, 2, C.goldD);
        R(x + 6, y + 3, 2, 10, C.goldD); R(x + 4, y + 6, 6, 2, C.goldD); R(x + 5, y + 2, 4, 1, C.goldD); R(x + 4, y + 3, 1, 3, C.goldD); R(x + 9, y + 3, 1, 3, C.goldD); }
      else { R(x, y, CARD_W, CARD_H, C.red); R(x, y + CARD_H - 2, CARD_W, 2, C.redD); R(x + 2, y + 2, CARD_W - 4, CARD_H - 4, C.redD); T(x + 6, y + 7, "?", C.paper); }
    };
    const tile = (k, x, y, sel, hov) => {
      const d = STEPS[k];
      R(x - 1, y - 1, TILE_W + 2, TILE_H + 2, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
      R(x, y, TILE_W, TILE_H, C.paper); R(x, y + TILE_H - 2, TILE_W, 2, C.paperD); R(x, y, 3, TILE_H, d.col);
      T(x + 5, y + 2, d.who, d.col); T(x + 5, y + 8, d.what, C.ink);
    };
    const draw = () => {
      R(0, 0, CWD, CHT, C.desk);
      for (let y = 0; y < CHT; y += 6) R(0, y, CWD, 1, C.deskL);
      // Merricks Seite
      T(4, 4, "MERRICK", C.text);
      const n = st.hand.length; T(4, 12, "HAND", C.dim);
      R(4, 19, 15, 11, C.K); R(5, 20, 13, 9, st.check ? (st.blink % 2 ? C.hov : C.paper) : C.paper); T(10 - (String(n).length - 1) * 2, 22, String(n), C.ink);
      st.hand.forEach((k, i) => cardFace(k, HAND_X(i, n), HAND_Y));
      T(PILE.x - 6, 4, "PILE", C.dim);
      if (st.pile.length) cardFace(st.pile[st.pile.length - 1], PILE.x, PILE.y); else for (let x = PILE.x; x < PILE.x + CARD_W; x += 2) { R(x, PILE.y, 1, 1, C.slot); R(x, PILE.y + CARD_H - 1, 1, 1, C.slot); }
      if (st.fly) cardFace(st.fly.k, Math.round(st.fly.x), Math.round(st.fly.y));
      // Ergebniszeile
      if (st.line) T(Math.max(2, (CWD - textW(st.line)) >> 1), 42, st.line, st.lineCol);
      // Vigos Zug
      T(4, 50, "VIGO'S TURN", C.text);
      for (let i = 0; i < 2; i++) {
        const r = SLOT(i), k = st.slots[i], hov = st.hoverSlot === i && !!(st.pick || st.drag);
        R(r.x - 1, r.y - 1, r.w + 2, r.h + 2, st.mark === i ? C.sel : hov ? C.hov : C.K); R(r.x, r.y, r.w, r.h, C.feltD);
        if (k && st.drag !== k) tile(k, r.x, r.y, false, st.hover === k);
        else { for (let x = r.x + 2; x < r.x + r.w - 2; x += 2) { R(x, r.y + 1, 1, 1, C.slot); R(x, r.y + r.h - 2, 1, 1, C.slot); } T(r.x + (r.w >> 1) - 1, r.y + 5, String(i + 1), C.slot); }
      }
      T(4, 82, "MOVES", C.dim);
      tray().forEach((k, i) => { if (st.drag === k) return; const r = TRAY(i); tile(k, r.x, r.y, st.pick === k, st.hover === k); });
      // Vigos Hand: die gestohlene Karte
      T(4, VIGO_Y + 2, "VIGO TOOK", C.dim);
      st.vigo.forEach((k, i) => cardFace(k, 44 + i * (CARD_W + 4), VIGO_Y - 4));
      if (st.drag && st.dragXY) { const [x, y] = st.dragXY; tile(st.drag, Math.round(x - TILE_W / 2), Math.round(y - TILE_H / 2), true, false); }
    };
    const CARDTXT = { strike: "Toras attacks with Thieving Strike. If a target Merrick controls takes damage, Vigo takes a random card from Merrick's hand.",
      spell: "Arthor casts Controlled Attack, a Spell. The King: whenever he casts a Spell while the opponent has more than 1 card in hand, they must discard 1 card of their choice." };
    const show = (k) => { if (st.done) return; info(k ? esc(CARDTXT[k]) : st.pick ? esc(CARDTXT[st.pick]) : "Merrick starts the turn with two cards: the Golden Ankh and one more, in his red sleeves."); };
    const place = (k, i) => { if (st.busy || st.done) return; const j = st.slots.indexOf(k); if (j >= 0) st.slots[j] = null; const old = st.slots[i]; st.slots[i] = k; st.pick = null; snd("placement", 0.35, old ? 0.9 : 1.05); show(k); draw(); };
    const takeOut = (i) => { if (st.busy || st.done || !st.slots[i]) return; st.slots[i] = null; st.pick = null; snd("discard", 0.3, 1.1); show(null); draw(); };
    let downAt = null;
    c.onpointerdown = (e) => {
      if (st.busy || st.done) return;
      const [x, y] = at(e); downAt = [x, y];
      const k = hitTray(x, y), si = hitSlot(x, y);
      if (k) { st.pick = st.pick === k ? null : k; if (st.pick) snd("ui_click", 0.3); st.dragCand = k; show(k); draw(); return; }
      if (si >= 0) { if (st.pick) { place(st.pick, si); return; } if (st.slots[si]) { st.dragCand = st.slots[si]; st.fromSlot = si; return; } snd("ui_error", 0.25); }
    };
    c.onpointermove = (e) => {
      if (st.busy || st.done) return;
      const [x, y] = at(e);
      if (st.dragCand && downAt && Math.abs(x - downAt[0]) + Math.abs(y - downAt[1]) > 4) { st.drag = st.dragCand; st.dragCand = null; st.pick = null; }
      if (st.drag) { st.dragXY = [x, y]; st.hoverSlot = hitSlot(x, y); draw(); return; }
      const si = hitSlot(x, y), k = hitTray(x, y) || (si >= 0 ? st.slots[si] : null);
      if (k !== st.hover || si !== st.hoverSlot) { st.hover = k; st.hoverSlot = si; show(k); draw(); }
    };
    const up = (e) => {
      if (st.busy || st.done) return;
      const [x, y] = e ? at(e) : [-1, -1];
      if (st.drag) { const k = st.drag; st.drag = null; st.dragXY = null; const si = hitSlot(x, y);
        if (si >= 0) place(k, si); else { const j = st.slots.indexOf(k); if (j >= 0) { st.slots[j] = null; snd("discard", 0.3, 1.1); } draw(); }
        st.fromSlot = null; downAt = null; return; }
      if (st.dragCand && st.fromSlot != null && e) takeOut(st.fromSlot);
      st.dragCand = null; st.fromSlot = null; downAt = null;
    };
    c.onpointerup = up;
    c.onpointerleave = () => { if (st.busy || st.done) return; if (st.drag) { st.drag = null; st.dragXY = null; } st.dragCand = null; st.fromSlot = null; st.hover = null; st.hoverSlot = -1; draw(); };
    const timer = setInterval(() => { if (!st.pick && !st.check) return; st.blink++; draw(); }, 400);

    // Ablauf Bild für Bild (33 ms, ganze Pixel)
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const fly = async (k, x0, y0, x1, y1, frames) => {
      st.fly = { k, x: x0, y: y0 };
      for (let f = 1; f <= frames; f++) { st.fly.x = Math.round(x0 + (x1 - x0) * f / frames); st.fly.y = Math.round(y0 + (y1 - y0) * f / frames); draw(); await wait(33); }
      st.fly = null;
    };
    let held = null;
    const doStrike = async () => {
      snd("slash", 0.4); st.line = "TORAS HITS. HE TAKES ONE AT RANDOM."; st.lineCol = C.text; draw(); await wait(500);
      if (!st.hand.length) { st.line = "NOTHING LEFT TO TAKE."; draw(); await wait(600); return; }
      // zufällig: in der Nachstellung die Karte, die das Foto zeigt (die rote); ist nur noch das Ankh da, das Ankh
      const i = st.hand.indexOf("other") >= 0 ? st.hand.indexOf("other") : 0;
      const k = st.hand[i], x0 = HAND_X(i, st.hand.length);
      st.hand.splice(i, 1); snd("booster_card_whoosh", 0.35);
      await fly(k, x0, HAND_Y, 44 + st.vigo.length * (CARD_W + 4), VIGO_Y - 4, 14);
      st.vigo.push(k); snd("booster_card_land", 0.35); draw(); await wait(350);
    };
    const doSpell = async () => {
      snd("spell_cast", 0.4); st.line = "ARTHOR CASTS A SPELL. MORE THAN 1 CARD?"; st.lineCol = C.text; st.check = true; draw(); await wait(700);
      for (let i = 0; i < 3; i++) { snd("doom_tick", 0.3, 1 + i * 0.1); await wait(260); }
      st.check = false; held = st.hand.length;
      if (st.hand.length > 1) {
        st.line = st.hand.length + " CARDS. DISCARD OWED: HIS CHOICE."; st.lineCol = C.bad; draw(); await wait(700);
        const i = st.hand.indexOf("other") >= 0 ? st.hand.indexOf("other") : 0, k = st.hand[i], x0 = HAND_X(i, st.hand.length);
        st.hand.splice(i, 1); snd("discard", 0.4);
        await fly(k, x0, HAND_Y, PILE.x, PILE.y, 10); st.pile.push(k); draw(); await wait(350);
      } else { snd("negate", 0.35); st.line = st.hand.length + " CARD. NO DISCARD OWED."; st.lineCol = C.good; draw(); await wait(800); }
    };
    let btnPlay = null;
    const btn = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.onclick = fn; bar.appendChild(b); return b; };
    const reset = () => { Object.assign(st, { hand: ["other", "ankh"], pile: [], vigo: [], fly: null, line: "", mark: -1, check: false, done: null }); held = null; };
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppRuling) window.__ppRuling._live = false;
      if (r) SV(cur(s)).pending = r; resolve(r); };
    const play = async () => {
      if (st.busy) return;
      if (st.done) { reset(); bar.innerHTML = ""; mainButtons(); show(null); draw(); return; }
      if (!st.slots[0] || !st.slots[1]) { snd("ui_error", 0.25); info("Both moves go on the table before it can be played."); return; }
      st.busy = true; st.pick = null; reset(); for (const b of bar.querySelectorAll("button")) b.disabled = true;
      for (let i = 0; i < 2; i++) { st.mark = i; draw(); if (st.slots[i] === "strike") await doStrike(); else await doSpell(); }
      st.mark = -1; st.busy = false;
      const ankh = st.hand.indexOf("ankh") >= 0;
      st.line = ankh ? "MERRICK KEEPS THE ANKH." : "THE ANKH IS GONE."; st.lineCol = ankh ? C.good : C.bad; draw();
      st.done = { order: st.slots.slice(), held };
      info(ankh ? "When Arthor cast, Merrick held one card. The King asks for nothing. The Ankh is still in Merrick's hand."
        : "When Arthor cast, Merrick held two cards and owed a discard; he would have kept the Ankh and thrown the other. Then the Strike took the only card he had left: the Ankh.");
      bar.innerHTML = "";
      btn("Show Noor", () => { snd("reveal", 0.4); end(st.done); });
      btn("Set it up again", () => { snd("shuffle", 0.3, 1.2); reset(); bar.innerHTML = ""; mainButtons(); show(null); draw(); });
    };
    const mainButtons = () => {
      btnPlay = btn("Play it through", play);
      btn("Clear", () => { if (st.busy) return; if (!st.slots[0] && !st.slots[1]) { snd("ui_error", 0.25); return; } st.slots = [null, null]; st.pick = null; snd("booster_strip", 0.3); show(null); draw(); });
      btn("The cards", () => { snd("ui_click", 0.25); info(esc(NOTES.cards.text)); });
      btn("Not now", () => { if (st.busy) return; snd("discard", 0.25, 0.8); end(null); });
    };
    mainButtons();
    snd("shuffle", 0.3, 1.1);
    show(null); draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CWD * r.width, r.top + (y + 0.5) / CHT * r.height]; };
    window.__ppRuling = {
      _live: true,
      state: () => JSON.parse(JSON.stringify({ slots: st.slots, pick: st.pick, hand: st.hand, pile: st.pile, vigo: st.vigo, done: st.done, busy: st.busy })),
      move: (k) => { const L = tray(); const i = L.indexOf(k); if (i >= 0) { const r = TRAY(i); return scr(r.x + TILE_W / 2, r.y + TILE_H / 2); }
        const j = st.slots.indexOf(k); if (j >= 0) { const r = SLOT(j); return scr(r.x + TILE_W / 2, r.y + TILE_H / 2); } return null; },
      slot: (i) => { const r = SLOT(i); return scr(r.x + r.w / 2, r.y + r.h / 2); }
    };
  });
}
function record() {
  return { run: (s) => { const r = SV(s); const p = r.pending; if (!p) return; r.pending = null; r.tries = (r.tries || 0) + 1;
    r.last = { order: [].concat(p.order || []), held: p.held, day: s.day };
    if (r.tries === 1) r.firstRight = r.last.order[0] === "strike"; }, _h: ["ruling_record"] };
}

STORY.ruling = {
  ITEM, NOTES,
  add, has: (s, k) => has(s, k), count: (s) => count(cur(s)), merrick: (s) => merrick(cur(s)), nextMerrick: (s) => nextMerrick(cur(s)),
  keys: (s) => (peek(cur(s)).o || []).slice(),
  table, record,
  last: (s) => peek(cur(s)).last || null, right: (s) => right(s), tries: (s) => peek(cur(s)).tries || 0,
  sure: (s) => sure(cur(s)), text: (s) => text(s),
  open: () => { try { if (window.PPPockets) window.PPPockets.open("noorcase"); } catch (e) {} }
};

// ═══════════════ Pockets › Case Notes ═══════════════
if (!hasDOM) return;
let css = false;
const ensureCss = () => {
  if (css) return; css = true;
  const st_ = document.createElement("style");
  st_.textContent = ".ppCase{background:#fff8e8;color:#1a1a2e;padding:8px 10px;box-shadow:0 0 0 2px #a89370,0 0 0 4px #12101f;max-width:620px;margin:0 auto;text-align:left}"
    + ".ppCase h3{margin:6px 0 2px;color:#02398c;letter-spacing:1px}.ppCase .hd{color:#59606e;font-style:italic;margin:0 0 4px}"
    + ".ppCase .nt{margin:2px 0 2px 10px}.ppCase .nt b{color:#7d3911}.ppCase .ok{color:#3b9159;margin:0 0 6px 10px}.ppCase .no{color:#b5171c;margin:0 0 6px 10px}"
    + ".ppCase .em{color:#808898;margin-left:10px}";
  document.head.appendChild(st_);
};
const html = () => {
  const s = cur(null); if (!s) return "";
  ensureCss();
  const keys = ORDER.filter(k => has(s, k));
  let h = '<div class="ppCase"><p class="hd">Noor\'s case notes on the island final, twelve years ago, in the neatest hand on the island. Each statement on its own line, the source above it, her note below.</p>';
  if (!keys.length) h += '<p class="em">Nothing written yet.</p>';
  for (const k of keys) { const d = NOTES[k];
    h += '<p class="nt"><b>' + esc(d.src) + ':</b> ' + esc(d.text) + '</p><p class="' + (d.kept ? "ok" : "no") + '">' + esc(d.note) + '</p>'; }
  const miss = ["ansel", "vigo", "maeve", "photo"].filter(k => !has(s, k));
  if (miss.length) h += '<h3>Not yet heard</h3><p class="em">' + esc(miss.map(k => ({ ansel: "The judge, in his own words", vigo: "Mr. Stahl", maeve: "Whoever was behind the bar", photo: "The photograph" }[k])).join(" · ")) + '</p>';
  return h + '</div>';
};
(window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: "noorcase", label: "Case Notes", after: "bag",
  show: () => { const s = cur(null); return !!s && ((s.items || {})[ITEM] || 0) > 0; },
  count: () => { const s = cur(null); return s ? (peek(s).o || []).length : null; },
  html, bind: () => {} });
})(defineWorld, defineScene);
</script>
