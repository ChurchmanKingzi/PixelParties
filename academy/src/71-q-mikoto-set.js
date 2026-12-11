<script>/* 71-q-mikoto-set.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Der Name des Community-Sets und Mikotos vierte Spalte (Quest „Name a Set“, 71-q-mikoto.js)
// Spielgestalter 10.12.2026, QUESTS.md › Mikoto: Ist die Quest durch, trägt das letzte Set des Jahres (cards-ui.js PACKS „community“,
// Release Tag 85) den Namen, den Mikoto gewählt hat: „All on One Table“ (fest). Ohne Quest heißt es weiter „Community Pack“
// (Arbeitstitel), ohne Ereignis. Der Gegenstandsschlüssel in s.items bleibt IMMER „Community Pack“, sonst gingen gekaufte Packs
// verloren: Der Name ist nur ein Anzeigename. Alle Anzeigestellen lesen ihn über diese Schnittstelle (cards-ui.js PPCards.label /
// packLabel: Laden samt Werbetext BLURB, Release-Hinweis, Öffnen; trinkets-ui.js: Pockets; _tail.html: „Item found“, „Things you carry“; game-bridge.js → app-academy.jsx: Öffnung
// im Spiel). Story-Dateien müssen diese Datei NICHT lesen. Nie „new cards“ für dieses Set: Es ehrt Karten, die längst gespielt werden.
//
// Dazu, sichtbar im Design Lab: Chucks Aushang mit dem Arbeitstitel (Laufzeit-Sprite an der Wand zwischen dem dritten Brett und dem
// ersten Fenster, Pixelart in Kartenpixeln, Palettenfarben; Klick spielt q_mikoto_poster, 71-q-mikoto.js). Er hängt vom ersten Tag an bis
// eine Woche nach dem Release (Tag 91); ist das Set benannt, ist COMMUNITY PACK durchgestrichen und der Name steht darüber.
//
// SCHNITTSTELLE (STORY.setname)
//   NAME, WORKING, ITEM, RELEASE   "All on One Table" / "Community Pack" / Gegenstandsschlüssel "Community Pack" / Tag 85
//   BLURB                    Chucks Satz (Aushang und Werbetext im Laden, cards-ui.js shop)
//   label(s?)                Anzeigename des Sets: der gewählte Name oder der Arbeitstitel (ohne s: der laufende Spielstand S)
//   item(key, s?)            Anzeigename eines Gegenstandsschlüssels: nur „Community Pack“ wird umbenannt, alles andere bleibt
//   named(s)                 Tag, an dem Kaboom den Namen angenommen hat, sonst 0
//   name()                   Schritt: Kaboom nimmt den Namen an (setzt vars.community_name; nur einmal)
//   ask(id)                  Schritt: Rowan hat <id> für Mikoto gefragt (die Antwort trägt er noch bei sich)
//   self(...ids)             Schritt: Mikoto hat diese Leute selbst gefragt (direkt in die Spalte)
//   bring()                  Schritt: Rowan bringt Mikoto alle offenen Antworten; sie kommen in die vierte Spalte (merkt sich, welche)
//   asked(s, id)  inCol(s, id)  pending(s) → ids  brought(s) → ids des letzten bring()  col(s) → ids in der Spalte (Reihenfolge)
//   count(s)                 Zeilen in der Spalte          total(s)   gefragt (Spalte + offen)          full(s)   zehn gefragt
//   MAX                      10: so viele Zeilen hat die Spalte („that's where the page turns“); mehr Leute fragt Rowan nicht
// SPIELSTAND (nur hier geschrieben): s.vars.community_name (Anzeigename, nur über name()),
//   s.vars.setname = { asked: {id: Tag}, col: [ids], last: [ids], named: Tag }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function () {
  const NAME = "All on One Table", WORKING = "Community Pack", ITEM = "Community Pack", RELEASE = 85, MAX = 10;
  const BLURB = "A new set celebrating every last thing the community has given this wonderful game of ours. You'll know half of it already. That's the point. Bring the cards you love and tell me who made them.";
  const cur = (s) => s || (typeof S !== "undefined" ? S : null);
  const st = (s) => { s.vars = s.vars || {}; const x = s.vars.setname || (s.vars.setname = {}); x.asked = x.asked || {}; x.col = x.col || []; x.last = x.last || []; return x; };
  const peek = (s) => (s && s.vars && s.vars.setname) || {};
  const named = (s) => { s = cur(s); return (s && s.vars && s.vars.community_name && (peek(s).named || 1)) || 0; };
  const label = (s) => { s = cur(s); const n = s && s.vars && s.vars.community_name; return (typeof n === "string" && n) ? n : WORKING; };
  const col = (s) => (peek(s).col || []).slice();
  const asked = (s, id) => !!(peek(s).asked || {})[id];
  const inCol = (s, id) => (peek(s).col || []).indexOf(id) >= 0;
  const pending = (s) => Object.keys(peek(s).asked || {}).filter(id => !inCol(s, id));
  const count = (s) => (peek(s).col || []).length;
  const total = (s) => count(s) + pending(s).length;

  STORY.setname = {
    NAME, WORKING, ITEM, RELEASE, MAX, BLURB,
    label, named, asked, inCol, pending, count, total, col,
    item: (key, s) => key === ITEM ? label(s) : key,
    full: (s) => total(s) >= MAX,
    brought: (s) => (peek(s).last || []).slice(),
    name: () => ({ run: (s) => { if (s.vars && s.vars.community_name) return; s.vars = s.vars || {}; s.vars.community_name = NAME; st(s).named = s.day; }, _h: ["setname_name"] }),
    ask: (id) => ({ run: (s) => { const x = st(s); if (!x.asked[id] && x.col.indexOf(id) < 0 && total(s) < MAX) x.asked[id] = s.day; }, _h: ["setname_ask", id] }),
    self: (...ids) => ({ run: (s) => { const x = st(s); for (const id of ids) if (x.col.indexOf(id) < 0 && x.col.length < MAX) { x.col.push(id); if (!x.asked[id]) x.asked[id] = s.day; } }, _h: ["setname_self"].concat(ids) }),
    bring: () => ({ run: (s) => { const x = st(s), p = Object.keys(x.asked).filter(id => x.col.indexOf(id) < 0).sort((a, b) => x.asked[a] - x.asked[b]);
      x.last = p; for (const id of p) x.col.push(id); }, _h: ["setname_bring"] })
  };

  // ── Chucks Aushang im Design Lab (nur im Browser) ──
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const LAB = "The Design Lab", PX = 120, FOOT = 46, W = 16, H = 20;   // Wandmitte in Kartenpixeln, Fuß, Größe (zwischen Brett 3 und Fenster 1)
  // Farben (Palette, wie buddy-decks.js): Umriss, Papier hell/Schatten, Bleistift, Nadel hell/dunkel, Name (Gold) und Strich (Rot)
  const DAY = { k: "#12101f", p: "#f7e0b5", q: "#ebdcc1", s: "#b29466", t: "#3e3e51", n: "#e92f38", N: "#9d342f", g: "#c68206", x: "#e92f38" };
  const NIGHT = { k: "#170b28", p: "#7e7d9b", q: "#7e7d9b", s: "#535353", t: "#282834", n: "#291f3d", N: "#19062d", g: "#686868", x: "#291f3d" };
  const up = (s) => !!s && (s.day || 1) <= RELEASE + 6;
  const paint = (c, night) => {
    const g = c.getContext("2d"), C = night ? NIGHT : DAY, f = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
    g.clearRect(0, 0, W, H);
    const s = cur(null); if (!up(s)) return;
    // Bogen mit Umriss, Schattenkante rechts und unten, Eselsohr unten rechts
    f(1, 2, 14, 18, "k"); f(2, 3, 12, 16, "p"); f(13, 4, 1, 15, "q"); f(3, 18, 11, 1, "q"); f(12, 17, 2, 2, "s"); f(13, 18, 1, 1, "k");
    // Nadel oben in der Mitte
    f(7, 0, 2, 1, "n"); f(6, 1, 4, 2, "n"); f(7, 1, 1, 1, "q"); f(7, 3, 2, 1, "N");
    // Überschrift (COMMUNITY PACK, in Chucks gedrückten Großbuchstaben): zwei kräftige Zeilen
    f(3, 5, 10, 1, "t"); f(3, 7, 7, 1, "t");
    if (named(s)) { f(2, 6, 12, 1, "x"); f(2, 8, 9, 1, "x"); f(4, 4, 9, 1, "g"); }   // durchgestrichen, darüber der Name in anderer Farbe
    // Chucks Satz: Bleistiftzeilen, zwei kurz
    f(3, 10, 10, 1, "t"); f(3, 12, 9, 1, "t"); f(3, 14, 10, 1, "t"); f(3, 16, 6, 1, "t");
    if ((s.day || 1) >= RELEASE) f(9, 16, 4, 1, "g");                // OUT NOW am Fuß
  };
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.setAttribute("data-pp-px", "aus"); return c; };
  const cv = { day: null, night: null };
  let sig = "";
  const redraw = () => { if (!cv.day) return; const s = cur(null), k = (up(s) ? 1 : 0) + "|" + (named(s) ? 1 : 0) + "|" + ((s && s.day >= RELEASE) ? 1 : 0);
    if (k === sig) return; sig = k; paint(cv.day, false); paint(cv.night, true); cv.day.ppVer = (cv.day.ppVer || 0) + 1; };
  let MAP = null;
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    if (!D || !D.maps || !D.names || !D.ometa || D.__chuckSheet) return D;
    for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === LAB) MAP = id;
    const m = MAP && D.maps[MAP]; if (!m || !Array.isArray(m.objs)) return D; D.__chuckSheet = true;
    cv.day = mk(); cv.night = mk(); sig = ""; redraw();
    const i = D.names.length; D.names.push("chuck_sheet");
    D.ometa.push([0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.day]);   // Wandobjekt wie i_notice (keine Fußzellen)
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.night];
    m.objs.push([i, PX, FOOT]);
    return D;
  });
  setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
  // Anklickbar, solange der Bogen hängt: Chucks Aushang lesen (Szene in 71-q-mikoto.js)
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = cur(null); if (!MAP || !up(s)) return [];
    return [{ id: "design_lab:chuck_sheet", label: "Chuck's sheet", map: MAP, tx: PX >> 4, ty: 2, px: PX, wpx: W + 2, hpx: H + 2, lid: "design_lab",
      action: { id: "chuck_sheet", scene: "q_mikoto_poster" } }];
  });
})();
</script>
