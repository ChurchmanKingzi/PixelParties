<script>/* 71-q-freddie-book.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Freddies Skizzenbuch als Hinweisbuch (Quest „Every Creature in the Sea“, 71-q-freddie.js; QUESTS.md › Freddie,
// „⚙ Hinweisbuch: jede Spur eine Notiz mit Quelle; Widersprüche bleiben sichtbar“). Vorbild: Nathans Beweisheft (71-q-nathan-case.js).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// Freddie leiht Rowan ihr Skizzenbuch (Gegenstand „Freddie's Sketchbook“, sprites-items.js). Drei Seiten sind leer bis auf ihren Titel
// und das, was sie gehört hat. Rowan trägt jede Spur ein, mit Quelle; nichts wird gestrichen, auch was nicht zusammenpasst (Hob gegen
// Halvard), damit der Spieler selbst abwägt. Ist ein Tier gefunden, klebt Freddie ihre Zeichnung auf die Seite.
// Anzeige: Pockets › Sketchbook (Zusatzreiter, trinkets-ui.js window.PPPocketsExtra), nur solange Rowan das Buch trägt. Kein Questlog:
// Das Buch zeigt nur, was Rowan gehört hat, nie ein Ziel, nie einen Ort zum Hingehen.
//
// SCHNITTSTELLE (STORY.seabook)
//   PAGES                 [{ n, title, heard }] die drei Seiten (Titel in Freddies Großbuchstaben, was sie gehört hat)
//   ITEM                  Name des Gegenstands („Freddie's Sketchbook“)
//   def(key, { page, src, text, vs })   Notiz anmelden (beim Laden der Quest-Datei): Seite 1–3, Quelle (wer), Text (was), vs = Schlüssel
//                         einer Notiz, mit der sie sich nicht verträgt (der Vermerk erscheint, sobald beide im Buch stehen)
//   add(key)              Schritt: Notiz eintragen (einmal; merkt den Tag)
//   draw(page)            Schritt: Freddies Zeichnung auf die Seite (Tier gefunden)
//   has(s, key)  drawn(s, page)  count(s, page)   Abfragen
//   open()                Pockets auf dem Reiter Sketchbook öffnen (nur Oberfläche)
// SPIELSTAND (nur hier geschrieben): s.vars.seabook = { n: { key: Tag }, o: [keys in Eintragsreihenfolge], d: { page: Tag } }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function () {
  const ITEM = "Freddie's Sketchbook";
  const PAGES = [
    { n: 1, title: "THE MERMAID'S DOILY", heard: "Hob says: a lace doily on the sea floor, bigger than a table. Mermaids. (Hob.)", fish: "fish_whitespot_puffer" },
    { n: 2, title: "A GHOST IN A RED SCARF", heard: "Bess Kalloway says her dad saw a ghost in the water at night, in a red scarf. It waved.", fish: "fish_blanket_octopus" },
    { n: 3, title: "GRASS THAT DUCKS", heard: "Senna (the stopwatch lady) says there's grass under the red buoy that ducks when she swims at it. I went. Sand. NOTHING.", fish: "fish_garden_eel" }
  ];
  const DEFS = {};
  const st = (s) => { s.vars = s.vars || {}; const b = s.vars.seabook || (s.vars.seabook = {}); b.n = b.n || {}; b.o = b.o || []; b.d = b.d || {}; return b; };
  const pk = (s) => ((s && s.vars) || {}).seabook || {};
  const has = (s, k) => !!(pk(s).n || {})[k];
  const drawn = (s, p) => !!(pk(s).d || {})[p];
  const count = (s, p) => (pk(s).o || []).filter(k => DEFS[k] && (!p || DEFS[k].page === p)).length;

  STORY.seabook = {
    PAGES, ITEM,
    def: (key, o) => { DEFS[key] = Object.assign({ key }, o); },
    add: (key) => ({ run: (s) => { const b = st(s); if (b.n[key] == null) { b.n[key] = s.day; b.o.push(key); } }, _h: ["seabook", key] }),
    draw: (page) => ({ run: (s) => { const b = st(s); if (b.d[page] == null) b.d[page] = s.day; }, _h: ["seabook", "draw", page] }),
    has, drawn, count,
    open: () => { try { if (window.PPPockets) window.PPPockets.open("sketchbook"); } catch (e) {} }
  };

  // ═══════════ Pockets › Sketchbook ═══════════
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cur = () => (typeof S !== "undefined" && S) || null;
  const sub_ = (t) => { try { return typeof sub === "function" ? sub(t) : t; } catch (e) { return t; } };
  const fishSvg = (id) => { try { const P = window.PPSPR, x = P && P.items && P.items[id]; return x && P.svg ? P.svg(x.px, 3) : ""; } catch (e) { return ""; } };
  let css = false;
  const ensureCss = () => {
    if (css) return; css = true;
    const st_ = document.createElement("style");
    st_.textContent = ".ppSea{background:#fff8e8;color:#1a1a2e;padding:8px 10px;box-shadow:0 0 0 2px #a89370,0 0 0 4px #12101f;max-width:620px;margin:0 auto;text-align:left}"
      + ".ppSea h3{margin:6px 0 2px;color:#02398c;letter-spacing:1px}.ppSea .hd{color:#59606e;font-style:italic;margin:0 0 4px}"
      + ".ppSea .nt{margin:2px 0 2px 10px}.ppSea .nt b{color:#7d3911}.ppSea .vs{color:#b5171c;margin-left:10px}"
      + ".ppSea .dr{display:flex;gap:8px;align-items:center;margin:4px 0 2px 10px;color:#02398c}.ppSea .dr svg{image-rendering:pixelated;shape-rendering:crispEdges}"
      + ".ppSea .pg{padding:2px 0 6px;box-shadow:0 2px 0 0 #ebdcc1}.ppSea .em{color:#808898;margin-left:10px}";
    document.head.appendChild(st_);
  };
  const html = () => {
    const s = cur(); if (!s) return "";
    ensureCss();
    const b = pk(s), o = b.o || [];
    let h = '<div class="ppSea"><p class="hd">Freddie\'s sketchbook, the waterproof one. Three pages at the back with only a title on them. Everything you hear goes in, with who said it.</p>';
    for (const P of PAGES) {
      h += '<div class="pg"><h3>' + P.n + '. ' + esc(P.title) + '</h3><p class="hd">' + esc(sub_(P.heard)) + '</p>';
      const keys = o.filter(k => DEFS[k] && DEFS[k].page === P.n);
      if (!keys.length) h += '<p class="em">Nothing else on this page yet.</p>';
      for (const k of keys) {
        const d = DEFS[k];
        h += '<p class="nt"><b>' + esc(d.src) + ':</b> ' + esc(sub_(d.text)) + '</p>';
        const vs = [].concat(d.vs || []).filter(x => DEFS[x] && has(s, x));
        if (vs.length) h += '<p class="vs">Doesn\'t square with ' + vs.map(x => esc(DEFS[x].src)).join(", ") + '.</p>';
      }
      if (drawn(s, P.n)) {
        const F = (window.PPSPR && window.PPSPR.items && window.PPSPR.items[P.fish]) || {};
        h += '<div class="dr">' + fishSvg(P.fish) + '<span>Freddie has drawn it in, in six lines: ' + esc(F.freddie || F.name || "") + '</span></div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  };
  (window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: "sketchbook", label: "Sketchbook", after: "bag",
    show: () => { const s = cur(); return !!s && ((s.items || {})[ITEM] || 0) > 0; },
    count: () => { const s = cur(); return s ? count(s) : null; },
    html, bind: () => {} });
})();
</script>
