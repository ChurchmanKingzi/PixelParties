'use strict';
// ═══════════════════════════════════════════════════════════════════
//  KARTEN-RENDERER — erzeugt jede Karte zur Laufzeit auf einem Canvas
//
//  Statt ~1.200 fertiger 750x1050-PNGs (264 MB) laedt der Browser nur noch
//    · cardgen/sprites.png  — alle Rahmen, Icons, Masken, Stempel (25 KB)
//    · die Kunst der Karte  — als Pixel-Raster (meist 76x51) oder Vollbild
//    · cardgen/glyphs.json  — die Umrisse der Schrift Pixel Intv (14 KB)
//  und setzt die Karte nach den Regeln des Karten-Templates (MSE) selbst
//  zusammen: Rahmen, Kunst mit Maske, Namenszeile, Regeltext, Werte, Symbole,
//  Seltenheits-Stempel und — bei Super Rares — die goldenen Rahmenelemente.
//  Die Effekte der Seltenheiten (Schimmer, Glanz, Glas ...) gehoeren dem Rarity-Effekt
//  (public/rarity-fx.js) und werden hier NICHT gezeichnet; hier entstehen nur die Basiskarte der
//  Stufe (Stempel, Gold-/Silber-/Cyan-Rahmen: `renderCard(karte, { rarity })`) und die Masken fuer den Effekt.
//
//  Massstab: Rahmen und Icons sind 10x-Pixel-Art und werden mit nearest
//  neighbour auf 750x1050 gebracht; Bilder in Feldern werden gestreckt
//  (Pixelmitte-Abtastung wie MSE). Schrift: MSE rechnet Punkt -> Pixel mit
//  96 dpi (px = pt * 4/3); Zeilenhoehe = Ascent+Descent des Fonts.
//
//  Reiner Browser-Code ohne Abhaengigkeiten. Aufruf:
//      await CardRender.init({ base: '/cardgen/' });
//      const canvas = CardRender.draw(spec, art);       // 750x1050
//  `spec` baut CardRender.specFromCard(karte, meta) aus cards.json.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const W = 750, H = 1050;
  const PT = 4 / 3;                       // MSE: Punkt -> Pixel
  const UPM = 2048, ASC = 1900, DESC = 500;   // Pixel Intv (hhea)
  const LINE_U = ASC + DESC;
  const INK_TOP_U = 1400, INK_DESC_U = 400;   // Tinte der Schrift (glyphs.json): Grossbuchstaben bis 1400 ueber, Unterlaengen bis 400 unter der Grundlinie
  const OVER_GREEN = 'rgb(76,235,112)', OVER_RED = 'rgb(255,72,72)', OVER_OUTLINE = 'rgb(8,6,12)';   // aktuelle Werte: verringert / erhoeht, Kontur
  let TEXT_MASK = false;                      // waehrend `textLayer` gesetzt: aller Text weiss (Maske), siehe `draw(…, textOnly)`
  const INK_TRAIL_U = 200;                    // Vorschub minus Tintenbreite: 1 Schrift-Pixel Abstand hinter jedem Zeichen
  const OPT = { nameOutline: !/[?&]namenkontur=0/.test(typeof location !== 'undefined' ? location.search : ''), boldU: 50, statusOutline: 0.5, dy: 0, dx: 0, slack: 0, trail: false, step: 0.05, hextra: 0, forcePt: 0, bsteps: 7, silverRim: true, nl: 'space', symDx: 0, symDy: 0, symMode: 'rule', hardOutlines: true, boxMemo: true };

  // ── Schrift: Umrisse und Vorschubbreiten aus cardgen/glyphs.json ──
  // Pixel Intv besteht nur aus Rechtecken, hat kein Kerning und Breiten in Vielfachen von 200 Einheiten.
  // Die Zeichen werden als Pfade gefuellt (statt fillText), damit Lage und Kantenglaettung auf jedem
  // Geraet identisch und auf Bruchteile eines Pixels genau sind.
  let GL = Object.create(null);          // Zeichen -> { d, a, path }
  const SPACE_U = 1000;
  // '*' ist in den Karten ein Aufzaehlungszeichen: im Template ein Symbol-Zeichen ohne Bild, belegt keine Breite.
  // Am Zeilenanfang („* Text“) wird daraus ein Listenpunkt (siehe `paragraphs`/`drawBlock`): kleines Quadrat, haengender Einzug.
  const ZERO_WIDTH = '*';
  const BUL_U = 1200;                         // Einzug des Listentexts (6 Schrift-Pixel); der Punkt ist 3×3 Schrift-Pixel gross
  const BUL_SQ = [0, 200, 600, 600];          // Listenpunkt (x, y ab Grundlinie, Breite, Hoehe) in Font-Einheiten, mittig zur x-Hoehe
  // Geschuetzter Zwischenraum: so breit wie ein Leerzeichen, aber kein Umbruchpunkt (`wordsOf` trennt nur an ' ') und ohne Zeichen.
  // Er klebt Wendungen zusammen, die nicht ueber zwei Zeilen reissen sollen (card-render.json `glue`, siehe `glueText`).
  const NBSP = '\u00A0';
  /** Wendungen aus card-render.json `glue` (z. B. ["Support Spell"]): die Leerzeichen darin werden geschuetzt, damit „[Symbol] Spell“
   *  im Umbruch ein Block bleibt. Vor `symbolize` angewendet — dessen Muster (`\s+Spells?`) erkennt den geschuetzten Zwischenraum. */
  function glueText(t, phrases) {
    if (!Array.isArray(phrases)) return t;
    for (const ph of phrases) {
      if (typeof ph !== 'string' || !/ /.test(ph)) continue;
      const esc = ph.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, ' +');
      t = t.replace(new RegExp(esc, 'g'), m => m.replace(/ +/g, NBSP));
    }
    return t;
  }

  // ── Symbole im Kartentext ──
  // Die Symbolschrift des Templates („PixelParties-text-replacements“) ersetzt die Namen der Zauberschulen im Text
  // durch ein Bild: aus „Destruction Magic“ wird das Flammen-Symbol usw. Vor dem Satz werden die Namen durch
  // Zeichen aus dem privaten Unicode-Bereich ersetzt; sie verhalten sich im Umbruch wie ein einzelnes Zeichen.
  // Bildgroesse wie in MSE: Symbolgroesse (Textfeld: 8.5, Faehigkeitsfelder: 10.5) / `image font size` (30) Pixel
  // je Bildpixel bei Schriftgroesse 20 — sie schrumpft mit dem Text mit.
  const SYMBOLS = [
    ['Destruction Magic', 'destruction'], ['Summoning Magic', 'summoning'], ['Magic Arts', 'arts'],
    ['Support Magic', 'support'], ['Decay Magic', 'decay'], ['Fighting', 'fighting'],
    // Kurzformen („Destruction Spells“, „Decay or Support Spell“) tragen dasselbe Symbol
    ['Destruction', 'destruction'], ['Summoning', 'summoning'], ['Support', 'support'], ['Decay', 'decay'],
  ];
  const SYM_FONT = 30, SYM_SPACE = 2;            // `image font size`, `horizontal space` der Symbolschrift
  const SYM_KEY = Object.create(null), SYM_CH = Object.create(null);
  const SYM_KEYS = [...new Set(SYMBOLS.map(x => x[1]))];
  SYMBOLS.forEach(([name, key]) => { SYM_CH[name] = String.fromCharCode(0xE000 + SYM_KEYS.indexOf(key)); });
  SYM_KEYS.forEach((key, i) => { SYM_KEY[String.fromCharCode(0xE000 + i)] = key; });
  // Das Symbol steht nur im Zusammenhang mit Spells („Magic Arts Spells“ -> „[Symbol] Spells“, auch „Decay or
  // Support Spell“ und „Destruction or Decay Magic Spell“: jede Schule der Aufzaehlung). Wird die Faehigkeit selbst
  // gemeint („Magic Arts 1“, „Fighting level“, „a Support Magic Ability“, „Support Zone“), bleibt der Name Text.
  const SYM_ALT = SYMBOLS.map(x => x[0]).join('|');       // laengere Namen stehen vor ihren Kurzformen
  const SYM_SEP = '(?:\\s*,\\s*|\\s+(?:or|and)\\s+)';
  const SYM_RE = new RegExp('\\b(' + SYM_ALT + ')(?=(?:' + SYM_SEP + '(?:' + SYM_ALT + '))*\\s+Spells?\\b)', 'g');
  const SYM_RE_ALL = new RegExp('\\b(' + SYMBOLS.slice(0, 6).map(x => x[0]).join('|') + ')\\b', 'g');   // nur zum Vergleichen (OPT.symMode = 'all')
  // Fighting nutzt sein Schwert-Symbol statt „Spells“ fuer Attacks: „Fighting Attacks“ und auf der Faehigkeitskarte
  // Fighting („Allows the use of Attacks up to Level 1 …“, in jeder Stufe) steht das Symbol vor „Attacks“.
  const SYM_FIGHT_RE = /\bFighting(?=\s+Attacks?\b)/g;
  const SYM_FIGHT_USE_RE = /(Allows the use of )(?=Attacks?\b)/g;
  // Allgemein (Al, 22.10.2026): Ein Schul-Symbol (auch eine Aufzaehlung „[A] or [B]“) bleibt im Umbruch mit „Spell(s)“ EIN Block, damit das Symbol
  // nie allein am Zeilenende steht („Support Spell“, „Decay or Support Spells“). Laeuft NACH dem Ersetzen der Namen durch Symbolzeichen,
  // damit mehrteilige Namen („Support Magic“) vorher noch normal erkannt werden.
  const GLUE_SYM_RE = /[\uE000-\uE0FF](?:(?:\s*,\s*|\s+(?:or|and)\s+)[\uE000-\uE0FF])*\s+Spells?\b/g;
  // ── Deutsch: „[Schul-Symbol]-Zauber“ ──
  // Quelltext (data/i18n/de-cards.json) schreibt „Zerstörungsmagie-Zauber“, „Verfalls- oder Unterstützungsmagie-Zauber“, „Kampfkunst-Angriffe“;
  // das Symbol ersetzt den Schulnamen (auch Kurzform „Zerstörungs-“), „-Zauber“/„-Angriff“ bleibt Text. Nur bei gewählter Sprache DE.
  const DE_SYMBOLS = [['Zerstörungsmagie', 'destruction'], ['Beschwörungsmagie', 'summoning'], ['Magiekunst', 'arts'], ['Unterstützungsmagie', 'support'],
    ['Verfallsmagie', 'decay'], ['Zerstörungs', 'destruction'], ['Beschwörungs', 'summoning'], ['Unterstützungs', 'support'], ['Verfalls', 'decay']];
  DE_SYMBOLS.forEach(([name, key]) => { SYM_CH[name] = String.fromCharCode(0xE000 + SYM_KEYS.indexOf(key)); });
  const DE_ALT = DE_SYMBOLS.map(x => x[0]).join('|');
  const DE_RE2 = new RegExp('(?<![\\wäöüÄÖÜß])(' + DE_ALT + ')(?=-?(?:(?:\\s*,\\s*|\\s+(?:oder|und)\\s+)(?:' + DE_ALT + ')-?)*-?Zauber)', 'g');
  const symbolizeDe = t => t.replace(DE_RE2, m => SYM_CH[m]).replace(/\bKampfkunst(?=-Angriff)/g, SYM_CH['Fighting']);
  const symbolize = t => {
    t = String(t == null ? '' : t);
    if (OPT.symMode === 'none') return t;
    if (window.PP_I18N && window.PP_I18N.get() === 'de') return symbolizeDe(t);
    t = t.replace(OPT.symMode === 'all' ? SYM_RE_ALL : SYM_RE, m => SYM_CH[m]);
    if (OPT.symMode === 'all') return t;
    t = t.replace(SYM_FIGHT_RE, SYM_CH['Fighting']).replace(SYM_FIGHT_USE_RE, '$1' + SYM_CH['Fighting'] + ' ');
    return t.replace(GLUE_SYM_RE, m => m.replace(/\s+/g, NBSP));
  };
  // ── Statuseffekte im Regeltext (Als Vorgabe 20.10.) ──
  // Poison lila, Burn orange, Stun gelb, Negate grau, Bleed rot, Freeze eisblau, Blind mint: fett und farbig — aber NUR im Effekttext
  // (`drawBlock`), nie in Namen. Auch Kartennamen im Text bleiben unberuehrt: sie stehen in Anfuehrungszeichen („Poison Vial“,
  // „Rafflesia, the Poison Princess“, „Terror“), und alles zwischen Anfuehrungszeichen wird nicht gefaerbt.
  // `hell` steht auf dunklen und mittleren Textboxen (mit dunkler Kontur), `dunkel` auf hellen (Artifacts, Tokens, … — ohne Kontur, nur so
  // weit abgedunkelt, wie der Kontrast zum Untergrund es verlangt). Welcher Ton gilt, entscheidet `statusDarstellung` je Textbox anhand
  // ihrer tatsaechlichen Farbe (`boxHintergrund`), nicht nach Kartentyp: so liest sich jedes Wort auf jedem Rahmen. `fest` (Blind, weiss)
  // behaelt seinen Ton immer. Die Tooltips des Spiels lesen dieselbe Tabelle (`CardRender.STATUS_TERMS` / `statusMatches`).
  const STATUS_TERMS = [
    { key: 'poison', label: 'Poisoned', re: 'poison(?:s|ed|ing)?|(?:ver)?gift(?:et|ete|eten|eter|etem|etes|es|s)?',        hell: '#c98aff', dunkel: '#7a2bd0' },
    { key: 'burn',   label: 'Burned',  re: 'burn(?:s|ed|ing)?|verbrann(?:t|te|ten|ter|tem|tes)|verbrenn(?:en|t|ung|ungen)',          hell: '#ff9b3a', dunkel: '#cf5f00' },
    { key: 'stun',   label: 'Stunned', re: 'stun(?:s|ned)?|bet.ub(?:t|te|ten|ter|tem|tes|en|ung|ungen)',             hell: '#ffe23d', dunkel: '#a87c00' },
    { key: 'negate', label: 'Negate', re: 'negat(?:e|es|ed|ing|ion)|negier(?:e|st|t|en|te|ten|ung)',   hell: '#9aa3b6', dunkel: '#59606e' },
    { key: 'bleed',  label: 'Bleeding', re: 'bleed(?:s|ing)?|blutung(?:en)?|blutend(?:e|en|er|em|es)?',            hell: '#ff5c5c', dunkel: '#c0141c' },
    { key: 'freeze', label: 'Frozen',  re: 'freez(?:e|es|ing)|frozen|(?:ein)?gefroren(?:e|en|er|em|es)?|einfrier(?:en|t|e)',   hell: '#7fdfff', dunkel: '#1788bd' },
    { key: 'blind',  label: 'Blinded', re: 'blind(?:s|ed)?|geblendet(?:e|en|er|em|es)?|blend(?:en|et|ung)',             hell: '#ffffff', dunkel: '#ffffff', fest: true },   // weiss (Als Vorgabe 20.10.), immer mit dunkler Kontur
  ];
  const STATUS_IDX = Object.create(null);
  STATUS_TERMS.forEach((t, i) => { STATUS_IDX[t.key] = i; });
  const STATUS_RE = new RegExp('\\b(?:' + STATUS_TERMS.map(t => '(' + t.re + ')').join('|') + ')\\b', 'gi');
  // „Fett“ in Pixel Intv: die Schrift hat 2 Pixel dicke Staemme, 1 Pixel duenne Balken und ueberall 1 Pixel breite Luecken (Counter)
  // — jedes Verbreitern um ein ganzes Schrift-Pixel (200 Einheiten) schliesst sie, aus „Frozen“ wird „Froze■“. Deshalb: das Zeichen
  // doppelt, nur `OPT.boldU` (50 = ein Viertel Schrift-Pixel, gut ein Bildpixel) versetzt und um dasselbe weiter vorgeschoben, dazu eine
  // dunkle Kontur von `OPT.statusOutline` Schrift-Pixeln (8 Richtungen) — die Woerter stehen kraeftig und scharf vor jedem Untergrund.
  /** Statusbegriffe in `text` ausserhalb von Anfuehrungszeichen: [{ start, end, key }] */
  function statusMatches(text) {
    const t = String(text == null ? '' : text), out = [], quoted = [];
    t.replace(/"[^"]*"/g, (m, i) => { quoted.push([i, i + m.length]); return m; });
    STATUS_RE.lastIndex = 0;
    let m;
    while ((m = STATUS_RE.exec(t))) {
      const a = m.index, b = a + m[0].length;
      if (quoted.some(([x, y]) => a >= x && b <= y)) continue;
      // „… cannot be negated“ nennt einen Schutz, keinen Status: nicht hervorheben (Als Vorgabe 20.10.)
      if (/\b(?:cannot|can't|can not) be\s+$/i.test(t.slice(Math.max(0, a - 16), a)) && /^negat/i.test(m[0])) continue;
      if (/\bnicht\s+$/i.test(t.slice(Math.max(0, a - 10), a)) && /^negier/i.test(m[0])) continue;   // „kann nicht negiert werden“ (DE)
      let k = 1;
      while (k < m.length && m[k] === undefined) k++;
      out.push({ start: a, end: b, key: STATUS_TERMS[k - 1].key });
    }
    return out;
  }
  // Kontrast nach WCAG (Verhaeltnis der relativen Leuchtdichten), fuer die Wahl des Tons je Untergrund
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const linC = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const leucht = c => 0.2126 * linC(c[0]) + 0.7152 * linC(c[1]) + 0.0722 * linC(c[2]);
  const kontrast = (a, b) => { const x = leucht(a), y = leucht(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // Farbton in Grad (null bei Grau): `gleicherFarbton` = beide grau oder hoechstens 25 Grad Abstand (Poison auf Lila, Burn auf Braun, Negate auf Grau)
  const farbton = c => { const [r, g, b] = c.map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.12) return null; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
  const gleicherFarbton = (a, b) => { const x = farbton(a), y = farbton(b); if (x == null || y == null) return x == null && y == null; const dd = Math.abs(x - y); return Math.min(dd, 360 - dd) < 25; };
  const STATUS_MIN_CONTRAST = 4.5, STATUS_MAX_DARKEN = 0.6;      // so weit darf ein dunkler Ton abgedunkelt werden, bevor die helle Fassung gilt
  const STATUS_DISTINCT = 2.2, STATUS_DISTINCT_AUFGEHELLT = 2.6, STATUS_DUNKEL_TRAEGT = 1.6, STATUS_EDGE = 3;   // Mindestabstand des hellen Tons zum Untergrund; des aufgehellten Tons auf gleichfarbigem Untergrund; ab diesem Kontrast traegt der tiefe Ton das Wort selbst; Mindestkontrast der Kontur zum Untergrund
  const OUT_DARK = 'rgb(8,6,12)', OUT_LIGHT = 'rgb(255,248,232)', OUT_DARK_RGB = [8, 6, 12], OUT_LIGHT_RGB = [255, 248, 232];
  /** Mittlere Farbe der Textbox, BEVOR Text darauf kommt (Fuellung des Rahmens); null, wenn nicht lesbar (Textmaske, kein Rahmen). */
  // Wie bei der Namenskontur (`nameOutlineColor`): Solange die Kunst die Textbox nicht ueberdeckt, haengt die Farbe nur vom Rahmen (Typ) und der Lage der Box ab —
  // einmal messen und merken (`frameKey` setzt draw(); null bei Fullart). Spart je Karte mit Statusbegriffen eine Rueckleseoperation
  // (Chrome: „Multiple readback operations using getImageData … willReadFrequently“).
  let frameKey = null;
  const _boxMemo = new Map(), _gemesseneTypen = new Set();
  function boxHintergrund(ctx, o) {
    if (TEXT_MASK) return null;
    const key = OPT.boxMemo && frameKey != null ? frameKey + '|' + [o.left, o.top, o.width, o.height].join(',') : null;
    if (key != null && _boxMemo.has(key)) return _boxMemo.get(key);
    const erg = boxHintergrundMessen(ctx, o);
    if (key != null && _boxMemo.size < 400) _boxMemo.set(key, erg);
    return erg;
  }
  // Messung ueber eine kleine Software-Leinwand: egal, mit welchen Optionen die Karten-Leinwand angelegt wurde (eine uebergebene `target`-Leinwand behaelt ihre),
  // loest das Lesen dort keine Chrome-Meldung „Multiple readback operations … willReadFrequently“ aus.
  let _leseCv = null, _leseG = null;
  function leseBereich(ctx, x, y, w, h) {
    if (!_leseCv) { _leseCv = document.createElement('canvas'); _leseG = _leseCv.getContext('2d', { willReadFrequently: true }); }
    if (_leseCv.width !== w || _leseCv.height !== h) { _leseCv.width = w; _leseCv.height = h; } else _leseG.clearRect(0, 0, w, h);
    // Nur den Teil kopieren, der innerhalb der Leinwand liegt, UNSKALIERT (drawImage staucht sonst eine ueberstehende Quellflaeche; getImageData liefert dort Transparent).
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(ctx.canvas.width, x + w), y1 = Math.min(ctx.canvas.height, y + h);
    if (x1 > x0 && y1 > y0) _leseG.drawImage(ctx.canvas, x0, y0, x1 - x0, y1 - y0, x0 - x, y0 - y, x1 - x0, y1 - y0);
    return _leseG.getImageData(0, 0, w, h);
  }
  function boxHintergrundMessen(ctx, o) {
    try {
      const x = Math.round(o.left + o.width * 0.1), y = Math.round(o.top + o.height * 0.1);
      const w = Math.max(1, Math.round(o.width * 0.8)), h = Math.max(1, Math.round(o.height * 0.8));
      const d = leseBereich(ctx, x, y, w, h).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4 * 5) { if (d[i + 3] < 200) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      return n > 40 ? [r / n, g / n, b / n] : null;
    } catch (e) { return null; }
  }
  /** Darstellung eines Begriffs auf diesem Untergrund: { color, outline: null | OUT_DARK | OUT_LIGHT }. Der Reihe nach:
   *   1. heller Untergrund (Artifacts): der tiefe Ton, bei Bedarf abgedunkelt, ohne Kontur;
   *   2. der helle Ton mit dunkler Kontur, wenn er sich vom Untergrund abhebt (der Normalfall auf dunklen und mittleren Boxen);
   *   3. gleicher Farbton wie der Untergrund UND der tiefe Ton hebt sich kaum ab (Poison auf Lila, Burn auf Braun, Negate auf Grau): der
   *      AUFGEHELLTE helle Ton (mit Weiss gemischt, so wenig wie fuer den Abstand noetig) mit dunkler Kontur. Dort hatte die helle Kontur
   *      den tiefen Ton umrahmt, der fast die Farbe des Untergrunds hat, und das Wort las sich als hohle Umrandung (Poison auf Medeas
   *      lila Box, Al 30.10.);
   *   3b. sonst, wenn die helle Kontur sich abhebt: wie bisher der tiefe Ton mit heller Kontur (Freeze/Burn auf Rot, Bleed auf Rot oder
   *      Lila: dort traegt der Farbunterschied bzw. der dunklere Ton das Wort);
   *   4. Rueckfall: der helle Ton mit dunkler Kontur.
   *  `fest` (Blind, weiss) behaelt Ton und dunkle Kontur immer. `light`: Rueckfall ohne Messung. */
  function statusDarstellung(term, bg, light) {
    if (term.fest) return { color: term.hell, outline: OUT_DARK };
    if (!bg) return light ? { color: term.dunkel, outline: null } : { color: term.hell, outline: OUT_DARK };
    const dunkel = hexRgb(term.dunkel);
    const abgedunkelt = (von, bis) => { for (let f = von; f >= bis - 1e-9; f -= 0.05) { const c = dunkel.map(v => Math.round(v * f)); if (kontrast(c, bg) >= STATUS_MIN_CONTRAST) return c; } return null; };
    const tief = abgedunkelt(1, STATUS_MAX_DARKEN);
    if (tief) return { color: 'rgb(' + tief.join(',') + ')', outline: null };
    if (kontrast(hexRgb(term.hell), bg) >= STATUS_DISTINCT) return { color: term.hell, outline: OUT_DARK };
    const hell = hexRgb(term.hell);
    if (gleicherFarbton(hell, bg) && kontrast(dunkel, bg) < STATUS_DUNKEL_TRAEGT) {
      for (let f = 0.15; f <= 0.7 + 1e-9; f += 0.05) {
        const c = hell.map(v => Math.round(v + (255 - v) * f));
        if (kontrast(c, bg) >= STATUS_DISTINCT_AUFGEHELLT) return { color: 'rgb(' + c.join(',') + ')', outline: OUT_DARK };
      }
    } else if (kontrast(OUT_LIGHT_RGB, bg) >= STATUS_EDGE && kontrast(dunkel, OUT_LIGHT_RGB) >= STATUS_MIN_CONTRAST - 1) {
      return { color: term.dunkel, outline: OUT_LIGHT };
    }
    return { color: term.hell, outline: OUT_DARK };
  }
  /** Stil je Zeichen eines Absatzes (Index in STATUS_TERMS + 1, sonst 0); null ohne Treffer. */
  function statusStyles(p) {
    if (OPT.status === false) return null;
    const ms = statusMatches(p);
    if (!ms.length) return null;
    const st = new Array(p.length).fill(0);
    for (const m of ms) for (let i = m.start; i < m.end; i++) st[i] = STATUS_IDX[m.key] + 1;
    return st;
  }

  let symSize = 8.5;                              // Symbolgroesse des Textfelds, das gerade gesetzt wird
  function symAdv(ch) {                           // Breite in Font-Einheiten (haengt nicht von der Schriftgroesse ab)
    const r = sprites && sprites.rects['sym.' + SYM_KEY[ch]];
    if (!r) return 1400;
    return (r[2] * 10 + SYM_SPACE) * (symSize / SYM_FONT) * UPM / (20 * PT);
  }

  // Das „X" der variablen Kosten („4X", „X"): das Grossbuchstaben-X der Schrift ist 7 Schrift-Pixel hoch, die Ziffern nur 6 — beide
  // stehen auf derselben Grundlinie, das X ragte also oben einen Pixel heraus („etwas hoeher als die Zahlen", Als Befund 19.10.).
  // Fuer gedruckte Kosten gibt es deshalb ein X in Ziffernhoehe (6 Reihen, gleiche Strichstaerke, Pixelraster 200 Einheiten):
  //   XX..XX / .XXXX. / ..XX.. / ..XX.. / .XXXX. / XX..XX
  // Es liegt unter einem Zeichen aus dem privaten Bereich und wird nur ueber `drawLine(…, { costX: true })` eingesetzt.
  const COST_X = '\uE0F0';
  function costXPath() {
    const reihen = [[[0, 400], [800, 1200]], [[200, 1000]], [[400, 800]], [[400, 800]], [[200, 1000]], [[0, 400], [800, 1200]]];   // von unten nach oben
    return reihen.map((runs, i) => runs.map(([x0, x1]) => `M${x0} ${i * 200}L${x1} ${i * 200}L${x1} ${i * 200 + 200}L${x0} ${i * 200 + 200}Z`).join('')).join('');
  }

  function adv(ch) {
    if (ch === ' ' || ch === NBSP) return SPACE_U;
    if (ZERO_WIDTH.includes(ch)) return 0;
    if (SYM_KEY[ch]) return symAdv(ch);
    const g = GL[ch];
    return g ? g.a : 1400;
  }
  function unitsOf(s, st) { let n = 0, i = 0; for (const c of s) { n += adv(c) + (st && st[i] ? OPT.boldU : 0); i += c.length; } return n; }
  function glyphPath(ch) {
    const g = GL[ch];
    if (!g) return null;
    return g.path || (g.path = new Path2D(g.d));
  }
  // Ein Zeichen an Position (x, Grundlinie y); k = Pixel je Font-Einheit, sx = horizontale Stauchung
  function putGlyph(ctx, ch, x, y, k, sx) {
    const p = glyphPath(ch);
    if (!p) return;
    ctx.setTransform(k * sx, 0, 0, -k, x, y);
    ctx.fill(p);
  }

  // ── Farben (Style-Skript des Templates) ──
  // Wertefelder unten (HP links / Angriff rechts): Helden exakt mittig in ihren Feldern (HP x 180–380, Angriff x 470–670), Kreaturen/Artifacts weiter innen.
  // Gemeinsam fuer `draw` und die Glanzmaske (`nameMaskCanvas`), damit Zahl und Glanz deckungsgleich liegen.
  // Artifact-Creature: die HP stehen mittig im Feld zwischen Herz- und Münz-Symbol (Feld x 180–377, Mitte 279 → Box 182 + 194/2).
  function hpBoxFor(t) {
    const heroBox = (isHero3(t) || isSuperhero(t)) && t !== 'boss';
    return { left: heroBox ? 180 : t === 'artifactCreature' ? 182 : (t === 'summon' || t === 'tokenCreature') ? 275 : t === 'boss' ? 160 : 201,
      top: 984, width: heroBox ? 200 : 194, height: 60, size: 38, min: 1, align: 'center', ink: heroBox };
  }
  function atkBoxFor(t) {
    const heroBox = (isHero3(t) || isSuperhero(t)) && t !== 'boss';
    return { left: heroBox ? 470 : t === 'artifact' ? 296 : 504, top: 984, width: heroBox ? 200 : isArti2(t) ? 150 : 94,
      height: 60, size: 38, min: 1, align: 'center', ink: heroBox };
  }
  const hatHp = t => isHero3(t) || isSuperhero(t) || t === 'summon' || t === 'tokenCreature' || t === 'artifactCreature';
  const LEVEL_BOX = { left: 650, top: 550, width: 110, height: 110, size: 65, min: 1, align: 'center', vAlign: 'middle' };   // Stufenzahl (Zauber, Kreaturen)
  const C = {
    white: 'rgb(255,255,255)', boss: 'rgb(200,0,0)', bossText: 'rgb(240,50,50)', token: 'rgb(50,50,50)',
    sapphire: 'rgb(8,211,239)', diamond: 'rgb(145,230,230)', diamondLight: 'rgb(178,238,238)', diamondMuted: 'rgb(116,184,184)', diamondDark: 'rgb(102,161,161)', artifact: 'rgb(182,38,0)', sup: 'rgb(250,213,74)',
    supArti: 'rgb(255,125,0)', rare: 'rgb(173,97,0)',
  };

  // Kartentypen (= `card type` des Templates)
  const isSuperhero = t => t === 'superhero';
  const isFullart = t => t === 'superhero' || t === 'fullartHero';
  const isHero3 = t => t === 'hero' || t === 'boss' || t === 'fullartHero';
  const isToken = t => t === 'token' || t === 'tokenCreature';
  const isArti2 = t => t === 'artifact' || t === 'artifactCreature';
  const isSmallbox = t => t === 'skill' || t === 'summon' || t === 'potion' || isToken(t) || isArti2(t);

  // ═════════════ Assets ═════════════
  let sprites = null;        // { img, rects }
  let initPromise = null;
  function loadImage(url) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('Bild nicht ladbar: ' + url));
      im.src = url;
    });
  }
  function init(opts) {
    if (initPromise) return initPromise;
    const base = (opts && opts.base) || '/cardgen/';
    artBase = base;
    initPromise = (async () => {
      const [img, json, glyphs] = await Promise.all([
        loadImage(base + 'sprites.png'),
        fetch(base + 'sprites.json').then(r => r.json()),
        fetch(base + 'glyphs.json').then(r => r.json()),
      ]);
      sprites = { img, rects: json.rects };
      GL = glyphs.glyphs;
      GL[COST_X] = { a: 1400, d: costXPath() };
    })();
    return initPromise;
  }

  // Sprite 1:1-Pixel-Art auf Zielrechteck (nearest neighbour)
  function sprite(ctx, key, dx, dy, dw, dh) {
    const r = sprites.rects[key];
    if (!r) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprites.img, r[0], r[1], r[2], r[3], dx, dy, dw, dh);
    return true;
  }

  // Symbolbild in Zielgroesse: Flaechenmittel aus den 10x10-Bloecken des Originals (MSE skaliert weich);
  // einmal je Symbol und Groesse berechnet.
  const symBitmaps = new Map();
  function symbolBitmap(key, tw, th) {
    const id = key + ':' + tw + 'x' + th;
    let c = symBitmaps.get(id);
    if (c) return c;
    const r = sprites.rects['sym.' + key], bw = r[2], bh = r[3];
    const src = document.createElement('canvas'); src.width = bw; src.height = bh;
    const sctx = src.getContext('2d');
    sctx.drawImage(sprites.img, r[0], r[1], bw, bh, 0, 0, bw, bh);
    const sd = sctx.getImageData(0, 0, bw, bh).data;
    c = document.createElement('canvas'); c.width = tw; c.height = th;
    const cx = c.getContext('2d'), out = cx.createImageData(tw, th), od = out.data;
    const fx = bw / tw, fy = bh / th;
    for (let j = 0; j < th; j++) {
      const y0 = j * fy, y1 = y0 + fy;
      for (let i = 0; i < tw; i++) {
        const x0 = i * fx, x1 = x0 + fx;
        let R = 0, G = 0, B = 0, A = 0, T = 0;
        for (let sy = Math.floor(y0); sy < Math.ceil(y1); sy++) {
          const wy = Math.min(y1, sy + 1) - Math.max(y0, sy);
          for (let sx = Math.floor(x0); sx < Math.ceil(x1); sx++) {
            const w = (Math.min(x1, sx + 1) - Math.max(x0, sx)) * wy, p = (sy * bw + sx) * 4, a = sd[p + 3] / 255;
            R += sd[p] * a * w; G += sd[p + 1] * a * w; B += sd[p + 2] * a * w; A += a * w; T += w;
          }
        }
        const o = (j * tw + i) * 4;
        if (A > 0) { od[o] = R / A; od[o + 1] = G / A; od[o + 2] = B / A; od[o + 3] = 255 * A / T; }
      }
    }
    cx.putImageData(out, 0, 0);
    symBitmaps.set(id, c);
    return c;
  }
  // Ein Symbol in die Textzeile mit Grundlinie `baseY`: waagrecht in seiner Breite zentriert, senkrecht mittig
  // in der Zeilenhoehe (Ausrichtung „middle center“ der Symbolschrift).
  function putSymbol(ctx, ch, x, baseY, pt) {
    const key = SYM_KEY[ch], r = sprites.rects['sym.' + key];
    if (!r) return;
    const sc = symSize / SYM_FONT * pt / 20;
    const tw = Math.max(1, Math.floor(r[2] * 10 * sc)), th = Math.max(1, Math.floor(r[3] * 10 * sc));   // MSE schneidet ab
    const em = pt * PT;
    const cy = baseY - em * ASC / UPM + em * LINE_U / UPM / 2 + OPT.symDy;
    const boxW = adv(ch) * em / UPM;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(symbolBitmap(key, tw, th), Math.round(x + (boxW - tw) / 2 + OPT.symDx), Math.round(cy - th / 2));
  }

  // ═════════════ Textsatz ═════════════
  // Absaetze -> Woerter (in Font-Einheiten); bricht an Leerzeichen um.
  function wrapPara(words, limitU, spaceU) {
    const lines = []; let cur = [], curU = 0;
    for (const w of words) {
      const wu = w.u;
      if (!cur.length) { cur = [w]; curU = wu; continue; }
      if (curU + spaceU + wu + (OPT.trail ? spaceU : 0) <= limitU) { cur.push(w); curU += spaceU + wu; }
      else { lines.push({ words: cur, u: curU }); cur = [w]; curU = wu; }
    }
    if (cur.length) lines.push({ words: cur, u: curU });
    return lines;
  }

  // Text -> Absaetze. Ein Zeilenumbruch hinter einem Leerzeichen ist ein weicher Umbruch der Vorlage
  // (der Text wurde dort nur zur Lesbarkeit umgebrochen), alle anderen sind echte Absaetze.
  function paragraphs(text, soft) {
    let t = String(text == null ? '' : text);
    if (soft || OPT.nl === 'soft') t = t.replace(/ *\n(?! *\* )/g, ' ');
    else t = t.replace(/ +\n(?! *\* )/g, ' ');
    // Zeilen, die mit „* “ beginnen, sind Listenpunkte: Marke abziehen, Absatz als `bullet` merken (haengender Einzug, Punkt vorn)
    return t.split('\n').map(p => p.trim()).filter(Boolean).map(p => {
      const b = /^\*\s+(?=\S)/.exec(p);
      const w = wordsOf(b ? p.slice(b[0].length) : p);
      if (b) w.bullet = true;
      return w;
    });
  }
  // ★ `{+ … +}` = erhoehter/neuer Wert, GRUEN gedruckt (Tiered Spells, tier-text.js). Liefert den Text ohne Marken und je Zeichen „gruen?".
  function gruenTeilen(p) {
    if (p.indexOf('{+') < 0) return { t: p, g: null };
    let t = '', an = false;
    const g = [];
    for (let i = 0; i < p.length;) {
      if (p.startsWith('{+', i)) { an = true; i += 2; continue; }
      if (p.startsWith('+}', i)) { an = false; i += 2; continue; }
      t += p[i]; g.push(an); i++;
    }
    return { t, g };
  }
  const GRUEN_STIL = STATUS_TERMS.length + 1;
  // Absatz -> Woerter { s, u, st }; `st` (Stil je Zeichen: Statusbegriffe, gruene Werte) nur an Woertern mit Treffer
  function wordsOf(roh) {
    const { t: p, g } = gruenTeilen(roh);
    let st = statusStyles(p);
    if (g) {
      st = st || new Array(p.length).fill(0);
      for (let i = 0; i < p.length; i++) if (g[i] && !st[i]) st[i] = GRUEN_STIL;
    }
    const out = [], re = / +/g;
    let a = 0, m;
    const push = b => {
      if (b <= a) return;
      const s = p.slice(a, b), w = st ? st.slice(a, b) : null, has = !!(w && w.some(Boolean));
      out.push({ s, st: has ? w : null, u: unitsOf(s, has ? w : null) });
    };
    while ((m = re.exec(p))) { push(m.index); a = m.index + m[0].length; }
    push(p.length);
    return out;
  }

  // Passende Schriftgroesse: wie MSE per Halbierung zwischen `min` und `size` (bsteps Schritte), das groesste
  // ausprobierte Mass, bei dem alles in die Box passt. Passt schon `size`, bleibt es dabei.
  function fitSize(paras, o) {
    const space = adv(' ');
    const fits = pt => {
      const em = pt * PT, limitU = o.width * UPM / em;
      let n = 0;
      for (const p of paras) n += wrapPara(p, limitU - (p.bullet ? BUL_U : 0), space).length;
      const full = em * LINE_U / UPM;
      return (n - 1) * full * o.lineHeight + full <= o.height + 1e-6;   // die letzte Zeile zaehlt mit voller Hoehe
    };
    if (fits(o.size)) return o.size;
    let lo = o.min, hi = o.size;
    for (let i = 0; i < OPT.bsteps; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid; else hi = mid;
    }
    return lo;
  }

  // Zeichnet einen Textblock in eine Box (Regeltext, Faehigkeiten, Namensfelder mit Umbruch).
  function drawBlock(ctx, text, o) {
    symSize = o.symSize || 8.5;
    const paras = paragraphs(symbolize(glueText(String(text == null ? '' : text), o.glue)), o.soft);
    if (!paras.length || !paras[0].length) return;
    const innerW = o.width - (o.padL || 0) - (o.padR || 0) - OPT.slack;
    const innerH = o.height - (o.padT || 0) - (o.padB || 0);
    const pt = OPT.forcePt && o.main ? OPT.forcePt : o.fixed ? o.size : fitSize(paras, { size: o.size, min: o.min, width: innerW, height: innerH + OPT.hextra, lineHeight: o.lineHeight || 1 });
    const em = pt * PT, limitU = innerW * UPM / em, spaceU = adv(' ');
    root.CardRender.last.pt = pt;
    const lines = [];
    for (const p of paras) {
      const ind = p.bullet ? BUL_U : 0;
      const ls = wrapPara(p, limitU - ind, spaceU);
      ls.forEach((l, i) => { l.last = i === ls.length - 1; l.ind = ind; l.bul = !!ind && i === 0; lines.push(l); });
    }
    const pitch = em * LINE_U / UPM * (o.lineHeight || 1);
    const total = (lines.length - 1) * pitch + em * LINE_U / UPM;
    root.CardRender.last.n = lines.length; root.CardRender.last.h = total; root.CardRender.last.H = innerH;
    let top = o.top + (o.padT || 0);
    if (o.vAlign === 'middle') top += (innerH - total) / 2;
    ctx.fillStyle = TEXT_MASK ? '#fff' : o.color;
    // Statusbegriffe: Darstellung je Begriff nach der echten Farbe dieser Textbox (vor dem ersten Buchstaben gemessen)
    const bgBox = lines.some(l => l.words.some(w => w.st)) ? boxHintergrund(ctx, o) : null;
    const darst = STATUS_TERMS.map(t => statusDarstellung(t, bgBox, o.light));
    darst.push(o.light ? { color: 'rgb(22,121,39)', outline: null } : { color: OVER_GREEN, outline: OUT_DARK });   // GRUEN_STIL
    root.CardRender.last.bg = bgBox; root.CardRender.last.darst = darst;
    const k = em / UPM;
    const base = em * ASC / UPM;
    const x0 = o.left + (o.padL || 0);
    lines.forEach((l, li) => {
      const y = top + li * pitch + base + OPT.dy;
      const gaps = l.words.length - 1;
      let gapU = spaceU;
      let lineU = l.u;
      const ind = l.ind || 0;
      if (o.align === 'justify' && !l.last && gaps > 0) { gapU = (limitU - ind - (l.u - gaps * spaceU)) / gaps; lineU = limitU - ind; }
      let x = x0 + ind * k;
      if (o.align === 'center') x = x0 + ind * k + (innerW - ind * k - lineU * em / UPM) / 2;
      if (l.bul) {   // Listenpunkt: harte Pixel-Raute (Quadrat) in der Textfarbe, an Rand der Box
        ctx.setTransform(k, 0, 0, -k, x0 + OPT.dx, y);
        ctx.fillRect(BUL_SQ[0], BUL_SQ[1], BUL_SQ[2], BUL_SQ[3]);
      }
      for (let wi = 0; wi < l.words.length; wi++) {
        const word = l.words[wi];
        let ci = 0;
        for (const ch of word.s) {
          const sty = word.st ? word.st[ci] : 0;
          ci += ch.length;
          if (SYM_KEY[ch]) putSymbol(ctx, ch, x, y, pt);
          else if (sty) {
            // Statusbegriff: dunkle Kontur, dann Farbe der Tabelle (in der Textmaske bleibt es weiss), fett = zweimal, leicht versetzt
            const dd = darst[sty - 1];
            if (OPT.statusOutline && dd.outline && !TEXT_MASK) {
              const d = OPT.statusOutline * 200 * k;
              ctx.fillStyle = dd.outline;
              for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, -d], [-d, d], [d, d]]) {
                putGlyph(ctx, ch, x + OPT.dx + ox, y + oy, k, 1);
                if (OPT.boldU) putGlyph(ctx, ch, x + OPT.dx + OPT.boldU * k + ox, y + oy, k, 1);
              }
            }
            if (!TEXT_MASK) ctx.fillStyle = dd.color;
            putGlyph(ctx, ch, x + OPT.dx, y, k, 1);
            if (OPT.boldU) putGlyph(ctx, ch, x + OPT.dx + OPT.boldU * k, y, k, 1);
            if (!TEXT_MASK) ctx.fillStyle = o.color;
          } else putGlyph(ctx, ch, x + OPT.dx, y, k, 1);
          x += (adv(ch) + (sty ? OPT.boldU : 0)) * k;
        }
        x += gapU * k;
      }
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Kurze Felder (Name, Werte, Faehigkeitsnamen): kein Umbruch ausser an `\n`. Passt der Text nicht in die Hoehe
  // der Box, wird die Schrift bis `min` verkleinert; ist eine Zeile danach noch zu breit, wird sie horizontal
  // gestaucht (MSE „shrink-overflow“).
  function drawLine(ctx, text, o) {
    const lines = String(text == null ? '' : text).split('\n').map(l => l.trim()).filter(Boolean).map(l => o.costX ? l.replace(/X/g, COST_X) : l);
    if (!lines.length) return;
    // `inkV`: Hoehe und Mitte nach der TINTE (Oberkante Grossbuchstaben bis Unterlaenge), nicht nach der vollen Zeilenhoehe
    // (Ober-/Unterraum ASC + DESC) — sonst ragen bei mehreren Zeilen die Unterlaengen der letzten Zeile ueber das Feld hinaus.
    const inkU = lines.length > 0 ? (lines.length - 1) * LINE_U + INK_TOP_U + INK_DESC_U : 0;
    const fitsH = o.inkV ? (pt => inkU * pt * PT / UPM <= o.height + 1e-6) : (pt => lines.length * pt * PT * LINE_U / UPM <= o.height + 1e-6);
    let pt = o.size;
    if (!fitsH(pt)) {
      let lo = o.min, hi = o.size;
      for (let i = 0; i < OPT.bsteps; i++) { const mid = (lo + hi) / 2; if (fitsH(mid)) lo = mid; else hi = mid; }
      pt = lo;
    }
    const em = pt * PT, k = em / UPM, pitch = em * LINE_U / UPM;
    const total = (lines.length - 1) * pitch + em * LINE_U / UPM;
    const top = o.inkV ? o.top + (o.height - inkU * k) / 2 + (INK_TOP_U - ASC) * k
      : o.vAlign === 'middle' ? o.top + (o.height - total) / 2 : o.top;
    ctx.fillStyle = TEXT_MASK ? '#fff' : o.color;
    lines.forEach((line, li) => {
      // `ink`: nur die sichtbare Tinte zaehlt, nicht der Abstand hinter dem letzten Zeichen (1 Schrift-Pixel,
      // INK_TRAIL_U). Sonst sitzt eine zentrierte Zahl um ein halbes Schrift-Pixel zu weit links in ihrer Box.
      const u = unitsOf(line), natural = (u - (o.ink ? INK_TRAIL_U : 0)) * k;
      const sx = natural > o.width ? o.width / natural : 1;
      const w = natural * sx;
      let x = o.left;
      if (o.align === 'center') x = o.left + (o.width - w) / 2;
      else if (o.align === 'right') x = o.left + o.width - w;
      const y = top + li * pitch + em * ASC / UPM + OPT.dy;
      const paint = (ox, oy) => {
        let cx = x + OPT.dx + ox;
        for (const ch of line) { putGlyph(ctx, ch, cx, y + oy, k, sx); cx += adv(ch) * k * sx; }
      };
      // `outline`: dunkle Kontur um die Zahl (8 Richtungen, 0,7 Schrift-Pixel) — hebt farbige Werte (gruen/rot) auf jedem Rahmen ab
      if (o.outline && !TEXT_MASK) {
        const d = Math.max(2, Math.round(pt * PT * 200 / UPM * 0.7 * (o.outlineFactor || 1)));
        ctx.fillStyle = o.outline;
        for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, -d], [-d, d], [d, d]]) paint(ox, oy);
        ctx.fillStyle = TEXT_MASK ? '#fff' : o.color;
      }
      paint(0, 0);
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Münzen-Gold in vier harten Bändern (hell / Gold / Orange / Dunkelorange), Kanten ohne Übergang — dieselben Farben wie die Goldzahlen im Duell. */
  function muenzGoldFill(ctx, top, height) {
    // Verlauf über die Tintenhöhe der Schrift (Oberkante der Großbuchstaben bis Unterkante), nicht über die ganze Zeile
    const g = ctx.createLinearGradient(0, top + height * 0.14, 0, top + height * 0.86);
    const stufen = [[0, '#f7f7ad'], [0.3, '#fad54a'], [0.62, '#f29a3e']];
    stufen.forEach(([p, c], i) => { g.addColorStop(p, c); g.addColorStop(i + 1 < stufen.length ? stufen[i + 1][0] - 0.001 : 1, c); });
    return g;
  }
  // Goldener Verlauf fuer Skin-Namen (oben hell, unten tief; harte Kante in der Mitte wie bei gebuerstetem Gold)
  function goldFill(ctx, top, height) {
    const g = ctx.createLinearGradient(0, top + height * 0.12, 0, top + height * 0.88);
    g.addColorStop(0, '#fffbd2'); g.addColorStop(0.4, '#ffe469'); g.addColorStop(0.5, '#ffc61c');
    g.addColorStop(0.54, '#fff1a3'); g.addColorStop(1, '#f5b800');
    return g;
  }

  // ═════════════ Farben je Karte ═════════════
  /** TEST (Al, 23.10.): Kontur der Kartennamen in einem dunkleren Ton der jeweiligen Karte — aus der Namensplatte des Rahmens abgetastet
   *  (mittlerer Farbwert eines Streifens am Rand der Platte, wo selten Schrift steht), auf 60 % Helligkeit abgedunkelt. Schalter: `OPT.nameOutline`
   *  (Standard an; `?namenkontur=0` in der Adresse schaltet aus). */
  // Das Ergebnis haengt nur vom Rahmen (Typ) ab, solange die Kunst die Namensplatte nicht ueberdeckt — dann einmal je Typ merken (`key`), statt bei JEDER Karte
  // fuenfmal zu lesen (Chrome: „Multiple readback operations using getImageData … willReadFrequently", 237 Meldungen beim Laden). Wo die Kunst die Platte
  // ueberdeckt (Fullart), bleibt es bei einer Messung je Karte — aber als EIN Streifen statt fuenf Einzelpixel.
  const _outlineMemo = new Map();
  function nameOutlineColor(ctx, sup, key) {
    if (key != null && _outlineMemo.has(key)) return _outlineMemo.get(key);
    try {
      const x0 = sup ? 56 : 108, ys = [62, 70, 78, 86, 94], y0 = ys[0];
      const strip = ctx.getImageData(x0, y0, 1, ys[ys.length - 1] - y0 + 1).data;   // 1 Pixel breit, 33 hoch: eine einzige Rueckleseoperation
      const px = ys.map(y => { const o = (y - y0) * 4; return [strip[o], strip[o + 1], strip[o + 2], strip[o + 3]]; });
      const hell = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
      px.sort((a, b) => hell(a) - hell(b));
      const m = px[Math.floor(px.length / 2)];
      const farbe = 'rgb(' + [0, 1, 2].map(i => Math.round(m[i] * 0.6)).join(',') + ')';
      if (key != null) _outlineMemo.set(key, farbe);
      return farbe;
    } catch (e) { return null; }
  }
  function nameColor(s) {
    const t = s.type, r = s.rarity;
    if (t === 'boss') return C.boss;
    if (isToken(t)) return C.token;
    if (isSuperhero(t)) return C.white;
    if (r === 'sapphire') return C.sapphire;
    if (r === 'super rare' && isArti2(t)) return C.supArti;
    if (r === 'super rare') return C.sup;
    if (isArti2(t)) return C.artifact;
    if (r === 'diamond') return C.diamond;
    return C.white;
  }
  function ruleColor(s) {
    const t = s.type;
    if (t === 'boss') return C.bossText;
    if (isToken(t)) return C.token;
    if (isArti2(t)) return C.artifact;
    if (s.rarity === 'diamond') return C.diamond;
    return C.white;
  }
  function skillColor(s) { return s.type === 'boss' ? C.boss : s.rarity === 'diamond' ? C.diamond : C.white; }
  function statColor(s) {
    const t = s.type;
    if (t === 'boss') return C.boss;
    if (isToken(t)) return C.token;
    if (isSuperhero(t)) return C.white;
    if (isArti2(t)) return C.artifact;
    if (s.rarity === 'diamond') return C.diamond;
    return C.white;
  }
  function levelColor(s) {
    if (s.rarity === 'diamond') return C.diamond;
    if (s.rarity === 'super rare' && s.type === 'artifact') return C.supArti;
    if (s.rarity === 'super rare') return C.sup;
    if (s.type === 'artifact') return C.artifact;
    return C.white;
  }

  const STAMP = { common: 'common', uncommon: 'uncommon', rare: 'rare', 'super rare': 'superRare', diamond: 'diamond', sapphire: 'sapphire' };

  // Gold-/Silber-/Diamant-Rahmen einer Karte (Schritt 6 von `draw`); auch fuer die Rahmenmaske des Rahmenglanzes (`rimLayer`)
  function drawRim(ctx, spec) {
    const t = spec.type;
    if (t === 'superhero') sprite(ctx, 'rim.goldSuperhero', 0, 0, W, H);
    else if (t === 'fullartHero') sprite(ctx, 'rim.goldFullart', 0, 0, W, H);
    else if (spec.rarity === 'super rare') sprite(ctx, 'rim.superRare', 0, 0, W, H);
    else if (OPT.silverRim && spec.rarity === 'rare') sprite(ctx, 'rim.rare', 0, 0, W, H);
    // Diamond: der Rahmen aus dem Template (14 px oben/unten, 15 px links/rechts, Cyan); die Textur darueber entfaellt.
    // Die Ecken sind wie beim Gold-/Silberrahmen gebaut: je Ecke 2x2 Bloecke (Randstaerke), Eckblock und der
    // diagonal innen liegende Block gedaempft, die beiden Nachbarn am Rand dunkler. Beim Goldrahmen sind das
    // (213,185,76) und (196,156,0) zu den Randfarben (255,231,76)/(255,221,0) — hier 80 % bzw. 70 % des Cyans.
    if (spec.rarity === 'diamond') {
      const T = 14, S = 15;
      // Rand wie beim Goldrahmen in Zellen (hier 15 x 14 px, also ein Raster aus 50 x 75 Zellen) mit abwechselnd
      // zwei Toenen: ab der dritten Zelle jede zweite heller (Gold: (255,231,76) und (255,221,0)). Der Rand zwischen
      // den Eckbloecken ist die Basisfarbe; die hellere Zelle ist 30 % zum Weiss hin gemischt.
      const cols = W / S, rows = H / T;
      for (let i = 2; i < cols - 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? C.diamondLight : C.diamond;
        ctx.fillRect(i * S, 0, S, T); ctx.fillRect(i * S, H - T, S, T);
      }
      for (let j = 2; j < rows - 2; j++) {
        ctx.fillStyle = j % 2 === 0 ? C.diamondLight : C.diamond;
        ctx.fillRect(0, j * T, S, T); ctx.fillRect(W - S, j * T, S, T);
      }
      [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([cx, cy, sx, sy]) => {
        [[0, 0, C.diamondMuted], [1, 0, C.diamondDark], [0, 1, C.diamondDark], [1, 1, C.diamondMuted]].forEach(([bx, by, col]) => {
          const x0 = cx + sx * bx * S, x1 = cx + sx * (bx + 1) * S, y0 = cy + sy * by * T, y1 = cy + sy * (by + 1) * T;
          ctx.fillStyle = col;
          ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), S, T);
        });
      });
    }
  }

  // Bildmaske der Vollbild-Karten mit VOLL DECKENDEN Umrissen. Die Masken des Templates (`mask.fullart`, `mask.hero`) haben drei
  // Stufen: 0 = Umrisslinie der Boxen (Bild verdeckt, Rahmen voll sichtbar), 51 = Fuellung der Boxen (das Bild scheint zu
  // 20 % durch), 255 = Bildflaeche. Direkt INNEN an der Umrisslinie liegen aber noch die Bevel-Zeilen der Box (dunkle und
  // helle Innenkante) auf Stufe 51 — durch sie schien das Bild und machte die Umrandung fleckig. Hier werden sie hart:
  // Pixel im Abstand 1 zur Umrisslinie werden 0, im Abstand 2 jene, die nicht die Fuellfarbe der Box haben (zweite
  // Bevel-Zeile). Die Fuellung weiter innen (samt Dithering) bleibt halbtransparent. Einmal je Maske gerechnet (75x105 Pixel).
  const HARD_FRAME = { 'mask.fullart': 'frame.fullartHero', 'mask.hero': 'frame.superhero' };
  const hardMasks = new Map();
  function hardMask(maskKey) {
    if (hardMasks.has(maskKey)) return hardMasks.get(maskKey);
    let out = null;
    const mr = sprites.rects[maskKey], fr = sprites.rects[HARD_FRAME[maskKey]];
    if (HARD_FRAME[maskKey] && mr && fr && mr[2] === fr[2] && mr[3] === fr[3]) {
      const w = mr[2], h = mr[3];
      const read = r => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(sprites.img, r[0], r[1], w, h, 0, 0, w, h); return { g, im: g.getImageData(0, 0, w, h) }; };
      const m = read(mr), f = read(fr), a = m.im.data, c = f.im.data;
      const col = i => (c[i * 4] << 16) | (c[i * 4 + 1] << 8) | c[i * 4 + 2];
      // Fuellfarbe der Boxen = haeufigste Farbe auf Stufe 51
      const cnt = new Map();
      for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] > 0 && a[i * 4 + 3] < 255) cnt.set(col(i), (cnt.get(col(i)) || 0) + 1);
      let fill = -1, best = 0;
      for (const [k, v] of cnt) if (v > best) { best = v; fill = k; }
      const zero = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] === 0;
      const near = (x, y, d) => { for (let yy = y - d; yy <= y + d; yy++) for (let xx = x - d; xx <= x + d; xx++) if (zero(xx, yy)) return true; return false; };
      const drop = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, al = a[i * 4 + 3];
        if (al === 0 || al === 255) continue;
        if (near(x, y, 1) || (col(i) !== fill && near(x, y, 2))) drop.push(i);
      }
      for (const i of drop) a[i * 4 + 3] = 0;
      m.g.putImageData(m.im, 0, 0);
      out = m.g.canvas;
    }
    hardMasks.set(maskKey, out);
    return out;
  }
  /** Maske des Bildfelds auf `lc` (destination-in), Vollbild-Karten mit deckenden Umrissen (OPT.hardOutlines). */
  function artMaskSprite(lc, maskKey, dw, dh) {
    const hm = OPT.hardOutlines ? hardMask(maskKey) : null;
    if (hm) { lc.imageSmoothingEnabled = false; lc.drawImage(hm, 0, 0, hm.width, hm.height, 0, 0, dw, dh); }
    else sprite(lc, maskKey, 0, 0, dw, dh);
  }

  // ═════════════ Stufe einer Ability hervorheben ═════════════
  // Fähigkeitskarten (`skill3`) haben drei Textboxen, je eine pro Stufe. Steht die Karte auf dem Brett, hebt `stufe` (1–3) die
  // Box ihrer aktuellen Stufe hervor (etwas heller, schmale blasse Kante) und graut die beiden anderen aus (teilentsaettigt, leicht
  // abgedunkelt). Erste Fassung: goldene 10-px-Kante und Dunkelheit .58 — „Grayout etwas zu dunkel, Rahmen zu praegnant"
  // (Als Befund 19.10.), daher jetzt 5 px, blasses Gold mit Deckkraft .55 und Dunkelheit .30.
  // Innenflaechen der Boxen im Rahmenraster (Kartenpixel): x 70–680, y 600–730 / 740–870 / 880–1000.
  const STUFEN_BOXEN = [[600, 130], [740, 130], [880, 120]];
  const STUFE = {
    heller: 'rgba(255,255,255,.10)',          // aktive Box: Aufhellung
    kante: 'rgba(255,238,160,.55)', kanteDicke: 5,
    grau: .8,                                  // inaktive Box: Anteil der Entsaettigung (0–1)
    dunkel: 'rgba(14,12,26,.30)',              // inaktive Box: Abdunklung
  };
  function markStufe(ctx, stufe) {
    const X = 70, B = 610, d = STUFE.kanteDicke;
    STUFEN_BOXEN.forEach(([y, h], i) => {
      ctx.save();
      ctx.beginPath(); ctx.rect(X, y, B, h); ctx.clip();
      if (i + 1 === stufe) {
        ctx.fillStyle = STUFE.heller; ctx.fillRect(X, y, B, h);
        ctx.fillStyle = STUFE.kante;
        ctx.fillRect(X, y, B, d); ctx.fillRect(X, y + h - d, B, d); ctx.fillRect(X, y + d, d, h - 2 * d); ctx.fillRect(X + B - d, y + d, d, h - 2 * d);
      } else {
        ctx.globalAlpha = STUFE.grau;
        ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgb(128,128,128)'; ctx.fillRect(X, y, B, h);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = STUFE.dunkel; ctx.fillRect(X, y, B, h);
      }
      ctx.restore();
    });
  }

  // ═════════════ Karte zeichnen ═════════════
  // spec: { type, rarity, name, text, skillBox, skillBox2, hp, atk, level, school, kind }
  // art:  { src: CanvasImageSource, sx, sy, sw, sh } | null
  function draw(spec, art, target, textOnly) {
    if (!sprites) throw new Error('CardRender.init() fehlt');
    const t = spec.type;
    frameKey = isFullart(t) ? null : t;   // siehe boxHintergrund / nameOutlineColor
    const cv = target || document.createElement('canvas');
    cv.width = W; cv.height = H;
    // Fullart-Karten messen Namensplatte und Textboxen je Karte aus dem fertigen Bild (die Kunst liegt darunter, nichts laesst sich merken) — mehrere
    // Rueckleseoperationen je Canvas: dort die Software-Leinwand waehlen (`willReadFrequently`), das beendet die Chrome-Warnung.
    // Das erste Mal je Kartentyp wird ebenfalls gemessen (danach aus dem Merker) — auch dort die Software-Leinwand.
    const messen = frameKey == null || !_gemesseneTypen.has(frameKey);
    if (frameKey != null) _gemesseneTypen.add(frameKey);
    const ctx = cv.getContext('2d', messen ? { willReadFrequently: true } : undefined);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;

    // 1) Rahmen
    if (!textOnly) sprite(ctx, 'frame.' + t, 0, 0, W, H);

    // 2) Kunst, gestreckt in ihr Feld und mit der Maske des Rahmens beschnitten
    if (art && !textOnly) {
      const full = isFullart(t);
      const box = full ? [0, 0, W, H] : [70, 170, 610, 400];
      const maskKey = t === 'superhero' ? 'mask.hero' : t === 'fullartHero' ? 'mask.fullart' : 'mask.art';
      const layer = document.createElement('canvas');
      layer.width = box[2]; layer.height = box[3];
      const lc = layer.getContext('2d');
      lc.imageSmoothingEnabled = false;
      lc.drawImage(art.src, art.sx || 0, art.sy || 0, art.sw || art.src.width, art.sh || art.src.height, 0, 0, box[2], box[3]);
      lc.globalCompositeOperation = 'destination-in';
      artMaskSprite(lc, maskKey, box[2], box[3]);
      ctx.drawImage(layer, box[0], box[1]);
    }

    // 3) Namenszeile (z 2) — Superhelden: breiter
    const sup = isSuperhero(t);
    // Super Rares (außer Artifacts): Name in den Münzen-Goldtönen (data/palette-fest.json), in vier harten Bändern wie die Goldzahlen, Kontur in Münzen-Rotbraun
    const supGold = spec.rarity === 'super rare' && !isArti2(t) && !isSuperhero(t) && t !== 'boss' && !isToken(t);
    // Dieselbe Behandlung (Farbe, Münzen-Gold-Bänder, Kontur) bekommen Stufe und Kosten — nur die Höhe des Verlaufs richtet sich nach der jeweiligen Zeile.
    const fillFor = (top, height) => spec.nameGold ? goldFill(ctx, top, height) : supGold ? muenzGoldFill(ctx, top, height) : nameColor(spec);
    // Artifacts: dunkle Schrift auf heller Platte — dort keine Kontur; nur die goldene Schrift der Super-Rare-Artifacts (Orange auf Hellgelb) bekommt eine deutliche, dunkle Kontur
    const supArtiGold = spec.rarity === 'super rare' && isArti2(t);
    const nameOut = OPT.nameOutline && !textOnly ? (supArtiGold ? 'rgb(112,28,0)' : isArti2(t) ? null : supGold ? 'rgb(182,38,0)' : nameOutlineColor(ctx, sup, isFullart(t) ? null : t)) : null;
    const nameOutF = supArtiGold ? 0.7 : 0.5;
    if (!textOnly && !spec.noName) drawLine(ctx, spec.name, {
      left: sup ? 48 : 103, top: 48, width: sup ? 654 : 544, height: 55, size: 50, min: 48,
      align: 'center', color: fillFor(48, 55), outline: nameOut, outlineFactor: nameOutF,
    });

    // 4) Faehigkeiten-Felder der Helden
    if (isHero3(t) || sup) {
      drawLine(ctx, spec.skillBox, {
        // Ascended: das Bonusfeld im Rahmen ist innen y 600–660 (60 px); gesetzt wird nach der Tinte, damit auch zweizeilige Boni
        // (Beato, Dajan …) samt Unterlaengen ins Feld passen (Als Befund 10.12.2026: unten angeschnitten).
        left: 90, top: 600, width: sup ? 560 : 260, height: isHero3(t) ? 65 : 60, inkV: sup,
        size: sup ? 20 : 22, min: 1, align: 'center', vAlign: 'middle', color: skillColor(spec),
      });
      if (isHero3(t)) drawLine(ctx, spec.skillBox2, {
        left: 400, top: 598, width: 260, height: 65, size: 22, min: 1, align: 'center', vAlign: 'middle', color: skillColor(spec),
      });
    }

    // 5) Zauberschule (links) und Stufe (rechts) — Zauber und Kreaturen
    if (t === 'spell' || t === 'summon') {
      if (spec.school && !textOnly) sprite(ctx, 'school.' + spec.school, 0, 550, 110, 110);
      // `lvOver`: aktuelle Stufe (Hand: Rabatt gruen, Zuschlag rot), mit dunkler Kontur. Sonst wie der Name; der Glanz (Foil) liegt in der Namensmaske.
      if (!textOnly && !spec.noLv && (spec.level != null || spec.lvOver != null)) {
        const ueber = spec.lvOver != null;
        drawLine(ctx, String(ueber ? spec.lvOver : spec.level), Object.assign({}, LEVEL_BOX, {
          color: ueber ? spec.lvColor : fillFor(LEVEL_BOX.top, LEVEL_BOX.height), outline: ueber ? OVER_OUTLINE : nameOut, outlineFactor: ueber ? 1 : nameOutF,
        }));
      }
    }
    // Kartenart-Symbol unten links (Falle, Reaktion, Flaeche, Anhang)
    if (!textOnly && spec.kind && (t === 'spell' || t === 'summon' || t === 'potion' || t === 'artifact')) {
      sprite(ctx, 'kind.' + spec.kind, 0, 950, 100, 100);
    }

    // 6) Goldene Rahmenelemente (die uebrigen Foil-Layer entfallen)
    if (!textOnly) drawRim(ctx, spec);

    // 7) Werte (HP, Angriff / Kosten) — `noHp` / `noAtk`: die Zahl weglassen (Brett: dort liegt der Live-Wert darueber)
    const stat = statColor(spec);
    if (hatHp(t)) {
      // Helden ohne feste Werte (Ascended Hero „stats equal its base Hero's“) zeigen „?“ in beiden Feldern
      const unknown = isHero3(t) || sup;
      // HP (Helden, Kreaturen) und Angriff (Helden): wie der Name (Farbe, Münzen-Gold, Kontur); der Glanz liegt in der Namensmaske — deshalb nicht in der Textmaske
      if (!textOnly && !spec.noHp && (spec.hp != null || unknown)) drawLine(ctx, spec.hp != null ? String(spec.hp) : '?', Object.assign({}, hpBoxFor(t), {
        color: fillFor(984, 60), outline: nameOut, outlineFactor: nameOutF,
      }));
    }
    if (isHero3(t) || sup || t === 'summon' || isArti2(t)) {
      const heroAtk = isHero3(t) || sup;
      // `costOver`: aktuelle Kosten eines Artifacts (sitzen im Wertefeld der Mitte), gruen/rot mit dunkler Kontur
      const kostet = isArti2(t) && spec.costOver != null;
      // Kosten eines Artifacts und Angriff eines Helden: wie der Name (Farbe, Kontur); Glanz über die Namensmaske — deshalb nicht noch einmal in der Textmaske
      if (!spec.noAtk && !(textOnly && (isArti2(t) || heroAtk)) && (spec.atk != null || kostet || isHero3(t) || sup)) drawLine(ctx, kostet ? String(spec.costOver) : spec.atk != null ? String(spec.atk) : '?', Object.assign({}, atkBoxFor(t), {
        color: kostet ? spec.costColor : (isArti2(t) || heroAtk) ? fillFor(984, 60) : stat,
        outline: kostet ? OVER_OUTLINE : (isArti2(t) || heroAtk) ? nameOut : null, outlineFactor: nameOutF, costX: isArti2(t),
      }));
    }

    // 8) Regeltext — Faehigkeiten haben drei Textfelder, alle anderen Karten eines
    if (t === 'skill3') {
      const boxes = [[605, 115, 0.9], [745, 115, 0.8], [885, 105, 0.9]];
      boxes.forEach(([top, height, lh], i) => drawBlock(ctx, spec.abilities && spec.abilities[i], {
        left: 80, top, width: 590, height, padL: 1, padT: 2, padR: 0, padB: 0,
        size: 20, min: 7, align: 'justify', vAlign: 'middle', lineHeight: lh, color: C.white, symSize: 10.5,
      }));
    } else {
      const rule = {
        top: isSmallbox(t) ? 620 : t === 'spell' ? 630 : isHero3(t) ? 685 : sup ? 675 : 789,
        height: isSmallbox(t) ? 350 : t === 'spell' ? 355 : isHero3(t) ? 290 : sup ? 295 : 174,
      };
      drawBlock(ctx, spec.text, {
        left: 95, top: rule.top, width: 560, height: rule.height, padL: 1, padT: 2, padR: 0, padB: 0,
        size: 20, min: 7, align: 'justify', vAlign: 'middle', lineHeight: 1, color: ruleColor(spec), main: true, soft: spec.soft, glue: spec.glue,
        light: isArti2(t) || isToken(t),                 // helle Textbox (dunkle Schrift): dunkle Statusfarben
      });
    }

    if (t === 'skill3' && !textOnly && spec.stufe >= 1 && spec.stufe <= 3) markStufe(ctx, spec.stufe);

    // 9) Seltenheits-Stempel unten rechts
    const stamp = STAMP[spec.rarity];
    if (stamp && !textOnly) {
      const white = isArti2(t) && (stamp !== 'diamond' && stamp !== 'sapphire');
      // noStamp: die Rarity-Ebene malt den Stempel selbst — ausser auf hellen Artifact-Karten (braunes Zeichen, dort malt sie keinen): der gedruckte bleibt
      if (spec.noStamp && !white) return cv;
      sprite(ctx, (white ? 'cornerW.' : 'corner.') + stamp, 689, 989, 45, 45);
    }
    return cv;
  }

  // ═════════════ cards.json -> Karten-Spezifikation ═════════════
  const SCHOOL_KEY = {
    'Destruction Magic': 'destruction', 'Support Magic': 'support', 'Summoning Magic': 'summoning',
    'Decay Magic': 'decay', 'Magic Arts': 'arts', 'Fighting': 'fight',
  };
  const SCHOOL_ORDER = ['decay', 'destruction', 'arts', 'summoning', 'support'];
  const KIND_BY_SUBTYPE = {
    spell:  { Reaction: 'quick', Surprise: 'trap', Area: 'area', Attachment: 'attachment' },
    artifact: { Equipment: 'attachmentArti', Reaction: 'quickArti', Surprise: 'trapArti', Area: 'areaArti' },
    potion: { Reaction: 'quickPotion', Surprise: 'trapPotion', Area: 'areaPotion', Attachment: 'attachmentPotion' },
  };
  // „1) … 2) … 3) …“ -> drei Faehigkeiten-Texte ohne Nummer
  // Eine Zeile ohne „N)“ gehoert zur Stufe davor: die Kartenvorlage bricht den Text um — mitten im Satz („… without this effect, ⏎ discard as many cards …“ bei Wisdom, „… for the rest of
  // the ⏎ beginning of …“ bei Necromancy) oder nach dem ersten Satz („… of that Creature. ⏎ Negate the Creature's effects …“ bei Diplomacy Stufe 1 und 2). Bisher fiel so eine
  // Fortsetzung weg — die Karte zeigte den Text abgeschnitten. (Karten ganz ohne „N)“ — Divinity, Performance — gehen diesen Weg nicht: `letzte` bleibt −1.)
  function abilityTexts(effect) {
    const out = ['', '', ''];
    let letzte = -1;
    for (const line of String(effect || '').split('\n')) {
      const m = /^\s*([123])\)\s*(.*)$/.exec(line);
      if (m) {
        letzte = +m[1] - 1;
        out[letzte] = (out[letzte] ? out[letzte] + ' ' : '') + m[2].trim();
      } else if (letzte >= 0 && line.trim()) {
        out[letzte] += ' ' + line.trim();
      }
    }
    return out;
  }
  function schoolKey(c) {
    const a = SCHOOL_KEY[c.spellSchool1], b = SCHOOL_KEY[c.spellSchool2];
    if (a && b && a !== b) {
      const [x, y] = [a, b].sort((p, q) => SCHOOL_ORDER.indexOf(p) - SCHOOL_ORDER.indexOf(q));
      return x + y[0].toUpperCase() + y.slice(1);
    }
    return a || b || null;
  }
  /**
   * @param {object} c     Karte aus cards.json
   * @param {object} [meta] reine Darstellungsdaten (data/card-render.json, cards[Name]): { r: Seltenheit, f: Rahmen, sb, sb2, soft: Zeilenumbrueche im Text sind nur Leerstellen }
   * @param {object} [over] { name, rarity } — Skins ersetzen nur Namen (und Kunst); `rarity`: Rarity-ID der Karteninstanz (siehe rarityBase)
   */
  // Seltenheit je KARTEN-INSTANZ (Rarity-System): `over.rarity` ist die ID aus rarities.js (common … umbra). Die Basiskarte zeigt je Stufe
  // Stempel, Rahmen und Namensfarbe der Vorlage (uncommon, rare, super rare); Prismatic, Storm, Spectral, Umbra und Stained tragen
  // KEIN Stempel/Rahmen-Element ('none'), ihr Zeichen malt `public/rarity-fx.js` selbst. Ohne Angabe: Common (die alte, je Karte gedruckte
  // Seltenheit `card-render.json` r gilt nicht mehr).
  const RARITY_BASE = { common: 'common', uncommon: 'uncommon', rare: 'rare', prismatic: 'none', super: 'super rare', storm: 'none', spectral: 'none', umbra: 'none', stained: 'none',
    'super rare': 'super rare', none: 'none' };
  const rarityBase = r => RARITY_BASE[r] || 'common';
  /**
   * Der Stempel der Basiskarte dieser Rarity als 45x45-Canvas (genau so, wie `draw` ihn unten rechts einsetzt; durchsichtig um die Zeichnung) — oder null,
   * wenn die Stufe keinen hat (Common ausgenommen: dessen Stempel ist der gedruckte) oder die Karte das braune Artifact-Zeichen trägt (das bleibt gedruckt). Die Rarity-Ebene (rarity-fx.js) liest daraus die 5x5-Zellen ihres
   * eigenen Stempels; die Basiskarte mit Rarity (`renderCard(…, { noStamp: true })`, Karten-Shim `?rar=`) druckt ihn dann NICHT mehr mit, damit sich
   * beide nicht ueberlagern.
   */
  const stampMemo = new Map();
  function stampSprite(card, rarity) {
    const spec = specFromCard(card, meta.cards[card && card.name], { rarity });
    const stamp = STAMP[spec.rarity];
    if (!stamp) return null;
    if (isArti2(spec.type) && (stamp !== 'diamond' && stamp !== 'sapphire')) return null;
    const key = stamp;
    if (stampMemo.has(key)) return stampMemo.get(key);
    const c = document.createElement('canvas'); c.width = 45; c.height = 45;
    const g = c.getContext('2d', { willReadFrequently: true });
    const out = sprite(g, 'corner.' + stamp, 0, 0, 45, 45) ? c : null;
    if (out) stampMemo.set(key, out);
    return out;
  }
  /** W77b: zwei Ability-Boni („<Ability> N" in beiden Feldern) → „A or B" in einer Zeile; sonst null. */
  function ascBonusOder(c) {
    const a = String(c.sa1De || c.startingAbility1 || '').trim(), b = String(c.sa2De || c.startingAbility2 || '').trim();
    const abilityBonus = t => /^[^\n]+ \d+$/.test(t);
    return abilityBonus(a) && abilityBonus(b) ? a + (window.PP_I18N && window.PP_I18N.get() === 'de' ? ' oder ' : ' or ') + b : null;
  }
  function specFromCard(c, meta, over) {
    meta = meta || {}; over = over || {};
    let type;
    switch (c.cardType) {
      case 'Hero': type = meta.f || 'hero'; break;
      case 'Ascended Hero': type = meta.f || 'superhero'; break;
      case 'Ability': type = /^\s*1\)/m.test(c.effect) && /^\s*2\)/m.test(c.effect) && /^\s*3\)/m.test(c.effect) ? 'skill3' : 'skill'; break;
      case 'Spell': case 'Attack': type = 'spell'; break;
      case 'Creature': type = 'summon'; break;
      case 'Artifact': type = c.subtype === 'Creature' ? 'artifactCreature' : 'artifact'; break;
      case 'Potion': type = 'potion'; break;
      default: type = c.hp != null ? 'tokenCreature' : 'token';   // Token, Creature/Token
    }
    const kindMap = KIND_BY_SUBTYPE[type === 'summon' || c.cardType === 'Attack' ? 'spell' : type === 'artifact' ? 'artifact' : type === 'potion' ? 'potion' : 'spell'];
    const hero = c.cardType === 'Hero';
    const asc = c.cardType === 'Ascended Hero';
    return {
      type,
      rarity: rarityBase(over.rarity),
      noStamp: !!over.noStamp,   // ohne Seltenheits-Stempel (die Rarity-Ebene malt ihn selbst, siehe stampSprite)
      name: (over.name != null ? ((window.PP_I18N && window.PP_I18N.names && window.PP_I18N.names[over.name]) || (c.displayName && c.displayName !== c.name ? c.displayName : over.name)) : (c.displayName || c.name)).replace(/\s*\[(?:B|W)\]$/, ''),
      text: c.effect || '',
      soft: !!meta.soft,
      glue: Array.isArray(meta.glue) ? meta.glue : null,   // Wendungen, die im Umbruch zusammenbleiben („Support Spell“ -> [Symbol] Spell in einer Zeile)
      abilities: type === 'skill3' ? abilityTexts(c.effect) : null,
      // Ascended Heroes: die Bonus-Felder (`startingAbility1/2`) sind ALTERNATIVEN (W71a, Al: „bei zwei Ability-Boni immer ODER") — zwei Ability-Boni stehen in EINER Zeile mit „or"
      // („Fighting 3 or Destruction Magic 3", wie Taio; die Box fasst nur eine Zeile). Alle anderen Boni (Text-Boni mit Zeilenumbruch) bleiben wie gedruckt.
      skillBox: (meta.sb != null && !(window.PP_I18N && window.PP_I18N.get() === 'de')) ? meta.sb : hero ? (c.sa1De || c.startingAbility1 || '/') : asc ? (ascBonusOder(c) || [c.sa1De || c.startingAbility1, c.sa2De || c.startingAbility2].filter(Boolean).join('\n')) : '',
      skillBox2: (meta.sb2 != null && !(window.PP_I18N && window.PP_I18N.get() === 'de')) ? meta.sb2 : (hero ? (c.sa2De || c.startingAbility2 || '/') : ''),   // Helden ohne Start-Abilities (Quetzahuitl): Schrägstrich = „nicht vorhanden“
      // Artifacts: die Kosten stehen im Wertefeld der Mitte. Variable Kosten tragen `costLabel` („4X", „5X", „X") — es wird gedruckt
      // statt der Zahl in `cost` (die der Server weiter rechnet).
      hp: c.hp, atk: type === 'artifact' || type === 'artifactCreature' ? (c.costLabel || c.cost) : c.atk,
      level: type === 'spell' || type === 'summon' ? c.level : null,
      school: type === 'spell' || type === 'summon' ? (c.cardType === 'Attack' ? 'fight' : schoolKey(c)) : null,
      kind: kindMap && kindMap[c.subtype] || null,
    };
  }

  // ═════════════ Kunst ═════════════
  // art-chunks.json: { chunks: ['<hash>.png', …], a: { Schluessel: [Chunk, x, y, w, h] }, b: { Schluessel: 'id.webp' } }
  //   a = natives Pixelraster in einem kleinen Teil-Atlas (cardgen/chunks/, ~16 Bilder nach Archetyp, gebaut von
  //   scripts/grafik/build-card-art.py) — geladen wird nur der Chunk der Karte, die gerade gezeichnet wird, nicht mehr der ganze
  //   13-MB-Atlas vor der ersten Karte; b = Vollaufloesung als Einzeldatei (nur bei Bedarf geladen).
  //   Fehlt art-chunks.json (alter Stand), gilt art.json: { atlas, a: { Schluessel: [x,y,w,h] }, b } mit EINEM Atlas.
  let artIndex = null, artIndexP = null, artBase = '/cardgen/';
  const fullCache = new Map(), chunkCache = new Map();
  function loadArtIndex() {
    if (artIndex) return Promise.resolve(artIndex);
    if (!artIndexP) artIndexP = (async () => {
      let idx = null;
      try { const r = await fetch(artBase + 'art-chunks.json'); if (r.ok) idx = await r.json(); } catch (e) { /* alter Stand */ }
      if (!idx || !Array.isArray(idx.chunks)) { idx = await fetch(artBase + 'art.json').then(r => r.json()); idx.chunks = null; }
      artIndex = idx;
      return idx;
    })().catch(e => { artIndexP = null; throw e; });
    return artIndexP;
  }
  // ein Teil-Atlas (bzw. der alte Gesamt-Atlas), je Datei nur einmal geladen; ein Fehlschlag wird beim naechsten Mal neu versucht
  function chunkImage(k) {
    const f = artIndex.chunks ? 'chunks/' + artIndex.chunks[k] : artIndex.atlas;
    if (!chunkCache.has(f)) { const p = loadImage(artBase + f); chunkCache.set(f, p); p.catch(() => chunkCache.delete(f)); }
    return chunkCache.get(f);
  }
  /** Kunst zu einem Schluessel (Kartenname oder Skin-Name) — null, wenn es keine gibt. */
  async function getArt(key) {
    const idx = await loadArtIndex();
    const r = idx.a[key];
    if (r) return idx.chunks ? { src: await chunkImage(r[0]), sx: r[1], sy: r[2], sw: r[3], sh: r[4] } : { src: await chunkImage(), sx: r[0], sy: r[1], sw: r[2], sh: r[3] };
    const f = idx.b[key];
    if (f) {
      if (!fullCache.has(f)) fullCache.set(f, loadImage(artBase + 'art/' + f));
      return { src: await fullCache.get(f) };
    }
    return null;
  }
  function hasArt(key) { return !!(artIndex && (artIndex.a[key] || artIndex.b[key])); }

  // ═════════════ Metadaten (Seltenheit, Rahmen, Faehigkeitstexte, Skin-Namen) ═════════════
  let meta = { cards: {}, skins: {} };
  let metaReady = false;               // Metadaten geladen (Voraussetzung fuer Entscheidungen nach Kartentyp)
  async function loadMeta(url) {
    try { meta = await fetch(url || '/data/card-render.json').then(r => r.json()); } catch (e) { /* ohne Metadaten: alles Common */ }
    meta.cards = meta.cards || {}; meta.skins = meta.skins || {};
    metaReady = true;
    return meta;
  }

  /** Abweichende Werte, die statt der gedruckten aufs Bild kommen (HP im Tooltip, Stufe/Kosten in der Hand, weggelassene Zahlen auf dem Brett).
   *  Gemeinsam fuer das Kartenbild (`renderCard`) und die Textmasken der Rarity-Effekte (`textMasks`) — sonst glänzt der Effekt auf dem gedruckten Wert. */
  function applyOverrides(spec, card, o) {
    if (typeof window !== 'undefined' && window.ppTierText) spec.text = window.ppTierText(card.tierName || card.name, spec.text, o.tier);   // Tiered Spells: Boni gruen im Text
    if (o.hp != null) spec.hp = o.hp;
    if (o.noHp) spec.noHp = true;
    if (o.stufe >= 1 && o.stufe <= 3) spec.stufe = o.stufe;
    if (o.noAtk) spec.noAtk = true;
    if (o.noNums) { spec.noHp = true; spec.noAtk = true; spec.noLv = true; spec.noName = true; }   // alle Zahlen und den Namen weglassen (statsLayer)
    // aktuelle Stufe / Kosten (Hand): gruen, wenn niedriger als gedruckt, rot, wenn hoeher; gleich -> unveraendert gedruckt
    if (o.lv != null && card.level != null && o.lv !== card.level) { spec.lvOver = o.lv; spec.lvColor = (o.lv < card.level) !== !!o.lvHoch ? OVER_GREEN : OVER_RED; }   // Hand: niedriger = gruen; Kreatur auf dem Brett (`lvHoch`): hoeher = gruen
    // Variable Kosten („4X"): das X bleibt dran (aus 4X wird 8X); ein reines „X" hat keine Zahl, die man ersetzen koennte.
    if (o.kost != null && card.cost != null && o.kost !== card.cost && (!card.costLabel || /^\d/.test(card.costLabel))) {
      spec.costOver = o.kost + (card.costLabel ? String(card.costLabel).replace(/^\d+/, '') : '');
      spec.costColor = o.kost < card.cost ? OVER_GREEN : OVER_RED;
    }
  }

  /** Karte als Anhängsel gedruckt (Brett): Untertyp „Attachment“ statt des gedruckten (Androphobia: Reaction). */
  function anhaengselKarte(c) { return Object.assign({}, c, { subtype: 'Attachment' }); }

  /** Tushus „<Spell> Scroll Token": dieselbe Karte als Token (grauer Rahmen, keine HP/ATK/Stufe/Kosten); Name und Text im Token-Stil, der Spell-Text bleibt lesbar. */
  function scrollTokenKarte(c) {
    const de = !!(window.PP_I18N && window.PP_I18N.get && window.PP_I18N.get() === 'de');
    const anzeige = c.displayName || c.name;
    return Object.assign({}, c, {
      tierName: c.name,
      name: anzeige + (de ? ' Schriftrollen-Token' : ' Scroll Token'), displayName: anzeige + (de ? ' Schriftrollen-Token' : ' Scroll Token'),
      cardType: 'Token', subtype: 'Normal', hp: null, atk: null, level: null, cost: null, costLabel: null,
      effect: (de ? 'Schriftrollen-Token, zählt nicht als Kreatur. Tushu darf ihn löschen, um diesen Zauber zu verwenden:\n' : 'Scroll Token, does not count as a Creature. Tushu may delete it to use this Spell:\n') + (c.effect || ''),
    });
  }

  /**
   * Komplette Karte als Canvas.
   * @param {object} card  Karte aus cards.json
   * @param {object} [o]   { skin: Skin-Name } — Skins zeigen dieselbe Karte mit eigener Kunst und eigenem Namen
   *                       { hp: Zahl } — druckt diese HP statt der aus cards.json (Tooltip: aktuelle max. HP)
   *                       { noHp, noAtk: true } — laesst die gedruckte HP bzw. ATK weg (Brett: Live-Werte darueber)
   *                       { lv, kost: Zahl } — druckt diese aktuelle Stufe / Kosten (Hand): gruen = verringert, rot = erhoeht
   *                       { rarity: Rarity-ID } — Stempel/Rahmen/Namensfarbe der Seltenheit (Standard Common), siehe rarityBase
   *                       { stufe: 1–3 } — Fähigkeitskarte: hebt die Box dieser Stufe hervor, die anderen beiden grau (Brett, Tooltip)
   * @returns {Promise<HTMLCanvasElement|null>} null, wenn die Kunst fehlt
   */
  async function renderCard(card, o) {
    o = o || {};
    const key = o.skin ? 'skin/' + o.skin : card.name;
    const art = await getArt(key);
    if (!art) return null;
    // `o.scroll` (Tushu): der Spell als grauer „<Spell> Scroll Token" — Kunst und Meta der Spell-Karte, aber Token-Rahmen ohne Werte, eigener Name und Text.
    // `o.anh` (Androphobia): eine Reaction, die auf dem Brett als ANHÄNGSEL liegt — Untertyp-Symbol und -Name der Karte lauten „Attachment“ (Kunst, Rahmen und Werte bleiben).
    const druckKarte = o.scroll ? scrollTokenKarte(card) : o.anh ? anhaengselKarte(card) : card;
    // Ein Skin zeigt die Karte seines Helden mit eigener Kunst und eigenem Namen; weicht seine Seltenheit oder
    // sein Rahmen von der Basiskarte ab (f im Skin-Eintrag), gilt der des Skins.
    const skin = o.skin ? (meta.skins[o.skin] || {}) : null;
    const m = Object.assign({}, meta.cards[card.name]);
    if (skin) { if (skin.f) m.f = skin.f; }
    const spec = specFromCard(druckKarte, o.scroll ? {} : m, Object.assign({ rarity: o.rarity, noStamp: o.noStamp }, skin ? { name: skin.name || o.skin } : null));
    applyOverrides(spec, druckKarte, o);
    // Skins teilen die Foils ihrer Base-Karte: kein eigenes Skin-Holo und kein goldener Name mehr — Namensfarbe, Stempel und Effekt richten sich allein
    // nach der Rarity der Karteninstanz (Common = schlichter Name), siehe CardFoil in app-shared.jsx.
    const cv = draw(spec, art);
    cv.statType = spec.type;                       // statsLayer: welche Symbole (Herz, Schwert) die Wertezeile dieses Kartentyps trägt
    return cv;
  }

  /**
   * Rang-Rahmen (Duplikate, rank-frames.js) liegen über dem Kartenbild und können die Zahlen am Kartenrand verdecken. Darum werden die
   * STAT-ZAHLEN (HP, Angriff, Kosten, Stufe), die HP-/ATK-SYMBOLE (Herz, Schwert) und den NAMEN (nur der Text) nach dem Einbacken noch einmal über den Rahmen gelegt — nur die Schrift, mit dunkler Umrandung
   * für die Lesbarkeit; Wertefelder, Symbole und Rahmen bleiben, wie sie sind.
   * Die Schrift entsteht als Unterschied zwischen der Karte `un` (renderCard, ungerahmt) und derselben Karte ohne Zahlen und Namen (`noNums`). Schul- und Kartenart-Symbole bleiben unter dem Rahmen — angeschnitten erkennt man sie trotzdem.
   * @returns {Promise<HTMLCanvasElement|null>} 750 × 1050, durchsichtig bis auf Ziffern + Umrandung
   */
  async function statsLayer(card, o, un) {
    const base = await renderCard(card, Object.assign({}, o || {}, { noNums: true }));
    if (!base || !un) return null;
    const a = un.getContext('2d').getImageData(0, 0, W, H).data, b = base.getContext('2d').getImageData(0, 0, W, H).data;
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d'), img = g.createImageData(W, H), d = img.data, mask = new Uint8Array(W * H);
    let any = false;
    // HP-Herz und Angriffs-Schwert der Wertezeile (Teil des Kartenrahmens, kein eigenes Sprite): per Flutfüllung vom Rand des Feldes aus
    // werden Hintergrund und Symbol getrennt — was die Füllung nicht erreicht, ist das Symbol.
    const t = un.statType, heroBox = t && (isHero3(t) || isSuperhero(t)) && t !== 'boss';
    const icons = [];
    if (t && hatHp(t)) icons.push([heroBox || t === 'artifactCreature' ? 88 : 198, 978, 78, 68]);   // Herz
    if (heroBox) icons.push([394, 974, 66, 76]);                                                      // Schwert
    const iconPx = new Uint8Array(W * H);
    for (const [rx, ry, rw, rh] of icons) {
      const bg = new Set(), at = (x, y) => (y * W + x) * 4, key = (x, y) => (b[at(x, y)] << 24 | b[at(x, y) + 1] << 16 | b[at(x, y) + 2] << 8 | b[at(x, y) + 3]) >>> 0;
      const x1 = Math.min(W, rx + rw), y1 = Math.min(H, ry + rh);
      for (let x = rx; x < x1; x++) { bg.add(key(x, ry)); bg.add(key(x, y1 - 1)); }
      for (let y = ry; y < y1; y++) { bg.add(key(rx, y)); bg.add(key(x1 - 1, y)); }
      const seen = new Uint8Array(W * H), stack = [];
      const push = (x, y) => { if (x < rx || y < ry || x >= x1 || y >= y1) return; const i = y * W + x; if (seen[i] || !bg.has(key(x, y))) return; seen[i] = 1; stack.push(i); };
      for (let x = rx; x < x1; x++) { push(x, ry); push(x, y1 - 1); }
      for (let y = ry; y < y1; y++) { push(rx, y); push(x1 - 1, y); }
      while (stack.length) { const i = stack.pop(), x = i % W, y = (i / W) | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
      for (let y = ry; y < y1; y++) for (let x = rx; x < x1; x++) if (!seen[y * W + x]) iconPx[y * W + x] = 1;
    }
    const zeilen = new Uint8Array(H);                // Zeilen mit Ziffern: die Umrandung wird nur dort (± R) gesucht
    for (let i = 0; i < W * H; i++) {
      const k = i * 4;
      if (iconPx[i] || a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2] || a[k + 3] !== b[k + 3]) {
        mask[i] = 1; any = true; zeilen[(i / W) | 0] = 1;
        d[k] = a[k]; d[k + 1] = a[k + 1]; d[k + 2] = a[k + 2]; d[k + 3] = 255;
      }
    }
    if (!any) return null;
    // dunkle Umrandung (harte Kante, 3 px) um die Ziffern, damit sie auf jedem Rahmen lesbar bleiben
    const R = 3, dark = [8, 6, 12];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let nah = false; for (let q = -R; q <= R; q++) if (y + q >= 0 && y + q < H && zeilen[y + q]) { nah = true; break; }
      if (!nah) { x = W; continue; }
      const i = y * W + x;
      if (mask[i] || d[i * 4 + 3]) continue;
      let hit = false;
      for (let dy = -R; dy <= R && !hit; dy++) for (let dx = -R; dx <= R; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > R + 1) continue;
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < W && yy < H && mask[yy * W + xx]) { hit = true; break; }
      }
      if (hit) { d[i * 4] = dark[0]; d[i * 4 + 1] = dark[1]; d[i * 4 + 2] = dark[2]; d[i * 4 + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
    return out;
  }

  // ═════════════ DAUERHAFTER CACHE (IndexedDB) ═════════════
  //  Karten entstehen im Browser (siehe oben). Ohne Gedaechtnis muss nach JEDEM Refresh jede sichtbare Karte neu gezeichnet und als
  //  PNG kodiert werden (gemessen ~35-60 ms je Karte, auf dem Handy ein Vielfaches). Darum heben `card-image-shim.js` und die
  //  Foil-Funktionen unten ihre fertigen Bilder/Texturen als Blobs in IndexedDB auf und holen sie beim naechsten Besuch zurueck.
  //
  //  GUELTIGKEIT: der Server liefert einen Fingerabdruck aller Dateien, aus denen Karten entstehen (`/api/render-version`,
  //  render-version.js). Weicht der gemerkte Wert vom aktuellen ab, wird der ganze Vorrat verworfen — Updates gelten sofort,
  //  wie es server.js vorgibt. Ohne Version (Server alt, Fehler) oder ohne IndexedDB (privates Fenster, gesperrt) bleibt alles
  //  beim Alten: gezeichnet wird dann wie bisher, nur eben jedes Mal.
  //  GRENZE: hoechstens PC_MAX Byte (alle ~1.200 Karten waeren ~110 MB; gemerkt wird nur, was je angezeigt wurde). Ein
  //  Schreibfehler (Speicher voll) schaltet das Merken fuer die Sitzung ab.
  const PC = { db: null, on: false, used: 0, hits: 0, puts: 0, full: 0 };
  const PC_MAX = 170 * 1048576;
  const idbReq = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbDone = tx => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error); });
  /** Cache oeffnen; bei neuer Render-Version den alten Vorrat leeren. @returns {Promise<boolean>} true, wenn gemerkt wird */
  async function openCache(version) {
    PC.on = false; PC.db = null;
    if (!version || typeof indexedDB === 'undefined') return false;
    try {
      const db = await new Promise((res, rej) => {
        const r = indexedDB.open('pp-render-cache' + (window.PP_I18N && window.PP_I18N.get() !== 'en' ? '-' + window.PP_I18N.get() : ''), 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blockiert'));
      });
      const old = await idbReq(db.transaction('kv', 'readonly').objectStore('kv').get('__v'));
      if (old !== version) {
        const tx = db.transaction('kv', 'readwrite'), st = tx.objectStore('kv');
        st.clear(); st.put(version, '__v');
        await idbDone(tx);
      }
      PC.db = db; PC.used = 0; PC.on = true;
      try { const e = await navigator.storage.estimate(); PC.used = e.usage || 0; if (e.quota && e.quota < 64 * 1048576) PC.on = false; } catch (e) { /* ohne Schaetzung: ohne Pruefung */ }
    } catch (e) { PC.on = false; }
    return PC.on;
  }
  /** Gemerkten Wert holen (Blob, Objekt mit Blobs …) oder null. */
  function cacheGet(key) {
    if (!PC.on) return Promise.resolve(null);
    return new Promise(res => {
      try {
        const r = PC.db.transaction('kv', 'readonly').objectStore('kv').get(key);
        r.onsuccess = () => { if (r.result != null) PC.hits++; res(r.result == null ? null : r.result); };
        r.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  /** Wert merken (ohne zu warten). `size` = grobe Groesse in Byte fuer die Obergrenze. */
  function cachePut(key, val, size) {
    if (!PC.on) return;
    size = size || 0;
    if (PC.used + size > PC_MAX) { PC.full++; return; }
    try {
      const tx = PC.db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.onabort = tx.onerror = () => { PC.used -= size; if (tx.error && /quota/i.test(tx.error.name + ' ' + tx.error.message)) PC.on = false; };
      PC.used += size; PC.puts++;
    } catch (e) { PC.on = false; }
  }
  function cacheDel(key) {
    if (!PC.on) return;
    try { PC.db.transaction('kv', 'readwrite').objectStore('kv').delete(key); } catch (e) { /* egal */ }
  }
  function cacheStats() { return { on: PC.on, hits: PC.hits, puts: PC.puts, voll: PC.full, belegtMB: +(PC.used / 1048576).toFixed(1) }; }

  // ═════════════ HOLO FUER SKINS UND FOIL-NAMEN ═════════════
  //  Skin-Karten bekommen ein eigenes Foil, das NUR Kunst und Namen betrifft (Rahmen, Werte und Text bleiben
  //  ruhig). Der Name steht golden auf der Karte; Super Rare und Diamond Rare tragen denselben Namensglanz.
  //
  //  Die KUNST bekommt eine feine Schraffur und ein periodisch ueberlaufendes Glanzband. Beides liegt nur auf den
  //  helleren Flaechen des Bildes — dunkle Pixel (Umrisse, Schatten) bleiben unberuehrt, die Zeichnung bleibt scharf.
  //  Dafuer rechnet `holoLayers` eine MASKE aus dem NATIVEN Pixelraster der Kunst (meist 76x51): je Pixel eine
  //  Staerke aus seiner Helligkeit und Saettigung (Graustufen schwaecher), Pixel fuer Pixel auf die Kunst ausgerichtet
  //  (gleiche Streckung wie `draw`, nearest neighbour, keine Unschaerfe). Schraffur und Glanz selbst sind CSS.
  //  Heraus kommen zwei PNG-Blobs: `all` (die Maske) und `nameMask` (Umriss der Namensbuchstaben); das Spiel legt sie
  //  als CSS-Masken an die richtige Stelle (SkinHolo, app-shared.jsx).
  const HOLO = {
    on: true,
    dark: 0.16,          // unterhalb dieser Helligkeit (0..1) liegt nichts auf einem Pixel (Umrisse, Schatten)
    full: 0.46,          // ab dieser Helligkeit volle Staerke
    neutral: 0.50,       // Staerke fuer Graustufen (Farben: bis 1,0, je nach Saettigung)
  };
  /** Gilt das Holo fuer diesen Skin? (`data/card-render.json` -> skins[Name].holo = false schaltet es ab) */
  function holoOn(skinMeta) { return HOLO.on && !(skinMeta && skinMeta.holo === false); }

  const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  /** Telefon im Querformat (Lite, wie in style.css)? Dann rechnen die Texturen in halber Aufloesung (und werden so gemerkt). */
  const holoLite = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (max-height: 600px)').matches;
  /** Geometrie je Kartentyp: Bildfeld (Kartenpixel), Rahmenmaske, Namenszeile */
  function holoGeometry(type) {
    const full = isFullart(type);
    // Telefone (Lite-Modus, wie in style.css): halbe Textur-Aufloesung
    const lite = holoLite();
    return {
      box: full ? [0, 0, W, H] : [70, 170, 610, 400],
      maskKey: type === 'superhero' ? 'mask.hero' : type === 'fullartHero' ? 'mask.fullart' : 'mask.art',
      scale: (full ? 0.6 : 1) * (lite ? 0.5 : 1),
      nameBox: { left: isSuperhero(type) ? 48 : 103, top: 48, width: isSuperhero(type) ? 654 : 544, height: 55 },
    };
  }

  // Rahmenmaske des Bildfelds in Texturgroesse, hart geschnitten: nur voll deckende Stellen zaehlen. Bei Vollbild-
  // Helden scheint das Bild blass durch die Textfelder; dort darf kein Highlight liegen (Lesbarkeit).
  const maskCache = new Map();
  function artMask(maskKey, tw, th) {
    const id = maskKey + ':' + tw + 'x' + th;
    let c = maskCache.get(id);
    if (c) return c;
    c = document.createElement('canvas'); c.width = tw; c.height = th;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    sprite(x, maskKey, 0, 0, tw, th);
    const im = x.getImageData(0, 0, tw, th), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 230 ? 255 : 0;
    x.putImageData(im, 0, 0);
    maskCache.set(id, c);
    return c;
  }

  /** Umriss von Name, Stufe und Kosten: weiss, in voller Kartengroesse (750 x 1050) — Name, Stufenzahl und Artifact-Kosten bekommen denselben Glanz. */
  const NAME_STRIP = { x: 0, y: 0, w: W, h: H };
  function nameMaskCanvas(spec, geo) {
    const c = document.createElement('canvas'); c.width = NAME_STRIP.w; c.height = NAME_STRIP.h;
    const g = c.getContext('2d');
    drawLine(g, spec.name, {
      left: geo.nameBox.left, top: geo.nameBox.top, width: geo.nameBox.width, height: geo.nameBox.height,
      size: 50, min: 48, align: 'center', color: '#fff',
    });
    // Geänderte Stufe/Kosten (`lvOver`/`costOver`: grün verringert, rot erhöht, Hand) gehören NICHT in die Maske: sonst färbte die Rarity-Ebene sie in ihren
    // Glanz um, das Signal ginge verloren und die Kontur stünde in kleinen Ansichten als zweite Zahl darunter (Als Befund 22.12.2026, Uncommon-Artifact).
    if (spec.level != null && spec.lvOver == null) drawLine(g, String(spec.level), Object.assign({}, LEVEL_BOX, { color: '#fff' }));
    if (isArti2(spec.type) && !spec.noAtk && spec.atk != null && spec.costOver == null) {
      drawLine(g, String(spec.atk), {
        left: spec.type === 'artifact' ? 296 : 504, top: 984, width: 150, height: 60, size: 38, min: 1, align: 'center', color: '#fff', costX: true,
      });
    }
    // HP (Helden, Kreaturen) und Angriff (Helden): gleicher Glanz wie der Name
    const tt = spec.type, unbekannt = isHero3(tt) || isSuperhero(tt);
    if (hatHp(tt) && !spec.noHp && (spec.hp != null || unbekannt)) drawLine(g, spec.hp != null ? String(spec.hp) : '?', Object.assign({}, hpBoxFor(tt), { color: '#fff' }));
    if (unbekannt && !spec.noAtk) drawLine(g, spec.atk != null ? String(spec.atk) : '?', Object.assign({}, atkBoxFor(tt), { color: '#fff' }));
    // Seltenheits-Stempel unten rechts (Stern / Diamant / Saphir) der Foil-Karten: gleicher Glanz wie der Name
    if (spec.rarity === 'super rare' || spec.rarity === 'diamond' || spec.rarity === 'sapphire') {
      const stamp = STAMP[spec.rarity];
      const t2 = document.createElement('canvas'); t2.width = 45; t2.height = 45;
      const g2 = t2.getContext('2d');
      const white = isArti2(spec.type) && (stamp !== 'diamond' && stamp !== 'sapphire');
      if (sprite(g2, (white ? 'cornerW.' : 'corner.') + stamp, 0, 0, 45, 45)) {
        g2.globalCompositeOperation = 'source-in'; g2.fillStyle = '#fff'; g2.fillRect(0, 0, 45, 45);
        g.drawImage(t2, 689, 989);
      }
    }
    return c;
  }

  /**
   * Die Holo-Schichten eines Skins als Canvas. null, wenn es zur Kunst nichts zu zeichnen gibt.
   * @returns {Promise<null|{ type, box, nameStrip, all, nameMask }>}  Koordinaten in Kartenpixeln (750x1050); `nameMask` nur bei Skins
   */
  async function holoLayers(card, o) {
    o = o || {};
    const art = await getArt(o.skin ? 'skin/' + o.skin : card.name);
    if (!art) return null;
    // Skin: eigener Name/Rahmen aus card-render.json; ohne Skin (Fullart-, Super- und Diamond-Rare-Karten) die Karte selbst
    const skinMeta = o.skin ? (meta.skins[o.skin] || {}) : null;
    if (!holoOn(skinMeta)) return null;
    const m = Object.assign({}, meta.cards[card.name]);
    if (skinMeta) { if (skinMeta.f) m.f = skinMeta.f; }
    const spec = specFromCard(card, m, skinMeta ? { name: skinMeta.name || o.skin } : null);
    const geo = holoGeometry(spec.type);
    const tw = Math.round(geo.box[2] * geo.scale), th = Math.round(geo.box[3] * geo.scale);

    // — natives Raster der Kunst (grosse Vollbilder auf <= 160 Pixel Breite herunterrechnen) —
    const sw = art.sw || art.src.width, sh = art.sh || art.src.height;
    const sc = sw > 160 ? 160 / sw : 1, nw = Math.max(1, Math.round(sw * sc)), nh = Math.max(1, Math.round(sh * sc));
    const nc = document.createElement('canvas'); nc.width = nw; nc.height = nh;
    const nx = nc.getContext('2d'); nx.imageSmoothingEnabled = sc < 1;
    nx.drawImage(art.src, art.sx || 0, art.sy || 0, sw, sh, 0, 0, nw, nh);
    const px = nx.getImageData(0, 0, nw, nh).data;

    // — Maske: je Pixel eine Staerke aus Helligkeit und Saettigung; dunkle Pixel bleiben frei —
    const c0 = document.createElement('canvas'); c0.width = nw; c0.height = nh;
    const g0 = c0.getContext('2d'), im = g0.createImageData(nw, nh), u = im.data;
    for (let i = 0; i < nw * nh; i++) {
      const r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255, al = px[i * 4 + 3] / 255;
      if (al < 0.5) continue;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2, d = mx - mn;
      const gate = smooth(HOLO.dark, HOLO.full, L);
      if (gate <= 0) continue;
      const S = d === 0 ? 0 : d / (1 - Math.abs(2 * L - 1));
      const strength = gate * (HOLO.neutral + (1 - HOLO.neutral) * clamp01(S / 0.5));
      u[i * 4] = u[i * 4 + 1] = u[i * 4 + 2] = 255; u[i * 4 + 3] = Math.round(255 * strength);
    }
    g0.putImageData(im, 0, 0);

    // — auf Texturgroesse strecken (nearest wie `draw`), mit der harten Rahmenmaske beschneiden —
    const all = document.createElement('canvas'); all.width = tw; all.height = th;
    const ga = all.getContext('2d'); ga.imageSmoothingEnabled = false;
    ga.drawImage(c0, 0, 0, tw, th);
    ga.globalCompositeOperation = 'destination-in';
    ga.drawImage(artMask(geo.maskKey, tw, th), 0, 0);
    return { type: spec.type, box: geo.box, nameStrip: NAME_STRIP, all, nameMask: o.skin ? nameMaskCanvas(spec, geo) : null };
  }

  /**
   * Maske ALLEN Textes einer Karte AUSSER dem Namen (der hat seine eigene Maske): Faehigkeitsfelder, Stufe, Werte, Regeltext —
   * weiss auf durchsichtig, in voller Kartengroesse (750 x 1050). Eine halb so grosse Maske, weich gestreckt, liess die Glanzfarbe
   * um jeden Buchstaben ausfransen (gemessen: Regeltext sichtbar verschmiert); in voller Aufloesung bleiben die Kanten scharf.
   * Als PNG weniger als 50 KB. Symbole im Regeltext zaehlen mit (Alpha).
   */
  function textLayer(card) {
    const spec = specFromCard(card, meta.cards[card.name], null);
    TEXT_MASK = true;
    try { return draw(spec, null, null, true); } finally { TEXT_MASK = false; }
  }

  // ═════════════ RARITY-EFFEKTE (public/rarity-fx.js) ═════════════
  //  Die Effekte der Seltenheiten laufen auf dem 150 x 210-Raster der Karte (1 Rasterzelle = 5 Kartenpixel). Sie brauchen von hier:
  //  die Geometrie je Kartentyp, die Bildfeld-Maske auf diesem Raster und die weissen Textmasken (Name/Werte und restlicher Text).
  /** { type, full } der Karte (full = Vollbild-Held). Vor loadMeta ist der Typ der Held-Rahmen der Vorlage. */
  function geometryOf(card) {
    const type = specFromCard(card, meta.cards[card.name], null).type;
    return { type, full: isFullart(type) };
  }
  const gridMaskMemo = new Map();
  /** Bildfeld-Maske der Karte auf dem 150 x 210-Raster: 1 = Kunstflaeche (nur voll deckende Stellen; bei Vollbild-Karten ohne Textfelder). */
  function artGrid(type) {
    const key = isFullart(type) ? (type === 'superhero' ? 'mask.hero' : 'mask.fullart') : 'mask.art';
    let m = gridMaskMemo.get(key);
    if (m) return m;
    const c = document.createElement('canvas'); c.width = 150; c.height = 210;
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
    if (isFullart(type)) artMaskSprite(g, key, 150, 210); else sprite(g, key, 14, 34, 122, 80);
    const d = g.getImageData(0, 0, 150, 210).data;
    m = new Uint8Array(150 * 210);
    for (let p = 0; p < m.length; p++) m[p] = d[p * 4 + 3] >= 230 ? 1 : 0;
    gridMaskMemo.set(key, m);
    return m;
  }
  /**
   * Weisse Textmasken in voller Kartengroesse (750 x 1050) fuer den Rarity-Effekt: `name` = Name, Stufe, Artifact-Kosten, HP und ATK (ohne
   * Seltenheits-Stempel, der gehoert dem Effekt), `body` = aller uebrige Text (Faehigkeitsfelder, Regeltext, Symbole).
   * `o`: wie `renderCard` ({ hp, noHp, noAtk, lv, kost, skin }) — die Maske deckt sich mit dem Text, der wirklich auf dem Bild steht.
   */
  function textMasks(card, o) {
    o = o || {};
    const skin = o.skin ? (meta.skins[o.skin] || {}) : null;
    const spec = specFromCard(card, Object.assign({}, meta.cards[card.name]), Object.assign({ rarity: 'none' }, skin ? { name: skin.name || o.skin } : null));
    applyOverrides(spec, card, o);
    const name = nameMaskCanvas(spec, holoGeometry(spec.type));
    TEXT_MASK = true;
    let body; try { body = draw(spec, null, null, true); } finally { TEXT_MASK = false; }
    return { type: spec.type, full: isFullart(spec.type), name, body };
  }

  // Fertige Schichten fuers DOM: PNG-Blobs + die Lage in Prozent der Karte als CSS-Variablen. Je Skin einmal gerechnet
  // und gemerkt (LRU); zwei Skins gleichzeitig zu rechnen waere Verschwendung, darum reiht `holoFor` sie hintereinander ein
  // und laesst dem Browser zwischen zwei Skins Luft.
  const HOLO_MAX = 40;
  const holoDone = new Map();        // Skin -> { vars, urls } (fertig)
  const holoWait = new Map();        // Skin -> Promise (in Arbeit)
  let holoChain = Promise.resolve();
  // PNG-Kodierung. `canvas.toBlob` kodiert im Leerlauf des Hauptthreads: auf einer belebten Seite (Animationen im Menue,
  // Deck-Editor beim Aufbauen) wartet jede Karte dadurch 1-6 s, obwohl die Kodierung selbst nur Millisekunden braucht — und
  // die Arbeiter der Warteschlange stehen die ganze Zeit still. Ein Web Worker kodiert unabhaengig vom Hauptthread
  // (gemessen: ~20 ms statt ~2,7 s je Karte). Er bekommt eine ImageBitmap-Kopie; wo Worker/OffscreenCanvas fehlen oder etwas
  // schiefgeht, faellt jede Karte einzeln auf `canvas.toBlob` zurueck.
  const ENC = { w: null, dead: false, n: 0, fails: 0, pend: new Map() };
  const ENC_SRC = 'self.onmessage=async e=>{const d=e.data;let blob=null;try{const o=new OffscreenCanvas(d.bmp.width,d.bmp.height);' +
    'o.getContext("2d").drawImage(d.bmp,0,0);blob=await o.convertToBlob({type:"image/png"})}catch(_){}try{d.bmp.close()}catch(_){}' +
    'self.postMessage({id:d.id,blob})}';
  function encRetire() {
    ENC.dead = true;
    if (ENC.w) { try { ENC.w.terminate(); } catch (e) {} ENC.w = null; }
    for (const r of ENC.pend.values()) r(null);
    ENC.pend.clear();
  }
  function encoder() {
    if (ENC.w || ENC.dead) return ENC.w;
    try {
      if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function' ||
          !(OffscreenCanvas.prototype && 'convertToBlob' in OffscreenCanvas.prototype)) throw new Error('kein Worker-Encoder');
      const w = new Worker(URL.createObjectURL(new Blob([ENC_SRC], { type: 'text/javascript' })));
      w.onmessage = e => {
        const res = ENC.pend.get(e.data.id); if (!res) return;
        ENC.pend.delete(e.data.id);
        if (!e.data.blob && ++ENC.fails >= 3) encRetire();
        res(e.data.blob || null);
      };
      w.onerror = () => encRetire();
      ENC.w = w;
    } catch (e) { ENC.dead = true; }
    return ENC.w;
  }
  const toBlobMain = cv => new Promise(res => cv.toBlob(b => res(b || null), 'image/png'));
  async function toBlob(cv) {
    const w = encoder();
    if (w) {
      try {
        const bmp = await createImageBitmap(cv);
        const b = await new Promise(res => { const id = ++ENC.n; ENC.pend.set(id, res); w.postMessage({ id, bmp }, [bmp]); });
        if (b) return b;
      } catch (e) { /* weiter mit dem Hauptthread */ }
    }
    return toBlobMain(cv);
  }
  const urlOf = b => URL.createObjectURL(b);
  const pc = (v, t) => (v / t * 100) + '%';
  function lru(map, key, val, max) {
    map.set(key, val);
    if (map.size > max) {
      const old = map.keys().next().value, o = map.get(old);
      map.delete(old);
      setTimeout(() => o.urls.forEach(u => URL.revokeObjectURL(u)), 60000);   // Karten, die ihn noch zeigen, behalten das Bild
    }
    return val;
  }
  function holoCached(skin) { return holoDone.get(skin) || null; }
  /** Anhang des Schluessels fuer Karten mit abweichenden Werten (`|h=630|l=2|k=3|o=hp,atk`); leer ohne Abweichung. */
  function nameVariant(card, o) {
    if (!o) return '';
    const t = [];
    if (o.hp != null && o.hp !== card.hp) t.push('h=' + o.hp);
    if (o.lv != null && card.level != null && o.lv !== card.level) t.push('l=' + o.lv + (o.lvHoch ? 'u' : ''));
    if (o.kost != null && card.cost != null && o.kost !== card.cost) t.push('k=' + o.kost);
    if (o.noHp) t.push('oh');
    if (o.noAtk) t.push('oa');
    return t.length ? '|' + t.join('|') : '';
  }
  function holoFor(card, skin) {
    if (!HOLO.on || !card || !skin) return Promise.resolve(null);
    const hit = holoDone.get(skin);
    if (hit) { holoDone.delete(skin); holoDone.set(skin, hit); return Promise.resolve(hit); }
    if (holoWait.has(skin)) return holoWait.get(skin);
    const job = holoChain.then(async () => {
      await new Promise(r => setTimeout(r, 0));
      // Dauerhafter Cache: Texturen aus einem frueheren Besuch (gleiche Render-Version) statt neu zu rechnen
      const ck = 'h:' + skin + (holoLite() ? ':l' : '');
      let rec = await cacheGet(ck);
      if (!(rec && rec.all instanceof Blob && rec.name instanceof Blob && rec.box && rec.strip)) {
        const L = await holoLayers(card, { skin });
        if (!L) return null;
        const [all, name] = await Promise.all([L.all, L.nameMask].map(toBlob));
        if (!all || !name) return null;
        rec = { all, name, box: L.box, strip: L.nameStrip };
        cachePut(ck, rec, all.size + name.size);
      }
      const all = urlOf(rec.all), name = urlOf(rec.name), b = rec.box, s = rec.strip;
      return lru(holoDone, skin, {
        vars: {
          '--sh-ax': pc(b[0], W), '--sh-ay': pc(b[1], H), '--sh-aw': pc(b[2], W), '--sh-ah': pc(b[3], H),
          '--sh-ny': pc(s.y, H), '--sh-nh': pc(s.h, H),
          '--sh-all': 'url(' + all + ')', '--sh-name': 'url(' + name + ')',
        },
        urls: [all, name],
      }, HOLO_MAX);
    }).catch(err => { console.warn('[card-render] Holo', skin, err && err.message); return null; })
      .finally(() => holoWait.delete(skin));
    holoChain = job.catch(() => {});
    holoWait.set(skin, job);
    return job;
  }
  // — Schraffur fuer Karten OHNE Skin: Fullart-Karten (Ascended Heroes, Fullart-Helden) sowie Super und Diamond Rares.
  //   Nur das Bild (kein Name, kein Glanzband): dieselbe Maske wie beim Skin, aus der Kunst der Karte selbst. —
  const HATCH_MAX = 80;
  const hatchDone = new Map();       // Kartenname -> { vars, urls }
  const fullartMemo = new Map();     // Kartenname -> bool (haengt von den Metadaten ab, erst nach loadMeta gueltig)
  function isFullartCard(card) {
    let v = fullartMemo.get(card.name);
    if (v === undefined) { v = isFullart(specFromCard(card, meta.cards[card.name]).type); fullartMemo.set(card.name, v); }
    return v;
  }
  /** Bekommt die Karte die Schraffur? Fullart-Karten (nach Kartentyp). Vor loadMeta: nein. */
  function hatchEligible(card) {
    if (!HOLO.on || !metaReady || !card || !card.name) return false;
    return isFullartCard(card);
  }
  function hatchCached(card) { return hatchDone.get(card.name) || null; }
  function hatchFor(card) {
    if (!HOLO.on || !card) return Promise.resolve(null);
    const hit = hatchDone.get(card.name);
    if (hit) return Promise.resolve(hit);
    const key = 'h:' + card.name;
    if (holoWait.has(key)) return holoWait.get(key);
    const job = holoChain.then(async () => {
      await new Promise(r => setTimeout(r, 0));
      const ck = 'a:' + card.name + (holoLite() ? ':l' : '');
      let rec = await cacheGet(ck);
      if (!(rec && rec.all instanceof Blob && rec.box)) {
        const L = await holoLayers(card, {});
        if (!L) return null;
        const all = await toBlob(L.all);
        if (!all) return null;
        rec = { all, box: L.box };
        cachePut(ck, rec, all.size);
      }
      const all = urlOf(rec.all), b = rec.box;
      return lru(hatchDone, card.name, {
        vars: { '--sh-ax': pc(b[0], W), '--sh-ay': pc(b[1], H), '--sh-aw': pc(b[2], W), '--sh-ah': pc(b[3], H), '--sh-all': 'url(' + all + ')' },
        urls: [all],
      }, HATCH_MAX);
    }).catch(err => { console.warn('[card-render] Schraffur', card.name, err && err.message); return null; })
      .finally(() => holoWait.delete(key));
    holoChain = job.catch(() => {});
    holoWait.set(key, job);
    return job;
  }
  // — Rahmenglanz: Gold-, Silber- und Diamant-Rahmen glaenzen in ihrer Farbe. Die Maske ist die Form des Rahmens und
  //   haengt nur von Kartentyp und Seltenheit ab — es gibt hoechstens 5 Stueck, von allen Karten geteilt. —
  const rimMemo = new Map();         // Kartenname|Skin -> { kind, tone } | null
  const rimDone = new Map();         // kind -> { vars, urls }
  const rimWait = new Map();         // kind -> Promise
  /** Welchen Rahmen hat die Karte? -> { kind (Schluessel der Maske), tone: 'gold' | 'silver' | 'diamond' } oder null. Vor loadMeta: null. */
  function rimKind(card, skin) {
    if (!HOLO.on || !metaReady || !card || !card.name) return null;
    const id = card.name + '|' + (skin || '');
    if (rimMemo.has(id)) return rimMemo.get(id);
    const sk = skin ? (meta.skins[skin] || {}) : null;
    const m = Object.assign({}, meta.cards[card.name]);
    if (sk) { if (sk.f) m.f = sk.f; }
    const spec = specFromCard(card, m, null);
    // Nur die goldenen Rahmen der Vollbild-Helden glänzen hier; die Rahmen der Seltenheiten gehören dem Rarity-Effekt (rarity-fx.js).
    const goldType = spec.type === 'superhero' || spec.type === 'fullartHero';
    const out = goldType ? { kind: spec.type + ':common', tone: 'gold', type: spec.type, rarity: 'common' } : null;
    rimMemo.set(id, out);
    return out;
  }
  /** Rahmenmaske zu einer Rahmenart (halbe Kartengroesse): nur der Rahmen, undurchsichtig. */
  function rimFor(rk) {
    if (!rk) return Promise.resolve(null);
    const hit = rimDone.get(rk.kind);
    if (hit) return Promise.resolve(hit);
    if (rimWait.has(rk.kind)) return rimWait.get(rk.kind);
    const job = holoChain.then(async () => {
      await new Promise(r => setTimeout(r, 0));
      const ck = 'r:' + rk.kind;
      let png = await cacheGet(ck);
      if (!(png instanceof Blob)) {
        const full = document.createElement('canvas'); full.width = W; full.height = H;
        drawRim(full.getContext('2d'), { type: rk.type, rarity: rk.rarity });
        const half = document.createElement('canvas'); half.width = W / 2; half.height = H / 2;
        const g = half.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(full, 0, 0, W / 2, H / 2);
        png = await toBlob(half);
        if (!png) return null;
        cachePut(ck, png, png.size);
      }
      const url = urlOf(png);
      const out = { vars: { '--sh-rim': 'url(' + url + ')' }, urls: [url] };
      rimDone.set(rk.kind, out);
      return out;
    }).catch(err => { console.warn('[card-render] Rahmenglanz', rk.kind, err && err.message); return null; })
      .finally(() => rimWait.delete(rk.kind));
    holoChain = job.catch(() => {});
    rimWait.set(rk.kind, job);
    return job;
  }
  function rimCached(rk) { return (rk && rimDone.get(rk.kind)) || null; }

  root.CardRender = { OPT, last: {}, statsLayer, scrollTokenKarte, anhaengselKarte, meta_set: (k, name) => { meta.skins[k] = Object.assign(meta.skins[k] || {}, { name }); }, init, draw, specFromCard, renderCard, holoLayers, holoFor, holoCached, textLayer, geometryOf, artGrid, textMasks, rarityBase, stampSprite, isFullart, hatchFor, hatchCached, hatchEligible, rimKind, rimFor, rimCached, openCache, cacheGet, cachePut, cacheDel, cacheStats, toBlob, HOLO, getArt, hasArt, loadMeta, loadArtIndex, W, H, _adv: adv, _unitsOf: unitsOf, _paragraphs: paragraphs, STATUS_TERMS, statusMatches, _statusDarstellung: statusDarstellung, _kontrast: kontrast, STATUS_OUTLINES: { dark: OUT_DARK, light: OUT_LIGHT } };
})(typeof window !== 'undefined' ? window : globalThis);
