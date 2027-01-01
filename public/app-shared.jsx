// ═══════════════════════════════════════════
//  VERALTETE ZUSTAENDE VERWERFEN  (v1135)
// ═══════════════════════════════════════════
// ★ Al 15.9.: „Skull erscheint wieder in der Support Zone … Fox UND
// Skull verschwinden aus ihren Support Zones." Dass BEIDE Karten
// zurueckkommen und gemeinsam wieder gehen, passt zu keinem
// Einzelfehler — aber genau zu einem ZUSTAND, der zu spaet ankommt und
// einen neueren ueberschreibt.
//
// Die Server-Diagnose konnte das nie zeigen: der alte Zustand WAR
// korrekt, als er gebaut wurde. Erst seine Reihenfolge beim Eintreffen
// macht ihn falsch.
//
// `stateSeq` ist eine laufende Nummer je Raum. Ein Zustand mit
// kleinerer Nummer als der zuletzt angewandte ist veraltet und wird
// verworfen. Ohne Nummer (aeltere Serverfassung) gilt wie bisher:
// annehmen.
// ★ Ueber `window` bereitgestellt — das ist der Weg, auf dem
// app-shared seine Bausteine an die uebrigen Buendel gibt (siehe
// scripts/build.js: „app-shared defines the window.* API the rest").
const _ppLetzteSeq = { n: -1, raum: null };
function ppZustandVeraltet(state) {
  if (!state || typeof state.stateSeq !== 'number') return false;
  if (_ppLetzteSeq.raum !== state.roomId) {          // neuer Raum: neu zaehlen
    _ppLetzteSeq.raum = state.roomId;
    _ppLetzteSeq.n = state.stateSeq;
    return false;
  }
  if (state.stateSeq < _ppLetzteSeq.n) {
    if (window.PP_ZONE_WATCH) {
      console.log('%c[ZUSTAND] veraltet verworfen: #' + state.stateSeq
        + ' (aktuell #' + _ppLetzteSeq.n + ')', 'color:#fff;background:#8b5b04;padding:2px 6px');
    }
    return true;
  }
  _ppLetzteSeq.n = state.stateSeq;
  return false;
}
window.ppZustandVeraltet = ppZustandVeraltet;

/* ============================================================
   PIXEL PARTIES TCG — Frontend Application
   ============================================================ */
const { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, createContext, useContext } = React;

// ★ BILDSCHIRMTASTATUR NICHT VON SELBST AUFKLAPPEN (Als Befund 2.11.: „bei einem Mobile-Nutzer war die On-Screen-Tastatur angesprungen"): auf Touch-Geräten
// (`pointer: coarse`) klappt jedes PROGRAMMATISCHE `focus()` auf ein Texteingabefeld die Tastatur auf — `autoFocus` (Such-/Filterfelder, Auth, Puzzle-Dialoge …)
// ebenso wie `ref.current.focus()`. Antippen eines Felds fokussiert nativ und ist davon nicht betroffen. Hier wird das programmatische Fokussieren von Text-
// feldern unterdrückt, AUSSER das Feld trägt `data-pp-tastatur="an"` (Eingaben, die der Nutzer gerade ausdrücklich gewollt hat: Umbenennen, Texteingabe-Dialog,
// Chat-Nachricht). Mit Maus (Desktop, auch Touch-Notebooks mit Maus) ändert sich nichts.
(function () {
  try {
    if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
    const TEXT = new Set(['text', 'search', 'email', 'password', 'number', 'tel', 'url', '']);
    const bremsen = (Klasse) => {
      const orig = Klasse.prototype.focus;
      Klasse.prototype.focus = function () {
        const art = this instanceof HTMLTextAreaElement ? '' : (this.getAttribute('type') || 'text').toLowerCase();
        if (TEXT.has(art) && !(this.dataset && this.dataset.ppTastatur === 'an')) return;   // Tastatur bleibt zu
        return orig.apply(this, arguments);
      };
    };
    bremsen(HTMLInputElement); bremsen(HTMLTextAreaElement);
  } catch (e) { /* ohne Bremse: altes Verhalten */ }
})();

// ===== TOUCH DETECTION =====
window._isTouchDevice = false;
window.addEventListener('touchstart', function onFirstTouch() {
  window._isTouchDevice = true;
  window.removeEventListener('touchstart', onFirstTouch);
}, { passive: true });

// ═══ VOLLBILD AUF DEM TELEFON (v836) ═══════════════════════════════════
// Al, 8.9.: „auf dem Handy sehe ich konstant eine Kopfzeile mit X, dem
// Namen des Tabs und Share". Das ist die Leiste des Browsers (Chrome
// Custom Tab bzw. In-App-Browser) — eine Seite kann sie nicht
// ausblenden, sie kann nur in den Vollbildmodus wechseln. Genau das
// versuchte der alte Code seit jeher bei der ersten Beruehrung … in
// einem `touchstart`-Listener. `touchstart` ZAEHLT NICHT ALS
// NUTZERAKTIVIERUNG (die Liste: keydown, mousedown, pointerdown mit
// Maus, pointerup, touchend), `requestFullscreen` wurde also jedes Mal
// still abgelehnt — der Vollbildwechsel hat auf Telefonen nie
// funktioniert. Jetzt haengt er an `touchend`.
//
// Ablauf: erste Beruehrung im Querformat → Vollbild + Querformat-Sperre
// (`screen.orientation.lock`, nur im Vollbild erlaubt; auf iOS gibt es
// weder das eine noch das andere — dort bleibt nur „Zum Home-Bildschirm",
// siehe manifest.json). Verlaesst der Spieler das Vollbild (Zurueck-
// Geste), scharft sich der Griff nach 1,5 s wieder: die naechste
// Beruehrung holt es zurueck. Das ist das uebliche Verhalten von
// Browserspielen im Querformat.
// Ergebnis: Promise<{ fs, locked }> — fs: Vollbild aktiv, locked: Querformat gesperrt (Android/Chrome). Gleichzeitige Aufrufe
// (globaler Tipp-Griff + Klick auf dem Dreh-Bildschirm) teilen sich dieselbe Anfrage.
let _ppFsPending = null;
function _ppLockSupported() { try { return !!(screen.orientation && typeof screen.orientation.lock === 'function'); } catch { return false; } }
function _ppRequestFullscreen(force) {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (_ppFsPending) return _ppFsPending;
  if (isFs() || !req) return Promise.resolve({ fs: isFs(), locked: false });
  if (!force && window.innerWidth <= window.innerHeight) return Promise.resolve({ fs: false, locked: false });   // nur im Querformat (force: Antippen auf dem Hochformat-Bildschirm)
  const lock = () => {
    try { return screen.orientation.lock('landscape').then(() => true, () => false); } catch { return Promise.resolve(false); }
  };
  try {
    const r = req.call(el, { navigationUI: 'hide' });
    window._ppFsLast = null;
    _ppFsPending = Promise.resolve(r).then(() => lock()).then(
      locked => { window._ppFsLast = { fs: isFs(), locked, err: locked ? null : 'orientation.lock refused' }; return { fs: isFs(), locked }; },
      err => { window._ppFsLast = { fs: false, locked: false, err: (err && (err.name || err.message)) || 'rejected' }; return { fs: false, locked: false }; });
  } catch { return Promise.resolve({ fs: false, locked: false }); }
  _ppFsPending.then(() => { _ppFsPending = null; });
  return _ppFsPending;
}
window._ppRequestFullscreen = _ppRequestFullscreen;
window._ppFullscreenSupported = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
window._ppLandscapeLockSupported = _ppLockSupported();
// Ausloeser ist `click`, NICHT touchend/pointerup: nur `click` (und tastatur/maus) gilt auf Android-Browsern zuverlaessig als
// Nutzeraktivierung fuer requestFullscreen — der Knopf-Klick des Vorgaengers (React onClick) hat auf dem Samsung-Handy Vollbild
// + Querformat geschafft, der Griff auf touchend/pointerup dagegen nicht.
// Jedes Antippen holt das Vollbild, solange es nicht aktiv ist — im Querformat direkt, im Hochformat samt
// Querformat-Sperre (das Geraet dreht sich dann von selbst; nur wo `screen.orientation.lock` existiert). Dauerhaft angehaengt:
// frueher war der Griff einmalig — eine erste Beruehrung im Hochformat verbrauchte ihn, danach kam das Vollbild nie
// mehr von allein. Nach einem Verlassen (Zurueck-Geste) ruht er 1,5 s.
let _ppFsCooldownUntil = 0;
function _ppFullscreenOnTap(e) {
  if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;   // Touch-Notebooks/Maus: kein Zwangs-Vollbild
  window._isTouchDevice = true;
  if (e.target && e.target.closest && e.target.closest('.rotate-panel-pc')) return;   // Link kopieren / Discord auf dem Hochformat-Bildschirm
  if (Date.now() < _ppFsCooldownUntil) return;
  const portrait = window.innerWidth <= window.innerHeight;
  if (portrait && !(window._ppFullscreenSupported && window._ppLandscapeLockSupported)) return;   // ohne Sperre hilft Vollbild im Hochformat nicht
  _ppRequestFullscreen(portrait);
}
window.addEventListener('click', _ppFullscreenOnTap, { capture: true });
const _ppOnFullscreenChange = () => { if (!document.fullscreenElement && !document.webkitFullscreenElement) _ppFsCooldownUntil = Date.now() + 1500; };
document.addEventListener('fullscreenchange', _ppOnFullscreenChange);
document.addEventListener('webkitfullscreenchange', _ppOnFullscreenChange);

// Beim Drehen ins Querformat gleich versuchen (klappt, solange die letzte Beruehrung noch zaehlt)
window.addEventListener('orientationchange', () => {
  if (!window._isTouchDevice) return;
  setTimeout(_ppRequestFullscreen, 300);
});

// ===== MOBILE LONG-PRESS TOOLTIP SYSTEM =====
// Long-press (≥400ms) = show card tooltip, release = dismiss
// Quick tap = normal action (play card, open menu, etc.)
window._tapTooltipCard = null;
window._tapTooltipSetters = new Set();
window._longPressTimer = null;
window._longPressFired = false;
const LONG_PRESS_MS = 400;
window.LONG_PRESS_MS = LONG_PRESS_MS;

function setTapTooltip(cardName) {
  window._tapTooltipCard = cardName;
  window._tapTooltipSetters.forEach(fn => fn(cardName));
}
function clearTapTooltip() { setTapTooltip(null); }

// Zeitpunkt der letzten Beruehrung: ein Tooltip, der kurz danach erscheint (auch ueber die nachgeschobenen Maus-Ereignisse eines Tipps), gilt als
// per Touch geoeffnet und bleibt (`_ppTipTouch`) — Maus-Verlassen-Ereignisse und der Sicherheits-Takt raeumen ihn dann nicht mehr ab.
document.addEventListener('touchstart', (e) => { window._ppTouchAt = performance.now(); window._ppTouchTarget = e.target; }, { capture: true, passive: true });
document.addEventListener('touchend', () => { window._ppTouchAt = performance.now(); }, { capture: true, passive: true });
// Tooltip schliessen, auch wenn er per Touch festgehalten wird.
window._ppTipSchliessen = () => {
  window._ppTipTouch = false;
  window._ppTipForce = true;
  try { if (window._boardTooltipSetter) window._boardTooltipSetter(null); } finally { window._ppTipForce = false; }
};
// Tipp-Waechter: ein TIPP (kaum Bewegung) auf eine Stelle, die weder Karte noch Tooltip ist, schliesst den festgehaltenen Tooltip.
(function () {
  const BEHALTEN = '.board-tooltip, .board-card, .card-mini, .hand-slot, .hand-card, .status-badge, .buff-icon, .card-reveal-entry, [data-card-name]';
  let d = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches && e.touches[0];
    d = (t && e.touches.length === 1) ? { x: t.clientX, y: t.clientY, aussen: !(e.target && e.target.closest && e.target.closest(BEHALTEN)) } : null;
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', (e) => {
    const t = e.touches && e.touches[0];
    if (d && t && Math.abs(t.clientX - d.x) + Math.abs(t.clientY - d.y) > 12) d = null;
  }, { capture: true, passive: true });
  document.addEventListener('touchend', () => {
    const s0 = d; d = null;
    if (s0 && s0.aussen && window._ppTipTouch) window._ppTipSchliessen();
  }, { capture: true, passive: true });
})();

// ★ Mobil: Der Karten-Tooltip BLEIBT nach dem Loslassen stehen (sonst laesst sich ein langer Tooltip nie scrollen) und verschwindet erst, wenn man
// ins Leere tippt (siehe `_ppTipSchliessen` / der Tipp-Waechter unten). Frueher raeumte das Loslassen nach einem Langdruck ihn nach 50 ms weg.
document.addEventListener('touchend', () => {
  clearTimeout(window._longPressTimer);
  window._longPressFired = false;
}, { passive: true });
document.addEventListener('touchmove', () => {
  // Cancel long-press if finger moves
  clearTimeout(window._longPressTimer);
}, { passive: true });
// ===== UNIFIED POINTER HELPERS (mouse + touch) =====
// Extracts {x,y} from any mouse or touch event.
function getPointerXY(e) {
  if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  return { x: e.clientX, y: e.clientY };
}
window.getPointerXY = getPointerXY;

// ═══ FENSTER-KOORDINATEN → LAYOUT-KOORDINATEN (v837) ═══════════════════
// Die Menue-Bildschirme laufen unter `zoom: var(--ui-scale)` (style.css,
// „OBERFLAECHEN-MASSSTAB"). Ein `position: fixed`-Element DARIN wird mit
// `left`/`top` in LAYOUT-Pixeln gesetzt, die der Zoom beim Zeichnen mit
// dem Massstab multipliziert — `clientX`/`clientY` und
// `getBoundingClientRect()` liefern aber ECHTE Fensterpixel. Wer die
// ungewandelt einsetzt, landet bei Massstab 0.70 bei 70 % der Position
// (Als Befund 8.9.: „das Submenu erscheint deutlich oben links von der
// Karte"). Diese Helfer teilen durch den Massstab, der fuer `el` gilt —
// im Kampffeld (`ui-noscale`, dort ist `--ui-scale` lokal 1) aendern sie
// nichts.
function ppUiScale(el) {
  try {
    const v = parseFloat(getComputedStyle(el || document.documentElement).getPropertyValue('--ui-scale'));
    return v > 0 ? v : 1;
  } catch { return 1; }
}
function ppLayoutXY(x, y, el) {
  const s = ppUiScale(el);
  return { x: x / s, y: y / s, s };
}
window.ppUiScale = ppUiScale;
window.ppLayoutXY = ppLayoutXY;

// Laeuft gerade eine Beruehrung? (v837) Fuer Handler, die Maus- von
// Touch-Ursprung unterscheiden muessen, ohne sich auf `pointerType` zu
// verlassen (Safari liefert `contextmenu` ohne).
window._touchActive = false;
// ★ v1257 — DIE Telefon-Erkennung, an EINER Stelle. Dieselbe Schwelle
// wie der Lite-Modus und der Vorlader-Stopp (grober Zeiger + flaches
// Querformat). JS-Verbraucher: Mobile-Kamera, Suchfeld-Verzicht in den
// Galerien, Drossel der Brett-Messschleife, Overlay-Leisten-Messung.
// (Der Massstab-Floor in app-board.jsx nutzt bewusst die breitere alte
// Schwelle des Zonen-Minimums: coarse + max-width 1024.)
window.ppIsPhone = () => {
  try {
    return !!(window.matchMedia
      && window.matchMedia('(pointer: coarse) and (max-height: 600px)').matches);
  } catch { return false; }
};
// ★ v1410: Partikel-Deckel fuer Telefone — hierher aus app-board.jsx
// verlegt, weil ihn jetzt zwei Bundles brauchen (Kampfbrett-Animationen
// und die Area-Hintergruende in app-areas.jsx). Auf dem Telefon 40 %
// der Anzahl, mindestens 2.
function ppFxN(n) {
  try {
    if (window.ppIsPhone && window.ppIsPhone()) return Math.max(2, Math.round(n * 0.4));
  } catch {}
  return n;
}
window.ppFxN = ppFxN;

// ═══════════════════════════════════════════════════════════════════
//  ★ v1445 — PIXEL-BAUKASTEN FUER ANIMATIONEN
//  (Als Vorgabe 26.9.: „Diese und sicher auch andere Animationen nutzen
//   einfarbige Flaechen, was aussieht wie Vektorillustrationen. Stelle
//   alle solchen Grafiken auf Pixelart mit Dithering um!")
//
//  Ein globaler SVG-Filter ueber alle Animationen war der erste Versuch —
//  verworfen: im Test 60 → 21 fps schon bei EINER Animation, und feine
//  Partikel gingen verloren. Stattdessen werden die Grafiken hier EINMAL
//  als kleine Pixelbilder gemalt (Canvas → data-URL, gemerkt) und dann
//  wie jedes Bild gezeigt. Kostet zur Laufzeit praktisch nichts.
//
//  Bausteine:
//    ppPxVerlaufUrl(gradient)  radial-gradient(...) → Pixelbild mit
//                              Bayer-Dithering zwischen den Farbstopps
//                              und gestufter, geditherter Deckkraft.
//    pxHintergrund(gradient)   dasselbe als Style-Objekt fuer Inline-
//                              `background` (Rueckfall: der Verlauf).
//    ppPxScheibeUrl / ppPxSchattenUrl
//                              Maske + Schattierung fuer runde Partikel
//                              (Farbe bleibt `var(--color)`).
//    PxZeichen                 Emoji/Glyphe → Pixel-Sprite (🔥 💀 ✦ ❄ …),
//                              einfarbige Glyphen folgen `color`.
//    PP_PX_KLASSEN             Freigabeliste der CSS-Klassen, deren
//                              Verlauf/Partikel zur Laufzeit ersetzt
//                              werden. Die Umstellung laeuft in Paketen
//                              (Als Wahl 26.9.) — jedes Paket traegt hier
//                              seine Klassen ein.
// ═══════════════════════════════════════════════════════════════════
// Bayer-Raster 4×4. Die Matrix hängt PRIVAT an der Funktion (nicht als globaler Name): alle Bundles teilen einen globalen Raum (const → var), und ein gleichnamiges `const PP_BAYER4` in einer anderen
// Datei (app-academy.jsx, 29.11.) hat das Raster überschrieben — `ppBayer` lieferte NaN, jedes gedithertes Pixel wurde deckend. Geprüft von test/globale-namen.test.js.
function ppBayer(x, y) { return (ppBayer._m[y & 3][x & 3] + 0.5) / 16; }
ppBayer._m = Object.freeze([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => Object.freeze(r)));
window.ppBayer = ppBayer;   // Pixelart-Animationen in app-board.jsx (ppSalve) dithern damit

/** ★ W86z: laeuft die Pixelart-Bewegungs-Pipeline (public/pixel-anim.js)? Im Retro-Modus nicht — dort bleibt alles wie es war. */
const ppPixelAnimAktiv = () => !!(window.PPPixelAnim && window.PPPixelAnim.KONFIG && window.PPPixelAnim.KONFIG.aktiv);

const _ppPxCache = new Map();
const PP_PX_CACHE_MAX = 800;
/**
 * Pixelbild malen und merken. `male(setze)` ruft `setze(x, y, [r,g,b,a])`
 * je Pixel. Gemalt wird `faktor`-fach vergroessert mit harten Kanten, damit
 * das Bild auch ohne `image-rendering: pixelated` scharf bleibt (Masken
 * und manche Browser ignorieren die Eigenschaft).
 */
function ppPxBild(key, w, h, male, faktor = 4) {
  const hit = _ppPxCache.get(key);
  if (hit !== undefined) return hit;
  let url = '';
  try {
    // Schnellweg (Als Befund 3.10.: der erste Komet eines Seitenaufrufs stand ~2,4 s, weil jedes
    // Pixel ein eigenes `fillRect` mit neuem `fillStyle`-String war): die Pixel gehen in EIN
    // ImageData, das Ergebnis wird per drawImage ohne Glättung `faktor`-fach vergrößert.
    const klein = document.createElement('canvas');
    klein.width = w; klein.height = h;
    const kctx = klein.getContext('2d');
    const bild = kctx.createImageData(w, h);
    const d = bild.data;
    male((x, y, f) => {
      if (!f || !(f[3] > 0)) return;
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = (y * w + x) * 4;
      const a = Math.min(1, f[3]);
      const ba = d[i + 3] / 255;
      const oa = a + ba * (1 - a);                       // source-over, wie die früheren fillRect-Aufrufe
      const mix = (neu, alt) => (neu * a + alt * ba * (1 - a)) / oa;
      d[i]     = mix(f[0] | 0, d[i]);
      d[i + 1] = mix(f[1] | 0, d[i + 1]);
      d[i + 2] = mix(f[2] | 0, d[i + 2]);
      d[i + 3] = Math.round(oa * 255);
    });
    // ★ W86z: Pixelart-Abschluss — Alpha dazwischen wird Bayer-Dither (deckend oder leer), jede Farbe rastet auf die 256er-Palette ein.
    if (ppPixelAnimAktiv()) for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      const a = d[i + 3];
      if (!a) continue;
      if (a < 255) { if (a / 255 > ppBayer(p % w, (p / w) | 0)) d[i + 3] = 255; else { d[i + 3] = 0; continue; } }
      if (window.ppSnapRgb) { const q = window.ppSnapRgb(d[i], d[i + 1], d[i + 2]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
    }
    kctx.putImageData(bild, 0, 0);
    const c = document.createElement('canvas');
    c.width = w * faktor; c.height = h * faktor;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(klein, 0, 0, c.width, c.height);
    url = c.toDataURL('image/png');
    // Das kleine Kunstpixel-Bild merken: `PPPixelAnim.drehen` samplet gedrehte Sprites daraus (kein Dekodieren der data-URL).
    if (url && ppPixelAnimAktiv()) window.PPPixelAnim.bildRegistrieren(url, klein);
  } catch { url = ''; }
  if (_ppPxCache.size >= PP_PX_CACHE_MAX) _ppPxCache.delete(_ppPxCache.keys().next().value);
  _ppPxCache.set(key, url);
  return url;
}

let _ppFarbCtx = null;
/** Beliebige CSS-Farbe → [r, g, b, a]. */
function ppFarbe(s) {
  if (Array.isArray(s)) return s;
  s = String(s || '').trim().toLowerCase();
  if (!s || s === 'transparent') return [0, 0, 0, 0];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
  }
  m = s.match(/^rgba?\(([^)]*)\)$/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(v => v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v));
    return [p[0] || 0, p[1] || 0, p[2] || 0, p[3] == null || isNaN(p[3]) ? 1 : p[3]];
  }
  try {
    _ppFarbCtx = _ppFarbCtx || document.createElement('canvas').getContext('2d');
    _ppFarbCtx.fillStyle = '#000'; _ppFarbCtx.fillStyle = s;
    const n = _ppFarbCtx.fillStyle;
    if (n && n !== s) return ppFarbe(n);
  } catch {}
  return [255, 255, 255, 1];
}

/** Oberste Ebene an Kommas trennen (Klammern beachten). */
function _ppTeile(s) {
  const out = []; let tiefe = 0, akt = '';
  for (const ch of s) {
    if (ch === '(') tiefe++;
    if (ch === ')') tiefe--;
    if (ch === ',' && tiefe === 0) { out.push(akt.trim()); akt = ''; } else akt += ch;
  }
  if (akt.trim()) out.push(akt.trim());
  return out;
}

/**
 * `radial-gradient(...)` / `linear-gradient(...)` zerlegen →
 * { linear, winkel, kreis, cx, cy, stopps:[{f, p}] } oder null.
 */
function ppVerlaufLesen(g) {
  const lin = String(g || '').match(/linear-gradient\((.*)\)\s*$/s);
  if (lin) {
    const teile = _ppTeile(lin[1]);
    let winkel = 180;
    const RICHTUNG = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270,
      'to top right': 45, 'to right top': 45, 'to bottom right': 135, 'to right bottom': 135,
      'to bottom left': 225, 'to left bottom': 225, 'to top left': 315, 'to left top': 315 };
    if (teile.length && /^-?[\d.]+deg$/.test(teile[0])) winkel = parseFloat(teile.shift());
    else if (teile.length && RICHTUNG[teile[0]] != null) winkel = RICHTUNG[teile.shift()];
    const stopps = _ppStopps(teile);
    return stopps ? { linear: true, winkel, stopps } : null;
  }
  const m = String(g || '').match(/radial-gradient\((.*)\)\s*$/s);
  if (!m) return null;
  const teile = _ppTeile(m[1]);
  let kreis = false, cx = 0.5, cy = 0.5, rxp = null, ryp = null;
  const istForm = (t) => /^(circle|ellipse|closest|farthest|at\s)/.test(t) || /\sat\s/.test(' ' + t);
  if (teile.length && istForm(teile[0])) {
    const kopf = teile.shift();
    kreis = /circle/.test(kopf);
    const rr = kopf.match(/ellipse\s+(-?[\d.]+)%\s+(-?[\d.]+)%/);            // ★ W86u2: explizite Ellipsenradien (in % der Breite/Hoehe)
    if (rr) { rxp = parseFloat(rr[1]) / 100; ryp = parseFloat(rr[2]) / 100; }
    const at = kopf.match(/at\s+(-?[\d.]+)%\s+(-?[\d.]+)%/);
    if (at) { cx = parseFloat(at[1]) / 100; cy = parseFloat(at[2]) / 100; }
    else if (/at\s+center/.test(kopf)) { cx = 0.5; cy = 0.5; }
  }
  const stopps = _ppStopps(teile);
  return stopps ? { kreis, cx, cy, stopps, rxp, ryp } : null;
}

/** Farbstopps lesen und ohne Lage gleichmaessig verteilen (CSS-Regel, vereinfacht). */
function _ppStopps(teile) {
  const stopps = teile.map(t => {
    // „<farbe> <lage>" — die Lage steht am Ende; px wird wie % gelesen
    // (die Kaestchen sind um die 100 px gross).
    const pm = t.match(/^(.*\S)\s+(-?[\d.]+)(%|px)?$/);
    if (pm) return { f: ppFarbe(pm[1]), p: parseFloat(pm[2]) / 100 };
    return { f: ppFarbe(t), p: null };
  });
  if (!stopps.length) return null;
  // Stopps ohne Angabe gleichmaessig verteilen (CSS-Regel, vereinfacht).
  if (stopps[0].p == null) stopps[0].p = 0;
  if (stopps[stopps.length - 1].p == null) stopps[stopps.length - 1].p = 1;
  for (let i = 1; i < stopps.length - 1; i++) {
    if (stopps[i].p != null) continue;
    let j = i; while (stopps[j].p == null) j++;
    const a = stopps[i - 1].p, b = stopps[j].p;
    for (let k = i; k < j; k++) stopps[k].p = a + (b - a) * (k - i + 1) / (j - i + 1);
  }
  for (let i = 1; i < stopps.length; i++) stopps[i].p = Math.max(stopps[i].p, stopps[i - 1].p);
  return stopps;
}

/**
 * Deckkraft → deckend oder leer, per Bayer-Matrix gedithert. Halbe
 * Deckkraft sah ueber dunklem Grund matschig aus (Orange zu 50 % wird
 * Braun) — Pixelart setzt stattdessen deckende Punkte in wechselnder
 * Dichte. Leicht angehoben, damit schwache Scheine nicht verschwinden.
 */
function _ppAlphaStufe(a, x, y) {
  if (a >= 1) return 1;
  if (a <= 0) return 0;
  // v1446 (Als Befund 26.9.: „Explosion nutzt relativ wenige Pixel"):
  // kraeftiger angehoben — Scheine sollen dicht und leuchtend wirken.
  return Math.pow(a, 0.62) > ppBayer(x + 2, y + 1) ? 1 : 0;
}

/** Pixelgroesse in Bildschirmpunkten (v1446: 2 statt 3 — mehr, feinere Pixel). */
const PP_PX_GROESSE = 2;
/** Zelle der Pixelbilder (Rahmen, Scheine, Ellipsen, Verlaeufe): im Kampf das Hero-Pixel (pixel-anim.js `standardRaster`: 1080p 3, 720p/Handy 2), sonst PP_PX_GROESSE. */
function ppPxZelle() {
  try { const pa = window.PPPixelAnim; return (pa && pa.standardRaster && pa.KONFIG.aktiv) ? pa.standardRaster() : PP_PX_GROESSE; } catch (e) { return PP_PX_GROESSE; }
}

// ═════ KARTENPIXEL-RASTER: vergrößerte Karten nur mit ganzzahligem Faktor ═════
// Eine Karte (750 x 1050) ist 75 x 105 Kartenpixel: ein Rahmenpixel = 10 Bildpunkte (die Schrift ~5, das Kunstfeld ~8). Der Browser zeichnet das Bild mit `image-rendering: pixelated`
// (nächster Nachbar) — bei einem Faktor wie 2,46 oder 5,51 Bildschirmpixel je Kartenpixel sind aber manche Kartenpixel 2, andere 3 (bzw. 5, andere 6) Pixel breit: Rahmen, Schrift und
// Kanten wirken ungleichmäßig und „weich". Große Karten (Tutorial-Highlight, Aufdeck-Anzeige, Tooltip, Flug) bekommen deshalb eine Breite, die ein GANZES Vielfaches von 75 Gerätepixeln
// ist (jedes Kartenpixel exakt N x N Gerätepixel). `--pp-k75` = 75 Gerätepixel in CSS-px (`round(…, var(--pp-k75, 75px))` in style.css); `ppKarteGanz` ist dieselbe Rechnung in JS.
// Nur Rechnung, kein Layout-Lesen: die Variable wird beim Laden und bei Größen-/Zoomänderung gesetzt.
const PP_KARTE_PX = 75;
/** 75 Gerätepixel in CSS-px (bei devicePixelRatio 1: 75, bei 2: 37,5 — kleinere Stufen auf hochauflösenden Geräten). */
function ppKarteEinheit() { const d = window.devicePixelRatio || 1; return PP_KARTE_PX / (d > 0 ? d : 1); }
/** CSS-Breite `w` auf ein ganzes Vielfaches der Karteneinheit: `modus` 'ab' (abrunden, passt sicher hinein), 'auf' oder sonst nächstes; mindestens eine Einheit. */
function ppKarteGanz(w, modus) {
  const u = ppKarteEinheit(), q = w / u;
  const n = modus === 'ab' ? Math.floor(q + 1e-6) : modus === 'auf' ? Math.ceil(q - 1e-6) : Math.round(q);
  return Math.max(1, n) * u;
}
function ppKarteVarSetzen() { try { document.documentElement.style.setProperty('--pp-k75', ppKarteEinheit() + 'px'); } catch (e) { /* ohne Variable gilt der Rückfall 75px */ } }
ppKarteVarSetzen();
window.addEventListener('resize', ppKarteVarSetzen);
window.ppKarteGanz = ppKarteGanz;
window.ppKarteEinheit = ppKarteEinheit;

/** Pixelzahl fuer eine Seite: ~PP_PX_GROESSE px pro Pixel, schmale Baender (Ringe) bekommen mehr. */
function _ppAufloesung(v, laengePx) {
  let minLuecke = 1;
  for (let i = 1; i < v.stopps.length; i++) {
    const d = v.stopps[i].p - v.stopps[i - 1].p;
    if (d > 0.001 && d < minLuecke) minLuecke = d;
  }
  const fuerRinge = Math.min(96, Math.ceil(2.2 / (minLuecke * 0.707)));
  const fuerGroesse = laengePx > 0 ? Math.round(laengePx / ppPxZelle()) : 32;
  return Math.max(2, Math.min(160, Math.max(fuerGroesse, laengePx > 0 && laengePx < 24 ? 0 : fuerRinge)));
}

/**
 * Radialen oder linearen Verlauf als Pixelbild. Zwischen zwei Farbstopps
 * wird nicht gemischt, sondern per Bayer-Matrix zwischen BEIDEN
 * Stoppfarben gewaehlt — das ist das Dithering. `breitePx`/`hoehePx`
 * (Elementgroesse) halten die Pixel quadratisch und ~2 px gross; ohne
 * Angabe wird ein Quadrat angenommen.
 */
function ppPxVerlaufUrl(gradient, breitePx = 0, hoehePx = 0, pxGroesse = 0) {
  const v = ppVerlaufLesen(gradient);
  if (!v) return '';
  const W = breitePx > 0 ? breitePx : (hoehePx > 0 ? hoehePx : 1);
  const H = hoehePx > 0 ? hoehePx : W;
  const q = (x) => Math.max(1, Math.round(x / 4) * 4);           // Merk-Schluessel groeber
  // ★ W86u2: `pxGroesse` (Kunstpixel in CSS-px, z. B. 4) — Bildschirmgrosse Schleier/Scheine (Titelkulisse) bekommen ein festes Raster
  // statt der 160-Pixel-Obergrenze; die Pixel bleiben quadratisch und ganzzahlig gross.
  const nx = pxGroesse > 0 ? Math.max(2, Math.min(720, Math.round(W / pxGroesse))) : _ppAufloesung(v, breitePx > 0 ? q(W) : 0);
  const ny = breitePx > 0 || hoehePx > 0 ? Math.max(2, Math.round(nx * H / W)) : nx;
  return ppPxBild('vl:' + nx + 'x' + ny + ':' + gradient, nx, ny, (setze) => {
    const cx = v.linear ? 0.5 : v.cx, cy = v.linear ? 0.5 : v.cy;
    const fx = Math.max(cx, 1 - cx) * W, fy = Math.max(cy, 1 - cy) * H;
    const rk = Math.hypot(fx, fy);                                  // Kreis: fernste Ecke
    const rx = v.rxp != null ? v.rxp * W : Math.SQRT2 * fx, ry = v.ryp != null ? v.ryp * H : Math.SQRT2 * fy;   // Ellipse: fernste Ecke bzw. die angegebenen Radien
    // Linear: CSS-Winkel (0deg = nach oben, 90deg = nach rechts); die
    // Verlaufslinie ist |W sin| + |H cos| lang.
    const wr = (v.winkel || 0) * Math.PI / 180, sn = Math.sin(wr), cs = Math.cos(wr);
    const laenge = Math.abs(W * sn) + Math.abs(H * cs) || 1;
    const S = v.stopps;
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const u = ((x + 0.5) / nx - cx) * W, w = ((y + 0.5) / ny - cy) * H;
        const t = v.linear ? 0.5 + (u * sn - w * cs) / laenge
          : v.kreis ? Math.hypot(u, w) / rk : Math.hypot(u / rx, w / ry);
        let f;
        if (t <= S[0].p) f = S[0].f;
        else if (t >= S[S.length - 1].p) f = S[S.length - 1].f;
        else {
          let i = 1; while (i < S.length - 1 && S[i].p < t) i++;
          const a = S[i - 1], b = S[i];
          const anteil = b.p > a.p ? (t - a.p) / (b.p - a.p) : 1;
          f = anteil > ppBayer(x, y) ? b.f : a.f;
        }
        const alpha = _ppAlphaStufe(f[3], x, y);
        if (alpha > 0) setze(x, y, [f[0], f[1], f[2], alpha]);
      }
    }
  });
}

/** Ist der Verlauf bis zum Rand deckend (dann braucht er eine Pixel-Scheibe als Umriss)? */
function _ppRandDeckend(gradient) {
  const v = ppVerlaufLesen(gradient);
  return !!v && !v.linear && v.stopps[v.stopps.length - 1].f[3] > 0.05;
}

/**
 * Inline-`background: radial-/linear-gradient(...)` → Pixelbild. Aufruf an
 * Stelle der Eigenschaft: `style={{ ...pxHintergrund('radial-gradient(...)',
 * breitePx) }}` — `breitePx` (Elementbreite) haelt die Pixel bei ~3 px.
 * Andere Werte (Farben, mehrere Ebenen) gehen unveraendert durch.
 */
function pxHintergrund(gradient, breitePx = 0, hoehePx = 0) {
  const url = typeof gradient === 'string' && /(radial|linear)-gradient/.test(gradient)
    && !/,\s*(radial|linear)-gradient/.test(gradient)          // mehrere Ebenen: nicht anfassen
    ? ppPxVerlaufUrl(gradient, breitePx, hoehePx) : '';
  if (!url) return { background: gradient };
  const stil = {
    backgroundImage: `url(${url})`, backgroundSize: '100% 100%',
    backgroundRepeat: 'no-repeat', backgroundPosition: 'center', imageRendering: 'pixelated',
  };
  if (_ppRandDeckend(gradient)) {
    const m = `url(${ppPxScheibeUrl()}) center / 100% 100% no-repeat`;
    Object.assign(stil, { borderRadius: 0, WebkitMask: m, mask: m });
  }
  return stil;
}

/** Runde Pixel-Scheibe (Maske) — 8×8 mit abgeschnittenen Ecken. */
function ppPxScheibeUrl() {
  const Z = ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'];
  return ppPxBild('scheibe', 8, 8, (setze) => {
    Z.forEach((z, y) => [...z].forEach((c, x) => { if (c === '#') setze(x, y, [255, 255, 255, 1]); }));
  });
}
/** Schattierung fuer Pixel-Partikel: Lichtpunkt oben links, geditherter Schatten unten rechts. */
function ppPxSchattenUrl() {
  return ppPxBild('schatten', 8, 8, (setze) => {
    [[2, 1], [3, 1], [1, 2], [2, 2], [1, 3]].forEach(([x, y]) => setze(x, y, [255, 255, 255, 0.75]));
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const s = x + y;
      if (s >= 10 || (s >= 8 && (x + y) % 2 === 0)) setze(x, y, [0, 0, 0, 0.35]);
    }
  });
}

// ── Pixel-Sprites fuer Emoji/Glyphen ──────────────────────────────
// Farbig: eigene Palette. Einfarbig (`mono`): '#' voll, '+' halb — die
// Farbe kommt aus `color` des Elements (wie bei der Glyphe vorher).
const PP_PX_SPRITES = {
  flamme: { pal: { W: '#fffbd2', Y: '#fad54a', O: '#ff8b1a', R: '#cc2b00', D: '#8f0000' }, z: [
    '....R....', '...ROR...', '...ROR..R', '..ROYOR.R', '..ROYYORR', '.ROYWYYOR',
    '.ROYWWYOR', 'ROYYWWYOR', 'ROYWWWYOR', 'DROYYYORD', '.DRROORD.'] },
  schaedel: { pal: { W: '#fff8e8', G: '#c5b7a0', K: '#141414' }, z: [
    '..WWWWW..', '.WWWWWWW.', 'WWWWWWWWG', 'WKKWWWKKG', 'WKKWWWKKG', 'WWWWKWWWG',
    '.WWWWWWG.', '..WKWKWG.', '..WGWGWG.'] },
  knall: { pal: { W: '#ffffff', Y: '#ffe469', O: '#ff8b1a', R: '#cc2b00' }, z: [
    'R...R...R', '.R.RYR.R.', '..RYOYR..', '.RYOWOYR.', 'RYOWWWOYR', '.RYOWOYR.',
    '..RYOYR..', '.R.RYR.R.', 'R...R...R'] },
  herz: { pal: { R: '#e73b41', D: '#a60f39', P: '#e58092' }, z: [
    '.RR...RR.', 'RPPR.RRRR', 'RPRRRRRRD', 'RRRRRRRRD', '.RRRRRRD.', '..RRRRD..',
    '...RRD...', '....D....'] },
  blatt: { pal: { G: '#20ac37', D: '#167927', L: '#80bf59' }, z: [
    '......DG', '....DGGG', '..DGLGGG', '.DGLGGGD', 'DGLGGGD.', 'DGGGGD..', '.DGDD...', 'D.......'] },
  spinne: { pal: { K: '#08060c', R: '#b21a29' }, z: [
    'K.K...K.K', '.K.KKK.K.', '..KKKKK..', 'KKKRKRKKK', '..KKKKK..', '.K.KKK.K.', 'K.K...K.K'] },
  knochen: { pal: { W: '#fff8e8', G: '#c5b7a0' }, z: [
    'WW.....WW', 'WWWWWWWWG', '.WWWWWWG.', 'WWWWWWWWG', 'GG.....GG'] },
  wolke: { pal: { W: '#ffffff', G: '#d2d2db', S: '#9aa3b6' }, z: [
    '...WWW....', '.WWWWWWW..', 'WWWWWWWWWW', 'WWWWWWWWWG', 'GWWWWWWWGS', '.GGSGGSGS.'] },
  geist: { pal: { W: '#e5edfa', G: '#a5b0c0', K: '#1a1a2e' }, z: [
    '..WWWW..', '.WWWWWW.', 'WWKWWKWW', 'WWKWWKWW', 'WWWWWWWG', 'WWWKKWWG', 'WWWWWWWG', 'WWWWWWGG', 'W.WW.WG.'] },
  blitz: { pal: { W: '#ffffff', Y: '#ffe469', O: '#f9ac20' }, z: [
    '....YY.', '...YY..', '..YYW..', '.YYW...', 'YYYYYYO', '..YWYO.', '..YYO..', '.YYO...', '.YO....', 'YO.....', 'O......'] },
  blitz_mono: { mono: true, z: [
    '....##.', '...##..', '..##+..', '.##+...', '#######', '..#+#..', '..##...', '.##....', '.#.....', '##.....', '#......'] },
  flamme_schwarz: { pal: { W: '#7e41ba', Y: '#58238c', O: '#2b0b47', R: '#170b28', D: '#000000' }, z: [
    '....R....', '...ROR...', '...ROR..R', '..ROYOR.R', '..ROYYORR', '.ROYWYYOR',
    '.ROYWWYOR', 'ROYYWWYOR', 'ROYWWWYOR', 'DROYYYORD', '.DRROORD.'] },
  herz_gruen: { pal: { R: '#20ac37', D: '#167927', P: '#b3f9b8' }, z: [
    '.RR...RR.', 'RPPR.RRRR', 'RPRRRRRRD', 'RRRRRRRRD', '.RRRRRRD.', '..RRRRD..',
    '...RRD...', '....D....'] },
  herz_rosa: { pal: { R: '#f174ab', D: '#ea2f80', P: '#f3bad3' }, z: [
    '.RR...RR.', 'RPPR.RRRR', 'RPRRRRRRD', 'RRRRRRRRD', '.RRRRRRD.', '..RRRRD..',
    '...RRD...', '....D....'] },
  wut: { pal: { R: '#e92f38', D: '#8c0014' }, z: [
    '.RR...RR.', 'RRD...DRR', 'RD.....DR', '.........', '.........', 'RD.....DR', 'RRD...DRR', '.RR...RR.'] },
  tropfen: { pal: { W: '#e5f5fa', B: '#1ca9fd', D: '#2f539d' }, z: [
    '...B...', '...B...', '..BBB..', '.BWBBB.', 'BWBBBBD', 'BBBBBBD', '.BBBBD.', '..DDD..'] },
  kreuz: { mono: true, z: ['..###..', '..#+#..', '###+###', '#++++##', '###+###', '..#+#..', '..###..'] },
  funke4: { mono: true, z: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'] },
  funke4hohl: { mono: true, z: ['...#...', '...#...', '..#+#..', '##+.+##', '..#+#..', '...#...', '...#...'] },
  stern5: { mono: true, z: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'] },
  punkt: { mono: true, z: ['.#.', '###', '.#.'] },
  kugel: { mono: true, z: ['.###.', '#####', '#####', '#####', '.###.'] },
  schnee: { mono: true, z: ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'] },
  note: { mono: true, z: ['...##.', '...#.#', '...#..', '...#..', '...#..', '.###..', '####..', '.##...'] },
  noten: { mono: true, z: ['..######', '..#....#', '..#....#', '..#....#', '..#..###', '###.####', '####.##.', '.##.....'] },
  dreieck: { mono: true, z: ['....#....', '...###...', '...###...', '..#####..', '..#####..', '.#######.', '#########'] },
  raute: { mono: true, z: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'] },
};
const PP_PX_ZEICHEN = {
  '🔥': 'flamme', '💀': 'schaedel', '☠️': 'schaedel', '☠': 'schaedel', '💥': 'knall',
  '❤️': 'herz', '❤': 'herz', '♥': 'herz', '💗': 'herz', '💖': 'herz', '🍃': 'blatt', '🕷': 'spinne', '🕷️': 'spinne',
  '🦴': 'knochen', '☁': 'wolke', '☁️': 'wolke', '👻': 'geist', '⚡': 'blitz',
  '✦': 'funke4', '✧': 'funke4hohl', '⋆': 'funke4', '✶': 'funke4', '✺': 'funke4', '✨': 'funke4',
  '★': 'stern5', '⭐': 'stern5', '☆': 'stern5', '·': 'punkt', '•': 'punkt', '●': 'kugel',
  '❄': 'schnee', '❆': 'schnee', '❅': 'schnee', '❄️': 'schnee',
  '♪': 'note', '♩': 'note', '♫': 'noten', '♬': 'noten', '🎵': 'note', '🎶': 'noten',
  '▲': 'dreieck', '◆': 'raute', '⬢': 'raute',
  '💚': 'herz_gruen', '💕': 'herz_rosa', '💘': 'herz_rosa', '💝': 'herz_rosa', '💓': 'herz_rosa', '🩷': 'herz_rosa',
  '💢': 'wut', '💧': 'tropfen', '💦': 'tropfen', '✚': 'kreuz', '✙': 'kreuz', '➕': 'kreuz',
};

// ── Pixel-Sprites fuer Status-, Buff- und Debuff-Abzeichen ──────────
// ★ v1449 (Als Befund 27.9.: „sehen noch sehr grob aus"): 16×16 statt 9×9,
// je Material drei Tonstufen, Licht von oben links, 1 Pixel dunkle Kontur
// fuer die farbigen Plaketten. Eigener Namensraum `ab_…` in PP_PX_SPRITES,
// damit die Animations-Sprites gleichen Namens unberuehrt bleiben.
const PP_PX_ABZEICHEN_SPRITES = {
  flamme: { pal: { K: '#3a0000', D: '#b62600', R: '#cc2b00', O: '#ff8b1a', Y: '#fad54a', W: '#fffbd2' }, z: [
    '.......K........', '......KRK.......', '......KRK....K..', '.....KROK...KRK.',
    '.....KROOK..KRK.', '....KROYOK.KROK.', '...KRROYYOKKROK.', '..KRROYYYOORROK.',
    '..KROOYWWYOOROK.', '.KRROYWWWYYOORK.', '.KROYYWWWWYYORK.', '.KROYWWWWWWYORK.',
    '.KDROYWWWWYYORK.', '..KDROYYYYOORDK.', '...KDDRRRRRDDK..', '....KKKKKKKKK...',
  ] },
  schild: { pal: { K: '#1a1a2e', S: '#d2d2db', G: '#808898', B: '#4e77ca', L: '#66b6ff', D: '#2f539d', W: '#ffffff' }, z: [
    '................', '.KKKKKKKKKKKKKK.', '.KSSSSSSSSSSSGK.', '.KSLLLBBBBBBBGK.',
    '.KSLWLBBBBBBDGK.', '.KSLLBBBBBBBDGK.', '.KSLBBBBBBBBDGK.', '.KSBBBBBBBBBDGK.',
    '.KSBBBBBBBBBDGK.', '..KSBBBBBBBDGK..', '..KSBBBBBBBDGK..', '...KSBBBBBDGK...',
    '....KSBBBDGK....', '.....KSBDGK.....', '......KGGK......', '.......KK.......',
  ] },
  eis: { pal: { K: '#00213f', D: '#4e77ca', B: '#66b6ff', L: '#b3e8f9', W: '#ffffff' }, z: [
    '.......K........', '.....KKWKK......', '...KKWKWKLKK....', '.KKWKKWLLKKLKK..',
    'KWWWK.KLK.KBBBK.', '.KKWWKKLKKBBKK..', '.KWKKLLLLBKKBK..', '..K..KLWBK..K...',
    '.KLKKLLBBBKKDK..', '.KKLLKKBKKBDKK..', 'KLLLK.KBK.KDDDK.', '.KKLKKBBBKKDKK..',
    '...KKBKBKDKK....', '.....KKDKK......', '.......K........', '................',
  ] },
  blitz: { pal: { K: '#311402', O: '#ff8b1a', Y: '#fad54a', W: '#f8f8bd' }, z: [
    '.........KKKKKK.', '........KWYYYOK.', '.......KWYYYOK..', '......KWYYYOK...',
    '.....KWYYYOK....', '....KWYYYOK.....', '...KWYYYYYKKKK..', '..KWYYYYYYYYYOK.',
    '..KKKOOOWYYYOK..', '.......KWYYOK...', '......KWYYOK....', '.....KWYYOK.....',
    '....KWYOOK......', '...KWYOK........', '..KYOK..........', '..KKK...........',
  ] },
  moai: { pal: { K: '#141414', W: '#e2d8cb', L: '#a8a8a8', M: '#7f7f7f', D: '#535353', E: '#323232' }, z: [
    '...KKKKKKKKKK...', '..KLLLLLLLLLMK..', '..KLWLLLLLLMMK..', '..KLLLLLLLLMDK..',
    '.KLLLLLLLLLLMDK.', '.KEEEEELLEEEEDK.', 'KMKMMMMLLDMMMKDK', 'KMKMMMMLLDMMMKDK',
    'KMKMMMMLLDMMMKDK', 'KMKMMMLLLLDMMKDK', 'KMKMMMLDDDDMMKDK', '.KKMMMMMMMMMDKK.',
    '..KMEEEEEEEEDK..', '..KMMMMMMMMMDK..', '..KKMMMMMMMDDK..', '...KKKKKKKKKK...',
  ] },
  verbot: { pal: { K: '#3a0000', R: '#ef2929', L: '#ff6666', D: '#b5171c', W: '#f0bfbc' }, z: [
    '....KKLLLKK.....', '..KKLLLLRRRKK...', '.KLLLLLRRRRRRK..', '.KLWLKKKKKRRRK..',
    'KLLLLLK...KRRRK.', 'KLLKLLRK...KRRK.', 'LLLKKRRRK..KRRDK', 'LLRK.KRRRK.KRDDK',
    'LRRK..KRRRKKDDDK', 'KRRK...KRDDKDDK.', 'KRRRK...KDDDDDK.', '.KRRRKKKKKDDDK..',
    '.KRRRRRRDDDDDK..', '..KKRRRDDDDKK...', '....KKDDDKK.....', '......KKK.......',
  ] },
  fels: { pal: { K: '#141414', W: '#e6e6e6', L: '#b9b9b9', M: '#929292', D: '#686868', E: '#535353' }, z: [
    '................', '................', '.....KKKKKKK....', '...KKLLLLLLLKK..',
    '..KLWWLLLLLLLMK.', '.KLWLLLLLLLLMMDK', '.KLLLLLLLLLLMMDK', 'KMMLLLLLLLLMMDDK',
    'KMMMMMLLLLMMDDDK', 'KMMMMMMMLMDDDDDK', 'KMMMMMMMMDDDDDEK', 'KMMMMMMMMDDDDDEK',
    'KDMMMMMMMDDDDEEK', '.KDDMMMMMDDDEEK.', '..KKEEEEEEEEKK..', '....KKKKKKKK....',
  ] },
  blut: { pal: { K: '#2a0404', R: '#e92f38', L: '#ff6666', D: '#8c0014', W: '#fae5eb' }, z: [
    '.......K........', '......KLK.......', '......KLK.......', '......KLK.......',
    '.....KLLRK......', '....KLLRRRK.....', '...KLLRRRRRK....', '..KLLLRRRRRRK...',
    '..KLLWRRRRRDK...', '.KLLWWRRRRRDDK..', '.KLLWRRRRRDDDK..', '..KRRRRRRDDDK...',
    '..KRRRRRRDDDK...', '...KDDDDDDDK....', '....KDDDDDK.....', '.....KKKKK......',
  ] },
  schaedel_gift: { pal: { K: '#0a1a04', W: '#e5fae7', B: '#92d3a9', S: '#3b9159' }, z: [
    '..KK........KK..', '.KWBKKKKKKKKWBK.', 'KWBKWWBBBBBBKBBK', 'KBKWWBBBBBBBSKSK',
    '.KKWBBBBBBBBSKK.', '..KBKKKBBKKKSK..', '..KBKKKBBKKKSK..', '..KBBBBKKBBBSK..',
    '...KSBBBBBBSK...', '....KBKBKBSK....', '...KKKKKKKKKK...', '.KKWBSK..KBBBKK.',
    'KWWBSK....KBBWBK', 'KBBSK......KWBSK', '.KBSK......KBSK.', '..KK........KK..',
  ] },
  schaedel: { pal: { K: '#1f0f04', W: '#ffffff', B: '#e2d8cb', S: '#c5b7a0' }, z: [
    '................', '....KKKKKKKK....', '...KWWBBBBBBK...', '..KWWBBBBBBBBK..',
    '.KWBBBBBBBBBBSK.', '.KWBBBBBBBBBBSK.', '.KBKKKBBBBKKKSK.', '.KBKKKKBBKKKKSK.',
    '.KBKKKKBBKKKKSK.', '.KBBKKBBBBKKBSK.', '..KBBBBKKBBBSK..', '...KSBBKKBBSK...',
    '...KBKBKBKBSK...', '...KBKBKBKBSK...', '....KSSSSSSK....', '.....KKKKKK.....',
  ] },
  mund_zu: { pal: { K: '#311402', L: '#ffe469', Y: '#ffc61c', O: '#c68206', W: '#fffbd2', S: '#d2d2db', G: '#808898' }, z: [
    '....KKKLKKK.....', '...KLLLLLLLK....', '..KLWWYYYYYYK...', '.KLLLYYYYYYYYK..',
    'KLLLYKYYYYKYYOK.', 'KLLYYKYYYYKYYOK.', 'KLYYYYYYYYYYYOK.', 'LLYYYYYYYYYYYOOK',
    'KLYKKKKKKKKKKOK.', 'KLYKSGSGSGSGSKK.', 'KLYKKKKKKKKKKSK.', '.KYYYYYYYYOOKK..',
    '..KYYYYYYOOOK...', '...KOOOOOOOK....', '....KKKOKKK.....', '.......K........',
  ] },
  stumm: { pal: { K: '#12101f', W: '#ffffff', L: '#d2d2db', M: '#9aa3b6', D: '#59606e', R: '#ef2929', P: '#ff8566', Q: '#8f0000' }, z: [
    '.......K........', '......KLK.......', '.....KLLK.......', '....KLLLK.......',
    '.KKKLLLLKKK..KK.', 'KWWLLLLLKPPKKRRK', 'KWLLLLLLKKPRRRK.', 'KLLLLLLMK.KRRK..',
    'KLLLLLMMK.KRRK..', 'KLLLLMMMKKRRRQK.', 'KMMMMMMMKRRKKQQK', '.KKKMMMDKKK..KK.',
    '....KMDDK.......', '.....KDDK.......', '......KDK.......', '.......K........',
  ] },
  glocke_aus: { pal: { K: '#27180c', Y: '#ffc61c', L: '#fbe181', O: '#c68206', D: '#8b5b04', R: '#ef2929', W: '#fff8e8' }, z: [
    'KKK...KKKK......', 'KRRK.KYYYYK.....', '.KRRKYWYYYYK....', '..KRRKYYYYYOK...',
    '...KRRKYYYYOK...', '..KLKRRKYYYOOK..', '..KLLKRRKYYOOK..', '..KLLYKRRKYOOK..',
    '..KLLYYKRRKOOK..', '.KLLLYYYKRRKOOK.', 'KLLLLYYYYKRRKOOK', 'KOOOOOOOOOKRRKDK',
    '.KKKKKOOOOKKRRK.', '......KOOK..KRRK', '.......KK....KRK', '.............KKK',
  ] },
  schreck: { pal: { K: '#27180c', L: '#ffe469', Y: '#ffc61c', O: '#c68206', W: '#ffffff', C: '#66b6ff', N: '#4e77ca', D: '#6a1c14' }, z: [
    '.....KKKKKK.....', '...KKCCCCCCKK...', '..KCWCCCCCCCNK..', '.KCCCCCCCCCCCNK.',
    '.KCCCCCCCCCCNNK.', 'KYYYWWYYYYWWYYOK', 'KYYWKKWYYWKKWYOK', 'KYYYWWYYYYWWYYOK',
    'KYYYYYYKKYYYYYOK', 'KKKYYYKDDKYYYKKK', 'KLYKYKDDDDKYKLOK', 'KLYKYKDDDDKYKLOK',
    'KLYKYKDDDDKYKLOK', 'KLYKYYKDDKYYKLOK', 'KLOKKYYKKYYOKLOK', '.KKK.KKKKKK.KKK.',
  ] },
  wut_gesicht: { pal: { K: '#2a0404', L: '#ff8566', R: '#f03232', D: '#b5171c' }, z: [
    '....KKKLKKK.....', '...KLLLLLLLK....', '..KLLLRRRRRRK...', '.KLKKRRRRRRKKK..',
    'KLLLKKKRRKKKRDK.', 'KLLRRRKRRKRRRDK.', 'KLRRRKKRRKKRRDK.', 'LLRRRKKRRKKRRDDK',
    'KLRRRRRRRRRRRDK.', 'KLRRRRRRRRRRDDK.', 'KLRRRKKKKKKDDDK.', '.KRRKKRRRRKKDK..',
    '..KRRRRRRDDDK...', '...KDDDDDDDK....', '....KKKDKKK.....', '.......K........',
  ] },
  nazar: { pal: { K: '#12101f', D: '#02398c', B: '#0351c9', L: '#4580f6', W: '#ffffff', S: '#bddcef', C: '#68c6fd' }, z: [
    '....KKLLBKK.....', '..KKLLLBBBBKK...', '.KLLWLBBBBBBBK..', '.KLWLWWWWWBBBK..',
    'KLLLWWCCCWWBBBK.', 'KLLWWCCCCCWWBBK.', 'LLBWCCWKKCCWBBDK', 'LBBWCCKKKCCSBDDK',
    'BBBWCCKKKCCSDDDK', 'KBBWWCCCCCSSDDK.', 'KBBBWWCCCSSDDDK.', '.KBBBWWSSSDDDK..',
    '.KBBBBBBDDDDDK..', '..KKBBBDDDDKK...', '....KKDDDKK.....', '......KKK.......',
  ] },
  kerze: { pal: { K: '#1f0f04', W: '#ffffff', C: '#e2d8cb', S: '#c5b7a0', Y: '#ffe23d', O: '#ff8b1a' }, z: [
    '.......K........', '......KOK.......', '......KOOK......', '.....KOYYOK.....',
    '.....KOYWOK.....', '.....KOYYOK.....', '....KKKKKKKK....', '...KWWWWCCCSK...',
    '...KWWCCCCCSK...', '...KWCCCCCSSK...', '...KWCCCCCSSK...', '...KWCCCCCSSK...',
    '...KWCCCCCSSK...', '...KWCCCCCSSK...', '...KSSSSSSSSK...', '....KKKKKKKK....',
  ] },
  sanduhr: { pal: { K: '#1f0f04', H: '#ca874e', B: '#9d612f', G: '#bddcef', W: '#ffffff', S: '#ffd066', O: '#c68206' }, z: [
    'KKKKKKKKKKKKKKKK', 'KHHHHHHHHHHHHHHK', 'KBBBBBBBBBBBBBBK', 'KHK.KGGGGGGK.KBK',
    'KHK.KWGGGGGK.KBK', 'KHK.KSSSSSOK.KBK', 'KHK..KSSSOK..KBK', 'KHK...KSOK...KBK',
    'KHK...KGSK...KBK', 'KHK..KGGSGK..KBK', 'KHK.KGGGSGGK.KBK', 'KHK.KGGSSSGK.KBK',
    'KHK.KSSSSSOK.KBK', 'KHHHHHHHHHHHHHHK', 'KBBBBBBBBBBBBBBK', 'KKKKKKKKKKKKKKKK',
  ] },
  kette: { pal: { K: '#12101f', W: '#ffffff', L: '#e5edfa', M: '#a5b0c0', S: '#808898', D: '#59606e' }, z: [
    '...........KK...', '.........KKWLK..', '........KWMSSSK.', '.......KWMDKKSDK',
    '......KWMDK.KMDK', '......KMDK.KLSK.', '....KKWSK.KLSDK.', '...KWKLSSKLSDK..',
    '..KWMDKKSDKDK...', '.KWMDK.KMDKK....', '.KMDK.KLSK......', 'KWSK.KLSDK......',
    'KLSKKLSDK.......', '.KSSMSDK........', '..KDDKK.........', '...KK...........',
  ] },
  auge: { pal: { K: '#08060c', W: '#ffffff', E: '#d2d2db', G: '#9aa3b6', B: '#4e82cb', D: '#2f539d', L: '#68c6fd' }, z: [
    '................', '................', '................', '.....KKKKKK.....',
    '...KKWDDDDEKK...', '..KWWDLLBBDEEK..', '.KWWDLWKKBBDEEK.', 'KWWWDBKKKKBDEEEK',
    'KEWWDBKKKKBDEGGK', '.KEEDBBKKBDDGGK.', '..KEEDBBDDDGGK..', '...KKEDDDDGKK...',
    '.....KKKKKK.....', '................', '................', '................',
  ] },
  nebel: { pal: { K: '#282834', W: '#ffffff', L: '#e5edfa', M: '#a5b0c0', S: '#808898' }, z: [
    '........KK......', '...K..KKWWKK....', '..KWKKWWMMWWKK..', '.KWMWWMMKKMMWMK.',
    '..KKMMKK..KKMK..', '....KK..KK..K...', '.KKK..KKLLKK..K.', 'KLLLKKLLMMLLKKMK',
    '.KMMLLMMKKMMLLK.', '..KKMMKK..KKMMK.', '....KK..KK..KK..', '......KKLLKK....',
    '...KKKLLSSLLK...', '..KLLLSSKKSSSK..', '...KSSKK..KKK...', '....KK..........',
  ] },
  flagge: { mono: true, z: [
    '..##............', '..#####+........', '..#########+....', '..############+.',
    '..#############+', '..##########++..', '..########++....', '..#####+++......',
    '..###++.........', '..##............', '..##............', '..##............',
    '..##............', '..##............', '..##............', '.####...........',
  ] },
  blasen: { pal: { K: '#00213f', W: '#ffffff', L: '#b3e8f9', B: '#77c8ee', D: '#4e82cb' }, z: [
    '..KKK...........', '.KWLBK....KKKK..', '.KLBDK...KLLBBK.', '.KBDDK..KLWLBBBK',
    '..KKK...KWLBBBDK', '........KLBBBBDK', '...KKKK.KBBBBDDK', '.KKLLBBKKKBDDDK.',
    '.KLWLBBBK.KKKK..', 'KLWBBBBBDK......', 'KLBBBBBBDK......', 'KBBBBBBBDK..KK..',
    'KBBBBBBDDK.KWBK.', '.KBBBBDDK..KBDK.', '.KKDDDDKK...KK..', '...KKKK.........',
  ] },
  zweig: { pal: { K: '#0f2412', D: '#167927', G: '#2ca058', L: '#80bf59', H: '#b3f9b8' }, z: [
    '......KKK...KKKK', '.....KHLGK.KHLGK', '.....KLLGKKHLGDK', '...K.KLLGDKLGDK.',
    '..KLKKGGGDKDDK..', '.KLLGKKGDDKKK...', '.KLLGDKDDKHLLKK.', '.KLLGDKKKLLLLGGK',
    '..KGGDKGDKGGGGDK', '..KGGDKKKKKDDDDK', '...KDKHLLLKKKKK.', '....KKLLLLGK....',
    '...KGKGGGGGDK...', '...KDKKDDDDDK...', '..KGDK.KKKKK....', '..KKK...........',
  ] },
  geist: { pal: { K: '#1a1a2e', W: '#ffffff', L: '#e5edfa', S: '#a5b0c0', D: '#7e7d9b' }, z: [
    '.....KKKKKK.....', '...KKWWWWLLKK...', '..KWWWWWWWWLSK..', '.KWWWWWWWWWWLSK.',
    '.KWWWWWWWWWWLSK.', '.KWWWKKWWKKWLSK.', '.KWWWKKWWKKWLSK.', 'KLWWWKKWWKKWLSSK',
    'KSWWWWWWWWWLLSDK', '.KLWWWWKKWWLSSK.', '.KLWWWWKKWLLSSK.', '.KLWWWWWLLLSSDK.',
    '.KSLLLLLLSSSDDK.', '.KSSDKKSDKKSDDK.', '..KKK..KK..KKK..', '................',
  ] },
  welle: { pal: { K: '#1a1a2e', D: '#2f539d', B: '#4e82cb', L: '#68c6fd', F: '#bddcef', W: '#ffffff' }, z: [
    '................', '.......KKKK.....', '.....KKWWWWKK...', '....KWWFFFLBBK..',
    '...KWFLBBBBBBDK.', '...KWLBDKKKDBBDK', '..KWLBDK...KBBDK', '..KWBDK....KBBDK',
    '..KWBDK.KK.KBBDK', '..KFBBKKWFKKBBDK', '.KKFBBBWFKKKBBDK', 'KFWWFWBBBBBBBBDK',
    'KLBBBBBBBBBBBBDK', 'KDBBBBBBBBBBBDDK', '.KDDDDDDDDDDDDK.', '..KKKKKKKKKKKK..',
  ] },
  herz: { pal: { K: '#4b1021', D: '#ae264c', R: '#ec2d62', L: '#e58092', W: '#ffffff', Y: '#ffd966' }, z: [
    '................', '.............K..', '............KYK.', '...........KYWYK',
    '..KKK...KKK.KYK.', '.KLLLK.KLLRK.K..', 'KLWLRRKRRRRDK...', 'KLWRRRRRRRRDK...',
    'KLRRRRRRRRRDK...', 'KRRRRRRRRRDDK...', '.KRRRRRRRRDK.K..', '..KRRRRRRDK.KYK.',
    '...KRRRRDK.KYWYK', '....KRRDK...KYK.', '.....KDK.....K..', '......K.........',
  ] },
  herz_rosa: { pal: { K: '#4b1021', D: '#c80480', P: '#fc69c6', L: '#f8b4df', W: '#ffffff', A: '#ffd966', B: '#a87c00' }, z: [
    '...........KKKKK', '...........KAAAK', '....KKK...KKKABK', '...KLLLK.KLLAKBK',
    '..KLWLPPKPPAKDK.', '..KLWPPPPPAKPDK.', '..KLPPPPPAKPPDK.', '..KPPPPPAKPPDDK.',
    '...KPPPAKPPPDK..', '....KPAKPPPDK...', '....KAKPPPDK....', '...KAKKPPDK.....',
    '.KLAK..KDK......', 'KLALK...K.......', 'KALK............', '.KK.............',
  ] },
  note: { pal: { K: '#170b28', D: '#58238c', V: '#a159e9', L: '#ac87de', W: '#ffffff' }, z: [
    '.............KK.', '..........KKKLLK', '.......KKKLLLVVK', '.....KKLLLVVVVDK',
    '....KLLVVVDDDVDK', '....KVVDDDKKKVDK', '....KVDKKK..KVDK', '....KVDK....KVDK',
    '....KVDK..KKKVDK', '....KVDK.KLWVVDK', '..KKKVDKKLVVVVDK', '.KLWVVDKKVVVDDDK',
    'KLVVVVDK.KDDDDK.', 'KVVVDDDK..KKKK..', '.KDDDDK.........', '..KKKK..........',
  ] },
  glanz: { pal: { K: '#332300', D: '#c68206', Y: '#ffc61c', L: '#fbe181', W: '#ffffff' }, z: [
    '............K...', '...........KYK..', '..........KKLKK.', '......K..KLLWYDK',
    '.....KLK..KKDKK.', '.....KLK...KDK..', '....KLLYK...K...', '...KKLLYKK......',
    '.KKLLLWYYDKK....', 'KLLLLWWYYYDDK...', '.KKYYYYDDDKKK...', '...KKYYDKK.KYK..',
    '....KYDDK.KYWDK.', '.....KDK...KDK..', '.....KDK....K...', '......K.........',
  ] },
  falter: { pal: { K: '#1a1a2e', D: '#0351c9', B: '#6d9bf8', L: '#7bbeea', W: '#ffffff', G: '#7e7d9b', H: '#291f3d' }, z: [
    '................', '..KK.H....H.KK..', '.KDDKKHKKHKKDDK.', 'KDWBDDKGHKDDBWDK',
    'KDBLLBBGHBBLLBDK', 'KWBLBBBGHBBBLBWK', '.KDBBBBGHBBBBDK.', '..KDBBDGHDBBDK..',
    '...KDDDGHDDDK...', '..KDBBDGHDBBDK..', '.KDLBBDGHDBBLDK.', '.KWBBBDGHDBBBWK.',
    '.KDBBDKGHKDBBDK.', '..KDWDKGHKDWDK..', '...KKK.KK.KKK...', '................',
  ] },
  hut: { pal: { K: '#08060c', E: '#9ba3ca', M: '#59606e', D: '#282834', W: '#e5edfa', Y: '#ffc61c', O: '#a87c00' }, z: [
    '................', '.......KK.......', '.....KKEEKK.....', '...KKEEMMEEKK...',
    '.KKEEMMWYMMEEKK.', 'KEEMMMMYOYYYYYEK', '.KKDMMMMMMMMDYK.', '...KKDMMMMDKKYK.',
    '...KKKKDDKKKKYK.', '...KMMDDDDDDKYK.', '...KMDDDDDDDKYYK', '...KEEEEEEEEKYOK',
    '....KKKKKKKKKOOK', '.............KK.', '................', '................',
  ] },
  wolke: { pal: { K: '#1a1a2e', W: '#ffffff', G: '#d2d2db', S: '#9aa3b6' }, z: [
    '................', '................', '................', '.....KKK........',
    '....KWWWK.KK....', '...KWWWWWKWWK...', '..KWWWWWWWWWGK..', '.KKWWWWWWWWWWGK.',
    'KWWKWWWWWWWWGGK.', 'KWWWWWWWWWWWWGGK', 'KWWWWWWWWWWWGGSK', 'KGWWWGGWWWWGGGSK',
    '.KGGGGGGGGGGGSK.', '..KSSSSSSSSSSK..', '...KKKKKKKKKK...', '................',
  ] },
  zahnrad: { pal: { K: '#12101f', W: '#ffffff', L: '#e6e6e6', M: '#a5b0c0', D: '#59606e' }, z: [
    '......KKKK......', '..KK..KLLK..KK..', '.KLLKKLLLMKKMDK.', '.KLWLLLLLMMMMDK.',
    '..KLLLLMMMMMDK..', '..KLLMKKKKMMDK..', 'KKKLLK....KMDKKK', 'KLLLLK....KMMMDK',
    'KLLMMK....KMDDDK', 'KKKMMK....KDDKKK', '..KMMMKKKKDDDK..', '..KMMMMMMDDDDK..',
    '.KMMMMMMDDDDDDK.', '.KMDKKMDDDKKDDK.', '..KK..KDDK..KK..', '......KKKK......',
  ] },
  taube: { pal: { K: '#1a1a2e', W: '#ffffff', L: '#e5edfa', G: '#a5b0c0', Y: '#f9ac20', O: '#80bf59', N: '#167927' }, z: [
    '.............KK.', '...........KKWLK', '.........KKWWLGK', '........KWWLLLGK',
    '..KKK..KWWLLLGK.', '.KWWWK.KWLLLGGK.', 'KWWKWLKWLLLGGK..', 'YKWWLLKWLLGGK...',
    'YYKWLLLKLGGKKK..', '.KKWLLLLKKKLLLKK', '.N.KWLLLLLLLLLGK', 'NON.KGLLLLLLGGK.',
    '.ONO.KKGGGGGKGGK', '..N...KKKKKK.KKK', '................', '................',
  ] },
  katze: { pal: { K: '#27180c', L: '#f4ae64', O: '#ff9b3a', D: '#aa5300', P: '#e58092', W: '#ffffff', G: '#20ac37' }, z: [
    '.KK..........KK.', '.KLK........KOK.', '.KLPK......KPDK.', '.KLPPKKKKKKPPDK.',
    'KLLOOODOODOOOODK', 'KLOOOOODDOOOOODK', 'KLOOOOOOOOOOOODK', 'KLOGKOOOOOOKGODK',
    'KOOGKOOOOOOKGODK', 'KOOOOOOPPOOOOODK', 'KWWOOOOKKOOOOWWK', 'KOOWWOKOOKOWWODK',
    '.KOOOOOOOOOOODK.', '..KDOOOOOOOODK..', '...KKDDDDDDKK...', '.....KKKKKK.....',
  ] },
  schloss: { pal: { K: '#1f0f04', Y: '#fad54a', G: '#f9ac20', B: '#ad6100', S: '#e6e6e6', M: '#808898', W: '#ffffff' }, z: [
    '....KKKKKKKK....', '...KSWSSSSSMK...', '..KSSKKKKKKSMK..', '..KSSK....KSMK..',
    '..KSSK....KSMK..', '..KSMK....KSMK..', '.KKKKKKKKKKKKKK.', '.KYYYYYYYYYYYGK.',
    '.KYWYYYYYYYYGBK.', '.KYYYYYKKYYYGBK.', '.KYYYYKKKKGGGBK.', '.KYYYYYKKGGGGBK.',
    '.KGYYYYKKGGGGBK.', '.KGGGGGGGGGGBBK.', '.KBBBBBBBBBBBBK.', '.KKKKKKKKKKKKKK.',
  ] },
  sonnenbrille: { pal: { K: '#27180c', Y: '#fad54a', L: '#fff196', O: '#f9ac20', B: '#405f8c', W: '#ffffff' }, z: [
    '.....KKKKKK.....', '...KKLLYYYYKK...', '..KLWLYYYYYYOK..', '.KLLYYYYYYYYYOK.',
    '.KLYYYYYYYYYYOK.', 'KKKKKKKKKKKKKKKK', 'KKBBKKKYYKBBKKKK', 'KKBKKKKYYKBKKKKK',
    'KYKKKKYYYYKKKKOK', 'KYYYYYYYYYYYYYOK', 'KYYKYYYYYYYYKYOK', '.KYYKWWWWWWKYOK.',
    '.KOYYKKKKKKYYOK.', '..KOYYYYYYYYOK..', '...KKOOOOOOKK...', '.....KKKKKK.....',
  ] },
  fluegel: { pal: { K: '#332300', W: '#ffffff', L: '#fff196', Y: '#fad54a', G: '#f9ac20', B: '#ad6100' }, z: [
    '..........KKKK..', '.......KKKLLLLKK', '.....KKLLLYYYYK.', '....KLWYYYYGGK..',
    '...KLYYYGGKKKKK.', '..KLYYGKKKLLYYYK', '..KLYGKLLYYYGGK.', '.KLYGKLYYGGKKK..',
    '.KLYGKYYGKKKKKK.', '.KLYKLYGKLYYYYGK', 'KLYGKYGKLYYGGKK.', 'KLYGKYGKYGGKK...',
    'KLYYKGKYGKK.....', 'KLYYGKKGKK......', '.KGGGBBK........', '..KKKKK.........',
  ] },
  zielscheibe: { pal: { K: '#270d0c', R: '#ef2929', L: '#ff6666', D: '#8f0000', W: '#ffffff', G: '#d2d2db', A: '#6e4421', F: '#fad54a' }, z: [
    '......KKKK..KFK.', '....KKLRRRKKFFFK', '..KKLRRWWRRRAKKK', '..KRRWWWWWWAKK..',
    '.KLRWWWRRWAKRRK.', '.KRWWRRRRAKWWRK.', 'KLRWWRRWAKRWWRDK', 'KRWWRRWRRWRRGGDK',
    'KRWWRRWRRWRRGGDK', 'KRRWWRRWWRRGGDDK', '.KRWWRRRRRRGGDK.', '.KRRWWWRRGGGDDK.',
    '..KRRWWGGGGDDK..', '..KKRRRGGDDDKK..', '....KKDDDDKK....', '......KKKK......',
  ] },
  bueffel: { pal: { K: '#141414', G: '#59606e', L: '#9aa3b6', D: '#3e3e51', H: '#ebdcc1', N: '#a89370', W: '#ffffff' }, z: [
    'K..............K', 'KK............KK', 'KHK..........KNK', 'KHHK........KNNK',
    '.KHHKK....KKNNK.', '..KHHHKKKKHNNK..', '...KKHHHHNNKK...', 'KKKKLGGGGGGGDKKK',
    'KLGKLGGGGGGGDKDK', '.KKKLWGGGGWGDKK.', '...KLKGGGGKGDK..', '...KLGGGGGGDK...',
    '...KLLLLLLLGK...', '...KLKLLLLKGK...', '...KGLLLLLGDK...', '....KKKKKKKK....',
  ] },
  hund: { pal: { K: '#27180c', D: '#6e4421', B: '#ca874e', L: '#f4ae64', C: '#f7e0b5', T: '#fe6794', W: '#ffffff' }, z: [
    '....KKKKKKKK....', '..KKLLLLBBBBKK..', '.KDKLWLBBBBBKDK.', 'KDDKLLLBBBBBKDDK',
    'KDDKLLBBBBBBKDDK', 'KDDKLWKBBWKBKDDK', 'KDDKLKKBBKKBKDDK', 'KDDKBBBBBBBBKDDK',
    'KDDKBCCKKCCBKDDK', 'KDDKCCKKKKCCKDDK', '.KDKCCCKKCCCKDK.', '.KKKCCKCCKCCKKK.',
    '...KCCKTTKCCK...', '....KCKTTKCK....', '.....KKTTKK.....', '......KKKK......',
  ] },
  neumond: { pal: { K: '#08060c', M: '#59606e', D: '#3e3e51', S: '#282834', C: '#f9ecb3', Y: '#e0c085' }, z: [
    '......KKKK......', '....KKMMDCKK....', '..KKMMMDDDDCKK..', '..KMMMDDDDDDCK..',
    '.KMMMSSDDDDDCCK.', '.KMMSSMDDSDDDCK.', 'KMMDDMDDDDMDDCCK', 'KMDDDDDDDDDDDCCK',
    'KDDDDDDDDDDDSCCK', 'KDDDDDDDSSDSSCCK', '.KDDDDDSSMSSSCK.', '.KDDDDDDMSSSCCK.',
    '..KDDDDDSSSSCK..', '..KKDDDSSSSCKK..', '....KKSSSCKK....', '......KKKK......',
  ] },
  arm: { pal: { K: '#311402', Y: '#ffc61c', L: '#fbe181', O: '#c68206', W: '#ffffff' }, z: [
    '.....KKKKKK.....', '....KLLLLYYKK...', '...KLWLLYYYYOK..', '...KKKKKKYYYOK..',
    '...KLLYYKYYYOOK.', '...KKKKKKYYYYOK.', '....KLYYKYYYYOK.', '.....KKKKLYYYOK.',
    '..KKKK..KLYYYOK.', '.KLLLLK.KLYYOOK.', 'KLLWLYYKKLYYOOK.', 'KLYYYYYYKYYYOOK.',
    'KYYYYYYYYYYYOOK.', 'KOYYYYYYYYYOOK..', 'KOOOOOOOOOOOK...', '.KKKKKKKKKKKK...',
  ] },
  geodreieck: { pal: { K: '#27180c', Y: '#fbe181', G: '#ffb91a', B: '#c68206', T: '#6e4421', W: '#ffffff' }, z: [
    'KK..............', 'KWK.............', 'KYYK............', 'KTYYK...........',
    'KYYYYK..........', 'KTYKYYK.........', 'KYYKKYYK........', 'KTYK.KYYK.......',
    'KYYK..KYYK......', 'KTYK...KYYK.....', 'KYYK....KYYK....', 'KTYKKKKKKKYYK...',
    'KYYGGGGGGGGGGK..', 'KGGTGTGTGTGTGGK.', 'KBBBBBBBBBBBBBBK', 'KKKKKKKKKKKKKKKK',
  ] },
  feder: { pal: { K: '#27180c', L: '#fff8e8', Y: '#e0c085', B: '#ca874e', D: '#6e4421', Q: '#fff8e8' }, z: [
    '............KKK.', '..........KKLLK.', '.........KLLLYK.', '........KLLLQBK.',
    '........KLLQYBK.', '......KLLYQYBK..', '.....KLLYQYBBK..', '....KLLYQYBK....',
    '...KLYYQYBBDK...', '...KLYQYBBDK....', '..KYYQBBDDK.....', '..KYQBDDKK......',
    '.KKQKKKK........', '.KQK............', 'KQK.............', 'KK..............',
  ] },
  kaefer: { pal: { K: '#0a1a04', G: '#20ac37', L: '#4ceb70', D: '#29663f', T: '#07aec5', H: '#1a4128', W: '#ffffff' }, z: [
    '..K..........K..', '...K........K...', '....K.KKKK.K....', '.....KHWHHK.....',
    '.K..KKKKKKKK..K.', '..KKKLLGGGDKKK..', '...KKKKKKKKKK...', '...KLWLKKGGDK...',
    '...KLLGKKLGDK...', '.KKKLGGKKGGDKKK.', 'K..KGGTKKGTDK..K', '...KGTGKKTGDK...',
    '..KKGGGKKGDDKK..', '.K..KGGKKDDK..K.', 'K....KDKKDK....K', '......KKKK......',
  ] },
  raute_blau: { pal: { K: '#170b28', B: '#6d9bf8', L: '#68c6fd', D: '#02398c', C: '#bddcef', W: '#ffffff' }, z: [
    '.......KK.......', '......KLBK......', '.....KLLBBK.....', '....KLLCCBBK....',
    '...KLLCCCCBBK...', '..KLLLLCCBBBBK..', '.KLLCLLLBBBCBBK.', 'KLLCCCLWWBCCCBBK',
    'KBBCCCBWWDCCCDDK', '.KBBCBBBDDDCDDK.', '..KBBBBCCDDDDK..', '...KBBCCCCDDK...',
    '....KBBCCDDK....', '.....KBBDDK.....', '......KBDK......', '.......KK.......',
  ] },
  radioaktiv: { pal: { K: '#1f0f04', Y: '#fad54a', L: '#fff196', O: '#f9ac20', W: '#ffffff' }, z: [
    '......KKKK......', '....KKLYYYKK....', '..KKLWYYYYYYKK..', '..KLLYYYYYYYYK..',
    '.KLLKKYYYYKKYYK.', '.KLKKKKYYKKKKYK.', 'KLYKKKKYYKKKKYYK', 'KYKKKKYKKYKKKKYK',
    'KYYYYYYKKYYYYYOK', 'KYYYYYYYYYYYYOOK', '.KYYYYYKKYYYOOK.', '.KYYYYKKKKYOOOK.',
    '..KYYKKKKKKOOK..', '..KKYYYKKYOOKK..', '....KKYYOOKK....', '......KKKK......',
  ] },
  buch: { pal: { K: '#170b28', B: '#4580f6', D: '#02398c', L: '#6d9bf8', G: '#fad54a', O: '#a87c00', P: '#fff8e8', Q: '#c5b7a0' }, z: [
    '.KKKKKKKKKKKKK..', 'KBDLLLLLLLLLLK..', 'KBDLBBBBBBBBBKK.', 'KBDLBBBBBBBBBKPK',
    'KBDLBKKKKKKKBKPK', 'KBDLBKGGGGGKBKPK', 'KBDLBKGOOOGKBKPK', 'KBDLBKGGGGOKBKPK',
    'KBDLBKKKKKKKBKPK', 'KBDLBBBBBBBBBKPK', 'KBDBBBBBBBBBBKPK', 'KBDBBBBBBBBBBKPK',
    'KBDBBBBBBBBBDKPK', 'KBDDDDDDDDDDDKQK', 'KKPPPPPPPPPPPPQK', '.KKKKKKKKKKKKKK.',
  ] },
  halt: { pal: { K: '#2a0404', R: '#f03232', L: '#ff6666', D: '#8f0000', W: '#ffffff', G: '#d2d2db' }, z: [
    '.....KKKKKK.....', '...KKLLLRRRKK...', '..KLLRRRRRRRRK..', '.KLLRRRRRRRRRDK.',
    '.KLRRRRRRRRRRDK.', 'KLRRRRRRRRRRRRDK', 'KLRWWWWWWWWWWRDK', 'KRRWWWWWWWWWWRDK',
    'KRRWWWWWWWWWWRDK', 'KRRGGGGGGGGGGRDK', 'KRRRRRRRRRRRRDDK', '.KRRRRRRRRRRRDK.',
    '.KRRRRRRRRRRDDK.', '..KDRRRRRRRDDK..', '...KKDDDDDDKK...', '.....KKKKKK.....',
  ] },
  klee: { pal: { K: '#0f2412', L: '#75f091', G: '#20ac37', D: '#167927', S: '#20ac37' }, z: [
    '.....KK.KK......', '....KLLKLLK.....', '...KLGGLGGDK....', '..KKLGGGGGDKK...',
    '.KLLKLGGGDKLLK..', 'KLGGLKLGDKLGGDK.', 'KLGGGGKDKGGGGDK.', '.KLGGGDDDGGGDK..',
    'KLGGGGKDKSGGGDK.', 'KLGGDKLGDKSGGDK.', '.KLDKLGGGDKSDK..', '..KKLGGGGGDKSK..',
    '...KLGGGGGDKSK..', '....KLDKLDKKSK..', '.....KK.KK..KSK.', '.............K..',
  ] },
  ninja: { pal: { K: '#08060c', N: '#282834', H: '#3e3e51', S: '#e0c085', T: '#c7855b', R: '#f03232', D: '#8b0d0d', W: '#ffffff' }, z: [
    '...KKKKKK.......', '.KKHHHHNNKK.....', '.KHHHNNNNNK.....', 'KHHNNNNNNNNK.KK.',
    'KRRRRRRRRRRRKRRK', 'KRRRRRRRRRRRRRDK', 'KDDDDDDDDDDRRKK.', 'KNSSSSSSSSNKRDK.',
    'KNSWKSSWKSNKKRDK', 'KNSKKSSKKSNK.KDK', 'KNTTTTTTTTNK..KK', 'KHNNNNNNNNNK....',
    'KHNNNNNNNNNK....', '.KNNNNNNNNK.....', '.KKNNNNNNKK.....', '...KKKKKK.......',
  ] },
  haende: { pal: { K: '#141414', B: '#4580f6', N: '#02398c', R: '#e92f38', D: '#8b0d0d', S: '#e0c085', T: '#ca874e', L: '#f7e0b5' }, z: [
    '................', '................', '.....KKK........', '....KLLSK.KKKKKK',
    'KKKKLSSSKKLLLRRK', 'KBBBSSSKLLSSSRRK', 'KBBBSSKSSSSSTRRK', 'KBBBSKKKKKKSTRRK',
    'KNNNKLLLLLTKTDDK', 'KNNNKSSSSSTKTDDK', 'KNNNKKKKKKKSTKKK', 'KKKKKLLLLLTTK...',
    '....KSSSSSTK....', '....KKKKKKK.....', '................', '................',
  ] },
  klavier: { pal: { K: '#08060c', N: '#282834', H: '#59606e', W: '#ffffff', S: '#d2d2db', G: '#808898' }, z: [
    '................', 'KKKKKKKKKKKKKKKK', 'KHHHHHHHHHHHHHNK', 'KHNNNNNNNNNNNNNK',
    'KKKKKKKKKKKKKKKK', 'KWKWKWSWKWKWKWSK', 'KWKWKWSWKWKWKWSK', 'KWKWKWSWKWKWKWSK',
    'KWKWKWSWKWKWKWSK', 'KWKWKWSWKWKWKWSK', 'KWSWSWSWSWSWSWSK', 'KWSWSWSWSWSWSWSK',
    'KWSWSWSWSWSWSWSK', 'KGSGSGSGSGSGSGSK', 'KKKKKKKKKKKKKKKK', '................',
  ] },
  stuhl: { pal: { K: '#27180c', L: '#f4ae64', M: '#ca874e', D: '#7d3911' }, z: [
    '.......KKKKKKK..', '......KLLLLLLMK.', '......KMMMMMMDK.', '......KKKKKKKKK.',
    '......KLK...KMK.', '......KLKKKKKMK.', '......KLLLLLLMK.', '......KMMMMMMDK.',
    '....KKKKKKKKKMK.', '...KLLLLLLLLLKK.', '..KLMMMMMMMMLDK.', '.KLMMMMMMMMMDDK.',
    '.KDDDDDDDDDDDKK.', '.KMKKKKKKKKKMKDK', '.KMK.....KMK.KDK', '.KKK.....KKK..K.',
  ] },
  zombie: { pal: { K: '#0f2412', L: '#80bf59', G: '#80bf59', D: '#167927', H: '#4b1021', J: '#784437', W: '#fffbd2' }, z: [
    '...K.KK.K.KK....', '..KHKHHKHKHHKK..', '.KHJJHHHJJHHHHK.', '.KHJHHHHHHHHHHK.',
    'KHHGGHHHGGHHGHHK', 'KHGLLGGGGGGGGDHK', 'KGLLLGGGGGGGGGDK', 'KGLDDDGGGDDDGGDK',
    'KGLDKDGGGDKDGGDK', 'KGGDDDGGGDDDGGDK', 'KGGGGGGGGGGGGGDK', 'KGGGGKKKGGGGGDDK',
    '.KGGKWKWKKKGGDK.', '.KDGGGGGGGKKDDK.', '..KKDDDDDDDDKK..', '....KKKKKKKK....',
  ] },
  ankh: { pal: { K: '#332300', L: '#f0f075', G: '#ffc61c', O: '#c68206', W: '#ffffff' }, z: [
    '.....KKKKKK.....', '....KLLLLGGK....', '...KLLKKKKGOK...', '...KLGK..KGOK...',
    '...KLGK..KGOK...', '...KLGK..KGOK...', '...KLGK..KGOK...', '....KLGKKGOK....',
    '.KKKKLGGGGOKKKK.', 'KLLLLLLGGGGGGGOK', 'KGGGGGGGGGGGOOOK', '.KKKKKLGGOKKKKK.',
    '.....KLGGOK.....', '.....KLGGOK.....', '....KLLGGOOK....', '....KKKKKKKK....',
  ] },
  zahn: { pal: { K: '#1a1a2e', W: '#ffffff', L: '#e5edfa', M: '#d2d2db', D: '#808898' }, z: [
    '..KKKKK..KKKKK..', '.KWWWWWKKWWWWMK.', 'KWWLLLLLLLLLLMMK', 'KWLLLLLLLLLLLMDK',
    'KWLLLLLLLLLLLMDK', 'KLLLLLLLLLLLMMDK', 'KLLLLLLLLLLLMMDK', 'KLLLLLLLLLLMMMDK',
    '.KLLLLLLLLLMMDK.', '.KLLLLLLLLMMMDK.', '.KLLLMKKKKMMMDK.', '.KLLMK....KMDDK.',
    '.KLLMK....KMDK..', '..KLMK....KMDK..', '..KLK......KDK..', '...K.......KK...',
  ] },
  dna: { pal: { K: '#170b28', Q: '#f8b4df', P: '#c80480', C: '#7bbeea', B: '#4580f6', Y: '#fad54a', G: '#4bcd7c' }, z: [
    'KQPKKKKKKKKKCBK.', '.KQPYYYGGGGCBK..', '..KQPKKKKKCBK...', '...KKQPKCBKK....',
    '....KKCQPKK.....', '..KKCBKKKQPKK...', '.KCBYYYGGGGQPK..', '.KCBK.....KQPK..',
    '.KCBK.....KQPK..', '.KCBYYYGGGGQPK..', '..KKCBKKKQPKK...', '....KKCBPKK.....',
    '...KKQPKCBKK....', '..KQPKKKKKCBK...', '.KQPYYYGGGGCBK..', 'KQPKKKKKKKKKCBK.',
  ] },
  muenze: { pal: { K: '#332300', W: '#ffffff', L: '#fbe181', Y: '#ffc61c', O: '#c68206' }, z: [
    '....KKKKKKKK....', '...KLLLLLLLYK...', '..KLWLOOOOYYYK..', '.KLLOOYYYYYYYYK.',
    'KLLOYYYYYYYYYYYK', 'KLLOYYYLYYYYYYOK', 'KLOYYYLLLYYYYLOK', 'KLOYLLLLLLLYYLOK',
    'KLOYYLLLLLOOYLOK', 'KLOYYLLOLLOYYLOK', 'KLYYYLOOYLOYLOOK', 'KYYYYYOYYYOYLOOK',
    '.KYYYYYYYYLLOOK.', '..KYYYLLLLOOOK..', '...KYOOOOOOOK...', '....KKKKKKKK....',
  ] },
  galaxie: { pal: { K: '#12101f', N: '#1a0a3a', M: '#401a66', V: '#9544d5', L: '#ac87de', P: '#d9c0ec', W: '#ffffff' }, z: [
    '....KKKMMKKK....', '...KMMNNNNMMK...', '..KMNNNNNNWNMK..', '.KMNLLLVVVVVNMK.',
    'KMNLLLVNNNNNNNMK', 'KMVLLVNNNNNWNNMK', 'KNVLLNPPPPLVNNNK', 'MNVLLPPWWPPLVNNM',
    'MNNVLPPWWPPLLVNM', 'KNNNVLPPPPNLLVNK', 'KMNWNNNNNNVLLVMK', 'KMNNNNNNNVLLLNMK',
    '.KMNVVVVVLLLNMK.', '..KMNNWNNNNNMK..', '...KMMNNNNMMK...', '....KKKMMKKK....',
  ] },
  funke: { mono: true, z: [
    '.......##.......', '.......##.......', '......+##+......', '......####......',
    '.....+####+.....', '....+######+....', '..++########++..', '################',
    '################', '..++########++..', '....+######+....', '.....+####+.....',
    '......####......', '......+##+......', '.......##.......', '.......##.......',
  ] },
  drachenkopf: { pal: { K: '#08060c', N: '#282834', H: '#3e3e51', G: '#59606e', S: '#d2d2db', R: '#f03232', D: '#8b0d0d', W: '#ffffff' }, z: [
    '..........K..K..', '.........KSK.KSK', '........KSK..KSK', '.....KKKKSKKKKK.',
    '...KKHHHNNKKNNK.', '..KHHGHNNNNNNNNK', '.KHHNNNNNNNNNNNK', 'KHNNKRRKNNNNNNNK',
    'KNNNKRWKNNNNNNK.', 'KNNNNNNNNNNNNK..', 'KNKNNNNNNNNNNK..', 'KSKSKNNNNNNNK...',
    'KDSDSKNNNNNNK...', '.KKKKKKKKNNK....', '...........KK...', '................',
  ] },
};

// Emoji → Abzeichen-Sprite. Vorrang vor PP_PX_ZEICHEN (PxIcon).
const PP_PX_ICONS = {
  '🔥': 'ab_flamme', '🛡️': 'ab_schild', '🛡': 'ab_schild', '❄️': 'ab_eis', '❄': 'ab_eis', '⚡': 'ab_blitz',
  '🗿': 'ab_moai', '🚫': 'ab_verbot', '🪨': 'ab_fels', '🩸': 'ab_blut', '☠️': 'ab_schaedel_gift', '☠': 'ab_schaedel_gift',
  '💀': 'ab_schaedel', '🤐': 'ab_mund_zu', '🔇': 'ab_stumm', '🔕': 'ab_glocke_aus', '😱': 'ab_schreck', '😡': 'ab_wut_gesicht',
  '🧿': 'ab_nazar', '🕯️': 'ab_kerze', '🕯': 'ab_kerze', '⏳': 'ab_sanduhr', '⛓️': 'ab_kette', '⛓': 'ab_kette',
  '👁️': 'ab_auge', '👁': 'ab_auge', '🌫️': 'ab_nebel', '🌫': 'ab_nebel', '⚑': 'ab_flagge', '🫧': 'ab_blasen',
  '🌿': 'ab_zweig', '👻': 'ab_geist', '🌊': 'ab_welle', '💖': 'ab_herz', '💘': 'ab_herz_rosa', '💕': 'ab_herz_rosa',
  '🎵': 'ab_note', '✨': 'ab_glanz', '🦋': 'ab_falter', '🎓': 'ab_hut', '☁️': 'ab_wolke', '☁': 'ab_wolke',
  '⚙️': 'ab_zahnrad', '⚙': 'ab_zahnrad', '🕊️': 'ab_taube', '🕊': 'ab_taube', '🐈': 'ab_katze', '🔒': 'ab_schloss',
  '😎': 'ab_sonnenbrille', '🪽': 'ab_fluegel', '🎯': 'ab_zielscheibe', '🐃': 'ab_bueffel', '🐕': 'ab_hund', '🌑': 'ab_neumond',
  '💪': 'ab_arm', '📐': 'ab_geodreieck', '🪶': 'ab_feder', '🪲': 'ab_kaefer', '💠': 'ab_raute_blau', '☢️': 'ab_radioaktiv',
  '☢': 'ab_radioaktiv', '📘': 'ab_buch', '⛔': 'ab_halt', '🍀': 'ab_klee', '🥷': 'ab_ninja', '🤝': 'ab_haende',
  '🎹': 'ab_klavier', '🪑': 'ab_stuhl', '🧟': 'ab_zombie', '☥': 'ab_ankh', '🦷': 'ab_zahn', '🧬': 'ab_dna',
  '🪙': 'ab_muenze', '🌌': 'ab_galaxie', '✦': 'ab_funke',
  // Eigenes Zeichen (Privatbereich, keine Unicode-Entsprechung): schwarzer Drachenkopf (Black-Thorn Dragon, Zauber-Immunität). Dasselbe Raster steht in scripts/pixel-emoji/handarbeit.json.
  '\uE900': 'ab_drachenkopf',
};
for (const [n, s] of Object.entries(PP_PX_ABZEICHEN_SPRITES)) PP_PX_SPRITES['ab_' + n] = s;
// Die Animationen (Pixelierer, PxZeichen) bekommen die neuen Zeichen mit,
// wo sie noch keines hatten — bestehende Zuordnungen bleiben.
for (const [z, name] of Object.entries(PP_PX_ICONS)) if (!PP_PX_ZEICHEN[z]) PP_PX_ZEICHEN[z] = name;

/**
 * Scale2x (EPX): verdoppelt ein Zeichenraster und rundet Diagonalen ab,
 * ohne den Pixel-Charakter zu verlieren — fuer grosse Darstellungen,
 * damit ein 9×11-Sprite bei 90 px nicht aus 10-px-Kloetzen besteht.
 */
function _ppScale2x(z) {
  const h = z.length, w = Math.max(...z.map(r => r.length));
  const at = (x, y) => (y < 0 || y >= h || x < 0 || x >= w) ? '.' : (z[y][x] || '.');
  const out = Array.from({ length: h * 2 }, () => []);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if (C === A && C !== D && A !== B) e0 = A;
    if (A === B && A !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== A) e2 = C;
    if (B === D && B !== A && D !== C) e3 = D;
    out[2 * y][2 * x] = e0; out[2 * y][2 * x + 1] = e1;
    out[2 * y + 1][2 * x] = e2; out[2 * y + 1][2 * x + 1] = e3;
  }
  return out.map(r => r.join(''));
}
function _ppSpriteRaster(s, stufe) {
  let z = s.z;
  for (let i = 0; i < stufe; i++) z = _ppScale2x(z);
  return z;
}
/** Stufe fuer eine Darstellungsgroesse (px): ~3 px pro Sprite-Pixel anstreben. */
function ppPxSpriteStufe(name, groessePx) {
  const s = PP_PX_SPRITES[name];
  if (!s || !(groessePx > 0)) return 0;
  const n = Math.max(s.z.length, ...s.z.map(r => r.length));
  const proPixel = groessePx / n;
  return proPixel > 9 ? 2 : proPixel > 4.5 ? 1 : 0;
}

function ppPxSpriteUrl(name, stufe = 0) {
  const s = PP_PX_SPRITES[name];
  if (!s) return '';
  const z = _ppSpriteRaster(s, stufe);
  const h = z.length, w = Math.max(...z.map(r => r.length));
  return ppPxBild('spr:' + name + ':' + stufe, w, h, (setze) => {
    z.forEach((r, y) => [...r].forEach((c, x) => {
      if (s.mono) {
        if (c === '#') setze(x, y, [255, 255, 255, 1]);
        else if (c === '+') setze(x, y, [255, 255, 255, 0.5]);
      } else if (s.pal[c]) setze(x, y, ppFarbe(s.pal[c]));
    }));
  }, stufe ? 2 : 4);
}

/**
 * Emoji/Glyphe als Pixel-Sprite. Groesse 1em (erbt `font-size` wie die
 * Glyphe vorher). Unbekannte Zeichen bleiben Text.
 */
function PxZeichen({ z, groesse, einfarbig, variante }) {
  // `einfarbig`: die einfarbige Fassung (folgt `color`, z. B. hellblaue
  // Betaeubungsblitze); `variante`: eine eigene Palette (`schwarz`).
  const basis = PP_PX_ZEICHEN[z];
  const name = basis && einfarbig && PP_PX_SPRITES[basis + '_mono'] ? basis + '_mono'
    : basis && variante && PP_PX_SPRITES[basis + '_' + variante] ? basis + '_' + variante : basis;
  const s = name ? PP_PX_SPRITES[name] : null;
  const url = s ? ppPxSpriteUrl(name) : '';
  if (!url) return z == null ? null : String(z);
  const h = s.z.length, w = Math.max(...s.z.map(r => r.length));
  const g = groesse || '1em';
  const breite = `calc(${g} * ${(w / Math.max(w, h)).toFixed(3)})`;
  const hoehe = `calc(${g} * ${(h / Math.max(w, h)).toFixed(3)})`;
  if (!s.mono) {
    return <img src={url} alt="" draggable={false} className="pp-px"
      style={{ width: breite, height: hoehe, display: 'inline-block', verticalAlign: 'middle' }} />;
  }
  const m = `url(${url}) center / 100% 100% no-repeat`;
  return <span className="pp-px" style={{
    width: breite, height: hoehe, display: 'inline-block', verticalAlign: 'middle',
    background: 'currentColor', WebkitMask: m, mask: m,
  }} />;
}

// ═══════════════════════════════════════════════════════════════════
//  ★ v1448 — PAKET 3: STATUS-, BUFF- UND DEBUFF-ABZEICHEN
//  (Als Vorgabe 27.9.: „Was jetzt noch fehlt, sind Icons/Badges
//   (Status, Buffs, Debuffs …). Kannst du die auch durch
//   Pixel-Grafiken ersetzen?")
//
//  Zwei Teile:
//    PxIcon            Zeichen eines Abzeichens → handgezeichnetes Sprite
//                      (PP_PX_ICONS vor PP_PX_ZEICHEN); ohne eigenes
//                      Sprite das automatisch pixelierte Emoji; sonst Text.
//                      Die Groesse setzt CSS (`.pp-px-icon`, style.css).
//    ppPxPlaketteUrl   die runde Plakette dahinter: Kontur, Rand mit
//                      Lichtkante, Flaeche (gedithert, wenn Verlauf) mit
//                      Glanzpunkt und Schatten. Farben kommen aus
//                      style.css (`PP_PX_KLASSEN.plaketten`).
// ═══════════════════════════════════════════════════════════════════
function _ppIconSprite(z) {
  const k = String(z).trim();
  return PP_PX_ICONS[k] || PP_PX_ICONS[k.replace(/️/g, '')] || PP_PX_ZEICHEN[k] || null;
}

function PxIcon({ z }) {
  if (z == null || z === '') return null;
  const k = String(z).trim();
  const name = _ppIconSprite(k);
  const s = name ? PP_PX_SPRITES[name] : null;
  if (s && s.mono) {
    const url = ppPxSpriteUrl(name);
    if (url) {
      const m = `url(${url}) center / contain no-repeat`;
      return <span className="pp-px pp-px-icon" aria-hidden="true"
        style={{ background: 'currentColor', WebkitMask: m, mask: m }} />;
    }
  }
  const url = s ? ppPxSpriteUrl(name)
    : PP_EMOJI_MUSTER.test(k) ? ppPxEmojiUrl(k, 24) : '';
  if (!url) return k;
  return <img src={url} alt="" draggable={false} className="pp-px pp-px-icon" />;
}

/** Halbtransparente Farbe auf dunklen Grund rechnen — Pixelart ist deckend. */
const PP_PX_PLAKETTE_GRUND = [22, 16, 28];
function _ppAufGrund(f) {
  const a = f[3] == null ? 1 : f[3];
  return [0, 1, 2].map(i => PP_PX_PLAKETTE_GRUND[i] * (1 - a) + f[i] * a).concat([1]);
}

/** Farbe eines Verlaufs an Stelle (px, py) ∈ [0,1]², zwischen den Stopps gedithert. */
function _ppVerlaufBei(v, px, py, x, y) {
  let t;
  if (v.linear) {
    const wr = (v.winkel || 0) * Math.PI / 180, sn = Math.sin(wr), cs = Math.cos(wr);
    t = 0.5 + ((px - 0.5) * sn - (py - 0.5) * cs) / ((Math.abs(sn) + Math.abs(cs)) || 1);
  } else {
    const rk = Math.hypot(Math.max(v.cx, 1 - v.cx), Math.max(v.cy, 1 - v.cy));
    t = Math.hypot(px - v.cx, py - v.cy) / (v.kreis ? rk : Math.SQRT2 * Math.max(v.cx, 1 - v.cx));
  }
  const S = v.stopps;
  if (t <= S[0].p) return S[0].f;
  if (t >= S[S.length - 1].p) return S[S.length - 1].f;
  let i = 1; while (i < S.length - 1 && S[i].p < t) i++;
  const a = S[i - 1], b = S[i];
  return (b.p > a.p ? (t - a.p) / (b.p - a.p) : 1) > ppBayer(x, y) ? b.f : a.f;
}

/**
 * Runde Pixel-Plakette im 21er-Raster (v1449, vorher 12 — Als Befund
 * 27.9.: „sehen noch sehr grob aus"): 1 Pixel dunkle Kontur, 2 Pixel Rand
 * mit Lichtkante oben links und Schattenkante unten rechts, Flaeche aus
 * Farbe oder Verlauf, darauf ein Glanzbogen oben links und ein
 * geditherter Schatten unten rechts. Ein Symbol mit 16 Pixeln fuellt 76 %
 * der Plakette — dann sind die Pixel beider gleich gross.
 */
const PP_PX_PLAKETTE_N = 21;
function ppPxPlaketteUrl(flaeche, rand) {
  const N = PP_PX_PLAKETTE_N, M = N / 2;
  const v = /gradient/.test(flaeche || '') ? ppVerlaufLesen(flaeche) : null;
  const voll = v ? null : _ppAufGrund(ppFarbe(flaeche));
  const r = ppFarbe(rand);
  const randF = _ppAufGrund([r[0], r[1], r[2], Math.max(r[3], 0.85)]);
  const randHell = _ppMisch(randF, [255, 255, 255], 0.45);
  const randDunkel = _ppMisch(randF, [0, 0, 0], 0.3);
  const kontur = [14, 9, 18, 1];
  return ppPxBild('pl' + N + ':' + flaeche + '|' + rand, N, N, (setze) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - M, dy = y + 0.5 - M;
      const d = Math.hypot(dx, dy);
      if (d > M) continue;
      if (d > M - 1) { setze(x, y, kontur); continue; }
      const diag = (dx + dy) / (d || 1);                  // −√2 oben links … +√2 unten rechts
      if (d > M - 3) { setze(x, y, diag < -0.7 ? randHell : diag > 0.9 ? randDunkel : randF); continue; }
      let f = v ? _ppAufGrund(_ppVerlaufBei(v, (x + 0.5) / N, (y + 0.5) / N, x, y)) : voll;
      if (d > M - 5.2 && d <= M - 3.6 && diag < -0.95) f = _ppMisch(f, [255, 255, 255], 0.3);
      else if (diag > 0.5 && d > M - 6 && ppBayer(x, y) < (d - (M - 6)) / 3) f = _ppMisch(f, [0, 0, 0], 0.28);
      setze(x, y, f);
    }
  });
}

/** Pixel-Schraegstrich fuer „Blinded" (ueber der Plakette, gleiches Raster). */
function ppPxSchraegstrichUrl() {
  const N = PP_PX_PLAKETTE_N;
  return ppPxBild('schraeg' + N, N, N, (setze) => {
    for (let i = 3; i <= N - 4; i++) {
      const y = N - 1 - i;
      setze(i - 1, y, [40, 6, 10, 1]);
      setze(i, y, [255, 90, 90, 1]);
      setze(i + 1, y, [220, 30, 44, 1]);
      setze(i + 2, y, [40, 6, 10, 1]);
    }
  });
}

// ── Freigabeliste der CSS-Klassen (pro Paket ergaenzt) ─────────────
// `verlauf`: der radial-gradient der Klasse wird Pixelbild (Farben aus
//   style.css gelesen — die Klasse bleibt die einzige Quelle).
// `partikel`: runde Partikel mit `var(--color)` → Pixel-Scheibe mit
//   Lichtpunkt und geditherter Schattierung.
// `ohneFilter`: weicher `drop-shadow`/`blur`-Schein faellt weg.
const PP_PX_KLASSEN = {
  // Paket 1 (v1445): die haeufigsten Status-, Schadens- und Feuerbilder.
  verlauf: ['.anim-explosion-flash', '.anim-freeze-flash', '.anim-flame-flash', '.anim-gold-flash',
    '.anim-snowball', '.anim-stun-flash', '.anim-creature-death-flash', '.anim-black-flame-flash',
    '.anim-electric-flash', '.anim-shield-bubble-core', '.anim-shield-bubble-glint',
    '.torchure-glut', '.torchure-giftflamme'],
  partikel: ['.anim-explosion-particle', '.anim-beer-bubble', '.anim-creature-death-spark',
    '.anim-creature-death-soul'],
  ohneFilter: ['.anim-flame-shard', '.anim-stun-megabolt', '.anim-electric-bolt', '.anim-stun-bolt',
    '.anim-black-flame-shard'],
  // Einzelregeln, wo ein entfernter Filter mehr tat als weichzeichnen.
  extra: [
    // Black Flame: `brightness(0)` faerbte auch die Glyphen schwarz.
    '.anim-black-flame-shard{color:#2e0a51;}',
  ],
  // Umrisse aus `border` + weichem Schein → Pixelring (eigener Verlauf).
  ersatz: [
    { sel: '.anim-shield-bubble-rim', breite: 110, verlauf: 'radial-gradient(ellipse, transparent 64%, rgba(255,255,255,.95) 66%, rgba(255,255,255,.95) 69%, rgba(189,220,239,.5) 71%, transparent 73%)' },
    { sel: '.torchure-ring', breite: 72, verlauf: 'radial-gradient(circle, transparent 58%, rgba(61,220,87,.55) 61%, #b866ff 63%, #b866ff 67%, rgba(144,58,230,.5) 69%, transparent 71%)' },
  ],
  // Paket 3 (v1448): runde Abzeichen → Pixel-Plakette. `klassen` ist die
  // Klassenliste fuer die Probe (Flaeche und Rand werden aus style.css
  // gelesen), `sel` der Selektor der erzeugten Regel.
  plaketten: [
    { sel: '.status-badge', klassen: 'status-badge' },
    { sel: '.status-badge.status-positiv', klassen: 'status-badge status-positiv' },
    { sel: '.buff-icon', klassen: 'buff-icon' },
    { sel: '.buff-icon.buff-icon-debuff', klassen: 'buff-icon buff-icon-debuff' },
    { sel: '.status-action-blocked-icon', klassen: 'status-immune-icon status-action-blocked-icon' },
    { sel: '.status-stealth-icon', klassen: 'status-immune-icon status-stealth-icon' },
    { sel: '.status-damage-proof-icon', klassen: 'status-immune-icon status-damage-proof-icon' },
    { sel: '.status-cheat-chair-icon', klassen: 'status-immune-icon status-cheat-chair-icon' },
  ],
  // Abzeichen ohne Plakette: weicher Schein → harter Pixelschatten bzw.
  // 1-Pixel-Umriss in der Scheinfarbe.
  abzeichenExtra: [
    '.status-immune-icon{filter:drop-shadow(1px 1px 0 rgba(0,0,0,.8));}',
    '.status-immune-icon.status-shielded-icon{filter:drop-shadow(1px 0 0 #fad54a) drop-shadow(-1px 0 0 #fad54a) drop-shadow(0 1px 0 #fad54a) drop-shadow(0 -1px 0 #fad54a) drop-shadow(1px 1px 0 rgba(0,0,0,.8))!important;}',
    '.status-immune-icon.vena-bounty-badge{box-shadow:none;filter:drop-shadow(1px 0 0 #fe5154) drop-shadow(-1px 0 0 #fe5154) drop-shadow(0 1px 0 #fe5154) drop-shadow(0 -1px 0 #fe5154);}',
    '.mummified-icon{filter:drop-shadow(1px 1px 0 rgba(0,0,0,.8))!important;}',
    // Buff-Puls: statt weichem Schein ein gestufter Helligkeitswechsel.
    '.buff-icon{animation:ppPxBuffPuls 2s steps(2,jump-none) infinite;}',
    '.buff-icon.buff-icon-debuff{animation:none;}',
  ],
};

function _ppPxRegelnBauen() {
  const regeln = [];
  // Den Verlauf jeder Klasse ueber ein kurz eingehaengtes Probe-Element
  // lesen: `getComputedStyle` klappt immer, `cssRules` nicht (fremde
  // Herkunft, file://). Die Klassen der Liste sind einfache Klassen.
  const verlaufVon = {}, plaketteVon = {};
  try {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;animation:none;';
    document.body.appendChild(probe);
    for (const sel of PP_PX_KLASSEN.verlauf) {
      probe.className = sel.replace(/^\./, '').split('.').join(' ');
      const cs = getComputedStyle(probe);
      const bg = cs.backgroundImage;
      if (bg && /(radial|linear)-gradient/.test(bg)) verlaufVon[sel] = { g: bg, b: parseFloat(cs.width) || 0, h: parseFloat(cs.height) || 0 };
    }
    // v1448: Flaeche und Rand der Abzeichen-Plaketten.
    for (const p of PP_PX_KLASSEN.plaketten || []) {
      probe.className = p.klassen;
      const cs = getComputedStyle(probe);
      const bg = cs.backgroundImage;
      const flaeche = bg && /(radial|linear)-gradient/.test(bg) && !/,\s*(radial|linear)-gradient/.test(bg)
        ? bg : cs.backgroundColor;
      plaketteVon[p.sel] = { flaeche, rand: cs.borderTopColor };
    }
    probe.remove();
  } catch {}
  for (const sel of PP_PX_KLASSEN.verlauf) {
    const g = verlaufVon[sel]?.g;
    const url = g ? ppPxVerlaufUrl(g, verlaufVon[sel].b, verlaufVon[sel].h) : '';
    if (!url) continue;
    let r = `${sel}{background:url(${url}) center/100% 100% no-repeat;image-rendering:pixelated;box-shadow:none;`;
    if (_ppRandDeckend(g)) {
      const m = `url(${ppPxScheibeUrl()}) center/100% 100% no-repeat`;
      r += `border-radius:0;-webkit-mask:${m};mask:${m};`;
    }
    regeln.push(r + '}');
  }
  for (const e of PP_PX_KLASSEN.ersatz || []) {
    const url = ppPxVerlaufUrl(e.verlauf, e.breite || 0);
    if (url) regeln.push(`${e.sel}{background:url(${url}) center/100% 100% no-repeat;image-rendering:pixelated;border:none;box-shadow:none;}`);
  }
  const scheibe = `url(${ppPxScheibeUrl()}) center/100% 100% no-repeat`;
  for (const sel of PP_PX_KLASSEN.partikel) {
    regeln.push(`${sel}{border-radius:0!important;box-shadow:none!important;`
      + `background:url(${ppPxSchattenUrl()}) center/100% 100% no-repeat,var(--color)!important;`
      + `-webkit-mask:${scheibe};mask:${scheibe};image-rendering:pixelated;}`);
  }
  for (const sel of PP_PX_KLASSEN.ohneFilter) regeln.push(`${sel}{filter:none!important;}`);
  for (const r of PP_PX_KLASSEN.extra || []) regeln.push(r);
  // v1448: Abzeichen. Der Rand bleibt als (durchsichtiger) Platzhalter
  // stehen, damit sich die Groesse nicht aendert; das Bild deckt ihn mit.
  for (const p of PP_PX_KLASSEN.plaketten || []) {
    const f = plaketteVon[p.sel];
    const url = f ? ppPxPlaketteUrl(f.flaeche, f.rand) : '';
    if (!url) continue;
    regeln.push(`${p.sel}{background:url(${url}) center/100% 100% no-repeat!important;background-origin:border-box!important;`
      + 'border-color:transparent!important;border-radius:0!important;box-shadow:none!important;'
      + 'filter:drop-shadow(1px 1px 0 rgba(0,0,0,.75));image-rendering:auto;}');
  }
  for (const r of PP_PX_KLASSEN.abzeichenExtra || []) regeln.push(r);
  regeln.push(`.status-badge.status-blinded::after{background:url(${ppPxSchraegstrichUrl()}) center/100% 100% no-repeat;border-radius:0;image-rendering:auto;}`);
  regeln.push('.pp-px{image-rendering:pixelated;}');
  return regeln.join('\n');
}

function ppPxRegelnAnwenden() {
  try {
    let el = document.getElementById('pp-px-regeln');
    if (!el) { el = document.createElement('style'); el.id = 'pp-px-regeln'; document.head.appendChild(el); }
    el.textContent = '';                      // die Probe soll die ORIGINAL-Verlaeufe lesen
    el.textContent = _ppPxRegelnBauen();
  } catch {}
}
// ═══════════════════════════════════════════════════════════════════
//  ★ v1446 — DER PIXELIERER (Paket 2 der Pixelart-Umstellung)
//
//  Die 276 Animationen bestehen aus einer Handvoll Bausteinen: weiche
//  Verlaeufe, runde Punkte mit Leuchtschein, Rahmen mit weichem Schein,
//  Emoji und leuchtender Text. Statt jede Animation einzeln umzuschreiben,
//  laeuft beim Einblenden EINMAL dieser Durchgang ueber ihre Elemente
//  (kein Filter, nichts pro Bild) und setzt die Bausteine in Pixelart um:
//
//    Verlauf (radial/linear)  → Pixelbild mit Dithering (Elementgroesse)
//    runder Einfarb-Punkt     → Pixelpartikel mit Lichtpunkt und Schatten
//    Rahmen (border)          → Pixelrahmen/-ring in der Randfarbe
//    Leuchtschein (box-shadow, drop-shadow)
//                             → geditherter Pixel-Halo als Kind-Element
//    Emoji/Glyphe             → Pixel-Sprite (PP_PX_ZEICHEN)
//    Text mit weichem Schein  → Pixelschrift mit harter Kontur
//
//  Ausgenommen: SVG (bekommt nur harte Kanten), Elemente mit Maske oder
//  Bild-URL (schon Pixelart) und alles mit `data-pp-px="aus"`.
//  Gelesen wird zuerst ALLES, geschrieben danach — sonst erzwingt jeder
//  Schreibzugriff ein neues Layout.
// ═══════════════════════════════════════════════════════════════════

/** Farbe mischen: t=0 → a, t=1 → b. */
function _ppMisch(a, b, t) { return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t).concat([a[3]]); }

/** Runder Pixelpartikel in fester Farbe: Lichtpunkt oben links, geditherter Schatten unten rechts. */
function ppPxPartikelUrl(farbe) {
  const f = ppFarbe(farbe);
  if (!(f[3] > 0)) return '';
  const hell = _ppMisch(f, [255, 255, 255], 0.55), dunkel = _ppMisch(f, [0, 0, 0], 0.35);
  hell[3] = dunkel[3] = 1;
  const voll = [f[0], f[1], f[2], 1];
  const Z = ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'];
  return ppPxBild('pt:' + f.join(','), 8, 8, (setze) => {
    Z.forEach((z, y) => [...z].forEach((c, x) => {
      if (c !== '#') return;
      const hl = (x === 2 && y === 1) || (x === 3 && y === 1) || (x === 1 && y === 2) || (x === 2 && y === 2);
      const sch = x + y >= 10 || (x + y >= 8 && (x + y) % 2 === 0);
      setze(x, y, hl ? hell : sch ? dunkel : voll);
    }));
  });
}

/**
 * Pixelrahmen: Band der Dicke `dicke` (px) an der Innenkante eines
 * Rechtecks mit Eckradius `radius` (px; >= halbe Seite = Ellipse).
 */
function ppPxRahmenUrl(farbe, dicke, w, h, radius) {
  const f = ppFarbe(farbe);
  const P = ppPxZelle();
  const nx = Math.max(2, Math.round(w / P)), ny = Math.max(2, Math.round(h / P));
  const d = Math.max(1, Math.round(dicke / P));
  const rund = radius >= Math.min(w, h) / 2 - 0.5;
  const r = Math.min(radius, w / 2, h / 2) / P;
  const hell = _ppMisch(f, [255, 255, 255], 0.45); hell[3] = f[3];
  return ppPxBild(`rf:${f.join(',')}:${d}:${nx}x${ny}:${rund ? 'o' : Math.round(r)}`, nx, ny, (setze) => {
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      let innen;                                   // Abstand zur Aussenkante in Pixeln
      const px = x + 0.5, py = y + 0.5;
      if (rund) {
        const ex = (px - nx / 2) / (nx / 2), ey = (py - ny / 2) / (ny / 2);
        const q = Math.hypot(ex, ey);
        if (q > 1) continue;
        innen = (1 - q) * Math.min(nx, ny) / 2;
      } else {
        const dx = Math.min(px, nx - px), dy = Math.min(py, ny - py);
        if (dx < r && dy < r) {
          const k = r - Math.hypot(r - dx, r - dy);
          if (k < 0) continue;
          innen = k;
        } else innen = Math.min(dx, dy);
      }
      if (innen > d) continue;
      // Oben links eine Lichtkante, damit der Rahmen nicht flach wirkt.
      const licht = (x + y) < (nx + ny) * 0.35 && innen <= 1;
      setze(x, y, licht ? hell : f);
    }
  });
}

/**
 * Geditherter Leuchtschein um eine Form (w×h, `rund` = Ellipse) mit
 * `rand` px Ausdehnung. Innen bleibt leer — die Form selbst deckt ihn.
 */
function ppPxHaloUrl(farbe, w, h, rand, rund) {
  const f = ppFarbe(farbe);
  const P = ppPxZelle();
  const W = w + 2 * rand, H = h + 2 * rand;
  const nx = Math.max(2, Math.round(W / P)), ny = Math.max(2, Math.round(H / P));
  const qr = Math.max(1, Math.round(rand / 2) * 2);
  return ppPxBild(`hl:${f.join(',')}:${Math.round(w / 4)}x${Math.round(h / 4)}:${qr}:${rund ? 1 : 0}:${P}`, nx, ny, (setze) => {
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const u = (x + 0.5) * P - W / 2, v = (y + 0.5) * P - H / 2;   // px relativ zur Mitte
      let abstand;
      if (rund) {
        const q = Math.hypot(u / (w / 2 || 1), v / (h / 2 || 1));
        if (q <= 1) continue;
        abstand = (q - 1) * Math.min(w, h) / 2;
      } else {
        const ax = Math.abs(u) - w / 2, ay = Math.abs(v) - h / 2;
        if (ax <= 0 && ay <= 0) continue;
        abstand = Math.hypot(Math.max(ax, 0), Math.max(ay, 0));
      }
      const a = f[3] * Math.max(0, 1 - abstand / (rand || 1));
      if (_ppAlphaStufe(a, x, y)) setze(x, y, [f[0], f[1], f[2], 1]);
    }
  });
}

/** Pixelige Ellipse als Maske in Elementgroesse (runde Flaechen behalten ihre Form). */
function ppPxEllipseUrl(w, h) {
  const P = ppPxZelle();
  const nx = Math.max(2, Math.round(w / P / 2) * 2), ny = Math.max(2, Math.round(h / P / 2) * 2);
  return ppPxBild('el:' + nx + 'x' + ny, nx, ny, (setze) => {
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const ex = (x + 0.5 - nx / 2) / (nx / 2), ey = (y + 0.5 - ny / 2) / (ny / 2);
      if (ex * ex + ey * ey <= 1) setze(x, y, [255, 255, 255, 1]);
    }
  }, 2);
}

/** Aeussere Leuchtscheine aus `box-shadow` / `filter: drop-shadow()` lesen → [{farbe, blur}]. */
function _ppScheine(wert) {
  const out = [];
  if (!wert || wert === 'none') return out;
  for (const teil of _ppTeile(wert.replace(/drop-shadow\(/g, '(').replace(/^\(|\)$/g, ''))) {
    if (/inset/.test(teil)) continue;
    const farbeM = teil.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|\b[a-z]+\b)/i);
    const zahlen = (teil.replace(/rgba?\([^)]*\)/g, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
    const blur = zahlen[2] || 0, streu = zahlen[3] || 0;
    if (!farbeM || (blur + streu) < 2) continue;
    out.push({ farbe: farbeM[1], blur: blur + streu });
  }
  return out;
}

/** `filter` ohne drop-shadow()/blur() — der Rest (brightness, hue-rotate …) bleibt. */
function _ppFilterOhneSchein(f) {
  if (!f || f === 'none') return f;
  const rest = f.replace(/drop-shadow\((?:[^()]|\([^()]*\))*\)/g, '').replace(/blur\([^)]*\)/g, '').trim();
  return rest || 'none';
}

let _ppKeyframeCache = new Map();
/** Veraendert eine @keyframes-Regel Breite/Hoehe? (Dann Rahmen nicht einbacken.) */
function _ppKeyframesAendernGroesse(name) {
  if (!name || name === 'none') return false;
  if (_ppKeyframeCache.has(name)) return _ppKeyframeCache.get(name);
  let ja = false;
  try {
    for (const blatt of Array.from(document.styleSheets)) {
      let liste; try { liste = blatt.cssRules; } catch { continue; }
      for (const r of Array.from(liste || [])) {
        if (r.type === 7 && r.name === name && /(^|[\s;{])(width|height)\s*:/.test(r.cssText)) { ja = true; break; }
      }
      if (ja) break;
    }
  } catch {}
  _ppKeyframeCache.set(name, ja);
  return ja;
}

const PP_PX_SCHRIFT = "'Press Start 2P', monospace";
const _ppPxErledigt = new WeakSet();

/** Einen Knoten (und seine Nachfahren) pixelieren. */
function ppPixelieren(wurzel) {
  if (!wurzel || typeof wurzel.querySelectorAll !== 'function') return;
  const elemente = [wurzel, ...wurzel.querySelectorAll('*')];
  const auftraege = [];
  // ── Lesen ────────────────────────────────────────────────────────
  for (const el of elemente) {
    if (_ppPxErledigt.has(el)) continue;
    _ppPxErledigt.add(el);
    if (el.closest && el.closest('[data-pp-px="aus"]')) continue;
    if (el.namespaceURI === 'http://www.w3.org/2000/svg') {
      if (el.tagName.toLowerCase() === 'svg') auftraege.push({ el, svg: true });
      continue;
    }
    if (!(el instanceof HTMLElement) || el.tagName === 'STYLE' || el.tagName === 'IMG') continue;
    const cs = getComputedStyle(el);
    if (cs.maskImage && cs.maskImage !== 'none') continue;
    if (cs.webkitMaskImage && cs.webkitMaskImage !== 'none') continue;
    const a = { el, w: el.offsetWidth, h: el.offsetHeight };
    const bg = cs.backgroundImage;
    if (bg && bg !== 'none' && !/url\(/.test(bg) && /(radial|linear)-gradient/.test(bg)) a.verlauf = bg;
    const bgf = ppFarbe(cs.backgroundColor);
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    const radProzent = /%/.test(cs.borderTopLeftRadius);
    const rundGross = radProzent ? parseFloat(cs.borderTopLeftRadius) >= 45 : rad >= Math.min(a.w, a.h) / 2 - 1;
    a.rund = rundGross;
    a.radius = radProzent ? Math.min(a.w, a.h) * parseFloat(cs.borderTopLeftRadius) / 100 : rad;
    if (!a.verlauf && (!bg || bg === 'none') && bgf[3] > 0.05 && rundGross && a.w > 0 && a.w <= 40) a.partikel = cs.backgroundColor;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    a.bl = parseFloat(cs.borderLeftWidth) || 0; a.bt = bw;      // ★ W86z: absolut positionierte Kinder (Halo) beziehen sich auf die Innenkante — Halo mittig auf die AUSSENkante setzen
    if (bw > 0 && cs.borderTopStyle === 'solid' && ppFarbe(cs.borderTopColor)[3] > 0.05
        && !_ppKeyframesAendernGroesse(cs.animationName)) {
      a.rahmen = { farbe: cs.borderTopColor, dicke: bw };
    }
    const scheine = _ppScheine(cs.boxShadow).concat(_ppScheine((cs.filter || '').match(/drop-shadow\(.*\)/)?.[0] || ''));
    if (scheine.length) a.schein = scheine.sort((p, q) => q.blur - p.blur)[0];
    a.position = cs.position;                  // (immer lesen: Halo + Glyph-Kasten brauchen es) — schon HIER lesen: ein Lesen nach den Schreibzugriffen (s. unten) erzwang je Element eine volle Stilberechnung (Layout-Thrashing, ~95 % der Pixelierzeit)
    if (cs.boxShadow && cs.boxShadow !== 'none') a.ohneSchatten = true;
    if (/drop-shadow|blur\(/.test(cs.filter || '')) a.filter = _ppFilterOhneSchein(cs.filter);
    // Emoji/Glyphe: genau ein Textkind, das eine Sprite-Entsprechung hat.
    const kinder = Array.from(el.childNodes);
    if (kinder.length === 1 && kinder[0].nodeType === 3) {
      const z = kinder[0].nodeValue.trim();
      if (PP_PX_ZEICHEN[z]) { a.zeichen = z; a.farbe = cs.color; a.schrift = parseFloat(cs.fontSize) || 16; }
      else if (PP_EMOJI_MUSTER.test(z) || ppPxSchriftSymbol(z)) { a.emoji = z; a.farbe = cs.color; a.schrift = parseFloat(cs.fontSize) || 16; }
      else if (z.length > 1 && /\S/.test(z) && cs.textShadow && cs.textShadow !== 'none') {
        a.text = { schatten: cs.textShadow, groesse: parseFloat(cs.fontSize) || 16 };
      }
    }
    if (a.verlauf || a.partikel || a.rahmen || a.schein || a.ohneSchatten || a.filter || a.zeichen || a.emoji || a.text) auftraege.push(a);
  }
  // ── Schreiben ────────────────────────────────────────────────────
  for (const a of auftraege) {
    const el = a.el, st = el.style;
    if (a.svg) { el.setAttribute('shape-rendering', 'crispEdges'); continue; }
    const ebenen = [];
    if (a.rahmen && a.w > 0 && a.h > 0) {
      const u = ppPxRahmenUrl(a.rahmen.farbe, a.rahmen.dicke, a.w, a.h, a.radius);
      if (u) { ebenen.push(`url(${u})`); st.borderColor = 'transparent'; }
    }
    if (a.verlauf) {
      const u = ppPxVerlaufUrl(a.verlauf, a.w, a.h);
      if (u) {
        ebenen.push(`url(${u})`);
        // Runde Flaechen: die weiche `border-radius`-Kante wird eine
        // pixelige Ellipse (sonst stuenden die Ecken des Bildes da).
        if (a.rund && a.w > 0 && a.h > 0) {
          const m = `url(${ppPxEllipseUrl(a.w, a.h)}) center / 100% 100% no-repeat`;
          st.webkitMask = m; st.mask = m;
        }
      } else if (a.verlauf) ebenen.push(a.verlauf);
    }
    if (a.partikel) {
      const u = ppPxPartikelUrl(a.partikel);
      if (u) { ebenen.push(`url(${u})`); st.backgroundColor = 'transparent'; }
    }
    if (a.zeichen) {
      const name = PP_PX_ZEICHEN[a.zeichen];
      const s = PP_PX_SPRITES[name];
      const stufe = ppPxSpriteStufe(name, a.schrift);
      const u = s && s.mono ? ppPxSpriteGefaerbtUrl(name, a.farbe, stufe) : ppPxSpriteUrl(name, stufe);
      if (u) {
        st.backgroundImage = `url(${u})`;
        st.backgroundSize = '1em 1em'; st.backgroundRepeat = 'no-repeat'; st.backgroundPosition = 'center';
        st.color = 'transparent'; st.textShadow = 'none';
        st.imageRendering = 'pixelated';
        // ★ W86z: frei stehende Glyphen bekommen einen festen Kasten (1em x 1em) statt der Textbreite — sonst haengt die Boxgroesse (und damit
        // Skalierung, Drehpunkt, Sprite) davon ab, ob die Schrift beim Einblenden schon geladen ist.
        if (ppPixelAnimAktiv() && (a.position === 'absolute' || a.position === 'fixed')) { const k = Math.max(4, Math.round(a.schrift / 4) * 4) + 'px'; st.width = k; st.height = k; st.lineHeight = k; st.backgroundSize = k + ' ' + k; }
      }
    }
    if (a.emoji) {
      const fu = ppPxSchriftBildUrl(a.emoji, a.farbe);            // ★ W86p: das Zeichen der Pixel-Emoji-Schrift selbst (1 em, ohne Rand) statt eines Systememojis
      const u = fu || ppPxEmojiUrl(a.emoji, a.schrift);
      const gr = fu ? 1 : 1.1;
      if (u) {
        st.backgroundImage = `url(${u})`;
        st.backgroundSize = `${gr}em ${gr}em`; st.backgroundRepeat = 'no-repeat'; st.backgroundPosition = 'center';
        st.color = 'transparent'; st.textShadow = 'none'; st.imageRendering = 'pixelated';
        if (ppPixelAnimAktiv() && (a.position === 'absolute' || a.position === 'fixed')) { const k = Math.max(4, Math.round(a.schrift * gr / 4) * 4) + 'px'; st.width = k; st.height = k; st.lineHeight = k; st.backgroundSize = k + ' ' + k; }
      }
    }
    if (ebenen.length) {
      st.backgroundImage = ebenen.join(', ');
      st.backgroundSize = '100% 100%'; st.backgroundRepeat = 'no-repeat';
      st.backgroundPosition = 'center'; st.backgroundOrigin = 'border-box';
      st.imageRendering = 'pixelated';
      if (a.rund || a.partikel) st.borderRadius = '0';
    }
    if (a.text) {
      // Pixelschrift, weicher Schein → harte 2-px-Kontur in der dunkelsten Schattenfarbe.
      const farben = _ppTeile(a.text.schatten).map(t => (t.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8})/i) || [])[1]).filter(Boolean);
      const dunkel = farben.map(ppFarbe).sort((p, q) => (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]))[0] || [0, 0, 0, 1];
      const k = `rgb(${dunkel[0]},${dunkel[1]},${dunkel[2]})`;
      st.fontFamily = PP_PX_SCHRIFT;
      st.fontSize = Math.round(a.text.groesse * 0.72) + 'px';
      st.textShadow = `2px 0 0 ${k}, -2px 0 0 ${k}, 0 2px 0 ${k}, 0 -2px 0 ${k}, 3px 3px 0 ${k}`;
      st.webkitFontSmoothing = 'none';
    }
    if (a.ohneSchatten) st.boxShadow = 'none';
    if (a.filter !== undefined) st.filter = a.filter;
    if (a.schein && a.w > 0 && a.h > 0) {
      // Halo als erstes Kind, hinter dem Inhalt.
      const pa = ppPixelAnimAktiv();
      // ★ W86z: gerade Randbreite (Halo-Kanten bleiben beim Skalieren auf ganzen Pixeln); Retro-Modus: wie bisher
      const rand = pa ? Math.min(40, Math.max(4, Math.round(a.schein.blur * 0.4) * 2)) : Math.min(40, Math.max(3, Math.round(a.schein.blur * 0.8)));
      const u = ppPxHaloUrl(a.schein.farbe, a.w, a.h, rand, a.rund || !!a.zeichen || !!a.emoji);
      if (u) {
        const halo = document.createElement('i');
        halo.setAttribute('aria-hidden', 'true');
        halo.className = 'pp-px-halo';
        halo.style.cssText = `position:absolute;left:${pa ? -rand - a.bl : -rand}px;top:${pa ? -rand - a.bt : -rand}px;width:${a.w + 2 * rand}px;height:${a.h + 2 * rand}px;`
          + `background:url(${u}) center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none;z-index:-1;`;
        _ppPxErledigt.add(halo);
        if (a.position === 'static') st.position = 'relative';
        el.insertBefore(halo, el.firstChild);
      }
    }
  }
}

/**
 * Beliebiges Emoji als Pixel-Sprite: klein auf ein Canvas gezeichnet
 * (10–28 Pixel je nach Darstellungsgroesse), Kanten per Bayer-Matrix
 * gedithert, eine dunkle Kontur fuer den Pixelart-Umriss — dann hart
 * vergroessert. Rueckfall fuer alle Zeichen ohne eigenes Sprite.
 */
const PP_EMOJI_SCHRIFT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';

/**
 * ★ W86p: Zeichen aus der Pixel-Emoji-Schrift (`PP Pixel Emoji`, Raster 16 x 16, jede Zelle ein Rechteck) als Pixelbild.
 * Die Schrift zeichnet ihre Zellen als Vektorrechtecke: bei Schriftgroessen, die kein Vielfaches von 16 sind, malt der Browser jede Zellkante
 * mit Teildeckkraft (Mischfarben ausserhalb der 256er-Palette). Hier wird das Zeichen EINMAL mit 16 px (Zelle = genau 1 Bildpunkt) auf ein
 * Canvas gemalt und das Bild danach hart (`image-rendering: pixelated`) auf die Zielgroesse gestreckt — Palettenfarben bleiben Palettenfarben.
 * `farbe`: Vordergrundfarbe fuer einfarbige Zeichen (Pfeile, Sterne …). '' = Schrift noch nicht geladen / Zeichen nicht in der Schrift.
 */
function ppPxSchriftBildUrl(z, farbe) {
  if (!ppPixelAnimAktiv() || !z) return '';
  try {
    if (!document.fonts || !document.fonts.check('16px "PP Pixel Emoji"', z)) {
      if (document.fonts && document.fonts.load) document.fonts.load('16px "PP Pixel Emoji"', z).catch(() => {});
      return '';
    }
  } catch { return ''; }
  const f = ppFarbe(farbe || '#ffffff');
  const q = window.ppSnapRgb ? window.ppSnapRgb(f[0] | 0, f[1] | 0, f[2] | 0) : [f[0] | 0, f[1] | 0, f[2] | 0];
  const key = 'fg:' + z + ':' + q.join(',');
  if (_ppSchriftLeer.has(key)) return '';
  let leer = true;
  const url = ppPxBild(key, 16, 16, (setze) => {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 16;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.font = '16px "PP Pixel Emoji"';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`;
    ctx.fillText(z, 0, 14);                                   // Aufstieg 896/1024 em = 14 px: Oberkante des Rasters liegt bei y = 0
    const d = ctx.getImageData(0, 0, 16, 16).data;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const i = (y * 16 + x) * 4;
      if (d[i + 3] >= 128) { setze(x, y, [d[i], d[i + 1], d[i + 2], 1]); leer = false; }
    }
    if (leer) _ppSchriftLeer.add(key);
  }, 2);
  return _ppSchriftLeer.has(key) ? '' : url;
}
const _ppSchriftLeer = new Set();      // Zeichen, die die Schrift nicht zeichnet (leeres Bild): nicht noch einmal versuchen
let _ppSchriftBereiche = null;
/** Codepunkt-Bereiche der Pixel-Emoji-Schrift (aus ihrer `@font-face`-Regel in style.css). */
function ppPxSchriftBereiche() {
  if (_ppSchriftBereiche) return _ppSchriftBereiche;
  const lst = [];
  try {
    for (const blatt of Array.from(document.styleSheets)) {
      let regeln; try { regeln = blatt.cssRules; } catch { continue; }
      for (const r of Array.from(regeln || [])) {
        if (r.type !== 5 || !/PP Pixel Emoji/.test(r.style.getPropertyValue('font-family'))) continue;
        r.style.getPropertyValue('unicode-range').split(',').forEach((t) => {
          const m = /U\+([0-9A-F]+)(?:-([0-9A-F]+))?/i.exec(t.trim());
          if (m) lst.push([parseInt(m[1], 16), parseInt(m[2] || m[1], 16)]);
        });
        break;
      }
      if (lst.length) break;
    }
  } catch {}
  if (lst.length) _ppSchriftBereiche = lst;
  return lst;
}
/** Einzelnes Symbol ausserhalb von Latin (Pfeile, Sterne, Dingbats …), das die Pixel-Emoji-Schrift zeichnet? */
function ppPxSchriftSymbol(z) {
  const cps = [...String(z).replace(/\uFE0F/g, '')];
  if (cps.length !== 1) return false;
  const c = cps[0].codePointAt(0);
  return c >= 0x2000 && ppPxSchriftBereiche().some(([a, b]) => c >= a && c <= b);
}

function ppPxEmojiUrl(z, groessePx) {
  const fu = ppPxSchriftBildUrl(z, '#ffffff');
  if (fu) return fu;
  const n = Math.max(10, Math.min(28, Math.round((groessePx || 16) / 2.4)));
  return ppPxBild('em:' + n + ':' + z, n + 2, n + 2, (setze) => {
    const c = document.createElement('canvas');
    c.width = n; c.height = n;
    const ctx = c.getContext('2d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(n * 0.92)}px ${PP_EMOJI_SCHRIFT}`;
    ctx.fillText(z, n / 2, n / 2 + n * 0.06);
    const d = ctx.getImageData(0, 0, n, n).data;
    const deckt = (x, y) => x >= 0 && y >= 0 && x < n && y < n && d[(y * n + x) * 4 + 3] > 0
      && Math.pow(d[(y * n + x) * 4 + 3] / 255, 0.8) > ppBayer(x, y);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!deckt(x, y)) continue;
      const i = (y * n + x) * 4;
      setze(x + 1, y + 1, [d[i], d[i + 1], d[i + 2], 1]);
    }
    // Kontur: leere Pixel neben gedeckten werden dunkel.
    if (n >= 14) {
      for (let y = -1; y <= n; y++) for (let x = -1; x <= n; x++) {
        if (deckt(x, y)) continue;
        if (deckt(x + 1, y) || deckt(x - 1, y) || deckt(x, y + 1) || deckt(x, y - 1)) setze(x + 1, y + 1, [24, 14, 26, 1]);
      }
    }
  }, 2);
}
const PP_EMOJI_MUSTER = /^\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*$/u;

/** Einfarbiges Sprite in fester Farbe (fuer Glyphen, deren Farbe aus `color` kommt). */
function ppPxSpriteGefaerbtUrl(name, farbe, stufe = 0) {
  const s = PP_PX_SPRITES[name];
  if (!s) return '';
  const f = ppFarbe(farbe);
  const zz = _ppSpriteRaster(s, stufe);
  const h = zz.length, w = Math.max(...zz.map(z => z.length));
  const hell = _ppMisch(f, [255, 255, 255], 0.5);
  return ppPxBild('sg:' + name + ':' + stufe + ':' + f.join(','), w, h, (setze) => {
    zz.forEach((z, y) => [...z].forEach((c, x) => {
      if (c === '#') setze(x, y, [f[0], f[1], f[2], 1]);
      else if (c === '+') setze(x, y, [hell[0], hell[1], hell[2], 1]);
    }));
  });
}

/**
 * Pixelierer an eine Animations-Wurzel haengen: einmal sofort, dann fuer
 * jeden spaeter eingehaengten Knoten (Phasen, die erst nach Zeit
 * erscheinen). Gibt die Abmeldung zurueck.
 */
function ppPixeliererAnhaengen(wurzel, opt) {
  if (!wurzel) return () => {};
  const bewegung = !(opt && opt.bewegung === false);       // false (Vorwaermen): nur Pixelbilder erzeugen, nichts backen
  try { if (bewegung && window.PPPixelAnim) window.PPPixelAnim.geometrieRunden(wurzel); } catch (err) { console.warn('[PixelAnim]', err?.message); }
  try { ppPixelieren(wurzel); } catch (err) { console.warn('[Pixelierer]', err?.message); }
  // ★ W86z: danach Statisches (halbe Deckkraft, Alpha-Hintergruende, Drehung) und die Bewegung — Takt, Dither-Fade, Kunstpixel-Skalierung
  // (public/pixel-anim.js).
  try { if (bewegung && window.PPPixelAnim) { window.PPPixelAnim.statisch(wurzel); window.PPPixelAnim.backenAlle(wurzel); } } catch (err) { console.warn('[PixelAnim]', err?.message); }
  let wartend = null;
  const neue = new Set();
  const beobachter = new MutationObserver((liste) => {
    for (const m of liste) for (const n of m.addedNodes) if (n.nodeType === 1) neue.add(n);
    if (wartend || !neue.size) return;
    wartend = requestAnimationFrame(() => {
      wartend = null;
      const jetzt = Array.from(neue); neue.clear();
      for (const n of jetzt) {
        try { if (bewegung && window.PPPixelAnim) window.PPPixelAnim.geometrieRunden(n); } catch {}
        try { ppPixelieren(n); } catch {}
        try { if (bewegung && window.PPPixelAnim && n.isConnected) { window.PPPixelAnim.statisch(n); window.PPPixelAnim.backenAlle(n); } } catch {}
      }
    });
  });
  beobachter.observe(wurzel, { childList: true, subtree: true });
  return () => { beobachter.disconnect(); if (wartend) cancelAnimationFrame(wartend); };
}
window.ppPixeliererAnhaengen = ppPixeliererAnhaengen;

/**
 * ★ W86z — Randabdunklung (Vignette) der Area-Szenen als Pixelart: Bayer-gedithertes Schwarz (deckend) statt Radialverlauf mit Alpha.
 * Gleiche Form wie vorher (`radial-gradient(ellipse 75% 70%, 0 bei 55 %, 30 % Schwarz am Rand)`), aber jede Kachel ist ein Kunstpixel
 * (`nx` x `ny` Pixel, vom Aufrufer auf die Szenenpixel gelegt). Wird je Groesse gemerkt.
 */
function ppRandDimUrl(nx, ny, farbe = [0, 0, 0]) {
  nx = Math.max(8, Math.min(1024, Math.round(nx))); ny = Math.max(8, Math.min(1024, Math.round(ny)));
  return ppPxBild('rd:' + nx + 'x' + ny + ':' + farbe.join('.'), nx, ny, (setze) => {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const t = Math.hypot(((x + 0.5) / nx - 0.5) / 0.75, ((y + 0.5) / ny - 0.5) / 0.70);   // 1 = Ellipsenrand
        const a = 0.3 * Math.max(0, Math.min(1, (t - 0.55) / 0.45));
        if (a > 0 && a > ppBayer(x, y)) setze(x, y, [farbe[0], farbe[1], farbe[2], 1]);
      }
    }
  }, 1);
}
window.ppRandDimUrl = ppRandDimUrl;

/**
 * ★ W86u2 — Schein/Schleier als Pixelbild in Elementgroesse (Titelkulisse, Menuehintergrund): `gradient` ist ein `radial-gradient(...)`/
 * `linear-gradient(...)` wie in CSS; zwischen den Farbstopps wird gedithert (Bayer), Alpha wird deckend/leer (`ppPxVerlaufUrl`), jede Farbe rastet
 * auf die Palette. `px` = Kunstpixel in CSS-px (Standard 4). Das Element behaelt Groesse/Lage/Animation aus CSS (Klasse); nur der Hintergrund kommt
 * von hier und wird bei Groessenaenderung neu gemalt. Retro-Modus: der Verlauf bleibt, wie er war.
 */
function PpVerlauf({ gradient, px = 4, className, style, retroBlend, retroGradient }) {
  const ref = useRef(null);
  const retro = !!window.PP_RETRO;
  useLayoutEffect(() => {
    const el = ref.current; if (!el || retro) return undefined;
    const zeichnen = () => {
      const W = el.offsetWidth, H = el.offsetHeight;
      if (!W || !H) return;
      const raster = px * 8;                                          // Groesse grob gerastert: wenige verschiedene Bilder beim Skalieren
      const url = ppPxVerlaufUrl(gradient, Math.max(raster, Math.round(W / raster) * raster), Math.max(raster, Math.round(H / raster) * raster), px);
      if (url) el.style.backgroundImage = `url(${url})`;
    };
    zeichnen();
    const ro = window.ResizeObserver ? new ResizeObserver(zeichnen) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, [gradient, px, retro]);
  return retro
    ? <div className={className} style={{ ...style, background: retroGradient || gradient, ...(retroBlend ? { mixBlendMode: retroBlend } : {}) }} />
    : <div ref={ref} className={className} data-pp-px="aus" style={{ ...style, backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat', imageRendering: 'pixelated' }} />;
}
window.PpVerlauf = PpVerlauf;

/**
 * ★ W86u2 — Pixel-Partikelmaschine fuer Konfetti/Funken (Canvas): alles in ganzen Kunstpixeln (Zelle `px` CSS-px), 30 Hz (`ppTaktRaf`),
 * keine Drehung, kein `shadowBlur`, keine `globalAlpha`-Mischung — Ausblenden per Bayer-Dither, Formen als Pixelsprites (Kreis, Raute,
 * Stern, Funke), Farben auf die Palette gerastet. Das Canvas wird in Zellaufloesung gemalt und per `image-rendering: pixelated` vergroessert.
 *
 *   const stopp = ppPixelPartikel(canvas, teile, { px: 2, onFertig, maxMs })
 *   teile: [{ x, y, vx, vy, gravity, size, color, shape: 'circle'|'diamond'|'star'|'spark', life: 1, decay }]  (x/y/vx/vy in CSS-px, vx/vy je 60-Hz-Bild)
 */
const _ppPtSprites = new Map();
function _ppPtSprite(form, r) {
  const key = form + r;
  let l = _ppPtSprites.get(key); if (l) return l;
  l = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    let an;
    if (form === 'circle') an = dx * dx + dy * dy <= r * r + r * 0.6;
    else if (form === 'diamond') an = Math.abs(dx) + Math.abs(dy) <= r;
    else if (form === 'star') an = (dx === 0 || dy === 0) || (Math.abs(dx) === 1 && Math.abs(dy) === 1 && r >= 2);
    else an = dx === 0 || dy === 0;                                   // 'spark': duenne Kreuzarme
    if (an) l.push(dx, dy);
  }
  _ppPtSprites.set(key, l);
  return l;
}
function ppPixelPartikel(canvas, teile, opt) {
  opt = opt || {};
  const px = opt.px || 2;
  const W = Math.max(8, Math.ceil(window.innerWidth / px)), H = Math.max(8, Math.ceil(window.innerHeight / px));
  canvas.width = W; canvas.height = H;
  canvas.style.imageRendering = 'pixelated';
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const farbe = {};
  const rgb = (hex) => {
    if (farbe[hex]) return farbe[hex];
    const sn = window.ppSnap ? window.ppSnap(hex) : hex;
    const m = /^#?([0-9a-f]{6})$/i.exec(sn) || /^#?([0-9a-f]{6})$/i.exec('#ffffff');
    const n = parseInt(m[1], 16);
    return (farbe[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  };
  const raf = window.ppTaktRaf || window.requestAnimationFrame;
  const caf = window.cancelAnimationFrame;
  let id = 0, letzt = 0, aus = false;
  const t0 = performance.now();
  const bild = g.createImageData(W, H), d = bild.data;
  const schritt = (t) => {
    id = 0; if (aus) return;
    const dt = (letzt ? Math.min(3, (t - letzt) / 16.667) : 1) * (opt.tempo ? opt.tempo() : 1); letzt = t;   // opt.tempo(): Zeitfaktor (Shop: ×5-Modus)
    d.fill(0);
    let lebt = false;
    for (const p of teile) {
      if (p.life <= 0) continue;
      lebt = true;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gravity || 0) * dt; p.life -= p.decay * dt;
      if (p.life <= 0) continue;
      const r = Math.max(1, Math.round(p.size * (0.5 + Math.min(1, p.life) * 0.5) / (px * 2)));
      const sp = _ppPtSprite(p.shape || 'circle', r), c = rgb(p.color);
      const cx = Math.floor(p.x / px), cy = Math.floor(p.y / px), voll = p.life >= 1 ? 1 : p.life * 1.2;
      for (let i = 0; i < sp.length; i += 2) {
        const x = cx + sp[i], y = cy + sp[i + 1];
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if (voll < 1 && voll <= ppBayer(x, y)) continue;
        const o = (y * W + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    g.putImageData(bild, 0, 0);
    if (lebt && (!opt.maxMs || t - t0 < opt.maxMs + 500)) id = raf(schritt);
    else if (opt.onFertig) opt.onFertig();
  };
  id = raf(schritt);
  return () => { aus = true; if (id) caf(id); };
}
window.ppPixelPartikel = ppPixelPartikel;

// ═══ RANG-RAHMEN (Duplikate) ═══════════════════════════════════════════
// Zieht man ein Item mehrfach, bekommt es dauerhaft einen Rahmen (public/rank-frames.js): 1 Kopie über das Original = Silber … 8 = Obsidian.
// Es gibt EINE Rahmenstufe, überall gleich. Der Rahmen liegt innerhalb der Bildkante und wird FEST IN DAS BILD EINGEBACKEN, darum zeigt jedes
// `<img>` ihn ohne weiteren Aufwand:
//   Avatar / Sleeve   ppRankFrames.bakeUrl(url, kind, rank) → data-URL;  Hook useFramedSrc / <FramedImg>;  im Duell useFramedPlayer(p)
//   Skin-Karten       `?rahmen=<Kopien>` an der Karten-URL (card-image-shim.js backt ihn beim Zeichnen der Karte ein);
//                     cardImageUrl(held, skins) hängt ihn selbst an, wenn dem Skin-Objekt Ränge zugeordnet sind (ppSkinRanksSet / ppSkinMerge)
/** Karten-URL ohne `?rahmen=N` (Tooltips zeigen den Rang-Rahmen nie). */
function ppOhneRahmen(url) { return url ? url.replace(/[?&]rahmen=\d+/, '') : url; }
/** Item-Id eines Avatars/Sleeves aus seiner URL (wie frame-ids.js im Server): Shop-Item → Id, Standard-Avatar → 'std:<Name>', Standard-Sleeve → 'default'. */
function ppShopIdOfUrl(url, subdir) {
  const u = String(url || '').split('?')[0];
  const dec = (x) => { try { return decodeURIComponent(x); } catch { return x; } };
  let m = new RegExp('^/data/shop/' + subdir + '/([^/]+)\\.[a-z]+$', 'i').exec(u);
  if (m) return dec(m[1]);
  if (subdir === 'avatars') { m = /^\/avatars\/([^/]+)\.[a-z]+$/i.exec(u); if (m) return 'std:' + dec(m[1]); }
  if (subdir === 'sleeves' && (!u || u === '/cardback.png')) return 'default';
  return null;
}
function ppFrameRank(dupes) { return window.ppRankFrames ? window.ppRankFrames.rankOf(dupes) : null; }
const _ppSkinRanks = new WeakMap();           // Skin-Zuordnung { Held: Skin } → { Held: Kopien }
/** Ordnet einer Skin-Zuordnung (Held → Skin) die Ränge zu (`ranksBySkin`: Skin → Kopien, so schickt sie der Server). Liefert dieselbe Zuordnung zurück. */
function ppSkinRanksSet(skins, ranksBySkin) {
  if (!skins || typeof skins !== 'object') return skins;
  const byHero = {};
  for (const [hero, skin] of Object.entries(skins)) { const d = ranksBySkin && ranksBySkin[skin]; if (d) byHero[hero] = d; }
  if (Object.keys(byHero).length) _ppSkinRanks.set(skins, byHero); else _ppSkinRanks.delete(skins);
  return skins;
}
/** Wie `{ ...a, ...b }` für Skin-Zuordnungen, nimmt aber die Ränge mit (der Spätere gewinnt je Held). */
function ppSkinMerge(...parts) {
  const out = {}, ranks = {};
  for (const o of parts) {
    if (!o) continue;
    Object.assign(out, o);
    const r = _ppSkinRanks.get(o);
    for (const h of Object.keys(o)) { if (r && r[h]) ranks[h] = r[h]; else delete ranks[h]; }
  }
  if (Object.keys(ranks).length) _ppSkinRanks.set(out, ranks);
  return out;
}
/** Quelle mit eingebackenem Rahmen: gibt zuerst die Original-URL, sobald der Rahmen fertig ist die gebackene zurück. */
function useFramedSrc(src, kind, dupes) {
  const rank = ppFrameRank(dupes);
  const [baked, setBaked] = useState(null);
  useEffect(() => {
    setBaked(null);
    if (rank == null || !src) return undefined;
    let live = true;
    window.ppRankFrames.bakeUrl(src, kind, rank).then(u => { if (live) setBaked(u); });
    return () => { live = false; };
  }, [src, kind, rank]);
  return (rank != null && baked) || src;
}
/** <img> mit Rahmen nach Kopienzahl (`dupes` 0 / fehlt: ohne Rahmen). */
function FramedImg({ src, kind = 'card', dupes, ...rest }) {
  return <img src={useFramedSrc(src, kind, dupes)} {...rest} />;
}
/** Spieler im Duell: Avatar und Sleeve mit Rahmen (nach avatarRank / cardbackRank), sonst unverändert dasselbe Objekt. */
function useFramedPlayer(p) {
  const aR = p ? ppFrameRank(p.avatarRank) : null, cR = p ? ppFrameRank(p.cardbackRank) : null;
  const avatar = p && p.avatar, cardback = p && p.cardback;
  const av = useFramedSrc(aR != null ? avatar : null, 'avatar', p && p.avatarRank);
  const cb = useFramedSrc(cR != null ? cardback : null, 'sleeve', p && p.cardbackRank);
  return useMemo(() => {
    if (!p || ((aR == null || !av || av === avatar) && (cR == null || !cb || cb === cardback))) return p;
    return { ...p, avatar: (aR != null && av) || p.avatar, cardback: (cR != null && cb) || p.cardback };
  }, [p, av, cb, aR, cR]);
}
// ── Avatar-Rahmen für Spieler überall (Menü, Chat, Spielerlisten …) ──
// Der Rang hängt am Spieler (Name): bekannt aus dem Spielzustand (explizit übergeben) oder per Sammelabfrage /players/avatar-ranks.
const _ppAv = { ranks: new Map(), asked: new Map(), pending: new Set(), subs: new Set(), timer: null };
const PP_AV_TTL = 90000;
function _ppAvNotify() { _ppAv.subs.forEach(f => { try { f(); } catch {} }); }
function ppAvatarRankSet(name, dupes) {
  if (!name) return;
  _ppAv.ranks.set(name, dupes || 0); _ppAv.asked.set(name, Date.now()); _ppAvNotify();
}
function _ppAvFlush() {
  _ppAv.timer = null;
  const names = [..._ppAv.pending]; _ppAv.pending.clear();
  if (!names.length) return;
  fetch('/api/players/avatar-ranks?' + names.map(n => 'n=' + encodeURIComponent(n)).join('&'))
    .then(r => r.json()).catch(() => ({ ranks: {} }))
    .then(j => { for (const n of names) { _ppAv.ranks.set(n, (j.ranks && j.ranks[n]) || 0); _ppAv.asked.set(n, Date.now()); } _ppAvNotify(); });
}
function _ppAvAsk(name) {
  const t = _ppAv.asked.get(name);
  if ((t && Date.now() - t < PP_AV_TTL) || _ppAv.pending.has(name)) return;
  _ppAv.pending.add(name);
  if (!_ppAv.timer) _ppAv.timer = setTimeout(_ppAvFlush, 40);
}
/** Avatar oder Rang eines Spielers hat sich geändert (Pull, Avatarwechsel): beim nächsten Zeichnen neu erfragen. */
function ppAvatarRankForget(name) {
  if (!name) return;
  _ppAv.asked.delete(name); _ppAv.pending.add(name);
  if (!_ppAv.timer) _ppAv.timer = setTimeout(_ppAvFlush, 40);
}
function usePlayerAvatarRank(name, explicit) {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump(n => n + 1);
    _ppAv.subs.add(f);
    return () => { _ppAv.subs.delete(f); };
  }, []);
  useEffect(() => { if (explicit == null && name) _ppAvAsk(name); }, [name, explicit]);
  return explicit != null ? explicit : (_ppAv.ranks.get(name) || 0);
}
/** Spieler-Avatar mit Rang-Rahmen. `rank` (Kopien) ist optional: ohne ihn wird er über den Namen erfragt. */
function PlayerAvatar({ name, src, rank, className, ...rest }) {
  const d = usePlayerAvatarRank(name, rank);
  return <FramedImg src={src} kind="avatar" dupes={d} className={(className || '') + (d > 0 ? ' pp-av-ranked' : '')} {...rest} />;
}
window.ppAvatarRankSet = ppAvatarRankSet; window.ppAvatarRankForget = ppAvatarRankForget; window.usePlayerAvatarRank = usePlayerAvatarRank; window.PlayerAvatar = PlayerAvatar;
window.ppOhneRahmen = ppOhneRahmen; window.ppShopIdOfUrl = ppShopIdOfUrl; window.ppFrameRank = ppFrameRank; window.ppSkinRanksSet = ppSkinRanksSet; window.ppSkinMerge = ppSkinMerge;
window.useFramedSrc = useFramedSrc; window.FramedImg = FramedImg; window.useFramedPlayer = useFramedPlayer;

window.PxZeichen = PxZeichen;
window.PxIcon = PxIcon;
window.pxHintergrund = pxHintergrund;
window.ppPxVerlaufUrl = ppPxVerlaufUrl;
window.ppPxRegelnAnwenden = ppPxRegelnAnwenden;
// Nach dem Laden der Stylesheets — `style.css` liefert die Farben.
if (document.readyState === 'complete') ppPxRegelnAnwenden();
else window.addEventListener('load', ppPxRegelnAnwenden, { once: true });

// ★ v1442 — DER WAAGERECHTE BILDLAUF-RIEGEL, an EINER Stelle.
// Kampfbrett (`.board-center.can-scroll`, app-board.jsx) und Puzzle-
// Editor (`.pz-board-wrap.pz-can-hscroll`, app-puzzle.jsx) entscheiden
// beide, ob ihr Brett breiter ist als der Platz und seitlich scrollen
// muss. Beide hatten denselben Fehler: gemessen wurde `scrollWidth`
// eines Kastens mit `overflow-x: auto` — und das ist dort nie kleiner
// als `clientWidth`. Die Loese-Schwelle (`clientWidth − 36`) lag damit
// immer darunter; einmal eingerastet, blieb der Modus fuer immer an.
//
// `inhaltW` ist deshalb die GEMESSENE Inhaltsbreite (Reihen/Zonen,
// flach gemessen) — `scrollWidth` geht nur ein, wenn es wirklich ueber
// `clientWidth` liegt (`ppEchterUeberstand`). Hysterese: einrasten ab
// +4 px, loesen erst unter −max(36 px, 5 %), weil das Einrasten selbst
// (Balken, Polster) den Massstab und damit die Breite etwas verschiebt.
function ppEchterUeberstand(el) {
  return el.scrollWidth > el.clientWidth + 1 ? el.scrollWidth : 0;
}
function ppHScrollRiegel(inhaltW, clientWidth, eingerastet) {
  const luecke = Math.max(36, clientWidth * 0.05);
  return inhaltW > clientWidth + (eingerastet ? -luecke : 4);
}
window.ppEchterUeberstand = ppEchterUeberstand;
window.ppHScrollRiegel = ppHScrollRiegel;
let _touchStartPt = null;
// Capture-Phase, also VOR Reacts Handlern: damit gilt `_isTouchDevice`
// schon bei der allerersten Beruehrung (der alte Fenster-Listener kam
// erst nach React dran, die erste Karte reagierte deshalb wie eine Maus).
document.addEventListener('touchstart', (e) => {
  window._touchActive = true; window._isTouchDevice = true; window._ppTouchZeit = Date.now();   // `_ppZielwahlLage`: ab hier scrollt der Spieler selbst
  const t = e.touches && e.touches[0];
  _touchStartPt = t ? { x: t.clientX, y: t.clientY } : null;
}, { passive: true, capture: true });
document.addEventListener('touchend', () => { setTimeout(() => { window._touchActive = false; }, 400); }, { passive: true, capture: true });
document.addEventListener('touchcancel', () => { window._touchActive = false; }, { passive: true, capture: true });

// ═══ DOPPELTIPP = RECHTSKLICK (v838, Als Vorgabe 9.9.) ═══════════════════
// „Generell soll Doppel-Tap in Mobile das Right-Click-Behavior haben."
// Zentral statt in jedem Handler: zwei kurze Tipps innerhalb von
// DOUBLE_TAP_MS und DOUBLE_TAP_PX (ohne Bewegung, kein Langdruck davor)
// erzeugen ein synthetisches `contextmenu`-Ereignis auf dem Element des
// ERSTEN Tipps — jeder vorhandene `onContextMenu`-Handler (Deck-Editor,
// Puzzle-Creator: Hand, Zonen, Permanents, Stapel …) reagiert damit von
// selbst. Das Ereignis traegt `_ppDoubleTap = true`; die `touchend` des
// zweiten Tipps ebenfalls, und ihr `click` wird unterdrueckt.
//
// Wer auf den ERSTEN Tipp sofort reagiert (Menue oeffnen, Editor
// aufmachen), verzoegert das um DOUBLE_TAP_MS und laesst es fallen, wenn
// `_ppDoubleTapSeq` sich inzwischen erhoeht hat — siehe CardMini und die
// Zonen im Puzzle-Creator.
//
// Der ECHTE Langdruck loest auf Android ebenfalls `contextmenu` aus;
// das ist ab jetzt der Tooltip und sonst nichts — natives `contextmenu`
// aus einer Beruehrung wird hier abgefangen, bevor React es sieht.
const DOUBLE_TAP_MS = 320, DOUBLE_TAP_PX = 30;
window.DOUBLE_TAP_MS = DOUBLE_TAP_MS;
window._ppDoubleTapSeq = 0;
let _letzterTipp = null; // { x, y, t, ziel }
document.addEventListener('touchend', (e) => {
  if (e.touches && e.touches.length > 0) return; // Mehrfingergeste
  const t = e.changedTouches && e.changedTouches[0];
  if (!t) return;
  if (window._longPressFired) { _letzterTipp = null; return; }
  if (_touchStartPt && (Math.abs(t.clientX - _touchStartPt.x) > 15 || Math.abs(t.clientY - _touchStartPt.y) > 15)) { _letzterTipp = null; return; }
  const jetzt = Date.now();
  if (_letzterTipp && jetzt - _letzterTipp.t < DOUBLE_TAP_MS
      && Math.abs(t.clientX - _letzterTipp.x) < DOUBLE_TAP_PX && Math.abs(t.clientY - _letzterTipp.y) < DOUBLE_TAP_PX) {
    const ziel = (_letzterTipp.ziel && _letzterTipp.ziel.isConnected) ? _letzterTipp.ziel : e.target;
    _letzterTipp = null;
    window._ppDoubleTapSeq++;
    e._ppDoubleTap = true;
    if (e.cancelable) e.preventDefault();
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY, button: 2 });
    ev._ppDoubleTap = true;
    ziel.dispatchEvent(ev);
    return;
  }
  _letzterTipp = { x: t.clientX, y: t.clientY, t: jetzt, ziel: e.target };
}, { capture: true, passive: false });
document.addEventListener('contextmenu', (e) => {
  if (e._ppDoubleTap) return;
  const pt = e.pointerType;
  if (pt === 'touch' || pt === 'pen' || window._touchActive) { e.preventDefault(); e.stopPropagation(); }
}, { capture: true });

// ═══════════════════════════════════════════
//  SOUND EFFECT MANAGER
//  Preloads all /sounds/*.ogg (see SFX_EXT_OVERRIDES) once via
//  Web Audio API, then plays overlapping copies on demand. Volume is read
//  from window._ppGetVolume at play time so the slider takes effect
//  immediately. `decodeAudioData` handles both wav and mp3 transparently
//  by sniffing the byte stream — the per-name extension only affects the
//  fetch URL.
// ═══════════════════════════════════════════

// Per-name file-extension overrides. Anything not listed here is loaded
// from /sounds/{name}.ogg. Listed names use their explicit extension —
// the decode path doesn't care, browsers auto-detect format.
// v350: Standard ist jetzt OGG Vorbis statt WAV. Die 52 Effektklaenge
// lagen unkomprimiert vor (16 MB) und werden ALLE bei jedem
// Seitenaufruf vorgeladen — das war der groesste Einzelposten der
// ausgehenden Bandbreite. Als OGG q4 sind es 0,73 MB, also ein
// Zwanzigstel, bei fuer kurze Effekte nicht hoerbarem Unterschied.
// `decodeAudioData` schnueffelt ohnehin am Bytestrom, die Endung
// betrifft nur die Abruf-URL.
const SFX_EXT_OVERRIDES = {};

const SFX_NAMES = [
  'ability_activate', 'ascension', 'attack_ram', 'buff', 'burn',
  'chain_add', 'creature_destroyed', 'critical_strike', 'damage',
  'ddg_manifest', 'debuff', 'defeat', 'discard', 'draw',
  'elem_acid', 'elem_biomancy', 'elem_dark', 'elem_fire', 'elem_holy',
  'elem_ice', 'elem_lightning', 'elem_water', 'elem_wind',
  'gold_gain', 'heal', 'heavy_impact', 'hero_death', 'jumpscare',
  'laser',
  'match_found', 'match_start', 'negate', 'orbital_laser', 'ping',
  'placement', 'poison', 'projectile', 'reveal', 'revive',
  'shop_purchase', 'shuffle', 'slash', 'spell_cast', 'status_remove',
  'summon', 'sunglasses_drop', 'turn_start', 'ui_cancel', 'ui_click',
  'ui_error', 'ui_prompt_open', 'victory',
  'doom_tick',   // v1421: Uhrzeiger-Tick der Doom Clock (synthetisiert)
  // Shop-Pull-Inszenierung (synthetisiert, scripts/sfx/pull-sounds.py)
  'pull_circle', 'pull_crack', 'pull_note', 'pull_swell', 'pull_shatter', 'pull_reveal', 'pull_sparkle',
  'phoenix_cry', 'explosion_big',   // Phönix-Schrei und große Explosion (synthetisiert, scripts/sfx/phoenix-sounds.py; app-fx-139.jsx)
  'war_horn',    // Kriegshorn von Tharx (synthetisiert, scripts/sfx/war-horn.py)
  'footstep',    // Schritte in der Kampagne (synthetisiert, scripts/sfx/footstep.py; academy/src/engine.js)
];

let _sfxCtx = null;
const _sfxBytes = {};       // name → ArrayBuffer (fetched up-front, no ctx needed)
const _sfxBuffers = {};     // name → AudioBuffer (decoded once ctx exists)
const _sfxMissing = {};     // name → true if 404 (skip silently)
const _sfxRecentPlays = {}; // name → timestamp (dedupe rapid duplicates)
const _sfxCategoryPlays = {}; // category → timestamp (cross-sound dedupe, e.g. 'effect' collapses spell_cast + zone-anim + status-apply into one play)
const _activeOneShots = {};   // name → { src, gain } for sounds we may need to stop mid-play (victory / defeat fanfares)

function _getSfxCtx() {
  if (_sfxCtx) return _sfxCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { _sfxCtx = new AC(); } catch { return null; }
  return _sfxCtx;
}
// ★ v1257: auch dem BGM-Looper in app-main zugaenglich — Browser
// deckeln die Zahl der AudioContexte je Seite, darum teilen sich
// SFX und Musik denselben. Querbezuege laufen hier ueber window.*
// (Konvention, siehe build.js-Kopf), nicht ueber nackte Globals.
window._ppSfxCtxHolen = _getSfxCtx;

// Fetch the bytes now; decoding is deferred until the AudioContext exists
// (first user gesture), so no browsers emit the "AudioContext was not
// allowed to start" warning on page load.
function _fetchSfxBytes(name) {
  if (_sfxBytes[name] || _sfxMissing[name]) return;
  const ext = SFX_EXT_OVERRIDES[name] || 'ogg';   // v350: war 'wav'
  fetch(`/sounds/${name}.${ext}`)
    .then(r => { if (!r.ok) throw new Error('404'); return r.arrayBuffer(); })
    .then(buf => {
      _sfxBytes[name] = buf;
      if (_sfxCtx) _decodeSfxBytes(name); // decode immediately if ctx exists
    })
    .catch(() => { _sfxMissing[name] = true; });
}

function _decodeSfxBytes(name) {
  const ctx = _sfxCtx;
  if (!ctx || !_sfxBytes[name] || _sfxBuffers[name]) return;
  // decodeAudioData transfers the buffer on success; keep a copy to allow
  // retry if decoding fails on the first attempt.
  const copy = _sfxBytes[name].slice(0);
  ctx.decodeAudioData(copy, (buf) => { _sfxBuffers[name] = buf; }, () => { _sfxMissing[name] = true; });
}

function _initSoundManager() {
  if (typeof window === 'undefined') return;
  // Fetch raw bytes for every SFX up-front. No AudioContext needed.
  for (const name of SFX_NAMES) _fetchSfxBytes(name);
}

// Effective audio volume persisted from the user's last session. Used as the
// fallback BEFORE <VolumeControl> mounts and registers window._ppGetVolume —
// so a player who muted last session stays muted from the very first frame
// (login / auth screen) instead of hearing audio until the menu loads.
// Standard-Lautstaerke fuer alle, die noch nichts eingestellt haben.
// Al 17.8.: „viel zu laut; halbiere den Default" — 0.4 → 0.2. EINE
// Konstante, weil der Wert vorher an drei Stellen stand (Vorlade-Helfer,
// Regler-Zustand, Rueckfall im catch) und beim naechsten Dreh sonst
// wieder auseinanderlaufen wuerde.
const DEFAULT_VOLUME = 0.2;

function _ppPersistedVolume() {
  try {
    if (localStorage.getItem('pp_muted') === '1') return 0;
    const v = parseFloat(localStorage.getItem('pp_volume'));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}
window._ppPersistedVolume = _ppPersistedVolume;

// ═══ EFFEKT-PEGEL RELATIV ZUR MUSIK (v842) ═══════════════════════════════
// Al, 9.9. (Android): „Sounds sind relativ zur Musik auf dem Handy
// deutlich leiser als auf dem PC." Die Rechnung ist auf beiden gleich
// (Musik = Regler, Effekte = Regler × 0,33), der Unterschied kommt vom
// Geraet — Telefonlautsprecher nehmen kurzen, tiefen Klaengen die Wucht,
// waehrend die Musik ihre Mitten behaelt. Deshalb ist der Effektpegel
// jetzt ein EIGENER, pro Geraet gespeicherter Regler (Faktor 0,5–2,5
// auf die alte Rechnung), mit Vorgabe 1,0 an der Maus und 1,7 am
// Finger. Sichtbar als zweiter Schieber im Lautstaerke-Fenster.
// ★★ v1259 (Als Befund 20.9.): „Der Musik-Regler beeinflusst AUCH
// Sounds — die Sound-Lautstaerke setzt sich aus beidem zusammen, obwohl
// NUR der Sound-Regler verantwortlich sein sollte." Der v842-Regler war
// als FAKTOR auf die Musiklautstaerke gebaut (0,5–2,5); jetzt ist er ein
// eigener ABSOLUTER Pegel 0–1 wie der Musikregler. Stummschaltung
// (Rechtsklick) und ein verstecktes Tab gelten weiterhin fuer beide.
// Migration: ein alter Faktor wird einmalig in einen absoluten Wert
// umgerechnet (alte Musiklautstaerke × Faktor), damit niemand nach dem
// Update ploetzlich andere Pegel hat.
const SFX_VOLUME_KEY = 'pp_sfx_volume';
const SFX_GAIN_KEY_ALT = 'pp_sfx_gain';   // v842–v1258, nur noch fuer die Migration
function _ppDefaultSfxVolume() {
  // Telefonlautsprecher nehmen kurzen, tiefen Klaengen die Wucht
  // (Al 9.9.) — deshalb am Finger eine hoehere Vorgabe.
  try { return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 0.34 : 0.2; } catch { return 0.2; }
}
function _ppPersistedSfxVolume() {
  try {
    const v = parseFloat(localStorage.getItem(SFX_VOLUME_KEY));
    if (Number.isFinite(v)) return Math.max(0, Math.min(1, v));
    const altFaktor = parseFloat(localStorage.getItem(SFX_GAIN_KEY_ALT));
    if (Number.isFinite(altFaktor)) {
      const musik = parseFloat(localStorage.getItem('pp_volume'));
      const basis = Number.isFinite(musik) ? musik : DEFAULT_VOLUME;
      const migriert = Math.max(0, Math.min(1, basis * altFaktor));
      localStorage.setItem(SFX_VOLUME_KEY, String(migriert));
      localStorage.removeItem(SFX_GAIN_KEY_ALT);
      return migriert;
    }
    return _ppDefaultSfxVolume();
  } catch { return _ppDefaultSfxVolume(); }
}
window._ppSfxVolume = _ppPersistedSfxVolume();
window._ppSetSfxVolume = (v) => {
  window._ppSfxVolume = Math.max(0, Math.min(1, v));
  try { localStorage.setItem(SFX_VOLUME_KEY, String(window._ppSfxVolume)); } catch {}
};

function _sfxVolume() {
  // Nur der Effektregler — plus Stummschaltung/verstecktes Tab, die
  // <VolumeControl> ueber _ppGetSfxVolume einrechnet. Vor dem Mount
  // gilt der gespeicherte Wert (bei gespeicherter Stummschaltung 0).
  let v;
  if (window._ppGetSfxVolume) v = window._ppGetSfxVolume();
  else {
    try { v = localStorage.getItem('pp_muted') === '1' ? 0 : window._ppSfxVolume; } catch { v = window._ppSfxVolume; }
  }
  return Math.max(0, Math.min(1, typeof v === 'number' ? v : 0.2));
}

// Per-sound intrinsic volume. Applied on top of master + per-call volume.
// Tune here when a specific sample is mastered louder/quieter than the rest.
const SFX_VOLUME_OVERRIDES = {
  ui_click: 0.5,
};

// Global SFX attenuation applied on top of EVERY other gain factor
// (master volume, intrinsic override, per-call `opts.volume`). The mix
// is hot overall; this pulls every effect down without touching the
// user-facing volume slider or any per-sound tuning. 0.66 wasn't
// enough; dropped to 0.33 based on user feedback.
const SFX_MASTER_MULTIPLIER = 0.33;

/**
 * Play a sound effect.
 *   name        — filename without extension, e.g. 'draw', 'damage', 'victory'
 *   opts.volume — multiplier applied to master volume (default 1.0)
 *   opts.rate     — playback rate, e.g. 0.6 to pitch down (default 1.0)
 *   opts.dedupe   — if >0, suppress repeated plays of the same name within N ms
 *   opts.delay    — ms to wait before playing (used to sync with animations)
 *   opts.category — cross-name dedupe bucket, e.g. 'effect' collapses all
 *                   spell_cast / zone-animation / status-apply sounds into the
 *                   first one that fires within opts.categoryDedupe ms
 *   opts.categoryDedupe — window for opts.category (default SFX_KATEGORIE_FENSTER_MS = 120 ms, nur GLEICHZEITIGE Klänge)
 */
// ★ Befund 11.12.2026 (Al: „Der Impact-Sound von Rockfall scheint nur zu passieren, wenn ein Ziel wirklich getroffen und geschädigt wird
// — kannst du diese Problemklasse allgemein fixen?"). Die Sammelkategorie 'effect' sperrte 400 ms lang JEDEN weiteren Effekt-Klang. Damit
// verschluckte ein früher Klang (Aktivierung, Abwehr, Status, Beschwörung …) den Klang eines späteren BILDZEITPUNKTS — Aufprall, Einschlag,
// Landung —, und hörbar blieb dort nur der Schadensklang. Dieselbe Klasse wurde vorher Karte für Karte umgangen (Magic Hammer, Doom-Counter,
// Opfer-Messer, Elixir, Burning Finger, Aggressive Town Guard …). Ton-Regel (CLAUDE.md): jeder Bildzeitpunkt trägt seinen Klang. Die
// Kategorie faltet deshalb nur noch, was im SELBEN Augenblick kommt (Angriff + Status + Zonen-Bild aus einem Zustands-Takt); ein Klang
// mehr als 120 ms danach ist ein eigener Moment und klingt.
const SFX_KATEGORIE_FENSTER_MS = 120;
// Sounds that are virtually always called from multiple overlapping
// handlers (Escape keypress fires both the global ui_cancel handler
// and any per-screen Escape handler that closes its own overlay; cancel
// button clicks similarly bubble through multiple click listeners).
// We auto-default these to a short dedupe window so the call sites
// don't all have to remember `{ dedupe: 80 }` themselves — the
// resulting double-/triple-fire of the cancel chime is one of the
// most-reported QoL papercuts.
// `spell_cast` (10.10.): der Zauberklang belegt den Slot 'effect' nicht mehr (s. `spell_played`) — damit Zonen-Eintraege, die selbst
// `spell_cast` spielen (music_notes, time_rewind …), nicht zum zweiten Mal direkt nach dem Log-Klang erklingen, gilt hier dieselbe
// 400-ms-Faltung wie zuvor ueber die Kategorie.
const _AUTO_DEDUPE_SFX = { ui_cancel: 250, ui_click: 60, spell_cast: 400 };

// Wann ein Klang zuletzt WIRKLICH lief (auch ohne `dedupe`), für `ppSummonNachklang`.
const _sfxZuletzt = {};
/** Klang zum `summon_effect` (Goldglanz auf dem Platz): eine von einem EFFEKT gelegte Karte (Layn, Army of the Cute, Necromancy …) loggt kein `creature_summoned` und
 *  landete stumm. Kam in diesem Augenblick schon ein Beschwörungs- oder Ablegeklang aus dem Log, bleibt es bei dem. */
function ppSummonNachklang() {
  setTimeout(() => {
    const t = performance.now();
    if (t - (_sfxZuletzt.summon || -1e9) < 260 || t - (_sfxZuletzt.placement || -1e9) < 260) return;
    playSFX('summon', { category: null });
  }, 90);
}
window.ppSummonNachklang = ppSummonNachklang;

function playSFX(name, opts = {}) {
  if (!name) return;
  // ── Verzoegerte Klaenge werden VERZOEGERT beurteilt (v702) ────────
  // Die Dedupe-Pruefungen unten (gleicher Name, Kategorie „effect")
  // liefen bisher zur AUFRUFZEIT — ein Klang mit `delay: 800` wurde
  // also von einem Effekt-Klang verschluckt, der 200 ms VOR dem Aufruf
  // gespielt hatte, obwohl er selbst erst eine Sekunde spaeter kommen
  // sollte (Als Befund: Rolling Boulder blieb komplett stumm — die
  // Surprise-Aufdeckung hatte die Kategorie gerade belegt). Deshalb
  // wandert der ganze Aufruf hinter den Delay; die Pruefung findet dann
  // im Moment des tatsaechlichen Abspielens statt.
  if (opts.delay && opts.delay > 0) {
    const rest = { ...opts, delay: 0 };
    setTimeout(() => playSFX(name, rest), opts.delay);
    return;
  }
  const now = performance.now();
  // `nurStille: ms` — Begleitklang: entfällt, wenn in den letzten `ms` schon ein Spielklang lief (Klicks und Fenster der Oberfläche zählen nicht).
  if (opts.nurStille && Object.keys(_sfxZuletzt).some(n => !n.startsWith('ui_') && now - _sfxZuletzt[n] < opts.nurStille)) return;
  // Zeitpunkt des letzten `draw` (auch eines abgewiesenen Aufrufs): der Puzzle-Editor spielt beim Loslassen einer gezogenen Karte den Klang der
  // Handkarten (`draw`) — hat die Ablage (Hand, Stapel, Umsortieren) waehrenddessen schon eines gespielt, entfaellt er (sonst zweimal).
  if (name === 'draw') window._ppDrawT = now;
  // Apply an auto-dedupe default for known UI sounds when the caller
  // didn't pass an explicit `dedupe`. Explicit `dedupe: 0` from a
  // caller still wins (treated as "I really do want every call to
  // play"). We test for `opts.dedupe == null` so explicit zero stays
  // a deliberate opt-out.
  let dedupe = opts.dedupe;
  if (dedupe == null && _AUTO_DEDUPE_SFX[name] != null) {
    dedupe = _AUTO_DEDUPE_SFX[name];
  }
  // Same-name dedupe (batch draws, burn ticks, etc.).
  if (dedupe) {
    const last = _sfxRecentPlays[name] || 0;
    if (now - last < dedupe) return;
  }
  // Cross-name category dedupe. One attack = one "effect" sound: whichever
  // effect-class sound fires first (spell_cast, slash, elem_*, etc.) wins
  // and suppresses the rest for the dedupe window.
  if (opts.category) {
    const last = _sfxCategoryPlays[opts.category] || 0;
    if (now - last < (opts.categoryDedupe || SFX_KATEGORIE_FENSTER_MS)) return;
    _sfxCategoryPlays[opts.category] = now;
  }
  if (dedupe) _sfxRecentPlays[name] = now;
  _sfxZuletzt[name] = now;
  const intrinsic = SFX_VOLUME_OVERRIDES[name] != null ? SFX_VOLUME_OVERRIDES[name] : 1;
  const delaySec = opts.delay && opts.delay > 0 ? opts.delay / 1000 : 0;
  // Fanfare branch (victory / defeat) — same buffer pipeline as every
  // other SFX, but with BGM ducking and active-source tracking so the
  // fanfare can be cut off if the player leaves the result overlay
  // mid-playback. Source files are .mp3 (see SFX_EXT_OVERRIDES).
  if (name === 'victory' || name === 'defeat') {
    const ctx = _getSfxCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch {} }
    let buf = _sfxBuffers[name];
    if (!buf) {
      if (_sfxBytes[name]) { _decodeSfxBytes(name); buf = _sfxBuffers[name]; }
      if (!buf) {
        if (!_sfxMissing[name]) _fetchSfxBytes(name);
        return;
      }
    }
    // Duck the BGM while the fanfare plays; ramp it back in once playback
    // ends. The source is tracked in _activeOneShots so callers can stop
    // it mid-play via window.stopSFX (e.g. leaving the result overlay
    // while the fanfare is still running).
    const gainMul = _sfxVolume() * intrinsic * (opts.volume != null ? opts.volume : 1) * SFX_MASTER_MULTIPLIER;
    // If a previous fanfare is still playing, cut it off first.
    if (_activeOneShots[name]) {
      try { _activeOneShots[name].src.stop(); } catch {}
    }
    if (window._ppDuckBgm) window._ppDuckBgm('start');
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = opts.rate != null ? opts.rate : 1;
    const gain = ctx.createGain();
    gain.gain.value = gainMul;
    src.connect(gain).connect(ctx.destination);
    const clear = () => {
      if (_activeOneShots[name] && _activeOneShots[name].src === src) {
        delete _activeOneShots[name];
      }
      if (window._ppDuckBgm) window._ppDuckBgm('end');
    };
    src.onended = clear;
    _activeOneShots[name] = { src, gain };
    try { src.start(delaySec > 0 ? ctx.currentTime + delaySec : 0); }
    catch { clear(); }
    return;
  }
  // WAV branch — scheduled via AudioContext.currentTime so the delay is
  // sample-accurate and doesn't depend on setTimeout firing.
  const ctx = _getSfxCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') { try { ctx.resume(); } catch {} }
  let buf = _sfxBuffers[name];
  if (!buf) {
    if (_sfxBytes[name]) { _decodeSfxBytes(name); buf = _sfxBuffers[name]; }
    if (!buf) {
      if (!_sfxMissing[name]) _fetchSfxBytes(name);
      return;
    }
  }
  _playBuffer(ctx, buf, opts, intrinsic, delaySec);
}

function _playBuffer(ctx, buf, opts, intrinsic, delaySec) {
  if (ctx.state === 'suspended') { try { ctx.resume(); } catch {} }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = opts.rate != null ? opts.rate : 1;
  const gain = ctx.createGain();
  gain.gain.value = _sfxVolume() * intrinsic * (opts.volume != null ? opts.volume : 1) * SFX_MASTER_MULTIPLIER;
  src.connect(gain).connect(ctx.destination);
  try { src.start(delaySec > 0 ? ctx.currentTime + delaySec : 0); } catch {}
}

// ═══ AUDIO ENTSPERREN (Mobil-Befund: Tap-Screen und Login ohne Musik, Textbox-Klang verzoegert) ═══════
// Chrome/Samsung Internet/Safari lassen einen AudioContext nur aus einer ECHTEN Aktivierungsgeste heraus laufen: `click`, `pointerup`,
// `touchend`, `keydown`. `touchstart` zaehlt NICHT. Der alte Entsperrer hing an `touchstart`, rief dort `resume()` (wirkungslos) und
// entfernte sich danach selbst — der Kontext blieb auf dem Handy `suspended`, bis irgendein spaeterer Klick zufaellig ein `playSFX` ausloeste.
// Folge: Tap-Screen und Login ohne Musik, erste Klaenge verspaetet. Jetzt: die Entsperr-Horcher bleiben, bis der Kontext TATSAECHLICH laeuft
// (und kommen zurueck, wenn er wieder haengt, z.B. nach Tab-Wechsel / Anruf), und melden den Lauf per `pp-audio-running`.
// Ausserdem haelt ein unhoerbarer Dauerton den Audio-Ausgang des Handys wach (sonst braucht der erste Klang nach Stille spuerbar laenger).
if (typeof window !== 'undefined') {
  const GESTEN = ['pointerup', 'touchend', 'click', 'keydown', 'mousedown'];
  let _wach = false;
  const _haltWach = (ctx) => {
    if (_wach) return; _wach = true;
    try {
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);   // 1 s, kaum messbares Rauschen (-90 dB), laeuft in Schleife
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 6e-5;
      const q = ctx.createBufferSource(); q.buffer = buf; q.loop = true; q.connect(ctx.destination); q.start(0);
    } catch {}
  };
  const _laeuft = () => { const c = _sfxCtx; return !!(c && c.state === 'running'); };
  const _gemeldet = () => {
    const ctx = _sfxCtx; if (!ctx || ctx.state !== 'running') return;
    for (const name of SFX_NAMES) { if (_sfxBytes[name] && !_sfxBuffers[name]) _decodeSfxBytes(name); }
    _haltWach(ctx);
    GESTEN.forEach(t => window.removeEventListener(t, _entsperren, true));
    try { window.dispatchEvent(new Event('pp-audio-running')); } catch {}
  };
  const _scharf = () => GESTEN.forEach(t => window.addEventListener(t, _entsperren, { capture: true, passive: true }));
  function _entsperren() {
    const ctx = _getSfxCtx();
    if (!ctx) return;
    if (ctx.state === 'running') { _gemeldet(); return; }
    let p; try { p = ctx.resume(); } catch {}
    Promise.resolve(p).then(_gemeldet, () => {});
  }
  window.ppAudioEntsperren = _entsperren;
  window.ppAudioLaeuft = _laeuft;
  _scharf();
  // Sofortversuch beim Laden: Browser, die Ton ohne Geste erlauben (hohes Medien-Engagement, Seiteneinstellung „Ton zulassen“), starten die Musik
  // gleich; alle anderen lassen `resume()` offen, bis die erste Geste kommt (die Horcher oben).
  try { _entsperren(); } catch {}
  // Kontext schon beim Laden anlegen (startet suspendiert, ohne Warnung): so kann `statechange` beobachtet werden, und der erste Tipp
  // muss nur noch `resume()` rufen. Faellt der Kontext spaeter zurueck (iOS „interrupted", Tab-Wechsel), werden die Horcher neu gescharft.
  try {
    const c = _getSfxCtx();
    if (c) c.addEventListener('statechange', () => { if (c.state === 'running') _gemeldet(); else _scharf(); });
  } catch {}
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !_laeuft()) _scharf(); });
  _initSoundManager();
}

window.playSFX = playSFX;

/**
 * Stop an in-progress one-shot sound mid-play. Currently used for the
 * victory / defeat fanfares so they cut off when the player leaves the
 * result overlay. If `name` is omitted, every tracked one-shot is stopped.
 * Also fades the BGM back in via the standard un-duck hook.
 */
function stopSFX(name) {
  const keys = name ? [name] : Object.keys(_activeOneShots);
  for (const key of keys) {
    const entry = _activeOneShots[key];
    if (!entry) continue;
    try { entry.src.stop(); } catch {}
    try { entry.src.disconnect(); } catch {}
    try { entry.gain.disconnect(); } catch {}
    delete _activeOneShots[key];
  }
  // src.onended handles un-ducking when it fires normally; calling stop()
  // also triggers onended, so the duck-end ramp kicks in there.
}
window.stopSFX = stopSFX;

// ═══════════════════════════════════════════
//  SFX DISPATCHER — map action log entries / status names to sound files
// ═══════════════════════════════════════════

// Status → SFX. Positive/negative are handled as fallbacks by playSFXForStatus.
const STATUS_SFX = {
  frozen: 'elem_ice',
  burned: 'burn',
  poisoned: 'poison',
  stunned: 'elem_lightning',
  negated: 'elem_dark',
  shielded: 'elem_holy',
  immune: 'elem_holy',
  petrified: 'elem_dark',
  mummified: 'elem_dark',
  charmed: 'elem_dark',
  submerged: 'elem_water',
  terror: 'elem_dark',
};

// Statuses that represent something unambiguously negative; used when we
// need to infer buff vs debuff for generic "status added" cases.
const NEGATIVE_STATUSES = new Set([
  'frozen', 'burned', 'poisoned', 'stunned', 'negated', 'petrified',
  'mummified', 'charmed', 'submerged', 'terror',
]);

function playSFXForStatus(statusName) {
  if (!statusName) return;
  const key = String(statusName).toLowerCase();
  const mapped = STATUS_SFX[key];
  // Status applications fired alongside an attack (Blow of the Venom Snake
  // applying poison, etc.) collapse into the same 'effect' bucket as the
  // spell_cast / zone-anim sound, so one attack = one effect sound.
  if (mapped) { playSFX(mapped, { category: 'effect' }); return; }
  playSFX(NEGATIVE_STATUSES.has(key) ? 'debuff' : 'buff');
}

/**
 * Convert an action_log entry into a sound effect. Called from the log
 * handler in app-board.jsx. Returns quickly for types with no SFX.
 */
function playSFXForLog(entry) {
  if (!entry || !entry.type) return;
  const t = entry.type;
  switch (t) {
    // ── Card flow ─────────────────────────────
    case 'draw':
    case 'potion_draw':
    case 'nomu_draw':
      playSFX('draw', { dedupe: 40 });
      return;
    case 'discard':
    case 'forced_discard':
    case 'mill':
    case 'card_recycled':
      // card_recycled fires once per card returned to the deck (Deepsea
      // Stein, Spontaneous Reappearance, etc.). Treated as a discard-style
      // cue so the player hears each card go.
      playSFX('discard', { dedupe: 40 });
      return;
    // Card-specific discard logs that push straight to discardPile without
    // going through engine.discardFromHand(). The discardPile-grew watcher
    // catches most of these, but mapping them here guarantees the cue
    // regardless of sync ordering or batching.
    // Loeschungen (Deleted Pile). Ein eigener Klang existiert nicht;
    // semantisch ist es derselbe Vorgang wie ein Abwurf — Karte
    // verlaesst ihren Ort und landet auf einem Stapel. Der Flug in den
    // Deleted Pile klingt in app-board.jsx bereits je Karte, die
    // Dedupe-Zeit unterdrueckt die Doppelung.
    // Resilient Monkee (v347): Schutzschild — derselbe Klang wie andere
    // Schutz-/Buff-Effekte.
    case 'resilient_monkee_shield':
      playSFX('buff', { dedupe: 60 });
      return;
    case 'card_deleted':
    // Erzwungenes LOESCHEN war stumm, obwohl das erzwungene
    // ABWERFEN (`forced_discard`) laengst klingt — derselbe
    // Vorgang, nur mit anderem Zielstapel. Aufgefallen an den
    // Debt-O-Tron-Kosten (Als Report 16.8.), betrifft aber jeden
    // `actionPromptForceDiscard(..., deleteMode: true)`.
    case 'forced_delete':
    // v1261 (Als Befund 21.9.): das Handlimit (Pollution: loeschen,
    // sonst: abwerfen) loggt `hand_limit_deleted` / `hand_limit_discard`
    // — beide klingen wie ein Abwurf.
    case 'hand_limit_deleted':
    case 'hand_limit_discard':
    case 'rebelliokai_discard_delete':
    case 'cybug_fuel_delete':
    case 'vacarn_delete_redirect':
    case 'timeless_king_zi_delete':
    case 'skeleton_priest_delete':
    case 'shard_delete':
    case 'magenta_discard':
    case 'arthor_discard':
    case 'ballad_discard':
    case 'country_discard':
    case 'grunge_discard':
    case 'choir_discard':
    case 'mana_beacon_discard':
    case 'inventing_discard_draw':
      playSFX('discard', { dedupe: 40 });
      return;
    // Elixir of Immortality & Co. („Place openly"-Potions): der Klang haengt NICHT mehr allein an der Permanent-Animation (die ihn wegen der
    // 400-ms-Effekt-Sperre schlucken konnte — Befund: Elixir stumm). Das Log liefert ihn zusaetzlich; die gemeinsame Dedupe-Zeit (900 ms auf
    // `revive`) verhindert doppelte Wiedergabe.
    case 'potion_placed_open':
      playSFX('revive', { dedupe: 900, category: null });
      return;
    case 'shuffle_back':
      playSFX('shuffle');
      return;
    case 'deck_search':
    case 'card_added_to_hand':
    case 'surprise_activated':
      playSFX('reveal');
      return;

    // ── Play / summon / placement ─────────────
    case 'creature_summoned':
    case 'token_placed':
      playSFX('summon', { category: 'effect' });
      return;
    case 'placement':
    case 'area_placed':
    case 'move':
    case 'support_zone_relocated':
    case 'hero_stolen':
    case 'creature_stolen':
    case 'ability_attached':
    case 'surprise_set':
    // ★ 20.10. (Als Befund: „Eine Surprise-Creature mit dem eigenen Effekt wieder verdeckt zu setzen, spielt noch keinen Sound
    // ab"): `surpriseCreatureReset` (Pure Advantage Camel, Afflicted Vermin/Pests, Cactus Creature, Noble Mummy Guards, Mummy
    // Maker Machine) loggt `surprise_reset`. Die Sand-Animation (`sand_reset`) bleibt bewusst stumm — der Klang kommt wie beim
    // Setzen aus dem Log.
    case 'surprise_reset':
    case 'artifact_equipped':
    case 'equip_placed':   // Ausrüstung, die ein Effekt anlegt (Lolek, The Weather Orchestra, Coolness-Stack)
    case 'artifact_creature_placed':
      playSFX('placement');
      return;

    // ── Turn / match flow ─────────────────────
    case 'turn_start':
      playSFX('turn_start');
      return;
    case 'phase_start':
      // Phase transitions. Dedupe 500ms covers the case where the player
      // clicked the Advance Phase button (which already plays ui_click via
      // the delegated listener) — that sound wins; this is the fallback for
      // auto phase changes.
      playSFX('ui_click', { dedupe: 500 });
      return;
    // 'all_heroes_dead' intentionally not mapped — victory/defeat fires from
    // the board's result useEffect, which also covers surrender and other
    // paths that set gameState.result without going through the engine log.

    // ── Damage / heal / death ─────────────────
    // AoE effects (Dark Deepsea God, etc.) hit multiple targets in quick
    // succession — we collapse those into one cue each instead of a
    // staccato burst. Dedupe windows are sized to cover the engine's
    // inter-target delays (~200ms) while staying short enough that
    // back-to-back SEPARATE events (two spells in the same turn) still
    // each play.
    case 'damage':
    case 'creature_damage':
    case 'recoil':
    case 'heal_reversed':
      // Status ticks (burn/poison) already fire a dedicated cue via
      // burn_damage / poison_damage; the engine also emits this generic
      // damage log alongside them, so suppress it for status sources.
      if (entry.source === 'Burn' || entry.source === 'Poison') return;
      playSFX('damage', { dedupe: 250 });
      return;
    case 'heal':
    case 'heal_creature':
      playSFX('heal', { dedupe: 250 });
      return;
    case 'hero_ko':
    case 'force_kill':
      playSFX('hero_death', { dedupe: 300 });
      return;
    case 'destroy':
    case 'creature_destroyed':
    case 'island_zone_defeat':
      playSFX('creature_destroyed', { dedupe: 250 });
      return;
    case 'hero_revived':
      playSFX('revive');
      return;
    case 'burn_damage':
      playSFX('burn', { dedupe: 50 });
      return;
    case 'poison_damage':
      playSFX('poison', { dedupe: 50 });
      return;

    // ── Resources ─────────────────────────────
    case 'gold_gain':
    case 'gold_steal':
      // Ein Diebstahl klingt ueber seinen Muenzflug (`ev_gold_steal_burst`) — sein Gewinn-/Diebstahl-Log kommt gleich danach und braeuchte keinen zweiten Klang.
      if (window._goldStealSfxAt && performance.now() - window._goldStealSfxAt < 1200) return;
    // Logan, the Investment Monkee: Einzahlen und die Gold-Auszahlung
    // benutzen denselben Muenzklang. Der Schaden-Zweig laeuft ueber die
    // normalen Schaden-Ereignisse und braucht hier nichts.
    case 'logan_invest':
    case 'logan_payout_gold':
      playSFX('gold_gain', { dedupe: 30 });
      return;

    // ── Stats / buffs / debuffs ───────────────
    // Dedupe ~150ms collapses the burst of buff_add / atk_grant /
    // max_hp_increase that fires at puzzle start (or any mass-stat update)
    // into a single cue, without suppressing back-to-back buffs across turns.
    case 'level_change':
      playSFX((entry.delta || 0) >= 0 ? 'buff' : 'debuff', { dedupe: 150 });
      return;
    case 'max_hp_increase':
    case 'buff_add':
    case 'atk_grant':
      playSFX('buff', { dedupe: 150 });
      return;
    case 'max_hp_decrease':
    case 'buff_remove':
    case 'atk_revoke':
      playSFX('debuff', { dedupe: 150 });
      return;

    // ── Statuses ──────────────────────────────
    case 'status_add':
      playSFXForStatus(entry.status);
      return;
    case 'status_remove':
    case 'status_removed':
      playSFX('status_remove');
      return;

    // ── Negation ──────────────────────────────
    case 'card_negated':
    case 'effect_negated':
    case 'creature_negated':
    case 'anti_magic_enchantment_negate':
      playSFX('negate');
      return;

    // ── Ascension / special ───────────────────
    case 'hero_ascension':
      playSFX('ascension');
      return;
    // True Form / Open Invitation / Tri Ad: eine Form wird nur GELEGT (kein Aufstieg) bzw. wieder abgelegt — der Morph braucht trotzdem Klang.
    case 'hero_form_placed':
      playSFX('ascension');
      return;
    case 'hero_form_returned':
      playSFX('debuff');
      setTimeout(() => playSFX('status_remove', { dedupe: 0 }), 260);
      return;
    case 'reaction_activated':
      playSFX('chain_add');
      return;

    // ── Card played ──
    // spell_played fires for Spells/Attacks, card_played for Potions/Artifacts,
    // immediate_action for cards auto-played by another card's effect. All
    // go into the 'effect' category so exactly one "cast-class" sound fires
    // per attack/spell/creature (the first one to arrive wins — subsequent
    // zone-animation sounds and status-apply cues within the dedupe window
    // are suppressed).
    case 'spell_played':
      // ★ 10.10. (Sweep stummer Effekte): der Zauberklang belegt den Slot 'effect' NICHT mehr. Bei Zaubern mit Zielwahl loggt der
      // Server `spell_played` im Moment der BESTAETIGTEN Zielwahl (`_firePendingPlayLog`) — also ~100-300 ms VOR dem Bild; der Klang
      // hielt den Slot 400 ms besetzt und verschluckte damit den Klang der Animation selbst (Burning Finger: stummer Slash; dasselbe
      // traf jeden aelteren Zauber, dessen Animationsklang frueh sitzt). Jetzt sind beide hoerbar; `dedupe` faltet das Doppel aus
      // Kettenaufloesung und Log weiter zu EINEM Zauberklang.
      playSFX('spell_cast', { dedupe: 400 });
      return;
    case 'card_played': {
      const ct = entry.cardType;
      // Potions: rely on the potion's own animationType for the effect
      // sound (Poison Vial → poison, Acid Vial → elem_acid, etc.). The
      // generic spell_cast would otherwise win the 'effect' dedupe slot
      // and suppress the specific potion cue.
      if (ct === 'Artifact') { playSFX('placement'); return; }
      // ★ v1263 (Als Befund 21.9.: „Elixir of Immortality spielt beim
      // Ausspielen keinen Sound"). Permanents hatten keinen eigenen
      // Klang — Potions verlassen sich auf ihre Zonen-Animation, ein
      // Permanent hat keine. `placement` wie beim Artefakt.
      if (ct === 'Permanent') { playSFX('placement'); return; }
      return;
    }
    case 'immediate_action': {
      const ct = entry.cardType;
      if (ct === 'Spell') { playSFX('spell_cast', { dedupe: 400 }); return; }   // ohne Slot 'effect' — s. `spell_played`
      if (ct === 'Artifact' || ct === 'Permanent') { playSFX('placement'); return; }
      return; // Creature handled by 'creature_summoned'; Potions rely on zone-anim sound
    }

    // Silent: phase_start, ame_*, damage_blocked, damage_capped,
    // status_blocked, gold_spend, destroy_blocked, *_fizzle, etc.
    default:
      return;
  }
}

window.playSFXForLog = playSFXForLog;
window.playSFXForStatus = playSFXForStatus;

// play_zone_animation events carry a `type` field naming the animation.
// Most animations have a corresponding action_log entry that already plays
// the right sound, so we only map the ones that are animation-only or need
// a distinctive layer (e.g. orbital laser pitched down).
const ZONE_ANIM_SFX = {
  // Kazena, the Storming Rebel (app-fx-134): zwei Böen, die zweite trägt die Windhose weiter
  wind_burst: [
    { name: 'elem_wind', opts: { rate: 0.9, volume: 0.9, category: null } },
    { name: 'elem_wind', opts: { rate: 1.1, volume: 0.6, delay: 700, category: null, dedupe: 0 } },
  ],
  // v1421: Doom Counter auf die Doom Clock — schwerer Uhrzeiger-Tick.
  doom_counter:            { name: 'doom_tick', opts: { volume: 1.5 } },
  // Land Sharks (v785): das Zuschnappen des Gebisses. Einen eigenen
  // Biss-Klang gibt es im 52er-Katalog nicht; `slash` ist der einzige
  // schneidende Anschlag und wird hier TIEFER gefahren, damit er nach
  // Kiefer statt nach Klinge klingt. Der Verzug trifft den Moment, in
  // dem die Zahnreihen aufeinandertreffen (~310 ms im Keyframe).
  //
  // Bei mehreren Zielen feuern alle Bisse in einem Rahmen — die
  // 'effect'-Sammelkategorie laesst genau EINEN Klang durch, statt drei
  // uebereinanderliegende. Genau so soll es sein (Bauregel 7 der
  // SFX-Familie: gleichzeitige Effekte duerfen nicht matschen).
  shark_bite:              { name: 'slash', opts: { rate: 0.72, volume: 1, delay: 290 } },
  // Shattered Trident (v660): rosa Glas zerspringt auf dem Ziel. Ein
  // eigener Glas-Klang fehlt im 52er-Katalog — `elem_ice` (kristallin)
  // hoeher gefahren ist das naechstliegende; der Verzug trifft den
  // Moment, in dem die Scheibe bricht (~220 ms nach Mount).
  // Spielgestalter 16.12.2026: Splittersturm statt Scheibe — erst saugt ein Wind die Funken in die Mitte (0–220 ms), dann bricht das Glas (220 ms).
  pink_glass_shatter:      [{ name: 'elem_wind', opts: { rate: 1.45, volume: 0.5, delay: 1 } }, { name: 'elem_ice', opts: { rate: 1.35, volume: 0.95, delay: 220 } }],
  // Glass Sword (v810): tuerkise Scherben, etwas heller als der Trident.
  glass_shatter:           [{ name: 'elem_wind', opts: { rate: 1.55, volume: 0.5, delay: 1 } }, { name: 'elem_ice', opts: { rate: 1.55, volume: 0.9, delay: 220 } }],
  // Kernschlag (Doomsday Bomb, v580). Einen eigenen Explosionsklang
  // gibt es im 52er-Katalog nicht — `heavy_impact` ist der einzige
  // Kandidat und wird hier TIEFER und lauter gefahren als bei der
  // normalen `explosion` (rate 0.75), damit der Unterschied zwischen
  // einem Treffer und dem Kernschlag hoerbar ist. Der Verzug trifft
  // den Moment, in dem der Feuerball steht.
  nuke_blast:              { name: 'heavy_impact', opts: { rate: 0.45, volume: 1, delay: 120 } },
  // Logan — verfallene Invest Counter. `debuff` ist der vorhandene
  // „etwas wurde weggenommen"-Klang; einen eigenen Muenzverfall-Klang
  // gibt es nicht, und `gold_gain` waere hier genau verkehrt herum.
  invest_counters_lost:    { name: 'debuff' },
  // Kent: ins Minus gerutscht. Derselbe „weggenommen"-Klang, tiefer
  // abgespielt — Schulden sind die schwerere Variante desselben Vorgangs.
  debt_incurred:           { name: 'debuff', opts: { rate: 0.75 } },
  // Missing Parts: Flammen. `burn` ist der vorhandene Brand-Klang;
  // etwas tiefer abgespielt, damit ein 10x-Schulden-Treffer wuchtiger
  // klingt als ein normaler Brandschaden.
  debt_flames:             { name: 'burn', opts: { rate: 0.85 } },
  // Realmniversal Emperor (v941) — kosmische Verzerrung. Zwei Lagen:
  // `elem_dark` tief und sofort ist das Aufreissen (uebernimmt die
  // 'effect'-Sammelkategorie und faellt damit bei mehreren gleichzeitig
  // getroffenen Helden zu EINEM Klang zusammen), `ddg_manifest` auf dem
  // Hoehepunkt der Verzerrung ist der Schlag. Der zweite Teil laeuft
  // bewusst OHNE Kategorie (sonst schluckt ihn die eigene erste Lage)
  // und deduped ueber den NAMEN — sonst spielte er drei Mal
  // uebereinander. 320 + 100 ms Einbau-Versatz treffen den Ring
  // (`cosmicWarpRing` ab 260 ms, Spitze ~480 ms).
  cosmic_distortion: [
    { name: 'elem_dark',    opts: { rate: 0.6, volume: 1.0 } },
    { name: 'ddg_manifest', opts: { rate: 1.1, volume: 1.0, delay: 320, category: null, dedupe: 700 } },
  ],
  // Wavilion (v943) — buffender Wasserzauber. Zwei Lagen: `elem_water`
  // sofort ist die aufsteigende Saeule (uebernimmt die Sammelkategorie
  // 'effect'), `buff` bei 500 ms ist der Segen, der sich oben absetzt
  // (Ring + Aufleuchten ab 600 ms im Keyframe, minus 100 ms
  // Einbau-Versatz). Zweite Lage OHNE Kategorie, sonst schluckt sie die
  // eigene erste — und mit Namens-Dedupe, falls zwei Wavilions beim
  // selben Helden gleichzeitig ausloesen.
  water_blessing: [
    { name: 'elem_water', opts: { rate: 0.95, volume: 1.0 } },
    { name: 'buff',       opts: { rate: 1.1, volume: 0.9, delay: 500, category: null, dedupe: 600 } },
  ],
  // Aquanian Orkallion (v944) — der brettweite Strudel. Zwei Lagen:
  // `elem_water` tief und sofort ist das Aufreissen des Trichters,
  // `elem_wind` tiefer und leiser bei 620 ms der Sog, wenn die Ringe
  // auf voller Drehzahl laufen. Zweite Lage ohne Kategorie (sonst
  // schluckt die erste sie) und mit Namens-Dedupe. Der Strudel laeuft
  // je Ereignis genau einmal, ein Dedupe auf der ersten Lage braucht es
  // deshalb nicht.
  maelstrom: [
    { name: 'elem_water', opts: { rate: 0.5, volume: 1.2 } },
    { name: 'elem_wind',  opts: { rate: 0.65, volume: 0.75, delay: 620, category: null, dedupe: 900 } },
  ],
  // Skullmael's Greatsword (v954) — die untote Wiederbelebung. Zwei
  // Lagen: `elem_dark` tief und sofort ist der sich oeffnende
  // Runenkreis, `summon` beim dunklen Blitz (760 ms im Keyframe minus
  // 100 ms Einbau-Versatz) ist der Moment, in dem die Kreatur steht.
  // Bewusst ein eigener Eintrag statt `necromancy_summon`: der Klang
  // haengt am Typ, und die Ability soll weiter nur ihren Schaedelknall
  // haben.
  // „Midnight Assault" (v1293): drei Lagen fuer drei Momente — die
  // Nacht faellt (`elem_dark`, hoch und leise), der Schnitt selbst
  // (`slash`, hell gestimmt, bei 280 ms mit dem Bild) und der Nachhall
  // des Treffers (`critical_strike`, tiefer). Spaetere Lagen ohne
  // Kategorie, sonst schluckt sie die erste (CARD_API ⑤).
  assassination_cut: [
    { name: 'elem_dark',       opts: { rate: 1.35, volume: 0.55 } },
    { name: 'slash',           opts: { rate: 1.3,  volume: 1.0, delay: 280, category: null, dedupe: 300 } },
    { name: 'critical_strike', opts: { rate: 0.85, volume: 0.7, delay: 330, category: null, dedupe: 300 } },
  ],
  // Creature-Surprise springt aus ihrer Zone (Camel & Co.): Aufdeck-Knacks
  // plus helles Funkeln — die zweite Lage ohne Kategorie, sonst schluckt sie die erste.
  surprise_creature_reveal: [
    { name: 'ability_activate', opts: { rate: 1.5, volume: 0.8 } },
    { name: 'buff',             opts: { rate: 1.7, volume: 0.55, delay: 140, category: null, dedupe: 0 } },
  ],
  undead_revival: [
    { name: 'elem_dark', opts: { rate: 0.8, volume: 1.0 } },
    { name: 'summon',    opts: { rate: 0.85, volume: 0.9, delay: 660, category: null, dedupe: 700 } },
  ],
  // Golden Exploding Skull (v955) — die goldene Explosion. Zwei Lagen:
  // `heavy_impact` sofort ist der Knall (übernimmt die Sammelkategorie
  // 'effect' und faellt bei mehreren getroffenen Zielen zu EINEM
  // Klang zusammen), `gold_gain` bei 320 ms ist der Muenzregen — ohne
  // Kategorie, sonst schluckt ihn die eigene erste Lage, und mit
  // Namens-Dedupe, damit er bei vier Zielen nicht vierfach klingt.
  // ★ v1127 („Giant Exploding Skull", Al 15.9.: „Ausserdem fehlt der
  // Explosion noch ein Sound!"). DREI Lagen, weil die Detonation drei
  // Momente hat und ein einzelner Knall sie flach klingen liesse:
  //   • `heavy_impact` sofort, tief und laut — der Knall selbst;
  //   • ein zweiter, tiefer gestimmter bei 90 ms — die Druckwelle, die
  //     im Bild als Schockring laeuft;
  //   • `elem_fire` bei 260 ms fuer die Glut, die nachbrennt.
  // Die beiden spaeteren ohne Kategorie, sonst schluckt sie die erste
  // Lage; mit eigenem Dedupe, damit eine Kette aus zwei Skulls nicht
  // sechsfach knallt.
  skull_detonation: [
    { name: 'heavy_impact', opts: { rate: 0.72, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 0.5,  volume: 0.85, delay: 90,  category: null, dedupe: 500 } },
    { name: 'elem_fire',    opts: { rate: 0.85, volume: 0.7,  delay: 260, category: null, dedupe: 600 } },
  ],
  // Test Dummy: Peilton beim Zusammenschnüren, hartes Einrasten, dumpfer Nachschlag.
  test_dummy_lure: [
    { name: 'ping',         opts: { rate: 0.8, volume: 0.7 } },
    { name: 'pull_crack',   opts: { rate: 1.1, volume: 0.8, delay: 440, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.4, volume: 0.45, delay: 470, category: null, dedupe: 0 } },
  ],
  // Undead Guardian Angel: dunkle Nekromantie. Bonus-Leben: Runenkreis (tief), das Herz steigt (`buff`), pocht, sinkt in die Brust. Rettung: Runen, Säule, kreisende Schädel, Blitz der Wiederkehr bei 1250 ms.
  undead_bonus_life: [
    { name: 'elem_dark', opts: { rate: 0.7,  volume: 1.0, category: null, dedupe: 0 } },
    { name: 'buff',      opts: { rate: 0.6,  volume: 0.8, delay: 300, category: null, dedupe: 0 } },
    { name: 'doom_tick', opts: { rate: 0.8,  volume: 0.8, delay: 820, category: null, dedupe: 0 } },
    { name: 'doom_tick', opts: { rate: 0.9,  volume: 0.8, delay: 980, category: null, dedupe: 0 } },
    { name: 'elem_dark', opts: { rate: 0.5,  volume: 0.8, delay: 1400, category: null, dedupe: 0 } },
  ],
  undead_guardian_revival: [
    { name: 'elem_dark',  opts: { rate: 0.6, volume: 1.0, category: null, dedupe: 0 } },
    { name: 'pull_swell', opts: { rate: 0.6, volume: 0.9, delay: 250, category: null, dedupe: 0 } },
    { name: 'elem_dark',  opts: { rate: 0.8, volume: 0.9, delay: 700, category: null, dedupe: 0 } },
    { name: 'revive',     opts: { rate: 0.75, volume: 1.0, delay: 1180, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.7, delay: 1250, category: null, dedupe: 0 } },
    { name: 'elem_dark',  opts: { rate: 0.5, volume: 0.8, delay: 1500, category: null, dedupe: 0 } },
  ],
  // Trident Spirit - Hammer Absorbed: Runenkreis (Aufbau), Dreizack und Hammer kreisen (Sog), Verschmelzung (Aufprall) bei ~850 ms, Heilung/Wiederkehr bei 1000 ms.
  trident_absorbed_ascend: [
    { name: 'buff',         opts: { rate: 0.8, volume: 0.8, category: null, dedupe: 0 } },
    { name: 'pull_swell',   opts: { rate: 0.9, volume: 0.9, delay: 150, category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 1.2, volume: 0.9, delay: 840, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.6, delay: 860, category: null, dedupe: 0 } },
    { name: 'revive',       opts: { rate: 1.1, volume: 1.0, delay: 980, category: null, dedupe: 0 } },
    { name: 'heal',         opts: { rate: 1.2, volume: 0.7, delay: 1150, category: null, dedupe: 0 } },
  ],
  // Marianne: giftige Herzen — Gift-Brodeln, Herzchen-Klingeln im Aufstieg, Blasenplatzen oben.
  poison_hearts: [
    { name: 'poison',       opts: { rate: 0.9, volume: 0.8 } },
    { name: 'heal',         opts: { rate: 0.75, volume: 0.45, delay: 200, category: null, dedupe: 0 } },
    { name: 'buff',         opts: { rate: 0.7, volume: 0.45, delay: 420, category: null, dedupe: 0 } },
    { name: 'elem_acid',    opts: { rate: 1.3, volume: 0.35, delay: 640, category: null, dedupe: 0 } },
    { name: 'heal',         opts: { rate: 0.9, volume: 0.4, delay: 820, category: null, dedupe: 0 } },
  ],
  // Rick: eingebuddelt — Erde klatscht in Bogen auf den Helden (dumpfe Einschläge im Takt der Brocken), tiefes Grollen, Sog beim Einsinken.
  rick_buried: [
    { name: 'pull_swell',   opts: { rate: 0.55, volume: 0.7, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.5, volume: 0.5, delay: 330, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.5, delay: 520, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6, volume: 0.5, delay: 700, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.2, volume: 0.55, delay: 880, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.5, volume: 0.6, delay: 450, category: null, dedupe: 0 } },
  ],
  // Rick: ausgebuddelt — Rumpeln, die Erde bricht auf (800 ms), der Held kehrt zurück, Erde regnet zurück.
  rick_dug_out: [
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.6, delay: 150, category: null, dedupe: 0 } },
    { name: 'pull_swell',   opts: { rate: 0.6, volume: 0.8, delay: 300, category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 0.7, volume: 0.9, delay: 760, category: null, dedupe: 0 } },
    { name: 'revive',       opts: { rate: 0.8, volume: 0.9, delay: 800, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.4, volume: 0.45, delay: 1150, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6, volume: 0.4, delay: 1350, category: null, dedupe: 0 } },
  ],
  // Inverted Centaur: Heil-Funkeln, Kippen (Debuff), dumpfer Einschlag der roten Kreuze.
  inverted_heal: [
    { name: 'heal',         opts: { rate: 1.1, volume: 0.6 } },
    { name: 'debuff',       opts: { rate: 0.9, volume: 0.8, delay: 440, category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 0.8, volume: 0.9, delay: 780, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.55, delay: 800, category: null, dedupe: 0 } },
  ],
  // Cyclson-Detonation: noch tieferer Knall, doppelte Druckwelle, nachrollendes Feuer, später der Rauchpilz.
  cyclson_blast: [
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 0.4,  volume: 0.95, delay: 110, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.7,  volume: 0.9,  delay: 240, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.7,  volume: 0.7,  delay: 520, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.9,  volume: 0.7,  delay: 900, category: null, dedupe: 0 } },
  ],
  // ★★ v1146 — Armageddon: der Knall beim Wirker, das Rollen der
  // Feuerwalze, der Feuerregen. Tief gestimmt (rate < 1) fuer Wucht;
  // spaetere Lagen ohne Kategorie und mit eigenem Dedupe, sonst schluckt
  // die erste Lage sie.
  armageddon: [
    { name: 'heavy_impact', opts: { rate: 0.45, volume: 1.0 } },
    { name: 'elem_fire',    opts: { rate: 0.6,  volume: 1.0,  delay: 120,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6,  volume: 0.9,  delay: 520,  category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.8,  volume: 0.85, delay: 900,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.8,  volume: 0.7,  delay: 1300, category: null, dedupe: 0 } },
  ],
  // ★★ Heat Wave: Fauchen der heissen Winde (zwei Schwaden), dazwischen das Aufschlagen der Flammen.
  heat_wave: [
    { name: 'elem_wind', opts: { rate: 0.75, volume: 1.0 } },
    { name: 'elem_fire', opts: { rate: 0.7,  volume: 0.95, delay: 280, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 0.9,  volume: 0.8,  delay: 800, category: null, dedupe: 0 } },
    { name: 'elem_fire', opts: { rate: 0.85, volume: 0.7,  delay: 1200, category: null, dedupe: 0 } },
  ],
  // ★★ v1154 — Enthauptung: das Pfeifen der Klinge, der Treffer, der
  // dumpfe Nachschlag unter der Fontaene.
  decapitation: [
    { name: 'slash',           opts: { rate: 0.7, volume: 1.0 } },
    { name: 'critical_strike', opts: { rate: 0.9, volume: 1.0, delay: 170, category: null, dedupe: 0 } },
    { name: 'heavy_impact',    opts: { rate: 0.55, volume: 0.8, delay: 230, category: null, dedupe: 0 } },
  ],
  // ★★ v1161 — Portal („Teleportal"): dunkles Aufreissen, dann das
  // Aufblitzen der durchgereichten Karte.
  portal_warp: [
    { name: 'elem_dark', opts: { rate: 0.85, volume: 1.0 } },
    { name: 'reveal',    opts: { rate: 1.1, volume: 0.7, delay: 320, category: null, dedupe: 0 } },
  ],
  // ★★ v1170 — „Cleansing of the Land": leise Feuergeraeusche, die mit
  // der Wand ueber das Brett wandern (Al 17.9.).
  fire_sweep: [
    // v1171: lauter (Al 17.9.: „noch zu leise").
    { name: 'elem_fire', opts: { rate: 0.62, volume: 1.0 } },
    { name: 'burn',      opts: { rate: 0.9,  volume: 0.8, delay: 620, category: null, dedupe: 0 } },
    { name: 'elem_fire', opts: { rate: 0.8,  volume: 0.7, delay: 1250, category: null, dedupe: 0 } },
  ],
  // ★★ v1176 — „Memory Blast": der Einschlag klingt nach seiner Wucht
  // (`power` = Schaden ÷ voller Wucht). Leise und kurz bei duenner
  // Ablage, tief und wuchtig bei voller.
  dark_blast: ({ power }) => {
    const p = Math.max(0, Math.min(1, typeof power === 'number' ? power : 0.5));
    const teile = [
      { name: 'elem_dark',     opts: { rate: 1.05 - p * 0.35, volume: 0.55 + p * 0.45 } },
      { name: 'heavy_impact',  opts: { rate: 1.1 - p * 0.4, volume: 0.45 + p * 0.5, delay: 120, category: null, dedupe: 0 } },
    ];
    if (p > 0.55) {
      teile.push({ name: 'critical_strike', opts: { rate: 0.85, volume: 0.5 + p * 0.3, delay: 230, category: null, dedupe: 0 } });
    }
    return teile;
  },
  // ★★ v1177 — „MOE Shield": ein heller Kling beim Aufbluehen, ein
  // weicher Nachklang beim Verblassen.
  moe_heart: [
    { name: 'buff',   opts: { rate: 1.35, volume: 0.95 } },
    { name: 'heal',   opts: { rate: 1.25, volume: 0.55, delay: 280, category: null, dedupe: 0 } },
  ],
  // ★★ v1178 — der abgewehrte Zauber zerschellt am Herz-Schild.
  negate_shatter: [
    { name: 'negate',       opts: { rate: 1.05, volume: 0.95 } },
    { name: 'critical_strike', opts: { rate: 1.3, volume: 0.45, delay: 110, category: null, dedupe: 0 } },
  ],
  golden_explosion: [
    { name: 'heavy_impact', opts: { rate: 1.15, volume: 0.95 } },
    { name: 'gold_gain',    opts: { rate: 1.0, volume: 0.9, delay: 320, category: null, dedupe: 700 } },
  ],
  // Phoenix Bombardment (v960) — der Schwarm. Drei Lagen, weil das
  // Bombardement drei Momente hat: `elem_fire` sofort (der Anflug,
  // uebernimmt die Sammelkategorie 'effect'), dann zwei versetzte
  // `heavy_impact` fuer die gestaffelten Einschlaege (erster Vogel bei
  // 240 ms, letzter bei ~900 ms im Keyframe; minus 100 ms
  // Einbau-Versatz). Beide Schlaege ohne Kategorie — sonst schluckt
  // sie die erste Lage — und mit eigenem Dedupe-Fenster, damit sie
  // sich nicht gegenseitig verschlucken.
  // ★ v1271 — Skull Carpet Bombing: dunkles Anschwellen, das Pfeifen der
  // fallenden Schaedel, zwei Einschlaege, am Ende das Feuer. Die Lagen ab
  // der zweiten ohne Kategorie und mit kurzem Namens-Dedupe (120 ms): die
  // beiden Einschlaege liegen 150 ms auseinander und bleiben getrennt,
  // die GLEICHE Lage mehrerer Ziele (gleichzeitig gesendet) verschmilzt
  // dagegen — sonst droehnt ein Flaechentreffer n-fach.
  skull_carpet_bombing: [
    { name: 'elem_dark',    opts: { rate: 0.85, volume: 0.8 } },
    { name: 'projectile',   opts: { rate: 0.7,  volume: 0.7,  delay: 40,  category: null, dedupe: 120 } },
    { name: 'heavy_impact', opts: { rate: 0.95, volume: 0.9,  delay: 270, category: null, dedupe: 120 } },
    { name: 'heavy_impact', opts: { rate: 0.8,  volume: 0.95, delay: 420, category: null, dedupe: 120 } },
    { name: 'elem_fire',    opts: { rate: 0.9,  volume: 0.8,  delay: 570, category: null, dedupe: 120 } },
  ],
  phoenix_bombardment: [
    { name: 'elem_fire',    opts: { rate: 1.05, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 1.25, volume: 0.85, delay: 160, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.05, volume: 1.0, delay: 950, category: null, dedupe: 0 } },
  ],
  // Wire Hatchling (v963) — die paralysierenden Blitze. Zwei Lagen:
  // `elem_lightning` hoeher und sofort fuer das Gewitter der
  // Einschlaege, `stun` bei 560 ms fuer den Starrkrampf, mit dem der
  // Kaefig steht — zweite Lage ohne Kategorie und mit Namens-Dedupe,
  // sonst schluckt die erste sie.
  paralyzing_bolts: [
    { name: 'elem_lightning', opts: { rate: 1.25, volume: 1.0 } },
    // (`stun` gibt es im Katalog NICHT — ein erfundener Name faellt
    //  still auf 404 und bliebe stumm; `debuff` ist der passende.)
    { name: 'debuff',         opts: { rate: 0.9, volume: 0.85, delay: 560, category: null, dedupe: 600 } },
  ],
  // Moonlight Butterfly (v966) — das herabfallende Mondlicht. Zwei
  // Lagen: `elem_holy` tief und sofort ist der Lichtschacht,
  // `elem_ice` hoeher bei 420 ms das kalte Funkeln im Strahl — ohne
  // Kategorie (sonst schluckt sie die erste Lage) und mit
  // Namens-Dedupe, weil der Typ zweimal je Ausloesung laeuft
  // (Ruecknahme des Falters und Schlag gegenueber).
  moonlight_beam: [
    { name: 'elem_holy', opts: { rate: 0.78, volume: 0.9 } },
    { name: 'elem_ice',  opts: { rate: 1.3, volume: 0.55, delay: 420, category: null, dedupe: 800 } },
  ],
  // Boulder in a Bottle (v973) — der herabfallende Fels. Eine Lage:
  // `heavy_impact` tief beim Aufschlag (470 ms im Keyframe minus
  // 100 ms Einbau-Versatz). Die Karte ruft den Typ EINMAL JE FREIER
  // ZONE; die Sammelkategorie 'effect' faellt das von selbst zu einem
  // Poltern zusammen, statt dreimal zu knallen.
  falling_boulder: { name: 'heavy_impact', opts: { rate: 0.8, volume: 1.0, delay: 370 } },
  // Garius, the Great Reformer (v990) — die Befoerderung. Zwei Lagen:
  // `buff` sofort fuer den Lichtsockel, `gold_gain` bei 540 ms fuer
  // den Kranz, der sich schliesst — zweite Lage ohne Kategorie
  // (sonst schluckt sie die erste) und mit Namens-Dedupe.
  promotion_burst: [
    { name: 'buff',      opts: { rate: 0.85, volume: 1.0 } },
    { name: 'gold_gain', opts: { rate: 1.1, volume: 0.85, delay: 540, category: null, dedupe: 700 } },
  ],
  // Breaking Strike (v1007) — die zerschellende Glasklinge. Zwei
  // Lagen: `slash` sofort fuer den Streich, `elem_ice` bei 220 ms fuer
  // das Klirren der Scherben (der Katalog hat keinen Glasklang; die
  // Eislage kommt dem Splittern am naechsten, hoch abgespielt).
  // Zweite Lage ohne Kategorie, sonst schluckt sie die erste.
  glass_blade_shatter: [
    { name: 'slash',    opts: { rate: 1.15, volume: 1.0 } },
    { name: 'elem_ice', opts: { rate: 1.45, volume: 0.85, delay: 220, category: null, dedupe: 600 } },
  ],
  // Cute Conversion (v1015) — die Herzen. Ein weicher Zauberklang,
  // kein Treffer: `buff` traegt das Wohlwollen, `heal` legt die
  // Waerme darueber (zweite Lage ohne Kategorie, sonst schluckt sie
  // die erste).
  cute_hearts: [
    { name: 'buff', opts: { rate: 1.1, volume: .95 } },
    { name: 'heal', opts: { rate: 1.25, volume: .7, delay: 160, category: null, dedupe: 600 } },
  ],
  // Last Resort (v1027) — die grosse Explosion. Drei Lagen: der
  // schwere Einschlag, das Feuer darueber, und der Todesklang des
  // Nutzers als Nachhall. Lagen ab der zweiten ohne Kategorie,
  // sonst schluckt die erste sie.
  last_resort_blast: [
    { name: 'heavy_impact', opts: { rate: 0.82, volume: 1.0 } },
    { name: 'elem_fire',    opts: { rate: 0.7, volume: 1.0, delay: 60, category: null, dedupe: 600 } },
    { name: 'hero_death',   opts: { rate: 0.95, volume: .85, delay: 520, category: null, dedupe: 600 } },
  ],
  // Signature
  orbital_laser_red:       { name: 'orbital_laser', opts: { rate: 0.6 } },
  blood_moon_pulse:        { name: 'elem_dark' },
  // Feuersaeule (Horned Demon, v602): `elem_fire` tiefer und etwas
  // spaeter, damit es nach einem Aufbrausen von unten klingt statt
  // nach einem geworfenen Feuerball; der Versatz trifft den Moment,
  // in dem die Saeule steht (~140 ms Vorlauf + ~100 ms Hochschiessen).
  // (v604: rate 0.8 klang fuer Al nach „Dark" — jetzt ungestimmt, damit
  // es eindeutig Feuer ist.)
  demon_fire_pillar:       { name: 'elem_fire', opts: { delay: 200 } },
  // Kavallerie-Sturm (Cavalry, v604) — Rammstoss, wenn die Reiter die
  // Karte erreichen (Reiter starten gestaffelt, Mitte bei ~300 ms).
  // `dedupe`: Held- und Zonenreihen-Instanz feuern gleichzeitig —
  // ein Rammstoss, nicht zwei.
  cavalry_charge:          { name: 'attack_ram', opts: { delay: 250, dedupe: 400 } },
  // Giftschaedel (Poisoned Meat, v615)
  poison_skulls:           { name: 'poison', opts: { rate: 0.9 } },
  // Meteor (Meteor Crash, v623) — schwerer Einschlag, wenn der Brocken landet.
  // Meteor (Meteor Crash, v625): KEIN Eintrag — der Knall kommt komplett
  // aus der Komponente (drei Klangebenen), weil die 'effect'-Kategorie
  // hier den Einschlag nach dem Spell-Cast-Cue verschluckt hat.
  // Nebelschleier (Chasing the Legend, v618)
  mist_veil:               { name: 'elem_wind', opts: { rate: 0.6, volume: 0.6 } },
  // Jack, the Crooked Killer (app-fx-84): Nebel zieht auf (tiefer Wind), verdichtet sich (dunkles Raunen), loest sich auf (Wind, leiser)
  jack_fog: [
    { name: 'elem_wind', opts: { rate: 0.55, volume: 1, dedupe: 0, category: null } },
    { name: 'elem_dark', opts: { rate: 0.7, volume: 0.9, delay: 500, dedupe: 0, category: null } },
    { name: 'elem_wind', opts: { rate: 0.8, volume: 0.7, delay: 900, dedupe: 0, category: null } },
    { name: 'elem_dark', opts: { rate: 0.5, volume: 0.8, delay: 1450, dedupe: 0, category: null } },
  ],
  // Loot the Princess (app-fx-85): die Hand streicht heran (Zieh-Ton, 0 ms), packt zu (dumpfer Platzierungston + Funken-Ping ~300 ms), reißt an der Beute (Ping ~420 ms), trägt sie davon
  // (zweiter Zieh-Ton ~520 ms) und landet beim Dieb (Platzierungston ~1300 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  loot_snatch: [
    { name: 'draw',      opts: { rate: 1.5, volume: 0.45 } },
    { name: 'placement', opts: { rate: 0.7, volume: 0.6,  delay: 300,  category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.6, volume: 0.3,  delay: 320,  category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 3.1, volume: 0.25, delay: 430,  category: null, dedupe: 0 } },
    { name: 'draw',      opts: { rate: 1.9, volume: 0.45, delay: 520,  category: null, dedupe: 0 } },
    { name: 'placement', opts: { rate: 1.2, volume: 0.35, delay: 1380, category: null, dedupe: 0 } },
  ],
  // Soul Absorption (app-fx-86): der Strudel zieht auf (tiefer dunkler Klang, 0 ms), die Seelenfunken werden eingesogen (Anschwellen ~250 ms), Blitz bei ~1000 ms (dunkler Schlag + Ping), Funkenflug.
  soul_absorb: [
    { name: 'elem_dark',  opts: { rate: 0.55, volume: 0.9 } },
    { name: 'pull_swell', opts: { rate: 0.9,  volume: 0.55, delay: 250,  category: null, dedupe: 0 } },
    { name: 'elem_dark',  opts: { rate: 0.4,  volume: 1.0,  delay: 1000, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.6,  volume: 0.3,  delay: 1010, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4,  volume: 0.22, delay: 1150, category: null, dedupe: 0 } },
  ],
  // Unguarded Gate (app-fx-87): das Tor fällt ins Schloss und knarzt auf (0/250 ms), Licht strömt heraus (Anschwellen ab 300 ms), Lichtblitz bei 700 ms (heller Klang + Pings).
  gate_open: [
    { name: 'placement',  opts: { rate: 0.5, volume: 0.8 } },
    { name: 'pull_crack', opts: { rate: 0.6, volume: 0.55, delay: 250, category: null, dedupe: 0 } },
    { name: 'pull_swell', opts: { rate: 1.1, volume: 0.5,  delay: 300, category: null, dedupe: 0 } },
    { name: 'elem_holy',  opts: { rate: 1.2, volume: 0.8,  delay: 700, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.3,  delay: 720, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 3.0, volume: 0.22, delay: 830, category: null, dedupe: 0 } },
  ],
  // You! Help! (app-fx-88): Kraft sammelt sich beim Helfer (0 ms), sechs Kraftkugeln fliegen zum Nutzer (250–850 ms), Einschlag + aufsteigende Pfeile bei 850 ms.
  help_link: [
    { name: 'pull_swell', opts: { rate: 1.3, volume: 0.5 } },
    { name: 'projectile', opts: { rate: 1.5, volume: 0.35, delay: 260, category: null, dedupe: 0 } },
    { name: 'projectile', opts: { rate: 1.8, volume: 0.3,  delay: 420, category: null, dedupe: 0 } },
    { name: 'buff',       opts: { rate: 0.9, volume: 0.85, delay: 850, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.3,  delay: 870, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 3.1, volume: 0.22, delay: 980, category: null, dedupe: 0 } },
  ],
  // Disease Fairy Leprochaun (app-fx-89): Gifttropfen fallen in die Zone (0–300 ms), Aufprall bei 300 ms (Platschen + Blubbern).
  // Blessing of the Sun (app-fx-90): die Sonne geht auf (0–250 ms), Strahlen schießen bei 200 ms in die Zone, der Schutzring steht ab ~350 ms.
  blessing_sun: [
    { name: 'elem_holy',  opts: { rate: 1.1, volume: 0.5 } },
    { name: 'buff',       opts: { rate: 1.2, volume: 0.7, delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.8, volume: 0.28, delay: 380, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 3.4, volume: 0.2, delay: 470, category: null, dedupe: 0 } },
  ],
  leprochaun_drop: [
    { name: 'pull_swell', opts: { rate: 1.6, volume: 0.35 } },
    { name: 'poison',     opts: { rate: 1.3, volume: 0.6, delay: 300, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.25, delay: 330, category: null, dedupe: 0 } },
  ],
  // Loot the Princess: das Beutestück landet beim Dieb — aufsteigende Pings (Funkeln, Taler).
  loot_stow: [
    { name: 'ping', opts: { rate: 2.2, volume: 0.35, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.8, volume: 0.3,  delay: 90,  category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 3.4, volume: 0.25, delay: 190, category: null, dedupe: 0 } },
  ],
  // Blitzregen (Piercer of Heavens, v617): KEIN Eintrag — jeder der
  // acht Blitze spielt seinen eigenen `elem_lightning` aus der
  // Komponente heraus (Als Wunsch: je Einschlag ein Impact-Sound).
  sunglasses_drop:         { name: 'sunglasses_drop' },
  critical_slash:          { name: 'critical_strike' },
  // Kohtas Super-Kill (v911): derselbe `slash`, aber deutlich tiefer und
  // auf volle Lautstaerke — das soll schwer und haesslich klingen, nicht
  // elegant wie der normale Schnitt.
  super_kill_cut:          { name: 'slash', opts: { rate: 0.62, volume: 2.4 } },
  // Divine Punishment (v919): Blitzregen. `elem_lightning` tiefer
  // gestimmt und laut — das soll strafend klingen, nicht spritzig.
  divine_punishment:       { name: 'elem_lightning', opts: { rate: 0.78, volume: 2.0 } },
  // Future Tech Doping — die Spritze (`syringe_stab`). `heavy_impact`
  // tiefer und leiser ist der Einstich; der Versatz trifft den Moment,
  // in dem die Nadel steht (240 ms + 100 ms Einbau-Versatz).
  syringe_stab:            { name: 'heavy_impact', opts: { rate: 1.4, volume: 0.55, delay: 140 } },
  // Future Tech Battery / Magic Modifier (v538) — beide sitzen auf
  // einer Handkarte und sollen leise bleiben, sie begleiten nur eine
  // Zahlenaenderung.
  battery_charge:          { name: 'elem_lightning', opts: { rate: 1.5, volume: 0.45 } },
  modifier_sparkle:        { name: 'buff', opts: { rate: 1.25, volume: 0.5 } },
  level_down:              { name: 'debuff', opts: { rate: 0.9, volume: 0.7 } },   // Looming Threat: Stufe sinkt
  hand_level_down:         { name: 'debuff', opts: { rate: 1.0, volume: 0.6 } },   // Great Vanguard Demon: Stufe sinkt (Pixelart, die Karte bleibt sichtbar)
  // Ancient Guardian Statue — Magiefaden von der Statue zur aufgedeckten Handkarte; `mode` 'reveal' | 'tick' (Senkung) | 'free' (Stufe 0: kräftiger Beat).
  statue_magic: (p) => {
    // Zeiten animationsrelativ (Einbau-Versatz legt `playSFXForZoneAnim` selbst dazu): Faden schießt los (0), trifft die Karte (560), alte Zahl bricht (~830), neue Zahl klickt ein (~1010).
    const ph = p && (p.mode || p.phase);
    const tail = { category: null, dedupe: 0 };
    if (ph === 'free') return [
      { name: 'spell_cast', opts: { rate: 1.3, volume: 0.5 } },
      { name: 'ping',   opts: { rate: 1.5, volume: 0.45, delay: 560, ...tail } },
      { name: 'debuff', opts: { rate: 1.4, volume: 0.3, delay: 830, ...tail } },
      { name: 'buff',   opts: { rate: 1.0, volume: 0.85, delay: 1000, ...tail } },
      { name: 'ping',   opts: { rate: 2.2, volume: 0.45, delay: 1010, ...tail } },
      { name: 'ping',   opts: { rate: 2.7, volume: 0.35, delay: 1250, ...tail } },
    ];
    if (ph === 'tick') return [
      { name: 'spell_cast', opts: { rate: 1.3, volume: 0.45 } },
      { name: 'ping',   opts: { rate: 1.5, volume: 0.45, delay: 560, ...tail } },
      { name: 'debuff', opts: { rate: 1.4, volume: 0.35, delay: 830, ...tail } },
      { name: 'ping',   opts: { rate: 2.0, volume: 0.35, delay: 1010, ...tail } },
    ];
    return [
      { name: 'spell_cast', opts: { rate: 1.15, volume: 0.45 } },
      { name: 'reveal', opts: { rate: 0.9, volume: 0.5, delay: 560, ...tail } },
      { name: 'ping',   opts: { rate: 1.6, volume: 0.35, delay: 800, ...tail } },
    ];
  },
  mind_control_hex:        { name: 'elem_dark', opts: { rate: 0.8, volume: 0.6 } },   // Mind Control: Hypnose-Spirale über dem übernommenen Helden (Pixelart)
  // Infallible Oracle Pythia (W78) — grüne Flammen. `mark`: Aufflackern (Aufdeck-Ton + leises Zischen); `tick`: ein Flämmchen auf Pythia (Ping); `doom`: die Flammen lodern
  // auf (Feuerrauschen, tiefes Brummen) und schlagen über dem Ziel zusammen (~1100 ms, Schlag); `burn`: das Opfer verbrennt; `save`: Pythia wird von den Flammen geheilt (Heil-Ton).
  pythia_flames: (p) => {
    const ph = p && p.phase;
    if (ph === 'tick') return [{ name: 'ping', opts: { rate: 1.5, volume: 0.4 } }];
    if (ph === 'save') return [
      { name: 'elem_fire', opts: { rate: 1.3, volume: 0.45 } },
      { name: 'heal',      opts: { rate: 1.1, volume: 0.6, delay: 380, category: null, dedupe: 0 } },
    ];
    if (ph === 'burn') return [
      { name: 'elem_fire', opts: { rate: 0.9, volume: 0.7 } },
      { name: 'elem_dark', opts: { rate: 0.8, volume: 0.45, delay: 500, category: null, dedupe: 0 } },
    ];
    if (ph === 'doom') return [
      { name: 'elem_fire',    opts: { rate: 0.8, volume: 0.7 } },
      { name: 'elem_dark',    opts: { rate: 0.7, volume: 0.5, delay: 250, category: null, dedupe: 0 } },
      { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.6, delay: 1050, category: null, dedupe: 0 } },
    ];
    return [
      { name: 'reveal',    opts: { rate: 0.9, volume: 0.45 } },
      { name: 'elem_fire', opts: { rate: 1.6, volume: 0.3, delay: 150, category: null, dedupe: 0 } },
    ];
  },
  // Spy in the Enemy's Camp (23.10.) — das Auge öffnet sich (Aufdeck-Ton, 0 ms), beim Blinzeln ein Ping (~560 ms). Nur der erste Teil übernimmt die Sammelkategorie 'effect'.
  spy_mark: [
    { name: 'reveal', opts: { rate: 1.4, volume: 0.45 } },
    { name: 'ping',   opts: { rate: 2.0, volume: 0.3, delay: 560, category: null, dedupe: 0 } },
  ],
  loom_swell:              { name: 'elem_dark', opts: { rate: 0.6, volume: 0.9 } },   // Looming Threat: Karte schwillt an
  // Gangster Angel — Schusssalve (`gunshot_barrage`). `projectile` ist
  // der vorhandene Geschossklang; schneller abgespielt wird daraus ein
  // trockener Schuss statt eines fliegenden Pfeils. Leise gehalten:
  // 10 Schaden je Ziel, und die Salve laeuft auf ALLEN Zielen
  // gleichzeitig — bei fuenf Zielen sonst fuenf Schuesse uebereinander.
  gunshot_barrage:         { name: 'projectile', opts: { rate: 1.35, volume: 0.5, dedupe: 200 } },
  // Assault Eagle (10.10.) — Pistolenschuesse (`gunfire_volley`, BEIDE Haelften): drei Schuss im Abstand von 105 ms (Muendungsfeuer
  // beim Einhaengen, die Delays sind animationsrelativ), jeweils 190 ms spaeter der Einschlag. Der erste Schuss uebernimmt
  // die Sammelkategorie 'effect', die uebrigen nicht (sonst schluckt ihn die Sperre), alle ohne Namens-Dedupe: die
  // Salve laeuft auf ALLEN Zielen gleichzeitig, der Klang gilt der Salve, nicht jedem Ziel.
  gunfire_volley: [
    { name: 'projectile', opts: { rate: 1.6, volume: 0.55, delay: 0 } },
    { name: 'projectile', opts: { rate: 1.5, volume: 0.5, delay: 105, category: null, dedupe: 0 } },
    { name: 'projectile', opts: { rate: 1.7, volume: 0.5, delay: 210, category: null, dedupe: 0 } },
    { name: 'damage',     opts: { rate: 1.3, volume: 0.45, delay: 190, category: null, dedupe: 0 } },
    { name: 'damage',     opts: { rate: 1.2, volume: 0.45, delay: 295, category: null, dedupe: 0 } },
    { name: 'damage',     opts: { rate: 1.1, volume: 0.5, delay: 400, category: null, dedupe: 0 } },
  ],
  // Whale Race Boat (10.10.) — Gezeitenwelle (`tidal_wave`): Rauschen beim Anrollen, dumpfer Aufprall und Gischt, wenn die
  // Front die Mitte des Bretts erreicht (~725 ms), das Zurueckfliessen als leises Rauschen. Nur der erste Teil uebernimmt
  // die Sammelkategorie 'effect'.
  tidal_wave: [
    { name: 'elem_water',   opts: { rate: 0.8, volume: 0.9, delay: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.65, volume: 0.9, delay: 660, category: null, dedupe: 0 } },
    { name: 'elem_water',   opts: { rate: 1.1, volume: 0.75, delay: 740, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.6, volume: 0.5, delay: 1500, category: null, dedupe: 0 } },
  ],
  // Test Flight (10.10.) — Duesenrucksack: Zuenden der Flammen (Feuer-Klang), dazu das Rauschen des Luftstroms ein Stueck
  // spaeter; die Flammen brennen bis ~640 ms, der Rauch zieht bis zum Ende (920 ms). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  test_flight: [
    { name: 'elem_fire', opts: { rate: 1.1, volume: 0.9 } },
    { name: 'elem_wind', opts: { rate: 0.85, volume: 0.7, delay: 140, category: null, dedupe: 0 } },
  ],
  // Surprising Opportunity (10.10.) — Fragezeichen ueber dem faellenden Helden: heller Ping beim Aufspringen (200 ms), dazu ein
  // zarter Glitzerton, wenn die goldenen Funken steigen. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  surprising_opportunity: [
    { name: 'ping',   opts: { rate: 1.25, volume: 0.8 } },
    { name: 'reveal', opts: { rate: 1.35, volume: 0.45, delay: 260, category: null, dedupe: 0 } },
  ],
  // Capture (10.10.) — Lasso: Rauschen des Seils, wenn die Schlinge ausgeworfen wird, dumpfes Zuziehen (~520 ms), wenn sie die Karte
  // erreicht. BEIDE Teile ohne Sammelkategorie: der Anlauf des Helden (`play_ram_animation`) hat ~200 ms vorher schon einen Klang der
  // Kategorie 'effect' gespielt, der erste Teil wuerde sonst als Doppelung verschluckt.
  capture_lasso: [
    { name: 'elem_wind', opts: { rate: 1.45, volume: 0.7, category: null, dedupe: 0 } },
    { name: 'placement', opts: { rate: 0.85, volume: 0.9, delay: 440, category: null, dedupe: 0 } },
  ],
  // Big Oopsie (10.10.) — Pilzwolke: dumpfer Schlag mit dem Blitz am Boden, Feuerrauschen, das mit dem Aufsteigen anschwillt, ein tiefer
  // Nachschlag fuer den Schaden (~520 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  big_oopsie: [
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 1.0 } },
    { name: 'elem_fire',    opts: { rate: 0.7, volume: 0.9, delay: 120, category: null, dedupe: 0 } },
    { name: 'damage',       opts: { rate: 0.5, volume: 0.7, delay: 520, category: null, dedupe: 0 } },
  ],
  // Slave Trader (10.10.) — die goldene Kette schnellt um die Karte (~0–400 ms: Kettenrasseln), zieht sich bei ~520 ms zu und klirrt (Eisen auf Eisen, hell),
  // dazu der Klang des Zuschnappens. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  slave_chains: [
    { name: 'elem_wind',    opts: { rate: 1.6,  volume: 0.5 } },
    { name: 'placement',    opts: { rate: 1.3,  volume: 0.7, delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 0.9,  volume: 0.8, delay: 520, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3,  volume: 0.5, delay: 540, category: null, dedupe: 0 } },
  ],
  // Spearman (10.10.) — der Speer zischt (0), fährt in das Ziel (170 ms), Aufschlag (320 ms), das Verbotszeichen blitzt auf (400 ms)
  spearman_thrust: [
    { name: 'projectile', opts: { rate: 1.25, volume: 0.6, delay: 60, category: null, dedupe: 250 } },
    { name: 'slash', opts: { rate: 1.1, volume: 0.7, delay: 220, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 1.15, volume: 0.55, delay: 330, category: null, dedupe: 250 } },
    { name: 'negate', opts: { rate: 1.0, volume: 0.7, delay: 410, category: null, dedupe: 250 } },
  ],
  // The Creepy Clown of Heaven (10.10.) — die Nase quietscht auf (0 und ~200 ms, hoher Ping), platzt bei ~430 ms (Schlag, Konfetti-Rauschen), dazu der dunkle
  // Verneinungs-Ton der erlöschenden Aura. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  clown_pop: [
    { name: 'ping',         opts: { rate: 1.8,  volume: 0.45 } },
    { name: 'ping',         opts: { rate: 2.3,  volume: 0.4, delay: 200, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.5,  volume: 0.6, delay: 430, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 1.9,  volume: 0.35, delay: 450, category: null, dedupe: 0 } },
    { name: 'negate',       opts: { rate: 0.9,  volume: 0.6, delay: 520, category: null, dedupe: 0 } },
  ],
  // Control Monitors (24.10.) — die Monitore flackern an (Blitzknistern, 0 / ~120 ms), dumpfes Summen (~420 ms), der weiße Streifen löscht die Schirme (~800 ms: Abwurf-Klang
  // und Verneinungs-Ton). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  control_monitors: [
    { name: 'elem_lightning', opts: { rate: 1.9, volume: 0.3 } },
    { name: 'elem_lightning', opts: { rate: 2.4, volume: 0.3, delay: 120, category: null, dedupe: 0 } },
    { name: 'debuff',         opts: { rate: 0.9, volume: 0.4, delay: 420, category: null, dedupe: 0 } },
    { name: 'discard',        opts: { rate: 0.8, volume: 0.7, delay: 800, category: null, dedupe: 0 } },
    { name: 'negate',         opts: { rate: 1.2, volume: 0.5, delay: 830, category: null, dedupe: 0 } },
  ],
  // Celia, the Class Clown (24.10.) — die Kerzenflammen fliegen los (Zauberton und Feuerhauch, 0 / ~200 ms), die Kerzen setzen sich (hohe Pings, ~450 ms), die vierte
  // zündet (~790 ms: Buff-Klang, heller Ping). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  celia_candles: [
    { name: 'spell_cast', opts: { rate: 1.4, volume: 0.4 } },
    { name: 'elem_fire',  opts: { rate: 1.8, volume: 0.35, delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.6, volume: 0.45, delay: 450, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.9, volume: 0.4, delay: 540, category: null, dedupe: 0 } },
    { name: 'buff',       opts: { rate: 1.2, volume: 0.6, delay: 760, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.5, delay: 800, category: null, dedupe: 0 } },
  ],
  // Ghostly Warning (24.10.) — der Geist erscheint (dunkles Raunen, 0 ms), die Wolke wird eingesogen (Windsog ab ~380 ms), das Blinken verschluckt sie (~820 ms: Verneinungs-Ton).
  // `phase: 'return'`: Raunen, Hand öffnet sich (~300 ms Schlag mit Feuerrauschen), Verpuffen (Wind ~650 ms).
  ghostly_warning: (p) => (p && p.phase === 'return') ? [
    { name: 'elem_dark',    opts: { rate: 0.9, volume: 0.6 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.5, delay: 320, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.7, volume: 0.8, delay: 330, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 1.3, volume: 0.45, delay: 660, category: null, dedupe: 0 } },
  ] : [
    { name: 'elem_dark', opts: { rate: 0.8, volume: 0.6 } },
    { name: 'elem_wind', opts: { rate: 1.6, volume: 0.5, delay: 380, category: null, dedupe: 0 } },
    { name: 'negate',    opts: { rate: 0.9, volume: 0.7, delay: 820, category: null, dedupe: 0 } },
  ],
  // Atta, Speaker of Desires (24.10.) — die Bücher rauschen heran (Wind, 0 ms), klappen zu (~600 ms: Schlag, Funkensog), Bildschirmende dunkles Brummen; `phase: 'return'`: Bücher
  // fliegen herbei (Wind), schlagen auf (~440–560 ms: Ping, Papier), blitzen (~640 ms: Buff-Klang).
  atta_books: (p) => (p && p.phase === 'return') ? [
    { name: 'elem_wind', opts: { rate: 1.5, volume: 0.5 } },
    { name: 'placement', opts: { rate: 1.6, volume: 0.5, delay: 440, category: null, dedupe: 0 } },
    { name: 'placement', opts: { rate: 1.9, volume: 0.4, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 1.8, volume: 0.5, delay: 640, category: null, dedupe: 0 } },
    { name: 'buff',      opts: { rate: 1.1, volume: 0.6, delay: 650, category: null, dedupe: 0 } },
  ] : [
    { name: 'elem_wind', opts: { rate: 1.3, volume: 0.45 } },
    { name: 'debuff',    opts: { rate: 1.2, volume: 0.4, delay: 480, category: null, dedupe: 0 } },
    { name: 'placement', opts: { rate: 0.8, volume: 0.9, delay: 600, category: null, dedupe: 0 } },
    { name: 'elem_dark', opts: { rate: 1.1, volume: 0.5, delay: 620, category: null, dedupe: 0 } },
  ],
  // Sinister Idol (W82) — Siegel und Nebel (dunkles Raunen, 0 ms), der Götze erscheint (Wind, ~160 ms), Runen zucken (hohe Pings, ~560 ms), die Ranken wachsen (Schwächungs-Klang, ~430 ms),
  // Beat (~880 ms: Schlag, Verneinungs-Ton, Abwurf-Klang), Aufprall auf dem Ablagestapel (~1400 ms: Schlag, Platzieren). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  sinister_idol: [
    { name: 'elem_dark',    opts: { rate: 0.7, volume: 0.6 } },
    { name: 'elem_wind',    opts: { rate: 0.8, volume: 0.35, delay: 160, category: null, dedupe: 0 } },
    { name: 'debuff',       opts: { rate: 0.8, volume: 0.5, delay: 430, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 0.7, volume: 0.4, delay: 560, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 0.9, volume: 0.35, delay: 700, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.6, delay: 880, category: null, dedupe: 0 } },
    { name: 'negate',       opts: { rate: 1.1, volume: 0.6, delay: 890, category: null, dedupe: 0 } },
    { name: 'discard',      opts: { rate: 0.8, volume: 0.6, delay: 920, category: null, dedupe: 0 } },
    { name: 'placement',    opts: { rate: 0.7, volume: 0.6, delay: 1400, category: null, dedupe: 0 } },
  ],
  // Darion, the Blood-Crazy Groundskeeper (24.10.) — Kettensäge: Hieb (Schnitt, 0 und ~110 ms), Blutspritzer (Schlag ~140 ms), das Equip rastet ein (~420 ms: Schlag, heller Ping).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  darion_equip: [
    { name: 'slash',        opts: { rate: 0.8, volume: 0.7 } },
    { name: 'slash',        opts: { rate: 1.1, volume: 0.6, delay: 110, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.45, delay: 150, category: null, dedupe: 0 } },
    { name: 'placement',    opts: { rate: 1.0, volume: 0.9, delay: 420, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.7, volume: 0.5, delay: 430, category: null, dedupe: 0 } },
  ],
  // Shipwrecked (W82) — die Dünung rollt heran (Wasser, 0 ms), die vordere Welle bricht (Wasser + Gischt ~220 ms), Planken und Fass schlagen an (~560 ms: Holz-Plätschern), die Welle zieht ab (Wasser ~950 ms).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  shipwrecked_attach: [
    { name: 'elem_water', opts: { rate: 0.8, volume: 0.6 } },
    { name: 'elem_water', opts: { rate: 1.1, volume: 0.5, delay: 220, category: null, dedupe: 0 } },
    { name: 'placement',  opts: { rate: 0.7, volume: 0.5, delay: 560, category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 1.3, volume: 0.35, delay: 600, category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 0.7, volume: 0.4, delay: 950, category: null, dedupe: 0 } },
  ],
  // Cute Crown (10.10.) — die Flügel schlagen (Wind, 0 / ~110 / ~220 ms), das Juwel klingt hell (~300 ms), Herzen steigen auf (~520 ms). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  crown_flutter: [
    { name: 'elem_wind', opts: { rate: 2.0, volume: 0.4 } },
    { name: 'elem_wind', opts: { rate: 2.2, volume: 0.35, delay: 110, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 2.4, volume: 0.3, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.2, volume: 0.5, delay: 300, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.6, volume: 0.4, delay: 520, category: null, dedupe: 0 } },
  ],
  // Disarm (11.10.) — der Ring spannt sich (Zauberton, 0 ms), schnappt zu (~420 ms: Verneinungs-Ton und Schlag), Splitter regnen (~480 ms). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  disarm_snap: [
    { name: 'spell_cast',         opts: { rate: 1.2, volume: 0.45 } },
    { name: 'debuff',             opts: { rate: 1.3, volume: 0.4,  delay: 200, category: null, dedupe: 0 } },
    { name: 'negate',             opts: { rate: 1.4, volume: 0.55, delay: 420, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.5, volume: 0.5,  delay: 480, category: null, dedupe: 0 } },
  ],
  // Time Distortion (24.10.) — das Zifferblatt erscheint (Zauberton, 0 ms), der Zeiger rast (tickende Pings), bei ~650 ms bricht es auf (Glitzern). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  time_distortion: [
    { name: 'spell_cast', opts: { rate: 0.8, volume: 0.5 } },
    { name: 'ping',       opts: { rate: 1.6, volume: 0.3, delay: 120, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.8, volume: 0.3, delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.0, volume: 0.3, delay: 400, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.3, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.8, volume: 0.45, delay: 650, category: null, dedupe: 0 } },
  ],
  // Redirecting Aura (24.10.) — der Wirbel zieht sich zusammen (Zauberton, 0 ms), der Komet saust los (~260 ms, Wind), Einschlag bei ~700 ms (Ping und dumpfer Schlag). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  redirect_aura: [
    { name: 'spell_cast', opts: { rate: 1.5, volume: 0.45 } },
    { name: 'elem_wind',  opts: { rate: 1.5, volume: 0.4,  delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.5,  delay: 700, category: null, dedupe: 0 } },
    { name: 'debuff',     opts: { rate: 1.7, volume: 0.35, delay: 720, category: null, dedupe: 0 } },
  ],
  // Reflection (26.10.) — der Spiegel erscheint (Zauberton, 0 ms), die Wirbel werden hineingezogen (Wind ~140 ms), bei ~470 ms der Blitz im Glas (Ping), der Strahl faehrt ab (~520 ms, Zischen) und
  // zerplatzt bei ~780 ms (Klirren, Schwaechungston). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  reflection_mirror: [
    { name: 'spell_cast',         opts: { rate: 1.4, volume: 0.45 } },
    { name: 'elem_wind',          opts: { rate: 1.3, volume: 0.35, delay: 140, category: null, dedupe: 0 } },
    { name: 'ping',               opts: { rate: 2.6, volume: 0.45, delay: 470, category: null, dedupe: 0 } },
    { name: 'slash',              opts: { rate: 2.0, volume: 0.35, delay: 520, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.9, volume: 0.4,  delay: 780, category: null, dedupe: 0 } },
    { name: 'debuff',             opts: { rate: 1.3, volume: 0.4,  delay: 800, category: null, dedupe: 0 } },
  ],
  // Man-Eater Birds (26.10.) — der Schwarm fliegt an (Wind, 0 ms), ab ~700 ms Hacken und Schnitte (Schlag, Schnitt), die Creature wird gefressen (Zerstoerung ~1250 ms). Nur der erste Teil uebernimmt
  // die Sammelkategorie 'effect'.
  man_eater_swarm: [
    { name: 'elem_wind',          opts: { rate: 1.9, volume: 0.4 } },
    { name: 'elem_wind',          opts: { rate: 2.3, volume: 0.3,  delay: 280, category: null, dedupe: 0 } },
    { name: 'slash',              opts: { rate: 1.5, volume: 0.4,  delay: 720, category: null, dedupe: 0 } },
    { name: 'slash',              opts: { rate: 1.8, volume: 0.35, delay: 880, category: null, dedupe: 0 } },
    { name: 'heavy_impact',       opts: { rate: 1.1, volume: 0.45, delay: 1000, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 0.9, volume: 0.5,  delay: 1250, category: null, dedupe: 0 } },
  ],
  // Man-Eater Birds, Zugende (26.10.) — der Schwarm kreist (Wind), drei Bisse bei ~650/850/1050 ms (Schnitt, dumpfer Treffer).
  man_eater_bite: [
    { name: 'elem_wind',    opts: { rate: 1.9, volume: 0.4 } },
    { name: 'slash',        opts: { rate: 1.6, volume: 0.4,  delay: 650,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.35, delay: 670,  category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 1.8, volume: 0.4,  delay: 850,  category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 2.0, volume: 0.4,  delay: 1050, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.4,  delay: 1070, category: null, dedupe: 0 } },
  ],
  // Great Immortal Hydra, Selbstheilung (26.10.) — der Tod wird abgewendet: dunkles Flackern (Biomantie-Ton, 0 ms), die Ringe ziehen sich zusammen (Wind ~150 ms), Blitz bei ~560 ms (Wiederbelebung, Heilton),
  // die Koepfe wachsen (Aufwertung ~640 ms, Biomantie ~700 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  hydra_regrow: [
    { name: 'elem_biomancy', opts: { rate: 0.8, volume: 0.45 } },
    { name: 'elem_wind',     opts: { rate: 1.4, volume: 0.3,  delay: 150, category: null, dedupe: 0 } },
    { name: 'revive',        opts: { rate: 1.0, volume: 0.5,  delay: 560, category: null, dedupe: 0 } },
    { name: 'heal',          opts: { rate: 0.9, volume: 0.55, delay: 580, category: null, dedupe: 0 } },
    { name: 'buff',          opts: { rate: 0.8, volume: 0.45, delay: 660, category: null, dedupe: 0 } },
    { name: 'elem_biomancy', opts: { rate: 1.2, volume: 0.35, delay: 740, category: null, dedupe: 0 } },
  ],
  // Great Immortal Hydra, Zugende (26.10.) — das Gift sickert in den Helden (Gift, 0 ms), der Schleier pulsiert (Schwaechung ~330 ms), der Verlust faellt bei ~650 ms.
  hydra_drain: [
    { name: 'poison',        opts: { rate: 0.9, volume: 0.45 } },
    { name: 'debuff',        opts: { rate: 0.8, volume: 0.4,  delay: 330, category: null, dedupe: 0 } },
    { name: 'damage',        opts: { rate: 0.9, volume: 0.4,  delay: 650, category: null, dedupe: 0 } },
  ],
  // Exorcism (24.10.) — das Licht faellt (Zauberton, 0 ms), dunkle Schwaden steigen (Wind), bei ~560 ms der Schlag (Heilton, Glitzern). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  exorcism_light: [
    { name: 'spell_cast',    opts: { rate: 0.9, volume: 0.5 } },
    { name: 'elem_wind',     opts: { rate: 0.8, volume: 0.35, delay: 200, category: null, dedupe: 0 } },
    { name: 'status_remove', opts: { rate: 1.0, volume: 0.8,  delay: 560, category: null, dedupe: 0 } },
    { name: 'heal',          opts: { rate: 1.2, volume: 0.45, delay: 600, category: null, dedupe: 0 } },
    { name: 'ping',          opts: { rate: 2.4, volume: 0.35, delay: 760, category: null, dedupe: 0 } },
  ],
  // Polymorph (24.10.) — der Zauberring spannt sich (Zauberton, 0 ms), bei ~520 ms die Verwandlung (Blitz, Glitzern), Rauch zischt davon. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  polymorph_poof: [
    { name: 'spell_cast', opts: { rate: 1.3, volume: 0.5 } },
    { name: 'debuff',     opts: { rate: 0.9, volume: 0.5, delay: 400, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.0, volume: 0.45, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.35, delay: 640, category: null, dedupe: 0 } },
    { name: 'elem_wind',  opts: { rate: 1.2, volume: 0.35, delay: 600, category: null, dedupe: 0 } },
  ],
  // Overheat (24.10.) — das Artefakt heizt sich auf (Feuerrauschen, 0 ms), Risse knistern (~200 ms), es platzt bei ~500 ms (Schlag, Splittern) und die Splitter zischen nach
  // (~620 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  overheat: [
    { name: 'elem_fire',          opts: { rate: 1.1, volume: 0.7 } },
    { name: 'debuff',             opts: { rate: 1.6, volume: 0.35, delay: 200, category: null, dedupe: 0 } },
    { name: 'heavy_impact',       opts: { rate: 1.1, volume: 0.65, delay: 500, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.4, volume: 0.5,  delay: 540, category: null, dedupe: 0 } },
    { name: 'elem_water',         opts: { rate: 1.5, volume: 0.35, delay: 640, category: null, dedupe: 0 } },
  ],
  // Doomed Pirate (24.10.) — der dunkle Ring wirbelt (0 ms), der Totenkopf fliegt (Wind, ~200 ms), Aufprall bei ~600 ms (Schlag, Fluch), die Pfeile sinken. Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  doomed_pirate_curse: [
    { name: 'elem_dark',    opts: { rate: 0.8, volume: 0.55 } },
    { name: 'elem_wind',    opts: { rate: 0.9, volume: 0.35, delay: 200, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.9, volume: 0.55, delay: 600, category: null, dedupe: 0 } },
    { name: 'debuff',       opts: { rate: 0.7, volume: 0.6,  delay: 640, category: null, dedupe: 0 } },
  ],
  // Welle 4 (24.10.) — Pinaxolotl: Blasen steigen (Wasser, 0 ms) und zerplatzen (Ping, ~400 ms). Nur der erste Teil übernimmt die Sammelkategorie 'effect'.
  pinaxolotl_bubbles: [
    { name: 'elem_water', opts: { rate: 1.6, volume: 0.4 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.25, delay: 380, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.8, volume: 0.2,  delay: 520, category: null, dedupe: 0 } },
  ],
  // Lamenting Knight: heilende Tränen — Tränen quellen (Wasser, 0 ms) und tropfen (Pings), fliegen (~470 ms), der Regen setzt ein, Heilklang beim Einschlag (~940 ms) mit nachtropfenden Pings.
  // Nur der erste Teil übernimmt die Sammelkategorie 'effect'. `lament_rain` (nur der Regen, entkoppeltes Bild einer negierten Karte) tropft und heilt leise.
  lament_tears: [
    { name: 'elem_water', opts: { rate: 1.9, volume: 0.35 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.2,  delay: 300,  category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 1.3, volume: 0.4,  delay: 470,  category: null, dedupe: 0 } },
    { name: 'heal',       opts: { rate: 1.15, volume: 0.6, delay: 940,  category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.18, delay: 1060, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 3.0, volume: 0.15, delay: 1200, category: null, dedupe: 0 } },
  ],
  lament_rain: [
    { name: 'elem_water', opts: { rate: 1.5, volume: 0.35 } },
    { name: 'heal',       opts: { rate: 1.15, volume: 0.45, delay: 120, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.18, delay: 420, category: null, dedupe: 0 } },
  ],
  // Motharch Squire: goldener Mottenstaub rieselt (weicher Zauberklang, 0 ms), Funkeln (~300 ms).
  moth_dust: [
    { name: 'buff', opts: { rate: 1.5, volume: 0.45 } },
    { name: 'ping', opts: { rate: 2.6, volume: 0.22, delay: 300, category: null, dedupe: 0 } },
  ],
  // Hulijing (Held als Kreatur): Verwandlung — dunkler Zauberklang, Wind (Fuchsfeuer, ~150 ms), Ping beim Blitz (~650 ms); Löschen am Zugende — kurzes Verpuffen.
  hero_creature_on: [
    { name: 'elem_dark', opts: { rate: 1.1, volume: 0.45 } },
    { name: 'elem_wind', opts: { rate: 1.3, volume: 0.3, delay: 150, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 1.8, volume: 0.3, delay: 650, category: null, dedupe: 0 } },
  ],
  hero_creature_off: [
    { name: 'elem_wind', opts: { rate: 1.6, volume: 0.35 } },
    { name: 'ping',      opts: { rate: 1.2, volume: 0.2, delay: 120, category: null, dedupe: 0 } },
  ],
  // Arnold: Muskelspiel — Stärkung (0 ms), heller Heilklang (~120 ms) für die zusätzlichen HP.
  arnold_flex: [
    { name: 'buff', opts: { rate: 0.9, volume: 0.7 } },
    { name: 'heal', opts: { rate: 1.4, volume: 0.35, delay: 120, category: null, dedupe: 0 } },
  ],
  // Zira Racer (24.10.) — der AUFPRALL des Rammens klingt nach seiner Wucht (`wucht` 1..3 = Level der abgeworfenen Karte): ein kurzer Schlag und Ping bei Lv1, ab Lv2 dazu der harte Treffer,
  // bei Lv3 zusätzlich tiefes Poltern der Brocken. Das Anrasen selbst vertont `attack_ram` (Ramm-Animation). Delays > 0 laufen mit dem Einbau der Animation (= Berührung); nur der erste
  // Teil übernimmt die Sammelkategorie 'effect'.
  zira_impact: ({ wucht }) => {
    const w = Math.max(1, Math.min(3, Number(wucht) || 1));
    const teile = [
      { name: 'heavy_impact', opts: { rate: 1.45 - w * 0.2, volume: 0.42 + w * 0.17, delay: 1 } },
      { name: 'ping',         opts: { rate: 2.5 - w * 0.3, volume: 0.3, delay: 40, category: null, dedupe: 0 } },
    ];
    if (w >= 2) teile.push({ name: 'critical_strike', opts: { rate: 1.15 - w * 0.12, volume: 0.35 + w * 0.12, delay: 60, category: null, dedupe: 0 } });
    if (w >= 3) {
      teile.push({ name: 'heavy_impact',      opts: { rate: 0.6, volume: 0.9, delay: 110, category: null, dedupe: 0 } });
      teile.push({ name: 'creature_destroyed', opts: { rate: 0.8, volume: 0.45, delay: 260, category: null, dedupe: 0 } });
    }
    return teile;
  },
  // Glasowt (24.10.) — der Feuerball faucht los (Feuerrauschen, 0 ms), Wind im Flug (~140 ms), Einschlag bei ~500 ms (Schlag, Feuerstoss), die Flammen lodern auf (~560 ms). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  glasowt_fireball: [
    { name: 'elem_fire',    opts: { rate: 1.3, volume: 0.55 } },
    { name: 'elem_wind',    opts: { rate: 1.1, volume: 0.3,  delay: 140, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.6,  delay: 500, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.8, volume: 0.75, delay: 540, category: null, dedupe: 0 } },
    { name: 'burn',         opts: { rate: 1.0, volume: 0.4,  delay: 600, category: null, dedupe: 0 } },
  ],
  // Buttap (24.10.) — die Kugeln sirren los (Zauberton, 0 ms; Pings im Takt der Umlaeufe), Einschlag bei ~480 ms (Schlag, Glitzern). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  buttap_orbs: [
    { name: 'spell_cast',   opts: { rate: 1.4, volume: 0.4 } },
    { name: 'ping',         opts: { rate: 1.8, volume: 0.3,  delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.2, volume: 0.3,  delay: 320, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.2, volume: 0.5,  delay: 480, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.8, volume: 0.4,  delay: 520, category: null, dedupe: 0 } },
  ],
  // Mean Cute Cat (25.10.) — die Fledermäuse steigen flatternd auf (Wind, 0 ms), stürzen auf das Ziel (Schnitt ~300 ms), verschlucken den Schlag (Dunkelheit ~600 ms), tragen ihn davon (Wind ~780 ms) und
  // schlagen bei der Kreatur ein (~1020 ms: Schlag, Kratzer, Pings). Nur der erste Teil übernimmt die Sammelkategorie 'effect'.
  mean_cat_bats: [
    { name: 'elem_wind',    opts: { rate: 1.9, volume: 0.3 } },
    { name: 'slash',        opts: { rate: 1.7, volume: 0.32, delay: 300,  category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.8, volume: 0.45, delay: 600,  category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 2.3, volume: 0.28, delay: 780,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.15, volume: 0.55, delay: 1020, category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 1.3, volume: 0.35, delay: 1040, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.6, volume: 0.28, delay: 1120, category: null, dedupe: 0 } },
  ],
  // Winged Haressassin (27.10.) — Umleitung: die Federn stieben auf (Wind, 0 ms), flattern zur Kreatur (Wind ~260 ms), Ankunft mit hellen Pings (~520/600 ms), Flügelschlag (Wind ~560 ms). Nur der erste
  // Teil übernimmt die Sammelkategorie 'effect'.
  winged_haress_feathers: [
    { name: 'elem_wind', opts: { rate: 2.2, volume: 0.3 } },
    { name: 'elem_wind', opts: { rate: 2.6, volume: 0.25, delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.4, volume: 0.3,  delay: 520, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 1.8, volume: 0.25, delay: 560, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.9, volume: 0.28, delay: 600, category: null, dedupe: 0 } },
  ],
  // Winged Haressassin (27.10.) — 150 Schaden: Flügelschlag (Wind, 0 ms), der Schnitt zischt (~200 ms), Einschlag bei ~330 ms (zweiter Schnitt, heller Ping), Federn gleiten nach (Wind ~560 ms). Nur der erste
  // Teil übernimmt die Sammelkategorie 'effect'.
  winged_haress_slash: [
    { name: 'elem_wind', opts: { rate: 2.0, volume: 0.3 } },
    { name: 'slash',     opts: { rate: 2.2, volume: 0.45, delay: 200, category: null, dedupe: 0 } },
    { name: 'slash',     opts: { rate: 1.6, volume: 0.3,  delay: 330, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.8, volume: 0.25, delay: 360, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 2.6, volume: 0.2,  delay: 560, category: null, dedupe: 0 } },
  ],
  // Patty (25.10.) — je Wurfstern ein Zischen beim Abwurf (alle 70 ms, die Tonhoehe wandert leicht) und ein heller Einschlag nach 280 ms Flug (`runde` = Zahl der Sterne; hoert nach 8 Sternen auf, damit
  // der Klang nicht zum Rauschen wird). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  patty_shuriken: ({ runde }) => {
    const n = Math.max(1, Math.min(8, Math.round(Number(runde)) || 1));
    const teile = [];
    for (let i = 0; i < n; i++) {
      teile.push({ name: 'slash', opts: { rate: 1.7 + (i % 3) * 0.18, volume: 0.3, delay: 80 + i * 70, ...(i === 0 ? {} : { category: null, dedupe: 0 }) } });
      teile.push({ name: i === n - 1 ? 'heavy_impact' : 'ping', opts: { rate: i === n - 1 ? 1.5 : 2.4 + (i % 2) * 0.3, volume: i === n - 1 ? 0.5 : 0.28, delay: 80 + i * 70 + 280, category: null, dedupe: 0 } });
    }
    return teile;
  },
  // Vengeful Attack (25.10.) — der dunkle Doppelschnitt: tiefer Schnitt (0 ms), dumpfer Treffer (~90 ms), Dunkelheit sickert (~140 ms), der zweite Schnitt (~250 ms). Nur der erste Teil übernimmt die
  // Sammelkategorie 'effect'.
  vengeful_slash: [
    { name: 'slash',        opts: { rate: 0.7, volume: 0.7 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.55, delay: 90,  category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.6, volume: 0.5,  delay: 140, category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 0.85, volume: 0.6, delay: 250, category: null, dedupe: 0 } },
  ],
  // Wise Village Elder (25.10.) — drei Sprechblasen poppen auf (je ein helles Ping, die Tonhöhe steigt), zum Schluss ein weiches Stärkungsklingen. Nur der erste Teil übernimmt die Sammelkategorie 'effect'.
  elder_teaching: [
    { name: 'ping', opts: { rate: 1.6, volume: 0.32 } },
    { name: 'ping', opts: { rate: 1.9, volume: 0.32, delay: 330, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.3, volume: 0.32, delay: 660, category: null, dedupe: 0 } },
    { name: 'buff', opts: { rate: 1.3, volume: 0.3,  delay: 900, category: null, dedupe: 0 } },
  ],
  // You are the Chosen One!!! (25.10.) — die goldene Aura lädt sich auf (Stärkung 0 ms, heiliges Summen ~120 ms), flammt bei ~300 ms auf (Aufstieg) und knistert bei ~700 ms (kritischer Treffer).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  chosen_one_aura: [
    { name: 'buff',            opts: { rate: 0.8, volume: 0.6 } },
    { name: 'elem_holy',       opts: { rate: 0.7, volume: 0.45, delay: 120, category: null, dedupe: 0 } },
    { name: 'ascension',       opts: { rate: 1.0, volume: 0.35, delay: 300, category: null, dedupe: 0 } },
    { name: 'critical_strike', opts: { rate: 0.9, volume: 0.4,  delay: 700, category: null, dedupe: 0 } },
  ],
  // Breakthrough (11.10.) — Risse knistern (Schnitt, 0 ms), die Scheibe birst bei ~460 ms (Schlag), Scherben klirren (~500 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  breakthrough_shatter: [
    { name: 'slash',              opts: { rate: 1.5, volume: 0.45 } },
    { name: 'heavy_impact',       opts: { rate: 1.25, volume: 0.6, delay: 460, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.6, volume: 0.5,  delay: 500, category: null, dedupe: 0 } },
    { name: 'ping',               opts: { rate: 2.4, volume: 0.35, delay: 560, category: null, dedupe: 0 } },
  ],
  // Trap Sabotage (23.10.) — der Feuerball faucht heran (0 ms), die Flammen schlagen hoch (~300 ms), die Kohle bricht (~1130 ms: Schlag, Splittern), Asche weht davon (Wind). Nur der erste
  // Teil uebernimmt die Sammelkategorie 'effect'.
  trap_burn: [
    { name: 'elem_fire',          opts: { rate: 1.3,  volume: 0.55 } },
    { name: 'elem_fire',          opts: { rate: 0.8,  volume: 0.8,  delay: 300,  category: null, dedupe: 0 } },
    { name: 'elem_fire',          opts: { rate: 0.7,  volume: 0.6,  delay: 760,  category: null, dedupe: 0 } },
    { name: 'heavy_impact',       opts: { rate: 1.1,  volume: 0.5,  delay: 1130, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.3,  volume: 0.45, delay: 1150, category: null, dedupe: 0 } },
    { name: 'elem_wind',          opts: { rate: 1.6,  volume: 0.35, delay: 1200, category: null, dedupe: 0 } },
  ],
  // Voodoo Curse (23.10.) — die Nadeln stechen zu (Zauberton + dumpfer Fluch, 0 / ~340 ms), die Kugeln wandern (Ping, ~480 ms), bei der Ankunft klingt es zweimal hell (~1020 / ~1070 ms).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  voodoo_swap: [
    { name: 'spell_cast', opts: { rate: 0.9,  volume: 0.45 } },
    { name: 'debuff',     opts: { rate: 0.8,  volume: 0.5,  delay: 340,  category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.5,  volume: 0.3,  delay: 500,  category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.9,  volume: 0.3,  delay: 760,  category: null, dedupe: 0 } },
    { name: 'reveal',     opts: { rate: 1.1,  volume: 0.5,  delay: 1020, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4,  volume: 0.4,  delay: 1070, category: null, dedupe: 0 } },
  ],
  // See through the Ruse (23.10.) — das Auge oeffnet sich (Aufdeck-Ton, 0 ms), die Abtastzeile faehrt ueber die Karte (leises Surren), beim Schliessen ein Ping (~800 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  ruse_peek: [
    { name: 'reveal', opts: { rate: 1.3, volume: 0.5 } },
    { name: 'ping',   opts: { rate: 1.6, volume: 0.3, delay: 300, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.4, volume: 0.35, delay: 800, category: null, dedupe: 0 } },
  ],
  // Amazing Finding (11.10.) — das Fragezeichen funkelt auf (hoher Ping, 0 ms), platzt bei ~520 ms zum Stern (Aufdeck-Ton + Ping). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  finding_glint: [
    { name: 'ping',   opts: { rate: 1.7, volume: 0.4 } },
    { name: 'reveal', opts: { rate: 1.2, volume: 0.5, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.5, volume: 0.45, delay: 560, category: null, dedupe: 0 } },
  ],
  // Cell Escape (W78) — das Gitter faellt (Metallschleifen 0 ms, dumpfer Schlag beim Aufsetzen ~330 ms), das Schloss klickt (~760 ms, helles Klirren), die Staebe schwingen hoch (Wind, ~800 ms),
  // beim Oeffnen ein Aufdeck-Ton. Zweiter Durchgang (`mode: 'more'`): zusaetzlich der Frost-Knack. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  cell_escape: (p) => {
    const mehr = !!(p && p.mode === 'more');
    const teile = [
      { name: 'slash',        opts: { rate: 0.6, volume: 0.3 } },
      { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.55, delay: 330, category: null, dedupe: 0 } },
      { name: 'ping',         opts: { rate: 1.8, volume: 0.4,  delay: 760, category: null, dedupe: 0 } },
      { name: 'elem_wind',    opts: { rate: 1.4, volume: 0.3,  delay: 800, category: null, dedupe: 0 } },
      { name: 'reveal',       opts: { rate: 1.0, volume: 0.4,  delay: 860, category: null, dedupe: 0 } },
    ];
    if (mehr) teile.push({ name: 'elem_ice', opts: { rate: 1.3, volume: 0.45, delay: 120, category: null, dedupe: 0 } });
    return teile;
  },
  // Finders Keepers — die Lupe fliegt los (Wind/Schnitt, 0 ms), kommt über dem Deck an (Klingeln ~520 ms) und findet die Karten: aufsteigende Funkel-Klänge im Takt der Funkelkreuze (520–1100 ms).
  finders_keepers: [
    { name: 'elem_wind',    opts: { rate: 1.5, volume: 0.3 } },
    { name: 'ping',         opts: { rate: 1.6, volume: 0.4, delay: 520, category: null, dedupe: 0 } },
    { name: 'pull_sparkle', opts: { rate: 1.2, volume: 0.5, delay: 580, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.0, volume: 0.3, delay: 760, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4, volume: 0.28, delay: 940, category: null, dedupe: 0 } },
  ],
  // Duel (12.10.) — die Helden rammen einander, Schlag auf Schlag; eine Animation je HIT (alle Zeiten sind animationsrelativ, `playSFXForZoneAnim` legt den Einbau-Versatz von 100 ms selbst dazu).
  // Hit 1 (`runde` 1): Ausholen und Anlauf (Schnitt ~80 / ~140 ms), Aufprall bei ~260 ms (Schlag, tiefer Schnitt, heller Klirr). Jeder weitere Hit: der Rückprall der Karten (leiser Schnitt, 0 ms),
  // Aufprall bei ~120 ms (Schlag, tiefer Schnitt, Klirr — etwas höher je Runde). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  duel_clash: (p) => {
    const r = Math.min((p && p.runde) || 1, 4);
    if (r <= 1) {
      return [
        { name: 'slash',        opts: { rate: 1.3, volume: 0.45, delay: 80 } },
        { name: 'slash',        opts: { rate: 1.0, volume: 0.4,  delay: 140, category: null, dedupe: 0 } },
        { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.8,  delay: 260, category: null, dedupe: 0 } },
        { name: 'slash',        opts: { rate: 0.8, volume: 0.5,  delay: 266, category: null, dedupe: 0 } },
        { name: 'ping',         opts: { rate: 2.2, volume: 0.45, delay: 272, category: null, dedupe: 0 } },
      ];
    }
    return [
      { name: 'slash',        opts: { rate: 1.2, volume: 0.35, delay: 1 } },
      { name: 'heavy_impact', opts: { rate: 0.95 + 0.08 * (r - 1), volume: 0.85, delay: 120, category: null, dedupe: 0 } },
      { name: 'slash',        opts: { rate: 0.75, volume: 0.5,  delay: 126, category: null, dedupe: 0 } },
      { name: 'ping',         opts: { rate: 2.0 + 0.2 * (r - 1), volume: 0.45, delay: 132, category: null, dedupe: 0 } },
    ];
  },
  // Masterpiece (12.10.) — der Rahmen erscheint (leiser Pinsel-Ton, 0 ms), die Striche folgen im Takt (Zieh-Töne, ~150 / ~290 / ~430 ms), der Glanz streicht bei ~640 ms (heller Ping, Aufdeck-Ton).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  masterpiece_paint: [
    { name: 'draw',   opts: { rate: 1.5, volume: 0.35 } },
    { name: 'draw',   opts: { rate: 1.3, volume: 0.3, delay: 150, category: null, dedupe: 0 } },
    { name: 'draw',   opts: { rate: 1.4, volume: 0.3, delay: 290, category: null, dedupe: 0 } },
    { name: 'draw',   opts: { rate: 1.2, volume: 0.3, delay: 430, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.3, volume: 0.4, delay: 640, category: null, dedupe: 0 } },
    { name: 'reveal', opts: { rate: 1.3, volume: 0.4, delay: 660, category: null, dedupe: 0 } },
  ],
  // Looting (12.10.) — der Sack schwingt heran (Zieh-Ton, 0 ms), federt auf (Platzierungston ~300 ms), die Münzen klirren (Pings ~340 / ~420 / ~520 / ~600 ms). Nur der erste
  // Teil uebernimmt die Sammelkategorie 'effect'.
  looting_grab: [
    { name: 'draw',      opts: { rate: 1.1, volume: 0.35 } },
    { name: 'placement', opts: { rate: 0.8, volume: 0.45, delay: 300, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.4, volume: 0.35, delay: 340, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.9, volume: 0.3,  delay: 420, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.6, volume: 0.3,  delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 3.3, volume: 0.25, delay: 600, category: null, dedupe: 0 } },
  ],
  // Inheritance Ceremony (12.10.) — der Ring zieht sich zusammen (Zieh-Ton, 0 ms), der goldene Strom klingelt in steigenden Pings (~120 / ~260 / ~400 ms), die Heilung landet
  // (Aufdeck-Ton ~520 ms und hoher Ping ~560 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  inheritance_flow: [
    { name: 'draw',   opts: { rate: 1.4, volume: 0.4 } },
    { name: 'ping',   opts: { rate: 1.8, volume: 0.3,  delay: 120, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.2, volume: 0.3,  delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.6, volume: 0.3,  delay: 400, category: null, dedupe: 0 } },
    { name: 'reveal', opts: { rate: 1.5, volume: 0.4,  delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 3.2, volume: 0.35, delay: 560, category: null, dedupe: 0 } },
  ],
  // Glass Wall (12.10.) — die Scheibe wächst (Platzierungston, 0 ms), der Treffer prallt klirrend ab (heller Ping ~360 ms, Aufdeck-Ton ~380 ms). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  glass_wall_up: [
    { name: 'placement', opts: { rate: 1.6, volume: 0.45 } },
    { name: 'ping',      opts: { rate: 3.0, volume: 0.45, delay: 360, category: null, dedupe: 0 } },
    { name: 'reveal',    opts: { rate: 1.6, volume: 0.3,  delay: 380, category: null, dedupe: 0 } },
  ],
  // Glass Wall, zerspringend (12.10.) — der Treffer (Ping ~140 ms), die Risse (Zieh-Ton ~160 ms), der Bruch (Hieb ~420 ms) und das Klirren der Splitter (Pings ~450 / ~540 / ~640 ms).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  glass_wall_shatter: [
    { name: 'ping',  opts: { rate: 2.6, volume: 0.45, delay: 140 } },
    { name: 'draw',  opts: { rate: 2.2, volume: 0.25, delay: 160, category: null, dedupe: 0 } },
    { name: 'slash', opts: { rate: 1.9, volume: 0.45, delay: 420, category: null, dedupe: 0 } },
    { name: 'ping',  opts: { rate: 3.2, volume: 0.35, delay: 450, category: null, dedupe: 0 } },
    { name: 'ping',  opts: { rate: 3.6, volume: 0.3,  delay: 540, category: null, dedupe: 0 } },
    { name: 'ping',  opts: { rate: 2.9, volume: 0.25, delay: 640, category: null, dedupe: 0 } },
  ],
  // Live Show (12.10.) — der Vorhang rauscht auf (Zieh-Ton, ~260 ms), die Scheinwerfer gehen an (Ping, ~360 / ~470 ms), Konfetti klingelt (kleine Pings ~620 / ~760 / ~900 ms), der Blick
  // sitzt (Aufdeck-Ton, ~1000 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  live_show_spot: [
    { name: 'draw',   opts: { rate: 0.9, volume: 0.4,  delay: 260 } },
    { name: 'ping',   opts: { rate: 1.8, volume: 0.35, delay: 360, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.1, volume: 0.35, delay: 470, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.5, volume: 0.25, delay: 620, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.8, volume: 0.25, delay: 760, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 3.1, volume: 0.25, delay: 900, category: null, dedupe: 0 } },
    { name: 'reveal', opts: { rate: 1.3, volume: 0.45, delay: 1000, category: null, dedupe: 0 } },
  ],
  // Kidnapping (23.10.) — der Sack faellt (Zieh-Ton, 0 ms), klatscht auf die Karte (tiefer Platzierungston, ~380 ms), der Strick zieht sich zu (Zieh-Ton hoch, ~560 ms), zwei dumpfe Stoesse
  // beim Zappeln (~800 / ~940 ms), der Sack loest sich auf (Aufdeck-Ton, ~1120 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  kidnap_sack: [
    { name: 'draw',          opts: { rate: 0.7, volume: 0.4 } },
    { name: 'placement',     opts: { rate: 0.5, volume: 0.55, delay: 380, category: null, dedupe: 0 } },
    { name: 'draw',          opts: { rate: 1.5, volume: 0.35, delay: 560, category: null, dedupe: 0 } },
    { name: 'heavy_impact',  opts: { rate: 1.5, volume: 0.25, delay: 800, category: null, dedupe: 0 } },
    { name: 'heavy_impact',  opts: { rate: 1.3, volume: 0.25, delay: 940, category: null, dedupe: 0 } },
    { name: 'reveal',        opts: { rate: 1.6, volume: 0.4,  delay: 1120, category: null, dedupe: 0 } },
  ],
  // Area-Einschlag (`area_descend` landet; Blitz 0-700 ms, Ring 0-900 ms, Staub 0-700 ms) — dumpfer Aufprall im Moment des Einschlags (0 ms, tief), ein zweiter, hoeherer Stoss im Nachhall
  // (~70 ms) und ein leiser Aufdeck-Ton, waehrend der Ring auslaeuft (~320 ms). Das Ablegen selbst vertont das Log `area_placed` (`placement`, beim Start des Falls).
  area_impact: [
    { name: 'heavy_impact',  opts: { rate: 0.62, volume: 0.7 } },
    { name: 'placement',     opts: { rate: 0.5,  volume: 0.5,  delay: 70,  category: null, dedupe: 0 } },
    { name: 'reveal',        opts: { rate: 0.8,  volume: 0.22, delay: 320, category: null, dedupe: 0 } },
  ],
  // Anti Intruder System — drei Salven goldener Pfeile (Abschuss 'projectile' hoch bei 0 / 230 / 460 ms, je ein Durchschlag 'slash' ~150 ms spaeter und ein dumpfer Einschlag), zum
  // Schluss das Aufloesen der Loecher (Aufdeck-Ton hoch, ~1130 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  anti_intruder_arrows: [
    { name: 'projectile',    opts: { rate: 1.9, volume: 0.35 } },
    { name: 'slash',         opts: { rate: 2.3, volume: 0.3,  delay: 150, category: null, dedupe: 0 } },
    { name: 'projectile',    opts: { rate: 2.1, volume: 0.35, delay: 230, category: null, dedupe: 0 } },
    { name: 'slash',         opts: { rate: 2.5, volume: 0.3,  delay: 380, category: null, dedupe: 0 } },
    { name: 'projectile',    opts: { rate: 1.7, volume: 0.35, delay: 460, category: null, dedupe: 0 } },
    { name: 'slash',         opts: { rate: 2.1, volume: 0.3,  delay: 610, category: null, dedupe: 0 } },
    { name: 'heavy_impact',  opts: { rate: 1.8, volume: 0.3,  delay: 640, category: null, dedupe: 0 } },
    { name: 'reveal',        opts: { rate: 1.8, volume: 0.3,  delay: 1130, category: null, dedupe: 0 } },
  ],
  // Gather Intel (12.10.) — die Lupe huscht los (Zieh-Ton, 0 ms), tastet die Hand ab (leise Pings im Takt der Funkelkreuze, ~460 / ~620 / ~780 ms), der Blick sitzt (Aufdeck-Ton,
  // ~1000 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  intel_peek: [
    { name: 'draw',   opts: { rate: 1.6, volume: 0.4 } },
    { name: 'ping',   opts: { rate: 2.0, volume: 0.3,  delay: 460, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.3, volume: 0.3,  delay: 620, category: null, dedupe: 0 } },
    { name: 'ping',   opts: { rate: 2.6, volume: 0.3,  delay: 780, category: null, dedupe: 0 } },
    { name: 'reveal', opts: { rate: 1.3, volume: 0.45, delay: 1000, category: null, dedupe: 0 } },
  ],
  // Create Secret Room (11.10.) — die Steinwand schiebt sich auf (Platzierungston, 0 ms), goldenes Klingeln (~300 ms), die Wand schliesst sich (~640 ms). Nur der erste Teil
  // uebernimmt die Sammelkategorie 'effect'.
  secret_room_open: [
    { name: 'placement',  opts: { rate: 0.7, volume: 0.55 } },
    { name: 'ping',       opts: { rate: 1.9, volume: 0.4,  delay: 300, category: null, dedupe: 0 } },
    { name: 'reveal',     opts: { rate: 1.4, volume: 0.35, delay: 380, category: null, dedupe: 0 } },
    { name: 'placement',  opts: { rate: 0.6, volume: 0.5,  delay: 640, category: null, dedupe: 0 } },
  ],
  // Secret Spell Book (11.10.) — Seiten rascheln los (Zieh-Ton, 0 / ~120 / ~240 ms), das Buch schlägt auf (~560 ms: Aufdeck-Ton und Ping). Nur der erste Teil uebernimmt die
  // Sammelkategorie 'effect'.
  spellbook_pages: [
    { name: 'draw',       opts: { rate: 1.3, volume: 0.45 } },
    { name: 'draw',       opts: { rate: 1.5, volume: 0.35, delay: 120, category: null, dedupe: 0 } },
    { name: 'draw',       opts: { rate: 1.7, volume: 0.3,  delay: 240, category: null, dedupe: 0 } },
    { name: 'reveal',     opts: { rate: 1.1, volume: 0.45, delay: 560, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.0, volume: 0.4,  delay: 620, category: null, dedupe: 0 } },
  ],
  // The Oracle of Heaven (10.10.) — vier Augenpaare erwachen nacheinander (leise Pings, ~100/210/320/430 ms), der Kristall steigt auf (Wind, ~250 ms) und blitzt bei ~640 ms
  // (heller Ton). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  oracle_vision: [
    { name: 'ping',      opts: { rate: 1.3, volume: 0.35, delay: 100 } },
    { name: 'ping',      opts: { rate: 1.5, volume: 0.35, delay: 210, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 1.7, volume: 0.35, delay: 320, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 1.9, volume: 0.35, delay: 430, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 0.8, volume: 0.45, delay: 250, category: null, dedupe: 0 } },
    { name: 'reveal',    opts: { rate: 1.2, volume: 0.6, delay: 640, category: null, dedupe: 0 } },
  ],
  // Super Fan (10.10.) — der Leuchtstab schwingt zweimal (Wischen bei 0 und ~330 ms), die Herzen steigen mit hellen Pings auf (~260, 480, 700 ms). Nur der erste Teil
  // uebernimmt die Sammelkategorie 'effect'.
  fan_cheer: [
    { name: 'elem_wind', opts: { rate: 1.7, volume: 0.45 } },
    { name: 'elem_wind', opts: { rate: 2.0, volume: 0.4, delay: 330, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 1.7, volume: 0.5, delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.1, volume: 0.5, delay: 480, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.5, volume: 0.45, delay: 700, category: null, dedupe: 0 } },
  ],
  // Sky Archeologist (10.10.) — zwei Spitzhackenschläge (~280 und ~600 ms: Eisen auf Stein mit dumpfem Nachhall), beim zweiten blitzt der Fund auf (~620 ms).
  // Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  sky_dig: [
    { name: 'slash',        opts: { rate: 0.8,  volume: 0.7, delay: 250 } },
    { name: 'heavy_impact', opts: { rate: 1.1,  volume: 0.6, delay: 290, category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 0.7,  volume: 0.8, delay: 570, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.0,  volume: 0.7, delay: 610, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.5,  volume: 0.7, delay: 640, category: null, dedupe: 0 } },
  ],
  // Front Soldier (10.10.) — Schild-Schlag: Sausen des fallenden Schildes, beim Aufprall (~280 ms) tiefer Schlag mit hellem Verneinungs-Ton. Nur der erste
  // Teil uebernimmt die Sammelkategorie 'effect'.
  front_soldier_block: [
    { name: 'elem_wind',    opts: { rate: 0.9,  volume: 0.6 } },
    { name: 'heavy_impact', opts: { rate: 0.7,  volume: 1.1, delay: 270, category: null, dedupe: 0 } },
    { name: 'negate',       opts: { rate: 1.0,  volume: 0.8, delay: 290, category: null, dedupe: 0 } },
  ],
  // Sky Shaman (10.10.) — Federn-Beschwörung: leises Windrauschen beim Aufsteigen der Federn, ein heller Ton, wenn der Lichtstrahl in den Himmel schießt
  // (~600 ms), Funkeln beim Verglühen (~780 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  sky_shaman_chant: [
    { name: 'elem_wind',    opts: { rate: 1.3,  volume: 0.7 } },
    { name: 'buff',         opts: { rate: 1.2,  volume: 0.6, delay: 560, category: null, dedupe: 0 } },
    { name: 'elem_holy',    opts: { rate: 1.5,  volume: 0.5, delay: 760, category: null, dedupe: 0 } },
  ],
  // Mimic (10.10.) — zwei Bisse der Truhe: ein Probebiss (~260 ms), dann der harte Biss (~560 ms) mit dumpfem Aufschlag; die Münzen klingen über das Log
  // (`gold_steal`). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  mimic_chomp: [
    { name: 'slash',        opts: { rate: 0.7,  volume: 0.7, delay: 230 } },
    { name: 'slash',        opts: { rate: 0.55, volume: 1.0, delay: 540, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.9,  volume: 0.6, delay: 550, category: null, dedupe: 0 } },
  ],
  // The Melting (10.10.) — Flamme am Eis, alles taut: Feuerrauschen, Plätschern der Tropfen, leises Eisknacken, beim Funkeln (~760 ms) der Klang des Auftauens
  // mit einem hellen Heilton. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  the_melting: [
    { name: 'elem_fire',     opts: { rate: 0.85, volume: 0.7 } },
    { name: 'elem_water',    opts: { rate: 1.0,  volume: 0.8, delay: 250, category: null, dedupe: 0 } },
    { name: 'elem_ice',      opts: { rate: 1.3,  volume: 0.5, delay: 450, category: null, dedupe: 0 } },
    { name: 'status_remove', opts: { rate: 1.0,  volume: 0.9, delay: 760, category: null, dedupe: 0 } },
    { name: 'heal',          opts: { rate: 1.3,  volume: 0.5, delay: 800, category: null, dedupe: 0 } },
  ],
  // Frost Breaker (10.10.) — Flammen am Eis: Feuerrauschen, feines Eisknistern beim Reissen, beim Bersten (~540 ms) lauter Eisklirren mit Schlag
  // und dem Klang des Auftauens, danach Zischen der Tropfen. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  frost_breaker: [
    { name: 'elem_fire',     opts: { rate: 0.95, volume: 0.8 } },
    { name: 'elem_ice',      opts: { rate: 1.45, volume: 0.5, delay: 200, category: null, dedupe: 0 } },
    { name: 'elem_ice',      opts: { rate: 1.25, volume: 0.6, delay: 380, category: null, dedupe: 0 } },
    { name: 'elem_ice',      opts: { rate: 0.7,  volume: 1.3, delay: 540, category: null, dedupe: 0 } },
    { name: 'damage',        opts: { rate: 0.8,  volume: 0.8, delay: 540, category: null, dedupe: 0 } },
    { name: 'status_remove', opts: { rate: 1.1,  volume: 0.7, delay: 580, category: null, dedupe: 0 } },
    { name: 'elem_water',    opts: { rate: 1.3,  volume: 0.5, delay: 760, category: null, dedupe: 0 } },
  ],
  // Embodiment of Biseria (10.10.) — Eisfaust: Sausen der fallenden Faust, beim Aufprall (400 ms) dumpfer Schlag mit tiefem Eisklirren, Splitter
  // hinterher. Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  biseria_fist: [
    { name: 'elem_wind',    opts: { rate: 0.85, volume: 0.8 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 1.2, delay: 400, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 0.75, volume: 1.4, delay: 400, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 1.5,  volume: 0.9, delay: 560, category: null, dedupe: 0 } },
  ],
  // Embodiment of Biseria — Blizzard ueber der Gegnerhaelfte: Wind schwillt an und ab, Eisklirren, beim Einfrieren (~1150 ms) der Frost-Knack.
  biseria_blizzard: [
    { name: 'elem_wind',    opts: { rate: 0.8,  volume: 1.0 } },
    { name: 'elem_ice',     opts: { rate: 1.0,  volume: 0.7, delay: 120,  category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 1.2,  volume: 0.8, delay: 450,  category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.65, volume: 0.9, delay: 900,  category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 0.9,  volume: 1.3, delay: 1150, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3,  volume: 0.8, delay: 1180, category: null, dedupe: 0 } },
  ],
  // Forbidden Zone (2.12.2026) — die Kugel zischt los, die dunkle Zone schwillt dröhnend über die Gegnerseite, beim Schaden (~1150 ms) der Einschlag, dann Zerfall.
  forbidden_zone: [
    { name: 'elem_dark',    opts: { rate: 1.3,  volume: 0.8 } },
    { name: 'elem_dark',    opts: { rate: 0.6,  volume: 1.2, delay: 380,  category: null, dedupe: 0 } },
    { name: 'negate',       opts: { rate: 0.7,  volume: 0.7, delay: 700,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6,  volume: 1.0, delay: 1150, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.85, volume: 0.9, delay: 1170, category: null, dedupe: 0 } },
    { name: 'status_remove', opts: { rate: 0.7, volume: 0.6, delay: 1680, category: null, dedupe: 0 } },
  ],
  // Potion Juggler (10.10.) — jonglierte Traenke: Mischen und Klirren der Flaschen, ein heller Biomancy-Ton, wenn die Karten fliegen (~900 ms).
  potion_juggle: [
    { name: 'shuffle',        opts: { rate: 1.3, volume: 0.8 } },
    { name: 'elem_biomancy',  opts: { rate: 1.1, volume: 0.7, delay: 200, category: null, dedupe: 0 } },
    { name: 'elem_ice',       opts: { rate: 1.6, volume: 0.45, delay: 520, category: null, dedupe: 0 } },
    { name: 'draw',           opts: { rate: 1.0, volume: 0.8, delay: 900, category: null, dedupe: 0 } },
  ],
  // Triumphant Return (10.10.) — Fanfare fuer den wiederbelebten Helden: heller Heil-/Wiederbelebungs-Klang, Sternenglitzern, ein goldener Nachklang (~700 ms).
  triumphant_return: [
    { name: 'revive',     opts: { rate: 1.15, volume: 1.0 } },
    { name: 'elem_holy',  opts: { rate: 1.3,  volume: 0.7, delay: 160, category: null, dedupe: 0 } },
    { name: 'gold_gain',  opts: { rate: 1.1,  volume: 0.6, delay: 420, category: null, dedupe: 0 } },
  ],
  // Point-Blank Annihilation (10.10.) — gewaltige Detonation: tiefer Schlag mit Feuerrauschen, Nachbeben, dann der Reihe nach das Bersten der Gegner-Kreaturen
  // (die Druckwelle erreicht sie nach ~500–900 ms). Nur der erste Teil uebernimmt die Sammelkategorie 'effect'.
  point_blank_blast: [
    { name: 'heavy_impact',       opts: { rate: 0.45, volume: 1.3 } },
    { name: 'elem_fire',          opts: { rate: 0.6,  volume: 1.0, delay: 90,  category: null, dedupe: 0 } },
    { name: 'damage',             opts: { rate: 0.4,  volume: 0.9, delay: 180, category: null, dedupe: 0 } },
    { name: 'heavy_impact',       opts: { rate: 0.75, volume: 0.9, delay: 520, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 0.9,  volume: 0.9, delay: 760, category: null, dedupe: 0 } },
    { name: 'creature_destroyed', opts: { rate: 1.1,  volume: 0.8, delay: 900, category: null, dedupe: 0 } },
  ],
  // Foresta, the Guard — der zuschnappende T-Rex-Kiefer (`trex_chomp`).
  // `attack_ram` ist der wuchtigste Nahkampfklang im Katalog; tiefer
  // abgespielt wird daraus ein schweres Gebiss statt eines Rempelns.
  // Der Versatz trifft den SCHNAPP-Punkt: die Kiefer schliessen bei
  // 38 % der 1600 ms Animationsdauer (~610 ms), und
  // `playSFXForZoneAnim` legt den Einbau-Versatz von 100 ms selbst
  // dazu — 500 + 100 = 600 ms.
  trex_chomp:              { name: 'attack_ram', opts: { rate: 0.7, delay: 500 } },
  // Weapon Absorption (v800) — Sog-Ringe der Idej-Projektion, aber mit
  // Heil-Klang statt Schild: der Held frisst Ausruestung fuer HP.
  weapon_absorption:       { name: 'heal', opts: { rate: 0.9, delay: 250 } },
  // Emergency Spell Armor (v803) — Notruestung: heller Schutzklang.
  emergency_spell_armor:   { name: 'elem_holy', opts: { rate: 1.15, delay: 100 } },
  weapon_storm:            { name: 'slash', opts: { rate: 0.85, delay: 80 } },
  barrier_of_faith:        { name: 'elem_holy', opts: { rate: 1.0, delay: 120 } },
  weapon_unleashing:       { name: 'buff', opts: { rate: 1.1, delay: 200 } },
  // Fire
  // Feuerball: Abschuss beim Start, Einschlag (Blitz + Druckringe) nach dem Flug bei 280 ms (`ppFx3Fireball`) — Befund 11.12.2026: der Einschlag war ohne Schaden stumm.
  fireball: [
    { name: 'elem_fire' },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.6, delay: 280, category: null, dedupe: 0 } },
  ],
  // Flame Avalanche (app-fx-60, 60 Bilder = 2,0 s): tiefes Anrollen, Kreaturen bei 470 ms (Bild 14), Helden bei 870 / 990 / 1110 ms (Bild 26 / 31 / 35), Knistern der Glut danach.
  // Zeiten animationsrelativ (der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu); spaetere Lagen ohne Kategorie und mit eigenem Dedupe, sonst schluckt die erste Lage sie (CARD_API ⑤).
  flame_avalanche: [
    // Lawine vom Wirker weg: Zuendung @0, Helden-Treffer @590/710/830 (Bild 18/21/25), alle Kreaturen @1100 (Bild 33)
    { name: 'elem_fire',    opts: { rate: 0.55, volume: 1.0 } },
    { name: 'burn',         opts: { rate: 0.8,  volume: 0.55, delay: 100,  category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.72, volume: 0.7,  delay: 300,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.78, volume: 0.8,  delay: 590,  category: null, dedupe: 0 } },
    { name: 'attack_ram',   opts: { rate: 0.85, volume: 0.5,  delay: 590,  category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 0.9,  volume: 0.4,  delay: 590,  category: null, dedupe: 0 } },
    { name: 'damage',       opts: { rate: 0.8,  volume: 0.45, delay: 590,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.82, volume: 0.7,  delay: 710,  category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 0.95, volume: 0.4,  delay: 710,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.86, volume: 0.6,  delay: 830,  category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 1.0,  volume: 0.4,  delay: 830,  category: null, dedupe: 0 } },
    { name: 'burn',         opts: { rate: 0.7,  volume: 0.45, delay: 900,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.78, volume: 0.8,  delay: 1100, category: null, dedupe: 0 } },
    { name: 'pull_crack',   opts: { rate: 0.9,  volume: 0.4,  delay: 1100, category: null, dedupe: 0 } },
    { name: 'burn',         opts: { rate: 0.65, volume: 0.6,  delay: 1300, category: null, dedupe: 0 } },
  ],

  // ★★ v1346 — „Hole in the Sky": der Himmel reisst auf (tief und
  // dunkel), das Loch saugt (Wind, tief gestimmt), und der Schlag, mit
  // dem es zuschnappt (1900 ms — genau dann faellt der Schaden). Spaetere
  // Lagen ohne Kategorie und mit eigenem Dedupe, sonst schluckt die erste
  // Lage sie (CARD_API ⑤).
  hole_in_the_sky: [
    { name: 'elem_dark',    opts: { rate: 0.45, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 0.4,  volume: 0.9, delay: 180, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.6,  volume: 0.7, delay: 560, category: null, dedupe: 0 } },
  ],
  hole_in_the_sky_pull: [
    { name: 'elem_wind',    opts: { rate: 0.5,  volume: 1.0 } },
    { name: 'elem_wind',    opts: { rate: 0.7,  volume: 0.8, delay: 520,  category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.9,  volume: 0.7, delay: 1150, category: null, dedupe: 0 } },
    // v1347: Zuschnappen bei 1900 ms (die Karten kreisen jetzt laenger)
    { name: 'heavy_impact', opts: { rate: 0.5,  volume: 1.0, delay: 1880, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.55, volume: 0.8, delay: 1910, category: null, dedupe: 0 } },
  ],
  // ★★ v1357 — „The Egg of God": heller, goldener Schimmer (heiliger
  // Klang, hoch gestimmt) mit einem leisen Funkeln hinterher.
  egg_of_god_glow: [
    { name: 'elem_holy', opts: { rate: 1.15, volume: 0.85 } },
    { name: 'reveal',    opts: { rate: 1.35, volume: 0.5, delay: 260, category: null, dedupe: 0 } },
  ],
  // ★★ v1349 — „Madame Guillotine": das Fallbeil (Pfeifen, Aufschlag,
  // dumpfer Nachschlag) — dieselben Bausteine wie `decapitation`, eigener
  // Typ, damit der Klang nur hier klingt (CARD_API: Klang haengt am Typ).
  guillotine_drop: [
    { name: 'slash',           opts: { rate: 0.6,  volume: 0.9 } },
    { name: 'critical_strike', opts: { rate: 0.85, volume: 1.0, delay: 470, category: null, dedupe: 0 } },
    { name: 'heavy_impact',    opts: { rate: 0.55, volume: 0.9, delay: 500, category: null, dedupe: 0 } },
  ],
  // Negierter Guss: nur ein kurzer Riss.
  sky_crack: [
    { name: 'elem_dark',    opts: { rate: 0.75, volume: 0.8 } },
    { name: 'heavy_impact', opts: { rate: 0.65, volume: 0.6, delay: 90, category: null, dedupe: 0 } },
  ],
  flamethrower_douse:      { name: 'elem_fire' },
  firewall:                { name: 'elem_fire' },
  // Cataclysm (Al, 4.12.2026: „noch keinen Impact-Sound"): der Meteor faellt 1300 ms (Feuer + Rauschen), beim Einschlag ein tiefer Knall mit Explosionsfeuer
  // und Treffer, unter dem Druckring (bis ~2500 ms) ein Nachgrollen. Spaetere Lagen ohne Kategorie und mit eigenem Dedupe (CARD_API ⑤).
  cataclysm: [
    { name: 'elem_fire',    opts: {} },
    { name: 'elem_wind',    opts: { rate: 0.55, volume: 0.8, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.45, volume: 1.4, delay: 1300, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.6,  volume: 1.2, delay: 1300, category: null, dedupe: 0 } },
    { name: 'damage',       opts: { rate: 0.7,  volume: 0.9, delay: 1330, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.35, volume: 0.8, delay: 1650, category: null, dedupe: 0 } },
  ],
  // Hell Fox death — black-flame eruption. Fire SFX, slightly muted
  // since the eruption is a death tag rather than an attack landing.
  hell_fox_death:          { name: 'elem_fire', opts: { rate: 0.85 } },
  // Lightning — covered by dedicated qinglong/red_lightning_rain socket events
  // Ice
  // Cold Coffin / Instant Cryo Stasis: JEDE der vier Eisplatten macht einen eigenen, deutlichen Klang, wenn sie in
  // Position kommt (Platten laufen 400 ms und starten bei 0/40/80/120 ms → Ankunft bei 400/440/480/520 ms), dazu der
  // Schlag, wenn sie sich treffen (Slam bei 380 ms), und ein Anflug-Klang zu Beginn. Kein Dedupe/Kategorie: jeder Klang zaehlt.
  cold_coffin_encase: [
    { name: 'elem_ice',     opts: { rate: 0.9,  volume: 1.3 } },
    { name: 'elem_ice',     opts: { rate: 1.45, volume: 1.0,  delay: 60,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.55, volume: 1.3,  delay: 395, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 1.35, volume: 1.4,  delay: 400, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.4,  volume: 1.3,  delay: 440, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 1.2,  volume: 1.4,  delay: 445, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.25, volume: 1.3,  delay: 480, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 1.05, volume: 1.4,  delay: 485, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1,  volume: 1.3,  delay: 520, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 0.9,  volume: 1.4,  delay: 525, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.65, volume: 1.5,  delay: 560, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 0.7,  volume: 1.5,  delay: 570, category: null, dedupe: 0 } },
  ],
  // Eis-Einhuellung beim Einfrieren einer Kreatur/eines Helden (`applyCreatureStatus`/`addHeroStatus` mit
  // `animationType: 'ice_encase'`; u. a. Instant Cryo Stasis): Eisklang plus dumpfer Frost-Knacks.
  ice_encase: [
    { name: 'elem_ice',     opts: { rate: 1.0,  volume: 1.3 } },
    { name: 'elem_ice',     opts: { rate: 1.3,  volume: 1.1,  delay: 150, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3,  volume: 1.0,  delay: 300, category: null, dedupe: 0 } },
    { name: 'elem_ice',     opts: { rate: 0.8,  volume: 1.3,  delay: 330, category: null, dedupe: 0 } },
  ],
  biseria_ice_engulf:      { name: 'elem_ice' },
  // Divine Gift of Forgetting — confused question marks above heroes
  forgetting_question_mark: { name: 'elem_dark', opts: { rate: 1.4 } },
  // Divine Gift of the Deepsea — black-water whirlpool around the new Creature
  deepsea_summon_whirlpool: { name: 'elem_water', opts: { rate: 0.7 } },
  // Divine Gift of Skill — gold-and-violet scholar burst on the blessed Hero
  blessed_skill_burst:    { name: 'elem_holy' },
  rool_disrupt:           { name: 'heavy_impact', opts: { rate: 0.55, volume: 2.0 } },
  // Tentakel (4,2 s): schleimiges Heranwachsen, zwei Aufschlaege beim Packen, zweimal Zudruecken, Loesen.
  stowaway_tentacles:     [
    { name: 'elem_biomancy', opts: { rate: 0.7, volume: 2.0, delay: 0 } },
    { name: 'heavy_impact',  opts: { rate: 0.85, volume: 1.2, delay: 520 } },
    { name: 'elem_biomancy', opts: { rate: 0.6, volume: 2.0, delay: 900 } },
    { name: 'heavy_impact',  opts: { rate: 0.5, volume: 1.8, delay: 1500 } },
    { name: 'debuff',        opts: { rate: 0.6, volume: 1.6, delay: 1650 } },
    { name: 'heavy_impact',  opts: { rate: 0.45, volume: 1.8, delay: 2150 } },
    { name: 'status_remove', opts: { rate: 0.7, volume: 1.4, delay: 3300 } },
  ],
  // Pressure Projectile (0,72 s): Luft pfeift, dumpfer Knall beim Zerplatzen (~330 ms), Karte fliegt weg.
  pressure_shatter:       [
    { name: 'elem_wind',     opts: { rate: 1.5, volume: 1.2, delay: 0 } },
    { name: 'heavy_impact',  opts: { rate: 1.2, volume: 1.5, delay: 320 } },
    { name: 'ping',          opts: { rate: 0.7, volume: 0.8, delay: 330 } },
  ],
  // Acid / poison (poison has its own sound per user)
  acid_splash:             { name: 'elem_acid' },
  // Acid Vial / Life Serum als Projektil (app-fx-70): animationsrelativ — Laden bis 0,7 s / 0,6 s, Abschuss (`projectile`), Einschlag bei 1,4 s / 1,5 s (der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu).
  // Der Heilklang des Life Serum kommt wie bisher von der HP-Änderung selbst (`healing_hearts` ist stumm).
  acid_spit: [
    { name: 'elem_acid',  opts: { rate: 1.6, volume: 0.25, delay: 1, category: null, dedupe: 0 } },
    { name: 'projectile', opts: { rate: 0.75, volume: 0.55, delay: 700, category: null, dedupe: 0 } },
    { name: 'elem_acid',  opts: { rate: 1.0, volume: 1.0, delay: 1400, category: null, dedupe: 0 } },
  ],
  life_serum_shot: [
    { name: 'elem_holy',  opts: { rate: 1.5, volume: 0.22, delay: 1, category: null, dedupe: 0 } },
    { name: 'projectile', opts: { rate: 1.1, volume: 0.5, delay: 600, category: null, dedupe: 0 } },
  ],
  plague_smoke:            { name: 'poison' },
  poison_vial:             { name: 'poison' },
  poison_tick:             { name: 'poison' },
  poison_ooze:             { name: 'poison' },
  poison_pollen_rain:      { name: 'poison' },
  mushroom_spore:          { name: 'poison' },
  // Cute Hydra's purple-goo splat — toxic-themed, so it shares the
  // poison sound family. The visuals are showy enough that a
  // distinctive layer wasn't worth a new SFX file.
  hydra_goo:               { name: 'poison' },
  // Boiling Oil — sizzling hot liquid, routes through the acid
  // family because the audio is a viscous splash either way.
  boiling_oil:             { name: 'elem_acid' },
  // Dance of the Flame Pillars — fire geyser, fire family.
  flame_pillars:           { name: 'elem_fire' },
  // Biomancy
  biomancy_bloom:          { name: 'elem_biomancy' },
  biomancy_vines:          { name: 'elem_biomancy' },
  // v738 (Blind Destruction): hohe Stichflamme — `elem_fire` tiefer
  // und mit vollem Pegel, damit die Saeule Gewicht bekommt.
  flame_jet:               { name: 'elem_fire', opts: { rate: 0.85, volume: 1 } },
  // v746 (Spirit of the Barbarian Sword): brennender Hieb — Klinge
  // zuerst, Feuer knapp darunter.
  flaming_slash:           [
    { name: 'slash', opts: { rate: 0.95, volume: 1 } },
    { name: 'elem_fire', opts: { rate: 1.1, volume: 0.75, delay: 60 } },
  ],
  // v732 (Refreshing Night): die Karte heilt UND betaeubt — beides
  // soll hoerbar sein. `heal` sofort, `debuff` tief und leise
  // hinterher, wenn die Zzz aufsteigen.
  sleep_zzz:               [
    { name: 'heal', opts: { rate: 0.9, volume: 0.9 } },
    { name: 'debuff', opts: { rate: 0.75, volume: 0.7, delay: 260 } },
  ],
  // v726: der einschlagende Dolch war stumm (Knife Throw, Opfer-Karten).
  // `slash` auf den Moment des Aufpralls (~380 ms nach Mount).
  knife_sacrifice:         { name: 'slash', opts: { rate: 1.1, volume: 0.95, delay: 360 } },
  // v727: der geworfene Dolch (Knife Throw) — Sequenz aus Abflug und
  // Einschlag. Der Flug dauert 180 ms, deshalb liegt `slash` genau
  // dort; `projectile` kommt sofort mit dem Ereignis.
  knife_throw_fly:         [
    { name: 'projectile', opts: { rate: 1.25, volume: 0.9 } },
    { name: 'slash', opts: { rate: 1.05, volume: 1, delay: 180 } },
  ],
  // Backstab (25.10.) — der Stich: leises Schwertzischen beim Ausholen (~260 ms), Schnitt beim Vorstoßen (~300 ms), dumpfer Einschlag mit hellem Ping bei 330 ms. Nur der erste Teil
  // übernimmt die Sammelkategorie 'effect'.
  backstab_stab: [
    { name: 'projectile',   opts: { rate: 1.7, volume: 0.4,  delay: 255 } },
    { name: 'slash',        opts: { rate: 0.85, volume: 0.9, delay: 315, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.45, delay: 335, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4, volume: 0.3,  delay: 345, category: null, dedupe: 0 } },
  ],
  // Animal Training (W82) — Peitsche: leises Zischen beim Ausholen (~120 ms), heller Knall beim Vorschnellen (~290 ms, hoher `slash`), harter Einschlag mit Ping bei 330 ms, Rückzug ~430 ms.
  animal_training_whip: [
    { name: 'projectile',   opts: { rate: 2.0, volume: 0.35, delay: 110 } },
    { name: 'slash',        opts: { rate: 1.9, volume: 0.8,  delay: 285, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.5, volume: 0.5,  delay: 335, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.8, volume: 0.3,  delay: 345, category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 1.3, volume: 0.35, delay: 440, category: null, dedupe: 0 } },
  ],
  // Animal Training: die Schlinge der Zähmung — Zug und Zuschnappen, dann ein heller Bestätigungston je Blinken.
  animal_training_tame: [
    { name: 'projectile',   opts: { rate: 0.9, volume: 0.4,  delay: 40 } },
    { name: 'placement',    opts: { rate: 1.1, volume: 0.7,  delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.8, volume: 0.35, delay: 310, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.2, volume: 0.3,  delay: 430, category: null, dedupe: 0 } },
  ],
  // v724 (Thicket): dasselbe Pflanzen-Timbre, etwas tiefer und laenger
  // gefahren — das Dickicht ist dichter als der Rankenkranz.
  thicket_cover:           { name: 'elem_biomancy', opts: { rate: 0.85, volume: 1, delay: 120 } },
  druid_leaf_storm:        { name: 'elem_biomancy' },
  // Water / deepsea
  deepsea_spores_rain:     { name: 'elem_water' },
  deepsea_spores_growth:   { name: 'elem_water' },
  deep_sea_bubbles:        { name: 'elem_water' },
  water_splash:            { name: 'elem_water' },
  whirlpool:               { name: 'elem_water' },
  // Aquatic Spear (v698): der herabstuerzende Wasserspeer. `projectile`
  // tiefer gefahren = schwere Lanze statt Pfeil; der Verzug trifft den
  // Einschlag (280 ms Sturz − 100 ms Einbau-Versatz von
  // playSFXForZoneAnim). Das Wasser klingt aus dem parallel laufenden
  // whirlpool derselben Karte.
  aquatic_spear_strike:    { name: 'projectile', opts: { rate: 0.75, delay: 180 } },
  // Aquatic Arrows (v700): Wasserpfeil-Salve — derselbe Geschossklang
  // wie arrow_rain, leicht hoeher (leichtere, nasse Pfeile) und leise
  // mit dedupe, weil die Salve auf MEHREREN Creatures gleichzeitig
  // laeuft (ein Regen, nicht drei uebereinander).
  aquatic_arrow_rain:      { name: 'projectile', opts: { rate: 1.15, volume: 0.6, dedupe: 350 } },
  // Schild-Block (v700): gedaempfter, hoeher gefahrener Aufprall —
  // ein Treffer, der auf etwas Hartem LANDET statt durchzugehen.
  // dedupe: der Discard-Rider von Aquatic Shield segnet viele Ziele
  // in einem Rutsch.
  shield_block:            { name: 'heavy_impact', opts: { rate: 1.25, volume: 0.55, delay: 60, dedupe: 300 } },
  // Rolling Boulder (v702): POLTERN ueber die ganze Bahn — eine
  // unregelmaessige Folge tiefer, leiser heavy_impact-Schlaege (Fels
  // stoesst beim Rollen an), dazu der volle Aufprall exakt beim
  // Ueberrollen (~550 ms der 1300-ms-Bahn, minus 100 ms
  // Einbau-Versatz). Bewusst Bestandsklang, kein neues SFX.
  // `category: null` + `dedupe: 0`: die Folge ist EIN Effekt und
  // verwaltet ihre Dichte selbst — sonst schluckt die 400-ms-
  // Kategoriesperre bzw. die Namens-Sperre fuer heavy_impact jeden
  // zweiten Schlag.
  rolling_boulder: [
    { name: 'heavy_impact', opts: { rate: 0.5,  volume: 0.35, delay: 10,   category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 0.4,  delay: 120,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.48, volume: 0.45, delay: 210,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6,  volume: 1.0,  delay: 280,  category: null, dedupe: 0 } },   // Aufprall (380 ms − 100 Einbau)
    { name: 'heavy_impact', opts: { rate: 0.52, volume: 0.45, delay: 430,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.47, volume: 0.4,  delay: 560,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 0.3,  delay: 690,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.5,  volume: 0.2,  delay: 830,  category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.52, volume: 0.15, delay: 980,  category: null, dedupe: 0 } },
  ],
  dark_wave_engulf:        { name: 'elem_water' },
  // Wind
  whirlwind_spin:          { name: 'elem_wind' },
  sand_twister:            { name: 'elem_wind' },
  fan_blow:                { name: 'elem_wind' },
  // Holy
  sun_beam:                { name: 'elem_holy' },
  guardian_shield:         { name: 'elem_holy' },
  gate_shield:             { name: 'elem_holy' },
  golden_wings:            { name: 'elem_holy' },
  victorica_holy_cleanse:  { name: 'elem_holy' },
  holy_revival:            { name: 'revive' },
  // Konzert (Hymn of Rebirth, v631): Revive-Klang; der Auftakt (`ability_activate`) kommt aus der Komponente.
  concert_revival:         { name: 'revive', opts: { delay: 350 } },
  // Divine Awakening — oeffnet einen Aufstieg, klingt deshalb wie
  // einer. Nachgemessen: `holy_revival` war NICHT stumm, aber
  // „wiederbeleben" ist die falsche Aussage fuer diese Karte.
  divine_awakening:        { name: 'ascension' },
  // ── Gestaltwandel („???, the Shapeshifter", 28.8.) ───────────────
  // Die Klangregel gilt auch fuer kleine Animationen: eine stumme
  // Animation ist ein Fehler, kein Sparen (Lehre aus den 78 stummen
  // Faellen). ★ Und sie verlangt einen Namen aus `SFX_NAMES` — ein
  // erfundener laeuft in `_sfxMissing` und wird STILL uebersprungen,
  // was genau denselben Zustand herstellt, den die Regel verhindern
  // soll. Beide Eintraege nutzen deshalb vorhandene Klaenge:
  //
  //  • Verwandeln → `ascension`. Ein Held wird zu einer anderen
  //    Heldenkarte — dasselbe Ereignis wie ein Aufstieg, und die
  //    Karte folgt sogar demselben Umbenennungsmuster.
  //  • Zurueckverwandeln → `status_remove`, etwas laeuft ab. Leiser,
  //    weil es von selbst am Zugende passiert und nicht die aktive
  //    Wahl des Spielers ist. Die Lautstaerke gehoert in `opts`, wie
  //    bei `rate` daneben — ein blankes `volume` liest die Tabelle
  //    nicht.
  shapeshift_into:         { name: 'ascension' },
  shapeshift_back:         { name: 'status_remove', opts: { volume: 0.7 } },
  angel_revival:           { name: 'revive' },
  golden_ankh_revival:     { name: 'revive' },
  // Dark
  petrify:                 { name: 'elem_dark' },
  // Petrifier (26.9.): dunkle Magie tief und sofort (Siegel + Ranken),
  // dann der dumpfe Schlag, wenn der Stein oben ankommt (1150 ms minus
  // 100 ms Einbau-Versatz). Zweite Lage ohne Kategorie (CARD_API ⑤).
  petrifier_fluch: [
    { name: 'elem_dark',    opts: { rate: 0.55, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.9, delay: 1050, category: null, dedupe: 900 } },
  ],
  stone_break:             { name: 'heavy_impact', opts: { rate: 1.2 } },   // v1164
  spooky_ghost:            { name: 'elem_dark' },
  death_skulls:            { name: 'elem_dark' },
  dark_swarm:              { name: 'elem_dark' },
  null_zone_spiral:        { name: 'elem_dark' },
  rain_of_death:           { name: 'elem_dark' },
  mummy_wrap:              { name: 'elem_dark' },
  // ★ Als Vorgabe 29.9.: die Necromancy-Animation braucht IMMER einen
  // dunklen Klang. Der bisherige Einzeleintrag lief in der Kategorie
  // 'effect' (400 ms Sperre) und wurde von jedem Klang davor verschluckt
  // (Auftritts-Karte, Ability-Aktivierung, Undurdles Auftritt) — deshalb
  // `category: null`. Tief und kraeftig; `dedupe` faengt die zwei
  // Broadcasts von Necromancy (Held + Zielplatz) auf einen Klang ab.
  necromancy_summon: [
    { name: 'elem_dark', opts: { rate: 0.72, volume: 1.3, category: null, dedupe: 350 } },
    { name: 'elem_dark', opts: { rate: 0.5,  volume: 0.7, delay: 260, category: null, dedupe: 350 } },
  ],
  // „Embodiment of Aeterna": die flashigere Schwester von Necromancy — Blitz (`elem_holy` hoch), dunkler Grundton, Funkeln beim zweiten Ring und der Schädelaufstieg.
  // `dedupe` fängt die zwei Broadcasts (Wirker-Zone + Zielplatz) auf einen Klang ab.
  aeterna_summon: [
    { name: 'elem_holy', opts: { rate: 1.25, volume: 1.0, category: null, dedupe: 350 } },
    { name: 'elem_dark', opts: { rate: 0.6,  volume: 1.0, delay: 80,  category: null, dedupe: 350 } },
    { name: 'pull_sparkle', opts: { rate: 1.1, volume: 0.7, delay: 260, category: null, dedupe: 350 } },
    { name: 'summon', opts: { rate: 1.3, volume: 0.45, delay: 520, category: null, dedupe: 350 } },
  ],
  // „Ritual Chamber": Marker (Blutstropfen fällt, `poison` hoch und kurz), Schnitte (drei Krallenhiebe `slash`, dumpfer Aufschlag, dunkler Grundton; `dedupe` fängt die Ziele eines Flächenschlags auf EINEN Klang ab)
  // und Blutritual (tiefer dunkler Klang, brodelndes Blut, Anschwellen, Wiederkehr beim Blitz).
  ritual_counter: [
    { name: 'poison', opts: { rate: 1.5, volume: 0.45, category: null, dedupe: 200 } },
    { name: 'ping', opts: { rate: 0.7, volume: 0.35, delay: 280, category: null, dedupe: 200 } },
  ],
  ritual_cuts: [
    { name: 'slash', opts: { rate: 0.85, volume: 0.9, category: null, dedupe: 500 } },
    { name: 'slash', opts: { rate: 1.0, volume: 0.9, delay: 190, category: null, dedupe: 500 } },
    { name: 'slash', opts: { rate: 1.15, volume: 1.0, delay: 380, category: null, dedupe: 500 } },
    { name: 'elem_dark', opts: { rate: 0.6, volume: 0.6, delay: 120, category: null, dedupe: 500 } },
    { name: 'damage', opts: { rate: 0.7, volume: 0.6, delay: 520, category: null, dedupe: 500 } },
  ],
  ritual_blood_summon: [
    { name: 'elem_dark', opts: { rate: 0.55, volume: 1.2, category: null, dedupe: 350 } },
    { name: 'poison', opts: { rate: 0.6, volume: 0.7, delay: 240, category: null, dedupe: 350 } },
    { name: 'pull_swell', opts: { rate: 0.8, volume: 0.6, delay: 450, category: null, dedupe: 350 } },
    { name: 'revive', opts: { rate: 0.8, volume: 0.9, delay: 1000, category: null, dedupe: 350 } },
    { name: 'summon', opts: { rate: 0.7, volume: 0.6, delay: 1060, category: null, dedupe: 350 } },
  ],
  // „Stubborn Getaway": Fluchtgang im Erdreich — dumpfes Aufbrechen der Erde (`heavy_impact` tief), Wind in den Blättern, bei der Negation (~700 ms) ein heller Ton (`negate`).
  getaway_burrow: [
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.7, category: null, dedupe: 400 } },
    { name: 'elem_wind', opts: { rate: 1.1, volume: 0.5, delay: 200, category: null, dedupe: 400 } },
    { name: 'placement', opts: { rate: 0.7, volume: 0.6, delay: 320, category: null, dedupe: 400 } },
    { name: 'negate', opts: { rate: 1.0, volume: 0.8, delay: 700, category: null, dedupe: 400 } },
  ],
  // ── Mut-Ants (app-fx-145.jsx) ──
  // Brutmarker: zwei dumpfe Herzschläge und ein leises Funkeln.
  mut_brut: [
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 0.35, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.28, delay: 250, category: null, dedupe: 0 } },
    { name: 'pull_sparkle', opts: { rate: 0.9, volume: 0.25, delay: 60, category: null, dedupe: 200 } },
  ],
  mut_schale: [
    { name: 'pull_crack', opts: { rate: 1.3, volume: 0.45, category: null, dedupe: 100 } },
    { name: 'pull_shatter', opts: { rate: 1.6, volume: 0.25, delay: 90, category: null, dedupe: 100 } },
  ],
  mut_bernstein: [
    { name: 'ping', opts: { rate: 1.9, volume: 0.35, category: null, dedupe: 80 } },
    { name: 'pull_shatter', opts: { rate: 2.1, volume: 0.15, delay: 60, category: null, dedupe: 80 } },
  ],
  // Kokon: Fäden spinnen (leises Rascheln), bei 820 ms platzt er.
  mut_kokon: [
    { name: 'elem_biomancy', opts: { rate: 1.4, volume: 0.35, category: null, dedupe: 0 } },
    { name: 'draw', opts: { rate: 0.7, volume: 0.35, delay: 300, category: null, dedupe: 0 } },
    { name: 'pull_crack', opts: { rate: 0.8, volume: 0.6, delay: 820, category: null, dedupe: 0 } },
    { name: 'placement', opts: { rate: 1.3, volume: 0.45, delay: 900, category: null, dedupe: 0 } },
  ],
  // Geburt: das Anschwellen, das Aufplatzen (520 ms), der König steigt heraus (dunkler Donner).
  mut_geburt: [
    { name: 'pull_swell', opts: { rate: 1.3, volume: 0.45, category: null, dedupe: 0 } },
    { name: 'pull_crack', opts: { rate: 0.6, volume: 0.8, delay: 520, category: null, dedupe: 0 } },
    { name: 'explosion_big', opts: { rate: 0.9, volume: 0.4, delay: 530, category: null, dedupe: 0 } },
    { name: 'elem_dark', opts: { rate: 0.75, volume: 0.65, delay: 620, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.6, delay: 1250, category: null, dedupe: 0 } },
  ],
  mut_kugeln: [
    { name: 'pull_sparkle', opts: { rate: 1.3, volume: 0.35, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 1.2, volume: 0.3, delay: 630, category: null, dedupe: 0 } },
  ],
  mut_honig: [
    { name: 'elem_water', opts: { rate: 1.7, volume: 0.3, delay: 80, category: null, dedupe: 0 } },
    { name: 'buff', opts: { rate: 1.3, volume: 0.35, delay: 540, category: null, dedupe: 0 } },
  ],
  mut_harz: [
    { name: 'elem_acid', opts: { rate: 0.75, volume: 0.45, delay: 60, category: null, dedupe: 0 } },
    { name: 'pull_crack', opts: { rate: 1.5, volume: 0.35, delay: 560, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 0.8, volume: 0.25, delay: 640, category: null, dedupe: 0 } },
  ],
  mut_schild: [
    { name: 'attack_ram', opts: { rate: 1.2, volume: 0.45, delay: 40, category: null, dedupe: 0 } },
    { name: 'negate', opts: { rate: 0.9, volume: 0.6, delay: 450, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.35, delay: 455, category: null, dedupe: 0 } },
  ],
  mut_klaue: [
    { name: 'slash', opts: { rate: 1.2, volume: 0.5, delay: 270, category: null, dedupe: 0 } },
    { name: 'damage', opts: { rate: 1.3, volume: 0.25, delay: 320, category: null, dedupe: 0 } },
  ],
  mut_stachel: [
    { name: 'projectile', opts: { rate: 1.9, volume: 0.35, delay: 30, category: null, dedupe: 0 } },
    { name: 'slash', opts: { rate: 1.9, volume: 0.3, delay: 290, category: null, dedupe: 0 } },
  ],
  mut_galle: [
    { name: 'elem_acid', opts: { rate: 1.2, volume: 0.5, delay: 80, category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 0.6, volume: 0.35, delay: 590, category: null, dedupe: 0 } },
  ],
  mut_galle_gift: [
    { name: 'elem_acid', opts: { rate: 1.1, volume: 0.5, delay: 80, category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 0.6, volume: 0.35, delay: 590, category: null, dedupe: 0 } },
    { name: 'poison', opts: { rate: 1.0, volume: 0.6, delay: 700, category: null, dedupe: 0 } },
  ],

  // Bulwark Snake — die Steinschicht um den Helden bricht auf (Stein-Klänge des Bestands: tiefer heavy_impact).
  bulwark_shatter: [
    // Stein-Idiom des Bestands (`rolling_boulder`, `stone_break`, `falling_boulder`: `heavy_impact`, tief gestimmt): leises Knacken beim Rissblitz (~110 ms), der Bruch selbst (~200 ms) tief und schwer
    // plus ein hoher, kurzer Schlag für das Splittern, danach kleine Brocken, die abprallen (≈ 420–760 ms, leiser werdend).
    { name: 'heavy_impact', opts: { rate: 1.7,  volume: 0.25, delay: 110, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.62, volume: 0.95, delay: 200, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.35, volume: 0.5,  delay: 215, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.5,  volume: 0.28, delay: 430, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.25, volume: 0.22, delay: 560, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6,  volume: 0.16, delay: 700, category: null, dedupe: 0 } },
  ],

  // Heirloom Flower Rose, Dornen: die Dornen brechen aus dem Boden (`slash` scharf ~60 ms, Rascheln `draw` ~0), Treffer bei ~520 ms (`heavy_impact` + `slash` tief).
  heirloom_thorns: [
    { name: 'draw', opts: { rate: 0.8, volume: 0.45, category: null, dedupe: 300 } },
    { name: 'slash', opts: { rate: 1.8, volume: 0.4, delay: 60, category: null, dedupe: 300 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.55, delay: 520, category: null, dedupe: 300 } },
    { name: 'slash', opts: { rate: 0.9, volume: 0.4, delay: 520, category: null, dedupe: 300 } },
  ],
  // Heirloom Flower Rose, Vollheilung: sanftes Blätterrauschen (`elem_wind` ~0), helles Funkeln beim Heilen (`pull_sparkle` ~650 ms, `elem_holy` leise).
  heirloom_petals: [
    { name: 'elem_wind', opts: { rate: 1.3, volume: 0.35, category: null, dedupe: 300 } },
    { name: 'pull_sparkle', opts: { rate: 1.1, volume: 0.5, delay: 650, category: null, dedupe: 300 } },
    { name: 'elem_holy', opts: { rate: 1.3, volume: 0.35, delay: 700, category: null, dedupe: 300 } },
  ],
  // Heirloom Flower Peony, Goldregen: Münzklingeln (`gold_gain` ~0, dann prasselnde `ping`s in Staffeln).
  heirloom_goldrain: [
    { name: 'gold_gain', opts: { rate: 1.0, volume: 0.5, category: null, dedupe: 300 } },
    { name: 'ping', opts: { rate: 1.9, volume: 0.25, delay: 250, category: null, dedupe: 300 } },
    { name: 'ping', opts: { rate: 2.2, volume: 0.22, delay: 480, category: null, dedupe: 300 } },
    { name: 'ping', opts: { rate: 1.7, volume: 0.22, delay: 720, category: null, dedupe: 300 } },
    { name: 'ping', opts: { rate: 2.4, volume: 0.2, delay: 960, category: null, dedupe: 300 } },
  ],
  // Divine Gift of Nature: Ranken wachsen (leises Rascheln `draw` ~0 ms, Wind in den Blättern `elem_wind` ~80 ms), die Blüten öffnen sich bei ~620 ms (`ping` hell + `placement` weich), Auflösen mit hohem Blätterrauschen (~950 ms).
  nature_bloom: [
    { name: 'draw', opts: { rate: 0.9, volume: 0.5, category: null, dedupe: 300 } },
    { name: 'elem_wind', opts: { rate: 1.2, volume: 0.45, delay: 80, category: null, dedupe: 300 } },
    { name: 'ping', opts: { rate: 1.5, volume: 0.45, delay: 620, category: null, dedupe: 300 } },
    { name: 'placement', opts: { rate: 1.3, volume: 0.4, delay: 640, category: null, dedupe: 300 } },
    { name: 'elem_wind', opts: { rate: 1.6, volume: 0.3, delay: 950, category: null, dedupe: 300 } },
  ],
  // Bonded Companion Thuly: dunkle Magie hüllt das Ziel ein — tiefes Dunkelrauschen (`elem_dark` ~0 ms), Wirbel (~350 ms), Wirkung bei ~650 ms (`heavy_impact` tief + `slash`), Auflösen (`elem_dark` ~1000 ms).
  thuly_shadow: [
    { name: 'elem_dark', opts: { rate: 0.6, volume: 0.9, category: null, dedupe: 400 } },
    { name: 'elem_dark', opts: { rate: 0.45, volume: 0.6, delay: 350, category: null, dedupe: 400 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.7, delay: 650, category: null, dedupe: 400 } },
    { name: 'slash', opts: { rate: 0.6, volume: 0.45, delay: 650, category: null, dedupe: 400 } },
    { name: 'elem_dark', opts: { rate: 0.8, volume: 0.5, delay: 1000, category: null, dedupe: 400 } },
  ],
  // Balloons: die Ballons steigen auf (leichtes Aufblasen `draw`, hoher Ping ~150 ms), die Immunität greift bei ~550 ms (`negate` sanft), sie platzen nacheinander (~800/870/940 ms: kurze `slash`-Knacker hoch).
  balloons_lift: [
    { name: 'draw', opts: { rate: 1.3, volume: 0.5, category: null, dedupe: 400 } },
    { name: 'ping', opts: { rate: 1.6, volume: 0.4, delay: 150, category: null, dedupe: 400 } },
    { name: 'negate', opts: { rate: 1.1, volume: 0.5, delay: 550, category: null, dedupe: 400 } },
    { name: 'slash', opts: { rate: 2.2, volume: 0.35, delay: 800, category: null, dedupe: 120 } },
    { name: 'slash', opts: { rate: 2.5, volume: 0.35, delay: 870, category: null, dedupe: 120 } },
    { name: 'slash', opts: { rate: 2.8, volume: 0.35, delay: 940, category: null, dedupe: 120 } },
  ],
  // Vampire on Fire: der brennende Vampir stürzt herab (Feuerrauschen `burn`, ~0 ms; tiefes Fauchen `elem_dark`, ~250 ms), der Biss bei ~650 ms (`slash` scharf + `negate`), Zerfall in Glut (`elem_fire` ~720 ms).
  vampire_fire: [
    { name: 'burn', opts: { rate: 0.9, volume: 0.6, category: null, dedupe: 400 } },
    { name: 'elem_dark', opts: { rate: 0.8, volume: 0.5, delay: 250, category: null, dedupe: 400 } },
    { name: 'slash', opts: { rate: 1.6, volume: 0.7, delay: 640, category: null, dedupe: 400 } },
    { name: 'negate', opts: { rate: 0.8, volume: 0.6, delay: 660, category: null, dedupe: 400 } },
    { name: 'elem_fire', opts: { rate: 1.2, volume: 0.5, delay: 720, category: null, dedupe: 400 } },
  ],
  // „Reunion": warmes Wiedersehen — sanftes Glockenfunkeln (`pull_sparkle` hoch) und Wärme (`heal`) je Ankunft; die Schlussszene der ganzen Familie klingt voller und heller.
  reunion_arrival: [
    { name: 'heal', opts: { rate: 1.15, volume: 0.8, category: null, dedupe: 120 } },
    { name: 'pull_sparkle', opts: { rate: 1.4, volume: 0.6, delay: 140, category: null, dedupe: 120 } },
  ],
  reunion_family: [
    { name: 'heal', opts: { rate: 0.95, volume: 1.0, category: null, dedupe: 350 } },
    { name: 'elem_holy', opts: { rate: 1.5, volume: 0.6, delay: 120, category: null, dedupe: 350 } },
    { name: 'pull_sparkle', opts: { rate: 1.6, volume: 0.8, delay: 380, category: null, dedupe: 350 } },
    { name: 'pull_sparkle', opts: { rate: 1.9, volume: 0.5, delay: 620, category: null, dedupe: 350 } },
  ],
  // „Champion, the Eye of the Storm": Sturmwind-Blase um das Ziel (Wind, tiefer Nachklang, Karten fliegen ins Deck, Schale löst sich auf).
  eye_storm_bubble: [
    { name: 'elem_wind', opts: { rate: 1.0, volume: 1.0, category: null, dedupe: 350 } },
    { name: 'elem_wind', opts: { rate: 0.7, volume: 0.6, delay: 380, category: null, dedupe: 350 } },
    { name: 'shuffle', opts: { rate: 1.1, volume: 0.6, delay: 420, category: null, dedupe: 350 } },
    { name: 'status_remove', opts: { rate: 1.3, volume: 0.5, delay: 950, category: null, dedupe: 350 } },
  ],
  soul_shard_dark_grant:   { name: 'elem_dark' },
  soul_shard_inferno:      { name: 'elem_fire' },
  // ★ `explosion` war STUMM (Als Klangregel verletzt). Die Animation
  // wird laengst benutzt — Explosivo's Sword, Beam-Einschlaege, Future
  // Tech Bazooka —, hatte hier aber nie einen Eintrag; deshalb bin ich
  // ihr bisher ausgewichen. Einen eigenen Explosionsklang gibt es in
  // `public/sounds/` nicht, also der naechstliegende: `heavy_impact`
  // tiefer und lauter, mit `elem_fire` als Nachhall darueber gaebe es
  // keinen zweiten Kanal — bleibt beim Einzelklang.
  // `category: null`: in der Kategorie 'effect' (400 ms Sperre) wurde der
  // Knall von jedem Klang davor verschluckt — Explosionen blieben stumm.
  // Zwei Schichten (Schlag + Feuer-Nachhall); `dedupe` faengt mehrere
  // gleichzeitige Explosionen auf einen Knall ab.
  explosion: [
    { name: 'heavy_impact', opts: { rate: 0.75, volume: 1.1, category: null, dedupe: 250 } },
    { name: 'elem_fire',    opts: { rate: 0.7,  volume: 0.7, delay: 60, category: null, dedupe: 250 } },
  ],
  // Sentient Bomb Golems: riesige Explosion — tiefer und lauter als die normale.
  mega_explosion: [
    { name: 'heavy_impact', opts: { rate: 0.5,  volume: 1.4, category: null, dedupe: 400 } },
    { name: 'elem_fire',    opts: { rate: 0.5,  volume: 1.0, delay: 80, category: null, dedupe: 400 } },
    { name: 'heavy_impact', opts: { rate: 0.38, volume: 1.0, delay: 220, category: null, dedupe: 400 } },
  ],
  // `electric_strike` war ebenfalls STUMM — dieselbe Luecke wie bei
  // `explosion` (v559). Genutzt u.a. von Misfire und der Uebernahme des
  // Future Tech Control Device. `elem_lightning` ist der passende
  // Haus-Klang, leiser gestellt, weil die Karte ihn mehrfach schnell
  // hintereinander feuert.
  electric_strike:         { name: 'elem_lightning', opts: { volume: 0.55, dedupe: 70 } },
  // Slash / bite
  claw_maul:               { name: 'slash' },
  scythe_cut:              { name: 'slash' },
  quick_slash:             { name: 'slash' },
  // Massacre (v859): zehn gestaffelte Schnitte. EIN Klang je Schnitt
  // waere Krach — stattdessen zwei Schlaege, die die Serie klammern:
  // der Einsatz gleich zu Beginn, der zweite tiefer und leiser mitten
  // drin. `dedupe` aus, sonst schluckt die Entprellung den zweiten.
  // v861 (Als Rueckmeldung): der Treffer war viel zu leise. Der Grund
  // ist nicht die Zuordnung, sondern der Pegel: `slash` laeuft hier
  // gegen zehn sichtbare Schnitte an und ging darin unter. Beide
  // Schlaege deutlich lauter; der zweite bleibt bewusst etwas leiser
  // als der erste, damit die Serie einen Einsatz und einen Nachschlag
  // hat statt zweimal desselben Knalls. `volume` ist ein Faktor auf den
  // Grundpegel, Werte ueber 1 sind zulaessig (SFX_MASTER_MULTIPLIER
  // zieht ohnehin alles auf ein Drittel).
  massacre:                { name: 'slash', opts: { rate: 1.05, volume: 2.4, dedupe: 0 } },
  // Howling in the Night (v880): tiefes Heulen — `elem_dark` weit
  // heruntergestimmt, dazu ein zweiter, hoeherer Ruf kurz danach.
  night_howl:              { name: 'elem_dark', opts: { rate: 0.55, volume: 1.6, dedupe: 0 } },
  night_howl_echo:         { name: 'elem_dark', opts: { rate: 0.8, volume: 1.0, delay: 420, dedupe: 0 } },
  massacre_second:         { name: 'slash', opts: { rate: 0.78, volume: 1.9, delay: 300, dedupe: 0 } },
  piranha_bite:            { name: 'slash' },
  // The Warlord's Bite (4.12.2026): Zischen beim Aufgleiten des Mauls, Zuschnappen + Treffer bei 470 ms, Giftspritzer, Tropfen ab ~560 ms.
  warlord_bite: [
    { name: 'elem_wind',   opts: { rate: 1.9,  volume: 0.55 } },
    { name: 'poison',      opts: { rate: 0.7,  volume: 0.5,  delay: 80,  category: null, dedupe: 0 } },
    { name: 'slash',       opts: { rate: 0.75, volume: 1.1,  delay: 455, category: null, dedupe: 0 } },
    { name: 'damage',      opts: { rate: 1.2,  volume: 0.8,  delay: 470, category: null, dedupe: 0 } },
    { name: 'elem_acid',   opts: { rate: 1.1,  volume: 0.8,  delay: 490, category: null, dedupe: 0 } },
    { name: 'elem_water',  opts: { rate: 1.6,  volume: 0.45, delay: 600, category: null, dedupe: 0 } },
  ],
  snake_devour:            { name: 'slash' },
  cactus_burst:            { name: 'slash' },
  stranglehold_squeeze:    { name: 'slash' },
  // Dog bite (Loyal Terrier and any future fang-tribe cards)
  dog_bite:                { name: 'slash' },
  // Heavy impact
  // `hammerDrop` laeuft 1s und setzt den Hammer bei 34% auf, also nach
  // 340ms (Aufprallblitz .33s, Squash und Funken 320-330ms). Der Delay
  // ist der Aufprallzeitpunkt INNERHALB der Animation — den Vorlauf bis
  // zum Animationsstart (ZONE_ANIM_MOUNT_DELAY_MS) rechnet
  // `playSFXForZoneAnim` selbst dazu, damit die beiden Zahlen nicht
  // auseinanderlaufen koennen.
  // Hammer-Animationen (app-fx-57): geschwungene Waffe, EIN Schlag; die Zeiten sind die Bilder der Animation (30 Hz) ab Mount — Treffer MH bei Bild 33 (1100 ms), HH bei Bild 28 (933 ms), HS bei Bild 24 (800 ms).
  // Heftigkeit: Magic Hammer 1,0 (tief gepitcht, mehrfach geschichtet) · Heavy Hit 0,6 · Hammer Skeleton 0,35 (hoch, leise). Der Schaden-Klang (`damage`) kommt wie bisher mit dem Zustandsvergleich.
  magic_hammer: [
    { name: 'booster_card_whoosh', opts: { volume: 0.5, rate: 0.5, delay: 1 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.65, rate: 0.55, delay: 967 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.85, rate: 0.5, delay: 1033 } },
    { name: 'heavy_impact', opts: { volume: 1.0, rate: 0.6, delay: 1100 } },
    { name: 'heavy_impact', opts: { volume: 0.6, rate: 0.85, delay: 1100 } },
    { name: 'attack_ram', opts: { volume: 0.75, rate: 0.6, delay: 1100 } },
    { name: 'pull_crack', opts: { volume: 0.9, rate: 0.7, delay: 1133 } },
    { name: 'heavy_impact', opts: { volume: 0.5, rate: 0.45, delay: 1200 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.5, rate: 0.6, delay: 1500 } },
    { name: 'booster_card_land', opts: { volume: 0.5, rate: 0.5, delay: 1433 } },
    { name: 'booster_card_land', opts: { volume: 0.35, rate: 0.45, delay: 1533 } },
  ],
  heavy_hit_smash: [
    { name: 'booster_card_whoosh', opts: { volume: 0.55, rate: 0.65, delay: 800 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.7, rate: 0.6, delay: 867 } },
    { name: 'heavy_impact', opts: { volume: 0.75, rate: 0.95, delay: 933 } },
    { name: 'attack_ram', opts: { volume: 0.45, rate: 1.0, delay: 933 } },
    { name: 'pull_crack', opts: { volume: 0.5, rate: 1.0, delay: 967 } },
    { name: 'booster_card_land', opts: { volume: 0.35, rate: 0.6, delay: 1133 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.4, rate: 0.7, delay: 1200 } },
  ],
  // Hammer Throw (app-fx-59): Abwurf bei Bild 0 (EIN Standard-`projectile`), Aufprall bei Bild 15 (500 ms). Zeiten animationsrelativ (30 Hz), der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu.
  hammer_throw: [
    { name: 'projectile', opts: { delay: 40 } },
    { name: 'heavy_impact', opts: { volume: 0.85, rate: 0.8, delay: 500 } },
    { name: 'attack_ram', opts: { volume: 0.45, rate: 0.9, delay: 500 } },
    { name: 'pull_crack', opts: { volume: 0.5, rate: 0.9, delay: 533 } },
    { name: 'booster_card_land', opts: { volume: 0.4, rate: 0.8, delay: 700 } },
  ],
  // Blow of the Venom Snake (app-fx-61): Bild 0 = Kontakt des Dashs (`attack_ram` kommt vom Dash selbst, nicht von hier), Biss/Schaden bei Bild 5 (167 ms), Gift-Adern bis Bild 30. Zeiten animationsrelativ (Bild = 33,3 ms),
  // der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu. Funktion: Stufe 2/3 (`stacks`) legt zusätzliche Blubber- und Gift-Lagen darüber. Spätere Lagen sind `category: null, dedupe: 0` (eigene Töne, keine Sperre);
  // `damage` (Bild 5) deckt sich mit dem Schadensklang des Logs und wird per `dedupe: 250` mit ihm zusammengefasst.
  // Ferocious Tiger Kick (app-fx-63): Bild 0 = Kontakt des Dashs (`attack_ram` kommt vom Dash selbst, nicht von hier); Schaden/Maul voll auf bei Bild 2 (67 ms), Krallen Bild 2–4, Brüllen 4–8 (Ersatz: `elem_fire` tief), Sterne ab 13.
  // Zeiten animationsrelativ (Bild = 33,3 ms), der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu; die beiden Anlauf-Zischer (Bild −2/−1) liegen vor dem Start der Leinwand und kommen bei 1 ms.
  // Alle Lagen `category: null, dedupe: 0` (eigene Töne, keine Sperre); `damage` (Bild 2) deckt sich mit dem Schadensklang des Logs und wird per `dedupe: 250` mit ihm zusammengefasst.
  tiger_kick: (() => {
    const e = (name, bild, volume, rate, extra) => ({ name, opts: { volume, rate, delay: Math.max(1, Math.round(bild * 1000 / 30)), category: null, dedupe: 0, ...(extra || null) } });
    const L = [
      e('booster_card_whoosh', -2, 0.35, 0.9), e('booster_card_whoosh', -1, 0.3, 1.5), e('slash', 0, 0.55, 0.8), e('heavy_impact', 0, 0.6, 1.0), e('elem_fire', 1, 0.5, 0.55), e('damage', 2, 0.55, 1.0, { dedupe: 250 }),
      e('slash', 2, 0.55, 1.0), e('slash', 3, 0.5, 1.12), e('slash', 4, 0.45, 1.25), e('elem_fire', 6, 0.25, 0.5), e('debuff', 12, 0.35, 1.0), e('ping', 13, 0.2, 1.3), e('ping', 16, 0.18, 1.45), e('ping', 19, 0.15, 1.6),
    ];
    return L;
  })(),
  // Ferocious Tiger Kick, Blut (app-fx-63, `tiger_blood`; nur 2. Angriff mit Heilung): Bild 0 = Aufplatzen am Ziel, Strahl 2–10, am Mund Bild 10 (Schluck), aufgesogen bis 19 (= Heilung der Engine, deren `heal`-Klang kommt vom Log).
  // Zeiten animationsrelativ (Bild = 33,3 ms), der Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu. Alle Lagen `category: null, dedupe: 0`.
  tiger_blood: (() => {
    const e = (name, bild, volume, rate) => ({ name, opts: { volume, rate, delay: Math.max(1, Math.round(bild * 1000 / 30)), category: null, dedupe: 0 } });
    return [e('elem_water', 0, 0.5, 0.8), e('slash', 0, 0.3, 0.6), e('poison', 3, 0.35, 0.9), e('elem_water', 7, 0.3, 1.1), e('poison', 10, 0.3, 1.3), e('booster_umpf', 11, 0.35, 1.2), e('poison', 14, 0.2, 1.0)];
  })(),
  venom_strike: (p) => {
    const st = Math.max(1, Math.min(3, (p && p.stacks) | 0 || 1));
    const e = (name, bild, volume, rate, extra) => ({ name, opts: { volume, rate, delay: Math.max(1, Math.round(bild * 1000 / 30)), category: null, dedupe: 0, ...(extra || null) } });
    const L = [
      e('slash', 0, 0.65, 0.75), e('heavy_impact', 0, 0.35, 0.9), e('pull_crack', 1, 0.25, 1.0),
      e('booster_card_whoosh', 3, 0.3, 0.5), e('damage', 5, 0.5, 1.0, { dedupe: 250 }), e('slash', 5, 0.4, 0.55), e('booster_card_whoosh', 6, 0.25, 0.7),
      e('elem_acid', 7, 0.5, 1.0), e('poison', 10, 0.5, 1.0), e('elem_acid', 16, 0.35, 1.2), e('poison', 22, 0.35, 1.1), e('elem_acid', 30, 0.2, 1.4),
    ];
    if (st >= 2) L.push(e('elem_acid', 12, 0.3, 0.9), e('poison', 19, 0.3, 1.3));
    if (st >= 3) L.push(e('poison', 14, 0.3, 0.9), e('elem_acid', 24, 0.25, 1.1));
    return L;
  },
  // Strong Ox Headbutt (app-fx-62): Bild −19 = Animationsbeginn (Offset 0), Bild 0 = Kontakt (633 ms), Schaden Bild 2 (700 ms); Zeiten animationsrelativ (Bild f → (f + 19) · 33,3 ms), der Mount-Vorlauf kommt von
  // `playSFXForZoneAnim` dazu. Hocke/Absprung/Scheitel/Absturz als Whoosh-Staffel, Kontakt = `attack_ram` + zwei `heavy_impact`, Schaden `damage` (per `dedupe: 250` mit dem Klang des Logs zusammengefasst), Landung/Rückweg.
  // Funktion: ab `pow` 3 (3. Angriff der Runde) legt ein dritter, tiefer Stoß darüber. Alle Lagen `category: null, dedupe: 0` (eigene Töne, keine Sperre); der Rückfall (alter Ram + Explosion) kommt ohne diesen Eintrag aus.
  ox_headbutt: (p) => {
    const pw = Math.max(1, Math.min(3, (p && p.pow) | 0 || 1));
    const e = (name, bild, volume, rate, extra) => ({ name, opts: { volume, rate, delay: Math.max(1, Math.round((bild + 19) * 1000 / 30)), category: null, dedupe: 0, ...(extra || null) } });
    const L = [
      e('booster_card_whoosh', -19, 0.25, 1.0), e('booster_card_whoosh', -15, 0.55, 0.55), e('booster_umpf', -15, 0.3, 0.8), e('booster_card_whoosh', -5, 0.5, 0.9), e('booster_card_whoosh', -3, 0.35, 1.3),
      e('attack_ram', 0, 0.9, 0.85), e('heavy_impact', 0, 0.95, 1.0), e('heavy_impact', 1, 0.8, 0.6), e('pull_crack', 1, 0.35, 0.8), e('damage', 2, 0.6, 0.9, { dedupe: 250 }), e('elem_wind', 3, 0.2, 0.7),
      e('booster_card_land', 5, 0.45, 0.9), e('creature_destroyed', 8, 0.12, 0.6), e('booster_card_whoosh', 9, 0.4, 0.8), e('booster_card_land', 13, 0.25, 1.0),
    ];
    if (pw >= 3) L.push(e('heavy_impact', 3, 0.5, 0.45));
    return L;
  },
  hammer_skeleton_smash: [
    { name: 'booster_card_whoosh', opts: { volume: 0.35, rate: 0.85, delay: 700 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.4, rate: 0.8, delay: 767 } },
    { name: 'heavy_impact', opts: { volume: 0.45, rate: 1.25, delay: 800 } },
    { name: 'pull_crack', opts: { volume: 0.4, rate: 1.3, delay: 833 } },
    { name: 'booster_card_land', opts: { volume: 0.3, rate: 0.9, delay: 933 } },
    { name: 'booster_card_whoosh', opts: { volume: 0.25, rate: 0.9, delay: 967 } },
  ],
  // Shattering Strike (v814): kleinerer Hammer, dumpferer Einschlag mit Erde.
  shattering_strike:       { name: 'heavy_impact', opts: { rate: 1.15, volume: 0.85, delay: 300 } },
  tiger_impact:            { name: 'heavy_impact' },
  // Golem Smash: Rammstoss-Einschlag + Eissplitter.
  golem_smash_ice: [
    { name: 'heavy_impact', opts: { rate: 0.9, volume: 1.0 } },
    { name: 'elem_ice',     opts: { rate: 1.1, volume: 0.9, delay: 40 } },
  ],
  // Tempeste Moana: Regen prasselt aufs Ziel.
  moana_rain: [
    { name: 'elem_water', opts: { rate: 1.2, volume: 1.0 } },
    { name: 'elem_water', opts: { rate: 0.9, volume: 0.8, delay: 260 } },
  ],
  // Rewrite History: Zeit laeuft zurueck, magisches Funkeln.
  time_rewind: [
    { name: 'spell_cast', opts: { rate: 0.8, volume: 0.7 } },
    { name: 'doom_tick', opts: { rate: 1.35, volume: 1.1, delay: 0, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.3, volume: 1.1, delay: 70, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.25, volume: 1.1, delay: 150, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.2, volume: 1.1, delay: 240, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.15, volume: 1.1, delay: 350, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.1, volume: 1.1, delay: 480, dedupe: 0, category: null } },
    { name: 'doom_tick', opts: { rate: 1.05, volume: 1.1, delay: 630, dedupe: 0, category: null } },
  ],
  ox_impact:               { name: 'heavy_impact' },
  snake_impact:            { name: 'heavy_impact' },
  // Hantel: zwei Stöße bei 32 % und 62 % von 960 ms (`ppFx11Dumbbell`) — Befund 11.12.2026: der Klang lief beim Ausholen.
  dumbbell_pump: [
    { name: 'heavy_impact', opts: { delay: 307, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, delay: 595, category: null, dedupe: 0 } },
  ],
  // Projectile
  arrow_rain:              { name: 'projectile' },
  // Utility / misc
  music_notes:             { name: 'spell_cast' },
  overheal_shock_equip:    { name: 'damage' },
  pollution_place:         { name: 'placement' },
  goldify_transmute:       { name: 'buff' },
  // Field Standard rally — closest match in the existing SFX library
  // is `buff` (the positive-boost cue used for goldify, etc.). A
  // bespoke trumpets-and-cheers audio file isn't in `public/sounds/`
  // yet; if one is added later, swap `name` here.
  field_standard_rally:    { name: 'buff' },
  // Silent — redundant with a log or purely decorative
  // Goldschimmer: begleitet meist einen eigenen Klang (Log, Beschwörung …) — `nurStille` lässt ihn nur dann leise glitzern, wenn sonst nichts zu hören ist (Fern, Mission of the Light Brigade …).
  gold_sparkle:            { name: 'pull_sparkle', opts: { rate: 1.2, volume: 0.5, delay: 20, category: null, dedupe: 250, nurStille: 330 } },
  // Alliance (28.10.): Bündnisvertrag — Seil zischt von Held zu Held (~0–520 ms), Pergament rollt sich aus (~300 ms), Band zieht sich zu (~560 ms), beim Stempeln (~760 ms)
  // dumpfer Schlag + heller Siegel-Ton, danach goldener Dreiklang. Nur der erste Teil übernimmt die Sammelkategorie 'effect'.
  alliance_pact: [
    { name: 'spell_cast',   opts: { rate: 1.35, volume: 0.55 } },
    { name: 'elem_wind',    opts: { rate: 1.7,  volume: 0.45, delay: 90,  category: null, dedupe: 0 } },
    { name: 'shuffle',      opts: { rate: 1.8,  volume: 0.5,  delay: 300, category: null, dedupe: 0 } },
    { name: 'placement',    opts: { rate: 1.5,  volume: 0.55, delay: 570, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.15, volume: 0.85, delay: 770, category: null, dedupe: 0 } },
    { name: 'buff',         opts: { rate: 1.0,  volume: 0.7,  delay: 790, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.5,  volume: 0.55, delay: 840, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.9,  volume: 0.5,  delay: 960, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4,  volume: 0.45, delay: 1080, category: null, dedupe: 0 } },
  ],
  // Shimmering Dragonegg (23.10.): Kreuzfunkel blitzen um das goldene Ei — helle Pings, versetzt; Liquid Luck: der Regenbogen wächst (Buff-Klang), Goldmünzen klingeln.
  dragonegg_shimmer: [
    { name: 'ping', opts: { rate: 1.5, volume: 0.5, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 1.9, volume: 0.4, delay: 170, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.2, volume: 0.3, delay: 330, category: null, dedupe: 0 } },
  ],
  // Spell Shackle (24.10.): blaue Ketten legen sich klirrend um den Helden — Kettenklirren (Glied für Glied), dunkles Brummen, beim Zuziehen ein Schlag.
  spell_shackle_chains: [
    { name: 'chain_add', opts: { rate: 0.8, volume: 0.9 } },
    { name: 'chain_add', opts: { rate: 1.0, volume: 0.7, delay: 150, category: null, dedupe: 0 } },
    { name: 'chain_add', opts: { rate: 1.2, volume: 0.6, delay: 300, category: null, dedupe: 0 } },
    { name: 'elem_dark', opts: { rate: 0.7, volume: 0.6, delay: 80, category: null, dedupe: 0 } },
    { name: 'debuff',    opts: { rate: 0.9, volume: 0.8, delay: 560, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.5, delay: 600, category: null, dedupe: 0 } },
  ],
  // Shrink (24.10.): der Rahmen presst sich zusammen — Wind nach innen (Zauberton, 0 ms), Ticken der Stufen, beim Einrasten (~560 ms) ein dumpfer Schlag und Abwertungston.
  shrink_squeeze: [
    { name: 'spell_cast', opts: { rate: 1.4, volume: 0.5 } },
    { name: 'elem_wind',  opts: { rate: 1.6, volume: 0.35, delay: 80, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.6, volume: 0.3, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.0, volume: 0.3, delay: 380, category: null, dedupe: 0 } },
    { name: 'debuff',     opts: { rate: 1.3, volume: 0.6, delay: 560, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6, volume: 0.4, delay: 580, category: null, dedupe: 0 } },
  ],
  // Welle 73 (24.10.): Ankhota (Sandwirbel steigt auf: Wind, dumpfer Ton, Funkeln), Shroomasaur (Pilze poppen auf: Ploppen in Staffeln), Leafagami (Laubrauschen), Fruit Bat (Biss, Saugen, Ankunft).
  ankhota_sandstorm: [
    { name: 'elem_wind',  opts: { rate: 0.9, volume: 0.45 } },
    { name: 'buff',       opts: { rate: 0.7, volume: 0.45, delay: 380, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.6, volume: 0.3, delay: 640, category: null, dedupe: 0 } },
  ],
  shroomasaur_spores: [
    { name: 'buff',       opts: { rate: 1.5, volume: 0.4 } },
    { name: 'ping',       opts: { rate: 2.0, volume: 0.25, delay: 110, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.25, delay: 230, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.8, volume: 0.25, delay: 340, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.2, delay: 470, category: null, dedupe: 0 } },
  ],
  // Welle 74 (24.10.): Flesh-Eating Swarm Trap — Summen des Schwarms (hoher Wind), Bisse in drei Schlägen.
  flesh_swarm: [
    { name: 'elem_wind',  opts: { rate: 2.4, volume: 0.35 } },
    { name: 'debuff',     opts: { rate: 1.4, volume: 0.3, delay: 380, category: null, dedupe: 0 } },
    { name: 'slash',      opts: { rate: 2.1, volume: 0.3, delay: 700, category: null, dedupe: 0 } },
    { name: 'slash',      opts: { rate: 1.8, volume: 0.3, delay: 880, category: null, dedupe: 0 } },
    { name: 'slash',      opts: { rate: 2.3, volume: 0.3, delay: 1060, category: null, dedupe: 0 } },
  ],
  // Hot Skull Potato: der Knall sitzt auf dem Blitz (Animationsstart, `delay: 1` = animationsrelativ, +Mount-Vorlauf), danach Druckwelle, Knistern und Splitter.
  hot_potato_blast: [
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.65, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.8, volume: 0.45, delay: 60, category: null, dedupe: 0 } },
    { name: 'debuff',       opts: { rate: 1.6, volume: 0.3, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.6, volume: 0.25, delay: 320, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.0, volume: 0.2, delay: 460, category: null, dedupe: 0 } },
  ],
  // Hot Skull Potato: Wurf in die andere Zone — Zischen und Pfeifen im Flug, dumpfer Aufprall.
  hot_potato_throw: [
    { name: 'debuff',       opts: { rate: 1.9, volume: 0.3 } },
    { name: 'elem_wind',    opts: { rate: 1.7, volume: 0.35, delay: 60, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.3, volume: 0.35, delay: 730, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4, volume: 0.2, delay: 780, category: null, dedupe: 0 } },
  ],
  // Welle 75 (24.10.): Unreasonable Anger — zischender Dampf, Pfiff, Zornader pocht.
  unreasonable_steam: [
    { name: 'elem_wind',    opts: { rate: 2.4, volume: 0.3, delay: 1, category: null, dedupe: 0 } },
    { name: 'buff',         opts: { rate: 0.7, volume: 0.3, delay: 160, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.6, volume: 0.22, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.1, volume: 0.22, delay: 520, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 2.0, volume: 0.25, delay: 560, category: null, dedupe: 0 } },
  ],
  // Nasty Prank — der Eimer saust herab, scheppert auf dem Kopf, das Wasser platscht.
  prank_bucket: [
    { name: 'elem_wind',    opts: { rate: 1.6, volume: 0.25, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6, volume: 0.5, delay: 690, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 0.9, volume: 0.35, delay: 700, category: null, dedupe: 0 } },
    { name: 'elem_water',   opts: { rate: 1.0, volume: 0.5, delay: 780, category: null, dedupe: 0 } },
    { name: 'elem_water',   opts: { rate: 1.35, volume: 0.35, delay: 980, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.2, volume: 0.25, delay: 1180, category: null, dedupe: 0 } },
  ],
  // The Golden Gate (25.10.): Goldregen — Münzklang (0 ms), zwei helle Pings zum Aufsteigen der Münzen.
  golden_gate_gold: [
    { name: 'gold_gain',  opts: { rate: 1.3, volume: 0.7, delay: 1, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.25, delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.8, volume: 0.2, delay: 380, category: null, dedupe: 0 } },
  ],
  golden_gate_sparkle: [
    { name: 'spell_cast', opts: { rate: 1.3, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'buff',       opts: { rate: 1.5, volume: 0.4, delay: 120, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.25, delay: 260, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.9, volume: 0.2, delay: 420, category: null, dedupe: 0 } },
  ],
  // Tail Slap (25.10.): der Schwanz peitscht (Wind, 40 ms), der Schlag sitzt bei ~90 ms, Staub und Sterne danach.
  tail_slap_hit: [
    { name: 'elem_wind',    opts: { rate: 1.5, volume: 0.45, delay: 1, category: null, dedupe: 0 } },
    { name: 'slash',        opts: { rate: 0.7, volume: 0.5, delay: 50, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.95, volume: 0.65, delay: 90, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4, volume: 0.25, delay: 260, category: null, dedupe: 0 } },
  ],
  // Ultimate Destroyer Punch (25.10.): der kräftige Einschlag — Doppelschlag tief (0 ms), Knacken, Staubrauschen; die Landung auf dem Helden dumpf.
  udp_impact: [
    { name: 'heavy_impact',     opts: { rate: 0.45, volume: 0.95, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact',     opts: { rate: 0.8, volume: 0.6, delay: 1, category: null, dedupe: 0 } },
    { name: 'critical_strike',  opts: { rate: 0.8, volume: 0.5, delay: 30, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 0.6, volume: 0.4, delay: 90, category: null, dedupe: 0 } },
    { name: 'debuff',           opts: { rate: 0.8, volume: 0.35, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',             opts: { rate: 1.6, volume: 0.25, delay: 320, category: null, dedupe: 0 } },
  ],
  // Attack of a God (3.12.): Quetzahuitl stürzt von oben herab — tiefes Rauschen beim Anflug, zweites Flügelrauschen; der Einschlag selbst kommt als `udp_impact` (eigener Klang).
  god_strike: [
    { name: 'elem_wind', opts: { rate: 0.5, volume: 0.8, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind', opts: { rate: 0.75, volume: 0.5, delay: 180, category: null, dedupe: 0 } },
  ],
  udp_land: [
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.8, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.9, volume: 0.3, delay: 60, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.8, volume: 0.25, delay: 140, category: null, dedupe: 0 } },
  ],
  // Uncool Malfunction (25.10.): Kurzschluss-Knistern (Funken) und dumpfes Quellen des schwarzen Qualms.
  uncool_smoke: [
    { name: 'elem_lightning', opts: { rate: 1.9, volume: 0.25, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_dark',      opts: { rate: 0.7, volume: 0.7, delay: 40, category: null, dedupe: 0 } },
    { name: 'debuff',         opts: { rate: 0.6, volume: 0.45, delay: 160, category: null, dedupe: 0 } },
    { name: 'elem_lightning', opts: { rate: 2.2, volume: 0.2, delay: 250, category: null, dedupe: 0 } },
  ],
  // REVENGE!!! (25.10.): ein wütender Schrei — tiefes Grollen, krachender Einschlag, Feuerfauchen, dann zornige Stöße.
  revenge_rage: [
    { name: 'heavy_impact',     opts: { rate: 0.4, volume: 0.9, delay: 1, category: null, dedupe: 0 } },
    { name: 'critical_strike',  opts: { rate: 0.6, volume: 0.6, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_fire',        opts: { rate: 0.7, volume: 0.6, delay: 80, category: null, dedupe: 0 } },
    { name: 'elem_dark',        opts: { rate: 0.5, volume: 0.6, delay: 140, category: null, dedupe: 0 } },
    { name: 'heavy_impact',     opts: { rate: 0.7, volume: 0.6, delay: 420, category: null, dedupe: 0 } },
    { name: 'critical_strike',  opts: { rate: 0.9, volume: 0.45, delay: 700, category: null, dedupe: 0 } },
    { name: 'elem_fire',        opts: { rate: 0.9, volume: 0.4, delay: 900, category: null, dedupe: 0 } },
  ],
  // Bounce Trap (25.10.): Feder wird gespannt (dumpf), schnellt mit hellem „Boing" los, schwingt aus; die Rückkehr kommt mit Windstoß und Knall.
  bounce_spring: [
    { name: 'ping',         opts: { rate: 0.5, volume: 0.5, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 2.0, volume: 0.5, delay: 190, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.1, volume: 0.8, delay: 200, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.7, volume: 0.5, delay: 300, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 1.4, volume: 0.35, delay: 400, category: null, dedupe: 0 } },
  ],
  bounce_burst: [
    { name: 'heavy_impact', opts: { rate: 1.5, volume: 0.55, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 1.6, volume: 0.4, delay: 20, category: null, dedupe: 0 } },
  ],
  // Cosmic Exploding Skull (25.10.): dunkles Raunen, Dimensionsknall, das Loch schließt sich.
  cosmic_explosion: [
    { name: 'elem_dark',        opts: { rate: 0.5, volume: 1.0, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact',     opts: { rate: 0.45, volume: 1.4, delay: 120, category: null, dedupe: 0 } },
    { name: 'critical_strike',  opts: { rate: 0.6, volume: 0.6, delay: 180, category: null, dedupe: 0 } },
    { name: 'elem_dark',        opts: { rate: 0.3, volume: 0.9, delay: 420, category: null, dedupe: 0 } },
    { name: 'ping',             opts: { rate: 0.4, volume: 0.5, delay: 700, category: null, dedupe: 0 } },
  ],
  // Night Mare (26.10.): dunkles Raunen, die schwarzen Flammen fauchen, dumpfer Schlag beim Treffer.
  black_flames: [
    { name: 'elem_dark', opts: { rate: 0.55, volume: 1.0, delay: 1, category: null, dedupe: 0 } },
    { name: 'burn',      opts: { rate: 0.7, volume: 0.7, delay: 120, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.8, delay: 640, category: null, dedupe: 0 } },
  ],
  // Little Lyta (26.10.): zarte Glöckchen, Heilton, Funkeln — die Herzen steigen auf.
  pink_hearts: [
    { name: 'ping', opts: { rate: 1.6, volume: 0.55, delay: 1, category: null, dedupe: 0 } },
    { name: 'heal', opts: { rate: 1.3, volume: 0.45, delay: 120, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.2, volume: 0.35, delay: 420, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.6, volume: 0.3, delay: 760, category: null, dedupe: 0 } },
  ],
  // Hook-Up Haunting (6.12.): dunkle Herzen beim Partner-Tod — tiefere, dumpfe Glöckchen, ein dunkler Schlag, wenn sie am höchsten stehen.
  dark_hearts: [
    { name: 'ping', opts: { rate: 0.8, volume: 0.5, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.5, volume: 0.45, delay: 140, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 0.6, volume: 0.35, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 0.5, volume: 0.3, delay: 880, category: null, dedupe: 0 } },
  ],
  // Feral (25.10.): Wasserexplosion — Platschen und dumpfer Schlag.
  water_burst: [
    { name: 'elem_water',   opts: { rate: 0.9, volume: 1.3, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.6, volume: 0.6, delay: 10, category: null, dedupe: 0 } },
    { name: 'elem_water',   opts: { rate: 1.3, volume: 0.6, delay: 150, category: null, dedupe: 0 } },
  ],
  // Grand Feast (25.10.): Tellerklirren, Köstlichkeit zischt, sanfte Heilung.
  grand_feast: [
    { name: 'ping',      opts: { rate: 1.4, volume: 0.35, delay: 1, category: null, dedupe: 0 } },
    { name: 'draw',      opts: { rate: 1.0, volume: 0.45, delay: 90, category: null, dedupe: 0 } },
    { name: 'heal',      opts: { rate: 1.1, volume: 0.4, delay: 380, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.2, volume: 0.25, delay: 560, category: null, dedupe: 0 } },
  ],
  // Reverse Trap — der 1-Tonnen-Klotz pfeift herab und schlägt dumpf auf.
  reverse_trap_ton: [
    { name: 'elem_wind',    opts: { rate: 0.6, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.5, volume: 0.85, delay: 610, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 0.6, volume: 0.3, delay: 615, category: null, dedupe: 0 } },
    { name: 'negate',       opts: { rate: 1.0, volume: 0.3, delay: 700, category: null, dedupe: 0 } },
  ],
  // Explosion Toss — dieselbe große Explosion wie die Kartoffel: der Knall sitzt auf dem Blitz.
  explosion_toss_blast: [
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.65, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 1.1, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.8, volume: 0.45, delay: 60, category: null, dedupe: 0 } },
    { name: 'debuff',       opts: { rate: 1.6, volume: 0.3, delay: 220, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.6, volume: 0.25, delay: 320, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.0, volume: 0.2, delay: 460, category: null, dedupe: 0 } },
  ],
  // „Deadly Poison" — Giftschwaden blubbern, dann kippt es in sanfte Heilung.
  deadly_poison_heal: [
    { name: 'poison',       opts: { rate: 1.0, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 1.2, volume: 0.25, delay: 120, category: null, dedupe: 0 } },
    { name: 'heal',         opts: { rate: 1.1, volume: 0.45, delay: 620, category: null, dedupe: 0 } },
    { name: 'ping',         opts: { rate: 2.4, volume: 0.2, delay: 950, category: null, dedupe: 0 } },
  ],
  leafagami_leaves: [
    { name: 'elem_wind',  opts: { rate: 1.4, volume: 0.35 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.25, delay: 140, category: null, dedupe: 0 } },
    { name: 'buff',       opts: { rate: 1.6, volume: 0.3, delay: 300, category: null, dedupe: 0 } },
  ],
  bat_bite_drain: [
    { name: 'slash',      opts: { rate: 1.9, volume: 0.45 } },
    { name: 'debuff',     opts: { rate: 1.0, volume: 0.5, delay: 300, category: null, dedupe: 0 } },
    { name: 'heal',       opts: { rate: 1.3, volume: 0.45, delay: 760, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 1.4, volume: 0.3, delay: 880, category: null, dedupe: 0 } },
  ],
  // Arcane Eyes (24.10.): die Augen öffnen sich (leises Knarren, 0 ms), der Strahl streicht über die Zone (~620 ms, Wind + Ping), ein kurzes Schimmern zum Schluss.
  arcane_eyes_open: [
    { name: 'buff',       opts: { rate: 0.7, volume: 0.5 } },
    { name: 'ping',       opts: { rate: 1.2, volume: 0.3, delay: 200, category: null, dedupe: 0 } },
    { name: 'elem_wind',  opts: { rate: 1.3, volume: 0.3, delay: 620, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.4, volume: 0.35, delay: 800, category: null, dedupe: 0 } },
  ],
  // Hockey Genie (24.10.): der Puck schlägt ein (Schlag bei ~330 ms), Eis splittert, der Wunschrauch steigt auf.
  hockey_wish: [
    { name: 'elem_wind',  opts: { rate: 1.5, volume: 0.4 } },
    { name: 'heavy_impact', opts: { rate: 1.4, volume: 0.45, delay: 330, category: null, dedupe: 0 } },
    { name: 'elem_water', opts: { rate: 1.7, volume: 0.35, delay: 350, category: null, dedupe: 0 } },
    { name: 'spell_cast', opts: { rate: 1.1, volume: 0.4, delay: 420, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.3, delay: 600, category: null, dedupe: 0 } },
  ],
  // Regeneration (24.10.): sanftes Aufblühen — Heilton (0 ms), Glitzern der aufsteigenden Kreuze, ein heller Ping zum Schluss. Nur der erste Teil uebernimmt die Sammelkategorie.
  regeneration_bloom: [
    { name: 'heal',       opts: { rate: 1.0, volume: 0.6 } },
    { name: 'ping',       opts: { rate: 2.2, volume: 0.3, delay: 160, category: null, dedupe: 0 } },
    { name: 'ping',       opts: { rate: 2.6, volume: 0.25, delay: 330, category: null, dedupe: 0 } },
    { name: 'buff',       opts: { rate: 1.3, volume: 0.35, delay: 420, category: null, dedupe: 0 } },
  ],
  liquid_rainbow: [
    { name: 'buff', opts: { rate: 1.2, volume: 0.7 } },
    { name: 'ping', opts: { rate: 1.7, volume: 0.5, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping', opts: { rate: 2.1, volume: 0.4, delay: 700, category: null, dedupe: 0 } },
  ],
  // Circles of Hell: Hoellen-Charme (Sixth), Lavafontaene (Seventh), Flammenmeer der Gegnerseite (Fifth), Goldrausch (Fourth).
  hell_charm: [
    { name: 'elem_dark', opts: { rate: 0.65, volume: 1.0 } },
    { name: 'debuff',    opts: { rate: 0.8,  volume: 0.8, delay: 180, category: null, dedupe: 0 } },
    { name: 'elem_fire', opts: { rate: 0.7,  volume: 0.55, delay: 380, category: null, dedupe: 0 } },
  ],
  lava_fountain: [
    { name: 'elem_fire',    opts: { rate: 0.6, volume: 1.0 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.9, delay: 60, category: null, dedupe: 0 } },
    { name: 'elem_fire',    opts: { rate: 0.85, volume: 0.7, delay: 420, category: null, dedupe: 0 } },
  ],
  fifth_circle_flames: [
    { name: 'elem_fire', opts: { rate: 0.55, volume: 1.0 } },
    { name: 'elem_fire', opts: { rate: 0.75, volume: 0.9, delay: 260, category: null, dedupe: 0 } },
    { name: 'elem_fire', opts: { rate: 0.95, volume: 0.7, delay: 700, category: null, dedupe: 0 } },
  ],
  // Dark Deal: schwarzer Nebel + Goldmuenzen — dunkler Ton, Debuff-Ton, drei klimpernde Muenzen, Nachhall.
  dark_deal: [
    { name: 'elem_dark', opts: { rate: 0.6,  volume: 1.4 } },
    { name: 'debuff',    opts: { rate: 0.7,  volume: 0.9, delay: 120, category: null, dedupe: 0 } },
    { name: 'gold_gain', opts: { rate: 1.0,  volume: 1.1, delay: 250, category: null, dedupe: 0 } },
    { name: 'gold_gain', opts: { rate: 1.15, volume: 1.0, delay: 430, category: null, dedupe: 0 } },
    { name: 'gold_gain', opts: { rate: 1.3,  volume: 0.9, delay: 620, category: null, dedupe: 0 } },
    { name: 'elem_dark', opts: { rate: 0.8,  volume: 1.0, delay: 700, category: null, dedupe: 0 } },
  ],
  // The Root of all Evil: schwarzer Nebel ueber der geloeschten Creature — tiefer dunkler Ton, dumpfes Grollen, Nachhall.
  root_evil_mist: [
    { name: 'elem_dark',    opts: { rate: 0.5,  volume: 1.5 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 0.8, delay: 120, category: null, dedupe: 0 } },
    { name: 'debuff',       opts: { rate: 0.6,  volume: 0.9, delay: 300, category: null, dedupe: 0 } },
    { name: 'elem_dark',    opts: { rate: 0.7,  volume: 1.0, delay: 650, category: null, dedupe: 0 } },
  ],
  hell_coins: [
    { name: 'gold_gain', opts: { rate: 1.0,  volume: 1.0 } },
    { name: 'gold_gain', opts: { rate: 1.15, volume: 0.85, delay: 170, category: null, dedupe: 0 } },
    { name: 'gold_gain', opts: { rate: 1.3,  volume: 0.7,  delay: 360, category: null, dedupe: 0 } },
  ],
  // Lovely Teddy: expandierendes Herz.
  heart_expand:            { name: 'buff', opts: { rate: 1.15, volume: 0.8 } },
  // Chaos-Diamond: roter Lichtblitz beim Aktivieren.
  red_lightning:           { name: 'elem_lightning', opts: { rate: 0.85, volume: 1.0 } },
  heal_sparkle:            null,
  healing_hearts:          null,
  slimy_heal_goo:          null,
  heart_burst:             null,
  steam_puff:              { name: 'elem_wind', opts: { rate: 1.6, volume: 0.45, category: null, dedupe: 300 } },
  // ★★ v1188 „Tempeluna, the Convergence Fairy": ZISCHENDER DAMPF.
  // Einen eigenen Dampf-Klang gibt es im 52er-Katalog nicht. Flamme
  // trifft Wasser, also zwei Schichten: `elem_water` deutlich HOEHER
  // gefahren gibt das Zischen, `elem_wind` darunter das Wallen der
  // Schwaden. Beide leise — der Dampf laeuft ueber zwei Sekunden und
  // soll den Aufstiegsklang nicht zudecken.
  // ★★ v1191 „Dive Down": der Held versinkt. `elem_water` ist der
  // vorhandene Wasser-Klang; etwas TIEFER gefahren, weil es ein
  // Untertauchen ist und kein Spritzer, und mit kurzem Verzug, damit
  // er mit der steigenden Wasserlinie kommt statt mit dem Ereignis.
  // ★ v1192 (Al: „zu leise"): beide Schichten deutlich lauter. Der
  // Wasserklang laeuft jetzt auf voller Lautstaerke, der Sog darunter
  // auf 0.85 statt 0.5 — er soll als Tiefe hoerbar sein, nicht nur
  // geahnt.
  dive_down: [
    { name: 'elem_water', opts: { rate: 0.82, volume: 1, delay: 120 } },
    // Zweite Schicht: `elem_wind` tief gefahren als dumpfer Sog unter
    // Wasser. Einen eigenen Tauch-Klang gibt es im 52er-Katalog nicht.
    { name: 'elem_wind',  opts: { rate: 0.6, volume: 0.85, delay: 420 } },
  ],
  tempeluna_steam: [
    { name: 'elem_water', opts: { rate: 1.6, volume: 0.55 } },
    { name: 'elem_wind',  opts: { rate: 0.9, volume: 0.4, delay: 180 } },
  ],
  // Der Moment, in dem die beiden Feen zusammenfallen und Tempeluna
  // erscheint — vor der Loeschsequenz, also VOR dem regulaeren
  // `ascension`-Klang des Aufstiegs-Logs.
  tempeluna_converge:      { name: 'ascension', opts: { rate: 1.18, volume: 0.9 } },
  // ★★ v1192: eine Fee wird angelegt und ihr Effekt geht ueber. Zwei
  // Schichten — `reveal` hell als Funkeln, darunter ein kurzer
  // Dampfstoss (`elem_water` hoch gefahren, wie beim Aufstieg).
  // ★★ v1194: `category: null` an JEDER Schicht. Ohne das landen alle
  // drei in der Sammelkategorie 'effect', die pro Rahmen genau EINEN
  // Klang durchlaesst — und der war hier schon vom `placement`-Klang
  // des Karten-Flugs belegt, der unmittelbar davor laeuft. Ergebnis:
  // man hoerte GAR NICHTS (Als Befund 18.9.). Muster von
  // `ddg_manifest` / `buff` / `elem_wind` weiter oben: eigener Slot
  // plus `dedupe`, damit eine Serie trotzdem nicht matscht.
  // ★★ v1196 „Golden Apple": Gold wechselt den Besitzer. `gold_gain`
  // ist der vorhandene Muenzklang, etwas tiefer fuer das Gewicht eines
  // ganzen Helden; darunter `elem_holy` als warmer Schein. Eigene
  // Slots, sonst laesst die Sammelkategorie nur einen durch (CARD_API ⑤).
  // Elephant: der Fuss faellt (Wusch), Aufprall bei 33 % der Animation
  // (dumpfer Schlag + Knall), Ausfedern leiser. `category: null` +
  // `dedupe: 0`, damit kein vorheriger Effektklang die Folge verschluckt.
  elephant_stomp: [
    { name: 'slash',        opts: { rate: 0.5,  volume: 0.55, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 1.4,  delay: 330, category: null, dedupe: 0 } },
    { name: 'damage',       opts: { rate: 0.6,  volume: 0.8,  delay: 335, category: null, dedupe: 0 } },
    { name: 'placement',    opts: { rate: 0.7,  volume: 0.6,  delay: 420, category: null, dedupe: 0 } },
  ],
  golden_apple_burst: [
    { name: 'gold_gain',  opts: { rate: 0.85, volume: 1, category: null, dedupe: 600 } },
    { name: 'elem_holy',  opts: { rate: 1.1, volume: 0.7, delay: 220, category: null, dedupe: 600 } },
  ],
  tempeluna_infuse: [
    // ★ `elem_holy` ist die TRAGENDE Schicht (Als Vorgabe): die
    // Uebergabe eines Feen-Effekts klingt geweiht, nicht technisch.
    { name: 'elem_holy',  opts: { volume: 1, category: null, dedupe: 600 } },
    { name: 'reveal',     opts: { rate: 1.25, volume: 0.9, delay: 90, category: null, dedupe: 600 } },
    { name: 'elem_water', opts: { rate: 1.55, volume: 0.55, delay: 200, category: null, dedupe: 600 } },
  ],
  // Die geloeschte Fee. `hero_death` waere falsch (sie faellt nicht,
  // sie wird ausgeloescht); `negate` ist der vorhandene „ist weg"-Klang,
  // tiefer gefahren fuer das Gewicht eines Helden.
  tempeluna_erase:         { name: 'negate', opts: { rate: 0.8, volume: 0.95, delay: 120 } },
  // Dark Gear (Als Befund 31.10.: „bei Dark Gears Animation fehlen Sounds"). Zwei Zahnrad-Auftritte je 1,5 s: erst am Ziel
  // (`dark_gear_spin_cw`: das Rad greift in die Kreatur), nach dem Flug in die eigene Zone (`dark_gear_spin_ccw`: es zieht sich
  // zu und legt die Negation an). Dunkles Brummen als Grundton, metallisches Einrasten (`chain_add`, gleiche Familie wie die Ketten-
  // Klänge) beim Zugriff, ein dumpfer Abschluss beim Auslaufen. Ohne Sammelkategorie (`category: null`): der Kartenklang des
  // Artefakts belegt den Slot 'effect' knapp davor; `dedupe` hält Wiederholungen derselben Kreatur auseinander.
  dark_gear_spin_cw: [
    { name: 'elem_dark', opts: { rate: 0.7, volume: 0.9, category: null, dedupe: 600 } },
    { name: 'chain_add', opts: { rate: 0.7, volume: 0.75, delay: 170, category: null, dedupe: 600 } },
    { name: 'chain_add', opts: { rate: 0.9, volume: 0.55, delay: 330, category: null, dedupe: 600 } },
    { name: 'debuff',    opts: { rate: 0.7, volume: 0.6, delay: 1050, category: null, dedupe: 600 } },
  ],
  dark_gear_spin_ccw: [
    { name: 'chain_add', opts: { rate: 0.85, volume: 0.8, category: null, dedupe: 600 } },
    { name: 'elem_dark', opts: { rate: 0.9, volume: 0.8, delay: 110, category: null, dedupe: 600 } },
    { name: 'chain_add', opts: { rate: 1.1, volume: 0.55, delay: 330, category: null, dedupe: 600 } },
    { name: 'negate',    opts: { rate: 0.8, volume: 0.8, delay: 1100, category: null, dedupe: 600 } },
  ],
  cloud_gather:            null,
  cloud_disperse:          null,
  sand_reset:              null,
  // `anger_mark` ist sonst stumm (Deko bei Challenge, Anti-Magnet …); nur wer ein `klang` mitschickt (Infighting: die Creature wird zum Kampf gezwungen) bekommt einen Klang.
  anger_mark:              (p) => p?.klang === 'infighting' ? [
    { name: 'debuff', opts: { rate: 0.6, volume: 0.7, delay: 1, category: null, dedupe: 250 } },
    { name: 'critical_strike', opts: { rate: 0.9, volume: 0.6, delay: 140, category: null, dedupe: 250 } },
  ] : null,
  thought_bubbles:         null,
  juice_bubbles:           null,
  tea_steam:               null,
  coffee_steam:            null,
  pollution_evaporate:     { name: 'elem_wind', opts: { rate: 1.45, volume: 0.45, category: null, dedupe: 400 } },   // das Entfernen selbst hat keinen Log-Klang
  laser_burst:             { name: 'laser' },
  // Erdriss (Cybug RHINOCEROS) — schwerer Einschlag, leicht tiefer,
  // damit er nach aufbrechendem Boden klingt statt nach Aufprall.
  earth_rift:              { name: 'heavy_impact', opts: { rate: 0.85, delay: 60 } },

  // ── Klang-Audit v603 (Als Auftrag 29.8.) ───────────────────────────
  // 35 Animationen, denen KEIN Log-Klang folgt (Schaden, Status, …) und
  // die deshalb bisher stumm liefen. Zuordnung direkt vergeben; Al
  // korrigiert einzelne spaeter, wenn sie nicht passen.
  //
  // Zaehler / Aufladung — leise, kurz, keine Schadensverwechslung
  bomblebee_tick:          { name: 'ping', opts: { rate: 1.6, volume: 0.35, dedupe: 200 } },
  bomblebee_detonate:      { name: 'heavy_impact', opts: { rate: 0.7, delay: 120 } },
  cosmic_counter_add:      { name: 'ping', opts: { rate: 1.3, volume: 0.4, dedupe: 150 } },
  cosmic_counter_remove:   { name: 'debuff', opts: { rate: 1.3, volume: 0.4, dedupe: 150 } },
  niu_powerup:             { name: 'buff', opts: { rate: 0.85 } },
  // Spell-Effekte ohne Schadensfolge
  capture_net:             { name: 'projectile', opts: { rate: 0.7, delay: 80 } },
  corpse_explosion:        { name: 'creature_destroyed', opts: { rate: 0.8, delay: 100 } },
  spider_avalanche:        { name: 'heavy_impact', opts: { rate: 0.6, delay: 150 } },
  venom_fog:               { name: 'poison', opts: { rate: 0.8 } },
  flooding:                { name: 'elem_water', opts: { rate: 0.75 } },
  toxic_fumes_gas:         { name: 'elem_acid', opts: { rate: 0.8 } },
  smoke_vial:              { name: 'elem_wind', opts: { rate: 0.7, volume: 0.7 } },
  love_burst:              { name: 'buff', opts: { rate: 1.2 } },
  pressed_skill_rain:      { name: 'elem_holy', opts: { rate: 1.1, volume: 0.7 } },
  lunar_eclipse_pulse:     { name: 'elem_dark', opts: { rate: 0.8 } },
  silence_cut:             { name: 'negate' },
  // Roter diagonaler Schnitt (`red_cut`, Als Befund 10.10.: Burning Skeleton lief stumm). Gemeinsames Bild von Burning
  // Skeleton, Crusader's Cutlass, Gigantisaur Brachion, Gravedigger Slap, Mana Absorbing Crystal, Skull Necklace und Spike Trap.
  // Ohne Sammelkategorie: bei Burning Skeleton belegte ein Aktivierungsklang ~170 ms davor den Slot 'effect' (400-ms-Sperre) und
  // haette den Schnitt verschluckt (dieselbe Falle wie bei Burning Finger). Der Verzug trifft die voll stehende Klinge
  // (`red-cut-blade`: Vollbild bei 30 % von 480 ms ≈ 145 ms nach dem Einhaengen; der Mount-Vorlauf kommt dazu).
  red_cut:                 { name: 'slash', opts: { rate: 1.05, volume: 1, delay: 40, category: null, dedupe: 250 } },
  // ══ SWEEP STUMMER EFFEKTE (Als Vorgabe 10.10.: „Burning Skeleton fehlt ein Slash-Sound … das koennte noch einige andere, vor allem
  // aeltere Karten betreffen — kompletter Sweep durch die Karteneffekte") ══════════════════════════════════════════════════
  // Jede Animation, die vorher stumm war (Baseline `anim-sounds-baseline.json`), bekommt hier einen Klang, der zu ihrem Bild passt.
  // Regeln: (1) OHNE Sammelkategorie (`category: null`) — der Aktivierungs-/Zauberklang einer Karte belegt den Slot 'effect' meist
  // ~0-200 ms VOR der Animation und verschluckte sie (Burning Finger, Burning Skeleton); `dedupe` haelt Mehrfachziele davon ab, den
  // Klang zu stapeln. (2) Der Verzug sitzt auf dem Treffer: bei Animationen mit `_delay(N)` in der Karte ist es ~N − 100 (der
  // Mount-Vorlauf kommt von `playSFXForZoneAnim` dazu). (3) Absichtlich stumm bleiben: Dauerschleifen und Deko (
  // Dampf, Blasen, Wolken, `anger_mark` …: `null`, begruendet oben bei den Eintraegen), die Kleinst-Animation des Weakening Crystal
  // (`crystal_drain`, laeuft zu JEDEM Rundenbeginn), `equip_flash` (begleitet den `card_reveal`-Klang des Ausloesers),
  // `creature_death`/`deck_shuffle_fx` (Klang kommt aus Log bzw. `deck_shuffle`).
  anklage: [
    { name: 'reveal', opts: { rate: 0.9, volume: 0.7, delay: 150, category: null, dedupe: 250 } },
    { name: 'critical_strike', opts: { rate: 0.8, volume: 0.9, delay: 1350, category: null, dedupe: 250 } },
  ],
  ankylo_tail_smash:       { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.95, delay: 420, category: null, dedupe: 250 } },
  arrow_impact:            { name: 'damage', opts: { rate: 1.5, volume: 0.5, category: null, dedupe: 250 } },
  baby_spider_opfer:       { name: 'creature_destroyed', opts: { rate: 1.25, volume: 0.7, delay: 520, category: null, dedupe: 250 } },
  battle_axe_cleave: [
    { name: 'slash', opts: { rate: 0.7, volume: 1.0, delay: 300, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.5, delay: 330, category: null, dedupe: 250 } },
  ],
  black_flame_strike: [
    { name: 'elem_dark', opts: { rate: 0.8, volume: 1.0, delay: 60, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 0.6, volume: 0.7, delay: 90, category: null, dedupe: 250 } },
  ],
  blood_hearts:            { name: 'elem_dark', opts: { rate: 0.65, volume: 0.9, delay: 80, category: null, dedupe: 250 } },
  blue_ice_flames: [
    { name: 'elem_ice', opts: { rate: 0.8, volume: 0.9, delay: 80, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 0.9, volume: 0.7, delay: 220, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.8, delay: 700, category: null, dedupe: 250 } },
  ],
  bomblebee_carpet: [
    { name: 'projectile', opts: { rate: 0.7, volume: 0.6, delay: 0, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.7, delay: 380, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.7, delay: 560, category: null, dedupe: 0 } },
    { name: 'elem_fire', opts: { rate: 0.8, volume: 0.6, delay: 400, category: null, dedupe: 250 } },
  ],
  bomblebee_fuse: [
    { name: 'burn', opts: { rate: 1.3, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 1.0, volume: 0.6, delay: 300, category: null, dedupe: 250 } },
  ],
  cannibalism_chomp:       { name: 'slash', opts: { rate: 0.6, volume: 1.0, delay: 180, category: null, dedupe: 250 } },
  cold_strike_apply:       { name: 'elem_ice', opts: { rate: 1.1, volume: 0.7, category: null, dedupe: 250 } },
  core_explosion: [
    { name: 'heavy_impact', opts: { rate: 0.5, volume: 1.0, delay: 360, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 0.7, volume: 0.8, delay: 380, category: null, dedupe: 250 } },
  ],
  cosmic_invader_strike: [
    { name: 'elem_dark', opts: { rate: 1.1, volume: 0.8, delay: 80, category: null, dedupe: 250 } },
    { name: 'critical_strike', opts: { rate: 1.2, volume: 0.8, delay: 280, category: null, dedupe: 250 } },
  ],
  cosmic_summon:           { name: 'ddg_manifest', opts: { rate: 1.3, volume: 0.8, delay: 120, category: null, dedupe: 250 } },
  cosmic_token_drop:       { name: 'placement', opts: { rate: 1.2, volume: 0.8, delay: 120, category: null, dedupe: 250 } },
  crescent_reap: [
    { name: 'slash', opts: { rate: 0.65, volume: 1.0, delay: 150, category: null, dedupe: 250 } },
    { name: 'elem_dark', opts: { rate: 0.8, volume: 0.6, delay: 200, category: null, dedupe: 250 } },
  ],
  crimson_web:             { name: 'negate', opts: { rate: 0.85, volume: 0.9, delay: 200, category: null, dedupe: 250 } },
  diamond_sparkle:         { name: 'elem_holy', opts: { rate: 1.4, volume: 0.6, delay: 80, category: null, dedupe: 250 } },
  dino_bite: [
    { name: 'slash', opts: { rate: 0.6, volume: 1.0, delay: 330, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.6, delay: 340, category: null, dedupe: 250 } },
  ],
  disruption_impact: [
    { name: 'elem_acid', opts: { rate: 0.7, volume: 0.9, delay: 60, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.5, delay: 80, category: null, dedupe: 250 } },
  ],
  empowered_strike_apply:  { name: 'buff', opts: { rate: 0.9, volume: 0.8, category: null, dedupe: 250 } },
  flame_engulf:            { name: 'elem_fire', opts: { rate: 0.75, volume: 1.0, delay: 100, category: null, dedupe: 250 } },
  flame_slash: [
    { name: 'slash', opts: { rate: 1.0, volume: 1.0, delay: 150, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 0.9, volume: 0.8, delay: 200, category: null, dedupe: 250 } },
  ],
  flame_strike:            { name: 'elem_fire', opts: { rate: 0.85, volume: 0.9, delay: 80, category: null, dedupe: 250 } },
  freeze:                  { name: 'elem_ice', opts: { rate: 1.0, volume: 0.9, delay: 100, category: null, dedupe: 250 } },
  furious_anger: [
    { name: 'elem_fire', opts: { rate: 0.6, volume: 0.8, delay: 450, category: null, dedupe: 250 } },
    { name: 'critical_strike', opts: { rate: 0.7, volume: 0.8, delay: 560, category: null, dedupe: 250 } },
  ],
  gewaltsame_erweckung:    { name: 'revive', opts: { rate: 0.9, volume: 0.9, category: null, dedupe: 250 } },
  giant_dino_stomp: [
    { name: 'elem_wind', opts: { rate: 0.45, volume: 0.5, delay: 120, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.4, volume: 1.0, delay: 710, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.3, volume: 0.8, delay: 790, category: null, dedupe: 60 } },
  ],
  spinor_crunch: [
    { name: 'slash', opts: { rate: 0.6, volume: 0.8, delay: 250, category: null, dedupe: 40 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.9, delay: 300, category: null, dedupe: 40 } },
    { name: 'critical_strike', opts: { rate: 0.8, volume: 0.6, delay: 305, category: null, dedupe: 40 } },
    { name: 'heavy_impact', opts: { rate: 0.75, volume: 0.8, delay: 500, category: null, dedupe: 40 } },
    { name: 'heavy_impact', opts: { rate: 0.65, volume: 0.9, delay: 700, category: null, dedupe: 40 } },
  ],
  chimera_crunch: [
    { name: 'elem_fire', opts: { rate: 0.7, volume: 0.7, delay: 40, category: null, dedupe: 250 } },
    { name: 'slash', opts: { rate: 0.55, volume: 0.9, delay: 340, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 1.0, delay: 400, category: null, dedupe: 250 } },
    { name: 'elem_lightning', opts: { rate: 0.9, volume: 0.6, delay: 410, category: null, dedupe: 250 } },
  ],
  // Tharx (app-fx-150) — das Horn erklingt, sobald er bläst (180 ms).
  war_horn: [
    { name: 'elem_wind', opts: { rate: 1.3, volume: 0.35, delay: 0, category: null, dedupe: 250 } },
    { name: 'war_horn',  opts: { rate: 1.0, volume: 0.9, delay: 180, category: null, dedupe: 250 } },
  ],
  // Declare the Winner (app-fx-73) — die Zielflagge stürzt (Rauschen), bohrt sich ein (dumpfer Schlag ~330 ms), der goldene Schein der Opfergabe schimmert (ab ~420 ms).
  declare_winner_loss: [
    { name: 'elem_wind',    opts: { rate: 1.35, volume: 0.55, delay: 0, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 1.05, volume: 0.6, delay: 310, category: null, dedupe: 250 } },
    { name: 'elem_holy',    opts: { rate: 1.15, volume: 0.45, delay: 420, category: null, dedupe: 250 } },
  ],
  // Declare the Winner (app-fx-73) — Siegerehrung: Aufstieg (Ring/Säule), Krone sinkt (~650 ms), Konfetti glitzert, dazu der Heilton für die zusätzlichen HP.
  declare_winner_win: [
    { name: 'ascension',      opts: { rate: 1.0, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
    { name: 'buff',           opts: { rate: 1.25, volume: 0.55, delay: 380, category: null, dedupe: 250 } },
    { name: 'gold_gain',      opts: { rate: 1.1, volume: 0.6, delay: 700, category: null, dedupe: 250 } },
    { name: 'booster_glitter', opts: { rate: 1.0, volume: 0.5, delay: 900, category: null, dedupe: 250 } },
  ],
  // Fans in High Positions (app-fx-74) — Jubel der Fans (Glitzer), zwei dumpfe Herzschläge (~760/930 ms), der Knall bei 1100 ms (Wiederbelebung, Aufstieg, Heilton), Glitzer danach.
  fans_revive: [
    { name: 'booster_glitter', opts: { rate: 0.9, volume: 0.45, delay: 120, category: null, dedupe: 250 } },
    { name: 'heavy_impact',    opts: { rate: 0.45, volume: 0.55, delay: 760, category: null, dedupe: 250 } },
    { name: 'heavy_impact',    opts: { rate: 0.4, volume: 0.7, delay: 930, category: null, dedupe: 250 } },
    { name: 'revive',          opts: { rate: 1.0, volume: 0.9, delay: 1100, category: null, dedupe: 250 } },
    { name: 'ascension',       opts: { rate: 1.1, volume: 0.6, delay: 1120, category: null, dedupe: 250 } },
    { name: 'heal',            opts: { rate: 1.3, volume: 0.6, delay: 1300, category: null, dedupe: 250 } },
    { name: 'booster_glitter', opts: { rate: 1.2, volume: 0.5, delay: 1500, category: null, dedupe: 250 } },
  ],
  // Diplomacy (app-fx-75) — Flügelschlag des Schwarms (0–900 ms), Heiligenschein beim Kranz (~900 ms), das Siegel schlägt bei 1560 ms ein (dumpf + Funkeln), Licht und Abflug ab 1700 ms.
  diplomacy: [
    { name: 'ability_activate', opts: { rate: 1.25, volume: 0.5, delay: 0, category: null, dedupe: 250 } },
    // Abflug des Schwarms: Luftstoß + Schwingenschlag, dann gestaffelte Flügelschläge (sieben Tauben starten im Abstand von 55 ms; `dedupe: 0`, sonst verschluckt der Filter sie)
    { name: 'projectile',       opts: { rate: 1.6, volume: 0.6, delay: 40, category: null, dedupe: 0 } },
    { name: 'slash',            opts: { rate: 2.0, volume: 0.5, delay: 80, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 1.9, volume: 0.65, delay: 110, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 2.1, volume: 0.55, delay: 200, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 1.8, volume: 0.55, delay: 290, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 2.0, volume: 0.45, delay: 390, category: null, dedupe: 0 } },
    { name: 'elem_wind',        opts: { rate: 2.0, volume: 0.35, delay: 560, category: null, dedupe: 0 } },
    { name: 'elem_holy',        opts: { rate: 1.3, volume: 0.45, delay: 850, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 0.95, volume: 0.4, delay: 1200, category: null, dedupe: 250 } },
    { name: 'placement',        opts: { rate: 0.65, volume: 0.95, delay: 1540, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 0.85, volume: 0.4, delay: 1560, category: null, dedupe: 250 } },
    { name: 'buff',             opts: { rate: 1.25, volume: 0.6, delay: 1640, category: null, dedupe: 250 } },
    { name: 'elem_wind',        opts: { rate: 1.45, volume: 0.45, delay: 1850, category: null, dedupe: 250 } },
  ],
  // Diplomacy, Ankunft am neuen Platz (app-fx-75): Tauben stoßen herab, Kranz blitzt, Glitzer.
  diplomacy_ankunft: [
    { name: 'elem_wind',        opts: { rate: 1.8, volume: 0.4, delay: 0, category: null, dedupe: 250 } },
    { name: 'summon',           opts: { rate: 1.3, volume: 0.45, delay: 200, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 1.15, volume: 0.45, delay: 380, category: null, dedupe: 250 } },
  ],
  // Von Pixmarck, the Iron Chancellor (app-fx-76): Kugel stürzt herab, Einschlag mit Stoßringen und Stahlspitzen.
  // Zwei, the Lucky Thief (app-fx-77): Griff ab 0, Flug 200–720 ms, Landung 720 ms
  zwei_klau: [
    { name: 'ability_activate', opts: { rate: 1.4, volume: 0.45, delay: 0, category: null, dedupe: 250 } },
    { name: 'projectile',       opts: { rate: 1.9, volume: 0.45, delay: 190, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 1.1, volume: 0.45, delay: 330, category: null, dedupe: 250 } },
    { name: 'placement',        opts: { rate: 1.1, volume: 0.8, delay: 715, category: null, dedupe: 250 } },
    { name: 'elem_holy',        opts: { rate: 1.6, volume: 0.35, delay: 740, category: null, dedupe: 250 } },
  ],
  // Serket, Dread of the Desert (app-fx-78): Aufziehen ab 0, Peitschen 150–440 ms, Einschlag 440 ms, Rückzug ab 540 ms
  serket_stich: [
    { name: 'elem_wind',        opts: { rate: 1.6, volume: 0.35, delay: 0, category: null, dedupe: 250 } },
    { name: 'projectile',       opts: { rate: 1.5, volume: 0.5, delay: 230, category: null, dedupe: 250 } },
    { name: 'slash',            opts: { rate: 1.9, volume: 0.5, delay: 400, category: null, dedupe: 250 } },
    { name: 'critical_strike',  opts: { rate: 1.3, volume: 0.55, delay: 440, category: null, dedupe: 250 } },
    { name: 'poison',           opts: { rate: 1.0, volume: 0.5, delay: 470, category: null, dedupe: 250 } },
  ],
  // Unwarranted Burst of Courage (app-fx-80): Stoßring + Pfeile ab 0, Moment der Erhöhung bei 480 ms
  courage_burst: [
    { name: 'buff',             opts: { rate: 1.1, volume: 0.5, delay: 0, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 1.3, volume: 0.35, delay: 460, category: null, dedupe: 250 } },
  ],
  // Rescue Mission (app-fx-82): Seilschwung — Wurf/Abstoß bei 0, Landung beim Ziel bei 540 ms, Schwung mit dem Ziel ab 720 ms (Standardzeiten, ohne Absetzen), Landung 1240 ms, Heimschwung ab 1440 ms
  rescue_swing: [
    { name: 'elem_wind',        opts: { rate: 1.5, volume: 0.35, delay: 0, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 1.9, volume: 0.35, delay: 520, category: null, dedupe: 250 } },
    { name: 'elem_wind',        opts: { rate: 1.3, volume: 0.35, delay: 730, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 1.7, volume: 0.4, delay: 1250, category: null, dedupe: 250 } },
    { name: 'elem_wind',        opts: { rate: 1.4, volume: 0.3, delay: 1470, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 2.0, volume: 0.3, delay: 2030, category: null, dedupe: 250 } },
  ],
  // Rescue Mission (app-fx-81): Ketten spannen sich 0-280 ms, Schloss springt bei 280 ms auf, Lichtsäulen ab 300 ms
  rescue_chains: [
    { name: 'slash',            opts: { rate: 0.8, volume: 0.4, delay: 200, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 1.6, volume: 0.45, delay: 280, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 1.2, volume: 0.4, delay: 330, category: null, dedupe: 250 } },
  ],
  // Sparrow, the Bumbling Buffoon (app-fx-79): Platsch ab 0, Blasen 60–600 ms, Sternchen ab 470 ms
  sparrow_blasen: [
    { name: 'elem_water',       opts: { rate: 1.3, volume: 0.45, delay: 0, category: null, dedupe: 250 } },
    { name: 'elem_biomancy',    opts: { rate: 1.5, volume: 0.35, delay: 90, category: null, dedupe: 250 } },
    { name: 'booster_glitter',  opts: { rate: 1.4, volume: 0.35, delay: 480, category: null, dedupe: 250 } },
  ],
  pixmarck_hieb: [
    { name: 'heavy_impact',     opts: { rate: 1.1, volume: 0.55, delay: 0, category: null, dedupe: 250 } },
    { name: 'projectile',       opts: { rate: 0.7, volume: 0.6, delay: 40, category: null, dedupe: 250 } },
    { name: 'heavy_impact',     opts: { rate: 0.6, volume: 0.9, delay: 410, category: null, dedupe: 0 } },
    { name: 'critical_strike',  opts: { rate: 0.8, volume: 0.6, delay: 422, category: null, dedupe: 250 } },
    { name: 'slash',            opts: { rate: 0.55, volume: 0.5, delay: 435, category: null, dedupe: 250 } },
    { name: 'elem_fire',        opts: { rate: 1.1, volume: 0.35, delay: 490, category: null, dedupe: 250 } },
  ],

  guldefaber_gold: [
    { name: 'buff', opts: { rate: 1.3, volume: 0.6, delay: 0, category: null, dedupe: 250 } },
    { name: 'gold_gain', opts: { rate: 1.15, volume: 0.6, delay: 520, category: null, dedupe: 250 } },
  ],
  gift_shower:             { name: 'gold_gain', opts: { rate: 0.9, volume: 0.7, delay: 180, category: null, dedupe: 250 } },
  golden_banana_rain:      { name: 'gold_gain', opts: { rate: 1.2, volume: 0.7, delay: 280, category: null, dedupe: 250 } },
  golden_feathers: [
    { name: 'elem_wind', opts: { rate: 1.2, volume: 0.5, delay: 0, category: null, dedupe: 250 } },
    { name: 'gold_gain', opts: { rate: 1.4, volume: 0.6, delay: 350, category: null, dedupe: 250 } },
  ],
  golden_scale:            { name: 'elem_holy', opts: { rate: 0.9, volume: 0.8, delay: 700, category: null, dedupe: 250 } },
  grave_worm_burrow:       { name: 'elem_dark', opts: { rate: 0.7, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
  hand_of_death_strike: [
    { name: 'elem_dark', opts: { rate: 0.6, volume: 0.9, delay: 500, category: null, dedupe: 250 } },
    { name: 'critical_strike', opts: { rate: 0.8, volume: 0.9, delay: 790, category: null, dedupe: 250 } },
  ],
  ice_block_crash: [
    { name: 'elem_ice', opts: { rate: 0.8, volume: 0.9, delay: 150, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.7, delay: 280, category: null, dedupe: 250 } },
  ],
  icy_grave_strike: [
    { name: 'elem_ice', opts: { rate: 0.7, volume: 0.9, delay: 700, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.6, volume: 0.6, delay: 780, category: null, dedupe: 250 } },
  ],
  lightning_rain: [
    { name: 'elem_lightning', opts: { rate: 0.9, volume: 0.8, delay: 100, category: null, dedupe: 0 } },
    { name: 'elem_lightning', opts: { rate: 0.95, volume: 0.8, delay: 330, category: null, dedupe: 0 } },
    { name: 'elem_lightning', opts: { rate: 0.85, volume: 0.8, delay: 560, category: null, dedupe: 0 } },
  ],
  lure_beacon: [
    { name: 'elem_holy', opts: { rate: 1.1, volume: 0.8, delay: 100, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.6, delay: 1200, category: null, dedupe: 250 } },
  ],
  mammoth_stomp:           { name: 'heavy_impact', opts: { rate: 0.5, volume: 1.0, delay: 380, category: null, dedupe: 250 } },
  memory_wipe:             { name: 'negate', opts: { rate: 1.1, volume: 0.9, delay: 500, category: null, dedupe: 250 } },
  meteor_crash: [
    { name: 'heavy_impact', opts: { rate: 0.4, volume: 1.0, delay: 440, category: null, dedupe: 250 } },
    { name: 'elem_fire', opts: { rate: 0.7, volume: 0.8, delay: 450, category: null, dedupe: 250 } },
  ],
  pink_sky_puff: [
    { name: 'negate', opts: { rate: 1.3, volume: 0.8, delay: 100, category: null, dedupe: 250 } },
    { name: 'elem_wind', opts: { rate: 0.8, volume: 0.5, delay: 100, category: null, dedupe: 250 } },
  ],
  piranha_bites: [
    { name: 'slash', opts: { rate: 1.3, volume: 0.55, delay: 250, category: null, dedupe: 0 } },
    { name: 'slash', opts: { rate: 1.35, volume: 0.55, delay: 380, category: null, dedupe: 0 } },
    { name: 'slash', opts: { rate: 1.25, volume: 0.55, delay: 500, category: null, dedupe: 0 } },
    { name: 'slash', opts: { rate: 1.4, volume: 0.55, delay: 620, category: null, dedupe: 0 } },
  ],
  poisoned_well:           { name: 'poison', opts: { rate: 1.0, volume: 1.0, delay: 300, category: null, dedupe: 250 } },
  // Wird CLIENTSEITIG gestartet (`onRainOfSporesActivated`, app-board.jsx) und spielt seinen Klang (`elem_water`) dort selbst.
  rain_of_spores_rain:     null,
  ruestkammer_tor:         { name: 'ddg_manifest', opts: { rate: 0.7, volume: 0.8, delay: 150, category: null, dedupe: 250 } },
  sand_burst:              { name: 'elem_wind', opts: { rate: 1.1, volume: 0.8, delay: 200, category: null, dedupe: 250 } },
  shield_bubble:           { name: 'buff', opts: { rate: 1.5, volume: 0.8, delay: 100, category: null, dedupe: 250 } },
  silence_seal:            { name: 'negate', opts: { rate: 0.9, volume: 0.9, delay: 100, category: null, dedupe: 250 } },
  snake_bite: [
    { name: 'slash', opts: { rate: 0.85, volume: 1.0, delay: 330, category: null, dedupe: 250 } },
    { name: 'poison', opts: { rate: 1.2, volume: 0.5, delay: 380, category: null, dedupe: 250 } },
  ],
  spectral_armor:          { name: 'buff', opts: { rate: 0.8, volume: 0.9, delay: 120, category: null, dedupe: 250 } },
  spiked_club_smash:       { name: 'heavy_impact', opts: { rate: 0.75, volume: 1.0, delay: 380, category: null, dedupe: 250 } },
  stun_strike: [
    { name: 'critical_strike', opts: { rate: 1.0, volume: 1.0, delay: 330, category: null, dedupe: 250 } },
    { name: 'elem_lightning', opts: { rate: 1.3, volume: 0.5, delay: 340, category: null, dedupe: 250 } },
  ],
  styx_gate_revival: [
    { name: 'elem_dark', opts: { rate: 0.6, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
    { name: 'revive', opts: { rate: 0.75, volume: 0.9, delay: 150, category: null, dedupe: 250 } },
  ],
  super_aura:              { name: 'buff', opts: { rate: 0.6, volume: 0.9, delay: 0, category: null, dedupe: 250 } },
  super_saiyan_aura: [
    { name: 'buff', opts: { rate: 0.7, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
    { name: 'status_remove', opts: { rate: 1.0, volume: 0.8, delay: 300, category: null, dedupe: 250 } },
  ],
  telekinese: [
    { name: 'elem_wind', opts: { rate: 0.8, volume: 0.7, delay: 100, category: null, dedupe: 250 } },
    { name: 'reveal', opts: { rate: 1.0, volume: 0.8, delay: 1700, category: null, dedupe: 250 } },
  ],
  thaw: [
    { name: 'elem_fire', opts: { rate: 1.2, volume: 0.6, delay: 50, category: null, dedupe: 250 } },
    { name: 'status_remove', opts: { rate: 1.1, volume: 0.8, delay: 250, category: null, dedupe: 250 } },
  ],
  todesgabe_erweckung:     { name: 'revive', opts: { rate: 0.8, volume: 0.9, category: null, dedupe: 250 } },
  torchure: [
    { name: 'elem_dark', opts: { rate: 0.7, volume: 0.8, delay: 150, category: null, dedupe: 250 } },
    { name: 'poison', opts: { rate: 1.0, volume: 0.8, delay: 1100, category: null, dedupe: 250 } },
  ],
  water_wave: [
    { name: 'elem_water', opts: { rate: 0.85, volume: 0.9, delay: 80, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.6, delay: 330, category: null, dedupe: 250 } },
  ],
  weird_doll_grow: [
    { name: 'elem_dark', opts: { rate: 1.2, volume: 0.6, delay: 100, category: null, dedupe: 250 } },
    { name: 'discard', opts: { rate: 0.9, volume: 0.7, delay: 600, category: null, dedupe: 250 } },
  ],
  // ── Karten-Bilder mit EIGENEM Socket-Handler (kein `play_zone_animation`): der Handler ruft `playSFXForZoneAnim('ev_…')`.
  //    Gold-Bilder (`play_gold_coins`) klingen ueber den Log (`gold_gain`), der Muenzflug des Diebstahls (`gold_steal_burst`) ueber `ev_gold_steal_burst`, Fluege ueber ihre Stapel-
  //    und Platzierungsklaenge, Zahlen-Floater und reine Anzeigen bleiben stumm.
  // ★ Gold-Diebstahl (`gold_steal_burst`, Mimic & jeder andere Goldraub; Als Befund 10.10.: „fehlt ein Sound für das von A nach B fliegende Gold"):
  //   zwei Muenzklaenge zum FLUG — beim Abheben und bei der Landung. `category: null`: kein Effekt-Klang, der von einem gleichzeitigen Biss/Schlag
  //   verschluckt wird. Der Log-Klang (`gold_steal`/`gold_gain`) schweigt kurz danach (`_goldStealSfxAt`), damit nichts doppelt klingt.
  ev_gold_steal_burst: [
    { name: 'gold_gain', opts: { rate: 1.25, volume: 0.8, delay: 0, category: null, dedupe: 0 } },
    { name: 'gold_gain', opts: { rate: 1.0, volume: 0.65, delay: 520, category: null, dedupe: 0 } },
  ],
  // ★ Betrayal (25.10., Welle 78; `betrayal_coins`, Münzen von deiner Gold-Anzeige über die Kreatur zur Gold-Anzeige des Empfängers): ein Münzklang je Abflug (alle 130 ms)
  //   und einer je Landung (Abflug + 960 ms) — die Zeiten decken sich mit `betrayal.js` (STEP_MS 130, LEG_MS 360, DWELL_MS 100). `category: null`: kein Verschlucken durch den Effektklang.
  ev_betrayal_coins: [
    ...[0, 1, 2, 3, 4].map(i => ({ name: 'gold_gain', opts: { rate: 1.3 - i * 0.04, volume: 0.6, delay: i * 130, category: null, dedupe: 0 } })),
    ...[0, 1, 2, 3, 4].map(i => ({ name: 'gold_gain', opts: { rate: 0.95 + i * 0.05, volume: 0.55, delay: 820 + i * 130, category: null, dedupe: 0 } })),
  ],
  // Willy: Klee, Regenbogen, Muenzen um den Helden
  ev_willy_leprechaun: [
    { name: 'buff', opts: { rate: 1.4, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
    { name: 'gold_gain', opts: { rate: 1.2, volume: 0.6, delay: 200, category: null, dedupe: 250 } },
  ],
  // Alleria: Spinnenfaden lenkt den Zauber um
  ev_alleria_spider_redirect: [
    { name: 'projectile', opts: { rate: 0.9, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
    { name: 'elem_biomancy', opts: { rate: 1.1, volume: 0.6, delay: 250, category: null, dedupe: 250 } },
  ],
  // Kartenwurf (25.10., `play_card_throw`): Ultimate Destroyer Punch wirft die Creature auf den Helden (Aufschlag nach ~760 ms) / Crash Landing lässt die Ausrüstung in die Ablage stürzen (~860 ms).
  ev_card_throw: [
    { name: 'elem_wind',    opts: { rate: 1.1, volume: 0.6, delay: 1, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.7, volume: 0.8, delay: 760, category: null, dedupe: 0 } },
  ],
  ev_card_crash: [
    { name: 'debuff',       opts: { rate: 1.4, volume: 0.4, delay: 1, category: null, dedupe: 0 } },
    { name: 'elem_wind',    opts: { rate: 0.9, volume: 0.5, delay: 220, category: null, dedupe: 0 } },
    { name: 'heavy_impact', opts: { rate: 0.9, volume: 0.6, delay: 860, category: null, dedupe: 0 } },
    { name: 'discard',      opts: { rate: 0.8, volume: 0.6, delay: 880, category: null, dedupe: 0 } },
  ],
  // Fake Legendary Sword (25.10.): die Karte reißt, zerspringt in Splitter, die klirrend davonfliegen.
  ev_card_shatter: [
    { name: 'debuff',          opts: { rate: 1.6, volume: 0.35, delay: 1, category: null, dedupe: 0 } },
    { name: 'critical_strike', opts: { rate: 1.2, volume: 0.6, delay: 330, category: null, dedupe: 0 } },
    { name: 'ping',            opts: { rate: 2.6, volume: 0.3, delay: 340, category: null, dedupe: 0 } },
    { name: 'ping',            opts: { rate: 3.1, volume: 0.25, delay: 400, category: null, dedupe: 0 } },
    { name: 'ping',            opts: { rate: 2.2, volume: 0.25, delay: 470, category: null, dedupe: 0 } },
    { name: 'discard',         opts: { rate: 0.8, volume: 0.5, delay: 900, category: null, dedupe: 0 } },
  ],
  // Pusher schleudert die Karte nach oben
  ev_pusher_fling: [
    { name: 'elem_wind', opts: { rate: 1.0, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.6, delay: 60, category: null, dedupe: 250 } },
  ],
  // Baihu: Versteinerung
  ev_baihu_petrify: [
    { name: 'heavy_impact', opts: { rate: 0.55, volume: 0.85, delay: 120, category: null, dedupe: 250 } },
  ],
  // Cardinal Beasts: die vier Tiere umkreisen die Mitte
  ev_cardinal_beast_win: [
    { name: 'ascension', opts: { rate: 1.0, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
  ],
  // Cooldin formt das Feld um
  ev_cooldin_terraform: [
    { name: 'heavy_impact', opts: { rate: 0.5, volume: 0.9, delay: 0, category: null, dedupe: 250 } },
    { name: 'ddg_manifest', opts: { rate: 0.8, volume: 0.7, delay: 150, category: null, dedupe: 250 } },
  ],
  // Big Gwen: die Uhr schlaegt
  ev_big_gwen_clock: [
    { name: 'doom_tick', opts: { rate: 1.0, volume: 1.4, delay: 0, category: null, dedupe: 250 } },
    { name: 'doom_tick', opts: { rate: 0.9, volume: 1.4, delay: 500, category: null, dedupe: 250 } },
    { name: 'ability_activate', opts: { rate: 0.7, volume: 0.7, delay: 900, category: null, dedupe: 250 } },
  ],
  // Tempeste: Regen beginnt
  ev_tempeste_rain_start: [
    { name: 'elem_water', opts: { rate: 1.3, volume: 0.45, delay: 0, category: null, dedupe: 250 } },
  ],
  // Smug Coin rettet den Helden (Münzregen, `smug_coin_rain`): Münzklang zum Start, Rettungs-Ton beim Einschlag der ersten Welle (280 ms), klimpernde Landungen bis ~900 ms.
  smug_coin_rain: [
    { name: 'gold_gain', opts: { rate: 1.5, volume: 0.7, delay: 1, category: null, dedupe: 0 } },
    { name: 'buff',      opts: { rate: 1.3, volume: 0.65, delay: 280, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.6, volume: 0.22, delay: 330, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 3.0, volume: 0.18, delay: 520, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 2.8, volume: 0.18, delay: 720, category: null, dedupe: 0 } },
    { name: 'ping',      opts: { rate: 3.2, volume: 0.15, delay: 900, category: null, dedupe: 0 } },
  ],
  // Gathering Storm (rote Sturmblitze): Donner beim Aufzug der Wolke, je Einschlag `elem_lightning` (tiefer = bedrohlicher), Nachgrollen.
  // Mehrere Ziele zugleich → gleiche Zeitpunkte; dedupe faltet sie zu EINEM Klang je Einschlag zusammen.
  gathering_storm_bolt: [
    { name: 'weather_thunder', opts: { rate: 1.15, volume: 0.55, delay: 1, category: null, dedupe: 200 } },
    { name: 'elem_lightning',  opts: { rate: 0.85, volume: 0.8, delay: 110, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.95, volume: 0.75, delay: 230, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.8, volume: 0.8, delay: 350, category: null, dedupe: 60 } },
    { name: 'heavy_impact',    opts: { rate: 1.3, volume: 0.35, delay: 360, category: null, dedupe: 120 } },
  ],
  // … verdoppelt durch The White Eye: tiefer, lauter, das Auge öffnet sich (dunkles Anschwellen), sechs Einschläge, Hauptblitz mit schwerem Aufprall und langem Grollen.
  gathering_storm_bolt_eye: [
    { name: 'weather_thunder', opts: { rate: 0.8, volume: 0.8, delay: 1, category: null, dedupe: 200 } },
    { name: 'elem_dark',       opts: { rate: 0.7, volume: 0.6, delay: 140, category: null, dedupe: 200 } },
    { name: 'elem_lightning',  opts: { rate: 0.8, volume: 0.75, delay: 220, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.9, volume: 0.7, delay: 305, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.75, volume: 0.75, delay: 390, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.95, volume: 0.7, delay: 475, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.7, volume: 0.8, delay: 560, category: null, dedupe: 60 } },
    { name: 'elem_lightning',  opts: { rate: 0.6, volume: 1.0, delay: 640, category: null, dedupe: 60 } },
    { name: 'heavy_impact',    opts: { rate: 0.8, volume: 0.7, delay: 650, category: null, dedupe: 120 } },
    { name: 'weather_thunder', opts: { rate: 0.6, volume: 0.6, delay: 720, category: null, dedupe: 200 } },
  ],
  // Tears of Creation: Traenen fliegen zu den Zielen
  ev_tears_of_creation: [
    { name: 'elem_water', opts: { rate: 1.4, volume: 0.5, delay: 0, category: null, dedupe: 250 } },
    { name: 'buff', opts: { rate: 1.2, volume: 0.7, delay: 700, category: null, dedupe: 250 } },
  ],
  // Handkarten wandern zum Dieb
  ev_hand_steal: [
    { name: 'draw', opts: { rate: 0.8, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
  ],
  // Die Kreatur verschwindet unter dem Mantel
  ev_cloak_vanish: [
    { name: 'elem_wind', opts: { rate: 1.3, volume: 0.7, delay: 0, category: null, dedupe: 250 } },
  ],
  // Venom Infusion: Totenkopf ueber dem Helden
  ev_skull_burst: [
    { name: 'poison', opts: { rate: 0.8, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
    { name: 'elem_dark', opts: { rate: 0.9, volume: 0.5, delay: 100, category: null, dedupe: 250 } },
  ],
  // Guardian Angel steigt herab
  ev_guardian_angel: [
    { name: 'elem_holy', opts: { rate: 1.0, volume: 0.9, delay: 0, category: null, dedupe: 250 } },
    { name: 'buff', opts: { rate: 1.2, volume: 0.6, delay: 300, category: null, dedupe: 250 } },
  ],
  // Shard of Chaos: Bildschirmstoerung
  ev_chaos_screen: [
    { name: 'elem_lightning', opts: { rate: 0.6, volume: 0.8, delay: 0, category: null, dedupe: 250 } },
    { name: 'elem_dark', opts: { rate: 0.7, volume: 0.8, delay: 50, category: null, dedupe: 250 } },
  ],
  // Brackle: das Katapult feuert (der Einschlag klingt ueber `explosion`)
  ev_catapult_fire: [
    { name: 'projectile', opts: { rate: 0.7, volume: 0.9, delay: 0, category: null, dedupe: 250 } },
    { name: 'heavy_impact', opts: { rate: 0.8, volume: 0.5, delay: 60, category: null, dedupe: 250 } },
  ],
  deepsea_idol_negate:     { name: 'negate', opts: { rate: 0.8 } },
  // Beschwoerungs- / Verwandlungsauftritte
  coolness_summon:         { name: 'summon', opts: { rate: 1.1 } },
  shadow_summon:           { name: 'elem_dark', opts: { rate: 1.1, volume: 0.7 } },
  spider_summon:           { name: 'summon', opts: { rate: 0.85 } },
  bomblebee_blast:         { name: 'elem_fire', opts: { rate: 1.2, delay: 80 } },
  bomblebee_dive:          { name: 'elem_wind', opts: { rate: 1.3 } },
  bomblebee_cluster:       { name: 'summon', opts: { rate: 1.3, volume: 0.7 } },
  wind:                    { name: 'elem_wind' },
  escape_dodge:            { name: 'elem_wind', opts: { rate: 1.5, volume: 0.6 } },
  escape_dodge_rueck:      { name: 'elem_wind', opts: { rate: 1.2, volume: 0.5 } },   // Rückkehr des Helden auf seinen Platz (app-fx-72: Ausweichen), etwas tiefer als der Absprung
  monkee_shield:           { name: 'buff', opts: { rate: 0.7 } },
  club_bash:               { name: 'heavy_impact', opts: { rate: 1.1, delay: 100 } },
  // Dekoration — bewusst leise
  mini_hearts:             { name: 'heal', opts: { rate: 1.4, volume: 0.4 } },
  beer_bubbles:            { name: 'elem_water', opts: { rate: 1.5, volume: 0.35 } },
  unwanted_audience_zzz:   { name: 'debuff', opts: { rate: 0.6, volume: 0.45 } },
  johanna_cleanse:         { name: 'status_remove' },
  idej_projection_absorb:  { name: 'elem_holy', opts: { rate: 0.8, volume: 0.6 } },
  annoying_cats:           { name: 'ui_error', opts: { rate: 0.9, volume: 0.5 } },
  loyalty_birds:           { name: 'reveal', opts: { rate: 1.2, volume: 0.6 } },
  knowledge_sparkle:       { name: 'reveal', opts: { rate: 1.4, volume: 0.6 } },
  // ── Puppets (v706, Als Befund: Tausch-Klaenge zu leise/subtil) ──
  // Jedes Token bekommt beim Tausch (Tri Fecta ↔ Tri Ad) seinen EIGENEN
  // Klang, alle mit voller Lautstaerke; das Bild ist die Alias-Animation
  // aus ANIM_REGISTRY (app-board). Ohne Kategorie, damit die sechs
  // Klaenge in 520-ms-Folge nicht vom Effekt-Dedupe verschluckt werden.
  puppet_swap_shishi:      { name: 'elem_fire',   opts: { rate: 0.95, volume: 1,   category: null } },
  puppet_swap_brammi:      { name: 'buff',        opts: { rate: 1.1,  volume: 1,   category: null } },
  puppet_swap_vinny:       { name: 'elem_holy',   opts: { rate: 1.0,  volume: 1,   category: null } },
  puppet_swap_pavi:        { name: 'heal',        opts: { rate: 1.25, volume: 1,   category: null } },
  puppet_swap_saras:       { name: 'reveal',      opts: { rate: 1.15, volume: 1,   category: null } },
  puppet_swap_laki:        { name: 'gold_gain',   opts: { rate: 1.1,  volume: 1,   category: null } },
  // Auftakt des Formwechsels auf dem Helden.
  puppet_form_change:      { name: 'ascension',   opts: { rate: 1.0,  volume: 1,   category: null } },
  // Bleed (v712): Schaden-Puls / Status-Erhalt.
  // v715 (Al): der Bleed-Schaden war zu leise — heavy_impact (dumpfer,
  // lauter Aufschlag) statt des allgemeinen Trefferklangs, ohne
  // Kategorie-Dedupe, damit er nicht vom Angriffs-Klang verschluckt wird.
  bleed_tick:              { name: 'heavy_impact',    opts: { rate: 0.85, volume: 1,   category: null } },
  bleed_apply:             { name: 'damage',          opts: { rate: 0.7,  volume: 1,   category: null } },
  blood_splatter:          { name: 'damage',          opts: { rate: 0.7,  volume: 1,   category: null } },
  bloody_cut:              { name: 'slash',           opts: { rate: 0.7,  volume: 1 } },
  // Laki legt Luck Counter (Al: lauter, klarer als der stumme gold_sparkle).
  puppet_luck:             { name: 'gold_gain',   opts: { rate: 1.2,  volume: 1 } },
  // Waflav bekommt Evolution Counter (Bild: gold_sparkle-Alias). Ohne
  // Kategorie, damit der Klang nicht vom Zauber-/Effekt-Klang der
  // Karte verschluckt wird, die die Counter legt.
  evolution_counter: [
    { name: 'buff',   opts: { rate: 1.2, volume: 1,   category: null } },
    { name: 'reveal', opts: { rate: 1.5, volume: 0.6, delay: 90, category: null, dedupe: 0 } },
  ],
  // Vinny legt Preserve Counter.
  puppet_preserve:         { name: 'elem_holy',   opts: { rate: 1.1,  volume: 0.9 } },
};

// Zone-animation sounds represent "the signature of the spell/attack/
// creature effect" and therefore belong in the 'effect' category — one
// attack = one effect sound. Individual entries can override the category
// (set to null) if their animation is a purely decorative overlay that
// should layer with another cue.
const ZONE_ANIM_NONEFFECT = new Set([
  // Self-contained non-attack visuals that can layer with another cue.
  //
  // `magic_hammer` (Magic Hammer, Hammer Skeleton, Heavy Hit) ist der
  // Sonderfall, fuer den es diese Liste gibt: der Aufprall-Thud ist
  // NICHT der Cast-Klang, sondern ein zweiter, spaeterer Schlag ~440ms
  // danach — der Moment, in dem der Hammerkopf aufsetzt. Ohne den
  // Eintrag hier hat `spell_cast` (aus dem `spell_played`-Log, das
  // beim Bestaetigen des Ziels feuert) den 'effect'-Slot schon
  // belegt und der Thud fiel komplett aus; der erste Klang NACH dem
  // sichtbaren Aufprall war dann der `damage`-Cue bei ~900ms.
  'magic_hammer',
  'heavy_hit_smash',
  'hammer_skeleton_smash',
  'hammer_throw',   // Abwurf-Klang + Aufprall liegen ~0,5 s auseinander (wie die Hammer-Animationen)
  'ox_headbutt',    // gestaffelte Lagen über 2 s (Absprung, Kontakt, Landung): jede trägt ihren Klang, keine Sammel-Sperre
  'venom_strike',   // gestaffelte Lagen über 1 s (Biss, Gift-Adern): jede trägt ihren Klang, keine Sammel-Sperre
  'tiger_kick',     // gestaffelte Lagen über 0,7 s (Tritt, Krallen, Brüllen, Sterne): jede trägt ihren Klang, keine Sammel-Sperre
  'tiger_blood',    // Blut-Spritzer bei der Heilung (Spritzer, Strahl, Schluck): gestaffelte Lagen, keine Sammel-Sperre
  // v1422 (Als Befund 25.9.: „den Sound hoere ich im Spiel nicht"): der
  // Doom-Tick kommt fast immer im selben Augenblick wie andere Effekt-
  // Klaenge (Rundenende, Besiegung) und wurde von der 'effect'-Sperre
  // (400 ms, ein Klang pro Wirkung) verschluckt. Er ist eine eigene
  // Rueckmeldung und darf sich darueberlegen.
  'doom_counter',
  // Als Befund 10.10. („Beim Beschwoeren fehlt noch ein Sound"): das Opfer-Messer
  // ist der PREIS einer Beschwoerung, nicht ihr Cast-Klang. Der Schlag (`slash`,
  // ~460 ms nach dem Ereignis) belegte den 'effect'-Slot, und das `creature_summoned`-
  // Log der Creature kam kurz danach (Blue-Ice Dragon: nach dem letzten Opfer, ~100 ms) —
  // das Erscheinen in der Zone blieb stumm. Jede Beschwoerung mit Opfer war betroffen.
  // Jetzt legen sich Schlag und Beschwoerungs-Klang uebereinander.
  'knife_sacrifice',
]);

// Vorlauf zwischen dem `play_zone_animation`-Ereignis und dem Start der
// Animation: `onZoneAnim` mountet sie ueber ein setTimeout, damit das DOM
// nach dem Zustands-Sync die richtigen Positionen liefert. Die Delays in
// ZONE_ANIM_SFX sind animationsrelativ ("wann trifft der Hammer im
// Keyframe"), also muss dieser Vorlauf hier draufgerechnet werden.
// app-board.jsx liest dieselbe Konstante fuer sein setTimeout — sonst
// laufen Bild und Ton wieder auseinander.
const ZONE_ANIM_MOUNT_DELAY_MS = 100;
window.ZONE_ANIM_MOUNT_DELAY_MS = ZONE_ANIM_MOUNT_DELAY_MS;

function playSFXForZoneAnim(type, payload = {}) {
  if (!type) return;
  if (!(type in ZONE_ANIM_SFX)) return;
  let entry = ZONE_ANIM_SFX[type];
  // ★★ v1176: Ein Eintrag darf eine FUNKTION sein und die Nutzlast der
  // Animation lesen — so richtet sich der Klang nach der Wucht
  // (`power`), statt fuer jede Groesse gleich zu klingen.
  if (typeof entry === 'function') {
    try { entry = entry(payload || {}); }
    catch (err) { console.error('[ZONE_ANIM_SFX]', type, err.message); return; }
  }
  if (!entry) return;
  // v702: ein Eintrag darf auch eine SEQUENZ sein (Array von
  // {name, opts}) — fuer Animationen, die ueber ihre Laufzeit mehrere
  // Klaenge brauchen (Rolling Boulder: Poltern + Aufprall). Jeder
  // Teil folgt denselben Regeln wie ein Einzeleintrag.
  const teile = Array.isArray(entry) ? entry : [entry];
  for (const teil of teile) {
    if (!teil?.name) continue;
    const opts = { ...(teil.opts || {}) };
    if (opts.category === undefined && !ZONE_ANIM_NONEFFECT.has(type)) {
      opts.category = 'effect';
    }
    // Nur animationsrelative Delays werden verschoben. Eintraege ohne
    // `delay` sind Cast-Klaenge und sollen bewusst sofort mit dem
    // Ereignis kommen, nicht erst mit dem Animationsstart.
    if (opts.delay > 0) opts.delay += ZONE_ANIM_MOUNT_DELAY_MS;
    playSFX(teil.name, opts);
  }
}

window.playSFXForZoneAnim = playSFXForZoneAnim;

// Etiketten, die einen ABBRUCH bedeuten (Cancel-Klang statt Klick-Klang).
// Fuehrende Symbole („✕ ", „← ", „↩ ") werden ignoriert; ein reines
// Schliess-Symbol („×", „✕", „✖", „x") zaehlt ebenfalls.
function ppIstAbbruchEtikett(label) {
  const t = String(label || '').trim().toLowerCase();
  if (!t) return false;
  if (['×', '✕', '✖', '✗', 'x'].includes(t)) return true;
  const sauber = t.replace(/^[^\p{L}\p{N}]+/u, '');
  return /^(cancel|close|back|abort|dismiss|never ?mind|abbrechen|schlie(ß|ss)en|zur(ü|u)ck|no)(?![\p{L}\p{N}])/u.test(sauber);
}
window.ppIstAbbruchEtikett = ppIstAbbruchEtikett;

// ═══════════════════════════════════════════
//  GLOBAL UI SFX LISTENERS
//  Delegated listeners save us wiring hundreds of onClick handlers.
// ═══════════════════════════════════════════
if (typeof document !== 'undefined') {
  // Any button / [role=button] click → ui_click.
  // Suppress inside the volume control so adjusting volume stays silent.
  // Capture phase: the handler runs before child handlers on the way DOWN
  // the tree, so any onClick higher up that calls e.stopPropagation()
  // (modal wrappers, etc.) can't block this cue from firing.
  document.addEventListener('click', (e) => {
    // `.tab` mit aufgenommen (Als Befund 17.8.: „Zwischen Log In und Sign
    // Up hin und her zu klicken, macht noch kein Geraeusch"). Reiter sind
    // `<div>`s ohne Rolle und fielen deshalb durch — dasselbe gilt fuer
    // jeden kuenftigen Reiter, nicht nur fuer die beiden im Login.
    // `[role="switch"]`: die Schalter im Profil (`ProfilSchalter`) sind <div>s mit dieser Rolle und waren stumm. Gesperrte Schalter klingen als Fehler.
    const btn = e.target.closest('button, [role="button"], [role="switch"], .tab');
    if (!btn) return;
    if (btn.closest('.volume-control, .volume-slider-popup')) return;
    if (btn.getAttribute('role') === 'switch' && btn.getAttribute('aria-disabled') === 'true') { playSFX('ui_error', { dedupe: 250 }); return; }
    // Don't double-fire on buttons that have data-sfx="none".
    if (btn.dataset && btn.dataset.sfx === 'none') return;
    // Cancel-style buttons get ui_cancel instead of ui_click.
    const label = (btn.textContent || '').trim().toLowerCase();
    // ★ Als Befund 29.9. (Golden Apple: Abbrechen blieb ohne Cancel-Klang):
    // die alte Pruefung verlangte das GANZE Etikett gleich „cancel" — „Cancel
    // (Esc)", „✕ Cancel", „← Back", „✕ CANCEL" (fast alle Zielwahl- und
    // Abfrage-Leisten) fielen durch und klangen wie ein normaler Klick.
    // Jetzt zaehlt der ANFANG des Etiketts ohne fuehrende Symbole.
    const isCancel = btn.dataset?.sfx === 'cancel'
      || btn.classList.contains('btn-cancel')
      || btn.classList.contains('cancel-btn')
      || ppIstAbbruchEtikett(label);
    // ui_click uses its intrinsic (SFX_VOLUME_OVERRIDES) for a uniform level.
    // ui_cancel: Pegel 1,0 (Als Befund 29.9.: bei 0,4 kam er mit dem globalen
    // Daempfer 0,33 nur auf ~13 % heraus — leiser als der Klick). 1,0 = ~33 %,
    // Hoehe von `placement`.
    // Caller-side dedupe values stay shorter than the global auto-
    // dedupe so explicit per-callsite tightening still works (e.g.
    // batch-draw chimes still pass their own 40-80ms window). The
    // auto-dedupe kicks in for any callsite that DOESN'T pass an
    // explicit `dedupe` (most of the cancel-handler call sites).
    if (isCancel) playSFX('ui_cancel', { dedupe: 250, volume: 1.0 });
    else playSFX('ui_click', { dedupe: 60 });
  }, { capture: true });

  // ── MENÜ PER KLICK NEBENAN SCHLIESSEN KLINGT (Als Befund: „Ein Submenü zu schließen, indem man irgendwo anders
  // hinklickt, erzeugt noch keinen Ton") ──
  // Der Schleier eines Fensters (`.modal-overlay`) ist selbst kein Knopf. Ein Klick direkt auf ihn schließt das Fenster
  // fast überall — zentral als Abbruch-Klang, `dedupe` fängt Stellen ab, die ihr `ui_cancel` schon selbst spielen.
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.classList || !t.classList.contains('modal-overlay')) return;
    playSFX('ui_cancel', { dedupe: 250, volume: 1.0 });
  }, { capture: true });

  // ── JEDE AUSWAHL AUF DEM BRETT KLINGT (Als Regel 2.10.: „jede Aktion des Spielers gibt einen Sound als Feedback") ──
  // Zonen und Helden, die gerade als Wahl leuchten (Klick-Beschwoerung, Zielwahl, Zonenwahl, Anlegen, Tausch, aktivierbare
  // Effekte …), tragen bekannte Markierungs-Klassen. Ein Klick darauf klingt zentral wie ein Klick — nicht an jedem der
  // Dutzend Handler einzeln (dort fehlte er z. B. bei Stowaways Ziel-Held/-Zone). `dedupe` faengt die Handler ab, die
  // schon selbst `ui_click` spielen; anders benannte Klaenge (Aktivierung) laufen unberuehrt daneben.
  const WAHL_ZONE = '.board-zone-play-target, .zone-drag-valid, .zone-pick-target, .potion-target-valid, .chain-pick-valid, '
    + '.zone-bounce-place-target, .zone-provider-highlight, .zone-skates-dest, .zone-slippery-dest, .attach-pick-target, '
    + '.zone-creature-activatable, .zone-equip-activatable, .zone-ability-activatable, .zone-hero-effect-active';
  document.addEventListener('click', (e) => {
    const z = e.target.closest && e.target.closest('.board-zone');
    if (!z || !z.matches(WAHL_ZONE)) return;
    if (e.target.closest('button, [role="button"], .tab')) return;   // Knoepfe klingen ueber den Knopf-Listener
    playSFX('ui_click', { dedupe: 120 });
  }, { capture: true });

  // ── ESCAPE KLINGT IMMER (Als Regel 17.8.) ─────────────────────────
  // „Ein Menue/Submenue per Escape zu schliessen, sollte IMMER ein
  //  Geraeusch machen!"
  //
  // Bewusst ZENTRAL statt an den einzelnen Stellen: es gibt 23
  // Escape-Behandlungen in vier Dateien, und die meisten rufen
  // `stopImmediatePropagation()`. Ein Listener weiter hinten in der
  // Kette bekaeme davon gar nichts mehr mit — deshalb hier in der
  // CAPTURE-Phase und vor allen anderen registriert (app-shared laedt
  // als erstes). Damit klingt auch jedes Menue, das es heute noch
  // nicht gibt.
  //
  // Der Preis: Escape klingt auch dann, wenn gerade nichts offen ist.
  // Ob ein Handler wirklich etwas geschlossen hat, laesst sich von hier
  // aus nicht sehen — und Als Regel sagt ausdruecklich „immer".
  //
  // `dedupe` faengt die Stellen ab, die ihr `ui_cancel` schon selbst
  // spielen (Puzzle-Stapelansicht u.a.): derselbe Klang innerhalb des
  // Fensters wird verschluckt, es bleibt bei einem.
  //
  // ★★ AN `window`, NICHT AN `document` (Als Befund 17.8.: Gast-Menue,
  // Daily, Puzzles und How-to-Play blieben trotz allem stumm).
  // Capture laeuft von aussen nach innen: window → document → … → Ziel.
  // Die 39 bestehenden Behandlungen haengen an `window` und rufen
  // `stopImmediatePropagation()` — ein Listener an `document` ist damit
  // eine Ebene ZU TIEF und kommt nie dran. „Capture-Phase" allein
  // genuegt also nicht; es zaehlt, an welchem KNOTEN man haengt.
  // Unter mehreren Listenern am selben Knoten entscheidet dann die
  // Reihenfolge der Registrierung — und `app-shared` laedt als erstes.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat) return;
    playSFX('ui_cancel', { dedupe: 250, volume: 1.0 });
  }, true);

  // ── TIPPEN KLINGT (Als Vorgabe 17.8.) ─────────────────────────────
  // „Etwas in ein Textfeld einzugeben (Username, Password, Searchbars
  //  jeder Art usw.), sollte ein kleines Geraeusch machen."
  //
  // Am `keydown` des Feldes statt am `input`-Ereignis: so klingt auch
  // die Ruecktaste, und Einfuegen per Maus loest nicht einen einzigen
  // lauten Schlag fuer den ganzen Text aus.
  //
  // Nur Zeichen und Ruecktaste. Steuer- und Navigationstasten bleiben
  // still — Escape hat oben schon seinen eigenen Klang, und Tab oder
  // Pfeiltasten sind kein Tippen. Leise und kurz gedeckelt, sonst wird
  // schnelles Schreiben zum Maschinengewehr.
  document.addEventListener('keydown', (e) => {
    const el = e.target;
    if (!el || !el.matches || !el.matches('input, textarea, [contenteditable="true"]')) return;
    if (el.type === 'range' || el.type === 'checkbox' || el.type === 'radio') return;
    const tippt = e.key === 'Backspace' || (typeof e.key === 'string' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey);   // Autofill-keydown hat kein key
    if (!tippt) return;
    playSFX('ui_click', { dedupe: 35, volume: 0.22 });
  }, { capture: true });

  // ── DROPDOWNS UND SCHALTER (Als Befund 5.8.) ──────────────────────
  // Der Listener oben trifft nur `button` / `[role="button"]`. Ein
  // `<select>` ist keins von beidem, deshalb waren die Dropdowns im
  // Puzzle-Creator (und ueberall sonst) komplett stumm. Dasselbe gilt
  // fuer Checkboxen und Radios.
  //
  // Zwei Momente bekommen einen Klang, weil sich beide wie ein Klick
  // anfuehlen: das AUFKLAPPEN (mousedown) und das AUSWAEHLEN (change).
  // Beim Aufklappen mit kurzem Dedupe, damit Aufklappen + sofortiges
  // Auswaehlen nicht doppelt klackt.
  const _uiControlSfx = (el, opts) => {
    if (!el) return;
    if (el.closest('.volume-control, .volume-slider-popup')) return;
    if (el.dataset && el.dataset.sfx === 'none') return;
    playSFX('ui_click', opts);
  };
  document.addEventListener('mousedown', (e) => {
    const sel = e.target.closest('select');
    if (sel && !sel.disabled) _uiControlSfx(sel, { dedupe: 200 });
  }, { capture: true });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('select, input[type="checkbox"], input[type="radio"]');
    if (el && !el.disabled) _uiControlSfx(el, { dedupe: 60 });
  }, { capture: true });

  // Escape key → ui_cancel. Matches the auto-dedupe window so any
  // overlap with feature-screen Escape handlers (puzzle creator,
  // board, deck/pile viewers) collapses to a single chime per
  // physical Escape press, regardless of which handler reaches the
  // SFX first.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') playSFX('ui_cancel', { dedupe: 250 });
  });
}

// ── ESCAPE DEDUPE ──
// When an Escape handler updates React state, useEffect cleanup+re-setup
// races OS-level key-repeat: a second keydown lands on the re-registered
// handler with the new state and cascades (e.g. the first Escape closes a
// submenu, the second sees no submenu and opens Surrender). Registered
// in CAPTURE phase on window so it runs BEFORE every feature handler;
// calling stopImmediatePropagation() suppresses the ghost Escape entirely.
//
// Two suppression strategies, layered:
//
//   1. `e.repeat === true` — the browser tags every OS-repeat event
//      (the steady stream of keydowns the OS fires while a key stays
//      held). Suppressing those unconditionally means a held Escape
//      registers as exactly one event regardless of duration. Without
//      this, a half-second hold on Escape would toggle Give-Up open /
//      closed / open / closed / … as the menu's own state-update
//      causes the next repeat keydown to flip the wrong way.
//
//   2. Time-based 250ms window — defends against double-fire patterns
//      that DON'T set `e.repeat` (e.g. focus jumps, programmatic
//      KeyboardEvent dispatches from libraries, browsers without
//      `repeat` support). 250ms is comfortably longer than any OS
//      repeat cadence and shorter than a deliberate double-tap.
//
// Either trigger calls `stopImmediatePropagation()` so no other
// handler — capture, bubble, or the global SFX listener at L708 —
// sees the event. That collapses the cascade into a single ui_cancel
// chime.
(function installEscapeDedupe() {
  let lastAt = 0;
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (e.repeat) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    const now = Date.now();
    if (now - lastAt < 250) {
      e.stopImmediatePropagation();
      e.preventDefault();
      return;
    }
    lastAt = now;
  }, { capture: true });
})();

// ── CAPTURE-PHASE TOUCH PREVENTION ──
// This listener fires BEFORE React's event delegation and before the browser's
// compositor decides to scroll. Without this, React's delegated onTouchStart
// calls preventDefault() too late — the browser has already claimed the touch
// for native scrolling, which kills subsequent touchmove events.
// Elements with [data-touch-drag] opt in to this early prevention.
document.addEventListener('touchstart', function(e) {
  const drag = e.target.closest('[data-touch-drag]');
  if (drag && e.cancelable) {
    e.preventDefault();
  }
}, { capture: true, passive: false });

// Registers move+up listeners for BOTH mouse and touch, returns a cleanup function.
// onMove(x, y, rawEvent), onUp(x, y, rawEvent)
function addDragListeners(onMove, onUp) {
  const handleMouseMove = (e) => onMove(e.clientX, e.clientY, e);
  const handleMouseUp = (e) => { cleanup(); onUp(e.clientX, e.clientY, e); };
  const handleTouchMove = (e) => {
    if (e.cancelable) e.preventDefault(); // prevent scroll while dragging
    const t = e.touches[0];
    if (t) onMove(t.clientX, t.clientY, e);
  };
  const handleTouchEnd = (e) => {
    cleanup();
    const t = e.changedTouches[0];
    if (t) onUp(t.clientX, t.clientY, e);
    else onUp(0, 0, e);
  };
  const handleTouchCancel = (e) => { cleanup(); onUp(0, 0, e); };
  function cleanup() {
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('touchend', handleTouchEnd);
    window.removeEventListener('touchcancel', handleTouchCancel);
  }
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  window.addEventListener('touchmove', handleTouchMove, { passive: false });
  window.addEventListener('touchend', handleTouchEnd);
  window.addEventListener('touchcancel', handleTouchCancel);
  return cleanup;
}
window.addDragListeners = addDragListeners;

// ===== API HELPER =====
window.AUTH_TOKEN = null;

// ===== SPIELER-TRICHTER (anonyme Zaehler, siehe funnel.js) =====
// KEINE Besucher-ID, kein Cookie, nichts Eindeutiges. Nur zwei grobe Etiketten liegen in sessionStorage (Tab-Sitzung) und gehen als
// Header mit: Quelle (utm_source oder Referrer-Host) und Geraeteklasse (phone | tablet | desktop). Aus: ?nostats=1 (merkt sich der
// Browser als Einstellung, ?nostats=0 hebt auf), Do-Not-Track, Global Privacy Control. Dann geht nur `x-pp-off: 1` raus.
const ppFunnel = (() => {
  const OFF = 'pp_nostats';
  try { localStorage.removeItem('pp_vid'); } catch {}   // Rest aus einem frueheren Stand dieser Statistik (Besucher-ID): entfernen
  try { const q = new URLSearchParams(location.search).get('nostats'); if (q === '1') localStorage.setItem(OFF, '1'); else if (q === '0') localStorage.removeItem(OFF); } catch {}
  const off = () => { try { if (localStorage.getItem(OFF) === '1') return true; } catch {} return navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true; };
  const label = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24);
  const labels = () => {
    try {
      let src = sessionStorage.getItem('pp_src'), dev = sessionStorage.getItem('pp_dev');
      if (src === null || dev === null) {
        const q = new URLSearchParams(location.search); let ref = '';
        try { const h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; ref = h && h !== location.hostname ? h : ''; } catch {}
        src = label(q.get('utm_source')) || label(ref) || '(direkt)';
        const coarse = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, screen.height) <= 700;
        dev = coarse && small ? 'phone' : coarse ? 'tablet' : 'desktop';
        sessionStorage.setItem('pp_src', src); sessionStorage.setItem('pp_dev', dev);
      }
      return { src, dev };
    } catch { return { src: '(direkt)', dev: 'desktop' }; }
  };
  function headers() { if (off()) return { 'x-pp-off': '1' }; const l = labels(); return { 'x-pp-src': l.src, 'x-pp-dev': l.dev }; }
  function hit() {
    try {
      if (off() || sessionStorage.getItem('pp_hit')) return; sessionStorage.setItem('pp_hit', '1');
      const l = labels();
      fetch('/api/funnel/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ src: l.src, device: l.dev }), keepalive: true }).catch(() => {});
    } catch {}
  }
  return { headers, hit };
})();
window.ppFunnel = ppFunnel;
ppFunnel.hit();

// Laeuft das Spiel in einem iframe (z. B. eingebettet auf itch.io)? Dann sagt der Client es dem Server (Cookies muessen dort SameSite=None/Partitioned sein, server.js cookieOpts).
const PP_EINGEBETTET = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
window.PP_EINGEBETTET = PP_EINGEBETTET;
async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...ppFunnel.headers(), ...(PP_EINGEBETTET ? { 'x-pp-embedded': '1' } : {}) };
  if (window.AUTH_TOKEN) headers['x-auth-token'] = window.AUTH_TOKEN;
  // Sprache mitschicken, wo der Server E-Mails verschickt (Anmeldung, Code erneut senden, Passwort, E-Mail-Adresse): data/i18n, server.js normLang
  if (typeof opts.body === 'string' && window.PP_I18N && /^\/(auth\/|profile\/email\/request)/.test(path)) {
    try { const b = JSON.parse(opts.body); if (b && typeof b === 'object' && !Array.isArray(b) && b.lang === undefined) opts = { ...opts, body: JSON.stringify({ ...b, lang: window.PP_I18N.get() }) }; } catch (e) { /* kein JSON */ }
  }
  const res = await fetch('/api' + path, { ...opts, headers: { ...headers, ...opts.headers } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ===== SOCKET =====
const socket = io();
function emitSocket(event, data) { socket.emit(event, data); }

// ═══ RE-AUTH NACH WIEDERVERBINDUNG (v838) ═══════════════════════════════
// Al, 9.9.: „auf dem Handy passiert bei VS CPU gar nichts, und Attempt
// Puzzle bleibt bei ‚Loading Puzzles' — am PC funktioniert dieselbe
// Version". Beide Wege laufen ueber den Socket, und der Server prueft dort
// `if (!currentUser) return;` — STILL. `currentUser` entsteht nur durch
// `socket.emit('auth', token)`, und das schickte der Client genau EINMAL:
// nach dem Login bzw. dem Auto-Login. Verliert der Socket die Verbindung
// (Telefone tun das staendig: Bildschirm aus, App-Wechsel, Vollbild-
// wechsel, Netzwechsel, Browser-Drosselung im Hintergrund), baut
// socket.io still einen NEUEN Socket auf — serverseitig ohne
// `currentUser`. Jedes Ereignis danach versandete. Nach F5 ging es, weil
// der Auto-Login den neuen Socket authentifizierte.
//
// Jetzt: bei jeder Wiederverbindung wird das Token erneut gesendet. Der
// erste `connect` bleibt aussen vor — dort haengt die Anmeldung wie
// bisher am Login/Auto-Login (sein `emit` ist bis zum Verbinden gepuffert).
let _socketWarVerbunden = false;
socket.on('connect', () => {
  if (_socketWarVerbunden && window.AUTH_TOKEN) socket.emit('auth', window.AUTH_TOKEN);
  _socketWarVerbunden = true;
});

// ═══ UHR DES SPIELERS (31.10.-Skin) ═══════════════════════════════════════
// „Am 31.10. seiner eigenen Zeit (lokale PC-Uhr)“: nur der Browser kennt sie. Nach jeder
// (Re-)Authentifizierung, alle zehn Minuten und beim Zurueckkehren in den Tab melden wir
// Uhrzeit und Zeitzonen-Versatz; der Server rechnet daraus das lokale Datum des Spielers aus
// (siehe `noteClientClock` / `userLocalDate` in server.js).
function sendClientClock() {
  try { socket.emit('client_clock', { now: Date.now(), tz: new Date().getTimezoneOffset() }); } catch { /* nur Komfort */ }
}
socket.on('auth_ok', sendClientClock);
setInterval(() => { if (window.AUTH_TOKEN) sendClientClock(); }, 10 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && window.AUTH_TOKEN) sendClientClock(); });

// Handle session superseded by another tab
socket.on('superseded', ({ reason }) => {
  document.body.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#1a1a2e;color:#fff;font-family:sans-serif;text-align:center;padding:20px"><div><h2 style="color:#e92f38">⚠️ Session Taken Over</h2><p style="color:#a8a8a8;max-width:400px">${reason || 'This session was opened in another tab.'}</p><button onclick="location.reload()" style="margin-top:16px;padding:10px 24px;background:#4580f6;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:16px">Reload</button></div></div>`;
});

// ===== CARD DB =====
window.ALL_CARDS = [];          // every card from cards.json (for rule lookups)
window.CARDS_BY_NAME = {};      // name → card object (full DB, needed for deck validation)
window.AVAILABLE_CARDS = [];    // only cards with images in ./cards (shown in browser)
window.AVAILABLE_MAP = {};      // card name → image filename
window.CARD_TYPES = [];
window.SUBTYPES = [];
window.SPELL_SCHOOLS = [];
window.STARTING_ABILITIES = [];
window.ARCHETYPES = [];
window.SKINS_DB = {}; // cardName → [skinName, ...]
window.UNLOCKABLE_SKINS = new Set(); // Skins, die nur ueber Ereignisse frei werden (Server: /api/skins)

// ═══════════════════════════════════════════
//  HAND-LIMIT MODIFIER REGISTRY
//  Source of truth for any frontend code that needs to compute "how
//  many cards can this player have in hand given their current board".
//  The battle engine derives this from CardInstance counters directly
//  (cards/effects/_engine.js — handLimitReduction on support cards,
//  _shouldBypassHandLimit for bypasses). In the puzzle builder and
//  any other pre-battle UI, we don't have instances yet — just card
//  names on zones — so we mirror the engine's rules here.
//
//  Entry shape: { zone, delta, bypass? }
//    zone:   'support' | 'area'  — where the card lives
//    delta:  number that SHRINKS the hand cap per copy (positive = smaller
//            hand; negative = larger hand). Mirrors the engine's
//            handLimitReduction counter semantics exactly.
//    bypass: optional (state, side) → bool. If any entry on this player's
//            side returns true, the cap is lifted entirely. Used by Big
//            Gwen which requires at least one Pollution Token to activate.
//
//  When adding a future card that modifies the hand cap, add its entry
//  here and its effect module — keep them in sync.
// ═══════════════════════════════════════════
/**
 * ═══ AREA-LIMIT, CLIENTSEITIG (v1051) ════════════════════════════════
 * Spiegel des Engine-Vertrags `areaLimit` (siehe `_engine.js#
 * areaLimitFor`). Notwendig, weil der PUZZLE-EDITOR offline arbeitet:
 * er hat weder Engine noch Kartenskripte, muss beim Bauen eines Bretts
 * aber dieselbe Regel einhalten wie das Spiel.
 *
 * Gleiche Bauform wie `CARD_HAND_LIMIT_MODIFIERS` daneben — ein
 * Namens-Register. ★ Damit die Kopie nicht still auseinanderlaeuft,
 * vergleicht `scripts/checks/check-area-limits.js` sie bei jedem Lauf gegen die
 * `areaLimit`-Exporte der Kartenskripte.
 *
 * Im LIVE-Spiel wird das Register nicht gebraucht: dort schickt der
 * Server `areaLimits` mit.
 */
window.CARD_AREA_LIMITS = {
  'Spatial Crevice': 3,
};

/** Wie viele Areas darf diese Seite mit DIESER Zone halten? Grundwert 1. */
window.computeAreaLimit = function (areaZone) {
  let limit = 1;
  for (const cardName of (areaZone || [])) {
    const l = window.CARD_AREA_LIMITS[cardName];
    if (typeof l === 'number' && l > limit) limit = l;
  }
  return limit;
};

/**
 * Darf `cardName` auf diese Zone? Zwei Bedingungen, identisch zu
 * `_engine.js#canPlaceAnotherArea`: Platz unter dem Limit UND keine
 * zweite Kopie derselben Area („up to 3 DIFFERENT Areas").
 */
window.canPlaceAnotherArea = function (areaZone, cardName) {
  const zone = areaZone || [];
  if (zone.length >= window.computeAreaLimit(zone)) return false;
  if (cardName && zone.includes(cardName)) return false;
  return true;
};

window.CARD_HAND_LIMIT_MODIFIERS = {
  'Pollution Token': { zone: 'support', delta: 1 },
  'Royal Corgi':     { zone: 'support', delta: -3 },
  'The Great Clock Tower "Big Gwen"': {
    zone: 'area',
    delta: 0,
    // Big Gwen lifts the cap only while the owner controls at least one
    // Pollution Token on their support zones.
    bypass: (sideState) => {
      const zones = sideState?.supportZones || [];
      for (const heroSlot of zones) {
        for (const zone of (heroSlot || [])) {
          if ((zone || []).includes('Pollution Token')) return true;
        }
      }
      return false;
    },
  },
};

/**
 * Compute a player's effective max hand size from their board state.
 * Pre-battle equivalent of _engine.js enforceHandLimit — no instance
 * state (no statuses), so every card contributes its delta unconditionally
 * IF its attached hero slot is filled.
 *
 * @param {object} sideState - { heroes, supportZones }
 * @param {string[]} areaZone - array of Area card names on this side
 * @returns {number} effective max hand size (≥ 1)
 */
window.computeSupportHandLimit = function (sideState, areaZone) {
  const supportZones = sideState?.supportZones || [];
  const heroes = sideState?.heroes || [];

  // Bypass check (Big Gwen, future cards). Any `true` wins.
  for (const cardName of (areaZone || [])) {
    const entry = window.CARD_HAND_LIMIT_MODIFIERS[cardName];
    if (!entry || entry.zone !== 'area') continue;
    if (typeof entry.bypass === 'function' && entry.bypass(sideState)) {
      return Infinity; // No cap while bypass is active
    }
  }

  // Puzzle-builder convenience: while the side has ZERO Pollution Tokens on
  // its board, hand size is uncapped. The cap only matters as a constraint
  // the builder has to work around once Pollution starts accumulating, so
  // leaving it at 7 while there's no pollution in play is just noise.
  let pollutionCount = 0;
  for (let hi = 0; hi < supportZones.length; hi++) {
    if (!heroes[hi]) continue;
    const heroZones = supportZones[hi] || [];
    for (const zone of heroZones) {
      for (const cardName of (zone || [])) {
        if (cardName === 'Pollution Token') pollutionCount++;
      }
    }
  }
  if (pollutionCount === 0) return Infinity;

  let cap = 7;
  for (let hi = 0; hi < supportZones.length; hi++) {
    // Skip zones attached to an empty hero slot — those cards wouldn't
    // fire hooks (engine's isCardEffectActive returns false).
    if (!heroes[hi]) continue;
    const heroZones = supportZones[hi] || [];
    for (const zone of heroZones) {
      for (const cardName of (zone || [])) {
        const entry = window.CARD_HAND_LIMIT_MODIFIERS[cardName];
        if (entry && entry.zone === 'support') cap -= entry.delta;
      }
    }
  }
  return Math.max(1, cap);
};

// ── Background card-art preloader ─────────────────────────────────
// Card art is ~730 full-res PNGs; the first time each is needed (menu
// wall, deck builder, battlefield) it pops in slowly. This warms them
// all into the browser cache during idle time — low priority and low
// concurrency so it never competes with on-demand loads — and bows out
// on data-saver / 2G so the player never feels it. Combined with the
// long Cache-Control on /cards (server.js), warmed art also survives a
// full reload / re-login.
// Low-priority image warmer shared by the card-art and shop-asset preloaders.
// Pumps `urls` into the browser cache at low concurrency/priority during idle
// time, then invokes `onDone` once the whole queue has settled (each url has
// either loaded or errored). Combined with the long Cache-Control on /cards &
// /data (server.js), warmed images survive a full reload / re-login.
function _warmImageUrls(urls, onDone) {
  if (!urls.length) { if (onDone) onDone(); return; }
  const MAX_PARALLEL = 4;
  let i = 0, active = 0, settled = 0;
  const total = urls.length;
  const idle = window.requestIdleCallback || (cb => setTimeout(cb, 300));

  function pump() {
    while (active < MAX_PARALLEL && i < urls.length) {
      active++;
      const img = new Image();
      if ('fetchPriority' in img) img.fetchPriority = 'low';
      img.decoding = 'async';
      const next = () => {
        active--; settled++;
        if (settled >= total) { if (onDone) onDone(); return; }
        if (i < urls.length) idle(pump);
      };
      img.onload = next;
      img.onerror = next;
      img.src = urls[i++];
    }
  }
  idle(pump);
}

// Skip background warming on a metered / very slow connection so the player
// never feels it.
function _preloadDeferOnSlowConn() {
  const conn = navigator.connection;
  if (conn && (conn.saveData || /(^|[^0-9])2g$/.test(conn.effectiveType || ''))) return true;
  // v836: auf Telefonen (grober Zeiger, flaches Querformat) ebenfalls
  // nicht — ~730 Vollbilder plus Shop-Grafiken im Hintergrund zu laden
  // und zu dekodieren kostet auf einem Handy Bildrate und Datenvolumen,
  // waehrend der Spieler gerade das Menue benutzt. Dieselbe Schwelle wie
  // das Telefon-Layout in style.css.
  try {
    if (window.matchMedia && window.matchMedia('(pointer: coarse) and (max-height: 600px)').matches) return true;
  } catch {}
  return false;
}

let _cardArtPreloadStarted = false;
function preloadAllCardArt() {
  if (_cardArtPreloadStarted) return;
  _cardArtPreloadStarted = true;
  if (_preloadDeferOnSlowConn()) return;

  // Seit der dynamischen Kartenerzeugung (public/card-image-shim.js) gibt es keine ~1.200 Karten-PNGs mehr
  // aufzuwaermen: Rahmen, Schrift und der Kunst-Atlas liegen schon im Speicher, jede Karte entsteht beim
  // ersten Anzeigen. Es bleiben nur die Shop-Grafiken (Avatare, Huellen, Bretter).
  if (window.CardImageShim) { preloadShopAssets(); return; }

  const urls = [...new Set(
    Object.values(window.AVAILABLE_MAP || {}).map(f => '/cards/' + encodeURIComponent(f))
  )];
  // Once the card images are warm, chain the shop assets (skins, avatars,
  // sleeves, boards) so opening the Shop is instant instead of streaming in
  // over ~10s. Shop art waits for the card queue to drain first so it never
  // competes with the higher-priority card art.
  _warmImageUrls(urls, preloadShopAssets);
}
window.preloadAllCardArt = preloadAllCardArt;

// Warm the Shop's images in the background. Mirrors ShopScreen's exact URL
// construction from the public /api/shop/catalog so each warmed entry is a
// cache hit when the Shop renders. Runs once, after the card art is warm.
let _shopAssetsPreloadStarted = false;
function preloadShopAssets() {
  if (_shopAssetsPreloadStarted) return;
  _shopAssetsPreloadStarted = true;
  if (_preloadDeferOnSlowConn()) return;

  const fetchCatalog = window.api
    ? window.api('/shop/catalog')
    : fetch('/api/shop/catalog').then(r => r.json());
  fetchCatalog.then(cat => {
    if (!cat) return;
    const urls = [];
    // Skin-Karten entstehen wie alle Karten beim Anzeigen (card-image-shim.js) — nur ohne Shim als Datei aufwaermen
    if (!window.CardImageShim) for (const s of (cat.skins   || [])) urls.push('/cards/skins/'       + encodeURIComponent(s.skinName) + '.png');
    for (const a of (cat.avatars || [])) urls.push('/data/shop/avatars/' + encodeURIComponent(a.file));
    for (const s of (cat.sleeves || [])) urls.push('/data/shop/sleeves/' + encodeURIComponent(s.file));
    for (const b of (cat.boards  || [])) urls.push('/data/shop/boards/'  + encodeURIComponent(b.file));
    _warmImageUrls([...new Set(urls)]);
  }).catch(() => {});
}
window.preloadShopAssets = preloadShopAssets;

async function loadCardDB() {
  // Load full card database (needed for rule lookups on existing decks)
  const res = await fetch('/data/cards.json');
  const cards = await res.json();
  if (window.PP_I18N) { await window.PP_I18N.load(); window.PP_I18N.apply(cards); }
  // Mutate in-place so destructured references from other files stay valid
  window.ALL_CARDS.length = 0;
  window.ALL_CARDS.push(...cards.sort((a, b) => a.name.localeCompare(b.name)));
  for (const k of Object.keys(window.CARDS_BY_NAME)) delete window.CARDS_BY_NAME[k];
  window.ALL_CARDS.forEach(c => { window.CARDS_BY_NAME[c.name] = c; });

  // Load available cards (only those with images in ./cards)
  try {
    const avRes = await fetch('/api/cards/available');
    const avData = await avRes.json();
    for (const k of Object.keys(window.AVAILABLE_MAP)) delete window.AVAILABLE_MAP[k];
    Object.assign(window.AVAILABLE_MAP, avData.available || {});
  } catch {
    for (const k of Object.keys(window.AVAILABLE_MAP)) delete window.AVAILABLE_MAP[k];
  }

  // Filter to only available cards; build filter dropdowns from this subset
  const avSet = new Set(Object.keys(window.AVAILABLE_MAP));
  window.AVAILABLE_CARDS.length = 0;
  window.AVAILABLE_CARDS.push(...window.ALL_CARDS.filter(c => avSet.has(c.name)));

  const typesSet = new Set(), subSet = new Set(), ssSet = new Set(), saSet = new Set(), arSet = new Set();
  window.AVAILABLE_CARDS.forEach(c => {
    typesSet.add(c.cardType);
    if (c.subtype) subSet.add(c.subtype);
    if (c.spellSchool1) ssSet.add(c.spellSchool1);
    if (c.spellSchool2) ssSet.add(c.spellSchool2);
    // Ascended Heroes reuse the startingAbility fields to describe their
    // ascension bonus ("Any 2 Spells from your deck", "Fighting 3", etc.),
    // which aren't real starting abilities — exclude them from the filter.
    if (c.cardType !== 'Ascended Hero') {
      if (c.startingAbility1) saSet.add(c.startingAbility1);
      if (c.startingAbility2) saSet.add(c.startingAbility2);
    }
    if (c.archetype) arSet.add(c.archetype);
    if (c.archetype2) arSet.add(c.archetype2);   // zweiter Archetyp (Dragsparov: Chess + Dream Landers)
  });
  window.CARD_TYPES.length = 0; window.CARD_TYPES.push(...[...typesSet].sort());
  window.SUBTYPES.length = 0; window.SUBTYPES.push(...[...subSet].sort());
  window.SPELL_SCHOOLS.length = 0; window.SPELL_SCHOOLS.push(...[...ssSet].sort());
  window.STARTING_ABILITIES.length = 0; window.STARTING_ABILITIES.push(...[...saSet].sort());
  window.ARCHETYPES.length = 0; window.ARCHETYPES.push(...[...arSet].sort());

  // Load skins registry
  try {
    const skRes = await fetch('/api/skins');
    const skData = await skRes.json();
    for (const k of Object.keys(window.SKINS_DB)) delete window.SKINS_DB[k];
    Object.assign(window.SKINS_DB, skData.skins || {});
    window.UNLOCKABLE_SKINS = new Set(skData.unlockable || []);   // nicht im Shop; nur ueber Freischaltungen
  } catch {
    for (const k of Object.keys(window.SKINS_DB)) delete window.SKINS_DB[k];
  }

  // Now that AVAILABLE_MAP is populated, warm every card image into the
  // browser cache in the background once the app has had a moment to settle.
  setTimeout(preloadAllCardArt, 5000);
}

// ===== HELDEN-ANZEIGENAME (Titel abtrennen) =====
// Ausnahmen für Kartennamen, bei denen die Syntax-Regeln unten das
// Falsche liefern würden — jeder Eintrag ist eine bewusste Design-
// Entscheidung von Al, kein Workaround.
const HERO_NAME_OVERRIDES = {
  // Namen, die als GANZES der Eigenname sind (Wortspiele) — hier greift
  // Regel 3 sonst und schnitte den ersten Teil weg.
  'Mary Crestmas': 'Mary Crestmas',
  'Saint Nicolas': 'Saint Nicolas',
  'Santa Klaus': 'Santa Klaus',
  // Honorifikum vor dem Namen: Regel 1 nähme alles vor dem Komma. Bei
  // Crestina soll nur der Eigenname stehen (Als Ruling — Ziel ist ein
  // KURZES Label, das vollständig ins Namensfeld passt). "Lord Mithuru"
  // bleibt bewusst mit Honorifikum.
  'Fairy Queen Crestina, the Creation Fairy': 'Crestina',
  'True Fairy Crestina, the Primordial Goddess': 'Crestina',
};

/**
 * Extrahiert den reinen NAMEN eines Helden aus seinem Kartennamen —
 * für Stellen, an denen ein Held als Person auftritt (CPU-Gegner-Label)
 * statt als Karte. Zweck ist ein KURZES Label: der volle Kartenname
 * wird im Namensfeld sonst abgeschnitten.
 *
 * Als Syntax-Regeln (Titel steht uneinheitlich vorn oder hinten):
 *   1. "[Name], [Titel]"     → alles VOR dem ersten Komma
 *      "Maya, the Nature Fairy" → "Maya"
 *      "Luna Pele, the Flame Dancer" → "Luna Pele"   (mehrwortig)
 *      "Champion, the Stormbringer"  → "Champion"    (einwortig)
 *   2. "[Name] the [Titel]"  → alles VOR dem ersten " the "
 *      "Tarleinn the Traveler" → "Tarleinn"
 *      (Komma-loser Zwilling von Regel 1 — der Titel hängt hinten dran.)
 *   3. sonst "[Titel] [Name]" → das letzte Wort
 *      "Bomb Berserker Bartas" → "Bartas"
 *
 * Regel 3 deckt die 35 Karten ab, die WEDER Komma NOCH " the " haben —
 * sie fallen durch die beiden von Al genannten Regeln.
 *
 * Der Rückgabewert fällt defensiv auf den vollen Kartennamen zurück,
 * wenn die Extraktion leer ausginge.
 */
function heroDisplayName(fullName) {
  if (!fullName || typeof fullName !== 'string') return fullName || '';
  const name = fullName.trim();
  if (HERO_NAME_OVERRIDES[name]) return HERO_NAME_OVERRIDES[name];
  { const dn = window.PP_I18N && window.PP_I18N.get() === 'de' && window.CARDS_BY_NAME && window.CARDS_BY_NAME[name] && window.CARDS_BY_NAME[name].displayName;
    if (dn) { const c = dn.indexOf(','); return c > 0 ? dn.slice(0, c).trim() || dn : dn; } }
  // Regel 1 — Komma trennt Name von Titel.
  const comma = name.indexOf(',');
  if (comma > 0) return name.slice(0, comma).trim() || name;
  // Regel 2 — " the " trennt Name von nachgestelltem Titel.
  const viaThe = name.match(/^(.+?)\s+the\s+/i);
  if (viaThe) return viaThe[1].trim() || name;
  // Regel 3 — Titel vorn, Name am Ende (letztes Wort).
  const parts = name.split(/\s+/);
  return parts.length > 1 ? parts[parts.length - 1] : name;
}

// ★ v1443 (Als Vorgabe 26.9.): Starting-Ability-Filter (Deck-Builder,
// Puzzle-Creator). Jede gewaehlte Ability muss der Held in IRGENDEINER
// seiner beiden Zonen haben, die Reihenfolge ist egal. Wird dieselbe
// Ability zweimal gewaehlt, muss er sie auch ZWEIMAL haben — gezaehlt
// wird als Multimenge, jede Zone deckt nur eine Wahl.
function matchesStartingAbilities(card, ...wanted) {
  const want = wanted.filter(Boolean);
  if (want.length === 0) return true;
  const have = [card?.startingAbility1, card?.startingAbility2].filter(Boolean);
  for (const w of want) {
    const i = have.indexOf(w);
    if (i < 0) return false;
    have.splice(i, 1);
  }
  return true;
}
window.matchesStartingAbilities = matchesStartingAbilities;

function cardImageUrl(cardName, skinOverrides) {
  // If a skin is selected for this card, use the skin image
  if (skinOverrides && skinOverrides[cardName]) {
    const dupes = (_ppSkinRanks.get(skinOverrides) || {})[cardName];   // Rang-Rahmen des Skins (Duplikate), vom Karten-Shim eingebacken
    return '/cards/skins/' + encodeURIComponent(skinOverrides[cardName]) + '.png' + (dupes ? '?rahmen=' + dupes : '');
  }
  const file = window.AVAILABLE_MAP[cardName];
  return file ? '/cards/' + encodeURIComponent(file) : null;
}

function skinImageUrl(skinName) {
  return '/cards/skins/' + encodeURIComponent(skinName) + '.png';
}

// ===== DECK HELPERS =====
// Cube Draft mode: a Cube is a single 512-card list (no heroes / potion /
// side sections, no per-name copy cap). Legal iff exactly 512 cards. The
// number is chosen so the draft can split it into 32 packs of 16 — see
// the Cube Draft tournament code in server.js.
const CUBE_SIZE = 512;
function isCubeDeck(deck) { return !!deck && deck.mode === 'cube'; }
window.CUBE_SIZE = CUBE_SIZE;
window.isCubeDeck = isCubeDeck;

// ── „Zhigao, the Heavenly Emperor" (v991, Als Vorgabe 12.9.) ────────
// „If this is one of your starting Heroes, you may only bring 1 other
// starting Hero to the game." — mit Zhigao besteht die Aufstellung aus
// GENAU ZWEI Helden statt drei. Die Grenze steht hier bei den uebrigen
// Aufstellungsregeln, nicht im Kartenskript.
const ZHIGAO = 'Zhigao, the Heavenly Emperor';
function hasZhigaoHero(deck) {
  return (deck?.heroes || []).some(h => sameCopyFamily(h?.hero, ZHIGAO));
}
/** Wie viele Starthelden verlangt diese Aufstellung? */
function requiredHeroCount(deck) {
  return hasZhigaoHero(deck) ? 2 : 3;
}
window.requiredHeroCount = requiredHeroCount;

// ── Potion-Deck-Klauseln der Helden (Chaos-Diamond, Pinta, …) ───────
// „When this is one of your starting Heroes, your Potion Deck must
// consist of exactly 15 <Kartenart> with different names whose total
// levels do not exceed 15." — mit so einem Helden im Team liegen im
// Potion Deck andere Karten als Potions. Die Tabelle steht in
// `public/potion-deck-clauses.js` (auch der Server liest sie); hier
// stehen nur die Anschluesse an `deck.heroes` = Starthelden. KEIN
// Heldenname in dieser Datei: ein neuer Held ist eine Zeile dort.
const PDC = window.PotionDeckClauses;
/** Die Klauseln, die fuer die Starthelden dieses Decks gelten (leer = normale Potions). */
function potionClauses(deck) {
  return PDC.activeClauses(deck?.heroes || [], sameCopyFamily);
}
/**
 * Die Erlaubnisse, die fuer die Starthelden dieses Decks gelten (Kerthwack: „your Potion Deck may contain any card, but only up to
 * 2 copies of each card …"). Sie verbieten nichts, sie erweitern nur — mit einer STRENGEN Klausel im Team gilt allein deren Auswahl.
 * Die Tabelle steht in `public/potion-deck-clauses.js` (PERMISSIONS).
 */
function potionPermissions(deck) {
  return PDC.activePermissions(deck?.heroes || [], sameCopyFamily);
}
/** Darf diese Karte ins Potion Deck dieses Decks? (Mit Klausel: Klauselkarten, sonst Potions plus, was eine Erlaubnis freigibt.) */
function potionDeckAccepts(deck, card) {
  return PDC.accepts(potionClauses(deck), card, potionPermissions(deck));
}
function potionClauseLevel(name) {
  return PDC.levelOf(window.CARDS_BY_NAME[name]);
}
/** Verbietet die Potion-Deck-Klausel dieses Helden das Team? (Er schliesst einen Klausel-Helden im Team aus.) */
function potionClauseTeamConflict(deck, heroName) {
  const mit = PDC.activeClauses([...(deck?.heroes || []), { hero: heroName }], sameCopyFamily);
  return PDC.conflictProblem(mit, window.CARDS_BY_NAME);
}
window.potionClauses = potionClauses;
window.potionPermissions = potionPermissions;
window.potionDeckAccepts = potionDeckAccepts;
window.potionClauseTeamConflict = potionClauseTeamConflict;

/** `opts.heroCount`: verlangte Starthelden-Zahl statt 3 (bzw. 2 mit Zhigao) — Draft-Deckbau, wenn der
 *  gedraftete Pool weniger Starthelden hergibt. */
function isDeckLegal(deck, opts) {
  if (!deck) return { legal: false, reasons: ['No deck'] };
  const reasons = [];
  if (isCubeDeck(deck)) {
    const n = (deck.mainDeck || []).length;
    if (n !== CUBE_SIZE) reasons.push('Cube needs exactly ' + CUBE_SIZE + ' cards (' + n + '/' + CUBE_SIZE + ')');
    return { legal: reasons.length === 0, reasons };
  }
  {
    const mainMax = mainDeckMax(deck);
    const mainN = (deck.mainDeck || []).length;
    if (mainMax === 60 ? mainN !== 60 : (mainN < 60 || mainN > mainMax)) {
      reasons.push(mainMax === 60 ? 'Main deck needs exactly 60 cards (' + mainN + '/60)'
        : 'Main deck needs 60 to ' + mainMax + ' cards (' + mainN + ')');
    }
  }
  const filledHeroes = (deck.heroes || []).filter(h => h && h.hero);
  const heroSoll = (opts && opts.heroCount != null) ? opts.heroCount : requiredHeroCount(deck);
  if (filledHeroes.length !== heroSoll) {
    reasons.push((opts && opts.heroCount != null) ? 'Need ' + heroSoll + ' Hero' + (heroSoll === 1 ? '' : 'es') + ' (' + filledHeroes.length + '/' + heroSoll + ')'
      : heroSoll === 2
      ? 'With ' + ZHIGAO + ' you may only bring 1 other Hero (' + filledHeroes.length + '/2)'
      : 'Need exactly 3 Heroes (' + filledHeroes.length + '/3)');
  }
  const pc = (deck.potionDeck || []).length;
  const klauseln = potionClauses(deck);
  if (klauseln.length > 0) {
    // Potion-Deck-Klausel eines Starthelden (Chaos-Diamond, Pinta, …): genaue
    // Kartenzahl, nur passende Karten, verschiedene Namen, Gesamtlevel-Grenze.
    // Schliessen die Klausel-Helden einander aus (Chaos-Diamond + Pinta), ist das EINE klare Meldung wert.
    const konflikt = PDC.conflictProblem(klauseln, window.CARDS_BY_NAME);
    if (konflikt) reasons.push(konflikt);
    else reasons.push(...PDC.problems(klauseln, deck.potionDeck || [], n => window.CARDS_BY_NAME[n], copyFamilyKey));
  } else {
    if (pc !== 0 && (pc < 5 || pc > 15)) reasons.push('Potion Deck must have 0 or 5-15 cards (' + pc + ')');
    // Ohne strenge Klausel: Potions — und, was eine Erlaubnis (Kerthwack) freigibt, je Name hoechstens so oft, wie sie sagt.
    const erlaubnisse = potionPermissions(deck);
    if ((deck.potionDeck || []).some(n => !PDC.accepts([], window.CARDS_BY_NAME[n], erlaubnisse))) reasons.push('Potion Deck may only contain Potions');
    reasons.push(...PDC.permissionProblems([], erlaubnisse, deck.potionDeck || [], n => window.CARDS_BY_NAME[n], copyFamilyKey));
  }
  // Pflicht-Startheld (Balta braucht Asar).
  for (const h of filledHeroes) {
    const pflicht = pflichtStartheld(h.hero);
    if (pflicht && !filledHeroes.some(x => x.hero === pflicht)) reasons.push('"' + h.hero + '" needs "' + pflicht + '" as one of your Starting Heroes');
  }
  // Helden mit Team-Bedingung fuers Main Deck (Gabby, the Pirate Zombie).
  for (const n of new Set(deck.mainDeck || [])) {
    if (!mainDeckHeroRequirementMet(deck, n)) {
      reasons.push('"' + n + '" may only be in the Main Deck if "' + mainDeckHeroRequirement(n) + '" is one of your Starting Heroes');
    }
  }
  // Potions im Main Deck brauchen Nicolas ODER einen Gewuerz-Platz
  // („Secret Spice"-Artefakte, siehe spiceMainDeckAllowance).
  const mainPotions = (deck.mainDeck || []).filter(n => window.CARDS_BY_NAME[n]?.cardType === 'Potion');
  const ungedeckt = hasNicolasHero(deck) ? 0 : Math.max(0, mainPotions.length - spiceExemptMainPotions(deck));
  if (ungedeckt > 0) reasons.push('Main deck contains ' + ungedeckt + ' Potion' + (ungedeckt === 1 ? '' : 's')
    + ' without Nicolas, the Hidden Alchemist or a matching "Secret Spice" Artifact');
  // Gemeinsame Grenze Main + Potion Deck: hoechstens 15 — Gewuerz-
  // Plaetze im Main Deck ausgenommen (Als Vorgabe 12.9.).
  const gezaehltePotions = countedPotions(deck);
  if (gezaehltePotions > 15) reasons.push('Combined Potions in Main + Potion Deck cannot exceed 15 (' + gezaehltePotions + '/15)');
  // Kopiengrenzen (4 je Karte; Sacred Blade/Jewel, Cecilia … heben sie) — ein Deck, dem eine solche Karte abhandenkam, ist nicht mehr legal.
  // Gedraftete Decks (`opts.heroCount`, `mode: 'drafted'`) begrenzt allein ihr Pool.
  if (!(opts && opts.heroCount != null) && deck.mode !== 'drafted') {
    const geprueft = new Set();
    for (const n of [...(deck.mainDeck || []), ...(deck.potionDeck || []), ...(deck.sideDeck || [])]) {
      if (geprueft.has(copyFamilyKey(n))) continue;
      geprueft.add(copyFamilyKey(n));
      const max = getCardMax(deck, n), k = countInDeck(deck, n);
      if (window.CARDS_BY_NAME[n] && k > max) reasons.push('At most ' + max + ' copies of "' + n + '" (' + k + '/' + max + ')');
    }
  }
  return { legal: reasons.length === 0, reasons };
}

// ── Kopienfamilie (v818, Al 6.9.) ──────────────────────────────────
// „Queen of Kings [B]" und „Queen of Kings [W]" sind DIESELBE Karte mit
// verschiedenen Effekten — `[B]`/`[W]` ist nur ein Datenbank-Hinweis.
// Fuer alle Kopienlimits zaehlt der Namensstamm: max. 1 Kasperov im
// Team (egal welche Farbe), 4 Queens beliebig gemischt, 8 Pawns ueber
// beide Farben ZUSAMMEN. Hier steht die eine Auslegung, die
// `countInDeck` und die Abschnittszaehler in `canAddCard` nutzen.
const COPY_FAMILY_RE = /\s*\[(B|W)\]$/;
function copyFamilyKey(cardName) {
  return String(cardName || '').replace(COPY_FAMILY_RE, '');
}
function sameCopyFamily(a, b) {
  return a === b || copyFamilyKey(a) === copyFamilyKey(b);
}
window.copyFamilyKey = copyFamilyKey;

function countInDeck(deck, cardName, excludeSection) {
  let count = 0;
  if (excludeSection !== 'main') count += (deck.mainDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
  if (excludeSection !== 'potion') {
    // Kerthwack: „Copies of cards played in your Potion Deck, except Potions, do not count towards the number of copies of those
    // cards in your deck." — Kopien dort zaehlen (ausser Potions) nicht zu den Kopien im Deck, auch nicht fuer Sacred Jewel & Co.
    // Mit Nicolas im Team zaehlen die Potions weiter ueber beide Decks (2 Kopien, 15 Stueck) — sie sind ja ausgenommen von der Ausnahme.
    const erlaubnisse = potionPermissions(deck);
    count += (deck.potionDeck || []).filter(n => sameCopyFamily(n, cardName) && PDC.potionCopyCounts(erlaubnisse, window.CARDS_BY_NAME[n])).length;
  }
  if (excludeSection !== 'side') count += (deck.sideDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
  if (excludeSection !== 'heroes') {
    (deck.heroes || []).forEach(h => { if (h && sameCopyFamily(h.hero, cardName)) count++; });
  }
  return count;
}

function hasNicolasHero(deck) {
  return (deck.heroes || []).some(h => h?.hero === 'Nicolas, the Hidden Alchemist');
}

// "The Sacred Jewel" deck-building clause: "If you have 4 copies of this
// card in your deck, your deck may contain 5 copies of every Artifact."
// Returns true when the deck currently has ≥ 4 copies of The Sacred Jewel
// (main + potion + heroes; the Side Deck does not count, Spielgestalter
// 23.12.2026). When active, every Artifact's per-card cap is
// raised by one (4 → 5), including The Sacred Jewel itself.
const SACRED_JEWEL = 'The Sacred Jewel';
function hasSacredJewelArtifactBonus(deck) {
  return countInDeck(deck, SACRED_JEWEL, 'side') >= 4;   // „in your deck": ohne Side Deck (Spielgestalter 23.12.2026)
}

// „The Sacred Blade": „If you have 4 copies of this card in your deck, your
// deck may contain 5 copies of every Attack, Spell and Creature." — Gegenstueck
// zum Sacred Jewel (Artifacts) und Cecilia (Attacks, Spells, Artifacts).
const SACRED_BLADE = 'The Sacred Blade';
const SACRED_BLADE_TYPES = new Set(['Attack', 'Spell', 'Creature']);
function hasSacredBladeBonus(deck) {
  return countInDeck(deck, SACRED_BLADE, 'side') >= 4;
}

// „The Sacred Mirror": „If you have 4 copies of this card in your deck, your
// deck may contain up to 80 cards." — das Main Deck darf dann 60 bis 80 Karten
// haben (sonst genau 60). Cube-Decks haben ihre eigene Groesse.
const SACRED_MIRROR = 'The Sacred Mirror';
function hasSacredMirrorBonus(deck) {
  return countInDeck(deck, SACRED_MIRROR, 'side') >= 4;
}
function mainDeckMax(deck) {
  if (isCubeDeck(deck)) return CUBE_SIZE;
  return hasSacredMirrorBonus(deck) ? 80 : 60;
}
window.mainDeckMax = mainDeckMax;

// "Cecilia, the Harrowing Crusader": *"When you play this Hero, you may
// play up to 5 copies of any Attacks, Spells and Artifacts in your
// deck."* Bei einem HELDEN heisst "when you play this Hero" — wie bei
// Nicolas — dass er im Team steht; die Klausel ist eine Deckbauregel.
// Hebt die Kopiengrenze dieser drei Typen von 4 auf 5.
//
// Trifft sie mit der Sacred-Jewel-Klausel zusammen, gilt der HOEHERE
// Wert: beides sind Erlaubnisse, keine Beschraenkungen. Bei Artifacts
// sagen beide 5, das faellt also zusammen; Cecilias eigener Beitrag
// sind Attacks und Spells.
const CECILIA_CRUSADER = 'Cecilia, the Harrowing Crusader';
const CECILIA_TYPES = new Set(['Attack', 'Spell', 'Artifact']);
function hasCeciliaCopyBonus(deck) {
  return (deck?.heroes || []).some(h => h?.hero === CECILIA_CRUSADER);
}

// ── „SECRET SPICE"-KLAUSEL (v948, Lesart nach Als Vorgabe 12.9.) ──
// „For every 2 copies of this card in your deck, your deck may contain
//  a copy of \"X\" or \"Y\"."
//
// Fuenf Artefakte der Reihe „Spices" sagen das, jedes mit eigener
// Liste. Sie sind reine DECKBAU-Karten — im Spiel tun sie nichts und
// brauchen deshalb auch kein Effektskript; die ganze Karte lebt hier.
//
// ★ WAS SIE OEFFNEN, IST DAS MAIN DECK. Ins Potion Deck duerfen 2
// Kopien jeder Potion ohnehin — das waere kein Effekt. Die Gewuerze
// wirken wie ein auf einzelne Namen beschraenkter Nicolas: je 2 Kopien
// des Gewuerzes darf EINE Kopie einer der genannten Potions ins MAIN
// Deck (und ist damit ziehbar). Der Platz ist geteilt — „a copy of X
// or Y" ist ein Platz mit freier Wahl, und jede Kopie einer anderen
// Potion derselben Liste im Main Deck verbraucht ihn.
//
// Die Obergrenze von 2 Kopien je Potion ueber Main- und Potion-Deck
// ZUSAMMEN bleibt unangetastet (wie bei Nicolas) — mehr Gewuerze
// heben sie nicht auf, sie verteilen nur mehr Plaetze.
//
// Die Tabelle wird aus dem KARTENTEXT gelesen, nicht abgeschrieben:
// jedes Artefakt mit Archetyp „Spices" und diesem Satz traegt seine
// Namen in Anfuehrungszeichen. Ein sechstes Gewuerz wirkt damit von
// selbst, ohne Code-Aenderung.
// Die Rechnung steht in public/potion-deck-clauses.js (Deckbau und Seitenwechsel, Server wie Client).

/** Kopien dieses Namens im MAIN Deck (die Gewuerz-Plaetze gelten nur dort). */
function countInMainDeck(deck, cardName) {
  return (deck?.mainDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
}

/**
 * Wie viele Kopien dieser Potion die Gewuerze im MAIN DECK erlauben.
 * 0 = die Potion steht auf keiner Liste oder es liegt kein (ausreichendes)
 * Gewuerz im Deck. Gedeckelt durch die normale 2-Kopien-Grenze.
 */
function spiceMainDeckAllowance(deck, potionName) {
  return PDC.spiceAllowance(deck, potionName, window.CARDS_BY_NAME || {});
}
window.spiceMainDeckAllowance = spiceMainDeckAllowance;

/** Darf diese Potion (noch) ins MAIN Deck? Nicolas oeffnet es fuer alle. */
function potionAllowedInMainDeck(deck, potionName) {
  if (hasNicolasHero(deck)) return true;
  return countInMainDeck(deck, potionName) < spiceMainDeckAllowance(deck, potionName);
}

/**
 * ★ Gewuerz-Plaetze zaehlen NICHT gegen die 15-Potion-Grenze (Als
 * Vorgabe 12.9.). Mit Zamorin und 16 Gewuerz-Artefakten duerfen also 16
 * Potions im Main Deck liegen UND weiterhin 5-15 im Potion Deck.
 *
 * Befreit sind je Gewuerz hoechstens so viele passende Main-Deck-
 * Potions, wie es Plaetze gibt — der Rest (also alles, was nur ueber
 * Nicolas dort liegt) zaehlt normal mit.
 */
function spiceExemptMainPotions(deck) {
  return PDC.spiceExempt(deck, window.CARDS_BY_NAME || {});
}

/** Potions, die gegen die 15er-Grenze zaehlen (Gewuerz-Plaetze ausgenommen). */
function countedPotions(deck) {
  const imMain = (deck?.mainDeck || []).filter(n => window.CARDS_BY_NAME[n]?.cardType === 'Potion').length;
  // Nur echte Potions: bei Chaos-Diamond liegen Spells im Potion Deck.
  const imPotionDeck = (deck?.potionDeck || []).filter(n => window.CARDS_BY_NAME[n]?.cardType === 'Potion').length;
  return imPotionDeck + Math.max(0, imMain - spiceExemptMainPotions(deck));
}

// Heroes whose card text explicitly allows multiple copies in the team
// slot ("You may play any number of copies of this Hero as part of your
// Starting Heroes"). They also get an unlimited global cap, with the
// per-section caps in canAddCard (team: 3 slots, main: 4, side: 4) doing
// the actual limiting.
const MULTI_TEAM_HEROES = new Set(['Peter Röll, the Protagonist']);

// Karten, deren Text die Kopienzahl im Deck ausdruecklich freigibt
// („Your deck may contain any number of …"). Gleiche Bauart wie
// MULTI_TEAM_HEROES: die Obergrenze faellt hier, die tatsaechliche
// Schranke bleibt die Deckgroesse (60 Hauptdeck / 15 Nebendeck).
// Bewusst NICHT ueber `maxCopies` in cards.json geloest — JSON kennt
// kein Infinity, eine grosse Zahl waere geraten und die Anzeige zeigte
// „n/999" statt „n/∞".
const UNLIMITED_COPY_CARDS = new Set(['Infinitely Reproducing Slime', 'Ritual Animal']);

// ── Helden mit gleichem Vornamen schliessen einander im Team aus ──
// Als Regel (18.8.): „Heroes mit denselben Namen (Alice) aber
// verschiedenen Titeln sollten mutually exclusive im Hero-Lineup
// sein." Vorname = alles vor dem ERSTEN Komma.
//
// Betrifft heute nur zwei echte Paare, weil die Team-Sektion ohnehin
// nur `cardType === 'Hero'` annimmt: alle Basis/Ascended-Paare
// (Beato, Taio, Layn, Champion …) sind damit automatisch aussen vor —
// Ascended Heroes liegen im Hauptdeck.
//   • Alice, the Puppeteer Girl / Alice, the Transfer Student → gilt
//   • Gabby, the Boarding Broad / Gabby, the Pirate Zombie → gilt,
//     wirkt aber nicht: der Pirate Zombie sagt selbst „This cannot be
//     one of your starting Heroes"
//   • Kasperov, the King of Kings [B] / [W] → gilt ebenfalls
//
// Bei IDENTISCHEM Namensteil gilt die Regel ohne Ausnahme — auch
// Kasperov, the King of Kings [B] und [W] schliessen einander aus
// (Als Ruling 18.8.: „bei identischen Namen sollte das klar sein").
// ★ v704 (Als Auftrag 3.9.): „This cannot be one of your Starting
// Heroes." wird jetzt ERZWUNGEN — bisher stand der Satz nur im
// Kartentext (Gabby, the Pirate Zombie, Tri Ad, the Puppet Mistress,
// …). Ausgelegt aus dem Kartentext, damit kuenftige Karten mit dem
// Satz automatisch mitgehen; der Server nutzt dieselbe Regel fuer
// den Daily-Hero-Pool (`isNonStartingHero` in server.js).
const NON_STARTING_HERO_RE = /cannot be one of your starting heroes/i;
function isNonStartingHero(cardName) {
  const card = window.CARDS_BY_NAME?.[cardName];
  return !!card && card.cardType === 'Hero' && NON_STARTING_HERO_RE.test(String(card.effectEn || card.effect || ''));
}

// „If this is one of your Starting Heroes, you must also play "X" as one of your Starting Heroes."
// (Balta, the Ancestral Student). Aus dem Kartentext; Server-Spiegel `pflichtStartheldProblem`.
const PFLICHT_HELD_RE = /you must also play "([^"]+)" as one of your starting heroes/i;
function pflichtStartheld(cardName) {
  const card = window.CARDS_BY_NAME?.[cardName];
  const m = card && PFLICHT_HELD_RE.exec(String(card.effectEn || card.effect || ''));
  return m ? m[1] : null;
}

// „You may play this card in your main deck if "X" is one of your
// starting Heroes." (Gabby, the Pirate Zombie): ein Held im Main Deck nur
// mit X im Team. Aus dem Kartentext gelesen, wie NON_STARTING_HERO_RE.
const MAIN_DECK_HERO_REQ_RE = /you may play this card in your main deck if "([^"]+)" is one of your starting heroes/i;
function mainDeckHeroRequirement(cardName) {
  const card = window.CARDS_BY_NAME?.[cardName];
  if (!card || card.cardType !== 'Hero') return null;
  const m = MAIN_DECK_HERO_REQ_RE.exec(String(card.effectEn || card.effect || ''));
  return m ? m[1] : null;
}
function mainDeckHeroRequirementMet(deck, cardName) {
  const req = mainDeckHeroRequirement(cardName);
  return !req || (deck?.heroes || []).some(h => h?.hero === req);
}

function heroFirstName(cardName) {
  return String(cardName || '').split(',')[0].trim();
}

/**
 * Steht im Team schon ein Held mit demselben Vornamen, aber anderem
 * vollen Namen? `ignoreIdx` laesst einen Platz aus (fuer Pruefungen
 * beim Austauschen eines Slots).
 */
function teamHasNameClash(deck, cardName, ignoreIdx) {
  const first = heroFirstName(cardName);
  if (!first) return false;
  return (deck?.heroes || []).some((h, i) => {
    if (i === ignoreIdx) return false;
    const other = h?.hero;
    if (!other || other === cardName) return false;
    return heroFirstName(other) === first;
  });
}

// Effective per-card max across sections. Centralizes the default-4
// logic and the Sacred Jewel exception so callers (canAddCard, auto-trim
// on Sacred Jewel removal, etc.) all agree.
function getCardMax(deck, cardName) {
  const card = window.CARDS_BY_NAME[cardName];
  if (!card) return 0;
  // Kartentext schlaegt jede Typregel: „Your deck may contain any
  // number of …". Steht VOR `maxCopies`, damit ein spaeter gesetztes
  // Feld die Freigabe nicht versehentlich wieder deckelt.
  if (UNLIMITED_COPY_CARDS.has(cardName)) return Infinity;
  if (card.maxCopies != null) return card.maxCopies;
  const ct = card.cardType;
  // Heroes: 1 copy in the team slot + up to 4 copies in main / side
  // deck (for Goff-style attach mechanics where a Creature pulls a
  // Hero from main deck or hand). Per-section caps are enforced
  // separately in canAddCard so the team slot stays at 1 even
  // though the global cap is 5. Multi-team heroes (Peter Röll) get
  // Infinity here — the per-section caps cover their actual limits.
  if (ct === 'Hero') return MULTI_TEAM_HEROES.has(cardName) ? Infinity : 5;
  // Potions: 2 Kopien über Main- und Potion-Deck zusammen. Die
  // Gewürz-Klausel ändert daran NICHTS — sie entscheidet nur, ob eine
  // Potion überhaupt ins MAIN Deck darf (siehe canAddCard).
  if (ct === 'Potion') return PDC.POTION_BASE_MAX;
  if (ct === 'Ability') return Infinity;
  // Erst die Sonderklauseln sammeln, dann die grosszuegigste nehmen —
  // so schliessen zwei Erlaubnisse einander nicht aus.
  let max = 4;
  if (ct === 'Artifact' && hasSacredJewelArtifactBonus(deck)) max = Math.max(max, 5);
  if (CECILIA_TYPES.has(ct) && hasCeciliaCopyBonus(deck)) max = Math.max(max, 5);
  if (SACRED_BLADE_TYPES.has(ct) && hasSacredBladeBonus(deck)) max = Math.max(max, 5);
  return max;
}

/** `opts.ignoreCopyLimit`: ohne die Kopiengrenzen (4 je Karte, 2 je Potion, 4 Helden im Main Deck …) — Draft-Deckbau:
 *  dort begrenzt der gedraftete Pool die Kopien; alle anderen Deckbauregeln (Nicolas, Gewuerze, Potion-Deck-Klauseln,
 *  Zhigao, Sacred Mirror, Heldenteam …) gelten unveraendert. */
function canAddCard(deck, cardName, section, opts) {
  const noCopyLimit = !!(opts && opts.ignoreCopyLimit);
  const card = window.CARDS_BY_NAME[cardName];
  if (!card) return false;
  const ct = card.cardType;
  // Token cards cannot be added to any deck
  if (ct === 'Token') return false;
  // Cube Draft: single 480-card list, no per-name cap, no hero / potion /
  // side sections. Only the 'main' section is addressable; everything
  // else is rejected. Abilities other than 'Performance' are not legal
  // cube cards (filter mirrored in the deck-builder gallery).
  if (isCubeDeck(deck)) {
    if (section !== 'main') return false;
    if (ct === 'Ability' && cardName !== 'Performance') return false;
    if ((deck.mainDeck || []).length >= CUBE_SIZE) return false;
    return true;
  }
  const effMax = noCopyLimit ? Infinity : getCardMax(deck, cardName);
  if (section === 'main') {
    // Heroes are now legal in main deck up to 4 copies (Goff-style
    // attach mechanic — main-deck Heroes are drawable and can be
    // pulled by Creatures that declare attachableHeroes). The team
    // slot still caps at 1 of each Hero (handled in the 'hero'
    // branch below), so global cap stays at 5 (1 team + 4 main).
    if (ct === 'Hero') {
      if (!mainDeckHeroRequirementMet(deck, cardName)) return false;   // Gabby, the Pirate Zombie
      if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
      const inMain = (deck.mainDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
      if (!noCopyLimit && inMain >= 4) return false;
      if (countInDeck(deck, cardName) >= effMax) return false;
      return true;
    }
    // Potions im MAIN Deck: Nicolas öffnet es für alle, die
    // „Secret Spice"-Artefakte für die von ihnen genannten Namen
    // (je 2 Kopien des Gewürzes ein Platz, geteilt über seine Liste).
    if (ct === 'Potion') {
      // Ueber einen Gewuerz-Platz? Dann zaehlt die Karte NICHT gegen die
      // 15er-Grenze (Als Vorgabe 12.9.) — nur was allein ueber Nicolas
      // im Main Deck liegt, tut das.
      const ueberGewuerz = countInMainDeck(deck, cardName) < spiceMainDeckAllowance(deck, cardName);
      if (!ueberGewuerz && !hasNicolasHero(deck)) return false;
      if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
      if (!ueberGewuerz && countedPotions(deck) >= 15) return false;
      if (countInDeck(deck, cardName) >= effMax) return false;
      return true;
    }
    if ((deck.mainDeck || []).length >= mainDeckMax(deck)) return false;
    if (effMax === Infinity) return true;
    if (countInDeck(deck, cardName) >= effMax) return false;
    return true;
  }
  if (section === 'potion') {
    // Potion-Deck-Klausel eines Starthelden (Chaos-Diamond, Pinta, …): nur
    // Klauselkarten, je Name eine Kopie, genaue Kartenzahl, Gesamtlevel-Grenze.
    const klauseln = potionClauses(deck);
    const erlaubnisse = potionPermissions(deck);
    // Kerthwack: eine Nicht-Potion im Potion Deck zaehlt nicht zu den Kopien im Deck (`countInDeck`) — ihre eigene Grenze
    // ist die je-Name-Grenze der Erlaubnis (oder, mit strenger Klausel, deren „je Name 1x").
    const ausgenommen = !PDC.potionCopyCounts(erlaubnisse, card);
    if (klauseln.length > 0) {
      if (!PDC.accepts(klauseln, card)) return false;
      const pd = deck.potionDeck || [];
      const soll = PDC.requiredSize(klauseln);
      if (soll === -1 || pd.length >= soll) return false;
      if (PDC.needsDistinct(klauseln) && pd.some(n => sameCopyFamily(n, cardName))) return false;
      if (pd.reduce((n, name) => n + potionClauseLevel(name), 0) + potionClauseLevel(cardName) > PDC.maxLevel(klauseln)) return false;
      if (!ausgenommen && countInDeck(deck, cardName) >= effMax) return false;
      return true;
    }
    if (!PDC.accepts([], card, erlaubnisse)) return false;
    if ((deck.potionDeck || []).length >= 15) return false;
    if (ct !== 'Potion') {
      // Nur dank der Erlaubnis im Potion Deck: je Name hoechstens `maxCopies` (Kerthwack: 2), sonst keine Grenze.
      if ((deck.potionDeck || []).filter(n => sameCopyFamily(n, cardName)).length >= PDC.copyCap(erlaubnisse)) return false;
      return true;
    }
    // Gemeinsame Grenze ueber Main- und Potion-Deck: hoechstens 15
    // Potions. Was ueber einen Gewuerz-Platz im Main Deck liegt, zaehlt
    // dabei NICHT mit (Als Vorgabe 12.9.) — das Potion Deck bleibt also
    // auch dann voll bespielbar, wenn das Main Deck voller
    // Gewuerz-Potions steckt.
    if (countedPotions(deck) >= 15) return false;
    if (countInDeck(deck, cardName) >= effMax) return false;
    return true;
  }
  if (section === 'hero') {
    if (ct !== 'Hero') return false;
    if (isNonStartingHero(cardName)) return false; // v704: „cannot be one of your Starting Heroes"
    if (!(deck.heroes || []).some(h => !h || !h.hero)) return false;
    // Potion-Deck-Klauseln: Chaos-Diamond und Pinta schliessen einander aus (das Potion Deck passt nur zu einem).
    if (potionClauseTeamConflict(deck, cardName)) return false;
    // ★ Zhigao-Grenze (v991): mit ihm im Team sind es ZWEI Helden. Ist
    // die Zahl erreicht, geht kein weiterer mehr hinein — und Zhigao
    // selbst passt nicht mehr dazu, wenn schon zwei andere stehen.
    {
      const belegt = (deck.heroes || []).filter(h => h && h.hero).length;
      const mitZhigao = hasZhigaoHero(deck) || sameCopyFamily(cardName, ZHIGAO);
      if (mitZhigao && belegt >= 2) return false;
    }
    // Team slot: only ONE copy of each Hero may be in the team — except
    // for Heroes whose text allows multiple copies (Peter Röll). Those
    // are still gated by the 3 available team slots (the .some check
    // above) but skip the per-name uniqueness check.
    if (!MULTI_TEAM_HEROES.has(cardName)) {
      const inTeam = (deck.heroes || []).filter(h => sameCopyFamily(h?.hero, cardName)).length;
      if (inTeam >= 1) return false;
    }
    // Gleicher Vorname, anderer Titel → schliesst einander aus
    // (Als Regel 18.8., siehe teamHasNameClash).
    if (teamHasNameClash(deck, cardName)) return false;
    if (countInDeck(deck, cardName) >= effMax) return false;
    return true;
  }
  if (section === 'side') {
    if ((deck.sideDeck || []).length >= 15) return false;
    if (effMax === Infinity) return true;
    if (ct === 'Hero') {
      const inSide = (deck.sideDeck || []).filter(n => sameCopyFamily(n, cardName)).length;
      if (inSide >= 4) return false;
    }
    if (countInDeck(deck, cardName) >= effMax) return false;
    return true;
  }
  return false;
}

// Trim any card in the deck whose count exceeds its effective max.
// Used after removing a Sacred Jewel copy that drops the count below 4
// (revoking the 5-copy-Artifact bonus) — any Artifact currently at 5
// copies has its extras removed. Returns a new deck object; mutates no
// inputs. Trim order: side deck first (least impactful), then potion
// deck, then main deck (so the player's core strategy is preserved as
// much as possible).
function trimOverLimitCopies(deck) {
  const out = {
    ...deck,
    mainDeck: [...(deck.mainDeck || [])],
    potionDeck: [...(deck.potionDeck || [])],
    sideDeck: [...(deck.sideDeck || [])],
    heroes: [...(deck.heroes || [])],
  };
  // Walk every distinct card name in the deck.
  const distinct = new Set([
    ...out.mainDeck, ...out.potionDeck, ...out.sideDeck,
    ...out.heroes.map(h => h?.hero).filter(Boolean),
  ]);
  for (const cardName of distinct) {
    const max = getCardMax(out, cardName);
    if (!Number.isFinite(max)) continue;
    let count = countInDeck(out, cardName);
    if (count <= max) continue;
    // Remove excess from side → potion → main (heroes stay put; hero
    // max is 1 so excess here shouldn't occur in practice).
    const sections = ['sideDeck', 'potionDeck', 'mainDeck'];
    // Kerthwack: Kopien im Potion Deck, die nicht mitzaehlen (`countInDeck`), tragen auch nicht zum Ueberschuss bei —
    // sie bleiben stehen, sonst wuerde ein Aufraeumen das Potion Deck leerraeumen, ohne die Grenze zu senken.
    const erlaubnisse = potionPermissions(out);
    const zaehlt = (sk, n) => sk !== 'potionDeck' || PDC.potionCopyCounts(erlaubnisse, window.CARDS_BY_NAME[n]);
    for (const sk of sections) {
      for (let i = out[sk].length - 1; i >= 0 && count > max; i--) {
        if (out[sk][i] === cardName && zaehlt(sk, cardName)) {
          out[sk].splice(i, 1);
          count--;
        }
      }
      if (count <= max) break;
    }
  }
  // ── Groesse des Main Decks (Sacred Mirror) ─────────────────────
  // Faellt der Spiegel unter 4 Kopien, sind nur noch 60 Karten erlaubt: der Ueberhang wird von hinten gekappt.
  if (!isCubeDeck(out)) {
    const grenze = mainDeckMax(out);
    if (out.mainDeck.length > grenze) out.mainDeck.length = grenze;
  }
  // ── Gewuerz-Plaetze im MAIN Deck (v948) ─────────────────────────
  // Faellt ein „Secret Spice" (oder Zamorin) aus dem Deck, verlieren
  // die freigeschalteten Potions ihren Platz im Main Deck. Sie wandern
  // dann ins Potion Deck, solange dort Platz ist — dieselbe Behandlung,
  // die der Deck-Builder beim Entfernen von Nicolas von Hand macht —
  // und fallen sonst heraus. Mit Nicolas im Team passiert hier nichts:
  // er oeffnet das Main Deck fuer jede Potion.
  if (!hasNicolasHero(out)) {
    for (let i = out.mainDeck.length - 1; i >= 0; i--) {
      const name = out.mainDeck[i];
      if (window.CARDS_BY_NAME[name]?.cardType !== 'Potion') continue;
      // Zaehlt ohne DIESE Kopie: passt sie noch in die Freigabe?
      const ohneDiese = { ...out, mainDeck: out.mainDeck.filter((_, j) => j !== i) };
      if (countInMainDeck(ohneDiese, name) < spiceMainDeckAllowance(ohneDiese, name)) continue;
      out.mainDeck.splice(i, 1);
      // Mit Pinta oder Chaos-Diamond ist das Potion Deck anderen Karten vorbehalten: die Potion fällt dann heraus.
      if (out.potionDeck.length < 15 && potionDeckAccepts(out, window.CARDS_BY_NAME[name])) out.potionDeck.push(name);
    }
  }
  return out;
}

function typeColor(ct) {
  const m = { Hero:'#a040ff', 'Ascended Hero':'#702db3', Creature:'#3ddc57', Spell:'#f03232',
    Attack:'#f03232', Artifact:'#fad54a', Potion:'#9d612f', Ability:'#1ca9fd', Token:'#7f7f7f' };
  return m[ct] || '#7f7f7f';
}

function typeClass(ct) {
  return 'type-' + ct.replace(/\s+/g, '');
}

// Card type sort order for deck display
const TYPE_ORDER = { Creature:0, Spell:1, Attack:2, Artifact:3, Ability:4, Hero:5, 'Ascended Hero':6, Potion:7, Token:8 };
function sortDeckCards(names) {
  return [...names].sort((a, b) => {
    const ca = window.CARDS_BY_NAME[a], cb = window.CARDS_BY_NAME[b];
    if (!ca || !cb) return 0;
    const ta = TYPE_ORDER[ca.cardType] ?? 99, tb = TYPE_ORDER[cb.cardType] ?? 99;
    if (ta !== tb) return ta - tb;
    return a.localeCompare(b);
  });
}
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ===== CONTEXT =====
const AppContext = createContext();

// ===== NOTIFICATION COMPONENT =====
function Notification({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  return (
    <div className={'notification ' + (type || '')} onClick={onClose}>
      {message}
    </div>
  );
}

// ===== CARD MINI COMPONENT =====
// (tooltip dimensions defined inside CardMini)
window.activeDragData = null; // shared drag tracker (cross-file)

// ═══════════════════════════════════════════════════════════════
//  ★ GLEICHE KARTE = GLEICHER FOIL-ZUSTAND
//
//  Bis hierher wuerfelte jede Kopie einer Karte ihre eigene Phase (`Math.random`) UND startete ihre CSS-Animationen erst beim
//  Einhaengen: wer in der Hand, im Deck-Editor oder im Tooltip zwischen zwei Exemplaren derselben Karte wechselte, sah Glanzband,
//  Schimmer, Funken und Rahmen jedes Mal an anderer Stelle. Zwei Dinge machen sie jetzt deckungsgleich:
//   1) Alles Gewuerfelte kommt aus einem Zufallsstrom, der vom Schluessel der Karte abhaengt (`foilZufall`): gleiche Karte =
//      gleiche Funkenorte, -groessen, Verzoegerungen, Phasen. Verschiedene Karten bleiben verschieden.
//   2) Eine gemeinsame Uhr (`foilUhrStellen`): jede endlose Animation in einer Foil-Huelle (`data-foil-key`) wird beim Start
//      auf die Zeitleiste des Dokuments gelegt (`startTime = -Versatz(Schluessel)`), statt auf ihren Einhaengezeitpunkt. Ein neu
//      eingehaengtes Exemplar (Tooltip, Seitenwechsel, wieder sichtbar gewordene Karte) steht damit sofort in derselben Phase wie
//      alle anderen — und verschiedene Karten sind um einen festen, vom Schluessel abhaengigen Versatz verschoben, laufen also
//      nicht im Gleichschritt.
//  Das aendert die Kosten je Bild nicht (jede Kopie behaelt ihre eigene Compositor-Animation, siehe docs/karten-renderer.md).
// ═══════════════════════════════════════════════════════════════
function foilSamen(key) {
  let h = 2166136261;                                    // FNV-1a
  const t = String(key);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Zufallsstrom (mulberry32), der nur vom Schluessel abhaengt: gleicher Schluessel = gleiche Zahlenfolge. */
function foilZufall(key) {
  let a = foilSamen(key);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FOIL_VERSATZ_MS = 12000;                           // Versatz je Karte: 0 ... 12 s (laengster Takt der Foil-Animationen: 14 s)
const foilVersatz = key => foilSamen('uhr|' + key) % FOIL_VERSATZ_MS;
/**
 * Die endlosen CSS-Animationen der angegebenen Foil-Huellen (Set; null = alle) auf die gemeinsame Uhr legen. Gemessen (40
 * Foil-Karten, 200 Huellen, 982 Animationen): `huelle.getAnimations({ subtree: true })` kostet je Aufruf rund 1,8 ms (es durch-
 * sucht jedes Mal alle Animationen des Dokuments = 365 ms zusammen), EIN `document.getAnimations()` rund 30 ms, das Schreiben
 * aller 982 Startzeiten 2 ms. Darum: einmal alles holen und nach Huelle filtern, erst danach schreiben (ein Schreiben macht die
 * Animation fuer die naechste Lesung "schmutzig" — Lesen und Schreiben im Wechsel wird quadratisch).
 * Im Kampf-Stresstest (28.10., Brett mit ~1 500 Animationen) steht `foilUhrStellen` bei jedem Hover ueber eine Foil-Karte mit ~25 ms im
 * Profil — das ist aber der erzwungene Stilabgleich, den `getAnimations()` anstoesst und der im selben Bild ohnehin faellig waere; die
 * Suche selbst kostet bei sauberem Stil ~3 ms (gemessen). Der Weg ueber einzelne Huellen ist ab zwei Huellen LANGSAMER (je Aufruf
 * wieder ~3 ms) und wurde deshalb wieder verworfen.
 */
function foilUhrStellen(huellen) {
  const versatz = new Map(), liste = [];
  for (const a of document.getAnimations()) {
    if (!(a instanceof CSSAnimation) || a.playState === 'paused') continue;      // angehalten (Dialog): `foilUhrAlle` holt es nach
    const w = a.effect, ziel = w && w.target;
    const h = ziel && ziel.closest && ziel.closest('[data-foil-key]');
    if (!h || (huellen && !huellen.has(h)) || !h.isConnected) continue;
    if (w.getComputedTiming().iterations !== Infinity) continue;
    const key = h.getAttribute('data-foil-key');
    if (!versatz.has(key)) versatz.set(key, -foilVersatz(key));
    const start = versatz.get(key);
    if (a.startTime !== start) liste.push([a, start]);
  }
  for (const [a, start] of liste) a.startTime = start;
}
const foilUhrWartend = new Set();
let foilUhrGeplant = false;
function foilUhrMerken(huelle) {
  foilUhrWartend.add(huelle);
  if (foilUhrGeplant) return;
  foilUhrGeplant = true;
  requestAnimationFrame(() => {                        // ein Durchlauf je Frame, egal wie viele Karten gerade entstanden sind
    foilUhrGeplant = false;
    const h = new Set(foilUhrWartend); foilUhrWartend.clear();
    try { foilUhrStellen(h); } catch (e) { /* Browser ohne Web-Animations-Details: die Kopien laufen dann je nach Einhaengezeit */ }
  });
}
function foilUhrAlle() { foilUhrStellen(null); }
if (typeof CSSAnimation !== 'undefined' && typeof document.getAnimations === 'function') {
  // `animationstart` feuert fuer jede (auch neu eingehaengte oder wieder sichtbar gewordene) Animation und sitzt am Dokument:
  // keine Stelle in den Foil-Schichten muss davon wissen. Der Handler selbst tut fast nichts (eine Huelle vormerken).
  document.addEventListener('animationstart', e => {
    const el = e.target;
    const huelle = el && el.closest && el.closest('[data-foil-key]');
    if (huelle) foilUhrMerken(huelle);
  }, true);
  // Ein offener Karten-Dialog haelt die Hintergrund-Animationen an (style.css `body.pp-dialog-offen`); beim Freigeben ruecken alle
  // um die Standzeit nach — dann wird die Uhr neu gestellt.
  let foilDialogWarOffen = false;
  new MutationObserver(() => {
    const offen = document.body.classList.contains('pp-dialog-offen');
    if (foilDialogWarOffen && !offen) requestAnimationFrame(() => requestAnimationFrame(() => { try { foilUhrAlle(); } catch (e) {} }));
    foilDialogWarOffen = offen;
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

// ═══════════════════════════════════════════════════════════════
//  KONTEXTE DER KARTENANZEIGE
//  `FoilKleinContext` (Kleinansichten: Pile, Galerien, Deck-Listen) und `FoilBrettContext` (Kampfbrett, Editor-Brett) bleiben unter ihren
//  alten Namen bestehen (Aufrufer in app-deckbuilder/app-board/app-puzzle): Karten darin zeigen ihre Rarity nur als Standbild.
//  Die Rarity-Effekte selbst: public/rarity-fx.js (`PpRarityFx`, Canvas), Anbindung unten (`RarityLayer`, `CardFoil`).
// ═══════════════════════════════════════════════════════════════
const FoilBrettContext = React.createContext(false);
window.FoilBrettContext = FoilBrettContext;
const FoilKleinContext = React.createContext(false);
window.FoilKleinContext = FoilKleinContext;
// Deck-Editor: Kleinansichten zeigen die Rarity-Effekte reduziert animiert (wenige Karten gleichzeitig, niedrige Bildrate, Rest als Standbild)
const FoilReduziertContext = React.createContext(false);
window.FoilReduziertContext = FoilReduziertContext;

/**
 * Das Kartenraster der Pile-Ansicht und der Galerien (`.deck-viewer-grid`)
 * — EIN Baustein, der zugleich die leichte Foil-Schicht einschaltet.
 * So kann ein neues Raster die Kleinansicht nicht vergessen.
 */
function PileGrid({ children }) {
  return (
    <FoilKleinContext.Provider value={true}>
      <div className="deck-viewer-grid">{children}</div>
    </FoilKleinContext.Provider>
  );
}
window.PileGrid = PileGrid;

/**
 * ★ v1299 — HINTERGRUND ANHALTEN, solange ein grosser Karten-Dialog offen
 * ist (Pile-Ansichten). Das Brett darunter lief sonst mit allen Foil-
 * Schichten, Partikeln und Leuchtrahmen weiter, obwohl es zu 80 %
 * verdeckt ist — der Browser zeichnete beides je Frame. Die Endlos-
 * Animationen AUSSERHALB des Dialogs pausieren (`animation-play-state`,
 * style.css `body.pp-dialog-offen`), im Dialog laeuft alles normal.
 * Zaehlend, damit zwei offene Dialoge sich nicht gegenseitig freigeben.
 */
function HintergrundPause() {
  useEffect(() => {
    window._ppDialogPausen = (window._ppDialogPausen || 0) + 1;
    document.body.classList.add('pp-dialog-offen');
    return () => {
      window._ppDialogPausen = Math.max(0, (window._ppDialogPausen || 1) - 1);
      if (window._ppDialogPausen === 0) document.body.classList.remove('pp-dialog-offen');
    };
  }, []);
  return null;
}
window.HintergrundPause = HintergrundPause;

// ═══════════════════════════════════════════════════════════════
//  ★ SKIN-HOLO — das Foil exklusiv fuer Skin-Karten
//
//  Es betrifft NUR Kunst und Namen (Rahmen, Werte, Regeltext bleiben ruhig)
//  und laesst das Motiv lesbar: eine feine Schraffur und ein oft ueberlaufendes
//  Glanzband liegen auf den helleren Flaechen des Bildes (Maske aus der Kunst
//  des Skins), dazu der Namensglanz ueber den Umrissen der Buchstaben
//  (`CardRender.holoFor`, card-render.js). Hier wird daraus eine DOM-Lage (Aufbau und Animation:
//  style.css, „SKIN-HOLO“). Wie CardFoil hat sie keinen Zeitgeber und keinen
//  Zustand ausser dem einmaligen Laden — alles Bewegte laeuft per CSS.
//
//  Angeschlossen wird sie NICHT einzeln, sondern ueber CardFoil: eine Karte
//  mit Skin ruft `<CardFoil card={…} skin={…} />`, und der Skin ersetzt dort
//  die Foil-Schicht der Seltenheit (zwei Foils uebereinander waeren unruhig).
// ═══════════════════════════════════════════════════════════════

/** Skin-Name aus einer Skin-Bild-URL (`/cards/skins/<Name>.png`, wie `skinImageUrl` sie baut) — sonst null. */
function skinOfUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('/cards/skins/')) return null;
  try { return decodeURIComponent(url.slice(13).split(/[?#]/)[0]).replace(/^unlockable\//, '').replace(/\.png$/i, '') || null; }
  catch (e) { return null; }
}
window.skinOfUrl = skinOfUrl;

/** Skin-Holo ueberhaupt verfuegbar? (Renderer geladen und nicht abgeschaltet: `CardRender.HOLO.on = false`) */
function skinHoloAktiv() { return !!(window.CardRender && window.CardRender.HOLO && window.CardRender.HOLO.on && window.CardImageShim); }

// ── Gemeinsame Beobachter der Foil-Schichten (Skin-Holo, Namensglanz, Schraffur, Rahmenglanz) ──
// PERFORMANCE (gemessen, Telefon-Profil, CPU 4x gedrosselt): jede dieser Schichten ist eine Maske mit laufender
// Animation, und auf Brett, in der Hand und in Galerien stehen davon dutzende zugleich — dort sieht man sie nicht
// einmal (Name 5 px hoch, Rahmen 1-2 px dick). Darum:
//   • sie werden erst gezeichnet UND ihre Texturen erst gerechnet, wenn die Karte breit genug erscheint
//     (`ppEffektMin`: 120 px, auf Touch-Geraeten 240 px — dort bleiben nur Tooltip und Grossansichten);
//   • sie halten an, solange die Karte ausserhalb des Bildschirms liegt (Klasse `sh-ausserhalb`, style.css).
// EIN ResizeObserver und EIN IntersectionObserver fuer alle Karten (statt je Karte einer).
const ppFoilBeob = { ro: null, io: null, pruefen: new WeakMap() };
const ppIstTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** Mindestbreite einer Karte (px), ab der Glanz-Schichten laufen. Touch: nur Tooltip und Grossansichten (>= 240 px). */
const ppEffektMin = () => (ppIstTouch() ? 240 : 120);
const HATCH_MIN_BREITE = 150;   // Schraffur: = `@container (max-width: 150px)` in style.css (Touch: wie ppEffektMin)
/** [ref, breit]: ref an die Foil-Huelle haengen; `breit` wird true, sobald die Huelle (= die Karte) mindestens `min` px breit ist. */
function useEffektHuelle(min) {
  const ref = useRef(null);
  const [breit, setBreit] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const B = ppFoilBeob;
    if (!B.ro && typeof ResizeObserver === 'function') B.ro = new ResizeObserver(es => { for (const e of es) { const f = B.pruefen.get(e.target); if (f) f(); } });
    if (!B.io && typeof IntersectionObserver === 'function') {
      B.io = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('sh-ausserhalb', !e.isIntersecting); }, { rootMargin: '100px' });
    }
    const pruefen = () => { if (el.offsetWidth >= min) setBreit(true); };
    B.pruefen.set(el, pruefen);
    pruefen();
    if (B.ro) B.ro.observe(el);
    if (B.io) B.io.observe(el);
    return () => { B.pruefen.delete(el); if (B.ro) B.ro.unobserve(el); if (B.io) B.io.unobserve(el); };
  }, []);
  return [ref, breit];
}
/** Phase je Karte (nicht je Kopie): aus dem Schluessel der Karte abgeleitet, sonst liefen alle Karten im Gleichtakt und Kopien auseinander. */
const usePhase = (key) => useMemo(() => (-foilZufall('phase|' + key)() * 12).toFixed(2) + 's', [key]);

function SkinHolo({ skin, fkey }) {
  const klein = useContext(FoilKleinContext);
  const [ref, breit] = useEffektHuelle(ppEffektMin());
  const [daten, setDaten] = useState(() => (skin && window.CardRender && window.CardRender.holoCached(skin)) || null);
  useEffect(() => {
    let lebt = true;
    if (!skin || !breit || klein) return undefined;
    const fertig = window.CardRender.holoCached(skin);
    if (fertig) { setDaten(fertig); return undefined; }
    window.CardImageShim.skinBase(skin)
      .then(basis => basis && window.CardRender.holoFor(basis, skin))
      .then(d => { if (lebt) setDaten(d || null); });
    return () => { lebt = false; };
  }, [skin, breit, klein]);
  fkey = fkey || 'skin:' + skin;
  const phase = usePhase(fkey);
  // Kleinansicht (Piles, Galerien): gar nichts — der goldene Name steckt schon im Kartenbild.
  if (!skin || klein) return null;
  return (
    <div ref={ref} className="skin-holo" data-foil-key={fkey} style={daten ? { ...daten.vars, '--sh-phase': phase } : undefined} aria-hidden="true">
      {daten && breit && (
        <>
          <div className="skin-holo-art">
            <div className="skin-holo-hatch"><i /></div>
            <div className="skin-holo-glint"><i /></div>
          </div>
          <div className="skin-holo-name"><i className="sh-rb" /><i className="sh-gl" /></div>
        </>
      )}
    </div>
  );
}
window.SkinHolo = SkinHolo;

/**
 * Bild-Foil fuer Karten OHNE Skin: Fullart-Karten sowie Super Rares — Schraffur UND Glanzband, nur auf dem
 * Bild (dieselben Schichten wie beim Skin-Holo, ohne Namen; der Rarity-Effekt kommt von RarityLayer). Bei Fullarts
 * liegt beides auf der ganzen Flaeche ausser den Textfeldern (hart ausgeschnittene Maske, card-render.js `artMask`).
 */
function FoilHatch({ card, fkey }) {
  const [ref, breit] = useEffektHuelle(ppIstTouch() ? ppEffektMin() : HATCH_MIN_BREITE);
  const [daten, setDaten] = useState(() => (card && window.CardRender && window.CardRender.hatchCached(card)) || null);
  useEffect(() => {
    let lebt = true;
    if (!card || !breit) return undefined;
    const fertig = window.CardRender.hatchCached(card);
    if (fertig) { setDaten(fertig); return undefined; }
    window.CardImageShim.boot()
      .then(() => window.CardRender.hatchFor(card))
      .then(d => { if (lebt) setDaten(d || null); });
    return () => { lebt = false; };
  }, [card?.name, breit]);
  fkey = fkey || 'card:' + (card?.name || '');
  const phase = usePhase(fkey);
  return (
    <div ref={ref} className="skin-holo skin-holo-nur-hatch" data-foil-key={fkey} style={daten ? { ...daten.vars, '--sh-phase': phase } : undefined} aria-hidden="true">
      {daten && breit && (
        <div className="skin-holo-art">
          <div className="skin-holo-hatch"><i /></div>
          <div className="skin-holo-glint"><i /></div>
        </div>
      )}
    </div>
  );
}

/**
 * Rahmenglanz: Gold-, Silber- und Diamant-Rahmen glaenzen in ihrer Farbe. Ein Lichtband laeuft ueber die Karte und
 * leuchtet nur auf dem Rahmen auf (Maske = Form des Rahmens, `CardRender.rimFor`; es gibt nur 5 Formen, alle Karten
 * teilen sie). `rim` kommt aus `CardRender.rimKind(card, skin)`.
 */
function FoilRim({ rim, fkey }) {
  const [ref, breit] = useEffektHuelle(ppEffektMin());
  const [daten, setDaten] = useState(() => window.CardRender.rimCached(rim));
  useEffect(() => {
    let lebt = true;
    if (!breit) return undefined;
    const fertig = window.CardRender.rimCached(rim);
    if (fertig) { setDaten(fertig); return undefined; }
    window.CardImageShim.boot()
      .then(() => window.CardRender.rimFor(rim))
      .then(d => { if (lebt) setDaten(d || null); });
    return () => { lebt = false; };
  }, [rim.kind, breit]);
  fkey = fkey || 'rim:' + rim.kind;
  const phase = usePhase(fkey);
  return (
    <div ref={ref} className={'skin-holo skin-holo-nur-rahmen foil-rim-' + rim.tone} data-foil-key={fkey} style={daten ? { ...daten.vars, '--sh-phase': phase } : undefined} aria-hidden="true">
      {daten && breit && <div className="skin-holo-rim"><i /><u /></div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  RARITY-SCHICHT — EINE Stelle für alles, was eine Karte über ihrem Bild trägt
//
//  Jede Karteninstanz hat eine Rarity (String-ID aus rarities.js: common, uncommon, rare, prismatic, super, storm, spectral, umbra, stained;
//  Feld `rarity` der Karte bzw. Prop). Das Kartenbild selbst zeigt die Basiskarte der Stufe (`?rar=` in der Bild-URL, `ppRarityUrl`: Stempel, Rahmen,
//  Namensfarbe); darüber legt `RarityLayer` EINE Canvas (public/rarity-fx.js). Standbild (kein Dauerlauf) überall außer in Großansichten:
//  `animated` nur im Tooltip, in der Großansicht und im Rarity-Auswahlfeld des Deckbuilders. Common: nichts. Test-Schalter: ?rarity=<id|mix>
//  in der Adresse oder window.__ppTestRarity (setzt die Rarity ALLER Karten).
// ═══════════════════════════════════════════════════════════════
/** Wirksame Rarity einer Karte: Test-Schalter vor Prop vor card.rarity, sonst Common. */
function ppRarityOf(card, rarity) {
  const fx = window.PpRarityFx;
  const t = fx && fx.testRarity ? fx.testRarity(card && card.name) : null;
  return t != null ? t : (rarity || (card && card.rarity) || 'common');
}
/** Kartenbild-URL der Basiskarte dieser Rarity (`?rar=<id>`; Common = unverändert). Skin-Bilder teilen die Rarity ihrer Base-Karte (der Karten-Shim backt auch für Skins die Basiskarte der Stufe). */
function ppRarityUrl(url, rarity, mitStempel) {
  const fx = window.PpRarityFx;
  if (!url || typeof url !== 'string' || !fx || !rarity || rarity === 'common' || /[?&]rar=/.test(url)) return url;
  const q = fx.imageRarity(rarity);
  // Die Basiskarte mit `?rar=` druckt den Rarity-Stempel NICHT mit (die Rarity-Ebene malt ihn); `mitStempel` für Bilder ganz ohne Ebene (Kartenwurf).
  return q ? url + (url.includes('?') ? '&' : '?') + 'rar=' + q + (mitStempel ? '&stempel=1' : '') : url;
}
window.ppRarityOf = ppRarityOf;
window.ppRarityUrl = ppRarityUrl;

/** Canvas-Ebene der Rarity über dem Kartenbild (dünner Wrapper um PpRarityFx.attach). `werte`: abweichende Zahlen auf dem Bild ({ hp, noHp, noAtk, lv, kost }). */
function RarityLayer({ card, rarity, animated, werte, reduced }) {
  const ref = useRef(null);
  const wk = werte ? JSON.stringify(werte) : '';
  const name = card && card.name;
  useEffect(() => {
    const el = ref.current, fx = window.PpRarityFx;
    if (!el || !card || !fx || !fx.available(rarity)) return undefined;
    const variant = werte ? { hp: werte.hp, noHp: werte.noHp, noAtk: werte.noAtk, lv: werte.lv, lvHoch: werte.lvHoch, kost: werte.kost } : undefined;
    const inst = fx.attach(el, { card, rarity, animated: !!animated, reduced: !!reduced && !animated, variant });
    return () => inst.destroy();
  }, [name, rarity, !!animated, !!reduced, wk]);
  return <div ref={ref} className="pp-rarity-layer" data-rarity={rarity} aria-hidden="true" />;
}
window.RarityLayer = RarityLayer;

/**
 * Rarity einer fliegenden/aufgedeckten Karte aus dem zuletzt bekannten Zustand (`window.ppRarityMem`, vom Brett gepflegt: { jetzt, vorher } =
 * players-Listen der letzten beiden Zustände), wenn das Ereignis keine `rarity` mitbringt. Erster Treffer des Namens (Hand, Brett, Ablage …);
 * `owner` (Spielerindex) engt ein, sonst zählen beide Seiten. Gibt undefined für Common/unbekannt zurück.
 */
function ppRarityLookup(name, owner) {
  const m = window.ppRarityMem;
  if (!m || !name) return undefined;
  const flatSuche = (p, r, zone) => {
    const a = p[zone], b = r[zone];
    if (!Array.isArray(a) || !Array.isArray(b)) return -1;
    return zone === 'hand' || zone === 'creationZone' ? a.indexOf(name) : a.lastIndexOf(name);   // Stapel: die zuletzt hinzugekommene Kopie liegt oben
  };
  for (const lst of [m.jetzt, m.vorher]) {
    if (!lst) continue;
    for (let pi = 0; pi < lst.length; pi++) {
      if (owner != null && pi !== owner) continue;
      const p = lst[pi], r = p && p.rarity;
      if (!r) continue;
      for (const z of ['hand', 'creationZone', 'discardPile', 'deletedPile', 'coolnessStack']) {
        const i = flatSuche(p, r, z);
        if (i >= 0) return (r[z] && r[z][i]) || undefined;
      }
      for (const z of ['supportZones', 'abilityZones']) {
        const zz = p[z], rz = r[z];
        if (!Array.isArray(zz) || !Array.isArray(rz)) continue;
        for (let h = 0; h < zz.length; h++) for (let s = 0; s < (zz[h] || []).length; s++) {
          const i = (zz[h][s] || []).indexOf(name);
          if (i >= 0) return (rz[h] && rz[h][s] && rz[h][s][i]) || undefined;
        }
      }
      const hi = (p.heroes || []).findIndex(h => h && h.name === name);
      if (hi >= 0) return (r.heroes && r.heroes[hi]) || undefined;
    }
  }
  return undefined;
}
window.ppRarityLookup = ppRarityLookup;

/**
 * Rarity für ein fliegendes Kartenbild (vanilla DOM): setzt die Basiskarte der Stufe (`?rar=`) und legt EINE Standbild-Canvas darüber
 * (`PpRarityFx.attach`, animated: false — kein Dauerlauf; Common und unbekannte Karten: nichts). Aufruf direkt nach `img.src = …`; die Ebene
 * kommt, sobald das Bild einen Elternknoten hat, und endet mit dem Flug (`lebenMs`).
 * @param {HTMLImageElement} img @param {string} cardName @param {string} [rarity] vom Server mitgegeben @param {number} [owner] Spielerindex
 */
function ppFlugRarity(img, cardName, rarity, owner, lebenMs) {
  try {
    const fx = window.PpRarityFx;
    const card = window.CARDS_BY_NAME && window.CARDS_BY_NAME[cardName];
    if (!img || !fx || !card) return;
    const r = ppRarityOf(card, rarity || ppRarityLookup(cardName, owner));
    if (r === 'common' || !fx.available(r)) return;
    const roh = img.getAttribute('src');
    if (roh) img.src = ppRarityUrl(roh, r);
    const los = () => {
      const host = img.parentElement;
      if (!host) return false;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const layer = document.createElement('div');
      layer.className = 'pp-rarity-layer';
      layer.setAttribute('data-rarity', r);
      layer.setAttribute('aria-hidden', 'true');
      host.appendChild(layer);
      const inst = fx.attach(layer, { card, rarity: r, animated: false, img });
      setTimeout(() => { try { inst.destroy(); layer.remove(); } catch {} }, lebenMs || 9000);
      return true;
    };
    Promise.resolve().then(() => { if (!los()) setTimeout(los, 40); });
  } catch (e) { /* Flug ohne Rarity ist besser als kein Flug */ }
}
window.ppFlugRarity = ppFlugRarity;

/**
 * Alles über dem Kartenbild: der Rarity-Effekt (`RarityLayer`) — mehr nicht (kein Skin-Holo, kein Fullart-Foil).
 * Aufrufer schreiben `<CardFoil card={card} skin={…} werte={…} rarity={…} animated />`; ohne Rarity rendert sie nichts.
 * Skins teilen die Rarity ihrer Base-Karte; Kleinansichten und das Brett zeigen nur Standbilder (im Deck-Editor reduziert animiert).
 */
function CardFoil({ card, skin, werte, rarity, animated }) {
  const klein = useContext(FoilKleinContext);
  const brett = useContext(FoilBrettContext);
  const reduziert = useContext(FoilReduziertContext);
  const holoSkin0 = !!skin && skinHoloAktiv();
  const r = ppRarityOf(card, rarity);
  const fxA = window.PpRarityFx;
  // Skins teilen die Rarity-Effekte ihrer Base-Karte: auf dem Skin-Bild läuft derselbe Effekt wie auf der Base-Karte. Ausnahme: Stufen mit Motiv-Maske (Umbra, Stained, Storm) —
  // für Skin-Sprites gibt es noch keine Masken; dort zeigt der Skin das Standbild ohne Effekt.
  const effektMoeglich = !!card && r !== 'common' && !!fxA && fxA.available(r);
  const effekt = effektMoeglich && !(holoSkin0 && fxA.SPEC && fxA.SPEC[r] && fxA.SPEC[r].mask);
  // Foils kommen nur noch von der Rarity der Karteninstanz: kein eigenes Skin-Holo und auch kein altes Fullart-Foil (Schraffur, Glanzband, glänzender Goldrahmen) mehr.
  if (!effekt) return null;
  return (
    <>
      {effekt && <RarityLayer card={card} rarity={r} animated={!!animated && !klein && !brett} reduced={reduziert && klein && !brett} werte={werte} />}
    </>
  );
}

// ── KONTURFARBE FUER TEXT IN SPIELERFARBE ────────────────────────────────
// Schwarz — ausser die Farbe ist so dunkel, dass Weiss mehr Kontrast gibt
// (relative Leuchtdichte nach WCAG, Umschlagpunkt 0.179 = gleicher
// Kontrast zu Schwarz und Weiss). Benutzt fuer Spielernamen und die
// Aussenkontur des Logos (`--pp-umriss`).
function ppUmrissFarbe(farbe) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(farbe || '').trim());
  if (!m) return '#000';
  let h = m[1];
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const lin = (i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
  return L < 0.179 ? '#fff' : '#000';
}
window.ppUmrissFarbe = ppUmrissFarbe;

// ── LOGO IN SPIELERFARBE ALS EIN FERTIGES PIXELBILD (W86u2) ─────────────────────────
// Bisher: graustufiges `logo.png` + drei Deckschichten (`.pp-logo-tint` mit `mix-blend-mode: multiply`, `-licht`, `-umriss`). Die Farbmischung
// mit dem Hintergrund ist nie Pixelart — und faellt mit abgeschaltetem Mischmodus auseinander (die Tint-Flaeche deckt das Bild dann flach zu).
// Jetzt wird dasselbe Ergebnis EINMAL pro Farbe in ein Canvas gerechnet: Tint = Bild × Spielerfarbe innerhalb der Maske, Licht = aufgehellte
// Spielerfarbe, Umriss = `--pp-umriss`; jede Farbe rastet auf die 256er-Palette. Ergebnis: eine Bild-URL, ohne Blend-Modus, ohne Schichten.
let _ppLogoQuellen = null;
const _ppLogoBilder = new Map();
function _ppLogoLaden() {
  if (_ppLogoQuellen) return _ppLogoQuellen;
  const laden = (url) => new Promise((ok, fehl) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fehl; im.src = url; });
  const daten = (im) => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
  _ppLogoQuellen = Promise.all(['/data/logo.png', '/data/logo-tint-mask.png', '/data/logo-licht-mask.png', '/data/logo-umriss-mask.png'].map(u => laden(u).then(daten)))
    .catch((e) => { _ppLogoQuellen = null; throw e; });
  return _ppLogoQuellen;
}
/** → Promise<data-URL> des Logos in `farbe` (CSS) mit Umrissfarbe `umriss`; bei Fehlern wird abgelehnt (Aufrufer faellt auf die Deckschichten zurueck). */
function ppLogoUrl(farbe, umriss) {
  const f = ppFarbe(farbe), u = ppFarbe(umriss || '#000');
  const key = [f[0] | 0, f[1] | 0, f[2] | 0, u[0] | 0, u[1] | 0, u[2] | 0].join(',');
  if (_ppLogoBilder.has(key)) return _ppLogoBilder.get(key);
  const p = _ppLogoLaden().then(([logo, tint, licht, umr]) => {
    const w = logo.width, h = logo.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), out = g.createImageData(w, h), d = out.data, L = logo.data, T = tint.data, H = licht.data, U = umr.data;
    const hell = [0, 1, 2].map(i => f[i] * 0.45 + 255 * 0.55);
    const snapCache = new Map();
    const snap = (r, gg, b) => {
      const k = (r << 16) | (gg << 8) | b; let v = snapCache.get(k);
      if (!v) { v = window.ppSnapRgb ? window.ppSnapRgb(r, gg, b) : [r, gg, b]; snapCache.set(k, v); }
      return v;
    };
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      let r = L[o], gg = L[o + 1], b = L[o + 2], a = L[o + 3];
      if (T[o + 3] > 127) { if (a > 0) { r = r * f[0] / 255; gg = gg * f[1] / 255; b = b * f[2] / 255; } else { r = f[0]; gg = f[1]; b = f[2]; } a = 255; }   // multiply
      if (H[o + 3] > 127) { r = hell[0]; gg = hell[1]; b = hell[2]; a = 255; }
      if (U[o + 3] > 127) { r = u[0]; gg = u[1]; b = u[2]; a = 255; }
      if (a > 127) { const q = snap(Math.round(r), Math.round(gg), Math.round(b)); d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
    }
    g.putImageData(out, 0, 0);
    return c.toDataURL('image/png');
  });
  _ppLogoBilder.set(key, p);
  p.catch(() => _ppLogoBilder.delete(key));
  return p;
}
window.ppLogoUrl = ppLogoUrl;

/**
 * Das Logo im Pixelart-Stil: `<img>` mit dem fertig gerechneten Bild (siehe oben); der Elternknoten liefert `--player-color` / `--pp-umriss`.
 * Retro-Modus und Fehlerfall: das alte graue Bild samt Deckschichten (CSS `.pp-logo-tint` & Co.).
 */
function PpLogoBild() {
  const ref = useRef(null);
  const retro = !!window.PP_RETRO;
  const [url, setUrl] = useState(null);
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    if (retro) return undefined;
    let tot = false;
    const lesen = () => {
      const el = ref.current; if (!el) return;
      const cs = getComputedStyle(el);
      const farbe = cs.getPropertyValue('--player-color').trim() || '#66b6ff', umr = cs.getPropertyValue('--pp-umriss').trim() || '#000';
      ppLogoUrl(farbe, umr).then(u => { if (!tot) setUrl(u); }, () => { if (!tot) setFehler(true); });
    };
    lesen();
    // Spielerfarbe aendert sich im Profil → beim Zurueckkehren ins Menue wird das Logo neu eingehaengt; zusaetzlich bei Farbwechsel waehrend der Anzeige.
    const iv = setInterval(lesen, 2000);
    return () => { tot = true; clearInterval(iv); };
  }, [retro]);
  if (retro || fehler) return (
    <>
      <img src="/data/logo.png" alt="Pixel Parties" className="pp-logo-img" />
      <div className="pp-logo-tint" aria-hidden="true"></div>
      <div className="pp-logo-licht" aria-hidden="true"></div>
      <div className="pp-logo-umriss" aria-hidden="true"></div>
    </>
  );
  return <img ref={ref} src={url || undefined} alt="Pixel Parties" className="pp-logo-img" style={url ? undefined : { visibility: 'hidden' }} />;
}
window.PpLogoBild = PpLogoBild;

// ── PIXEL-ICONS ─────────────────────────────────────────────────────────
// Kleine handgesetzte Sinnbilder: Ueberschriften der Menue-Seitenkaesten,
// Hover-Pfeil der Menueknoepfe (die Knoepfe selbst tragen bewusst keine
// Icons), das Discord-Logo und der Lautsprecher des Lautstaerkereglers
// (laut0/1/2 = eine/zwei/drei aktive Wellen, stumm). Hier in app-shared,
// weil der Regler auf fast allen Bildschirmen steht. '#' = Hauptfarbe (currentColor,
// also die Spielerfarbe des Knopfes), '+' = Glanz (weiss), 'o' = dunkel.
// Gezeichnet als SVG mit `crispEdges` — scharfe Bloecke in jeder Groesse,
// je Farbe EIN Pfad aus Zeilenlaeufen.
const PIXEL_ICONS = {
  auge: [
    '...#####...',
    '.##.....##.',
    '#...###...#',
    '#..#####..#',
    '#...###...#',
    '.##.....##.',
    '...#####...',
  ],
  augeZu: [
    '#..#####...',
    '.##.....##.',
    '#..####...#',
    '#..#####..#',
    '#...####..#',
    '.##.....##.',
    '...#####..#',
  ],
  discord: [
    '...##..........##...',
    '..#####......#####..',
    '..################..',
    '.##################.',
    '.##################.',
    '.######.####.######.',
    '######...##...######',
    '######...##...######',
    '######...##...######',
    '#######.####.#######',
    '####################',
    '.##################.',
    '.#######....#######.',
    '..####........####..',
    '...##..........##...',
  ],
  laut0: [
    '....##......-..',
    '...###.......-.',
    '..####.....-..-',
    '#####+......-.-',
    '####++..#...-.-',
    '####++..#...-.-',
    '####++..#...-.-',
    '#####+......-.-',
    '..####.....-..-',
    '...###.......-.',
    '....##......-..',
  ],
  laut1: [
    '....##......#..',
    '...###.......-.',
    '..####.....#..-',
    '#####+......#.-',
    '####++..#...#.-',
    '####++..#...#.-',
    '####++..#...#.-',
    '#####+......#.-',
    '..####.....#..-',
    '...###.......-.',
    '....##......#..',
  ],
  laut2: [
    '....##......#..',
    '...###.......#.',
    '..####.....#..#',
    '#####+......#.#',
    '####++..#...#.#',
    '####++..#...#.#',
    '####++..#...#.#',
    '#####+......#.#',
    '..####.....#..#',
    '...###.......#.',
    '....##......#..',
  ],
  stumm: [
    '....##.........',
    '...###.........',
    '..####.........',
    '#####+..##..##.',
    '####++...####..',
    '####++....##...',
    '####++...####..',
    '#####+..##..##.',
    '..####.........',
    '...###.........',
    '....##.........',
  ],
  schwerter: [
    '++.........++',
    '+##.......##+',
    '.###.....###.',
    '..###...###..',
    '...###.###...',
    '....#####....',
    '.....###.....',
    '....#####....',
    '.++.##.##.++.',
    '..++.....++..',
    '..#++...++#..',
    '.##.......##.',
    '+#.........#+',
  ],
  karten: [
    '.....#######.',
    '.....#ooooo#.',
    '.....#ooooo#.',
    '.#######ooo#.',
    '.#oo+oo#ooo#.',
    '.#o+++o#ooo#.',
    '.#+++++#ooo#.',
    '.#o+++o#####.',
    '.#oo+oo#.....',
    '.#ooooo#.....',
    '.#######.....',
    '.............',
    '.............',
  ],
  pokal: [
    '..#########..',
    '###+#######o#',
    '#.#+#######.#',
    '#.#+#######.#',
    '.##+######o#.',
    '...#+####o...',
    '....#####....',
    '.....###.....',
    '.....###.....',
    '....#####....',
    '...#######...',
    '...#######...',
    '.............',
  ],
  stern: [
    '......#......',
    '.....###.....',
    '.....+##.....',
    '....#+###....',
    '#############',
    '.##+########.',
    '..#########..',
    '...#######...',
    '...#######...',
    '..####.####..',
    '..###...###..',
    '.###.....###.',
    '.#.........#.',
  ],
  pfeil: [
    '##.....',
    '###....',
    '.###...',
    '..###..',
    '...###.',
    '..###..',
    '.###...',
    '###....',
    '##.....',
  ],  // ★ 4.12.2026 (Al: „auf dem Handy nur Symbole — die Handkarten sind wichtiger"): Hand-Knöpfe am Handy (Sort, Shuffle, Surrender, Exit/Leave), je 9 Zeilen hoch.
  fahne: [
    '##.......',
    '#######..',
    '#########',
    '########.',
    '#######..',
    '#.###....',
    '#........',
    '#........',
    '###......',
  ],
  sortieren: [
    '#########',
    '.........',
    '#######..',
    '.........',
    '#####....',
    '.........',
    '###......',
    '.........',
    '#........',
  ],
  mischen: [
    '........#..',
    '##....#####',
    '..#...#.#..',
    '...#.#.....',
    '....#......',
    '...#.#.....',
    '..#...#.#..',
    '##....#####',
    '........#..',
  ],
  kreuz: [
    '##.....##',
    '###...###',
    '.###.###.',
    '..#####..',
    '...###...',
    '..#####..',
    '.###.###.',
    '###...###',
    '##.....##',
  ],
};
// '-' = Hauptfarbe gedimmt (inaktive Lautsprecher-Wellen).
const PIXEL_ICON_FARBEN = { '#': 'currentColor', '+': '#ffffff', 'o': '#08060c', '-': 'currentColor' };
const PIXEL_ICON_DECKUNG = { '-': 0.28 };
const PIXEL_ICON_PFADE = {};
function pixelIconPfade(rows) {
  const pfade = {};
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length;) {
      const c = r[x];
      if (c === '.') { x++; continue; }
      let e = x;
      while (e < r.length && r[e] === c) e++;
      pfade[c] = (pfade[c] || '') + 'M' + x + ' ' + y + 'h' + (e - x) + 'v1h' + (x - e) + 'z';
      x = e;
    }
  });
  return pfade;
}
function PixelIcon({ name, className, style }) {
  const rows = PIXEL_ICONS[name];
  if (!rows) return null;
  const pfade = PIXEL_ICON_PFADE[name] || (PIXEL_ICON_PFADE[name] = pixelIconPfade(rows));
  return (
    <svg className={'pp-pixel-icon' + (className ? ' ' + className : '')}
      viewBox={'0 0 ' + rows[0].length + ' ' + rows.length}
      shapeRendering="crispEdges" aria-hidden="true" focusable="false" style={style}>
      {Object.keys(pfade).map(c => <path key={c} d={pfade[c]} fill={PIXEL_ICON_FARBEN[c]} fillOpacity={PIXEL_ICON_DECKUNG[c]} />)}
    </svg>
  );
}
window.PixelIcon = PixelIcon;

// ═══════════════════════════════════════════════════════════════════
//  GLANZBAND + LOTSE (v1264)
//
//  Al, 22.9.: der Schriftzug im Hauptmenue soll „einen Sheen haben, der
//  darueber wandert, wie der Foil-Effekt mancher Karten"; der Gast-
//  Knopf im Login und der Tutorial Raccoon im Gastmodus sollen leuchten
//  und denselben Sheen tragen, um neue Spieler dorthin zu lotsen.
//
//  EIN Baustein fuer alle drei Stellen, damit Laufzeit, Winkel und Kern
//  des Lichtstreifens nicht dreimal auseinanderlaufen. Der Streifen ist
//  derselbe wie das Glanzband der Foil-Karten: gleiche Keyframes
//  (`foilSweepLoop`), gleicher heisser Kern, `screen`-Mischung. Er
//  animiert nur `transform` und `opacity` — das uebernimmt der
//  Compositor (Lehre aus der Ruckel-Episode v470, siehe `.btn`).
//
//  Der Wirt braucht `position: relative` (oder absolute). Form und
//  Maske kommen ueber `klasse` (`pp-glanz--logo` maskiert auf die
//  Buchstaben des Schriftzugs).
// ═══════════════════════════════════════════════════════════════════
// ★ Glatter Glanz (Release-Feinschliff): Die Fahrt des Bandes ist in style.css schon eine 30-Hz-Stufenfolge (`ppGlanzFahrt*`, steps(N), N = 40 % der Dauer x 30).
// Damit die Pixel-Pipeline (pixel-anim.js `istKonform`) sie UNANGETASTET laesst, muessen Start und Ziel Pixelwerte sein (Prozent kann sie nicht lesen und
// backte die Fahrt dann auf nur ~7 Positionen/s ab = das Ruckeln). Hier wird der Weg einmal in Pixel umgerechnet — mit ganzzahliger Schrittweite je Bild
// (jede Stufe springt um ganze Pixel) — und als `--band-from`/`--band-to` am Band gesetzt. Aendert sich die Groesse des Wirts, startet die Fahrt neu.
function GlanzBand({ klasse }) {
  const bandRef = useRef(null);
  useLayoutEffect(() => {
    const band = bandRef.current, host = band && band.parentElement;
    if (!band || !host) return undefined;
    let von = null, bis = null, letzteBreite = 0, erste = true;
    const messen = () => {
      const bw = band.offsetWidth;                                   // Bandbreite in Layout-px (vom Zoom der Oberflaeche unabhaengig, wie translate)
      if (!bw) return;
      const cs = getComputedStyle(band);
      if (von === null) {                                            // Prozentwerte aus dem Stylesheet (--band-from/-to), nur einmal lesen
        von = parseFloat(cs.getPropertyValue('--band-from'));
        bis = parseFloat(cs.getPropertyValue('--band-to'));
        if (!Number.isFinite(von) || !Number.isFinite(bis)) { von = null; return; }
      }
      const d = cs.animationDuration, dauer = parseFloat(d) * (/ms\s*$/.test(d) ? 0.001 : 1);
      const n = Math.max(1, Math.round(dauer * 0.4 * 30));           // Stufen der Fahrt (muss zu den Keyframes in style.css passen)
      const schritt = Math.max(1, Math.round((bis - von) / 100 * bw / n));
      const a = Math.round(von / 100 * bw);
      band.style.setProperty('--band-from', a + 'px');
      band.style.setProperty('--band-to', (a + schritt * n) + 'px');
      if (!erste && Math.abs(bw - letzteBreite) >= 1) {              // Groesse hat sich geaendert: Animation neu anlegen (die alte ist schon gebacken)
        band.style.animation = 'none'; void band.offsetWidth; band.style.animation = '';
      }
      letzteBreite = bw; erste = false;
    };
    messen();
    let ro = null;
    try { ro = new ResizeObserver(() => messen()); ro.observe(host); } catch (e) { /* ohne ResizeObserver bleibt der erste Wert */ }
    return () => { if (ro) ro.disconnect(); };
  }, []);
  return (
    <span className={'pp-glanz' + (klasse ? ' ' + klasse : '')} aria-hidden="true">
      <span className="pp-glanz-band" ref={bandRef} />
    </span>
  );
}

/**
 * Lotsen-Hervorhebung: pulsierender Schein AUSSEN um den Wirt plus das
 * Glanzband darueber. Der Wirt traegt die Klasse `pp-lotse` (setzt
 * `position: relative` und die Farbe `--lotse-farbe`); dieser Baustein
 * liefert nur die beiden Schichten. Der Schein pulsiert ueber
 * `opacity` eines festen Schattens — nicht ueber `box-shadow` selbst,
 * das muesste jeden Frame neu gezeichnet werden.
 */
function LotsenGlanz() {
  return (
    <>
      <span className="pp-lotse-schein" aria-hidden="true" />
      <GlanzBand />
    </>
  );
}


// ═══════════════════════════════════════════════════════════════
//  ★ v1206 — ZONEN-EINSCHLAG (Als Vorgabe 18.9.)
//
//  „Wird eine Karte in einer Zone platziert (Abilities, Creatures,
//  Equips, Attachments, Heroes, voellig egal), soll allgemein immer
//  eine huebsche kleine Particle-Animation gespielt werden."
//
//  BEWUSST OHNE REACT. Der Effekt haengt an keinem Bauteil, sondern
//  wird auf ein beliebiges DOM-Element gelegt — damit koennen Kampf-
//  brett UND Puzzle-Editor dieselbe Funktion rufen, obwohl ihre
//  Zonen in voellig verschiedenen Baeumen leben. Dieselbe Bauform
//  wie die Kartenfluege (`hand-to-board-fly`): eine feste Schicht auf
//  `document.body`, Koordinaten aus `getBoundingClientRect`.
//
//  Der Aufrufer sagt nur WO und WELCHE FARBE; alles Zeitliche steckt
//  in den Keyframes (style.css). Nach dem Einhaengen passiert kein
//  JS mehr.
// ═══════════════════════════════════════════════════════════════

const ZONE_FX_MS = 820;          // Laufzeit des laengsten Teils
const ZONE_FX_SUMMON_MS = 1300;  // Beschwoerung laeuft laenger
const ZONE_FX_DEDUPE_MS = 260;   // derselbe Platz feuert nicht zweimal
const _zoneFxLetzte = new Map();

// ═══════════════════════════════════════════════════════════════
//  ★★ v1258 — WELTVERANKERUNG DER EFFEKTE (Als Befund 19.9.)
//  „Eine Animation beginnt, die Kamera faehrt waehrenddessen, die
//   Animation ist relativ zum SCREEN und nicht relativ zu
//   Weltkoordinaten, also spielt sie am Ende der Kamerafahrt an einer
//   voellig falschen Position!"
//
//  Alle Effekt-Schichten (Schadenszahlen, Zonen-Animationen, Strahlen,
//  Rammkarten, Kartenfluege, Zonen-Funken) liegen als `position: fixed`
//  ueber dem Fenster und messen ihre Position einmal beim Start. Rollt
//  das Feld danach (Kamera oder Finger), bleibt der Effekt am
//  Bildschirm kleben, waehrend seine Zone unter ihm wegzieht.
//
//  BAUFORM: Der Effekt bekommt beim Start FELD-Koordinaten (Fenster-
//  Koordinate + Scrollstand des Feldes) und wird in eine Welt-Schicht
//  gehaengt, die per `transform` den aktuellen Scrollstand zurueck-
//  nimmt (`--fx-dx`/`--fx-dy`, gesetzt vom GameBoard bei jedem
//  Scroll-Ereignis). Fixed-Kinder eines transformierten Vorfahren
//  beziehen sich auf DIESEN — die Schicht ist fenstergross, ihre Kinder
//  rechnen also weiter mit Fensterkoordinaten, nur die Schicht als
//  Ganzes faehrt mit dem Feld mit. Am Desktop ohne Scrollen ist der
//  Stand 0 und alles pixelgleich wie vorher.
//
//  Nur Anker IM FELD (`.board-center`) sind „Welt". Handkarten,
//  Stapel in den Seitenspalten und die Goldanzeige liegen in Leisten,
//  die nicht scrollen — deren Effekte bleiben Fenster-Effekte.
//  Effekte mit EINEM Ende im Feld (Stapel → Zone) werden ganz zur
//  Welt: das Feld-Ende sitzt dann immer richtig, das Leisten-Ende
//  driftet waehrend einer laufenden Kamerafahrt hoechstens um deren
//  Delta — der bessere Kompromiss, denn die Zone ist der Blickfang.
function _ppFxScroller() { return document.querySelector('.board-center'); }
function ppFxWeltAnker(el) {
  const sc = _ppFxScroller();
  // ★★ v1348 (Als Befund zu „Hole in the Sky": die Kreaturen „erscheinen
  // einfach" in der Ablage). Flugenden sind nicht immer echte Knoten:
  // der Flughandler baut fuer die Brettmitte (`boardCenter`) und fuer
  // noch nicht gerenderte Handplaetze Ersatzobjekte, die nur
  // `getBoundingClientRect` haben. `Node.contains()` WIRFT bei so einem
  // Objekt (TypeError) — der Handler brach damit still ab, BEVOR er die
  // Flugkarte anlegte. Ein Ersatzobjekt ist nie Teil des Feldes.
  if (sc && el && typeof Node !== 'undefined' && el instanceof Node && sc.contains(el)) {
    return { welt: true, dx: sc.scrollLeft, dy: sc.scrollTop };
  }
  return { welt: false, dx: 0, dy: 0 };
}
// Scrollstand des Feldes, ohne Anker-Pruefung — fuer Schichten, die
// grundsaetzlich Welt sind (Zonen-Zahlen, Strahlen).
function ppFxScrollOffset() {
  const sc = _ppFxScroller();
  return sc ? { dx: sc.scrollLeft, dy: sc.scrollTop } : { dx: 0, dy: 0 };
}
function _ppFxWeltSchicht() {
  let l = document.getElementById('pp-fx-welt-layer');
  if (!l) {
    l = document.createElement('div');
    l.id = 'pp-fx-welt-layer';
    l.className = 'fx-welt-lock';
    // Auf Hoehe der Kartenfluege (10150); die Kinder tragen ihre eigene
    // Ebene innerhalb der Schicht. KEIN overflow:hidden — die Schicht
    // wird verschoben, ein Clip wuerde ihre Kinder am Rand abschneiden.
    l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:10150';
    document.body.appendChild(l);
  }
  return l;
}
window.ppFxWeltAnker = ppFxWeltAnker;
window.ppFxScrollOffset = ppFxScrollOffset;
window.ppFxWeltSchicht = _ppFxWeltSchicht;

function _zoneFxSchicht() {
  let l = document.getElementById('pp-zone-fx-layer');
  if (!l) {
    l = document.createElement('div');
    l.id = 'pp-zone-fx-layer';
    // Unter den Kartenfluegen (10150), ueber Brett und Karten.
    l.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:10140;overflow:hidden';
    document.body.appendChild(l);
  }
  return l;
}

/**
 * Spielt den Einschlag auf `el`.
 *   opts.color — Grundfarbe (Standard: Kartentypfarbe des Aufrufers)
 *   opts.key   — Platzschluessel gegen Doppelausloesung
 */
function spawnZoneLandFx(el, opts) {
  opts = opts || {};
  // „Play Animations: aus" (Profil) schaltet den Effekt komplett ab —
  // die globale CSS-Regel wuerde ihn ohnehin auf 0s stauchen, aber so
  // entstehen die Knoten gar nicht erst.
  if (!el || window._playAnimations === false) return;
  const jetzt = (window.performance ? performance.now() : Date.now());
  if (opts.key) {
    const l = _zoneFxLetzte.get(opts.key);
    if (l != null && jetzt - l < ZONE_FX_DEDUPE_MS) return;
    _zoneFxLetzte.set(opts.key, jetzt);
  }
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;                       // nicht gezeichnet
  // ★ v1257: Mobile-Kamera VOR dem Off-Screen-Abbruch — genau der Fall
  // „Gegner trifft eine Zone ausserhalb des Ausschnitts" soll die Sicht
  // ja dorthin holen. Der Funken dieses einen Einschlags entfaellt dann
  // zwar (Abbruch unten), aber die Zone steht fuer alles Weitere im Bild.
  if (window.ppBattleCamFocus) window.ppBattleCamFocus(el);
  if (r.bottom < 0 || r.right < 0
      || r.top > window.innerHeight || r.left > window.innerWidth) return;   // ausserhalb des Bildes
  // ★ Trailer-Look (app-fx-67.jsx): Bildschirmwackeln bei der Landung (Kreatur 10/0,4 s, sonst 6/0,22 s; aus bei Retro, reduzierter Bewegung und per Profil-Schalter)
  if (window.ppFx67Landung) window.ppFx67Landung(el, opts.variant);

  // Auf Telefonen die halbe Funkenzahl — dieselbe Schwelle wie der
  // Lite-Modus in style.css.
  const sparsam = window.matchMedia
    && window.matchMedia('(pointer: coarse) and (max-height: 600px)').matches;
  const farbe = opts.color || '#fbe181';
  // Grosse Zonen bekommen etwas mehr Funken als kleine, damit der
  // Einschlag auf einer 64-px-Karte nicht zur Konfettikanone wird.
  const n = Math.round((sparsam ? 5 : 10) * Math.min(1.5, Math.max(.7, r.width / 70)));

  // Funken in alle Richtungen — vom Einschlag UND von der Beschwoerung
  // genutzt (★ v1209, Als Befund: „zu klein, weil sie nicht die ganze
  // Karte highlightet").
  // Funken-Daten für die Leinwand (app-fx-44, `ppFx44Funken`): ein Einschlag = EINE Leinwand statt 10–15 CSS-animierter Knoten (die der Backer je Start abtasten musste).
  const funkenDaten = [];
  const funkenHtml = (anzahl) => {
    const out = [];
    const leinwand = !!window.ppFx44Funken && !window.__ppFxAlt;
    for (let i = 0; i < anzahl; i++) {
      const w = (i / anzahl) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
      const weite = r.width * (0.45 + Math.random() * 0.45);
      const dx = Math.cos(w) * weite;
      const dy = Math.sin(w) * weite * 0.72 - 8 - Math.random() * 16;
      // Der Funke wird als kurzer Strich GEZOGEN, ausgerichtet auf seine
      // eigene Flugbahn — ein runder Punkt allein liest sich bei dieser
      // Groesse als Staubkorn, nicht als Funkenflug.
      const winkelGrad = Math.atan2(dy, dx) * 180 / Math.PI;
      if (leinwand) {
        funkenDaten.push({ dx, dy, dur: 560 + Math.random() * 380, delay: Math.random() * 110, ang: winkelGrad, len: 7 + Math.random() * 9, dick: 2 + Math.random() * 2 });
        continue;
      }
      out.push(`<i class="zone-land-spark" style="--zdx:${dx.toFixed(0)}px;--zdy:${dy.toFixed(0)}px;`
        + `--zdur:${(560 + Math.random() * 380).toFixed(0)}ms;`
        + `--zdelay:${(Math.random() * 110).toFixed(0)}ms">`
        + `<b style="--zang:${winkelGrad.toFixed(0)}deg;`
        + `--zlen:${(7 + Math.random() * 9).toFixed(0)}px;`
        + `--zdick:${(2 + Math.random() * 2).toFixed(1)}px"></b></i>`);
    }
    return out;
  };

  // ★ v1258: Feld-Zonen bekommen Feld-Koordinaten und landen in der
  // Welt-Schicht (siehe Kopf des Abschnitts) — die Funken bleiben damit
  // auch waehrend einer Kamerafahrt auf ihrer Zone.
  const anker = ppFxWeltAnker(el);
  const mitte = `left:${(r.left + r.width / 2 + anker.dx).toFixed(1)}px;top:${(r.top + r.height / 2 + anker.dy).toFixed(1)}px;`;
  const schicht = () => (anker.welt ? _ppFxWeltSchicht() : _zoneFxSchicht());
  const masse = `--zfx-w:${r.width.toFixed(1)}px;--zfx-h:${r.height.toFixed(1)}px;color:${farbe}`;

  // ★ v1209 (Als Vorgabe 18.9.): DIE BESCHWOERUNG LIEGT IN ZWEI EBENEN.
  // „Die Lichtsaeule soll durchaus ueber der Karte sein, nur der
  // Kreis-Teil soll darunter gelayert werden." Also zwei Knoten:
  //
  //   UNTEN  — die Runenringe, in den Brettbaum gehaengt (nach den
  //            Area-Hintergruenden, vor die Ebene mit den Karten).
  //            Die Karte steht damit IM Kreis.
  //   OBEN   — Saeule, Schein, Glanzstreifen, Irrlichter und Funken auf
  //            der festen Schicht. Die highlighten die ganze Karte,
  //            statt nur unten herum zu leuchten.
  // ★ app-fx-69: Biomancy-Token (steht als Potion-Name im Spielzustand, also ohne Variante 'summon'): das Kraftstrom-Ereignis hat die Zone gemerkt → Token-Look
  if (opts.variant !== 'summon' && window.ppFx69BioLandung && window.ppFx69BioLandung(el)) return;
  if (opts.variant === 'summon') {
    // ★ app-fx-69 (Trailer-Look): Beschwörungskreis in der Brettebene, gedithertes Kartenerscheinen, Lichtsäule, Kraftstrom vom Helden — Pixelart-Leinwand. Läuft der Look, entfällt der CSS-Kreis unten;
    // Rückfall (Retro, reduzierte Bewegung, Schalter `__ppFx69Aus`, Zone nicht messbar): false → der alte Kreis.
    // Hat die Creature eine eigene Szene (app-fx-142), ersetzt diese Kreis, Säule und Strahlen; hier erscheint dann nur die Karte (`leise`).
    const leise = !!(window.ppFx142Hat && window.ppFx142Hat(opts.name));
    if (window.ppFx69Beschwoerung && window.ppFx69Beschwoerung(el, { color: farbe, leise })) return;
    if (leise) return;
    const wirt = el.closest('.board-plane-clip') || el.closest('.pz-plane-clip');
    const ebene = wirt && wirt.querySelector(':scope > .board-plane, :scope > .pz-board-plane');

    if (wirt && ebene) {
      // ★ v1209, Als Befund: „nicht mehr mittig unter der Karte und zu
      // weit unten". Ursache war der OBERFLAECHEN-MASSSTAB: der Wirt
      // liegt unter `zoom: var(--ui-scale)`, `getBoundingClientRect`
      // liefert aber echte Fensterpixel. Ungewandelt eingesetzt landet
      // der Kreis um genau diesen Faktor daneben — derselbe Fall, fuer
      // den `ppUiScale` seit v837 existiert (Als Befund 8.9. zu den
      // Untermenues). Im Kampffeld (`ui-noscale`) ist der Faktor 1.
      const massstab = ppUiScale(wirt);
      const bezug = wirt.getBoundingClientRect();
      const unten = document.createElement('div');
      unten.className = 'zone-land-fx zone-land-summon zone-land-summon-unter';
      unten.style.cssText =
        `left:${((r.left + r.width / 2 - bezug.left) / massstab).toFixed(1)}px;`
        + `top:${((r.top + r.height / 2 - bezug.top) / massstab).toFixed(1)}px;`
        + `--zfx-w:${(r.width / massstab).toFixed(1)}px;`
        + `--zfx-h:${(r.height / massstab).toFixed(1)}px;color:${farbe}`;
      unten.innerHTML =
        '<i class="zone-summon-ring zone-summon-ring-aussen"><b></b></i>'
        + '<i class="zone-summon-ring zone-summon-ring-innen"><b></b></i>';
      wirt.insertBefore(unten, ebene);
      setTimeout(() => unten.remove(), ZONE_FX_SUMMON_MS + 150);
    }

    const oben = document.createElement('div');
    oben.className = 'zone-land-fx zone-land-summon'
      + ((wirt && ebene) ? '' : ' zone-land-summon-ohne-wirt');
    oben.style.cssText = mitte + masse;
    const teileS = [
      '<i class="zone-land-glow"></i>',
      '<i class="zone-summon-shine"><b></b></i>',
      '<i class="zone-summon-beam"></i>',
    ];
    // Ohne Wirt (Zonen ausserhalb der Brettebene) muessen die Ringe hier
    // mitlaufen, sonst fehlt der Kreis ganz.
    if (!(wirt && ebene)) {
      teileS.push('<i class="zone-summon-ring zone-summon-ring-aussen"><b></b></i>',
                  '<i class="zone-summon-ring zone-summon-ring-innen"><b></b></i>');
    }
    const nW = sparsam ? 5 : 9;
    for (let i = 0; i < nW; i++) {
      // Irrlichter starten auf dem Kreis (also seitlich gestreut) und
      // steigen die Karte hinauf, leicht schlingernd.
      teileS.push(`<i class="zone-summon-wisp" style="`
        + `--wx:${((Math.random() - 0.5) * r.width * 1.3).toFixed(0)}px;`
        + `--wdx:${((Math.random() - 0.5) * 22).toFixed(0)}px;`
        + `--wdy:${(-r.height * (0.85 + Math.random() * 0.7)).toFixed(0)}px;`
        + `--wsize:${(2.5 + Math.random() * 3).toFixed(1)}px;`
        + `--wdur:${(760 + Math.random() * 420).toFixed(0)}ms;`
        + `--wdelay:${(Math.random() * 300).toFixed(0)}ms"></i>`);
    }
    teileS.push(...funkenHtml(n));
    oben.innerHTML = teileS.join('');
    schicht().appendChild(oben);
    if (funkenDaten.length) window.ppFx44Funken(oben, funkenDaten, farbe);
    setTimeout(() => oben.remove(), ZONE_FX_SUMMON_MS + 150);
    return;
  }

  const box = document.createElement('div');
  box.className = 'zone-land-fx';
  box.style.cssText = mitte + masse;

  // Schockringe + Aufleuchten (app-fx-49) laufen auf der Funken-Leinwand; ohne sie (Notbremse `__ppFxAlt`, Animationen aus, Modul fehlt) bleiben Ring und Schein als CSS-Knoten.
  const zusatz = (!!window.ppFx49Einschlag && !!window.ppFx44Funken && !window.__ppFxAlt) ? window.ppFx49Einschlag(r.width, r.height, farbe, window.ppFxZelle ? window.ppFxZelle(el) : 0) : null;
  const teile = zusatz ? funkenHtml(n) : ['<i class="zone-land-glow"></i>', '<i class="zone-land-ring"></i>', ...funkenHtml(n)];
  box.innerHTML = teile.join('');
  schicht().appendChild(box);
  if (funkenDaten.length) {
    const lauft = window.ppFx44Funken(box, funkenDaten, farbe, zusatz);
    if (zusatz && !lauft && window._playAnimations !== false) box.insertAdjacentHTML('afterbegin', '<i class="zone-land-glow"></i><i class="zone-land-ring"></i>');
  }
  setTimeout(() => box.remove(), ZONE_FX_MS + 150);
}

// ═══════════════════════════════════════════════════════════════
//  ★ v1210 — HANDKARTEN NEIGEN SICH VOM ZEIGER WEG
//
//  Als Vorgabe 18.9.: „Wenn man eine Karte in der Hand hin- und
//  herschiebt, werden die anderen Handkarten automatisch so bewegt,
//  dass ihre Anordnung sich an die neue Reihenfolge anpasst. Ich
//  moechte, dass die Handkarten sich, wenn sie dadurch bewegt werden,
//  auch von der aktuellen Cursorposition weg neigen."
//
//  Die Neigung faellt mit dem Abstand zum Zeiger ab: die Nachbarn der
//  Luecke kippen am staerksten weg, weiter aussen wird es schnell
//  ruhig. Quadratischer Abfall statt linear — linear sieht aus wie
//  ein Faecher, quadratisch wie ein Verdraengen.
//
//  KEIN React: die Werte gehen als CSS-Variable direkt an die Knoten.
//  Die Hand rendert waehrend eines Zuges ohnehin bei jeder Maus-
//  bewegung; hier noch Requisiten durchzureichen waere Arbeit ohne
//  Gegenwert, und die Uebergaenge macht CSS sowieso.
//
//  MESSUNG OHNE RUECKKOPPLUNG: gedreht wird die KARTE, gemessen wird
//  ihr Platz (`slot`), der nie gedreht ist — plus `offsetWidth` der
//  Karte, das vom `transform` unberuehrt bleibt. Wuerde man den
//  Kartenrahmen selbst messen, aendert die Neigung die Messung, die
//  Messung die Neigung, und das Ganze zittert.
// ═══════════════════════════════════════════════════════════════

// ★ v1211 (Als Vorgabe 18.9.): PAUSCHAL, nicht abgestuft. Der erste
// Anlauf liess die Neigung mit dem Abstand zum Zeiger abfallen — „sieht
// so leider gar nicht gut aus". Jetzt steht JEDE Handkarte im selben
// Winkel, nur die Richtung haengt davon ab, auf welcher Seite des
// Zeigers sie liegt. Damit ist die Hand waehrend des Ziehens eine klare
// Geste statt eines weichen Verlaufs.
//
// ★ v1212: 5 statt 30 Grad (Als Befund: „viel zu gross"). Die Neigung
// ist ein Hinweis, keine Faecherbewegung — bei 30 Grad kippten die
// Karten uebereinander und die Hand war nicht mehr zu lesen.
const HAND_TILT_GRAD = 5;

// ★★ v1216 — ERST MESSEN, DANN SCHREIBEN (Als Befund 18.9.:
// „die Rotation buggt leicht und es fuehlt sich laggy an, als wuerde
// da permanent irgendwas neuberechnet").
//
// Genau das tat es: die Schleife las einen Kasten, schrieb einen Wert,
// las den naechsten Kasten … Jede Schreiboperation macht den Stil
// ungueltig, jede folgende Messung erzwingt daraufhin ein neues Layout
// — zwoelf erzwungene Layouts JE MAUSBEWEGUNG. In einem Blatt mit
// `:has()`-Regeln kostet jede dieser Ungueltigkeiten zusaetzlich.
//
// Jetzt zwei getrennte Durchgaenge: alle Kaesten lesen, danach
// schreiben. Ein Layout je Bewegung statt zwoelf.
//
// Dazu zwei Sparbremsen:
//   • Gleicher Winkel wie zuletzt → gar nicht schreiben. Der Winkel
//     aendert sich nur, wenn der Zeiger eine Kartenmitte KREUZT.
//   • Hysterese: die Seite wechselt erst 10 px hinter der Mitte. Ohne
//     das flackert die Karte direkt unter dem Zeiger zwischen +5 und
//     -5 Grad — Als „die Rotation buggt leicht".
const HAND_TILT_TOTZONE = 10;

function applyHandTilt(slots, mouseX, opts) {
  opts = opts || {};
  const els = slots ? Array.from(slots) : [];
  if (!els.length) return;
  if (window._playAnimations === false) return;
  const innen = opts.inner || null;
  const grad = opts.grad != null ? opts.grad : HAND_TILT_GRAD;

  // ★★ v1217 — DIE LUECKE STATT DER MESSUNG (Als Befund 18.9.: „hier
  // zittern die anderen Handkarten immer noch beim Rotieren").
  //
  // Ursache war eine RUECKKOPPLUNG, die tiefer sitzt als meine
  // Messung: `calcDropIdx` bestimmt die Einfuegestelle, indem es die
  // Kartenplaetze MISST — und die Luecke verschiebt genau diese
  // Plaetze um eine Kartenbreite. Steht der Zeiger nahe einer Grenze,
  // wandert die Karte unter ihm hin und her, und mit ihr die Seite,
  // auf der sie liegt. Keine Hysterese auf Pixelebene hilft dagegen:
  // der Sprung ist so breit wie eine Karte.
  //
  // Beim Umsortieren in der Hand ist die Luecke aber bereits DIE
  // Zeigerposition, ausgedrueckt in Karten. Also wird gar nicht mehr
  // gemessen: was vor der Luecke steht, kippt nach links, was dahinter
  // steht, nach rechts. Unerschuetterlich, weil kein Layoutwert mehr
  // eingeht — und ganz nebenbei ohne einen einzigen Layout-Zwang.
  if (opts.gapIndex != null && opts.gapIndex >= 0) {
    const g = opts.gapIndex;
    els.forEach((el, i) => {
      const ziel = innen ? el.querySelector(innen) : el;
      if (!ziel) return;
      const neuerGrad = i < g ? -grad : grad;
      if (ziel._ppHandTilt === neuerGrad) return;
      ziel._ppHandTilt = neuerGrad;
      ziel.style.setProperty('--hand-tilt', neuerGrad + 'deg');
    });
    return;
  }

  // ── Durchgang 1: nur lesen ──
  const posten = [];
  for (const el of els) {
    const ziel = innen ? el.querySelector(innen) : el;
    if (!ziel) continue;
    const r = el.getBoundingClientRect();
    if (!r.width) continue;                       // gezogene Karte ist 0 breit
    // Gemessen wird der PLATZ, nicht die Karte: deren Rahmen dreht sich
    // mit, und eine Messung, die ihr eigenes Ergebnis beeinflusst,
    // kippt an der Grenze hin und her.
    posten.push({ ziel, mitte: r.left + (innen ? ziel.offsetWidth : r.width) / 2 });
  }

  // ── Durchgang 2: nur schreiben, und nur was sich aendert ──
  for (const { ziel, mitte } of posten) {
    const vorher = ziel._ppHandTilt;
    let neuerGrad;
    if (Math.abs(mitte - mouseX) < HAND_TILT_TOTZONE && vorher != null) {
      neuerGrad = vorher;                         // in der Totzone bleibt es
    } else {
      neuerGrad = mitte < mouseX ? -grad : grad;
    }
    if (vorher === neuerGrad) continue;
    ziel._ppHandTilt = neuerGrad;
    ziel.style.setProperty('--hand-tilt', neuerGrad + 'deg');
  }
}

// ═══════════════════════════════════════════════════════════════
//  ★★ v1218 — EIN HANDSYSTEM FUER BEIDE OBERFLAECHEN
//
//  Als Frage (18.9.): „Warum sind Puzzle-Mode-Drag/Drop und
//  Duell-Drag/Drop ueberhaupt verschieden?"
//
//  Verschieden ist nur der EINGABEWEG: das Duell zieht mit eigenen
//  Maus-Ereignissen am Fenster (es braucht Touch und Ablageziele im
//  gekippten Brett), der Editor mit HTML5-Drag&Drop. Die LOGIK
//  darunter war dagegen zweimal dasselbe, zweimal getippt — der
//  Kommentar an `tropfIndex` verwies woertlich auf `calcDropIdx`, und
//  beide wurden an verschiedenen Tagen gegen DENSELBEN Fehler
//  nachgebessert (Index-Raeume 28.8., Luecken-Flackern 18.9.). Genau
//  diese Sorte Doppelung driftet auseinander.
//
//  Also liegt die Logik jetzt hier: Tropfstelle, Umsortieren,
//  Anzeigeliste mit Luecke. Der Eingabeweg bleibt, wo er ist — eine
//  Vereinheitlichung DORT wuerde die Schwaeche des Duells (Zustand je
//  Mausbewegung) in den Editor tragen, der heute sauber laeuft.
// ═══════════════════════════════════════════════════════════════

/**
 * Tropfstelle einer Handreihe: der Index, an dem die gezogene Karte
 * beim Loslassen landet. Gezaehlt wird OHNE die gezogene Karte (der
 * Selektor schliesst sie aus) — Ergebnis also 0..n.
 *
 * `kasten` darf ein Element oder ein Selektor sein.
 */
function handDropIndex(kasten, mouseX, opts) {
  opts = opts || {};
  const wurzel = (typeof kasten === 'string') ? document.querySelector(kasten) : kasten;
  if (!wurzel) return 0;
  const sel = (opts.slots || '*') + (opts.skip ? `:not(${opts.skip})` : '');
  const plaetze = wurzel.querySelectorAll(sel);
  for (let i = 0; i < plaetze.length; i++) {
    const r = plaetze[i].getBoundingClientRect();
    if (mouseX < r.left + r.width / 2) return i;
  }
  return plaetze.length;
}

/**
 * Karte innerhalb einer Liste verschieben. Beide Indizes zaehlen im
 * SELBEN Raum: `nachIdx` kommt von `handDropIndex` und ist bereits
 * ohne die gezogene Karte gerechnet, hier wird also NICHT zusaetzlich
 * abgezogen. (Genau diese Vermischung war Als Befund vom 28.8.: „ganz
 * nach rechts geht nicht" — die letzte Position war unerreichbar.)
 */
function handMove(liste, vonIdx, nachIdx) {
  const neu = [...liste];
  const [k] = neu.splice(vonIdx, 1);
  neu.splice(nachIdx, 0, k);
  return neu;
}

/**
 * Anzeigeliste einer Hand mit der Zieh-Luecke.
 *
 * Die gezogene Karte BLEIBT in der Liste (ihr DOM-Knoten muss fuer die
 * Touch-Verfolgung bestehen; sichtbar versteckt sie die Render-Seite).
 * Deshalb hier das `+1`: die Luecke wird in einem Raum eingesetzt, in
 * dem die Karte noch drinsteht, `dropIdx` aber ohne sie gezaehlt hat.
 */
function handItemsWithGap(liste, dragIdx, dropIdx) {
  const items = liste.map((c, i) => ({ card: c, origIdx: i, isGap: false }));
  if (dragIdx == null || dropIdx == null) return items;
  let einfuegen = dropIdx;
  if (einfuegen >= dragIdx) einfuegen++;
  items.splice(einfuegen, 0, { card: null, origIdx: -1, isGap: true });
  return items;
}

// ★★ v1217 — DER ZIEH-SCHALTER SITZT AN DEN HANDREIHEN, NICHT AN
// `<html>` (Als Befund 18.9.: „es fuehlt sich spuerbar ruckelig an,
// wenn man initial eine Karte greift").
//
// Die Klasse lag bis v1216 auf dem Wurzelelement, und die Hover-Regeln
// begannen mit `html:not(.pp-card-dragging)`. Jeder Wechsel dieser
// Klasse zwingt den Browser damit, das GANZE Dokument gegen ein
// 690-KB-Blatt neu abzugleichen — einmal beim Greifen, einmal beim
// Loslassen. Genau der Ruckler.
//
// Jetzt traegt jede Handreihe die Klasse selbst; die Ungueltigkeit
// bleibt in diesen Teilbaeumen. Dieselbe Funktion bedient Kampf und
// Editor, damit es nur EINE Liste der Reihen gibt.
const HAND_REIHEN_SELEKTOR = [
  '.game-hand-cards',
  '.game-hand-me .game-hand-creation-cards',
  '.game-hand-opp',
  '.pz-hand-cards',
  // ★ v1219: das Brett zaehlt mit — auch dort hebt sich beim Hovern
  // eine Karte, und auch dort soll das waehrend eines Zuges ruhen.
  '.board-plane',
].join(', ');

/**
 * Zieh-Flagge auf allen Bereichen, die Hover-Hervorhebungen tragen.
 *
 * `ziel` (optional) ist der Selektor der Reihe, ueber der der Zeiger
 * gerade steht — sie bekommt zusaetzlich `pp-drop-aktiv` und leuchtet
 * damit als Ablageziel auf. ★ v1219 (Als Vorgabe): Der Puzzle-Editor
 * macht das schon lange (dort hing es als Inline-Stil an zwei
 * Stellen); jetzt liegt das Aussehen einmal in style.css und beide
 * Oberflaechen benutzen es. Kosten: zwei Klassenwechsel je Zug, kein
 * Rechenaufwand waehrend der Bewegung.
 */
function setHandDragFlag(an, ziel) {
  // ★★ v1232 (Als Befund, dritter Anlauf: „auch das hat es nicht
  // gefixt"). Die Flagge lag als KLASSE an den Handreihen — und React
  // besitzt deren `className`. Im Editor steht dort
  // `'pz-hand-cards' + (dragOverZone === … ? ' pp-drop-aktiv' : '')`:
  // der Wert AENDERT sich waehrend des Zuges, React schreibt das
  // Attribut also neu und wischt dabei jede von aussen gesetzte Klasse
  // weg. Der Riegel war damit die meiste Zeit gar nicht da.
  //
  // Im Duell steht dort ein fester String — React fasst das Attribut
  // nach dem Einhaengen nie wieder an, die Klasse ueberlebte. Genau
  // deshalb trat es NUR im Editor auf.
  //
  // Deshalb jetzt ein DATENATTRIBUT: `data-pp-dragging` steht in keinem
  // JSX, React verwaltet es nicht und laesst es in Ruhe.
  for (const el of document.querySelectorAll(HAND_REIHEN_SELEKTOR)) {
    if (an) el.dataset.ppDragging = '1'; else delete el.dataset.ppDragging;
    delete el.dataset.ppDrop;
  }
  if (an && ziel) {
    for (const el of document.querySelectorAll(ziel)) el.dataset.ppDrop = '1';
  }
}

function clearHandTilt(slots, opts) {
  opts = opts || {};
  for (const el of (slots ? Array.from(slots) : [])) {
    const ziel = opts.inner ? el.querySelector(opts.inner) : el;
    if (!ziel) continue;
    ziel._ppHandTilt = undefined;                 // Merker mit zuruecksetzen
    ziel.style.removeProperty('--hand-tilt');
  }
}

// ═══════════════════════════════════════════════════════════════
//  ★★ v1233 — DAS HANDFAECHER (Als Vorgabe 19.9.)
//
//  „Die Karten in den Haenden beider Spieler, im laufenden Duell und
//  im Puzzle-Editor, sollen leicht aufgefaechert dargestellt sein."
//
//  EINE Geometrie fuer alle vier Haende (Duell eigen/gegnerisch,
//  Editor eigen/gegnerisch) — aus demselben Grund, aus dem seit v1218
//  auch Tropfstelle und Umsortieren hier liegen: zwei Fassungen
//  desselben Faechers driften auseinander, sobald eine davon einmal
//  nachgebessert wird.
//
//  ZWEI BESTANDTEILE, und die Trennung ist der ganze Trick:
//    • `--fan-rot`  — der Winkel. Er sitzt IMMER auf der Karte.
//    • `--fan-lift` — der Bogen. Er sitzt dort, wo die Fluege messen:
//      im Duell auf dem HANDPLATZ (`.hand-slot`), sonst auf der Karte
//      selbst, weil es dort keinen Platz gibt.
//
//  Warum das so sein MUSS: rund ein Dutzend Stellen im Kampfbrett
//  bestimmen ihren Landepunkt ueber `getBoundingClientRect` einer
//  Handkarte oder ihres Platzes. Ein gedrehter Kasten liefert dort den
//  ACHSENPARALLELEN Huellkasten — breiter und hoeher als die Karte,
//  linke obere Ecke daneben. Deshalb:
//    – Der Platz wird nie gedreht (nur verschoben) → alle Messungen,
//      die den Platz nehmen, sehen die Karte weiterhin dort, wo sie
//      wirklich liegt, MITSAMT Bogen. Kein einziger Flug musste dafuer
//      angefasst werden.
//    – Wo die Karte selbst der Platz ist, dreht sie um ihre MITTE
//      (`transform-origin: 50% 50%`). Unter einer Drehung um die Mitte
//      ist die Mitte des Huellkastens gleich der Kartenmitte — und die
//      Messungen dort rechnen ohnehin mit der Mitte.
//  Genau dieselbe Ueberlegung steht seit v1210 hinter den zwei
//  Drehpunkten der Neigung; das Faecher benutzt sie weiter.
//
//  DER BOGEN HAENGT AM AUSSENRAND, nicht an der Mitte: die aeusserste
//  Karte behaelt Hub 0, die mittlere steigt. Das ist kein
//  Schoenheitsentscheid — drei Fluege projizieren den Landeplatz einer
//  noch nicht existierenden Karte aus dem LETZTEN Platz („die Hand ist
//  zentriert, eine Karte mehr rueckt die Reihe"). Haengt der Bogen
//  aussen, bleibt diese Projektion ohne Umrechnung richtig.
// ═══════════════════════════════════════════════════════════════

// Die Stellschrauben des Faechers, alle an einem Ort.
const FAECHER = {
  schrittGrad: 3.0,   // Winkel je Karte ab der Mitte
  maxGrad: 9,         // Halbspanne, gedeckelt — sonst kippt eine
                      // volle Hand uebereinander
  // ★★ v1240 (Als Befund 19.9.: „die Karten formen noch keinen
  // richtigen Bogen, weil ihre Hoehe nicht skaliert … eher eine
  // schiefe Treppe"). Der Hub stand als feste Pixelzahl da und ist
  // seit v1234/v1235 nicht mitgewachsen: 10 px waren auf einer
  // 90-px-Karte 11 %, auf der heutigen 130-px-Karte nur noch 7,7 % —
  // sichtbar blieb fast nur die Drehung, und die allein liest sich
  // als Treppe. Jetzt ist der Hub ein ANTEIL DER KARTENHOEHE; er
  // waechst damit automatisch mit jeder weiteren Massaenderung.
  bogenAnteil: 0.28,  // Hub der mittleren Karte, in Kartenhoehen
  // ★★ v1246 (Als Befund 19.9.: „die aeussersten Handkarten stehen zu
  // hoch — der vertikale Abfall je Karte ist zu klein"). Er hat recht,
  // und die reine Parabel ist daran schuld: sie faellt zu den Raendern
  // hin zwar am staerksten, aber der Schritt von der aeussersten zur
  // zweiten Karte blieb trotzdem klein (bei 16 Karten 6 px). Der
  // Exponent zieht die Kurve nach oben: oben flacher, zu den Raendern
  // hin steiler. Bei 16 Karten faellt die aeusserste damit 13 px unter
  // ihre Nachbarin statt 6 — die Reihe liest sich als Bogen, nicht
  // als fast gerade Linie mit haengenden Enden.
  bogenSchaerfe: 0.7,
  vollAb: 5,          // ab so vielen Karten der volle Bogen
  // ★ v1244 (Als Vorgabe 19.9.: „beim Gegner ist der Faechereffekt
  // deutlich zu ausgepraegt, schraube ihn um zwei Drittel herunter").
  // Gilt fuer BEIDES — Winkel wie Bogen —, sonst bliebe die
  // Gegnerhand gedreht und nur flach, was wie ein Fehler aussaehe.
  gegnerAnteil: 1 / 3,
};

/**
 * Winkel und Hub einer Handkarte.
 *
 * @param {number} index  Platz in der Reihe, 0-basiert
 * @param {number} anzahl Karten in der Reihe
 * @param {object} opts   { seite: 'me' | 'opp' }
 * @returns {{rot: number, lift: number}} Grad und Kartenhoehen
 *          (lift negativ = nach oben)
 */
function handFanGeometry(index, anzahl, opts) {
  const seite = (opts && opts.seite) === 'opp' ? -1 : 1;
  const halb = (anzahl - 1) / 2;
  if (!(halb > 0) || !(index >= 0)) return { rot: 0, lift: 0 };
  const s = index - halb;                      // -halb … +halb
  const t = s / halb;                          // -1 … +1
  // Gedeckelte Spanne: bei wenigen Karten der volle Schritt, bei
  // vielen so viel, dass die aeusserste `maxGrad` nicht ueberschreitet.
  const schritt = Math.min(FAECHER.schrittGrad, FAECHER.maxGrad / halb);
  // Flache Haende bekommen einen flacheren Bogen — zwei Karten sollen
  // nicht wirken, als haelte man ein Blatt von zehn.
  const tiefe = Math.min(1, (anzahl - 1) / (FAECHER.vollAb - 1));
  // Die Gegnerhand faechert flacher — ihre Karten sind Information,
  // keine Bedienflaeche (v1244).
  const staerke = seite < 0 ? FAECHER.gegnerAnteil : 1;
  return {
    rot:  seite * staerke * s * schritt,
    // Einheitenlos und in KARTENHOEHEN: die Umrechnung in Bildpunkte
    // macht style.css mit `--hand-card-h`.
    lift: seite * staerke * -FAECHER.bogenAnteil * tiefe
      * Math.pow(1 - t * t, FAECHER.bogenSchaerfe),
  };
}

// Die Stilobjekte werden gemerkt: React vergleicht `style` Schluessel
// fuer Schluessel, und eine Hand rendert bei jeder Mausbewegung neu.
// Gleiche Eingabe → gleiches Objekt → React fasst das Attribut nicht an.
const _faecherCache = new Map();

/**
 * Das `style`-Objekt fuer einen Handplatz (bzw. eine Handkarte, wo es
 * keinen Platz gibt). Enthaelt NUR die beiden Variablen; wie sie
 * wirken, steht in style.css („HANDFAECHER").
 *
 * `--fan-lift` ist bewusst EINHEITENLOS und in KARTENHOEHEN gerechnet:
 * die Umrechnung in Bildpunkte multipliziert in CSS mit
 * `--hand-card-h`. Eine px-Zahl von hier wuerde bei der naechsten
 * Massaenderung wieder zurueckbleiben (v1240).
 */
function handFanStyle(index, anzahl, opts) {
  const seite = (opts && opts.seite) === 'opp' ? 'opp' : 'me';
  const schluessel = `${seite}|${index}|${anzahl}`;
  let stil = _faecherCache.get(schluessel);
  if (stil) return stil;
  const g = handFanGeometry(index, anzahl, { seite });
  stil = {
    '--fan-rot': g.rot.toFixed(2) + 'deg',
    '--fan-lift': g.lift.toFixed(4),
    // ★★ v1241 (Als Vorgabe 19.9.): „immer die linke Karte ueber der
    // rechts neben ihr". Von allein gilt das Gegenteil — spaeter im
    // DOM heisst spaeter gezeichnet, also laege die RECHTE oben.
    // Deshalb eine absteigende Ebene je Platz. Auf der Gegnerseite
    // aufsteigend: ihre Hand ist gespiegelt, „links" ist dort von
    // unserer Seite aus rechts.
    // Bleibt klein (Handgroesse), damit die gehoverte Karte mit ihrer
    // 60 weiterhin ueber allem liegt.
    '--fan-z': String(seite === 'opp' ? index + 1 : Math.max(1, anzahl - index)),
  };
  // Der Cache deckt jede Handgroesse mal jeden Platz mal zwei Seiten
  // ab — ein paar hundert Eintraege. Der Riegel ist nur dagegen, dass
  // ein Fehlaufruf ihn unbegrenzt fuellt.
  if (_faecherCache.size < 2000) _faecherCache.set(schluessel, stil);
  return stil;
}

/**
 * Der groesste Hub, den eine Hand dieser Groesse erreicht — in
 * Kartenhoehen, also dieselbe Einheit wie `lift`. Die Handreihe haengt
 * ihn als `--hand-max-lift` an sich; style.css rechnet daraus aus, wie
 * weit die Hand oben aus ihrer Leiste ausbricht, und senkt sie um ein
 * Drittel davon ab (Als Vorgabe 19.9.).
 */
function handFanMaxLift(anzahl, opts) {
  if (!(anzahl > 1)) return 0;
  const tiefe = Math.min(1, (anzahl - 1) / (FAECHER.vollAb - 1));
  // Dieselbe Daempfung wie in der Geometrie, sonst senkte sich die
  // Gegnerhand um einen Ueberstand, den sie gar nicht mehr hat.
  const staerke = (opts && opts.seite) === 'opp' ? FAECHER.gegnerAnteil : 1;
  return FAECHER.bogenAnteil * tiefe * staerke;
}

/**
 * Der ECHTE Kasten einer Handkarte, also der ungedrehte — plus ihr
 * Faecherwinkel. Fuer jeden Flug, der eine gefaecherte Karte messen
 * muss, statt `getBoundingClientRect` direkt.
 *
 * Rechenweg ohne Einheitenmischung: der Huellkasten einer um θ
 * gedrehten w×h-Karte ist W = w·|cos| + h·|sin|, H = w·|sin| + h·|cos|.
 * Zwei Gleichungen, zwei Unbekannte — nach w und h aufgeloest. Die
 * MITTE bleibt unter einer Drehung um die Mitte ohnehin liegen, also
 * genuegt sie als Anker. (Bewusst nicht `offsetWidth`: das ist eine
 * Layout-Groesse, `getBoundingClientRect` liefert unter `zoom` etwas
 * anderes — beides zu mischen ginge nur zufaellig gut.)
 */
function handFanCardBox(el) {
  if (!el) return null;
  // Der PLATZ wird nie gedreht (style.css) — sein Kasten ist schon der
  // echte, und die Karte darin liegt genau darauf. Wer die Karte
  // uebergibt, meint denselben Kasten; deshalb hier beide Faelle auf
  // den Platz zurueckfuehren, sobald es einen gibt. Zurueckgedreht
  // werden muss nur dort, wo die Karte SELBST der Platz ist.
  const platz = el.closest ? el.closest('.hand-slot') : null;
  const knoten = platz || el;
  const r = knoten.getBoundingClientRect();
  const mx = r.left + r.width / 2;
  const my = r.top + r.height / 2;
  const rot = parseFloat(knoten.style && knoten.style.getPropertyValue
    ? knoten.style.getPropertyValue('--fan-rot') : '') || 0;
  if (!rot || platz) {
    return { left: r.left, top: r.top, width: r.width, height: r.height, cx: mx, cy: my, rot };
  }
  const bog = Math.abs(rot) * Math.PI / 180;
  const c = Math.cos(bog), s = Math.sin(bog);
  const det = c * c - s * s;                    // > 0 solange |θ| < 45°
  const w = det > 0.05 ? (r.width * c - r.height * s) / det : r.width;
  const h = det > 0.05 ? (r.height * c - r.width * s) / det : r.height;
  return { left: mx - w / 2, top: my - h / 2, width: w, height: h, cx: mx, cy: my, rot };
}

// ═══════════════════════════════════════════════════════════════
//  ★ v1210 — KLAENGE FUER ZIEHEN UND ABLEGEN (Als Vorgabe 18.9.)
//
//  Vier Momente, EINE Stelle — damit Kampf, Puzzle-Editor und
//  Deck-Bauer nicht drei verschiedene Handschriften bekommen. Die
//  Auswahl steht hier und nicht in den Aufrufern, damit sie sich an
//  genau einem Ort aendern laesst.
//
//  Die Klaenge sind nach ihrem gemessenen Charakter gewaehlt, nicht
//  nach ihrem Namen: `ui_click` ist kurz und hell (0,25 s, 95 % der
//  Energie im ersten Fuenftel) — heruntergestimmt ein Anheben;
//  `draw` ist der kurze Kartenrutscher; `ui_cancel` faellt ab.
//  `placement` (1,07 s, dunkel) spielt die Engine beim Landen
//  ohnehin, hier kommt beim Loslassen nur ein leiser Tick dazu.
// ═══════════════════════════════════════════════════════════════
//  ★ v1211 — PEGEL (Als Befund 18.9.: „viel zu leise, beim Pick-Up
//  hoere ich GAR NICHTS"). Nachgerechnet: `ui_click` traegt eine
//  Eigenlautstaerke von 0,5 (`SFX_VOLUME_OVERRIDES`), darauf liegt der
//  globale Daempfer von 0,33 — mit meinen 0,38 kam der Anhebe-Klang bei
//  rund 6 % Pegel heraus, also gar nicht. Werte ueber 1 sind hier
//  ausdruecklich zulaessig; die Zahlen unten sind so gewaehlt, dass am
//  Ausgang ~0,26 bis 0,36 der Nutzerlautstaerke stehen — auf einer
//  Hoehe mit `placement` (1 x 1 x 0,33 = 0,33), dem Klang, gegen den
//  sie sich behaupten muessen.
const CARD_DRAG_SFX = {
  // ★ v1213: `pickup` ENTFAELLT (Als Befund 18.9.) — siehe onMove
  // im Kampfbrett. Kein toter Eintrag hier, damit ihn niemand
  // versehentlich wieder anschliesst. (27.10.: auch im Puzzle-Editor
  // wieder gestrichen — „der Sound beim Aufnehmen ist lästig".)
  reorder: { name: 'draw',      opts: { volume: 1.1, rate: 1.12, dedupe: 50 } },  // → .363
  release: { name: 'ui_click',  opts: { volume: 1.6, rate: 1.30, dedupe: 50 } },  // → .264
  cancel:  { name: 'ui_cancel', opts: { volume: 1.0, dedupe: 60 } },              // → .330
};
function playCardDragSFX(art) {
  const e = CARD_DRAG_SFX[art];
  if (e && window.playSFX) window.playSFX(e.name, e.opts);
}

/** Bequemlichkeit: Einschlag auf das erste Element eines Selektors. */
function spawnZoneLandFxAt(selektor, opts) {
  spawnZoneLandFx(document.querySelector(selektor), opts);
}

/**
 * Mehrere Einschlaege auf einmal — GESTAFFELT.
 *
 * Ein Zustandssprung kann viele Plaetze gleichzeitig fuellen: der
 * Spielstart legt sechs Helden und ein Dutzend Abilities auf einen
 * Schlag, ein geladenes Puzzle das ganze Brett. Achtzehn Einschlaege
 * im selben Bild sind kein Effekt mehr, sondern ein Blitz. Also 45 ms
 * Versatz je Platz und eine Obergrenze — was darueber liegt, ist
 * ohnehin ein Aufbau und keine Platzierung.
 */
const ZONE_FX_MAX_BATCH = 14;
function spawnZoneLandFxBatch(liste) {
  if (!Array.isArray(liste) || !liste.length) return;
  liste.slice(0, ZONE_FX_MAX_BATCH).forEach((e, i) => {
    if (i === 0) { spawnZoneLandFxAt(e.selector, e); return; }
    setTimeout(() => spawnZoneLandFxAt(e.selector, e), i * 45);
  });
}

/**
 * Aussehen eines Einschlags aus der Karte: Farbe nach `typeColor`, und
 * fuer Kreaturen die Beschwoerungs-Variante.
 *
 * Kreatur ist hier: Kartentyp mit „Creature" im Namen (`Creature`,
 * `Creature/Token`) ODER ein Token MIT HP — die Spielsteine mit HP
 * (Mummy, Invader, Leprochaun, Biomancy) stehen als Kreatur auf dem
 * Brett, der Pollution Token und die Puppets nicht.
 */
function zoneLandStyle(cardName) {
  const c = cardName ? window.CARDS_BY_NAME[cardName] : null;
  if (!c) return { color: '#fbe181', variant: null };
  const t = c.cardType || '';
  const istKreatur = t.includes('Creature') || (t === 'Token' && c.hp != null);
  // ★ Ability = BLAU (Zonenfarbe der Fähigkeiten, wie Hero lila / Surprise rot / Support gelb): Landung, Kartenflug und Stufenaufstieg zeigen dieses Blau (app-fx-49/48); alle anderen Typen unverändert.
  return { color: t === 'Ability' ? '#4580f6' : typeColor(t), variant: istKreatur ? 'summon' : null };
}

// Gallery panel dimensions
const GALLERY_W = 400;
const TOP_BAR_H = 41; // top bar approximate height

// ── BEDIENUNG PER FINGER (v837, Als Vorgaben 8.9.) ─────────────────────
//   • Langdruck (400 ms, ohne Bewegung) → Tooltip. Bis v836 loeste der
//     Langdruck auf Android zusaetzlich `contextmenu` aus, und das rief
//     `onRightClick` — im Deck-Editor die Schnell-Hinzufuegung. Darum
//     landete beim Nachschauen jedes Mal eine Karte im Deck. Jetzt wird
//     `contextmenu` aus einer Beruehrung ignoriert.
//   • DOPPELTIPP → `onRightClick` — kommt seit v838 zentral als
//     synthetisches `contextmenu` (siehe „DOPPELTIPP = RECHTSKLICK"). Ein
//     Einzeltipp wartet deshalb DOUBLE_TAP_MS auf einen zweiten, bevor
//     `onClick` feuert — nur wenn es ueberhaupt eine Doppeltipp-Aktion gibt.
//   • `onTouchDragStart(e)`: Haken fuer den Aufrufer, der eine Karte per
//     Finger ziehbar machen will (Deck-Editor-Galerie: [[app-deckbuilder]]).
//     Wird zusaetzlich zum Langdruck-Timer bei `touchstart` gerufen.
function CardMini({ card, onClick, onRightClick, count, maxCount, dimmed, style, dragData, inGallery, isCover, skins, onTouchDragStart, noTooltip, rarity: rarityProp }) {
  const [tt, setTT] = useState(null);
  const tapRef = useRef({ at: 0, timer: null });
  useEffect(() => () => clearTimeout(tapRef.current.timer), []);
  // Rarity der Karteninstanz (Prop vor card.rarity, Test-Schalter vor beidem): das Bild zeigt die Basiskarte der Stufe, CardFoil legt den Effekt darüber.
  const rar = ppRarityOf(card, rarityProp);
  const imgUrl0 = cardImageUrl(card.name, skins);
  const imgUrl = ppRarityUrl(imgUrl0, rar);
  const ttCard = rar !== 'common' && card.rarity !== rar ? { ...card, rarity: rar } : card;   // Tooltip trägt dieselbe Rarity (animiert)

  // Use shared board tooltip if available (game context), otherwise inline tooltip
  const useSharedTooltip = !!window._boardTooltipSetter;

  // Sync with global tap-tooltip state (dismiss when another card is tapped)
  useEffect(() => {
    if (!window._isTouchDevice) return;
    const sync = (activeCard) => {
      if (activeCard !== card.name) {
        setTT(false);
      }
    };
    window._tapTooltipSetters.add(sync);
    return () => window._tapTooltipSetters.delete(sync);
  }, [card.name]);

  const show = (e) => {
    if (noTooltip) return;
    if (window.activeDragData || window.deckDragState) return;
    // Touch (Handy-Befund, Eye of Ren): Ein Tipp schiebt Maus-Ereignisse nach — auch die Schein-Mausbewegung des Browsers, wenn sich unter dem ruhenden Finger das Bild ändert (die Galerie öffnet
    // sich genau dort, wo eben „Bestätigen" angetippt wurde). Diese Karte war nie unter dem Finger: kein Tooltip, er bliebe per Touch festgehalten und deckte „Abbrechen" ab.
    if (window._isTouchDevice && window._ppTouchTarget && performance.now() - (window._ppTouchAt || 0) < 900
        && e && e.currentTarget && !e.currentTarget.contains(window._ppTouchTarget)) return;
    if (useSharedTooltip) {
      // Gewählter Skin gilt auch im Tooltip (CardTooltipContent liest `_skinUrl`).
      window._boardTooltipSetter(skins && skins[card.name] ? { ...ttCard, _skinUrl: imgUrl0 } : ttCard);
    } else {
      setTT(true);
    }
  };
  const hide = () => {
    if (noTooltip) return;
    if (useSharedTooltip) {
      window._boardTooltipSetter(null);
    } else {
      setTT(false);
    }
  };
  // Sicherheitsnetz fuer den Inline-Tooltip (Maus): kommt `mouseleave` nie an — etwa weil React die Karte beim
  // Umsortieren (Draft-Sammlung per Drag) im DOM versetzt, waehrend der Zeiger darauf steht —, bliebe er
  // haengen, bis man genau diese Karte erneut betritt und verlaesst. Solange er offen ist, schliesst ihn die
  // naechste Zeigerbewegung ausserhalb der Karte.
  const cardElRef = useRef(null);
  useEffect(() => {
    if (!tt || useSharedTooltip || window._isTouchDevice) return;
    const onMove = (e) => {
      const el = cardElRef.current;
      if (el && !el.contains(e.target)) setTT(false);
    };
    document.addEventListener('pointermove', onMove, true);
    return () => document.removeEventListener('pointermove', onMove, true);
  }, [tt, useSharedTooltip]);
  // Touch: long-press to show tooltip, quick tap for action
  const handleClick = (e) => {
    if (window._isTouchDevice && window._longPressFired) {
      // Long-press just ended — don't fire click action
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (window._isTouchDevice && onRightClick) {
      const tap = tapRef.current;
      const seq = window._ppDoubleTapSeq;
      clearTimeout(tap.timer);
      tap.timer = setTimeout(() => {
        tap.timer = null;
        if (window._ppDoubleTapSeq !== seq) return; // war der erste Tipp eines Doppeltipps
        onClick && onClick(e);
      }, DOUBLE_TAP_MS);
      return;
    }
    onClick && onClick(e);
  };
  const handleTouchStart = (e) => {
    if (!window._isTouchDevice) return;
    window._longPressFired = false;
    window._longPressTimer = setTimeout(() => {
      window._longPressFired = true;
      if (noTooltip) return;
      setTapTooltip(card.name);
      if (useSharedTooltip) window._boardTooltipSetter(ttCard); else setTT(true);
    }, LONG_PRESS_MS);
    if (onTouchDragStart) onTouchDragStart(e);
  };
  const handleContextMenu = (e) => {
    e.preventDefault();
    const ne = e.nativeEvent;
    if (ne && ne._ppDoubleTap) { clearTimeout(tapRef.current.timer); onRightClick && onRightClick(); return; }
    // Echter Langdruck aus einer Beruehrung: nichts — das ist der Tooltip.
    // (Wird zentral schon abgefangen; doppelter Boden.)
    const pt = ne && ne.pointerType;
    if (pt === 'touch' || pt === 'pen' || window._touchActive) return;
    onRightClick && onRightClick();
  };
  const onDragStart = (e) => {
    if (dragData) {
      e.dataTransfer.setData('application/json', JSON.stringify(dragData));
      e.dataTransfer.effectAllowed = 'move';
      window.activeDragData = dragData;
    } else e.preventDefault();
    setTT(false);
  };
  const onDragEnd = () => { window.activeDragData = null; };
  return (
    <>
      <div ref={cardElRef} className={'card-mini ' + typeClass(card.cardType) + (dimmed ? ' dimmed' : '') + (isCover ? ' card-mini-cover' : '')}
        style={style}
        draggable={!!dragData}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onContextMenu={handleContextMenu}
        onMouseEnter={show} onMouseLeave={hide}
        data-card-mini={card.name} data-in-gallery={inGallery ? '1' : undefined} data-rarity={rar && rar !== 'common' ? rar : undefined}>
        <CardFoil card={card} rarity={rar} skin={skinOfUrl(imgUrl)} />
        {imgUrl ? (
          <img src={imgUrl} alt={card.name} loading="lazy" decoding="async"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', borderRadius:1 }}
            draggable={false} />
        ) : (
          <>
            <div>
              <div className="card-name">{card.name}</div>
              <div className="card-type" style={{ color: typeColor(card.cardType) }}>
                {card.cardType}{card.subtype ? ' · ' + card.subtype : ''}
              </div>
            </div>
            <div className="card-stats">
              {card.level != null && <span>Lv{card.level}</span>}
              {card.hp != null && <span style={{ color: '#ff6666' }}>♥{card.hp}</span>}
              {card.atk != null && <span style={{ color: '#ff9b3a' }}>⚔{card.atk}</span>}
              {card.cost != null && <span style={{ color: '#1ca9fd' }}>◆{cardCostText(card)}</span>}
            </div>
          </>
        )}
        {count != null && (
          <div className="card-count" style={{ color: count >= maxCount && maxCount !== '∞' ? 'var(--danger)' : 'var(--accent3)',
            background: 'rgba(0,0,0,.7)', padding: '1px 4px', borderRadius: 2, zIndex: 1 }}>
            {count}/{maxCount === Infinity ? '∞' : maxCount}
          </div>
        )}
      </div>
      {tt && !useSharedTooltip && <CardSideTooltip card={ttCard} imgUrl={imgUrl0} inGallery={inGallery} />}
    </>
  );
}

/**
 * ★ v1291 — Der Karten-Tooltip der Menues (Daily, Deck-Ansichten, Galerie …)
 * als eigener Baustein. Vorher stand er nur inline in CardMini; jetzt nutzt
 * ihn auch das Spielerprofil-Popup (Als Vorgabe 23.9.: „dieselbe Position
 * und Groesse wie im Daily-Modus"). Rechte bildschirmhohe Leiste, Breite
 * GALLERY_W; die Mobil-Regeln (`.card-tooltip` in style.css) und das
 * Mausrad-Scrollen (`.card-tooltip-info`, App-weiter Wheel-Handler in
 * app-main) greifen damit automatisch fuer beide.
 */
/**
 * ★ Breiter, mit dem Finger greifbarer Bildlaufstreifen für Galerien auf Touch-Geräten (Als Befund 2.11.: „die Scrollbar für Kartengalerien auf Mobile ist zu
 * schmal und schwer zu scrollen"). Die nativen Leisten sind auf dem Handy ein dünner, kurz sichtbarer Strich. Der Streifen liegt absolut rechts im
 * Elternelement (das `position: relative` sein muss), folgt `scrollRef.current` (Scrollen, Größe, Inhalt) und lässt sich am Griff ziehen oder durch Tippen
 * auf die Spur setzen. Pointer-Ereignisse mit Capture; `touch-action: none` hält die Seite still. Stil: `.pp-bildlauf-spur` / `.pp-bildlauf-griff` (style.css).
 */
function TouchScrollbar({ scrollRef }) {
  const spur = useRef(null), griff = useRef(null), zug = useRef(null);
  const nachziehen = useCallback(() => {
    const el = scrollRef.current, sp = spur.current, gr = griff.current;
    if (!el || !sp || !gr) return;
    if (!(el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 1)) { sp.style.display = 'none'; return; }
    sp.style.display = '';
    const h = sp.clientHeight, gh = Math.max(56, Math.min(h, h * el.clientHeight / el.scrollHeight));
    const pos = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    gr.style.height = gh + 'px'; gr.style.top = Math.round(pos * (h - gh)) + 'px';
  }, [scrollRef]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    el.addEventListener('scroll', nachziehen, { passive: true });
    const ro = new ResizeObserver(nachziehen); ro.observe(el);
    const mo = new MutationObserver(nachziehen); mo.observe(el, { childList: true, subtree: true });   // Seitenwechsel, Filter: der Inhalt wird länger/kürzer
    nachziehen();
    return () => { el.removeEventListener('scroll', nachziehen); ro.disconnect(); mo.disconnect(); };
  }, [scrollRef, nachziehen]);
  const zuSpurPosition = (clientY) => {
    const el = scrollRef.current, sp = spur.current, gr = griff.current;
    if (!el || !sp || !gr) return;
    const r = sp.getBoundingClientRect(), gh = gr.clientHeight;
    const anteil = Math.min(1, Math.max(0, (clientY - r.top - gh / 2) / Math.max(1, r.height - gh)));
    el.scrollTop = anteil * (el.scrollHeight - el.clientHeight);
  };
  const runter = (e) => {
    e.stopPropagation();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* ohne Capture */ }
    zug.current = true;
    zuSpurPosition(e.clientY);
  };
  const bewegt = (e) => { if (zug.current) { e.stopPropagation(); zuSpurPosition(e.clientY); } };
  const hoch = (e) => { zug.current = false; try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) { /* ok */ } };
  return (
    <div ref={spur} className="pp-bildlauf-spur" onPointerDown={runter} onPointerMove={bewegt} onPointerUp={hoch} onPointerCancel={hoch}>
      <div ref={griff} className="pp-bildlauf-griff" />
    </div>
  );
}
window.TouchScrollbar = TouchScrollbar;

function CardSideTooltip({ card, imgUrl: imgUrl0, inGallery }) {
  if (!card) return null;
  const rar = ppRarityOf(card, null);
  const imgUrl = ppRarityUrl(ppOhneRahmen(imgUrl0), rar);   // Tooltips zeigen nie den Rang-Rahmen (er würde Werte/Text der Karte verdecken)
  const bonus = ascensionBonusText(card);
  const effectText = ttEffectText(window.ppTierText ? window.ppTierText(card.name, card.effect) : card.effect, bonus);
  const ttBorderColor = '1px solid var(--bg4)';
  // Der grosse Tooltip zeigt die Rarity IMMER animiert, auch wenn er aus einer Kleinansicht (PileGrid) heraus aufgeht.
  return (
    <FoilKleinContext.Provider value={false}>
    <div className={'tooltip card-tooltip' + (inGallery ? ' card-tooltip-gallery' : '')} style={{
      right: inGallery ? GALLERY_W : 0, top: TOP_BAR_H, width: GALLERY_W,
      // ★ v1291 (Als Befund 23.9.: „man kann nicht scrollen, wenn der
      // Tooltip hoeher ist als der Screen"): `100vh` misst das ECHTE
      // Fenster, der Tooltip liegt aber in den gezoomten Bildschirmen
      // (`--ui-scale`) — ab Massstab > 1 ragte er unten aus dem Fenster,
      // und das Ende des Kartentexts war auch per Mausrad nie erreichbar.
      // `--vh` nimmt den Massstab heraus (style.css, `.screen-full`);
      // ausserhalb gezoomter Bereiche faellt es auf `1vh` zurueck.
      height: 'calc(100 * var(--vh, 1vh) - ' + TOP_BAR_H + 'px)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {imgUrl && (
        <div className="card-tooltip-img" style={{ position: 'relative', width: '100%', flexShrink: 0 }}>
          <img src={imgUrl} alt="" style={{
            width: '100%', aspectRatio: '750/1050', objectFit: 'cover', display: 'block',
            border: ttBorderColor
          }} />
          <CardFoil card={card} rarity={rar} animated skin={skinOfUrl(imgUrl)} />
        </div>
      )}
      <div className="card-tooltip-info" style={{ flex: 1, overflowY: 'auto', padding: 0 }}>
        <TTHeader card={card} name={card.displayName || card.name} level={card.level} />
        <div className="tt-body">
          <TTStats hp={card.hp} atk={card.atk} cost={cardCostText(card)} />
          {/* Heroes zeigen KEINE Abilities im Tooltip (Als Vorgabe 12.10.); bei Ascended Heroes steht der Ascension Bonus als Satz. */}
          {bonus && <TTCallout color={TT_ASCENDED_COLOR}>{bonus}</TTCallout>}
          <TTEffectBox card={card} text={effectText} />
          {/* Genannte Tokens (Bild + Effekt) ganz unten (Als Vorgabe 20.10.) */}
          <TTTokenSektion card={card} />
        </div>
      </div>
    </div>
    </FoilKleinContext.Provider>
  );
}
window.CardSideTooltip = CardSideTooltip;

// ═══════════════════════════════════════════
//  AUTH SCREEN
// ═══════════════════════════════════════════

// ═══════════════════════════════════════════
//  VOLUME CONTROL
// ═══════════════════════════════════════════
function VolumeControl() {
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('pp_volume');
    return saved != null ? parseFloat(saved) : DEFAULT_VOLUME;
  });
  const [muted, setMuted] = useState(() => localStorage.getItem('pp_muted') === '1');
  const [sfxVol, setSfxVol] = useState(() => (typeof window._ppSfxVolume === 'number' ? window._ppSfxVolume : 0.2));
  const [tabHidden, setTabHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  const ref = useRef(null);

  // Effective volume: 0 while the tab is hidden OR the user has muted,
  // otherwise the user's chosen slider value. Re-applied whenever any
  // of those inputs changes so the bgm fades in/out automatically.
  const effectiveVol = (muted || tabHidden) ? 0 : volume;

  // Apply volume changes to music
  useEffect(() => {
    localStorage.setItem('pp_volume', volume);
    localStorage.setItem('pp_muted', muted ? '1' : '0');
    if (window._ppSetMusicVolume) window._ppSetMusicVolume(effectiveVol);
  }, [volume, muted, effectiveVol]);

  // Expose initial state on mount for MusicManager
  useEffect(() => {
    window._ppGetVolume = () => effectiveVol;
  }, [effectiveVol]);
  // ★ v1259: eigener Effektpegel, Stummschaltung und verstecktes Tab
  // gelten fuer beide Regler (siehe _ppSetSfxVolume oben).
  useEffect(() => {
    const eff = (muted || tabHidden) ? 0 : sfxVol;
    window._ppGetSfxVolume = () => eff;
  }, [sfxVol, muted, tabHidden]);

  // Auto-mute while the tab is in the background — when the user
  // switches to another tab in the same browser, document.hidden
  // flips to true and we pull the music down to 0 without touching
  // their saved volume. Restored on return.
  useEffect(() => {
    const sync = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  // Close slider when clicking outside
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Pixel-Lautsprecher statt Emoji, dieselben Stufen wie vorher: immer drei
  // Wellen, davon eine/zwei/drei hell (leise/mittel/laut), der Rest
  // gedimmt — eine kleine Pegelanzeige. Stumm: ein X statt der Wellen.
  const icon = muted || volume === 0 ? 'stumm' : volume < 0.25 ? 'laut0' : volume < 0.6 ? 'laut1' : 'laut2';

  return (
    <div className="volume-control" ref={ref}>
      <button className="volume-btn"
        onClick={() => setOpen(o => !o)}
        onContextMenu={(e) => { e.preventDefault(); setMuted(m => !m); }}
        title="Volume (right-click: mute)" aria-label="Volume">
        <PixelIcon name={icon} className="volume-icon" />
      </button>
      {open && (
        <div className="volume-slider-popup">
          <label className="volume-row">
            <span className="volume-row-label">MUSIC</span>
            <input type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume}
              className="volume-slider"
              onChange={e => { setVolume(parseFloat(e.target.value)); if (muted) setMuted(false); }} />
          </label>
          {/* v1259: Effektpegel ABSOLUT (0–1), unabhaengig von der Musik —
              siehe `_ppSetSfxVolume` oben. Beim Loslassen ein Probeklang. */}
          <label className="volume-row">
            <span className="volume-row-label">SFX</span>
            <input type="range" min="0" max="1" step="0.01" value={muted ? 0 : sfxVol}
              className="volume-slider"
              onChange={e => { const v = parseFloat(e.target.value); setSfxVol(v); window._ppSetSfxVolume(v); if (muted) setMuted(false); }}
              onPointerUp={() => { if (window.playSFX) window.playSFX('draw', { dedupe: 150 }); }} />
          </label>
        </div>
      )}
    </div>
  );
}

// ===== CROSS-FILE EXPORTS =====
window.api = api;
window.emitSocket = emitSocket;
window.socket = socket;
window.loadCardDB = loadCardDB;
window.cardImageUrl = cardImageUrl;
window.heroDisplayName = heroDisplayName;
window.skinImageUrl = skinImageUrl;
window.isDeckLegal = isDeckLegal;
window.countInDeck = countInDeck;
window.hasNicolasHero = hasNicolasHero;
window.canAddCard = canAddCard;
window.isNonStartingHero = isNonStartingHero;
window.mainDeckHeroRequirement = mainDeckHeroRequirement;
window.MULTI_TEAM_HEROES = MULTI_TEAM_HEROES;
window.getCardMax = getCardMax;
window.trimOverLimitCopies = trimOverLimitCopies;
window.hasSacredJewelArtifactBonus = hasSacredJewelArtifactBonus;

/**
 * Check if a card's TYPE is compatible with a deck section.
 * Only checks type rules (Hero→hero, Potion→potion/main-with-Nicolas-or-Spice, Token→nowhere).
 * Does NOT check copy limits, deck size, or other quantity constraints.
 * Used by both the deck builder and side-deck phase for rule validation.
 * When adding new card effects that modify deckbuilding rules, update THIS function
 * AND the server-side mirror: canCardTypeEnterPool() in server.js.
 * (Potion-Deck-Klauseln von Helden: nur eine Zeile in public/potion-deck-clauses.js.)
 */
function canCardTypeEnterSection(deck, cardName, section) {
  const card = window.CARDS_BY_NAME[cardName];
  if (!card) return false;
  const ct = card.cardType;
  if (ct === 'Token') return false;
  if (section === 'main') {
    if (ct === 'Hero') return false;
    if (ct === 'Potion') return hasNicolasHero(deck) || PDC.spiceOpens(deck, cardName, window.CARDS_BY_NAME || {});   // Nicolas oder ein Gewürz; ob ein Platz frei ist, entscheidet das Deck nach dem Tausch
    return true;
  }
  if (section === 'potion') {
    // Starthelden mit Potion-Deck-Klausel (Chaos-Diamond, Pinta, …): deren Karten statt Potions.
    return potionDeckAccepts(deck, card);
  }
  if (section === 'hero') {
    return ct === 'Hero' && !isNonStartingHero(cardName); // v704
  }
  if (section === 'side') {
    return true; // Any non-token card can be in side deck
  }
  return false;
}
// ═══════════════════════════════════════════
//  SHARED GAME TOOLTIP + STATUS BADGES + BUFFS
//  Centralized system for hover tooltips on
//  status badges and buff icons. Used by board,
//  puzzle creator, and any future screen.
// ═══════════════════════════════════════════

// Pyramid of Schemers: Tooltip am Preis-Abzeichen (Kampfbrett und Puzzle-Editor)
window.PP_PYRAMID_TIP = 'By paying this much, the pyramid scheme could be ended!';

function showGameTooltip(e, text) {
  // `e.currentTarget` JETZT festhalten: React recycelt seine Ereignisse,
  // nach dem Handler ist das Feld null. Die DOM-Referenz selbst bleibt
  // gueltig — der Waechter unten braucht sie, um zu merken, wenn das
  // Element verschwindet.
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  window._gameTooltip = { text, x: r.right + 6, y: r.top + r.height / 2, el };
  window.dispatchEvent(new Event('gameTooltip'));
}
/**
 * Cursor-anchored variant of showGameTooltip — positions the tooltip
 * a few pixels off the cursor instead of pinning it to an element's
 * right edge. Useful in the puzzle editor where toggle buttons sit
 * tightly packed and an element-anchored tooltip would partially
 * cover its neighbors. Call from onMouseEnter / onMouseMove with the
 * native event so the tooltip tracks pointer movement.
 */
function showCursorTooltip(e, text) {
  if (!e || typeof e.clientX !== 'number') return;
  window._gameTooltip = {
    text, x: e.clientX + 14, y: e.clientY + 14, atCursor: true,
    el: e.currentTarget || null,
  };
  window.dispatchEvent(new Event('gameTooltip'));
}
function hideGameTooltip() {
  window._gameTooltip = null;
  window.dispatchEvent(new Event('gameTooltip'));
}
/**
 * ═══ WAECHTER GEGEN HAENGENDE TOOLTIPS ═══
 * Als Befund (18.8.): „Wenn ich im Puzzle-Creator per Escape das
 * Edit-Menü eines Heroes schließe, während ein Tooltip angezeigt wird,
 * wird der Tooltip permanent angezeigt, auch wenn ich den Cursor
 * entferne!"
 *
 * Ursache ist allgemein, nicht auf den Puzzle-Editor beschraenkt: der
 * Tooltip geht bei `mouseenter` auf und bei `mouseleave` wieder zu.
 * Verschwindet das Element, waehrend der Zeiger darauf steht — Modal
 * geschlossen, Knopf ausgeblendet, Zone geleert —, dann feuert
 * **kein** `mouseleave`. Niemand raeumt auf, der Tooltip bleibt stehen.
 *
 * Zwei Netze, beide zentral statt an jeder Aufrufstelle:
 *  1. Ist das Anker-Element nicht mehr im Dokument, wird der Tooltip
 *     weggeraeumt. Deckt JEDE Ausbau-Ursache ab, nicht nur Escape.
 *  2. Escape raeumt ihn zusaetzlich sofort weg — in der CAPTURE-Phase,
 *     weil bestehende Escape-Handler (z.B. app-puzzle) mit
 *     `stopImmediatePropagation` arbeiten und einen normalen
 *     Bubble-Listener nie erreichen wuerden.
 *
 * Bewusst NICHT ueber `:hover` geprueft: waehrend Ein-/Ausblendungen
 * ist das kurzzeitig falsch, und ein zu frueh weggenommener Tooltip
 * waere schlimmer als der seltene haengende.
 */
function startTooltipWatchdog(getEl, hide, doc) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  const pruefen = () => {
    const el = getEl();
    if (el && d?.body && !d.body.contains(el)) hide();
  };
  const id = setInterval(pruefen, 150);
  // Einmal sofort: ein Element kann schon zwischen Render und Effekt
  // verschwunden sein.
  pruefen();
  return () => clearInterval(id);
}

function GameTooltip() {
  const [tip, setTip] = useState(null);
  useEffect(() => {
    const handler = () => setTip(window._gameTooltip ? { ...window._gameTooltip } : null);
    window.addEventListener('gameTooltip', handler);
    // Escape raeumt immer auf — capture, damit
    // `stopImmediatePropagation` anderer Handler nicht dazwischenkommt.
    const onEsc = (e) => { if (e.key === 'Escape') hideGameTooltip(); };
    window.addEventListener('keydown', onEsc, true);
    return () => {
      window.removeEventListener('gameTooltip', handler);
      window.removeEventListener('keydown', onEsc, true);
    };
  }, []);
  // Waechter nur, solange ueberhaupt ein Tooltip mit Anker steht.
  useEffect(() => {
    if (!tip?.el) return undefined;
    return startTooltipWatchdog(() => tip.el, hideGameTooltip);
  }, [tip]);
  // ★ Rand-Klammer (Als Befund 2.10., Calm-Abzeichen): lange Tooltips (bis 280 px) ragten bei Abzeichen am rechten
  // Bildrand ueber das Fenster hinaus und waren dort abgeschnitten. Nach dem Layout messen: reicht der Kasten ueber den
  // rechten Rand, springt er auf die LINKE Seite seines Ankers; oben/unten wird in das Fenster geschoben.
  const boxRef = useRef(null);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el || !tip) return;
    el.style.translate = '';
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight, rand = 6;
    let dx = 0, dy = 0;
    if (r.right > vw - rand) {
      const anker = !tip.atCursor && tip.el && tip.el.isConnected ? tip.el.getBoundingClientRect() : null;
      dx = anker ? (anker.left - 6 - r.width) - r.left : (vw - rand - r.right);
    }
    if (r.left + dx < rand) dx = rand - r.left;
    if (r.top < rand) dy = rand - r.top;
    else if (r.bottom > vh - rand) dy = vh - rand - r.bottom;
    if (dx || dy) {
      const s = ppLayoutXY(0, 0, tip.el && tip.el.isConnected ? tip.el : null).s || 1;
      el.style.translate = `${dx / s}px ${dy / s}px`;
    }
  }, [tip]);
  if (!tip) return null;
  // Element-anchored tips center vertically on the source's right
  // edge; cursor-anchored tips drop straight at the offset point so
  // the box appears below-right of the pointer (no Y-translate).
  const transform = tip.atCursor ? 'none' : 'translateY(-50%)';
  // v837: `fixed` im gezoomten Bildschirm — Fensterpixel in Layoutpixel
  // wandeln (Massstab des Ankers; im Kampffeld 1).
  const pos = ppLayoutXY(tip.x, tip.y, tip.el && tip.el.isConnected ? tip.el : null);
  return (
    // ★ v1032: 10020 statt 10000. Der kleine Texttooltip lag auf
    // GENAU der Hoehe der Staging-Hand im Puzzle-Editor (10000) — bei
    // Gleichstand entscheidet der Stapelkontext, also mal so, mal so.
    // Jetzt eindeutig darueber, aber weiterhin unter den Animationen
    // (ab 10150) und dem Entfernen-Knopf des Editors.
    // 24.10.: über die Variable — solange ein Dialog-Schleier offen ist (Puzzle-Editor: „Edit Creature Stats", im Kampf die Wahl-Dialoge, Schleier bei 10085), steigt der Tooltip knapp
    // darüber (`--pz-tooltip-z: 10086`, style.css); sonst lag er UNTER dem Dialog, in dem er gerade aufgerufen wurde.
    <div className="game-tooltip" ref={boxRef} style={{ position: 'fixed', width: 'max-content', left: pos.x, top: pos.y, transform, zIndex: 'var(--pz-tooltip-z, 10020)', pointerEvents: 'none' }}>
      {tip.text}
    </div>
  );
}

// ── EFFEKTTEXT-SUCHE (Deckbau, Puzzle-Creator, Kartensammlung) ─────────────
// 24.10. (Al): „Play this card" sucht nicht mehr den exakten Text, sondern Karten, deren Effekt JEDES der Wörter („play", „this", „card") enthält — nicht unbedingt zusammen
// und nicht in dieser Reihenfolge. Groß-/Kleinschreibung egal, Teilwörter zählen („damage" findet „damages"). Leere Eingabe = alles.
function effektTextPasst(card, suche) {
  const woerter = String(suche == null ? '' : suche).toLowerCase().split(/\s+/).filter(Boolean);
  if (woerter.length === 0) return true;
  const text = card && typeof card.effect === 'string' ? card.effect.toLowerCase() : '';
  if (!text) return false;
  return woerter.every(w => text.includes(w));
}
window.effektTextPasst = effektTextPasst;

// Dasselbe für die Namenszeile: jedes eingegebene Wort muss im Kartennamen vorkommen (beliebige Reihenfolge, Teilwörter, Groß-/Kleinschreibung egal).
function namePasst(name, suche) {
  const woerter = String(suche == null ? '' : suche).toLowerCase().split(/\s+/).filter(Boolean);
  if (woerter.length === 0) return true;
  const dn = window.CARDS_BY_NAME && window.CARDS_BY_NAME[name] && window.CARDS_BY_NAME[name].displayName;
  const text = (String(name == null ? '' : name) + (dn ? ' ' + dn : '')).toLowerCase();
  return woerter.every(w => text.includes(w));
}
window.namePasst = namePasst;

// ★★ v1166 — DOPPELSCHULEN-FILTER (Al 17.9.)
//
// „Double only" zeigt ausschliesslich Attacks, Spells und Creatures mit
// MEHR ALS EINER Spell School (Iceage, Giant Exploding Skull …) — die
// mechanisch eigene Gruppe. Alles andere faellt heraus.
//
// Die Option ist AUSGEGRAUT, sobald die uebrige Filterung keine Attacks,
// Spells oder Creatures mehr enthaelt (z.B. Kartentyp auf „Artifact"):
// dann schloesse sie sich mit dem uebrigen Filter gegenseitig aus. Ist
// sie gesetzt und wird dadurch unmoeglich, greift sie einfach nicht.
// Deck-Builder und Puzzle-Macher teilen sich diese drei Helfer.
function doppelTypPasst(c) {
  return !!c && (c.cardType === 'Attack' || c.cardType === 'Spell' || c.cardType === 'Creature');
}

function istDoppelKarte(c) {
  if (!doppelTypPasst(c)) return false;
  const a = (c.spellSchool1 || '').trim();
  const b = (c.spellSchool2 || '').trim();
  return !!b && b !== a;
}

/** Enthaelt die bisher gefilterte Menge ueberhaupt Attacks/Spells/Creatures? */
function doppelFilterMoeglich(karten) {
  return (karten || []).some(doppelTypPasst);
}

/** Wendet die Option an — nur, wenn sie hier ueberhaupt etwas bedeutet. */
function doppelFilterAnwenden(karten, wert) {
  if (wert !== 'double') return karten;
  if (!doppelFilterMoeglich(karten)) return karten;
  return karten.filter(istDoppelKarte);
}

// ★★ v1192: Abzeichen fuer `hero._targetBlockers` (Engine v1191) —
// Zielregeln von Karten, die nicht mehr auf dem Brett liegen. Je Karte
// ein Eintrag; fehlt einer, wird still kein Abzeichen gezeigt.
// Jack, the Crooked Killer (Kill-Schutz, bis zum Beginn des naechsten eigenen Zuges). Zwei Arten der Unwaehlbarkeit; `omni` = gilt fuer ALLE Karten und Effekte.
const JACK_BADGE_CREATURE = {
  icon: '🐾', omni: false,
  tooltip: 'Hidden from Creatures: Cannot be chosen by the opponent\'s Creature effects until the beginning of its controller\'s next turn. '
    + 'Can still be hit by effects that do not choose.',
};
const JACK_BADGE_ALLE = {
  icon: '🥷', omni: true,
  tooltip: 'Hidden from All: Cannot be chosen by any cards or effects — not even by its own controller — until the beginning of its controller\'s next turn, '
    + 'even if it is the only legal target. Can still be hit by effects that do not choose.',
};
const TARGET_BLOCKER_BADGES = {
  'Dive Down': {
    icon: '🫧',
    tooltip: 'Dived Down: Cannot be chosen or hit by the opponent\'s Attacks, '
      + 'Spells or Creature effects while you control other targets that can be '
      + 'chosen or hit. Until the end of the turn.',
  },
  // v1327
  'Stealthy Pursuit': {
    icon: '🌫️',
    tooltip: 'Stealthy Pursuit: Cannot be chosen by the opponent\'s cards or effects '
      + 'while its controller has another Hero that can be chosen by them. Can still be hit '
      + 'by effects that do not choose. Until the end of its controller\'s next turn.',
  },
  // Jack, the Crooked Killer: ZWEI Betriebsarten im selben Eintrag (`alle`). „Alle" (Held besiegt) trumpft „nur Creature-Effekte": gilt eines von beiden, steht genau EIN Abzeichen,
  // und das Creature-Abzeichen erscheint gar nicht erst, solange ein Allschutz anliegt (`TARGET_BLOCKER_BADGES_ALLE`).
  'Jack, the Crooked Killer': {
    variante: (e) => (e && e.alle ? JACK_BADGE_ALLE : JACK_BADGE_CREATURE),
  },
  // Perfect Disguise (Hero): Zielschutz als Eintrag am Helden (Regel im Skript, `blocksTargeting`)
  'Perfect Disguise': {
    icon: '🎭',
    tooltip: 'Disguised: Cannot be chosen by the opponent\'s cards or effects during their next turn, '
      + 'unless it is the only legal target of that card or effect on this side. Can still be hit '
      + 'by effects that do not choose.',
  },
};

// ★★ v1198 (Als Vorgabe 18.9.): „Sie muss einen GROSSEN Marker tragen."
// Eine Kreatur, die in der Zone eines geliehenen Helden beschworen
// wurde, steht dauerhaft auf der GEGNERISCHEN Brettseite und gehoert
// trotzdem mir. Ohne deutliches Zeichen ist das auf einen Blick nicht
// zu sehen — und es bleibt nach dem Zugende bestehen.
const CROSS_SIDE_BADGE = {
  icon: '⚑',
  tooltip: 'Foreign Ground: This Creature was summoned with a borrowed Hero. '
    + 'It sits in that Hero\'s Support Zone on the opposing board, but it is '
    + 'permanently controlled by its summoner.',
  jeKarte: {
    'Pollution Token': 'Foreign Ground: This Pollution Token was placed by the other player. '
      + 'It reduces the max hand size of the player who placed it, not of the player whose side it is on.',
    'Fern, the Liberated Fairy': 'Foreign Ground: Fern protects the Hero he is equipped to, but he is still controlled by the other player. '
      + 'Only that player can unequip him, and he returns under their control.',
  },
};

/**
 * Hover-Helfer fuer alles, was AUF einer Karte liegt und einen eigenen Text-
 * Tooltip zeigt (Status-Abzeichen, Poison-Stapelzahl): haelt den grossen
 * Karten-Tooltip oben. Die Teile liegen als Geschwister ueber der Karte —
 * jeder Wechsel Karte <-> Teil erzeugt ein Verlassen-Ereignis der Karte, das
 * ihren Tooltip loeschen wuerde. Deshalb Sperre + erneutes Setzen.
 */
function ppStatusHover(cardName) {
  // Keep the big board-card tooltip up while hovering a status badge. Badges
  // are positioned just outside the card's bounds (left: -2px), so moving
  // onto one normally fires the card's mouseLeave and hides the preview.
  // Re-asserting the tooltip here, plus clearing it on badge leave, keeps
  // the two tooltips (status-description and card-preview) in sync.
  // v880: Bevorzugt den zuletzt gezeigten REICHEN Tooltip derselben
  // Karte (`_boardTooltipLast`, gesetzt von `setBoardTooltip`) — der
  // traegt aktuelle HP, ATK und die tatsaechlich angelegten Abilities.
  // Die statische Kartenliste ist nur der Rueckfall.
  const tooltipCard = () => {
    const letzte = window._boardTooltipLast;
    if (letzte && cardName && letzte.name === cardName) return letzte;
    return cardName && window.CARDS_BY_NAME ? window.CARDS_BY_NAME[cardName] : null;
  };
  // ── Stand nach dem Rueckbau (v885) ───────────────────────────────
  // Beim Hovern eines Abzeichens wird der Karten-Tooltip neu gesetzt —
  // mit dem REICHEN Stand (aktuelle Werte, echte Abilities); das ist die
  // Reparatur aus v880 und bleibt. Beim Verlassen wird sofort geraeumt,
  // wie vor den Reparaturversuchen.
  //
  // NICHT GELOEST: an der Naht zwischen Karte und Abzeichen kann der
  // Tooltip verschwinden — das `mouseLeave` der darunterliegenden Karte
  // trifft ein, ohne dass ein `mouseEnter` folgt. Drei Anlaeufe (Sperre,
  // groessere Trefferflaeche, aufgeschobenes Ausblenden) haben es nicht
  // behoben; der letzte machte den Tooltip spuerbar klebrig und wurde
  // auf Als Wunsch zurueckgebaut. Wer es erneut versucht: die Abzeichen
  // sind ein GESCHWISTER der Karte, das ueber ihr liegt — solange das so
  // ist, erzeugt jeder Wechsel ein Verlassen-Ereignis. Die Loesung
  // duerfte in der Struktur liegen (Abzeichen als KIND der Karte
  // rendern), nicht im Ereignis-Timing.
  const showBoardTip = () => {
    window._boardTooltipLock?.(true);
    const t = tooltipCard();
    if (t) window._boardTooltipSetter?.(t);
  };
  const hideBoardTip = () => {
    window._boardTooltipLock?.(false);
    if (tooltipCard()) window._boardTooltipSetter?.(null);
  };
  return { showBoardTip, hideBoardTip };
}
window.ppStatusHover = ppStatusHover;

/** Tooltip-Text des Poison-Abzeichens. Auch die Stapelzahl auf der Karte
 *  (`PoisonedOverlay` in app-board) zeigt genau diesen Text beim Hover. */
function poisonTooltipText(stacks, perStack, isUnhealable, deadly) {
  // „Deadly Poison": das Gift HEILT statt zu schaden, bis das Gift entfernt wird; zählt weiter als negativer Status.
  if (deadly) return `${isUnhealable ? 'Unhealable ' : ''}Poisoned ("Deadly Poison"): Heals ${perStack * stacks} HP instead of dealing damage at the start of each of its owner's turns, until the Poison is removed. Still counts as a negative status effect.${isUnhealable ? ' Cannot be removed.' : ''}`;
  return `${isUnhealable ? 'Unhealable ' : ''}Poisoned: Takes ${perStack * stacks} damage at the start of each of its owner's turns.${isUnhealable ? ' Cannot be removed.' : ''}`;
}
window.poisonTooltipText = poisonTooltipText;
/**
 * Das Gift eines Heroes in seinen zwei Anteilen (Entscheidung 184, 26.12.2026; Server: `cards/effects/_gift-anteile.js`): sonstiges Gift und die Stapel, die Paraseeds halten.
 * Liefert `{ gift, paraseed, giftUnheilbar, tipGift, tipParaseed }` (Zahl der Stapel bzw. Hover-Text, 0/null = kein Anteil).
 */
function ppGiftAnteile(st, perStack) {
  if (!st) return { gift: 0, paraseed: 0, giftUnheilbar: false, tipGift: null, tipParaseed: null };
  const paraseed = st.paraseedStacks || 0, gift = Math.max(0, (st.stacks || 1) - paraseed), giftUnheilbar = !!st.unhealable && !st._sonstigHeilbar;
  return {
    gift, paraseed, giftUnheilbar,
    tipGift: gift ? poisonTooltipText(gift, perStack, giftUnheilbar, !!st.deadly) + (paraseed && !giftUnheilbar ? ' Cannot be healed while a Paraseed is in its Support Zones.' : '') : null,
    tipParaseed: paraseed ? `Paraseed Poison: ${st.deadly ? 'Heals' : 'Takes'} ${perStack * paraseed} ${st.deadly ? 'HP' : 'damage'} at the start of each of its owner's turns. Poison damage also reduces its max HP. Cannot be healed, but is removed when the Paraseed leaves its Support Zones.` : null,
  };
}
window.ppGiftAnteile = ppGiftAnteile;
// Texte der Brand-/Blutungs-Abzeichen — eine Quelle für die Abzeichenreihe (`StatusBadges`) und die Statussymbole neben der animierten Figur (`HeroStatusSymbole`).
const PP_BURN_TIP = 'Burned: Takes 60 damage at the start of each of its owner\'s turns.';
const PP_BLEED_TIP = 'Bleeding: takes 50 damage after each of its own actions or active effects. Permanent until cleansed.';
window.PP_BURN_TIP = PP_BURN_TIP; window.PP_BLEED_TIP = PP_BLEED_TIP;

/**
 * Dauer-Anzeige von Brand, Gift und Blutung: Pixel-Symbole (app-fx-52, `PpFx52.iconUrl`) statt Emoji im Abzeichen. Ein statisches Bild je Abzeichen (keine Dauer-Animation),
 * ganzzahlig vergroessert (Brettmassstab >= 1,6 -> doppelt); auf dem Handy ohne Kontur (das 12-px-Abzeichen liefert den Rahmen).
 */
function PpStatusSpr({ kind, fallback, k: kFest }) {
  const P = window.PpFx52;
  let ic = null;
  try { ic = (P && P.iconUrl && !window.__ppFx52SymbolAlt) ? P.iconUrl(kind, !(window.ppIsPhone && window.ppIsPhone())) : null; } catch (e) { ic = null; }
  if (!ic) return <PxIcon z={fallback} />;
  let k = kFest || 1;
  if (!kFest) { try { k = (parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 1) >= 1.6 ? 2 : 1; } catch (e) { k = 1; } }
  return <img src={ic.url} alt="" draggable={false} data-pp-px="aus" className="pp-px pp-px-icon"
    style={{ width: ic.w * k, height: ic.h * k, imageRendering: 'pixelated', objectFit: 'fill' }} />;
}
window.PpStatusSpr = PpStatusSpr;

function StatusBadges({ statuses, counters, buffs, isHero, player, cardName, isOpponentSide, ohneZahl, wirtName }) {
  const badges = [];
  // Spielername zu einem Sitz-Index (das Brett stellt `window._ppPlayerNames` bereit); `null`, wenn unbekannt.
  const spielerName = (idx) => {
    const namen = (typeof window !== 'undefined') ? window._ppPlayerNames : null;
    return (typeof idx === 'number' && namen && namen[idx]) || null;
  };
  const s = statuses || {};
  const c = counters || {};
  // Buffs live on the hero/creature separately from statuses/counters. For
  // creatures they're also nested under counters.buffs, so fall back there.
  const b = buffs || c.buffs || {};
  // ★ v1046: ZWEI SCHREIBWEISEN FUER DIE DAUER (Als Befund 12.9.).
  //   • `duration: n` — „haelt n Runden" (Frost, Stun).
  //   • `expiresAtTurn` + `expiresForPlayer` — „laeuft in Zug X aus"
  //     (Negierung von „Null, the Mage Slayer", Locke, Bishop).
  // Der Helfer kannte nur die erste und behauptete bei der zweiten
  // „bis zum Ende des Zuges" — bei einer 2-Runden-Negierung schlicht
  // falsch. `restrunden` rechnet sie in Runden um; den Bezugspunkt
  // (den laufenden Zug) stellt das Brett global bereit.
  // Ab dieser Restdauer gilt ein Status als „fuer immer" (Kartentext „for the rest of the game", Dauer 9999): Tooltip „Lasts forever", Zaehler ∞.
  const STATUS_FOREVER = 999;
  const restrunden = (statusData) => {
    if (!statusData || typeof statusData !== 'object') return null;
    if (statusData.duration != null && statusData.duration > 1) return statusData.duration;
    const ziel = statusData.expiresAtTurn;
    const jetzt = (typeof window !== 'undefined') ? window._ppTurn : null;
    if (ziel == null || jetzt == null) return null;
    // Ein Halbzug je Spieler: die Differenz sind eigene Zuege.
    const runden = Math.ceil((ziel - jetzt) / 2);
    return runden > 1 ? runden : null;
  };
  // ★ v1047 (Als Befund 12.9.): BEI KREATUREN STEHT DIE FRIST IM BUFF.
  // `actionNegateCreature` setzt `counters.negated = 1` und legt die
  // Frist daneben in `counters.buffs[...]` ab — erkennbar daran, dass
  // der Buff beim Ablauf genau diesen Zaehler raeumt
  // (`clearCountersOnExpire`). Wer nur `counters.negated` liest, sieht
  // eine „1" und keine Dauer; deshalb hier die Suche im Buff.
  const fristAusBuffs = (statusKey) => {
    const bs = b || {};
    for (const k of Object.keys(bs)) {
      const eintrag = bs[k];
      if (!eintrag || typeof eintrag !== 'object') continue;
      const raeumt = eintrag.clearCountersOnExpire;
      if (!Array.isArray(raeumt) || !raeumt.includes(statusKey)) continue;
      if (eintrag.expiresAtTurn != null) return eintrag;
    }
    return null;
  };
  /**
   * Restrunden aus ALLEN drei Ablagen (v1048):
   *   ① `statusData.duration`            — Held (Iceage, Null)
   *   ② `counters.<status>Duration`      — Kreatur (`applyCreatureStatus`)
   *   ③ `counters.buffs[...].expiresAtTurn` — Ablaufzug (Locke, Bishop)
   * Die zweite war bisher eine Sonderbehandlung nur fuer den Frost
   * (v1013); jetzt gilt sie fuer jeden Status, der so gesetzt wird.
   */
  const restrundenFuer = (statusKey, statusData) => {
    const ausStatus = restrunden(statusData);
    if (ausStatus) return ausStatus;
    const ausZaehler = c[statusKey + 'Duration'];
    if (typeof ausZaehler === 'number' && ausZaehler > 1) return ausZaehler;
    return restrunden(fristAusBuffs(statusKey));
  };
  const dur = (statusData, statusKey) => {
    const n = statusKey ? restrundenFuer(statusKey, statusData) : restrunden(statusData);
    if (n >= STATUS_FOREVER) return ' Lasts forever.';   // „fuer den Rest des Spiels" (Dauer 9999)
    if (n) return ` Lasts for ${n} of its owner's turns.`;
    return ' Wears off at the end of its owner\'s turn.';
  };
  const durStart = (statusData) => ' Wears off at the start of its owner\'s turn.';
  if (s.frozen || c.frozen) {
    // ★ v1163: Restrunden ueber den ALLGEMEINEN Helfer `restrundenFuer`
    // (Status-Objekt beim Helden, `counters.<status>Duration` bei der
    // Kreatur, Ablaufzug aus Buffs) — der frueher hier eingebaute
    // Sonderweg fuer den Frost war dessen Vorlaeufer.
    const fr = s.frozen || c.frozen;
    const rest = restrundenFuer('frozen', fr);
    badges.push({
      key: 'frozen', icon: '❄️',
      tooltip: 'Frozen: Cannot act and has its effects and Abilities negated.' + (isHero ? ' Cannot be equipped with Artifacts.' : '')
        + dur(fr, 'frozen'),
      duration: rest && rest > 1 ? rest : null,
    });
  }
  if (s.stunned || c.stunned) {
    // Medusa's Curse stuns are paired with the medusa_petrified buff, which
    // drops all incoming damage to 0 — surface that directly on the stun
    // badge so the player can see "this stun is the damage-immune variant"
    // without having to read the buff column.
    // ★★ v1163 (Al 17.9.: „Beim 3-Runden-Stun fehlt die Rest-Runden-
    // Anzeige neben dem Badge" — Petrifier). Dieselbe Zahl wie beim
    // Frost, aus demselben Helfer.
    const st = s.stunned || c.stunned;
    const stRest = restrundenFuer('stunned', st);
    const stDauer = stRest && stRest > 1 ? stRest : null;
    if (b.medusa_petrified) {
      badges.push({
        key: 'stunned', icon: '🗿',
        tooltip: "Stunned (Petrified): Cannot act and has its effects and Abilities negated. Takes 0 damage from all sources. (Medusa's Curse)"
          + (stDauer ? (stDauer >= STATUS_FOREVER ? ' Lasts forever.' : ` Lasts for ${stDauer} of its owner's turns.`) : ''),
        duration: stDauer,
      });
    } else {
      badges.push({
        key: 'stunned', icon: '⚡',
        tooltip: 'Stunned: Cannot act and has its effects and Abilities negated.' + dur(st, 'stunned'),
        duration: stDauer,
      });
    }
  }
  // ★ v1323 (Tester-Wunsch 23.9.): Divine Gift of Skill sperrt den
  // gewaehlten HELDEN fuer den Rest des Zuges — als Debuff direkt am
  // Helden, wie Stunned oder Negated (nicht als Spieler-Debuff: die
  // anderen Helden duerfen weiter handeln).
  // W19a (Al, 19.10.2026: „The user ist der Zauberwirker"): die Sperre entfaellt, wenn der WIRKER (nicht der gesperrte Held) Magic Arts 1 hat.
  if (isHero && b.blessed_skill?.locked) badges.push({ key: 'skill_locked', icon: '🚫',
    tooltip: 'Action-locked (Divine Gift of Skill): This Hero cannot perform any more Actions this turn, including additional Actions — unless the Hero that cast Divine Gift of Skill (\"the user\") has at least Magic Arts 1.' });
  if (c._baihuStunned) badges.push({ key: 'petrified', icon: '🪨', tooltip: `Petrified: Stunned and immune to all damage. Lasts for ${c._baihuStunned.duration || 1} of its owner's turns.` });
  if (s.burned || c.burned) badges.push({ key: 'burned', icon: '🔥', px: 'burn', tooltip: PP_BURN_TIP });
  if (s.bleeding || c.bleeding) badges.push({ key: 'bleeding', icon: '🩸', px: 'bleed', tooltip: PP_BLEED_TIP });
  if (s.poisoned || c.poisoned) {
    const perStack = player?.poisonDamagePerStack || 30;
    const teile = s.poisoned ? ppGiftAnteile(s.poisoned, perStack) : null;   // Hero: sonstiges Gift und Paraseed-Gift getrennt
    const stacks = teile ? teile.gift : c.poisonStacks || c.poisoned || 1;
    const isUnhealable = teile ? teile.giftUnheilbar : c.poisonedUnhealable;
    if (stacks) badges.push({ key: 'poisoned', icon: isUnhealable ? '💀' : '☠️', px: isUnhealable ? undefined : 'poison', zaehler: isUnhealable ? undefined : 'x' + stacks, tooltip: teile ? teile.tipGift : poisonTooltipText(stacks, perStack, isUnhealable, false), className: isUnhealable ? 'status-unhealable' : '' });
    if (teile?.paraseed) badges.push({ key: 'paraseed_poison', icon: '🌱', px: 'paraseed', zaehler: 'x' + teile.paraseed, tooltip: teile.tipParaseed });
  }
  if (s.negated || c.negated) {
    // Skeleton Death Knight applies negated with a `_dkSilenced`
    // marker — surfaces as a "Silenced" badge variant (zipped-lips
    // icon) instead of the default Negated. Functionally identical;
    // purely a flavor reskin that matches the card's printed text.
    if (c._dkSilenced) {
      badges.push({
        key: 'negated', icon: '🤐',
        tooltip: 'Silenced: Has its effects negated.' + dur(c.negated, 'negated'),
        duration: restrundenFuer('negated', c.negated),
      });
    } else {
      // v731: quellgebundene Negation — sie endet nicht zum Zugende,
      // sondern mit der Karte, die sie aufrecht haelt (Water Golem).
      // Der Standardsatz „Wears off at the end of its owner's turn"
      // waere hier schlicht falsch.
      // ★★ v1114 (Als Testbefund 15.9.): „Der Negated-Status-Badge, den
      // Defeat anlegt, behauptet faelschlicherweise, der Effekt wuerde
      // auch Abilities negieren und am Rundenende aufhoeren; beides
      // stimmt fuer DIESEN Negated-Zustand nicht!"
      //
      // Stimmt. Der Standardtext beschreibt die RUNDENGEBUNDENE
      // Vollnegation. Eine von einer KARTE getragene Negation ist etwas
      // anderes:
      //   • sie trifft nur den HELDENEFFEKT, nicht die Abilities
      //     („Decisive Defeat": „that Hero's effect is negated");
      //   • sie endet nicht zum Zugende, sondern mit der Karte.
      //
      // Erkannt an `_fromAttachment` (Anhaengsel) bzw.
      // `_byWeakeningCrystal` (Handkarte) — denselben Marken, an denen
      // auch die Heilbarkeit haengt.
      //
      // ★ v1115 (Al 15.9.): der Zusatz nennt die Karte BEIM NAMEN und
      // sagt, WO sie liegen muss — „the card is in play" war beides
      // nicht. Die beiden Quellen liegen an verschiedenen Orten:
      //   • Anhaengsel  → am Helden
      //   • Handkarte   → in der Hand (Weakening Crystal)
      const negAnhang = s.negated?._fromAttachment;
      const negHand = s.negated?._byWeakeningCrystal ? 'Weakening Crystal' : null;
      const kartenQuelle = negAnhang || negHand;
      if (kartenQuelle) {
        // ★ v1116 (Al 15.9.): „Weakening Crystal" liegt in der HAND —
        // und zwar in der des Spielers, dessen Helden negiert sind.
        // Schaut der GEGNER auf diesen Helden, waere „your hand" falsch.
        // `isOpponentSide` kommt vom Aufrufer, der weiss, wessen Reihe
        // er zeichnet.
        const wo = negAnhang
          ? 'attached to this Hero'
          : (isOpponentSide ? "in their owner's hand" : 'in your hand');
        badges.push({
          key: 'negated', icon: '🚫',
          tooltip: `Negated (${kartenQuelle}): Has its effect negated. `
            + (s.negated?.abilitiesNegated ? 'Its Abilities are negated as well. ' : 'Abilities still work. ')
            + `Lasts as long as ${kartenQuelle} remains ${wo}.`,
        });
      } else {
      const quelle = s.negated?.sourceBound ? s.negated.source : c.negatedSourceBound;
      if (quelle) {
        badges.push({
          key: 'negated', icon: '🚫',
          tooltip: (isHero ? (s.negated?.effectOnly ? 'Negated: Has its effect negated. Abilities still work.' : 'Negated: Has its effects and Abilities negated.') : 'Negated: Has its effects negated.')   // W4a: effectOnly = leichte Form
            + ` Lasts while ${quelle} remains on the board.`,
        });
      } else {
        // ★ v1046: Restrunden ans Badge (wie beim Frost), damit eine
        // mehrrundige Negierung nicht wie eine einrundige aussieht.
        const ng = s.negated || c.negated;
        badges.push({
          key: 'negated', icon: '🚫',
          tooltip: (isHero ? (ng?.effectOnly ? 'Negated: Has its effect negated. Abilities still work.' : 'Negated: Has its effects and Abilities negated.') : 'Negated: Has its effects negated.')   // W4a: effectOnly = leichte Form
            + dur(ng, 'negated'),
          duration: restrundenFuer('negated', ng),
        });
      }
      }
    }
  }
  if (s.nulled || c.nulled) {
    const nu = s.nulled || c.nulled;
    const nuRest = restrundenFuer('nulled', nu);
    badges.push({
      key: 'nulled', icon: '🔇',
      tooltip: (isHero ? 'Nulled: Cannot cast Spells.' : 'Nulled: Has its effects negated.') + dur(nu, 'nulled'),
      duration: nuRest && nuRest > 1 ? nuRest : null,   // v1163
    });
  }
  if (s.magic_silenced || c.magic_silenced) {
    badges.push({
      key: 'magic_silenced', icon: '🔕',
      tooltip: (isHero
        ? 'Magic Silenced: Cannot cast Spells. Attacks, Abilities, and Hero effects are unaffected.'
        : 'Magic Silenced: Has its effects negated.')
        + dur(s.magic_silenced || c.magic_silenced, 'magic_silenced'),
      duration: (() => { const r = restrundenFuer('magic_silenced', s.magic_silenced || c.magic_silenced); return r > 1 ? r : null; })(),   // v1163
    });
  }
  // W14b (Q152, Unwanted Audience): nur der AKTIVE Effekt der Kreatur ist gesperrt, Passive laufen weiter.
  if (c.active_locked) {
    badges.push({
      key: 'active_locked', icon: '🎭',
      tooltip: 'Active Effects Locked: Cannot activate its active effects. Passive effects still work.' + dur(c.active_locked, 'active_locked'),
      duration: (() => { const r = restrundenFuer('active_locked', c.active_locked); return r > 1 ? r : null; })(),
    });
  }
  // v879 (Howling in the Night): eigener Status, eigenes Abzeichen.
  // Gleiche Wirkung wie Magic Silenced, aber andere Quelle und Dauer —
  // im Spiel soll man beide auseinanderhalten koennen.
  if (s.frightened || c.frightened) {
    badges.push({
      key: 'frightened', icon: '😱',
      tooltip: (isHero
        ? 'Frightened: Cannot use Spells. Attacks, Creatures, Abilities and Hero effects are unaffected.'
        : 'Frightened: Cannot use Spells.')
        + dur(s.frightened || c.frightened, 'frightened'),
      duration: (() => { const r = restrundenFuer('frightened', s.frightened || c.frightened); return r > 1 ? r : null; })(),   // v1163
    });
  }
  if (s.berserked) {
    badges.push({
      key: 'berserked', icon: '😡',
      tooltip: 'Berserked: Cannot cast Spells or summon Creatures. Gets one free additional Attack per turn, but never more than 2 Attacks per turn total.',
    });
  }
  if (s.ordered) {
    const anhaenger = spielerName(typeof s.ordered === 'object' ? s.ordered.appliedBy : null) || 'The opponent';   // wer „The Master's Orders“ gespielt hat
    badges.push({
      key: 'ordered', icon: '📜',
      tooltip: `Under Orders (The Master's Orders): ${anhaenger} may perform Actions with this Hero as if they controlled it, but they cannot make it choose itself as a target for an Attack or Spell.`,
    });
  }
  if (s.shrunk) {
    badges.push({
      key: 'shrunk', icon: '🤏',
      tooltip: 'Shrunk (Shrink): All damage this Hero deals with Attacks becomes 1, and all damage it receives from Attacks is doubled.',
    });
  }
  if (s.androphobia) {
    badges.push({
      key: 'androphobia', icon: '🚫',
      tooltip: 'Androphobia: This Hero cannot target other Heroes with Attacks, Spells, effects or Abilities.',
    });
  }
  if (s.polymorphed) {
    badges.push({
      key: 'polymorphed', icon: '🐱',
      tooltip: 'Polymorphed (Polymorph): Cannot use any Spells, but its Attack stat is increased by 100.',
    });
  }
  if (s.pranked && s.pranked.names) {
    // „Pranked": je gesperrtem Namen ein Satz; Dauer je Name aus dem Ablaufzug (`expiresAtTurn`, Spielername aus `expiresForPlayer` — der Streich-Spieler ist der Gegner des Trägers)
    const jetzt = (typeof window !== 'undefined') ? window._ppTurn : null;
    const zeilen = Object.entries(s.pranked.names).map(([name, e]) => {
      if (e.permanent) return `This Hero cannot use ${name} for the rest of the game.`;
      const wer = spielerName(typeof e.opponent === 'number' ? e.opponent : null);
      const wessen = wer ? `${wer}'s` : "its opponent's";
      // Der Zug, an dessen Ende die Sperre fällt, ist `expiresAtTurn - 1`; liegt er hinter dem laufenden Zug, ist es der „nächste" Zug des Gegners.
      const laeuft = (jetzt != null && typeof e.expiresAtTurn === 'number' && e.expiresAtTurn - 1 === jetzt);
      return `This Hero cannot use ${name} until the end of ${wessen} ${laeuft ? '' : 'next '}turn.`;
    });
    badges.push({ key: 'pranked', icon: '🤡', tooltip: 'Pranked: ' + zeilen.join(' ') });
  }
  if (s.cursed) {
    badges.push({
      key: 'cursed', icon: '🧿',
      tooltip: 'Cursed: This Hero\'s Attack stat is forced to 0 (overrides every ATK-increasing effect).',
    });
  }
  // ★★ v1143 („Forbidden Curse of Aging"): eigener Status, eigenes
  // Abzeichen — nach dem Muster von Cursed und Decisive Defeats Negated.
  // ★ v1330 („Soul Transmigration Ritual"): unentfernbarer Debuff.
  if (s.soul_transmitted) {
    badges.push({
      key: 'soul_transmitted', icon: '🕯️',
      tooltip: 'Soul Transmitted: The next time this Hero is defeated, it is deleted together with '
        + 'all cards in its Ability and Support Zones, except Creatures. Cannot be removed.',
    });
  }
  // 23.10. („Spy in the Enemy's Camp"): Marke an der Kreatur — KEIN Status (Heilen entfernt sie nicht); sie gilt, bis die Kreatur das Brett verlässt.
  if (c._spyMask) {
    badges.push({
      key: 'spy_marked', icon: '👁️',
      tooltip: "Spying (Spy in the Enemy's Camp): this Creature is a spy — the player who played the Spy may activate its active effect during their own turn as if they controlled it. "
        + 'This is not a status effect and cannot be healed. It lasts until the Creature leaves the board.',
    });
  }
  // W78 („Infallible Oracle Pythia"): vorgemerkter Tod — Marke am Helden (`_pythiaMark`, per Spread durchgereicht) bzw. an der Kreatur (`counters._pythiaMark`); KEIN Status.
  {
    const pm = s._pythiaMark || c._pythiaMark;
    if (pm) {
      const n = pm.n || 1;
      badges.push({
        key: 'pythia_foreseen', icon: '🔮',
        tooltip: `Death Foreseen by Pythia: ${n > 1 ? `${n} Infallible Oracle Pythias have` : 'Infallible Oracle Pythia has'} chosen this target. When the third Pythia Counter is placed on ${n > 1 ? 'one of them' : 'her'} (now ${pm.counters || 0} of 3), `
          + `this ${isHero ? 'Hero' : 'Creature'} is immediately defeated. This is not a status effect and cannot be healed. It ends if ${n > 1 ? 'that Pythia' : 'Pythia'} or this target leaves the board.`,
      });
    }
  }
  // 23.10. („Mind Control"): der Wirtsheld gehört dem Besitzer der Karte, solange sie angelegt ist.
  if (s.mind_controlled) {
    badges.push({
      key: 'mind_controlled', icon: '🧠',
      tooltip: 'Mind Controlled: Another player has permanent control of this Hero while Mind Control remains attached to it. '
        + 'Counts as a negative status effect — curing it discards the card and returns control.',
    });
  }
  if (s.aged) {
    badges.push({
      key: 'aged', icon: '⏳',
      tooltip: 'Aged: This Hero cannot be healed, its other status effects cannot be removed, '
        + 'and its "Charme" Abilities are negated. Lasts as long as Forbidden Curse of Aging '
        + 'remains attached to this Hero.',
    });
  }
  if (s.bound) {
    // Skeleton Death Knight tags bound with `source = "Skeleton Death
    // Knight"`; render the badge as the "Silenced" variant in that
    // case. Functionally identical to bound — same can-not-act effect
    // — just a flavor reskin matching the card's printed text.
    if (s.bound?.source === 'Skeleton Death Knight') {
      badges.push({
        key: 'bound', icon: '🤐',
        tooltip: 'Silenced: Cannot perform Actions.' + dur(s.bound, 'bound'),
        duration: (() => { const r = restrundenFuer('bound', s.bound); return r > 1 ? r : null; })(),   // v1163
      });
    } else {
      badges.push({
        key: 'bound', icon: '⛓️',
        tooltip: 'Bound: Cannot perform Actions.' + dur(s.bound, 'bound'),
        duration: (() => { const r = restrundenFuer('bound', s.bound); return r > 1 ? r : null; })(),   // v1163
      });
    }
  }
  // ★ v1059 (Als Befund 14.9.): ZWEI Blendungs-Arten mit verschiedenen
  // Endbedingungen, die gleichzeitig anliegen koennen — also zwei
  // getrennte Abzeichen. Vorher trug die „bis zum naechsten Schaden"-
  // Blendung den Text der Rundenende-Variante und behauptete eine
  // Dauer, die es bei ihr gar nicht gibt.
  const BLIND_TEXT = 'Blinded: Cannot choose a target the opponent controls with Attacks, Spells or effects.';
  if (s.blinded || c.blinded) {
    const bl = s.blinded || c.blinded;
    badges.push({
      key: 'blinded', icon: '👁️', className: 'status-blinded',
      // ★ v1262 (Als Befund 21.9.): Smoke Vial blendet bis zum Ende des
      // NAECHSTEN ZUGS DES WERFERS (`expiresAtTurn: turn + 3`, geprueft
      // zu Beginn des Gegnerzugs danach) — der allgemeine Text
      // „…its owner's turn" behauptete das Gegenteil.
      tooltip: BLIND_TEXT + (bl && bl.source === 'Smoke Vial'
        ? " Wears off at the end of the next turn of the player who threw the vial."
        : dur(bl, 'blinded')),
      duration: (() => { const r = restrundenFuer('blinded', bl); return r > 1 ? r : null; })(),   // v1163
    });
  }
  if (s.blinded_hit || c.blinded_hit) {
    badges.push({
      key: 'blinded_hit', icon: '🌫️', className: 'status-blinded',
      tooltip: BLIND_TEXT + ' Lasts until this target next takes damage.',
    });
  }
  // ★★ v1143: Helden zeigen Immune/Shielded ueber ihr eigenes Schild
  // (`ImmuneIcon`). Seit die Badge-Zeile nicht mehr hinter einer
  // Handliste steht, wuerde das Schild sonst doppelt erscheinen.
  // ★ v1343 (Als Vorgabe 24.9.): Immune und Shielded zaehlen als BUFF —
  // sie stehen in der rechten Spalte (`BuffColumn`, Prop `statuses`),
  // nicht mehr hier in der Status-Spalte.
  if (c.crossSideControlled != null) {
    badges.push({ key: 'crossSide', icon: CROSS_SIDE_BADGE.icon, tooltip: CROSS_SIDE_BADGE.jeKarte[cardName] || CROSS_SIDE_BADGE.tooltip, big: true });
  }
  // ★ v1364 (Als Vorgabe): Untargetable (Butterfly Cloud) ist ein BUFF —
  // er steht in der rechten Spalte (`BuffColumn`), nicht mehr hier.
  // (Kreaturen ebenso: `BuffColumn` bekommt ihre Status als `statuses`.)
  // ★★ v1192: ZIELSPERREN EINER KARTE, DIE NICHT MEHR LIEGT.
  // `hero._targetBlockers` (Engine v1191) traegt Regeln von Karten, die
  // sich beim Aufloesen selbst geloescht haben — ohne Abzeichen waere
  // der Schutz unsichtbar, obwohl er sich wie ein Buff verhaelt. Der
  // Eintrag nennt nur den Kartennamen; Symbol und Text stehen hier, an
  // EINER Stelle fuer alle kuenftigen Karten dieser Bauart.
  if (Array.isArray(s._targetBlockers)) {
    const _bb = (e) => { const b = TARGET_BLOCKER_BADGES[e?.card]; return b && b.variante ? b.variante(e) : b; };
    const _hatOmni = s._targetBlockers.some(e => _bb(e)?.omni);   // Omni-Unwaehlbarkeit trumpft die reine Creature-Unwaehlbarkeit
    for (const eintrag of s._targetBlockers) {
      const beschreibung = _bb(eintrag);
      if (!beschreibung) continue;
      if (beschreibung.omni === false && _hatOmni) continue;
      badges.push({
        key: 'blocker-' + eintrag.card, icon: beschreibung.icon,
        tooltip: beschreibung.tooltip,
      });
    }
  }
  // Jack (Puzzle-Editor): die Pseudo-Status zeigen vor dem Start dasselbe Abzeichen wie der spaetere `_targetBlockers`-Eintrag; „alle" trumpft „Creature".
  if (s.jack_schutz_alle) badges.push({ key: 'blocker-jack', icon: JACK_BADGE_ALLE.icon, tooltip: JACK_BADGE_ALLE.tooltip });
  else if (s.jack_schutz_creature) badges.push({ key: 'blocker-jack', icon: JACK_BADGE_CREATURE.icon, tooltip: JACK_BADGE_CREATURE.tooltip });
  // v724 (Thicket): harte Unwaehlbarkeit fuer BEIDE Seiten — im
  // Gegensatz zum weichen `untargetable` darueber gibt es hier kein
  // „ausser es ist das einzige Ziel"-Ventil.
  if (c.untargetable_all) badges.push({ key: 'hidden', icon: '🌿', tooltip: 'Hidden: Cannot be chosen by any card or effect — not even by its own controller — until its controller\'s next turn.' });
  if (s.invisible) badges.push({ key: 'invisible', icon: '👻', tooltip: 'Invisible: Cannot be chosen by the opponent with Attacks, Spells or Creature effects while other Heroes can be chosen. (Shares pool with Untargetable.)' });
  if (s.healReversed) badges.push({ key: 'healReversed', icon: '💀', tooltip: 'Overheal Shock: Takes any healing as damage.' });
  // Extra Life — visual-only marker (Trial of Coolness, etc.). The mark
  // is stored OUTSIDE statuses (`hero._extraLife` / `inst.counters._extraLife`)
  // so engine status checks never trip on it; the badge simply mirrors
  // whichever side the props deliver.
  // ── Einmal-Schadensschild (v698, Aquatic Shield) ────────────────
  // Liste liegt beim Helden direkt (`hero._oneShotDmgShields`, per
  // Spread hereingereicht) bzw. bei Creatures in den Countern. Mehrere
  // Ladungen wirken KUMULATIV auf das naechste Schadensereignis —
  // der Badge zeigt die Summe.
  {
    const schilde = s._oneShotDmgShields || c._oneShotDmgShields;
    if (Array.isArray(schilde) && schilde.length > 0) {
      const summe = schilde.reduce((a, e) => a + (e?.amount || 0), 0);
      badges.push({
        key: 'oneShotShield', icon: '🌊',
        tooltip: `Shielded: The next damage this ${isHero ? 'Hero' : 'Creature'} would take is reduced by ${summe}. All charges are spent on that damage. Wears off at the start of its owner's turn.`,
        duration: schilde.length > 1 ? schilde.length : null,
      });
    }
  }
  if (s._extraLife || c._extraLife) {
    const mark = s._extraLife || c._extraLife;
    const by   = (mark && typeof mark === 'object' && mark.by) || 'an effect';
    // ★ ALS VORGABE 18.8.: „Wenn Extra-Leben gestapelt sind, sollte ein
    // Counter die Gesamtzahl der Extra-Leben anzeigen."
    // Der Stapel liegt neben der obersten Marke (`_extraLifeStack`,
    // Engine `addExtraLife`). Bei genau EINEM Leben bleibt die Anzeige
    // wie bisher — eine „1" an jedem einzelnen Abzeichen waere nur
    // Rauschen. Dieselbe `duration`-Ecke, die auch Frozen fuer seine
    // Restrunden nutzt.
    const stack = s._extraLifeStack || c._extraLifeStack;
    const anzahl = Array.isArray(stack) ? stack.length : 1;
    const quellen = Array.isArray(stack)
      ? [...new Set(stack.map(m => (m && typeof m === 'object' && m.by) || 'an effect'))]
      : [by];
    badges.push({
      key: 'extraLife', icon: '💖',
      duration: anzahl > 1 ? anzahl : null,
      tooltip: anzahl > 1
        ? `Extra Lives ×${anzahl}: Each time this is defeated, one is spent and it is fully revived. (Granted by ${quellen.join(', ')}.)`
        : `Extra Life: The next time this is defeated, it is fully revived. (Granted by ${by}.)`,
    });
  }
  // Der Schutz haengt an der Karte, die die Kontrolle gab (v1196 / Styx
  // 28.9.) — der Tooltip nennt deshalb die jeweilige Auspraegung.
  if (s.charmed) {
    const ch = typeof s.charmed === 'object' ? s.charmed : {};
    const ktrl = spielerName(ch.controller) || 'the opponent';   // der KONTROLLEUR beim Namen, nicht „its owner's opponent“
    const tip = ch.ohneSchutz
      ? `Controlled by ${ktrl}${ch.quelle ? ` (${ch.quelle})` : ''} until it is defeated or the turn ends.`
      : ch.onlyFromController
        ? `Charmed: Controlled by ${ktrl} for the rest of the turn. Unaffected by ${ktrl}'s other cards and effects.`
        : ch._loveShot
          ? `Charmed: Controlled by ${ktrl} for the rest of the turn. Immune to negative status effects, but takes damage normally.`
          : `Charmed: Controlled by ${ktrl} and immune to all effects.`;
    badges.push({ key: 'charmed', icon: '💘', tooltip: tip });
  }
  // Hook-Up Haunting: „Soulmates" — der Held liegt mit dem Helden des anderen Spielers verbunden (Marke `hero._soulmate`, per Spread durchgereicht, Engine:
  // `_soulmates-shared.abgleichen`). Stirbt der Partner, stirbt auch dieser Held.
  if (s._soulmate || c._soulmate) {   // `c`: White Sacrificial Bull
    const sm = s._soulmate || c._soulmate;
    badges.push({
      key: 'soulmates', icon: '💕', className: 'status-soulmates',
      tooltip: `Soulmates: Cannot live without ${sm.partnerName || 'its Soulmate'}.`,
    });
  }
  // Undead Guardian Angel: der HELD trägt das Gegenstück (`hero._undeadLife`, Engine `_undead-life-shared.abgleichen`; im Puzzle-Editor aus den Schaltern der Kreatur abgeleitet).
  if (s._undeadLife) {
    badges.push({ key: 'undead_life_hero', icon: '💀', tooltip: 'Has an additional life thanks to Undead Guardian Angel' });
  }
  // Undead Guardian Angel (19.12.2026): das untote BONUS-LEBEN. Solange die Kreatur per Necromancy beschworen wurde (`_summonedByNecromancy`, im Puzzle-Editor als Schalter) und das Leben noch nicht
  // verbraucht ist (`_ugaVerbraucht`), trägt sie das Abzeichen; Wirt = der Held ihrer Spalte (`wirtName`, vom Brett bzw. Editor geliefert). KEIN Status, nicht heilbar.
  if (cardName === 'Undead Guardian Angel' && (c._summonedByNecromancy || s._summonedByNecromancy) && !(c._ugaVerbraucht || s._ugaVerbraucht)) {
    badges.push({ key: 'undead_extra_life', icon: '💀', className: 'status-undead-life', tooltip: `Grants ${wirtName || 'its Hero'} an extra life` });
  }
  if (s.sirenLinked || c.sirenLinked) {
    const linkData = s.sirenLinked || c.sirenLinked;
    const partner = (typeof linkData === 'object' && linkData.partnerName)
      || c._sirenLinkedToName
      || 'its Deepsea Siren';
    badges.push({
      key: 'sirenLinked', icon: '🎵',
      tooltip: `Linked: This target is bound to ${partner}. Damage the Siren takes is mirrored here; if an opponent defeats the Siren, this target is defeated alongside it.`,
    });
  }
  // Entscheidung 263: Status, die unter einem späteren Schutz ruhen (Hero: `hero._ruhendeStatus`; Creature: `_statusRuht` vom Server), bleiben sichtbar, aber grau, und der Tooltip sagt es.
  for (const bg of badges) {
    if (!(s._ruht && s._ruht[bg.key]) && !(Array.isArray(s._tickRuht) && s._tickRuht.includes(bg.key === 'paraseed_poison' ? 'poisoned' : bg.key)) && !(Array.isArray(c._statusRuht) && c._statusRuht.includes(bg.key))) continue;
    bg.className = `${bg.className || ''} status-ruht`; bg.tooltip = `Suppressed while immune to negative status effects. ${bg.tooltip}`;
  }
  if (badges.length === 0) return null;
  // Karten-Tooltip waehrend des Hovers oben halten (s. `ppStatusHover`).
  const { showBoardTip, hideBoardTip } = ppStatusHover(cardName);
  return (
    <div className="status-badges-row">
      {badges.map(b => (
        <div key={b.key} className={'status-badge' + (b.className ? ' ' + b.className : '')}
          onMouseEnter={e => { showGameTooltip(e, b.tooltip); showBoardTip(); }}
          onMouseLeave={() => { hideGameTooltip(); hideBoardTip(); }}>
          {b.px ? <PpStatusSpr kind={b.px} fallback={b.icon} /> : <PxIcon z={b.icon} />}
          {b.zaehler != null && !ohneZahl && <span className="status-badge-duration">{b.zaehler}</span>}   {/* steht die Figur da, zeigt sie die Zahl (HeroStatusSymbole) */}
          {b.duration != null && <span className="status-badge-duration">{b.duration >= STATUS_FOREVER ? '∞' : b.duration}</span>}
        </div>
      ))}
    </div>
  );
}

function BuffColumn({ buffs, cardName, statuses }) {
  // ★ v1343: Immune/Shielded (Als Vorgabe: Buffs, keine Status) kommen als
  // `statuses` mit und werden VOR den uebrigen Buffs einsortiert.
  const st = statuses || {};
  const statusBuffs = [];
  const _abStart = ' Wears off at the start of its owner\'s turn.';
  if (st.shielded) statusBuffs.push(['shielded', { icon: '✨', tooltip: 'Shielded: Cannot be affected by anything during its first turn.' + _abStart }]);
  else if (st.immune) statusBuffs.push(['immune', { icon: '🛡️', tooltip: 'Immune: Cannot be affected by Crowd Control effects.' + _abStart }]);
  // v1364: Butterfly Clouds Schutz — ein Buff, keine Status.
  // Truthy statt `=== true`: der Puzzle-Start normalisiert `true` zu
  // `{ appliedTurn: 0 }` (Als Befund v1365: Badge fehlte zu Puzzle-Beginn).
  // 24.10.: „unaffected by all Spells" (Black-Thorn Dragon: Kreatur UND zugehöriger Held) — vom Server abgeleitet (`_spellImmune`), kein Zähler/Status
  if (st._spellImmune) statusBuffs.push(['spell_immune', { icon: '\uE900', tooltip: 'Unaffected by all Spells: Spells have no effect on this target — damage, healing, status effects, buffs and more. It can still be targeted, and Attacks and Creature effects work normally.' }]);
  // 24.10.: Stoneskin (Anhängsel) — vom Brett abgeleitet (`_stoneskin`), kein Zähler
  if (st._stoneskin) statusBuffs.push(['stoneskin', { icon: '🪨', tooltip: 'Stoneskin: Attacks deal 100 less damage to this Hero, and it cannot be Poisoned, Burned or Stunned.' }]);
  // 24.10.: Regeneration (Anhängsel) — vom Brett abgeleitet (`_regeneration` = Anzahl der Karten), kein Zähler; die Menge steht auf der Karte (60/120/180 je nach Support Magic des Wirkers).
  if (st._regeneration) statusBuffs.push(['regeneration', { icon: '🌱', tooltip: 'Regeneration: This Hero is healed at the start of each of its owner\'s turns (60/120/180 HP, depending on the caster\'s Support Magic level when the Spell was used).' + (st._regeneration > 1 ? ` (${st._regeneration}× attached)` : '') }]);
  // W82: Shipwrecked (Anhängsel) — vom Brett abgeleitet (`_shipwrecked`), kein Zähler. Wirkt für den KONTROLLEUR des Helden (auch wenn ein Gegner die Karte angelegt hat).
  if (st._shipwrecked) statusBuffs.push(['shipwrecked', { icon: '🌊', tooltip: 'Shipwrecked: This Hero\'s controller and all targets they control are unaffected by Areas, and they cannot activate the effects of or play Areas.' }]);
  if (st.untargetable) statusBuffs.push(['untargetable', { icon: '🦋', tooltip: 'Untargetable: Your opponent can\'t choose this Hero with Attacks, Spells or Creature effects while you control other Heroes that can be chosen. Wears off at the start of its owner\'s turn.' }]);
  if ((!buffs || Object.keys(buffs).length === 0) && statusBuffs.length === 0) return null;
  buffs = buffs || {};
  // Tooltip values may be a string OR a function (data) → string. Function
  // form is for buffs whose tooltip needs to read the buff's per-instance
  // data — Guardian Beast Niu's stacking damage bonus is the first user.
  const BUFF_ICONS = { blessed_skill: { icon: '🎓', tooltip: (data) => {
    const remaining = (data && typeof data === 'object' && Number.isFinite(data.remaining)) ? data.remaining : 0;
    let txt = `Blessed: This Hero can have up to ${remaining} more additional Abilities attached to it this turn!`;
    if (data?.locked) txt += ' But it cannot act this turn.';
    return txt;
  } }, cloudy: { icon: '☁️', tooltip: 'Takes half damage from all sources!' }, cc_immune_post: { icon: '🛡️', tooltip: 'Immune: Cannot be Frozen, Stunned or negated. Wears off at the start of its controller\'s turn.' }, tier_doomed: { icon: '💀', tooltip: 'Revivification: The next time this Hero is defeated, it and all cards in its Ability Zones are deleted.' }, doomed: { icon: '☠️', tooltip: 'Doomed: This Hero\'s Attack stat is 0 and cannot be increased in any way (Doomed Pirate).' }, marianne_the_cocky_caretaker_negated: { icon: '🚫', tooltip: 'Negated by Marianne' }, dark_gear_negated: { icon: '⚙️', tooltip: 'Effects negated by Dark Gear!' }, diplomacy_negated: { icon: '🕊️', tooltip: 'Effects negated due to Diplomacy!' }, necromancy_negated: { icon: '💀', tooltip: 'Effects negated due to Necromancy!' }, animal_training_negated: { icon: '🪢', tooltip: 'Effects negated due to Animal Training until the end of the turn!' }, mao_negated: { icon: '🐈', tooltip: 'Mao-negated: This Creature\'s effects were re-fired by Mao and are now suppressed until the start of the activator\'s next turn.' }, freeze_immune: { icon: '🔥', tooltip: 'Cannot be Frozen!' }, immortal: { icon: '✨', tooltip: 'Cannot have its HP dropped below 1.' }, combo_locked: { icon: '🔒', tooltip: 'Cannot perform Actions this turn.' }, submerged: { icon: '🌊', tooltip: 'Unaffected by all cards and effects while other possible targets exist!' }, negative_status_immune: { icon: '😎', tooltip: 'Immune to all negative status effects!' }, charmed: { icon: '💕', tooltip: 'Charmed! Under opponent control and immune to all effects.' }, golden_wings: { icon: '🪽', tooltip: 'Golden Wings: Fully immune to opponent effects until end of this turn.' }, anti_magic_enchanted: { icon: '🛡️', tooltip: 'Anti Magic Enchantment: Once per turn, the controlling player may negate a Spell that hits this Artifact\'s equipped Hero.' }, forcesTargeting: { icon: '🎯', tooltip: 'Taunt: The opponent must target this with Attacks, Spells, and Creature effects if possible. When multiple targets have Taunt, the opponent may pick any.' }, forcesTargeting_creaturesOnly: { icon: '🛡️', tooltip: "Guarding: Your opponent cannot choose your other Creatures while this Creature stands. Your Heroes can still be chosen." }, niu_enhanced: { icon: '🐃', tooltip: (data) => `This Hero's next Attack will deal ${data?.totalDamage || 0} additional damage.` }, gou_protected: { icon: '🐕', tooltip: (data) => `Protected by Guardian Beast Gou — takes no damage from any source until the start of the activator's next turn.${(data?.grants?.length || 0) > 1 ? ` (${data.grants.length}× layered)` : ''}` }, calm: { icon: '🌙', tooltip: 'Calm: Next turn, this Hero may perform a second Action during its controller\'s Action Phase (counts as an additional Action). Stays even if the Hero is defeated.' }, calm_ready: { icon: '🕊️', tooltip: 'Calm: This Hero may perform a second Action during THIS Action Phase (counts as an additional Action). Fades at the end of the Action Phase if unused — even if the Hero is defeated.' }, second_action_grant: { icon: '🌑', tooltip: 'Second Action: This Hero may perform a second Action during the Action Phase this turn. The bonus is wasted if a different Hero performs the second Action first.' }, cold_strike: { icon: '❄️', tooltip: "Cold Strike: This Hero's Attacks and Spells Freeze each target they hit for 1 turn. Wears off at the end of this turn." }, empowered_strike: { icon: '💪', tooltip: "Empowered Strike: The next time this Hero hits exactly 1 target with an Attack, that Attack's damage is increased by 150 and cannot be reduced or negated." }, unreasonable_anger: { icon: '💢', tooltip: 'Unreasonable Anger: The next damage this Hero deals to a single target during its controller\'s next turn is increased by 100.' }, sparkfly_gift_architect: { icon: '📐', tooltip: "Architect's Gift: You may once per turn draw cards until you have the same number of cards in your hand as your opponent." }, sparkfly_gift_attendant: { icon: '🪶', tooltip: "Attendant's Gift: This Creature is unaffected by your opponent's cards and effects, except damage." }, sparkfly_gift_worker: { icon: '🪲', tooltip: "Worker's Gift: You may once per turn make your opponent choose any card on their side of the board that is not a Hero and add it to your hand." }, damage_immune: { icon: '💠', tooltip: 'Takes no damage from any sources.' }, disrupted: { icon: '☢️', tooltip: 'Disrupted: Takes double damage from all sources.' }, magic_immune: { icon: '🛡️', tooltip: (data) => `The Hero is immune to Spells up to level ${data?.level ?? '?'}.` }, // v886 (Summoning Instructions): zeigt das beim Ausruesten gewaehlte X.
  summoningInstructionsX: { icon: '📘', tooltip: (data) => `Summoning Instructions: X = ${data?.level ?? '?'} — the equipped Hero may summon Creatures up to ${data?.level ?? '?'} levels above its Summoning Magic level (level 3 Creatures at most).` } };
  // medusa_petrified is surfaced through the Stunned status badge (as the
  // "Petrified" variant), so don't also render it as a separate buff icon —
  // that would double-represent the same effect. null_zone_negated is the
  // expiry-timer buff paired with the 'nulled' status badge (same reason).
  const BUFF_HIDDEN = new Set([
    'medusa_petrified',
    'null_zone_negated',
    // Internal expiry-tracking buff stamped on Creatures by Anti
    // Magic Zone (via `actionNegateCreature` with `buffKey:
    // '_anti_magic_zone_silenced'`). The user-facing status is the
    // `magic_silenced` badge rendered by StatusBadges on the LEFT
    // side; this buff is bookkeeping only and shouldn't surface.
    '_anti_magic_zone_silenced',
  ]);
  // Same tooltip-bridge pattern as StatusBadges: buff icons are absolute-
  // positioned relative to the card and the cursor moving onto one fires
  // the card's mouseLeave, hiding the big preview. Re-assert the preview
  // on buff-icon hover so both tooltips (buff description + card preview)
  // stay in sync. The `.buff-icon:hover` entry in useCardTooltip's
  // hoverSelectors keeps the 300ms safety-sweep from wiping it back out.
  // v880: Bevorzugt den zuletzt gezeigten REICHEN Tooltip derselben
  // Karte (`_boardTooltipLast`, gesetzt von `setBoardTooltip`) — der
  // traegt aktuelle HP, ATK und die tatsaechlich angelegten Abilities.
  // Die statische Kartenliste ist nur der Rueckfall.
  const tooltipCard = () => {
    const letzte = window._boardTooltipLast;
    if (letzte && cardName && letzte.name === cardName) return letzte;
    return cardName && window.CARDS_BY_NAME ? window.CARDS_BY_NAME[cardName] : null;
  };
  // ── Stand nach dem Rueckbau (v885) ───────────────────────────────
  // Beim Hovern eines Abzeichens wird der Karten-Tooltip neu gesetzt —
  // mit dem REICHEN Stand (aktuelle Werte, echte Abilities); das ist die
  // Reparatur aus v880 und bleibt. Beim Verlassen wird sofort geraeumt,
  // wie vor den Reparaturversuchen.
  //
  // NICHT GELOEST: an der Naht zwischen Karte und Abzeichen kann der
  // Tooltip verschwinden — das `mouseLeave` der darunterliegenden Karte
  // trifft ein, ohne dass ein `mouseEnter` folgt. Drei Anlaeufe (Sperre,
  // groessere Trefferflaeche, aufgeschobenes Ausblenden) haben es nicht
  // behoben; der letzte machte den Tooltip spuerbar klebrig und wurde
  // auf Als Wunsch zurueckgebaut. Wer es erneut versucht: die Abzeichen
  // sind ein GESCHWISTER der Karte, das ueber ihr liegt — solange das so
  // ist, erzeugt jeder Wechsel ein Verlassen-Ereignis. Die Loesung
  // duerfte in der Struktur liegen (Abzeichen als KIND der Karte
  // rendern), nicht im Ereignis-Timing.
  const showBoardTip = () => {
    window._boardTooltipLock?.(true);
    const t = tooltipCard();
    if (t) window._boardTooltipSetter?.(t);
  };
  const hideBoardTip = () => {
    window._boardTooltipLock?.(false);
    if (tooltipCard()) window._boardTooltipSetter?.(null);
  };
  // snake_case → "Title-Case-Hyphenated" for buff keys with no
  // BUFF_ICONS entry. Auto-generated negate-style buffs (Forbidden Zone,
  // any future "<Source> negated" effect) inherit the same conventional
  // label without each card needing a hand-crafted tooltip.
  const humanizeBuffKey = (k) =>
    String(k || '').split('_')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join('-');
  // ★ v1342 (Als Vorgabe 24.9.): Buffs gebuendelt OBEN, Debuffs darunter.
  // Debuffs sind die Eintraege, die dem Traeger schaden oder ihn sperren;
  // unbekannte „…_negated"/„…_locked"-Schluessel zaehlen automatisch mit.
  const BUFF_NEGATIV = new Set([
    'dark_gear_negated', 'diplomacy_negated', 'necromancy_negated', 'mao_negated',
    'combo_locked', 'disrupted', 'charmed', 'doomed',
  ]);
  const istDebuff = (k) => BUFF_NEGATIV.has(k) || /_negated$|_locked$/.test(k);
  const eintraege = Object.entries(buffs).filter(([key]) => !BUFF_HIDDEN.has(key));
  eintraege.sort((a, b) => (istDebuff(a[0]) ? 1 : 0) - (istDebuff(b[0]) ? 1 : 0));
  const statusDefs = Object.fromEntries(statusBuffs);
  eintraege.unshift(...statusBuffs.map(([k]) => [k, null]));
  return (
    <div className="buff-column">
      {eintraege.map(([key, data]) => {
        const def = statusDefs[key] || BUFF_ICONS[key] || { icon: '✦', tooltip: humanizeBuffKey(key) };
        // Function-form tooltips read the buff's per-instance data so
        // dynamic content (Niu's accumulated bonus damage etc.) renders
        // the live value at hover time.
        const tooltipText = typeof def.tooltip === 'function' ? def.tooltip(data) : def.tooltip;
        return (
          <div key={key} className={'buff-icon ' + (istDebuff(key) ? 'badge-debuff buff-icon-debuff' : 'badge-buff')}
            onMouseEnter={e => { showGameTooltip(e, tooltipText); showBoardTip(); }}
            onMouseLeave={() => { hideGameTooltip(); hideBoardTip(); }}>
            <PxIcon z={def.icon} />
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════
//  SHARED CARD TOOLTIP SYSTEM
//  Reusable across board, deckbuilder, puzzle
//  creator, and any future interface.
//
//  CardTooltipContent — renders card image + info (no positioning).
//  useCardTooltip    — hook that manages tooltip state and wires
//                      window._boardTooltipSetter so BoardCard /
//                      CardMini components trigger it automatically.
// ═══════════════════════════════════════════

/**
 * Die gedruckten Kosten einer Karte als Text (Als Vorgabe 19.10.). Variable Kosten tragen `costLabel` in cards.json — „4X"
 * (Beer, Book of Doom, Capture Net, Cool Presents, Possessed Blade), „5X" (Dark Gear), „10X" (Staff of Illusions) oder nur „X"
 * (Cool Repair, Tool Freezer, Future Tech Copy Device) —, sonst steht die Zahl aus `cost`. Ohne Kosten: null.
 */
function cardCostText(card) {
  if (!card) return null;
  if (card.costLabel) return String(card.costLabel);
  return card.cost != null ? String(card.cost) : null;
}
window.cardCostText = cardCostText;

// ── Farben im Karten-Tooltip (Als Vorgabe 12.10.) ───────────────────
// HP gruen, ATK rot, Kosten (Artifacts) golden. Helle Toene, weil der
// Tooltip auf dunklem Grund (`--bg2`) steht. Der Kartentyp traegt die
// Farbe seiner Kartenart (`typeColor`) — AUSSER dem Ascended Hero: dessen
// `typeColor` (#702db3) ist fuer Karten-Rahmen gedacht und auf dem
// dunklen Tooltip kaum zu lesen. Er bekommt ein helleres Violett, das sich
// zugleich vom Lila des normalen Helden (#a040ff) abhebt. Gilt fuer den
// Namen UND die Typzeile.
const TT_HP_COLOR = '#75f091';
const TT_ATK_COLOR = '#fe5154';
const TT_COST_COLOR = '#fad54a';
const TT_ASCENDED_COLOR = '#c98aff';
function tooltipTypeColor(cardType) {
  return cardType === 'Ascended Hero' ? TT_ASCENDED_COLOR : typeColor(cardType);
}

// ── Aufbau des Tooltips unter dem Kartenbild (Als Vorgabe 12./13.10.) ───────
// Kopf mit Name und Plaketten (Typ in Kartenfarbe, Untertyp, Archetyp, Stufe, Zauberschulen), darunter Wertekacheln,
// ein Hinweisfeld fuer den Ascension Bonus, der Regeltext in einer eigenen Textbox (Absaetze, nummerierte Faehigkeitsstufen,
// Kartennamen in Anfuehrungszeichen hervorgehoben) und die Zusatzfelder (Orbs, geerbte Effekte). Alles im Pixel-Stil der
// Karten und Menuefenster (CSS: „KARTEN-TOOLTIP IM PIXEL-STIL" in style.css). Beide Tooltips (Spielbrett und Menues/Galerie)
// bauen sich aus denselben Stuecken, damit sie nicht auseinanderlaufen.
const TT_QUOTE_COLOR = '#b4cff8';
const TT_GOLD_NOTE = '#fad54a';
const TT_NEUTRAL = '#7e7d9b';
const TT_SCHOOL_COLORS = {   // wie die Orbs von Beato (cards/effects/beato-the-butterfly-witch.js)
  'Destruction Magic': '#f03232', 'Decay Magic': '#a040ff', 'Magic Arts': '#4580f6',
  'Support Magic': '#ffe23d', 'Summoning Magic': '#4ceb70',
};

/** "#rgb" / "#rrggbb" -> [r, g, b] */
function ttRgb(hex) {
  let h = String(hex || '#7f7f7f').replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Hex-Farbe `a` um den Anteil `t` zu `b` (ebenfalls Hex) gemischt, als "#rrggbb". */
function ttMix(a, b, t) {
  const A = ttRgb(a), B = ttRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// Pixel-Rahmen als 9-Slice-Bild: 5 x 5 Einheiten, Ecken 2 x 2 (Slice 2). Aussen die dunkle Kontur mit abgeschnittenen Ecken,
// darin ein Farbring — oben/links hell, unten/rechts dunkel (wie die abgeschraegten Raender der Menuefenster).
const _ttFrames = new Map();
function ttFrame(color) {
  const key = String(color);
  let url = _ttFrames.get(key);
  if (url) return url;
  const K = '#08060c', lit = ttMix(key, '#ffffff', .45), mid = key, dark = ttMix(key, '#000000', .5);
  const r = (x, y, c) => `<rect x='${x}' y='${y}' width='1' height='1' fill='${c}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='5' height='5' shape-rendering='crispEdges'>` + [
    r(1, 0, K), r(0, 1, K), r(1, 1, lit),                 // oben links (Ecke abgeschnitten)
    r(2, 0, K), r(2, 1, lit),                              // oben
    r(3, 0, K), r(3, 1, mid), r(4, 1, K),                  // oben rechts
    r(0, 2, K), r(1, 2, lit),                              // links
    r(3, 2, dark), r(4, 2, K),                             // rechts
    r(0, 3, K), r(1, 3, mid), r(1, 4, K),                  // unten links
    r(2, 3, dark), r(2, 4, K),                             // unten
    r(3, 3, dark), r(4, 3, K), r(3, 4, K),                 // unten rechts
  ].join('') + '</svg>';
  url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  _ttFrames.set(key, url);
  return url;
}

/** Pixel-Box in `color` (Hex): Rahmen aus `ttFrame`, Flaeche mit Raster — Stil und Masse in style.css (`.tt-box`). */
function TTBox({ color, u, className, style, children }) {
  return <div className={'tt-box' + (className ? ' ' + className : '')}
    style={{ '--zier': color, ...(u ? { '--u': u + 'px' } : null), borderImageSource: ttFrame(color), ...style }}>{children}</div>;
}

/** Kleine Plakette (Typ, Untertyp, Schule, Stufe) im Pixel-Rahmen; ohne `color` neutral grau. */
function TTChip({ color, children }) {
  const c = color || TT_NEUTRAL;
  return <TTBox color={c} className="tt-chip" style={{ color: color || 'var(--text)' }}>{children}</TTBox>;
}

/** Kopf: Name in Kartenfarbe auf einem in Stufen getoenten Band, darunter die Plaketten. */
function TTHeader({ card, name, level, levelBonus, basis, baseChips }) {
  const color = tooltipTypeColor(card.cardType);
  const schools = card.cardType !== 'Creature' ? [card.spellSchool1, card.spellSchool2].filter(Boolean) : [];
  return (
    <div className="tt-kopf" style={{ '--zier': color }}>
      <div className="tt-name" style={{ color }}>{name}{card.extraName ? <span style={{ color: '#3ddc57' }}> / {card.extraName}</span> : null}</div>
      <div className="tt-chips">
        <TTChip color={color}>{window.ppT(card.cardType)}</TTChip>
        {card.subtype && <TTChip>{window.ppT(card.subtype)}</TTChip>}
        {card.archetype && <TTChip>{window.ppT(card.archetype)}</TTChip>}
        {card.archetype2 && <TTChip>{window.ppT(card.archetype2)}</TTChip>}
        {level != null && <TTChip color={levelBonus > 0 ? '#d6b3f9' : undefined}>{basis ? 'Base Lv ' : 'Lv '}{level}{levelBonus ? ` (${levelBonus > 0 ? '+' : ''}${levelBonus})` : ''}</TTChip>}
        {schools.map(sc => <TTChip key={sc} color={TT_SCHOOL_COLORS[sc]}>{window.ppT(sc)}</TTChip>)}
        {(baseChips || []).map(b => <TTChip key={b.label} color={b.color}>{b.label} {b.value}</TTChip>)}
      </div>
    </div>
  );
}

// Kleine Pixel-Bilder fuer die Wertekacheln (je Zeile eine Pixelreihe, X = Pixel).
const TT_ICONS = {
  hp:   ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  atk:  ['...X...', '..XXX..', '..XXX..', '..XXX..', '.XXXXX.', '...X...', '...X...'],
  cost: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
};
/** Pixel-Icon (`hp` | `atk` | `cost`) in `color`; ein Pixel = `px` CSS-Pixel. */
function TTIcon({ kind, color, px = 2 }) {
  const rows = TT_ICONS[kind];
  if (!rows) return null;
  const d = rows.map((row, y) => [...row].map((c, x) => c === 'X' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('');
  return (
    <svg className="tt-icon" width={rows[0].length * px} height={rows.length * px} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}

/** Eine Wertekachel (HP / ATK / Cost): Pixel-Icon und Beschriftung klein, die Zahl gross. */
function TTStat({ kind, label, color, children }) {
  return (
    <TTBox color={color} className="tt-stat">
      <div className="tt-stat-label" style={{ color: ttMix(color, '#ffffff', .15) }}><TTIcon kind={kind} color={color} />{label}</div>
      <div className="tt-stat-wert" style={{ color }}>{children}</div>
    </TTBox>
  );
}

/** Wertekacheln; `hpMax` (Live-Wert) erscheint klein hinter der aktuellen HP. Ohne Werte: nichts. */
function TTStats({ hp, hpMax, atk, cost, counters }) {
  const zaehler = Array.isArray(counters) ? counters : [];
  if (hp == null && atk == null && cost == null && !zaehler.length) return null;
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {hp != null && <TTStat kind="hp" label="HP" color={TT_HP_COLOR}>{hp}{hpMax != null && <span style={{ fontSize: 12, opacity: .75 }}> / {hpMax}</span>}</TTStat>}
      {atk != null && <TTStat kind="atk" label="ATK" color={TT_ATK_COLOR}>{atk}</TTStat>}
      {cost != null && <TTStat kind="cost" label="Cost" color={TT_COST_COLOR}>{cost}</TTStat>}

      {zaehler.map(z => <TTStat key={z.key} kind="zaehler" label={z.label} color={TT_COST_COLOR}>×{z.value}</TTStat>)}
    </div>
  );
}

/** Zähler einer Kreatur auf dem Brett (`creatureCounters[...]`) für den Karten-Tooltip: `[{ key, label, value }]`, nur Werte > 0 (Reihenfolge wie die Abzeichen auf der Karte). */
const PP_ZAEHLER_ANZEIGE = [
  ['bunnyBombCounter', 'Bomb Counters'], ['bombCounters', 'Bomb Counters'], ['skullCounter', 'Skull Counters'], ['pythiaCounters', 'Pythia Counters'],
  ['headCounter', 'Head Counters'], ['demonCounter', 'Demon Counters'], ['changeCounter', 'Change Counters'], ['balance', 'Balance Counters'],
  ['applause', 'Applause Counters'], ['luck', 'Luck Counters'], ['preserve', 'Preserve Counters'],
];
function ppZaehlerListe(cc) {
  if (!cc || typeof cc !== 'object') return [];
  const l = [];
  for (const [key, label] of PP_ZAEHLER_ANZEIGE) { const v = cc[key]; if (typeof v === 'number' && v > 0) l.push({ key, label, value: v }); }
  return l;
}
window.ppZaehlerListe = ppZaehlerListe;
/** Zähler eines HELDEN (Felder am Heldenobjekt) für den Karten-Tooltip: stehen in der Wertezeile rechts neben ATK. Reihenfolge wie die Abzeichen unten auf der Karte. */
const PP_HELD_ZAEHLER_ANZEIGE = [
  ['_luckCounter', 'Luck Counters'], ['deepseaCounters', 'Deepsea Counters'], ['_timeCounters', 'Time Counters'], ['_divinityCounters', 'Divinity Counters'],
  ['_evolutionCounters', 'Evolution Counters'], ['_investCounters', 'Invest Counters'], ['_preyCounters', 'Prey Counters'], ['_changeCounters', 'Change Counters'],
];
function ppHeldZaehlerListe(hero) {
  if (!hero || typeof hero !== 'object') return [];
  const l = [];
  for (const [key, label] of PP_HELD_ZAEHLER_ANZEIGE) { const v = hero[key]; if (typeof v === 'number' && v > 0) l.push({ key, label, value: v }); }
  if (Array.isArray(hero._pseudoniaAbsorbiert) && hero._pseudoniaAbsorbiert.length) l.push({ key: '_pseudoniaAbsorbiert', label: 'Devoured Effects', value: hero._pseudoniaAbsorbiert.length });
  return l;
}
window.ppHeldZaehlerListe = ppHeldZaehlerListe;

/** Hinweisfeld im Pixel-Rahmen (Ascension Bonus, Orbs, geerbte Effekte, Handhinweise); `title` optional. */
function TTCallout({ color, title, children }) {
  return (
    <TTBox color={color} className="tt-callout">
      {title && <div className="tt-callout-titel" style={{ color }}>{title}</div>}
      {children}
    </TTBox>
  );
}

// ── Statuseffekte im Effekttext (Als Vorgabe 20.10.) ──
// Poison lila, Burn orange, Stun gelb, Negate grau, Bleed rot, Freeze eisblau, Blind mint — fett und farbig, wie auf der Karte; Erkennung
// und Farben kommen aus dem Kartenrenderer (`CardRender.STATUS_TERMS` / `statusMatches`), damit Bild und Tooltip nie auseinanderlaufen.
// NUR im Effekttext, nie in Namen: Kartennamen im Text stehen in Anfuehrungszeichen und bleiben unberuehrt.
// Darunter steht fuer jeden erwaehnten Status ein Remindertext (`TTStatusReminders`).
const TT_STATUS_BOX = '#9aa3b6';
// Die Remindertexte sind die Definitionen aus den Regeln des Spiels (`RulesScreen`, Abschnitt „Status Effects“ in app-screens.jsx), Wort
// fuer Wort — `scripts/checks/check-status-terms.js` haelt sie gleich. Negate hat dort keinen eigenen Eintrag; der Text steht nur hier.
const TT_STATUS_REMINDER = {
  poison: 'The target takes 30 damage during each of its owner\'s Start Phases. Poisoning effects usually revolve around stacking multiple instances, increasing its damage.',
  burn:   'The target takes 60 damage during each of its owner\'s Start Phases.',
  stun:   'The target cannot perform Actions. Its effects and Abilities (if it is a Hero) are negated.',
  negate: 'To negate an Attack, Spell, summoning or effect is to cancel it: it has no effect. A target whose effects are negated cannot use or trigger them; if it is a Hero, its Abilities are negated as well.',
  bleed:  'The target takes 50 damage whenever it performs an Action, activates its active effect or activates the active effect of one of its Abilities.',
  freeze: 'The target cannot perform Actions. Its effects and Abilities (if it is a Hero) are negated. Additionally, it cannot be equipped with Artifacts.',
  blind:  'Cannot choose a target the opponent controls with Attacks, Spells or effects.',
};
// Regel unter der Statusliste: gilt fuer alles, was Aktionen oder Effekte verhindert (hier: Stun, Freeze, Blind)
const TT_STATUS_RECOVERY = 'After recovering from a Freeze, Stun, Blind or any other status effect that includes negating a target\'s effect or preventing it from performing Actions, that target becomes completely immune to the opponent\'s incapacitating effects for 1 turn (until the beginning of its owner\'s next turn)!';
const TT_STATUS_INCAPACITATING = ['stun', 'freeze', 'blind'];

/** Statusbegriffe in `text` (ausserhalb von Anfuehrungszeichen): [{ start, end, key }] — leer, wenn der Renderer fehlt. */
function ttStatusMatches(text) {
  const CR = window.CardRender;
  return CR && typeof CR.statusMatches === 'function' ? CR.statusMatches(text) : [];
}
function ttStatusTerm(key) {
  const CR = window.CardRender;
  return (CR && CR.STATUS_TERMS && CR.STATUS_TERMS.find(t => t.key === key)) || null;
}
/** Ein Text ohne Anfuehrungszeichen, die Statusbegriffe darin fett und farbig. */
function ttMarkStatus(text, basis) {
  const ms = ttStatusMatches(text);
  if (!ms.length) return text;
  const teile = []; let pos = 0;
  ms.forEach((m, i) => {
    const term = ttStatusTerm(m.key);
    if (m.start > pos) teile.push(text.slice(pos, m.start));
    teile.push(<b key={basis + '-' + i} className="tt-status" style={{ color: term ? term.hell : undefined }}>{text.slice(m.start, m.end)}</b>);
    pos = m.end;
  });
  if (pos < text.length) teile.push(text.slice(pos));
  return <React.Fragment key={basis}>{teile}</React.Fragment>;
}

/** `{+ … +}` (Tiered Spells, tier-text.js) = erhöhter/neuer Wert in Grün; alles andere wie `ttQuotedRoh`. */
function ttQuoted(text) {
  const teile = String(text).split(/\{\+([\s\S]*?)\+\}/);
  if (teile.length === 1) return ttQuotedRoh(teile[0]);
  return teile.map((t, i) => (i % 2 ? <b key={'g' + i} className="tt-boost">{ttQuotedRoh(t)}</b> : <React.Fragment key={'g' + i}>{ttQuotedRoh(t)}</React.Fragment>));
}
window.ppGruenText = ttQuoted;

/** Text mit Kartennamen in Anfuehrungszeichen hervorgehoben; Statusbegriffe ausserhalb davon fett und farbig. */
function ttQuotedRoh(text) {
  return String(text).split(/("[^"]*")/).map((t, i) => (i % 2 ? <span key={i} style={{ color: TT_QUOTE_COLOR }}>{t}</span> : ttMarkStatus(t, i)));
}

/** Rubrik unter dem Effekttext: ein Remindertext je erwähntem Statuseffekt (Reihenfolge des ersten Auftretens); ohne Treffer: nichts. */
function TTStatusReminders({ text }) {
  const keys = [];
  for (const m of ttStatusMatches(String(text || ''))) if (!keys.includes(m.key)) keys.push(m.key);
  if (!keys.length) return null;
  return (
    <TTCallout color={TT_STATUS_BOX} title="Status Effects">
      {keys.map((k, i) => {
        const term = ttStatusTerm(k);
        return (
          <div key={k} className="tt-reminder" style={{ marginTop: i ? 7 : 0 }}>
            <b className="tt-status" style={{ color: term ? term.hell : undefined }}>{term ? term.label : k}</b>
            <span style={{ opacity: .92 }}> — {TT_STATUS_REMINDER[k]}</span>
          </div>
        );
      })}
      {keys.some(k => TT_STATUS_INCAPACITATING.includes(k)) && (
        <div className="tt-reminder" style={{ marginTop: 9, paddingTop: 7, borderTop: '1px solid rgba(255,255,255,.12)', opacity: .85 }}>{TT_STATUS_RECOVERY}</div>
      )}
    </TTCallout>
  );
}

// ── Tokens am Ende des Karten-Tooltips (Als Vorgabe 20.10.) ──
// Nennt der Effekttext einer Karte einen Token („Pollution Tokens", „Mummy Token"), steht ganz unten im Tooltip dieser Karte das Bild des Tokens,
// gefolgt von seinem Effekt — in JEDEM Menue und Modus (Spielbrett, Puzzle-Editor, Deckeditor, Galerien, Regeln). Frueher oeffnete das Brett dafuer
// einen zweiten, angeschnittenen Tooltip links neben dem Karten-Tooltip, nur im Spiel und nur fuer Pollution/Mummy. Tokens nennen keine weiteren
// Tokens (die Puppen verweisen aufeinander): kein Nest. Erkannt wird der Kartenname im Text, auch im Plural; die Token-Karten kommen aus
// `CARDS_BY_NAME` (Kartentyp „Token" bzw. „Creature/Token").
function ttIstToken(card) { return !!card && (card.cardType === 'Token' || card.cardType === 'Creature/Token'); }
const _ttTokenListe = { n: -1, liste: [] };
function ttTokenKarten() {
  const by = window.CARDS_BY_NAME || {};
  const namen = Object.keys(by);
  if (_ttTokenListe.n !== namen.length) { _ttTokenListe.liste = namen.map(k => by[k]).filter(ttIstToken); _ttTokenListe.n = namen.length; }
  return _ttTokenListe.liste;
}
/** Die Token-Karten, die der Effekttext von `card` nennt, in der Reihenfolge ihres ersten Auftretens; Tokens selbst: keine. */
function ttRelatedTokens(card) {
  const text = String((card && (card.effectEn || card.effect)) || '');
  if (!text || ttIstToken(card)) return [];
  const treffer = [];
  for (const t of ttTokenKarten()) {
    if (t.name === card.name) continue;
    const m = new RegExp('\\b' + t.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?\\b').exec(text);
    if (m) treffer.push([m.index, t]);
  }
  return treffer.sort((x, y) => x[0] - y[0]).map(x => x[1]);
}
/** Ein Token: Name, Bild, (Werte,) Effekt. */
function TTTokenBox({ token }) {
  const color = tooltipTypeColor(token.cardType);
  const url = cardImageUrl(token.name);
  return (
    <TTBox color={color} className="tt-token">
      <div className="tt-token-kopf">
        <span className="tt-token-marke">Token</span>
        <span className="tt-token-name" style={{ color }}>{token.name}</span>
      </div>
      {url && <img className="tt-token-bild" src={url} alt="" />}
      <TTStats hp={token.hp} atk={token.atk} cost={null} />
      <TTText text={token.effect} />
    </TTBox>
  );
}
/**
 * Zweite Karte unter dem Tooltip der ersten (`card._darunterKarte`): der Tooltip der Karte, die zugleich gilt — z. B. Hulijing, the Foxdemon als Held, solange sie eine Kreatur ist
 * („Hero treated as a Creature"). Oben steht die Kreatur (was das Brett zeigt), darunter der volle Tooltip des Helden mit seinen Live-Werten. Die zweite Karte hat keine eigene zweite.
 */
function TTZweiteKarte({ card, titel, gross }) {
  const color = tooltipTypeColor(card.cardType);
  return (
    <TTBox color={color} className={'tt-zweite' + (gross ? ' tt-zweite-gross' : '')}>
      {titel && <div className="tt-token-kopf"><span className="tt-token-marke">{titel}</span></div>}
      <div className="tt-zweite-inhalt"><CardTooltipContent card={{ ...card, _darunterKarte: null }} /></div>
    </TTBox>
  );
}

/** Rubrik am Ende des Tooltips: je genanntem Token ein Kasten; ohne Token nichts. */
function TTTokenSektion({ card }) {
  const tokens = ttRelatedTokens(card);
  if (!tokens.length) return null;
  return <>{tokens.map(t => <TTTokenBox key={t.name} token={t} />)}</>;
}
window.TTTokenSektion = TTTokenSektion;

/**
 * Regeltext als Absaetze. Wie im Kartenrenderer ist ein Zeilenumbruch hinter einem Leerzeichen nur ein weicher Umbruch der
 * Vorlage (wird zum Leerzeichen), alle anderen Umbrueche sind echte Absaetze. „1) … 2) … 3) …“ (Faehigkeitsstufen) bekommen
 * eine Nummernmarke mit haengendem Einzug.
 */
function TTText({ text, aktiv }) {
  const paras = String(text || '').replace(/ +\n/g, ' ').split('\n').map(t => t.trim()).filter(Boolean);
  if (paras.length === 0) return null;
  return (
    <div style={{ fontSize: 14, lineHeight: 1.55 }}>
      {paras.map((p, i) => {
        const m = /^(\d+)\)\s*([\s\S]*)$/.exec(p);
        const abstand = i ? 8 : 0;
        // „* Text“ = Listenpunkt: Pixel-Quadrat vorn, haengender Einzug (wie auf der Karte)
        const pu = !m && /^\*\s+(\S[\s\S]*)$/.exec(p);
        if (pu) return (
          <div key={i} className="tt-punkt" style={{ marginTop: i ? 4 : 0, display: 'flex', gap: 8, alignItems: 'baseline' }}>
            <span className="tt-punkt-marke" aria-hidden="true" />
            <span>{ttQuoted(pu[1])}</span>
          </div>
        );
        if (!m) return <div key={i} style={{ marginTop: abstand }}>{ttQuoted(p)}</div>;
        // Ability auf dem Brett (`aktiv` = aktuelle Stufe): die Zeile der Stufe ist hervorgehoben, die anderen sind grau.
        const stufenKlasse = aktiv ? (parseInt(m[1], 10) === aktiv ? ' tt-stufe-aktiv' : ' tt-stufe-aus') : '';
        return (
          <div key={i} className={'tt-stufe' + stufenKlasse} style={{ marginTop: abstand, display: 'flex', gap: 9, alignItems: 'baseline' }}>
            <span className="tt-nummer">{m[1]}</span>
            <span>{ttQuoted(m[2])}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Die Textbox des Effekttexts: Pixel-Box in der Kartenfarbe, darin die Absaetze (ohne Text: nichts). */
function TTEffectBox({ card, text, aktiv }) {
  if (!String(text || '').trim()) return null;
  return (
    <>
      <TTBox color={tooltipTypeColor(card.cardType)} className="tt-textbox"><TTText text={text} aktiv={aktiv} /></TTBox>
      <TTStatusReminders text={text} />
    </>
  );
}

/** Der Effekttext, ohne den Satz, den der Ascension-Bonus-Hinweis schon sagt (Beato steht der Bonus auch im Effekt). */
function ttEffectText(effect, bonus) {
  let t = String(effect || '');
  if (bonus) {
    const satz = 'On Ascension: ' + bonus, i = t.indexOf(satz);
    if (i >= 0) t = t.slice(0, i) + t.slice(i + satz.length).replace(/^\s+/, '');
  }
  return t;
}

// ── Ascension-Bonus als ausformulierter Satz, ohne Label (Als Vorgabe 12.10.) ──
// Auf den Ascended Heroes steht der Bonus nur als Stichwort in den
// Faehigkeitsfeldern („Fighting 3", „Any 2 Spells to your hand"). Der
// Tooltip schreibt ihn aus. Ability-Boni („<Ability> N") baut
// `ascensionBonusText` selbst zusammen; alles andere steht hier einzeln,
// nach dem, was die Karten-Skripte (cards/effects/*.js) tatsaechlich tun.
const ASCENSION_BONUS_TEXT = {
  '???, the Throne Robber': 'Add any Ascended Hero from outside the game to your hand.',
  'Beato, the Eternal Butterfly': 'Add up to 2 different Spells/Creatures from your deck to your hand.',
  'Chuck, the Storyteller': 'Attach up to 3 Abilities of your choice from outside the game to this Hero.',
  'Dajan, Conqueror of the Treasure Cave': 'Add up to 2 different Artifacts from your deck to your hand.',
  'Diamond, the Bulwark of Peace': 'Delete up to 3 Creatures from your hand, deck and/or discard pile.',
  'Sparrow, the Buffoon of the Treasure Cave': 'Play the top 3 cards of your Potion Deck, if possible.',
  'Styx, the Opened Gate': 'Add up to 2 cards of your choice from your discard pile to your hand.',
  'Tempeluna, the Convergence Fairy': 'Add 1 "Fairy" Hero from your deck to your hand.',
};

/** Der Ascension-Bonus einer Karte als ganzer Satz — null, wenn sie keinen hat (Bloom, Waflav-Formen). */
function ascensionBonusText(card) {
  if (!card || card.cardType !== 'Ascended Hero') return null;
  if (ASCENSION_BONUS_TEXT[card.name]) return ASCENSION_BONUS_TEXT[card.name];
  const felder = [card.startingAbility1, card.startingAbility2]
    .map(s => String(s || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (felder.length === 0) return null;
  // „<Ability> N" mit einer echten Ability-Karte → bis zu N Kopien an den Helden legen.
  const abilities = [];
  for (const f of felder) {
    const m = /^(.+?)\s+(\d+)$/.exec(f);
    const ab = m && window.CARDS_BY_NAME?.[m[1]];
    if (!ab || ab.cardType !== 'Ability') { abilities.length = 0; break; }
    abilities.push({ name: m[1], n: parseInt(m[2], 10) });
  }
  if (abilities.length > 0) {
    const quelle = 'from your deck, hand and/or discard pile to this Hero.';
    if (abilities.length === 1) return `Attach up to ${abilities[0].n} copies of ${abilities[0].name} ${quelle}`;
    // Mehrere Abilities: ODER, nicht UND (Al, W71a) - die Engine laesst den Spieler EINE waehlen ("Choose one").
    return `Attach ${abilities.map(a => `up to ${a.n} copies of ${a.name}`).join(' or ')} ${quelle}`;
  }
  // Unbekannte Form: das Stichwort der Karte als Satz stehen lassen.
  const text = felder.join(' ');
  return /[.!?]$/.test(text) ? text : text + '.';
}

// ── Karte mit aktueller max. HP (Als Vorgabe 12.10.) ────────────────
// Weicht die aktuelle max. HP eines Helden/Wesens von der gedruckten ab (oder steht eine Ability auf dem Brett, deren aktuelle Stufe
// hervorgehoben werden soll)
// (Buffs, Ascension, Effekte), zeigt das Tooltip-Bild die AKTUELLE Zahl
// auf der Karte. Der Renderer zeichnet die Karte dafuer mit `hp`-Override
// neu; bis sie fertig ist (und wenn der Renderer fehlt) bleibt das normale
// Bild stehen. Fertige Bilder werden kurz gemerkt, damit wiederholtes
// Hovern nicht neu zeichnet.
const _ttHpKarten = new Map();   // "Name|Skin|HP" -> blob:-URL (LRU, klein)
const TT_HP_KARTEN_MAX = 24;
function TooltipCardImage(props) {
  // Ability auf dem Brett (nur Stufe, ohne HP-Aufdruck): dieselbe Variante `?stufe=N` wie das Bild auf dem Brett — der Bild-Shim hat sie
  // dort schon gezeichnet (und die anderen Stufen vorgewaermt), der Tooltip zeigt sie also SOFORT. Vorher kam zuerst die Karte ohne
  // Hervorhebung und erst nach einer eigenen Zeichnung die richtige Stufe (Als Befund 23.10.). Eigene Komponente je Fall, damit die Hooks
  // der HP-Fassung nie bedingt aufgerufen werden.
  const { src, hp, stufe, style } = props;
  if (stufe != null && hp == null && props.lv == null && props.kost == null && typeof src === 'string' && src) {
    return <img src={src + (src.includes('?') ? '&' : '?') + 'stufe=' + stufe} style={style} />;
  }
  return <TooltipCardImageHp {...props} />;
}
function TooltipCardImageHp({ card, src, hp, stufe, lv, kost, style, rarity }) {
  const skin = skinOfUrl(src);
  // `hp`: aktuelle max. HP; `stufe`: aktuelle Stufe einer Ability auf dem Brett (ihre Box ist hervorgehoben, die anderen grau)
  const key = (hp != null || stufe != null || lv != null || kost != null) ? `${card.name}|${skin || ''}|${hp ?? ''}|${stufe ?? ''}|${rarity || ''}|${lv ?? ''}|${kost ?? ''}` : null;   // `lv`: aktuelle Stufe einer Kreatur (gruen erhoeht, rot verringert)
  const [alt, setAlt] = useState(() => (key && _ttHpKarten.get(key)) || null);
  useEffect(() => {
    if (key == null) { setAlt(null); return; }
    const gemerkt = _ttHpKarten.get(key);
    if (gemerkt) { setAlt(gemerkt); return; }
    setAlt(null);
    const CR = window.CardRender;
    if (!CR || typeof CR.renderCard !== 'function') return;
    let tot = false;
    (async () => {
      try {
        // Kanonische Kartendaten wie beim normalen Bild — nur die HP weicht ab.
        const basis = window.CARDS_BY_NAME?.[card.name] || card;
        const cv = await CR.renderCard(basis, { skin: skin || undefined, hp: hp != null ? hp : undefined, stufe: stufe != null ? stufe : undefined, lv: lv != null ? lv : undefined, lvHoch: lv != null ? true : undefined, kost: kost != null ? kost : undefined, rarity: skin ? undefined : rarity });
        if (!cv || tot) return;
        const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
        if (!blob || tot) return;
        const url = URL.createObjectURL(blob);
        _ttHpKarten.set(key, url);
        if (_ttHpKarten.size > TT_HP_KARTEN_MAX) {
          const aeltester = _ttHpKarten.keys().next().value;
          URL.revokeObjectURL(_ttHpKarten.get(aeltester));
          _ttHpKarten.delete(aeltester);
        }
        setAlt(url);
      } catch (e) { /* ohne Override: normales Kartenbild */ }
    })();
    return () => { tot = true; };
  }, [key]);
  return <img src={alt || src} style={style} />;
}

/**
 * Pure rendering component for card tooltip content.
 * Displays card image (with rarity layer, animated), name, type, effect, stats
 * and spell schools. Ascended Heroes show their Ascension Bonus as a
 * full sentence (no label) above the effect; Heroes list no Abilities (they sit on
 * the board). Pass extra context-specific info via `children`.
 */
function CardTooltipContent({ card, children, imageUrl }) {
  if (!card) return null;
  // Image always keys on the canonical card name (matches the asset
  // filename). Tooltip titles can be overridden via `displayName` for
  // cards that show a transformed label without a matching asset —
  // e.g. Deepsea Spores prefixing "Deepsea " onto each creature's name
  // while the underlying card image (Haressassin.png) stays the same.
  // imageUrl prop forces a specific asset (used by the shop to show a
  // skin portrait in the hover preview while still listing the base
  // hero's stats).
  // Rang-Rahmen (`?rahmen=N`) gehören nicht in den Tooltip: dort würden sie Werte und Details der Karte verdecken.
  const rar = ppRarityOf(card, null);
  const imgUrl = ppRarityUrl(ppOhneRahmen(imageUrl || card._skinUrl || cardImageUrl(card.name)), rar);
  const displayName = card.displayName || card.name;
  // Die HP AUF DER KARTE zeigen die aktuelle max. HP, sobald sie von der
  // gedruckten abweicht (Als Vorgabe 12.10.). `_liveMaxHp` setzt BoardCard.
  const liveMaxHp = Number.isFinite(card._liveMaxHp) ? card._liveMaxHp : null;
  const bildHp = liveMaxHp != null && liveMaxHp !== card.hp ? liveMaxHp : null;
  // Kreatur mit geaenderter Stufe: das Kartenbild zeigt die AKTUELLE Stufe (gruen erhoeht, rot verringert); die Kopfzeile nennt darunter die Basisstufe.
  // Artifact in der Hand mit geaenderten Kosten (`_liveCost`, von BoardCard): das Bild zeigt die aktuellen Kosten, das Feld "Base Cost" die gedruckten.
  const bildKost = card.cardType === 'Artifact' && card.cost != null && Number.isFinite(card._liveCost) && card._liveCost !== card.cost ? card._liveCost : null;
  // "Base"-Werte: gedruckte HP (Held/Kreatur, wenn die aktuelle max. HP abweicht), gedruckte ATK (Helden) und gedruckte Kosten (Artifacts).
  const baseHp = card.hp != null && bildHp != null ? card.hp : null;
  const istHeld = card.cardType === 'Hero' || card.cardType === 'Ascended Hero';
  const baseAtk = istHeld && card.atk != null && Number.isFinite(card._liveAtk) && card._liveAtk !== card.atk ? card.atk : null;
  const baseCost = bildKost != null ? cardCostText(card) : null;
  const bildLv = card.cardType === 'Creature' && card.level != null && Number.isFinite(card._liveLevel) && card._liveLevel !== card.level ? Math.max(0, card._liveLevel) : null;
  const bonus = ascensionBonusText(card);
  const effectText = ttEffectText(window.ppTierText ? window.ppTierText(card.name, card.effect) : card.effect, bonus);
  // Ability auf dem Brett: aktuelle Stufe (1 = oberes, 2 = mittleres, 3 = unteres Feld) — im Bild und im Text hervorgehoben
  const stufe = card.cardType === 'Ability' && card._abilityLevel >= 1 && card._abilityLevel <= 3 ? card._abilityLevel : null;
  // Kartenbreite im Tooltip = ganzes Vielfaches von 75 Gerätepixeln (abgerundet, passt in die Spalte, mittig): jedes Kartenpixel exakt N x N Pixel statt z. B. 5,5 (`round`, `--pp-k75`, siehe PP_KARTE_PX).
  return (
    <>
      {/* `_darunterOben` (Dragsparov): die zweite Karte (der angelegte Held) steht OBEN, die Kreatur selbst darunter. */}
      {card._darunterKarte && card._darunterOben && <TTZweiteKarte card={card._darunterKarte} titel={card._darunterTitel} gross />}
      {imgUrl && (
        <div style={{ position: 'relative', width: 'round(down, 100%, var(--pp-k75, 75px))', marginInline: 'auto', flexShrink: 0 }}>
          <TooltipCardImage card={card} src={imgUrl} hp={bildHp} stufe={stufe} lv={bildLv} kost={bildKost} rarity={rar} style={{
            width: '100%', aspectRatio: '750/1050', objectFit: 'cover', display: 'block',
          }} />
          <CardFoil card={card} rarity={rar} animated skin={skinOfUrl(imgUrl)} werte={(bildHp != null || bildLv != null || bildKost != null) ? { hp: bildHp != null ? bildHp : undefined, lv: bildLv != null ? bildLv : undefined, lvHoch: bildLv != null ? true : undefined, kost: bildKost != null ? bildKost : undefined } : null} />
        </div>
      )}
      <div>
        <TTHeader card={card} name={displayName}
          level={bildLv != null ? card.level : (card._liveLevel != null ? card._liveLevel : card.level)} levelBonus={bildLv != null ? 0 : (card._stampBonus || 0)} basis={bildLv != null}
          baseChips={[baseHp != null && { label: 'Base HP', value: baseHp, color: TT_HP_COLOR }, baseAtk != null && { label: 'Base ATK', value: baseAtk, color: TT_ATK_COLOR }, baseCost != null && { label: 'Base Cost', value: baseCost, color: TT_COST_COLOR }].filter(Boolean)} />
        <div className="tt-body">
          {/* Werte: live (`_liveHp` / `_liveMaxHp` / `_liveAtk`, von BoardCard auf dem Brett gesetzt) vor den Kartenwerten. */}
          <TTStats
            hp={card._liveHp != null ? card._liveHp : card.hp}
            hpMax={card._liveMaxHp != null ? card._liveMaxHp : null}
            atk={card._liveAtk != null ? card._liveAtk : card.atk}
            cost={bildKost != null ? (card.costLabel ? bildKost + String(card.costLabel).replace(/^\d+/, '') : String(bildKost)) : cardCostText(card)}
            counters={card._liveCounters} />
          {/* Heroes zeigen KEINE Abilities im Tooltip (Als Vorgabe 12.10.): sie liegen sichtbar in den Ability-Zonen, und bei
              Ascended Heroes beschreiben die startingAbility-Felder den Ascension Bonus — der steht hier als ganzer Satz. */}
          {bonus && <TTCallout color={TT_ASCENDED_COLOR}>{bonus}</TTCallout>}
          <TTEffectBox card={card} text={effectText} aktiv={stufe} />
          {/* Handkarte mit aktuellen Werten: die Karte zeigt Stufe/Kosten wie sie jetzt sind (gruen = verringert, rot = erhoeht),
              dieser Tooltip die gedruckten — und sagt hier, woher die Abweichung kommt (`handNotes` aus BoardCard). */}
          {Array.isArray(card._handNotes) && card._handNotes.length > 0 && (
            <TTCallout color={card._handNotes[0].color} title="In your hand">
              {card._handNotes.map((n, i) => (
                <div key={i} style={{ color: n.color, fontSize: 13, lineHeight: 1.45, marginTop: i ? 5 : 0 }}>{n.text}</div>
              ))}
            </TTCallout>
          )}
          {/* Ascension-Orbs (Beato): welche Zauberschulen schon gesammelt sind. Steht im Karten-Tooltip statt in eigenen
              Orb-Tooltips — die Orbs auf der Karte nehmen den Zeiger nicht mehr an, ein Hover genau darauf ist also ein
              ganz normaler Hover der Karte. */}
          {Array.isArray(card._liveOrbs) && card._liveOrbs.length > 0 && (
            <TTCallout color={TT_ASCENDED_COLOR}
              title={card._liveOrbs.every(o => o.collected) ? 'All Spell Schools collected — ready to Ascend!' : 'Collect all Spell School orbs to Ascend'}>
              <div style={{ fontSize: 13, lineHeight: 1.55 }}>
                {card._liveOrbs.map(o => (
                  <div key={o.school} style={{ color: o.collected ? o.color : 'var(--text2)' }}>
                    {o.collected ? '●' : '○'} {o.school}{o.collected ? ' ✓' : ''}
                  </div>
                ))}
              </div>
            </TTCallout>
          )}
          {/* v981 (Als Vorgabe 12.9.): Wer traegt hier fremde Effekte mit? (Dangerous Knowledge, Initiation Ritual) */}
          {Array.isArray(card._copiedHeroes) && card._copiedHeroes.length > 0 && (
            <TTCallout color={TT_GOLD_NOTE} title="Also has the effects of:">{card._copiedHeroes.join(', ')}</TTCallout>
          )}
          {/* Inherited effects (Sparkfly Queen's gifts from sacrificed Sparkflies — und jede kuenftige Karte, die
              `_inheritedEffects` an ihrer Instanz fuehrt): alle aktuellen Effekte der Karte auf einen Blick, nicht nur die gedruckten. */}
          {Array.isArray(card._inheritedEffects) && card._inheritedEffects.length > 0 && (
            <TTCallout color={TT_GOLD_NOTE} title="Inherited Effects">
              {card._inheritedEffects.map((eff, i) => (
                <div key={i} style={{ fontSize: 13, marginTop: i === 0 ? 0 : 6, lineHeight: 1.45 }}>
                  <span style={{ color: TT_GOLD_NOTE, fontWeight: 600 }}>{eff.label}: </span>
                  <span style={{ whiteSpace: 'pre-wrap' }}>{eff.text}</span>
                </div>
              ))}
            </TTCallout>
          )}
          {children}
          {/* Genannte Tokens (Bild + Effekt) ganz unten — in jedem Menue und Modus (Als Vorgabe 20.10.) */}
          <TTTokenSektion card={card} />
          {/* Zweite Karte, die zugleich gilt (verwandelte Hulijing: oben die Kreatur, darunter der Held) */}
          {card._darunterKarte && !card._darunterOben && <TTZweiteKarte card={card._darunterKarte} titel={card._darunterTitel} />}
        </div>
      </div>
    </>
  );
}

/**
 * Hook for managing card tooltip state.
 * Wires window._boardTooltipSetter so BoardCard and CardMini
 * components can trigger tooltips automatically via hover/touch.
 *
 * Options:
 *   defaultSide      — 'left' | 'right' (default: 'right')
 *   hoverSelectors   — CSS selector string for safety-clear check
 *
 * Returns: { tooltipCard, tooltipSide, showTooltip, hideTooltip, setTooltipCard, setTooltipSide }
 */
// ═══════════════════════════════════════════════════════════════
//  useStickyHoverFlag — Hover-Zustand, der nicht haengenbleibt
//
//  Das naive Muster
//      const [hovered, setHovered] = useState(false);
//      <div onMouseEnter={() => setHovered(true)}
//           onMouseLeave={() => setHovered(false)}>
//  ist auf dem Spielbrett NICHT sicher. React setzt mouseenter/leave
//  ueber delegierte mouseover/mouseout um, und bei schnellen Maus-
//  bewegungen ueber viele kleine Karten geht ein mouseout verloren —
//  besonders, wenn der Hover selbst das Kind neu rendert (Karte
//  tauscht ihr Bild) und der Knoten unter dem Zeiger dabei ersetzt
//  wird. Der Zustand steht dann auf true, obwohl die Maus laengst weg
//  ist, und bleibt es bis zum naechsten Hover.
//
//  Al hat das am 16.8. an Biomancy-Tokens gemeldet („bleibt permanent,
//  bis man noch mal drueberhovert").
//
//  Gegenmittel ist dieselbe Bauform, die `useCardTooltip` schon
//  benutzt: ein billiger Nachkontroll-Takt. Solange der Zustand true
//  ist, wird alle HOVER_RECHECK_MS geprueft, ob das Element WIRKLICH
//  noch `:hover` traegt — die CSS-Pseudoklasse kommt vom Browser und
//  luegt nicht. Ist es das nicht mehr, faellt der Zustand zurueck.
//  Der Takt laeuft NUR, solange gehovert wird, kostet im Ruhezustand
//  also nichts.
//
//  Verwendung:
//      const ref = useRef(null);
//      const [hovered, hoverProps] = useStickyHoverFlag(ref);
//      <div ref={ref} {...hoverProps}> …
// ═══════════════════════════════════════════════════════════════

const HOVER_RECHECK_MS = 250;

function useStickyHoverFlag(ref) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return;
    const check = () => {
      const el = ref?.current;
      // Kein Element mehr im DOM (Karte hat das Brett verlassen) ODER
      // der Zeiger ist woanders → Zustand aufloesen.
      if (!el || !el.isConnected) { setHovered(false); return; }
      let stillOver = false;
      try { stillOver = el.matches(':hover'); } catch { stillOver = true; }
      if (!stillOver) setHovered(false);
    };
    const id = setInterval(check, HOVER_RECHECK_MS);
    return () => clearInterval(id);
  }, [hovered, ref]);

  const hoverProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    // Beim Ziehen gibt es kein zuverlaessiges mouseleave — der Zeiger
    // haengt an der Drag-Vorschau. Explizit mitnehmen.
    onDragStart: () => setHovered(false),
  };

  return [hovered, hoverProps, setHovered];
}

// v1373: letzte Mausposition fuer die Tooltip-Sicherung (useCardTooltip).
if (typeof window !== 'undefined' && !window._ppLetzteMausAn) {
  window._ppLetzteMausAn = true;
  window.addEventListener('mousemove', (e) => { window._ppLetzteMaus = { x: e.clientX, y: e.clientY }; }, { passive: true });
}

function useCardTooltip(opts) {
  const defaultSide = (opts && opts.defaultSide) || 'right';
  // Include .status-badge:hover and .buff-icon:hover so the 300ms safety-
  // clear below doesn't wipe the card preview while the cursor is over a
  // status badge or buff icon (both hang off the card's bounds and aren't
  // .board-card elements themselves).
  // v1443: `.bday-present-reveal-card` — Aufdeck-Karten (Zi, Birthday Present).
  const hoverSelectors = (opts && opts.hoverSelectors) || '.board-card:hover, .card-mini:hover, .pz-search-card:hover, .pz-hand-card:hover, .status-badge:hover, .buff-icon:hover, .bday-present-reveal-card:hover';
  const [tooltipCard, setTooltipCard] = useState(null);
  const [tooltipSide, setTooltipSide] = useState(defaultSide);

  // Wire global setter so BoardCard / CardMini components trigger this tooltip
  useEffect(() => {
    window._boardTooltipSetter = (card) => {
      // Per Touch geoeffnet → festhalten: Verlassen-Ereignisse (Maus-Emulation) schliessen ihn nicht, nur `_ppTipSchliessen`.
      if (!card && window._isTouchDevice && window._ppTipTouch && !window._ppTipForce) return;
      if (card && window._isTouchDevice && performance.now() - (window._ppTouchAt || 0) < 900) window._ppTipTouch = true;
      if (!card) window._ppTipTouch = false;
      setTooltipCard(card || null);
      if (card) setTooltipSide(defaultSide); // BoardCard hover → always use defaultSide
    };
    return () => { window._boardTooltipSetter = null; window._ppTipTouch = false; };
  }, [defaultSide]);

  // Touch: sync with global tap-tooltip state
  useEffect(() => {
    if (!window._isTouchDevice) return;
    const sync = (activeCard) => { if (!activeCard && !window._ppTipTouch) setTooltipCard(null); };
    if (window._tapTooltipSetters) window._tapTooltipSetters.add(sync);
    return () => { if (window._tapTooltipSetters) window._tapTooltipSetters.delete(sync); };
  }, []);

  // Safety: clear tooltip when the hover source element disappears
  //
  // ★ v1280: `.pp-hover-durch` zaehlt mit. Beim Hovern DURCH einen
  // Dialog-Schleier (v1270) liegt der echte CSS-`:hover` auf dem
  // Schleier, nie auf der Karte — ohne diese Marke raeumte die Sicherung
  // jeden so gezeigten Tooltip nach spaetestens 300 ms wieder ab
  // (Befund: Infiltration-Overlay). Die Marke setzt und entfernt der
  // Hook `useHoverDurchSchleier` in app-board.jsx.
  useEffect(() => {
    if (!tooltipCard || window._isTouchDevice) return;
    // ★ v1373 (Als Befund: „ein aufploppendes Reaction-Window entfernt den
    // Hover-Tooltip und unterbricht das Lesen"). Taucht ein Fenster auf,
    // rendert React Teile des Bretts neu — der Browser setzt `:hover` erst
    // bei der naechsten Mausbewegung wieder, und die Sicherung raeumte den
    // Tooltip nach 300 ms ab, obwohl der Zeiger noch auf der Karte stand.
    // Zweiter Blick deshalb ueber die letzte Mausposition: liegt dort
    // (auch unter einem Fenster) noch eine hoverbare Karte, bleibt er.
    const basisSelektor = hoverSelectors.replace(/:hover/g, '');
    const check = () => {
      if (document.querySelector(`${hoverSelectors}, .pp-hover-durch`)) return;
      const pos = window._ppLetzteMaus;
      if (pos) {
        try {
          const unterZeiger = document.elementsFromPoint(pos.x, pos.y) || [];
          if (unterZeiger.some(el => el.matches?.(basisSelektor) || el.closest?.(basisSelektor))) return;
          if (_tbHighlightTipp(pos.x, pos.y)) return;   // Zeiger auf dem Highlight einer Textbox (ragt über die echte Karte hinaus)
        } catch { /* weiter: abraeumen */ }
      }
      setTooltipCard(null);
    };
    const id = setInterval(check, 300);
    return () => clearInterval(id);
  }, [tooltipCard, hoverSelectors]);

  // (Wheel-scroll redirect for tooltips lives in App() in app.jsx —
  // always-on so it covers every screen uniformly. Used to be here
  // gated on `tooltipCard`, but the deck builder doesn't use this
  // hook so it never fired there. The App-level handler covers all
  // tooltip variants in one place.)

  const showTooltip = useCallback((card, side) => {
    setTooltipCard(card || null);
    if (side) setTooltipSide(side);
  }, []);
  const hideTooltip = useCallback(() => setTooltipCard(null), []);

  return { tooltipCard, tooltipSide, setTooltipSide, showTooltip, hideTooltip, setTooltipCard };
}

// ═══════════════════════════════════════════════════════════════
//  TEXTBOX — Generic dialogue box with typewriter effect
//  Supports **bold** and *italic* markdown in text.
//  Usage: showTextBox({ speaker: '/MoniaBot.png', speakerName: 'Monia Bot', text: 'Hello!', onDismiss: () => {} })
//         showTextBox(null)  to hide
// ═══════════════════════════════════════════════════════════════

// Parse inline **bold**, *italic*, and {color:text} into segments
function parseInlineMarkdown(raw) {
  const segments = [];
  let i = 0;
  let bold = false, italic = false, color = null;
  let buf = '';
  const flush = () => { if (buf) { segments.push({ text: buf, bold, italic, color }); buf = ''; } };
  while (i < raw.length) {
    if (raw[i] === '{' && !color) {
      const close = raw.indexOf(':', i + 1);
      if (close > i + 1) {
        flush();
        color = raw.slice(i + 1, close);
        i = close + 1;
        continue;
      }
    }
    if (raw[i] === '}' && color) {
      flush(); color = null; i++; continue;
    }
    if (raw[i] === '*' && raw[i + 1] === '*') {
      flush(); bold = !bold; i += 2;
    } else if (raw[i] === '*') {
      flush(); italic = !italic; i += 1;
    } else {
      buf += raw[i]; i++;
    }
  }
  flush();
  const plainText = segments.map(s => s.text).join('');
  return { segments, plainText };
}

// Split a string into React-renderable chunks that wrap every "~" in a
// span with the `textbox-tilde` class — see CSS for the visual nudge.
// Non-tilde characters pass through as plain strings so React keeps the
// text continuous. Returns a string (no tildes present) or an array.
function wrapTildes(text, keyPrefix) {
  if (typeof text !== 'string' || !text.includes('~')) return text;
  const parts = [];
  let buf = '';
  let idx = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '~') {
      if (buf) { parts.push(buf); buf = ''; }
      parts.push(React.createElement('span', { key: `${keyPrefix}-t${idx++}`, className: 'textbox-tilde' }, '~'));
    } else {
      buf += text[i];
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

// Render segments up to charCount visible characters
function renderMarkdownSlice(segments, charCount) {
  const els = [];
  let remaining = charCount;
  for (let i = 0; i < segments.length && remaining > 0; i++) {
    const seg = segments[i];
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    const style = seg.color ? { color: seg.color } : undefined;
    const content = wrapTildes(slice, `s${i}`);
    let el;
    if (seg.bold && seg.italic) el = <strong key={i} style={style}><em>{content}</em></strong>;
    else if (seg.bold) el = <strong key={i} style={style}>{content}</strong>;
    else if (seg.italic) el = <em key={i} style={style}>{content}</em>;
    else if (style) el = <span key={i} style={style}>{content}</span>;
    else el = <span key={i}>{content}</span>;
    els.push(el);
  }
  return els;
}

// Wrap each character in a shake span for erratic text animation.
// Note: tilde nudging is handled UPSTREAM by `renderMarkdownSlice` via
// the `textbox-tilde` wrapper span — shake then recurses into that
// wrapper's '~' string child, producing <tilde-wrapper><shake>~</shake>
// </tilde-wrapper>. The outer transform and the inner animated `top`
// compose cleanly (different CSS properties).
function applyShake(node, counterRef) {
  if (!counterRef) counterRef = { i: 0 };
  if (typeof node === 'string') {
    return [...node].map((ch) => {
      const ci = counterRef.i++;
      if (ch === '\n') return React.createElement('br', { key: ci });
      return React.createElement('span', { key: ci, className: 'textbox-shake-char', style: { animationDelay: (ci * 0.073 % 0.4) + 's' } }, ch);
    });
  }
  if (Array.isArray(node)) {
    return node.map((child) => applyShake(child, counterRef));
  }
  if (React.isValidElement(node)) {
    const newChildren = applyShake(node.props.children, counterRef);
    return React.cloneElement(node, { key: node.key }, newChildren);
  }
  return node;
}

let _textBoxSetter = null;

function showTextBox(opts) {
  if (_textBoxSetter) _textBoxSetter(opts || null);
}


// ── Antonia-Praesenz (Tutorial-Musik) ───────────────────────────────
// Antonia betritt und verlaesst die Tutorial-Buehne ueber die
// Textbox-Regie (`enterRight` / `exitRight`). Ihre Anwesenheit soll das
// Tutorial-Thema umschalten, und zwar UEBER die einzelne Textbox HINAUS:
// `rightVisible` wird bei jeder neuen Sequenz zurueckgesetzt, sie bleibt
// aber szenisch anwesend, bis sie ausdruecklich abgeht. Deshalb ein
// eigener, sequenzuebergreifender Zustand mit Mini-Abo, damit die
// BGM-Effekte in app-screens darauf reagieren koennen.
let _antoniaPresent = false;
const _antoniaSubs = new Set();
function setAntoniaPresent(v) {
  const val = !!v;
  if (_antoniaPresent === val) return;
  _antoniaPresent = val;
  for (const fn of _antoniaSubs) { try { fn(val); } catch {} }
}
function isAntoniaPresent() { return _antoniaPresent; }
function useAntoniaPresent() {
  const [present, setPresent] = useState(_antoniaPresent);
  useEffect(() => {
    _antoniaSubs.add(setPresent);
    setPresent(_antoniaPresent);
    return () => { _antoniaSubs.delete(setPresent); };
  }, []);
  return present;
}
/** Portraet-Pfad, an dem wir Antonia erkennen. */
const ANTONIA_PORTRAIT = '/Antonia.png';

/**
 * Steht Antonia in diesem Tutorial von der ERSTEN Sekunde an auf der
 * Buehne?
 *
 * Sie kommt in zwei Rollen vor, und ich hatte beim ersten Anlauf nur
 * eine gesehen:
 *   • RECHTE Rolle (Tutorial 3 und 5): tritt per `enterRight` auf und
 *     geht per `exitRight` — `rightVisible` startet auf false.
 *   • LINKE Rolle (Tutorial 6 und 7): `opts.speaker` ist ihr Portraet,
 *     sie ist die einzige Sprecherin, dauerhaft und ohne Auftritt —
 *     `leftVisible` startet auf true.
 * Fuer die linke Rolle gibt es also gar kein Ereignis, an dem man den
 * Musikwechsel aufhaengen koennte; die Praesenz muss beim Start des
 * Tutorials aus dem Skript gelesen werden.
 */
function tutorialStartsWithAntonia(num) {
  const script = TUTORIAL_SCRIPTS[num];
  return !!script && script.opts?.speaker === ANTONIA_PORTRAIT;
}

// ── Tutorial-Gegner (Als Vorgabe 26.9.) ─────────────────────────────
// Der CPU-Gegner im Tutorial heisst serverseitig schlicht "CPU" und hat
// keinen Avatar. Angezeigt wird stattdessen immer Monia Bot ODER Antonia:
//   • Monia Bot, solange Antonia nicht die Position LINKS der Textbox
//     eingenommen hat — auch wenn Antonia rechts auftritt und redet,
//   • Antonia, sobald sie dort steht (T5-Epilog: im Augenblick des Tackles,
//     das Monia verdraengt; ab T6 steht sie von Anfang an links).
// Wie `_antoniaPresent` ein sequenzuebergreifender Zustand
// mit Mini-Abo, weil Textbox (app-shared) und Brett (app-board) ihn
// getrennt lesen und schreiben.
// Beide tragen die Gegnerfarbe (`NICHT_MENSCH_FARBE` im Server, #f03232):
// die Textbox soll in der Farbe der Gegnerseite stehen, nicht in Cyan.
const TUTORIAL_GEGNER = {
  monia:   { key: 'monia',   name: 'Monia Bot', avatar: '/MoniaBot.png', color: '#f03232' },
  antonia: { key: 'antonia', name: 'Antonia',   avatar: ANTONIA_PORTRAIT, color: '#f03232' },
};
const MONIA_PORTRAIT = '/MoniaBot.png';

/** Wer spricht diese Seite? 'monia' | 'antonia' | null. Seite links oder
 *  rechts bestimmt das Portraet; ohne erkennbares Portraet entscheidet
 *  der Sprechername („Jetpack Raccoon" ist Antonia vor ihrer Enthuellung). */
function tutorialSprecherDerSeite(opts, page) {
  const rechts = (page?.side || 'left') === 'right';
  const portraet = (!rechts && page?.portrait) || (rechts ? opts?.rightSpeaker : (opts?.speaker || MONIA_PORTRAIT));
  if (portraet === ANTONIA_PORTRAIT) return 'antonia';
  if (portraet === MONIA_PORTRAIT) return 'monia';
  const name = String(page?.speakerName || (rechts ? opts?.rightSpeakerName : opts?.speakerName) || '');
  if (/antonia|raccoon/i.test(name)) return 'antonia';
  if (/monia/i.test(name)) return 'monia';
  return null;
}

/** Wer ist beim Start eines Durchgangs der Gegner? Antonia nur, wenn sie
 *  von Anfang an LINKS steht (`opts.speaker`), sonst Monia Bot. */
function tutorialErsterSprecher(num) {
  const links = (TUTORIAL_SCRIPTS[num]?.opts || {}).speaker;
  return links === ANTONIA_PORTRAIT ? 'antonia' : 'monia';
}

let _tutorialGegner = null;
const _tutorialGegnerSubs = new Set();
function setTutorialGegner(key) {
  const val = key && TUTORIAL_GEGNER[key] ? key : null;
  if (_tutorialGegner === val) return;
  _tutorialGegner = val;
  for (const fn of _tutorialGegnerSubs) { try { fn(val); } catch {} }
}
/** Anzeige-Daten des Tutorial-Gegners ({ name, avatar, color }) oder null. */
function useTutorialGegner() {
  const [key, setKey] = useState(_tutorialGegner);
  useEffect(() => {
    _tutorialGegnerSubs.add(setKey);
    setKey(_tutorialGegner);
    return () => { _tutorialGegnerSubs.delete(setKey); };
  }, []);
  return key ? TUTORIAL_GEGNER[key] : null;
}

// ── Tutorial: Helden-Figuren erst nach dem Gespraech ────────────────
// Solange im Tutorial die Einleitung laeuft, stehen die animierten
// Helden-Figuren (`HeroIdleSprite`) noch nicht auf den Karten. Sobald
// der Text durch ist, werden sie eingeblendet und steigen mit ihrer
// normalen Auftritts-Animation aus den Karten auf.
// Gesperrt wird VOR dem Brettaufbau (`startTutorialAttempt` in
// app-screens), damit die Figuren nicht einen Augenblick aufblitzen;
// freigegeben wird, wenn die letzte Seite der Einleitung geschlossen
// wird (Textbox), beim Verlassen und bei einem Fehler. Wie
// `_tutorialGegner` ein Mini-Abo, weil Textbox (app-shared), Ablauf
// (app-screens) und Brett (app-board) den Zustand getrennt lesen und
// schreiben.
let _tutorialFigurenGesperrt = false;
const _tutorialFigurenSubs = new Set();
function setTutorialFigurenGesperrt(v) {
  const val = !!v;
  if (_tutorialFigurenGesperrt === val) return;
  _tutorialFigurenGesperrt = val;
  for (const fn of _tutorialFigurenSubs) { try { fn(val); } catch {} }
}
function useTutorialFigurenGesperrt() {
  const [gesperrt, setGesperrt] = useState(_tutorialFigurenGesperrt);
  useEffect(() => {
    _tutorialFigurenSubs.add(setGesperrt);
    setGesperrt(_tutorialFigurenGesperrt);
    return () => { _tutorialFigurenSubs.delete(setGesperrt); };
  }, []);
  return gesperrt;
}

// ── Sprecherfarben der Textbox ──────────────────────────────────────
// Rahmen, Namensschild und Portraetrahmen der Textbox tragen die Farbe
// des Sprechers. Vorrang: `nameColor` der Seite (Tutorial-Skripte),
// dann `speakerColor` / `rightSpeakerColor` aus den Optionen (fuer die
// Kampagne), dann die bekannten Portraets, sonst die Akzentfarbe.
const TEXTBOX_PORTRAET_FARBEN = {
  [MONIA_PORTRAIT]: TUTORIAL_GEGNER.monia.color,
  [ANTONIA_PORTRAIT]: TUTORIAL_GEGNER.antonia.color,
};


/**
 * Misst ein Highlight-Ziel so, dass es SPAETER exakt wie das Original
 * projiziert werden kann.
 *
 * Das Problem: das Kampffeld liegt auf einer perspektivisch gekippten
 * Ebene (`.board-plane` mit rotateX + scale, `perspective` auf
 * `.board-plane-clip`). `getBoundingClientRect()` liefert dort die
 * ACHSENPARALLELE HUELLE des projizierten Vierecks — also eine zu grosse
 * Kiste, und der flach hineingestreckte Klon steht aufrecht, waehrend die
 * echte Karte schraeg liegt. Genau das hat Al gesehen: Highlights liegen
 * nicht auf den Karten und haben nicht ihre Form.
 *
 * Die Loesung misst das Ziel in EBENEN-LOKALEN Koordinaten (Transform
 * kurz abgeschaltet, wie es der Board-Scaler mit seinen Flat-Fenstern
 * ohnehin routinemaessig tut) und gibt zusaetzlich die Transform-Daten
 * der Ebene zurueck. Der Renderer baut daraus dieselbe Projektionskette
 * nach — das Highlight erbt Neigung, Skalierung und Fluchtpunkt.
 *
 * Ziele AUSSERHALB der Ebene (Handkarten, Buttons, Menues) haben keine
 * Projektion; fuer sie bleibt es beim einfachen Bildschirm-Rechteck —
 * AUSSER das Element ist selbst gedreht (Handkarten im Faecher, siehe
 * `highlightZiel`). Dann gilt dasselbe wie oben im Kleinen: die Huelle
 * waere zu gross und stuende gerade. Gemessen wird deshalb die
 * Layout-Groesse, und Drehung samt Skalierung reisen mit.
 */
const TB_FLAT_CLASS = 'tb-flat-probe';

/**
 * Welches Element ein Highlight wirklich nachzeichnet.
 *
 * Handkarten werden per `.hand-slot` (bzw. `.creation-slot`) adressiert
 * — dort haengen `data-card-name` und `data-hand-idx`. Der PLATZ ist
 * aber nicht die Karte: seit dem Handfaecher (v1233/v1242) ist er
 * schmaler als seine Karte (die Nachbarn ueberlappen), um den Bogen
 * verschoben und traegt Plakette & Co. Sichtbar ist die `.board-card`
 * darin, und nur die hat Groesse und Neigung der echten Karte. Der
 * Klon des Platzes landete ausserdem ausserhalb von `.game-hand`, wo
 * die Handkarten-Groesse (`--hand-card-w/h`) nicht greift — heraus kam
 * eine geschrumpfte Brettkarte links oben in einem zu schmalen Kasten
 * (Als Befund 26.9., Tutorial 1, Seite 3). */
function highlightZiel(el) {
  if (el.matches && el.matches('.hand-slot, .creation-slot')) {
    const karte = el.querySelector(':scope > .board-card');
    if (karte) return karte;
  }
  return el;
}

/** Eigene Drehung eines Elements in Grad: `rotate` (Faecherwinkel) plus
 *  der Drehanteil von `transform` (Zieh-Neigung, `.flipped`). */
function eigeneDrehung(el) {
  const cs = getComputedStyle(el);
  let grad = 0;
  const rot = cs.rotate;
  if (rot && rot !== 'none') {
    // Nur die z-Drehung kommt vor; "12deg" bzw. "z 12deg".
    const m = /(-?[\d.]+)deg/.exec(rot);
    if (m) grad += parseFloat(m[1]);
  }
  const tf = cs.transform;
  if (tf && tf !== 'none') {
    const m = /matrix\(([^)]+)\)/.exec(tf);
    if (m) {
      const [a, b] = m[1].split(',').map(parseFloat);
      grad += Math.atan2(b, a) * 180 / Math.PI;
    }
  }
  return grad;
}

function measureHighlight(el) {
  const plane = el.closest && (el.closest('.board-plane') || el.closest('.pz-board-plane'));
  const clip = plane && plane.parentElement;
  if (!plane || !clip) {
    const r = el.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    const grad = w && h ? eigeneDrehung(el) : 0;
    if (!w || !h || Math.abs(grad) < 0.05) {
      return { flat: true, rect: { left: r.left, top: r.top, width: r.width, height: r.height } };
    }
    // Gedrehtes Element: die Mitte der Huelle IST die Kartenmitte (egal
    // um welchen Punkt gedreht wurde), die Groesse kommt aus dem Layout.
    // Eine zusaetzliche Skalierung (Hover-Zoom) steckt im Verhaeltnis von
    // Huelle zu gedrehter Layout-Box.
    const rad = grad * Math.PI / 180;
    const huelle = w * Math.abs(Math.cos(rad)) + h * Math.abs(Math.sin(rad));
    const skala = huelle > 0 ? r.width / huelle : 1;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return {
      flat: true,
      rect: { left: cx - w / 2, top: cy - h / 2, width: w, height: h },
      drehung: grad,
      skala,
    };
  }
  // Transform kurz aus -> beide Rects sind jetzt Layout-Koordinaten.
  clip.classList.add(TB_FLAT_CLASS);
  let cr = clip.getBoundingClientRect();
  let pr = plane.getBoundingClientRect();
  let er = el.getBoundingClientRect();
  clip.classList.remove(TB_FLAT_CLASS);
  // Tutorial-Zoom (Desktop, `.tut-zoom` am Brettkasten): Clip, Ebene und Ziel sind um `kz` skaliert gemessen. Die Kette wird in Layoutmassen nachgebaut und als Ganzes um `kz`
  // vergroessert (Ursprung links oben) — wie die echte Ebene unter der Zoom-Transformation.
  let kz = 1;
  { const bcz = clip.parentElement; if (bcz && bcz.classList && bcz.classList.contains('tut-zoom') && clip.offsetWidth > 0) { const q = cr.width / clip.offsetWidth; if (Number.isFinite(q) && q > 0.2) kz = q; } }
  if (kz !== 1) {
    const N = (b) => ({ left: b.left, top: b.top, width: b.width / kz, height: b.height / kz });
    const cr0 = cr, pr0 = pr, er0 = er;
    cr = { left: cr0.left, top: cr0.top, width: cr0.width / kz, height: cr0.height / kz };
    pr = { left: cr0.left + (pr0.left - cr0.left) / kz, top: cr0.top + (pr0.top - cr0.top) / kz, width: pr0.width / kz, height: pr0.height / kz };
    er = { left: cr0.left + (er0.left - cr0.left) / kz, top: cr0.top + (er0.top - cr0.top) / kz, width: er0.width / kz, height: er0.height / kz };
    void N;
  }
  // ★ Hovert der Zeiger gerade ueber der Zone, ist sie hochgezoomt (`scale`,
  // `--board-hover-scale`, mit Uebergang) — das Highlight bekam diese Hover-
  // Groesse, das geklonte Kartenbild aber blieb in Ruhegroesse: der Rahmen
  // sass zu gross um die Karte (Als Befund: „Hovere ich ueber eine Karte,
  // waehrend deren Highlight initiiert wird, gibt das einen grafischen
  // Glitch"). Zurueckgerechnet auf die Ruhegroesse (um die Mitte, wie
  // `scale` wirkt) — auch mitten im Uebergang stimmt es, denn die Rechnung
  // nimmt den aktuellen Wert.
  {
    const sk = parseFloat(getComputedStyle(el).scale);
    if (Number.isFinite(sk) && sk > 0 && Math.abs(sk - 1) > 0.001) {
      const w = er.width / sk, h = er.height / sk;
      er = { left: er.left + (er.width - w) / 2, top: er.top + (er.height - h) / 2, width: w, height: h };
    }
  }

  const cs = getComputedStyle(plane);
  const clipCs = getComputedStyle(clip);
  // Die Kette wird EXAKT nachgebaut: clip (perspective) > plane
  // (transform) > Element. Entscheidend ist, dass das aeussere Fenster auf
  // der CLIP-Box sitzt und nicht auf der Ebenen-Box: `perspective-origin`
  // loest gegen die Clip-Box auf, und die Ebene sitzt darin um das
  // Overhang-Padding eingerueckt. Auf die Ebenen-Box gelegt wandert der
  // Fluchtpunkt um genau dieses Padding — das Highlight bekam dadurch eine
  // andere Projektion als die Karte darunter.
  return {
    flat: false,
    kz,
    clip: { left: cr.left, top: cr.top, width: cr.width, height: cr.height },
    plane: { left: pr.left - cr.left, top: pr.top - cr.top, width: pr.width, height: pr.height },
    local: { left: er.left - pr.left, top: er.top - pr.top, width: er.width, height: er.height },
    transform: cs.transform,
    transformOrigin: cs.transformOrigin,
    perspective: clipCs.perspective,
    perspectiveOrigin: clipCs.perspectiveOrigin,
  };
}

// Tackle-Szene (s. TextBox): Flugzeit bis zum Einschlag und Vorlauf, nach dem
// der Text der Seite zu tippen beginnt.
const TACKLE_FLUG_MS = 700;
const TACKLE_VORLAUF_MS = 1300;

// ★ Tipp auf eine KARTE waehrend einer Textbox (Mobil): zeigt ihren Tooltip und blaettert die Textbox NICHT weiter. Die Karten legen ihre
// Tooltip-Daten am Element ab (`el._ppTip`, app-board.jsx: BoardCard und aufgedeckte Gegnerhandkarten). Die gesperrten Brettbereiche der
// Tutorials schlucken die Beruehrung (touchstart/touchend, preventDefault) — der Tooltip wird deshalb hier gesetzt, nicht von der Karte.
// Gilt nur fuer Beruehrungen; Mausklicks blaettern wie bisher (am Desktop gibt es den Hover-Tooltip).
const _tbKarte = { tip: null, x: 0, y: 0 };
// ★ Hover (Desktop) und Tipp (Handy) auf das HIGHLIGHT selbst: der Klon nimmt keine Zeigerereignisse an (Klicks und das Mitwachsen der Handkarte gehören dem Original darunter), ist bei Handkarten
// aber rund 50 % größer als das Original — auf dem überstehenden Teil kam kein Tooltip (Spielgestalter 22.12.2026). Die TextBox legt hier ab, welcher Klon welche Karte zeigt; gefragt wird nach der Lage.
const _tbHl = { liste: [], x: -1, y: -1 };
if (typeof window !== 'undefined') window.addEventListener('mousemove', (e) => { _tbHl.x = e.clientX; _tbHl.y = e.clientY; }, { capture: true, passive: true });
function _tbZielTipp(ziel) {
  if (!ziel || !ziel.isConnected) return null;
  if (ziel._ppTip) return ziel._ppTip;
  if (ziel.querySelectorAll('.board-zone').length > 1) return null;   // ganze Reihe/Seite: gleich groß wie das Original, dort greift der gewöhnliche Hover
  for (const k of ziel.querySelectorAll('.board-card')) if (k._ppTip) return k._ppTip;
  return null;
}
/** Tooltip-Daten der gehighlighteten Karte an dieser Bildschirmstelle (oberster Klon zuerst) oder null. */
function _tbHighlightTipp(x, y) {
  let best = null, bz = -Infinity;
  for (const h of _tbHl.liste) {
    const el = document.querySelector(`.textbox-overlay [data-tb-hl-nr="${h.nr}"]`);
    if (!el) continue;
    const q = el.getBoundingClientRect();
    if (x < q.left || x > q.right || y < q.top || y > q.bottom || h.z < bz) continue;
    const tip = _tbZielTipp(h.ziel);
    if (tip) { best = tip; bz = h.z; }
  }
  return best;
}
function _tbKartenTipp(t) {
  const k = t && t.closest && t.closest('.board-card, .hand-slot, .hand-card');
  if (!k) return null;
  const el = k.matches('.hand-slot') ? k.querySelector(':scope > .board-card') : k;
  return (el && el._ppTip) || null;
}
function _tbKarteHinweisWeg() {
  if (window._tbTipAn) { window._tbTipAn = false; if (window._boardTooltipSetter) window._boardTooltipSetter(null); }
}
/** true = die Beruehrung gehoert einer Karte (kein Weiterblaettern). */
function tbKartenTippEreignis(e) {
  if (e.type === 'touchstart') {
    const t = e.touches && e.touches[0];
    const aufBox = !!(e.target && e.target.closest && e.target.closest('.textbox'));
    const tip = (t && !aufBox && _tbHighlightTipp(t.clientX, t.clientY)) || _tbKartenTipp(e.target);
    if (!tip) { _tbKarte.tip = null; return false; }
    _tbKarte.tip = tip; _tbKarte.x = t ? t.clientX : 0; _tbKarte.y = t ? t.clientY : 0;
    window._ppTbTouchAt = Date.now();
    return true;
  }
  if (e.type === 'touchend') {
    const tip = _tbKarte.tip;
    if (!tip) return false;
    _tbKarte.tip = null;
    const t = e.changedTouches && e.changedTouches[0];
    if (t && Math.abs(t.clientX - _tbKarte.x) + Math.abs(t.clientY - _tbKarte.y) > 12) return true;   // Wisch: nichts zeigen
    if (window._boardTooltipSetter) { window._boardTooltipSetter(tip); window._tbTipAn = true; }
    return true;
  }
  return false;
}

function TextBox() {
  const [opts, setOpts] = useState(null);
  const [pages, setPages] = useState([]);
  const [pageIdx, setPageIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [done, setDone] = useState(false);
  const [highlightRects, setHighlightRects] = useState([]);
  const [rightVisible, setRightVisible] = useState(false);
  const [rightExiting, setRightExiting] = useState(false);
  // Left portrait visibility mirrors the right-side machinery so a
  // tutorial can have its left speaker "exit stage left" mid- or
  // post-dialog. Default: visible (old behavior for every existing
  // tutorial with a left speaker).
  const [leftVisible, setLeftVisible] = useState(true);
  const [leftExiting, setLeftExiting] = useState(false);
  const [fading, setFading] = useState(false);
  // Tackle-Szene (Tutorial 5, Epilog): `tackleAus` wird im Augenblick des
  // Einschlags wahr — erst dann tauscht das linke Portraet auf Antonia.
  // `vorlaufRef` sperrt das Weiterklicken, solange die Szene laeuft.
  const [tackleAus, setTackleAus] = useState(false);
  const vorlaufRef = useRef(false);
  const timerRef = useRef(null);
  const parsedRef = useRef({ segments: [], plainText: '' });
  const bodyRef = useRef(null);
  const sizerRef = useRef(null);
  const onShowFiredRef = useRef(new Set());

  useEffect(() => { _textBoxSetter = setOpts; return () => { _textBoxSetter = null; }; }, []);

  const splitSentences = useCallback((text) => {
    const parts = [];
    const re = /[^.!?]*[.!?]+[\s]?|[^.!?]+$/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m[0].trim()) parts.push(m[0]);
    }
    return parts.length ? parts : [text];
  }, []);

  useLayoutEffect(() => {
    if (!opts) { setPages([]); setPageIdx(0); setCharCount(0); setDone(false); setHighlightRects([]); setRightVisible(false); setRightExiting(false); setLeftVisible(true); setLeftExiting(false); setFading(false); setTackleAus(false); onShowFiredRef.current = new Set(); return; }

    // Linke Dauer-Rolle: sie steht ab der ersten Seite da, es gibt kein
    // `enterLeft`, an dem man haengen koennte.
    if (opts.speaker === ANTONIA_PORTRAIT) setAntoniaPresent(true);

    if (opts.pages && Array.isArray(opts.pages)) {
      setPages(window.ppTx ? opts.pages.map(pg => typeof pg === 'string' ? window.ppTx(pg) : (pg && typeof pg.text === 'string' ? { ...pg, text: window.ppTx(pg.text) } : pg)) : opts.pages);   // Sprachumschaltung
      setPageIdx(0);
      onShowFiredRef.current = new Set();
      return;
    }

    const text = (window.ppTx ? window.ppTx(opts.text || '') : (opts.text || '')).trim();   // Sprachumschaltung (data/i18n)
    if (!text) { setPages([]); return; }
    const body = bodyRef.current;
    if (!body) { setPages([{ text }]); return; }
    const measure = document.createElement('span');
    measure.className = 'textbox-text';
    measure.style.cssText = 'visibility:hidden;pointer-events:none;';
    body.appendChild(measure);
    const maxH = body.clientHeight;
    const paragraphs = text.split('\n').map(p => p.trim()).filter(Boolean);
    const result = [];
    for (const para of paragraphs) {
      const sentences = splitSentences(para);
      let current = '';
      for (let i = 0; i < sentences.length; i++) {
        const candidate = current ? current + sentences[i] : sentences[i];
        measure.textContent = candidate.replace(/\*+/g, '').replace(/\{[^:}]+:/g, '').replace(/\}/g, '');
        if (measure.scrollHeight > maxH && current) {
          result.push({ text: current.trim() });
          current = sentences[i];
        } else {
          current = candidate;
        }
      }
      if (current.trim()) result.push({ text: current.trim() });
    }
    body.removeChild(measure);
    setPages(result.length ? result : [{ text }]);
    setPageIdx(0);
    onShowFiredRef.current = new Set();
  }, [opts, splitSentences]);

  // Start typewriter + handle per-page events
  useEffect(() => {
    clearInterval(timerRef.current);
    if (!pages.length) { setCharCount(0); setDone(false); return; }
    const page = pages[pageIdx];
    const raw = (typeof page === 'string' ? page : page?.text) || '';
    const parsed = parseInlineMarkdown(raw);
    parsedRef.current = parsed;
    setCharCount(0);
    setDone(false);

    // Per-page events
    if (page?.enterRight) {
      setRightVisible(true);
      // Nur wenn die rechte Rolle wirklich Antonia ist — die Mechanik
      // selbst ist generisch und wird auch von anderen Sprechern genutzt.
      if (opts?.rightSpeaker === ANTONIA_PORTRAIT) setAntoniaPresent(true);
    }
    if (page?.enterLeft) setLeftVisible(true);
    if (page?.onShow && !onShowFiredRef.current.has(pageIdx)) {
      onShowFiredRef.current.add(pageIdx);
      page.onShow();
    }

    const len = parsed.plainText.length;
    // ★ Als Vorgabe 8.10.: „etwa doppelt so schnell" — 12 statt 25 ms je
    // Zeichen. Nach der VERSTRICHENEN Zeit gezaehlt statt nach Takten: hakt
    // der Browser kurz (Brettaufbau, Animationen), holt der Text auf, statt
    // jeden verpassten Takt als Pause stehen zu lassen.
    const speed = (opts && opts.speed) || 12;
    const tippen = () => {
      vorlaufRef.current = false;
      const t0 = performance.now();
      timerRef.current = setInterval(() => {
        const n = Math.floor((performance.now() - t0) / speed) + 1;
        if (n >= len) { setCharCount(len); setDone(true); clearInterval(timerRef.current); }
        else setCharCount(n);
      }, Math.min(speed, 16));
    };
    // Seiten mit Tackle-Szene tippen erst, wenn die Szene gelaufen ist.
    let vorT = null;
    setTackleAus(false);
    if (page?.tackle) { vorlaufRef.current = true; vorT = setTimeout(tippen, TACKLE_VORLAUF_MS); }
    else tippen();
    return () => { clearInterval(timerRef.current); if (vorT) clearTimeout(vorT); vorlaufRef.current = false; };
  }, [pages, pageIdx]);

  // Seiten mit Tackle-Szene: Antonias Musik schon vorher dekodieren (siehe `ppBgmVorwaermen`), nicht erst im Augenblick ihres Auftritts.
  useEffect(() => {
    if (!pages.some(p => p && p.tackle) || !window.ppBgmVorwaermen) return undefined;
    const t = setTimeout(() => window.ppBgmVorwaermen('tutorialAntonia'), 800);
    return () => clearTimeout(t);
  }, [pages]);

  // ── Tackle-Szene (Tutorial 5, Epilog) ────────────────────────────
  // „Antonia fliegt von rechts ueber die Textbox, rammt Monia Bot und wirft
  // sie aus dem Bild; Antonia steht danach links, wo Monia stand."
  // Die Flieger sind feste Elemente im Overlay (nicht in der Textbox, die
  // abschneidet) und laufen per Web Animations API: Antonia 650 ms von
  // ausserhalb des Bildschirms auf das linke Portraet, beim Einschlag fliegt
  // Monias Portraetrahmen drehend aus dem Bild, die Box wackelt, ein Blitz
  // leuchtet — und das Portraet in der Box wird Antonia.
  useEffect(() => {
    const page = pages[pageIdx];
    if (!page?.tackle) return undefined;
    const overlay = document.querySelector('.textbox-overlay');
    const frame = document.querySelector('.textbox-portrait-left .textbox-portrait-frame');
    const box = document.querySelector('.textbox');
    if (!overlay || !frame) { setTackleAus(true); return undefined; }
    // Antonia betritt die Buehne: die Musik wechselt.
    setAntoniaPresent(true);
    const r = frame.getBoundingClientRect();
    const angelegt = [];
    const timers = [];
    const fest = (el, extra) => {
      Object.assign(el.style, { position: 'fixed', left: '0px', top: '0px', pointerEvents: 'none', zIndex: 90500, ...extra });
      overlay.appendChild(el); angelegt.push(el); return el;
    };
    const mx = r.left + r.width / 2, my = r.top + r.height / 2;
    const flieger = document.createElement('img');
    flieger.src = ANTONIA_PORTRAIT; flieger.draggable = false;
    fest(flieger, { width: '104px', height: '104px', imageRendering: 'pixelated' });   // ohne `filter`: ein Filter auf einem bewegten Bild wird jedes Bild neu gerastert
    // Die Textbox sitzt am oberen Bildrand — der Flug bleibt auf Hoehe des Portraets.
    const startX = window.innerWidth + 60, zielX = mx - 52, y0 = my - 52 - 8, y1 = my - 52;
    if (window.playSFX) window.playSFX('attack_ram', { dedupe: 100 });
    flieger.animate([
      { transform: `translate(${startX}px, ${y0}px) rotate(12deg) scale(1)` },
      { transform: `translate(${(startX + zielX) / 2}px, ${y0 + 10}px) rotate(-8deg) scale(1.25)`, offset: 0.55 },
      { transform: `translate(${zielX}px, ${y1}px) rotate(-16deg) scale(1.1)` },
    ], { duration: TACKLE_FLUG_MS, easing: 'cubic-bezier(.25,.15,.8,.75)', fill: 'forwards' });
    timers.push(setTimeout(() => {
      // Einschlag
      flieger.remove();
      if (window.playSFX) window.playSFX('heavy_impact', { dedupe: 100 });
      setTackleAus(true);
      // Antonia steht jetzt links: erst DANN wird sie zum Gegner.
      if (window._currentTutorialNum) setTutorialGegner('antonia');
      // Monias Portraetrahmen fliegt aus dem Bild (nach oben links).
      const wurf = frame.cloneNode(true);
      wurf.style.setProperty('--tb-seite', getComputedStyle(frame).getPropertyValue('--tb-seite') || '#f03232');
      fest(wurf, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0' });
      wurf.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(${-(r.left + 320)}px, ${-(r.top + 460)}px) rotate(-1000deg) scale(.45)`, opacity: 1 },
      ], { duration: 1000, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
      // Blitz am Einschlagpunkt
      const blitz = document.createElement('div');
      fest(blitz, { left: (mx - 90) + 'px', top: (my - 90) + 'px', width: '180px', height: '180px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,255,255,.95) 0%, rgba(251,200,106,.7) 35%, rgba(248,116,32,0) 70%)' });
      blitz.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      // Die Box wackelt.
      if (box) box.animate([
        { transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(9px)' },
        { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' },
      ], { duration: 340, easing: 'ease-out' });
    }, TACKLE_FLUG_MS));
    return () => { timers.forEach(clearTimeout); angelegt.forEach(el => el.remove()); };
  }, [pages, pageIdx]);

  // Box waechst mit langen Seiten. Die Standardbox fasst drei Zeilen; eine
  // Seite mit mehr (Zeilenumbrueche im Skript, lange Saetze) wurde bisher
  // unten abgeschnitten. Gemessen wird an einer unsichtbaren Kopie des
  // GANZEN Seitentexts (`.textbox-sizer`, gleiche Auszeichnung, gleiche
  // Breite) — nicht am Tipptext, der erst waehrend des Tippens waechst.
  // Die Spalte streckt sich auf die Hoehe der Box (CSS `min-height`), ihre
  // Hoehe ohne Zutun ist also das, was die Box ohnehin hat.
  // Seitenzaehler und Weiter-Pfeil sitzen am unteren Rand (ca. 28 px hoch);
  // der Text darf sie nicht beruehren — dafuer 26 px Zuschlag auf den Text-
  // bedarf (gemessen: 18 liess null Luft zwischen letzter Zeile und Zaehler).
  // Passt alles, bleibt die Box unveraendert.
  useLayoutEffect(() => {
    const body = bodyRef.current, sizer = sizerRef.current;
    if (!body || !sizer || !pages.length) return undefined;
    const anpassen = () => {
      body.style.height = '';
      const noetig = sizer.offsetHeight + 26;
      if (noetig > body.clientHeight) body.style.height = Math.ceil(noetig) + 'px';
    };
    anpassen();
    window.addEventListener('resize', anpassen);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(anpassen).catch(() => {});
    return () => {
      window.removeEventListener('resize', anpassen);
      body.style.height = '';
    };
  }, [pages, pageIdx, opts]);

  // Highlights
  useEffect(() => {
    if (!pages.length) { setHighlightRects([]); if (window.ppTutorialZoomAus) window.ppTutorialZoomAus(); return; }   // Textbox zu: aus dem Zoom wieder heraus
    const page = pages[pageIdx];
    const hl = page?.highlights;
    if (!hl || !hl.length) { setHighlightRects([]); if (window.ppTutorialZoomAus) window.ppTutorialZoomAus(); return; }
    const rects = [];
    const aufraeumen = [];
    let abgebrochen = false;
    // Heldenfiguren gehighlighteter Zonen fahren ein wie beim Hovern (Spielgestalter 22.12.2026; app-board.jsx, `data-tb-figur-weg`): der Klon zeigt nur die
    // Karte, die Figur dahinter ragte sonst hervor. Schon vor der Kamerafahrt gesetzt, damit sie zwischen zwei Seiten mit demselben Ziel nicht auftaucht.
    const figurZonen = new Set();
    for (const h of hl) {
      const sel = typeof h === 'string' ? h : h.selector;
      if (sel) document.querySelectorAll(sel).forEach(tr => {
        if (tr.closest('.textbox-overlay')) return;
        const zone = tr.closest('.board-zone');
        (zone ? [zone] : [...tr.querySelectorAll('.board-zone')]).forEach(z => figurZonen.add(z));
      });
    }
    figurZonen.forEach(z => z.setAttribute('data-tb-figur-weg', '1'));
    if (figurZonen.size && window.ppFigurenPruefen) window.ppFigurenPruefen();
    aufraeumen.push(() => {
      figurZonen.forEach(z => z.removeAttribute('data-tb-figur-weg'));
      if (figurZonen.size && window.ppFigurenPruefen) window.ppFigurenPruefen();
    });
    // ★ Tutorial auf dem Handy: gehighlightete Karten, die das Brett nicht im Ausschnitt hat, holt die Kamera erst ins Bild
    // (app-board.jsx, ppTutorialCamFokus); die Highlight-Klone werden erst NACH der Fahrt vermessen. Waehrenddessen stehen keine
    // Klone der Vorseite mehr da (sie wuerden an alter Stelle haengen). Ohne Fahrt (Desktop, schon sichtbar) misst es sofort wie bisher.
    const messen = () => {
      // Solange ein Highlight steht, zoomt die echte Zone unter dem Schleier nicht
      // mehr beim Hovern (CSS `body[data-tb-hl]`): das Highlight ist ein Klon in
      // Ruhegroesse, ein daneben hochgezoomtes Original waere ein Doppelbild.
      // VOR dem Messen setzen, damit ein laufender Hover-Zoom schon abklingt.
      document.body.setAttribute('data-tb-hl', '1');
      for (const h of hl) {
        const sel = typeof h === 'string' ? h : h.selector;
        // Gehighlightete Karten pulsieren immer leicht; `pulse: false` schaltet das ab.
        const pulse = typeof h === 'object' ? h.pulse !== false : true;
        if (!sel) continue;
        document.querySelectorAll(sel).forEach(treffer => {
          // Die Klone der Vorseite tragen dieselben data-Attribute und stehen
          // noch im Overlay, wenn die neue Seite misst — ohne diesen Filter
          // sammelten sich bei gleichem Selektor auf Folgeseiten immer mehr
          // Highlights an (Seite 6: 3 statt 2, Seite 10: 5 statt 2).
          if (treffer.closest('.textbox-overlay')) return;
          const el = highlightZiel(treffer);
          const m = measureHighlight(el);
          const box = m.flat ? m.rect : m.local;
          // Handkarten: die Stapelfolge des Faechers (linke Karte ueber der
          // rechten, `--fan-z`) gilt auch fuer ihre Highlights.
          const z = parseInt(getComputedStyle(el).zIndex, 10);
          // Massstab des Originals mitnehmen. Der Klon steht im Overlay, nicht
          // mehr in seinem Umfeld: Die Phasenspalte setzt ein eigenes
          // `--board-scale` (.85 des Brettmassstabs), im Overlay gilt das
          // globale — der Klon der Phasenleiste bekam dadurch groessere
          // Schrift und Abstaende als sein Original und lag verzerrt darueber.
          // Nur abweichende Werte werden gesetzt, alles andere bleibt wie es war.
          const vars = {};
          const ovStil = getComputedStyle(document.querySelector('.textbox-overlay') || document.body);
          const elStil = getComputedStyle(el);
          for (const n of ['--board-scale', '--board-font']) {
            const eigen = elStil.getPropertyValue(n).trim();
            if (eigen && eigen !== ovStil.getPropertyValue(n).trim()) vars[n] = eigen;
          }
          if (!(box.width > 0 && box.height > 0)) return;
          // `an: [Selektoren]`: Teile INNERHALB des Ziels, die im Klon „an" bleiben
          // (`data-tb-an`, CSS) — der Rest wird ausgegraut. So liegt die ganze
          // Phasenleiste ueber dem Schleier und nur die genannten Kaesten leuchten.
          let html = el.outerHTML;
          // `huelle: ['klasse-a', 'klasse-b']` (aeusserster Vorfahr zuerst): der Klon steht im Overlay, Stile, die an Vorfahren haengen (z. B. Hauptmenue-Knoepfe:
          // `.main-menu-screen .menu-buttons .menu-nav-btn`), wuerden dort nicht greifen. Die Huelle baut diese Vorfahren unsichtbar (`display: contents`) nach.
          const huelle = typeof h === 'object' && Array.isArray(h.huelle) ? h.huelle : null;
          const an = typeof h === 'object' && Array.isArray(h.an) ? h.an : null;
          if (an && an.length) {
            const kopie = el.cloneNode(true);
            an.forEach(a => kopie.querySelectorAll(a).forEach(n => n.setAttribute('data-tb-an', '1')));
            html = kopie.outerHTML;
          }
          if (huelle && huelle.length) html = huelle.map((c) => '<div class="' + c + '" style="display:contents">').join('') + html + huelle.map(() => '</div>').join('');
          // Phasenleiste (nicht auf dem Handy — dort ist sie schon so gross wie moeglich): waehrend des Highlights groesser dargestellt
          const phasenleiste = !(window.ppIsPhone && window.ppIsPhone()) && !!(el.closest && (el.matches('.phase-column') || el.closest('.phase-column')));
          const basis = { pulse, vars, handkarte: el !== treffer, phasenleiste, stapel: Number.isFinite(z) ? z : 0, html, ziel: el };
          rects.push({ ...m, ...basis });
          // ── Hover auf einer gehighlighteten HANDKARTE ──
          // Hebt sich die echte Karte unter dem Zeiger, soll die Highlight-
          // Version selbst gross werden — nicht darunter noch eine zweite,
          // normal vergroesserte Karte auftauchen. Die echte Karte bleibt
          // deshalb beim Hover unsichtbar (`data-tb-hover`, CSS) und der
          // Klon folgt ihrer Lage und Groesse Bild fuer Bild, auch im
          // Uebergang beim Heben und Absenken.
          if (basis.handkarte) {
            let raf = 0, drauf = false, bis = 0;
            const folgen = () => {
              raf = 0;
              const m2 = measureHighlight(el);
              setHighlightRects(prev => prev.map(r => (r.ziel === el ? { ...m2, ...basis, hover: drauf } : r)));
              if (drauf || performance.now() < bis) raf = requestAnimationFrame(folgen);
              else el.removeAttribute('data-tb-hover');
            };
            const rein = () => { drauf = true; el.setAttribute('data-tb-hover', '1'); if (!raf) raf = requestAnimationFrame(folgen); };
            // Nach dem Verlassen noch kurz nachfuehren (Absenk-Uebergang .16 s).
            const raus = () => { drauf = false; bis = performance.now() + 300; if (!raf) raf = requestAnimationFrame(folgen); };
            el.addEventListener('mouseenter', rein);
            el.addEventListener('mouseleave', raus);
            aufraeumen.push(() => {
              el.removeEventListener('mouseenter', rein);
              el.removeEventListener('mouseleave', raus);
              if (raf) cancelAnimationFrame(raf);
              el.removeAttribute('data-tb-hover');
            });
          }
        });
      }
      setHighlightRects(rects);
    };
    let fahrt = null;
    if (window._currentTutorialNum && window.ppTutorialCamFokus) {
      const ziele = [];
      for (const h of hl) {
        const sel = typeof h === 'string' ? h : h.selector;
        if (sel) document.querySelectorAll(sel).forEach(tr => { if (!tr.closest('.textbox-overlay')) ziele.push(tr); });
      }
      fahrt = window.ppTutorialCamFokus(ziele);
      if (!fahrt && window.ppTutorialZoom) fahrt = window.ppTutorialZoom(ziele);   // Desktop: hineinzoomen, Ziele in die Mitte (Handy: Kamerafahrt oben)
    }
    if (fahrt) { setHighlightRects([]); fahrt.then(() => { if (!abgebrochen) messen(); }); }
    else messen();
    return () => { abgebrochen = true; aufraeumen.forEach(f => f()); document.body.removeAttribute('data-tb-hl'); };
  }, [pages, pageIdx]);

  // Tooltip der gehighlighteten Karte beim Hovern über das Highlight (s. `_tbHl`). Läuft nach den Hover-Ereignissen der echten Karten (mouseenter/-leave kommen vor mousemove) und hat das letzte Wort,
  // solange der Zeiger auf dem Klon steht; danach gilt wieder, was unter dem Zeiger liegt.
  _tbHl.liste = highlightRects.map((h, i) => ({ nr: i, ziel: h.ziel, z: h.stapel + (h.hover ? 1000 : 0) + (h.handkarte ? 500 : 0) }));
  useEffect(() => {
    if (!opts || !highlightRects.length) return undefined;
    let an = false;
    const setzen = (tip) => { if (window._boardTooltipSetter) window._boardTooltipSetter(tip); if (tip) window._boardTooltipLast = tip; };
    const pruefen = (ziel) => {
      if (Date.now() - (window._ppTbTouchAt || 0) < 1000) return;   // Fingertipp: `tbKartenTippEreignis`
      const { x, y } = _tbHl;
      const tip = x < 0 || (ziel && ziel.closest && ziel.closest('.textbox, .modal-overlay-ueber-textbox')) ? null : _tbHighlightTipp(x, y);
      if (tip) { an = true; setzen(tip); } else if (an) { an = false; setzen(_tbKartenTipp(ziel)); }
    };
    const unterZeiger = () => (_tbHl.x < 0 ? null : document.elementFromPoint(_tbHl.x, _tbHl.y));
    const zug = (e) => pruefen(e.target);
    window.addEventListener('mousemove', zug, { passive: true });
    const warten = setTimeout(() => pruefen(unterZeiger()), 260);   // das Highlight erscheint unter einem ruhenden Zeiger (nach dem Wachsen der Handkarte, .24 s)
    return () => {
      clearTimeout(warten);
      window.removeEventListener('mousemove', zug);
      if (an) setzen(_tbKartenTipp(unterZeiger()));
    };
  }, [opts, pageIdx, highlightRects.length]);

  const handleAdvance = useCallback(() => {
    if (!opts || fading || vorlaufRef.current) return;
    if (window.playSFX) window.playSFX('ui_click', { dedupe: 80, volume: 0.5 });
    _tbKarteHinweisWeg();
    if (!done) {
      clearInterval(timerRef.current);
      setCharCount(parsedRef.current.plainText.length);
      setDone(true);
    } else if (pageIdx < pages.length - 1) {
      const currentPage = pages[pageIdx];
      if (currentPage?.exitRight) {
        setRightExiting(true);
        const wasAntonia = opts?.rightSpeaker === ANTONIA_PORTRAIT;
        setTimeout(() => {
          setRightVisible(false); setRightExiting(false);
          if (wasAntonia) setAntoniaPresent(false);
        }, 600);
      }
      if (currentPage?.exitLeft) {
        setLeftExiting(true);
        const leftWasAntonia = opts?.speaker === ANTONIA_PORTRAIT;
        setTimeout(() => {
          setLeftVisible(false); setLeftExiting(false);
          if (leftWasAntonia) setAntoniaPresent(false);
        }, 600);
      }
      setPageIdx(pageIdx + 1);
    } else {
      const currentPage = pages[pageIdx];
      // LETZTE Seite: die Abgangs-Animation laeuft, aber die Sichtbarkeit
      // wird NICHT umgeschaltet. Sonst faellt das Portrait nach 600 ms aus
      // dem Layout, waehrend das Overlay noch bis 1200 ms steht — die
      // Textbox reflowt in den frei gewordenen Platz und "expandiert" kurz
      // vor dem Verschwinden. Die Animation hat `forwards`, das Portrait
      // bleibt also unsichtbar und haelt nur seinen Platz; um 1200 ms
      // verschwindet ohnehin alles zusammen.
      if (currentPage?.exitRight) {
        setRightExiting(true);
        if (opts?.rightSpeaker === ANTONIA_PORTRAIT) {
          setTimeout(() => setAntoniaPresent(false), 600);
        }
      }
      if (currentPage?.exitLeft) {
        setLeftExiting(true);
        if (opts?.speaker === ANTONIA_PORTRAIT) {
          setTimeout(() => setAntoniaPresent(false), 600);
        }
      }
      if (window._currentTutorialNum) {
        // Der Text ist durch: die Helden-Figuren steigen aus den Karten
        // (waehrend die Textbox noch ausblendet, nicht erst danach).
        setTutorialFigurenGesperrt(false);
      }
      // Fade out then dismiss
      // Die Erklaerung ist zu Ende: Highlights und Zoom enden JETZT — die Figuren steigen schon waehrend des Ausblendens aus den Karten (s. oben) und wuerden sonst von den
      // noch stehenden Highlight-Klonen auf den Heldenkarten ueberdeckt (Befund Ende Status-Tutorial).
      setHighlightRects([]);
      if (window.ppTutorialZoomAus) window.ppTutorialZoomAus();
      setFading(true);
      const cb = opts.onDismiss;
      setTimeout(() => {
        setOpts(null);
        setFading(false);
        if (cb) cb();
      }, 1200);
    }
  }, [opts, done, pageIdx, pages, fading]);

  const handleBack = useCallback((e) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (pageIdx > 0) {
      clearInterval(timerRef.current);
      setPageIdx(pageIdx - 1);
    }
  }, [pageIdx]);

  // Liegt ein UI-Fenster UEBER der Textbox (Surrender-/Tutorial-Box,
  // `.modal-overlay-ueber-textbox`), gehoeren Klicks und Tasten ihm —
  // sonst blaettert z.B. „Cancel" nebenbei die Textbox weiter.
  const fensterDarueber = () => !!document.querySelector('.modal-overlay-ueber-textbox');

  useEffect(() => {
    if (!opts) return;
    const onKey = (e) => {
      if (fensterDarueber()) return;
      // Leertaste, Enter und Pfeil rechts: weiter; Pfeil links / Backspace: zurueck.
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); handleAdvance(); }
      else if ((e.key === 'ArrowLeft' || e.key === 'Backspace') && pageIdx > 0) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); handleBack(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [opts, handleAdvance, handleBack, pageIdx]);

  // ★ Im TUTORIAL ist das Spiel waehrend des Dialogs gesperrt (Als Befund: in
  // Tutorial 2 liess sich ein Haressassin anklicken und ausloesen, waehrend Monia
  // noch sprach). Die Textbox laesst Zeigerereignisse durch (`pointer-events: none`),
  // also faengt dieser Wachposten sie vor dem Spiel ab: Karten auf dem Brett, in der
  // Hand und die Phasenleiste bekommen weder Klick noch Zug. Ein Klick darauf
  // blaettert die Textbox trotzdem weiter ("irgendwo klicken = weiter"). Ausgenommen
  // bleiben die Textbox selbst, Fenster ueber ihr und die Gruppe mit dem Exit-Knopf.
  useEffect(() => {
    if (!opts || fading || !window._currentTutorialNum) return undefined;
    const GESPERRT = '.board-plane, .board-plane-clip, .game-hand-cards, .hand-slot, [data-hand-idx], .phase-column';
    const AUSNAHME = '.textbox, .textbox-overlay, .modal-overlay, .game-hand-topright';
    const sperren = (e) => {
      const t = e.target;
      // Tutorial-Duell der Academy: Rückfragen des Spiels (Ziel wählen, Ja/Nein) stehen dort schon offen, während Rowan denkt — alles außer der Textbox ist gesperrt
      if (!t || !t.closest || !(window._currentTutorialNum === 'academy' || t.closest(GESPERRT)) || t.closest(window._currentTutorialNum === 'academy' ? '.textbox, .textbox-overlay, .modal-overlay-ueber-textbox, .game-hand-topright' : AUSNAHME)) return;
      if (fensterDarueber()) return;
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
      if (e.type === 'touchstart' || e.type === 'touchend') { if (tbKartenTippEreignis(e)) return; }   // Tipp auf eine Karte: Tooltip, kein Weiterblaettern
      if (e.type === 'touchstart') window._ppTbTouchAt = Date.now();
      // Ein Fingertipp erzeugt `touchstart` UND danach ein nachgeschobenes `mousedown` (Kompatibilitaets-Ereignis): nur das erste blaettert
      if (e.type === 'touchstart' || (e.type === 'mousedown' && Date.now() - (window._ppTbTouchAt || 0) > 1000)) handleAdvance();
    };
    const TYPEN = ['mousedown', 'mouseup', 'click', 'dblclick', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'dragstart', 'contextmenu'];
    TYPEN.forEach(t => window.addEventListener(t, sperren, { capture: true, passive: false }));
    return () => TYPEN.forEach(t => window.removeEventListener(t, sperren, true));
  }, [opts, fading, handleAdvance]);

  useEffect(() => {
    if (!opts) return;
    const onClick = (e) => {
      if ((e.type === 'touchstart' || e.type === 'touchend') && tbKartenTippEreignis(e)) return;   // Tipp auf eine Karte: Tooltip, kein Weiterblaettern
      if (e.type === 'touchend') return;
      if (e.type === 'touchstart') window._ppTbTouchAt = Date.now();
      else if (Date.now() - (window._ppTbTouchAt || 0) < 1000) return;   // nachgeschobenes mousedown eines Fingertipps: schon behandelt
      if (e.target.closest('.textbox-back')) return;
      if (fensterDarueber()) return;
      handleAdvance();
    };
    window.addEventListener('mousedown', onClick);
    window.addEventListener('touchstart', onClick, { passive: true });
    window.addEventListener('touchend', onClick, { passive: true });
    return () => { window.removeEventListener('mousedown', onClick); window.removeEventListener('touchstart', onClick); window.removeEventListener('touchend', onClick); _tbKarteHinweisWeg(); };
  }, [opts, handleAdvance]);

  if (!opts) return null;

  const isLastPage = pageIdx >= pages.length - 1;
  const page = pages[pageIdx];
  const activeSide = page?.side || 'left';
  // Sticky speaker name + color: the label under each portrait shows the
  // most recent speakerName that side spoke under, even when the other
  // side is currently talking. This lets tutorials introduce Antonia as
  // "Jetpack Raccoon" and later switch to "Antonia" without the label
  // flashing back to opts.rightSpeakerName whenever Monia interjects.
  const findLastName = (isRight, ab = pageIdx) => {
    for (let i = ab; i >= 0; i--) {
      const p = pages[i];
      const pSide = p?.side || 'left';
      if ((pSide === 'right') !== isRight) continue;
      if (p?.speakerName) return { name: p.speakerName, color: p.nameColor };
    }
    return null;
  };
  // Tackle-Seite: bis zum Einschlag gilt noch alles von der Seite davor
  // (Monias Portraet, Name und Farbe), erst dann das neue.
  const tackleVor = !!page?.tackle && !tackleAus;
  const leftSticky = findLastName(false, tackleVor ? pageIdx - 1 : pageIdx);
  // Linkes Portraet: das letzte `portrait` einer linken Seite, sonst der Sprecher.
  const linksPortrait = (() => {
    for (let i = tackleVor ? pageIdx - 1 : pageIdx; i >= 0; i--) {
      const q = pages[i];
      if (q?.portrait && (q.side || 'left') === 'left') return q.portrait;
    }
    return opts.speaker;
  })();
  const rightSticky = findLastName(true);
  const leftName = leftSticky?.name || opts.speakerName;
  const rightName = rightSticky?.name || opts.rightSpeakerName;
  const hasRight = opts.rightSpeaker && rightVisible;
  // Sprecherfarben (s. TEXTBOX_PORTRAET_FARBEN): jede Seite traegt ihre
  // eigene, der Rahmen der ganzen Box die des gerade Sprechenden.
  const farbeFuer = (rechts) => {
    const sticky = rechts ? rightSticky : leftSticky;
    if (sticky?.color) return sticky.color;
    const eigene = rechts ? opts.rightSpeakerColor : opts.speakerColor;
    if (eigene) return eigene;
    return TEXTBOX_PORTRAET_FARBEN[rechts ? opts.rightSpeaker : opts.speaker] || null;
  };
  const linksFarbe = farbeFuer(false);
  const rechtsFarbe = farbeFuer(true);
  const aktivFarbe = (activeSide === 'right' ? rechtsFarbe : linksFarbe) || linksFarbe || rechtsFarbe;
  const farbStil = {};
  if (aktivFarbe) farbStil['--tb-farbe'] = aktivFarbe;
  if (linksFarbe) farbStil['--tb-links'] = linksFarbe;
  if (rechtsFarbe) farbStil['--tb-rechts'] = rechtsFarbe;

  return (
    <div className={'textbox-overlay' + (fading ? ' textbox-fading' : '') + (highlightRects.some(h => h.pulse) ? ' textbox-puls' : '')}
      style={{ '--tb-dz': (window.ppTbDimmerZelle ? window.ppTbDimmerZelle() : 2) + 'px' }}>
      {highlightRects.map((h, i) => {
        const gedreht = h.flat && (h.drehung != null || h.handkarte);
        const inner = (
          <div data-tb-hl-nr={i} className={'textbox-highlight' + (h.pulse ? ' textbox-highlight-pulse' : '') + (h.handkarte ? ' textbox-highlight-hand' : '') + (h.phasenleiste ? ' textbox-highlight-phase' : '')}
            style={{ ...(gedreht
              ? { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }
              : h.flat
              ? { position: 'fixed', left: h.rect.left, top: h.rect.top,
                  width: h.rect.width, height: h.rect.height, pointerEvents: 'none' }
              : { position: 'absolute', left: h.local.left, top: h.local.top,
                  width: h.local.width, height: h.local.height, pointerEvents: 'none' }),
              // Phasenleiste: gestufte Größen des Wachsens (`tbPhaseGross`, app-fx-44) — im Raster der Kunstpixel
              ...(h.phasenleiste && window.ppFx44Stufen ? window.ppFx44Stufen(h.flat ? h.rect.width : h.local.width, 0) : null) }}>
            <div className="textbox-highlight-clone" style={h.vars} dangerouslySetInnerHTML={{ __html: h.html }} />
          </div>
        );
        // Gedrehtes Ziel / Handkarte: Drehung und Skalierung sitzen auf
        // einer eigenen Huelle — die Puls-Animation schreibt `transform`
        // auf `.textbox-highlight` und wuerde sie dort ueberschreiben. Die
        // Huelle traegt auch die Stapelfolge des Faechers.
        if (gedreht) return (
          <div key={i} style={{
            position: 'fixed',
            left: h.rect.left, top: h.rect.top,
            width: h.rect.width, height: h.rect.height,
            // Handkarte: KEINE Drehung/Hover-Skalierung des Kartenbilds (Pixelart: Fächerwinkel und Hover-Maßstab würden das Bild schief/ungleichmäßig sampeln), sie steht aufrecht
            transform: (h.handkarte && window.ppFx44HandStufen) ? 'none' : `rotate(${h.drehung || 0}deg) scale(${h.skala || 1})`,
            // Gehighlightete HANDKARTE: waehrend des Highlights ~50 % groesser (eigene Eigenschaften `scale`/`translate`);
            // nach oben versetzt, damit die Karte nicht unten aus dem Bild waechst. Gestuft statt stufenlos (Pixelart), jede Stufe in GANZEN Kartenpixeln (`ppFx44HandStufen`, app-fx-44).
            ...(h.handkarte ? (window.ppFx44HandStufen
             ? { ...window.ppFx44HandStufen(h.rect, window.innerHeight),
                 // `zoom` statt `scale`: die Karte wird im Layout vergrößert und in Zielgröße gezeichnet (kein bilineares Strecken einer fertigen Ebene); Hülle bei 0/0, Lage per `translate`
                 left: 0, top: 0, zoom: 'var(--tbs, 1)', translate: 'var(--tbx, 0px) var(--tbt, 0px)',
                 animation: 'tbHandGross .24s steps(1, end) both' }
             : { '--tb-hoch': `${Math.round(Math.min(0, window.innerHeight - 8 - (h.rect.top + h.rect.height * 1.25)))}px`,   // Rückfall (ohne app-fx-44): unterer Rand nach dem Wachsen (Mitte + 0,75·Hoehe) bleibt im Bild
                 ...(window.ppFx44Stufen ? window.ppFx44Stufen(h.rect.width, Math.round(Math.min(0, window.innerHeight - 8 - (h.rect.top + h.rect.height * 1.25)))) : null),
                 scale: 'var(--tbs, 1)', translate: '0 var(--tbt, 0px)',
                 animation: 'tbHandGross .24s steps(1, end) both' }) : null),
            pointerEvents: 'none', zIndex: 90001 + h.stapel + (h.hover ? 1000 : 0) + (h.handkarte ? 500 : 0),
          }}>{inner}</div>
        );
        if (h.flat) return <div key={i} style={{ display: 'contents' }}>{inner}</div>;
        // Projektionskette der Ebene nachbauen: aeusseres Fenster sitzt auf
        // der UNVERZERRTEN Ebenen-Box und traegt die perspective, das innere
        // uebernimmt Transform und Ursprung. Damit erbt das Highlight
        // Neigung, Zoom und Fluchtpunkt exakt.
        return (
          <div key={i} style={{
            position: 'fixed',
            left: h.clip.left, top: h.clip.top,
            width: h.clip.width, height: h.clip.height,
            perspective: h.perspective, perspectiveOrigin: h.perspectiveOrigin,
            ...(h.kz && h.kz !== 1 ? { transform: `scale(${h.kz})`, transformOrigin: '0 0' } : null),
            pointerEvents: 'none', zIndex: 90001,
          }}>
            <div style={{
              position: 'absolute',
              left: h.plane.left, top: h.plane.top,
              width: h.plane.width, height: h.plane.height,
              transform: h.transform, transformOrigin: h.transformOrigin,
              transformStyle: 'preserve-3d',
            }}>{inner}</div>
          </div>
        );
      })}
      {/* Pixel-Fenster wie die Menue-Fenster (`.pp-fenster`), Rahmen in
          der Farbe des gerade Sprechenden (`--tb-farbe`). */}
      <div className="textbox pp-fenster" style={farbStil}>
        {opts.speaker && leftVisible && (
          <div className={'textbox-portrait textbox-portrait-left' + (hasRight && activeSide !== 'left' ? ' textbox-portrait-inactive' : '') + (leftExiting ? ' textbox-portrait-exit-left' : '')}>
            <div className={'textbox-portrait-frame' + (page?.tackle && tackleAus ? ' textbox-portrait-ankunft' : '')}>
              <img src={linksPortrait} alt={leftName || ''} draggable={false} />
            </div>
            {leftName && <span className="textbox-speaker-name">{leftName}</span>}
          </div>
        )}
        <div className="textbox-body" ref={bodyRef}>
          {/* Unsichtbare Kopie des ganzen Seitentexts — nur zum Messen
              (s. `useLayoutEffect` „Box waechst mit langen Seiten"). */}
          <div className="textbox-sizer" ref={sizerRef} aria-hidden="true">
            <span className="textbox-text">{(() => { const s = parseInlineMarkdown((typeof page === 'string' ? page : page?.text) || ''); return renderMarkdownSlice(s.segments, s.plainText.length); })()}</span>
          </div>
          <span className="textbox-text">{(() => { const els = renderMarkdownSlice(parsedRef.current.segments, charCount); return page?.shakeText ? applyShake(els) : els; })()}</span>
          {done && <span className={'textbox-advance' + (isLastPage ? ' textbox-advance-ende' : '')} aria-label={isLastPage ? 'Close' : 'Next'} />}
          {pages.length > 1 && (
            <div className="textbox-footer">
              {pageIdx > 0 && <span className="textbox-back" onClick={handleBack} aria-label="Back" />}
              <span className="textbox-page-indicator">{pageIdx + 1}/{pages.length}</span>
            </div>
          )}
        </div>
        {opts.rightSpeaker && rightVisible && (
          <div className={'textbox-portrait textbox-portrait-right' + (activeSide !== 'right' ? ' textbox-portrait-inactive' : '') + (rightExiting ? ' textbox-portrait-exit' : '')}>
            <div className="textbox-portrait-frame">
              <img src={opts.rightSpeaker} alt={opts.rightSpeakerName || ''} draggable={false} />
            </div>
            {rightName && <span className="textbox-speaker-name">{rightName}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  TUTORIAL SCRIPTS — Intro/outro dialogue for each tutorial stage
//  Keyed by tutorial number (1, 2, 3...)
// ═══════════════════════════════════════════════════════════════
/**
 * Zaehlt die ATK-Anzeige eines Helden ueber `dauer` ms von `von` auf `nach`
 * hoch (Tutorial 3: Willys Boost auf 9999). Der Server setzt den Wert sofort;
 * hier steigt nur die ANZEIGE sichtbar an. Geschrieben wird direkt in den
 * Textknoten der Zahl (`nodeValue`) — React haelt eine Referenz darauf und
 * aktualisiert ihn weiter, ein `textContent` haette ihn ersetzt. Der Selektor
 * trifft auch den Highlight-Klon im Overlay, der sonst den alten Wert zeigte.
 */
function zaehleAtkHoch(heldSelektor, von, nach, dauer, wow) {
  const t0 = performance.now();
  const schritt = () => {
    const t = Math.min(1, (performance.now() - t0) / dauer);
    const wert = Math.round(von + (nach - von) * (1 - Math.pow(1 - t, 2.2)));
    document.querySelectorAll(heldSelektor + ' .board-card-atk-num').forEach(el => {
      const tn = el.firstChild;
      if (tn && tn.nodeType === 3) tn.nodeValue = String(wert);
      el.classList.toggle('atk-zaehlt', t < 1);
    });
    if (wow) { if (t < 1) wow.tick(wert); else wow.ende(wert); }
    if (t < 1) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

/**
 * Grosser „ATK"-Zaehler ueber dem Helden, waehrend sein Angriffswert hochzaehlt
 * (Tester/Als Vorgabe: Antonias Boost auf 9999 soll man auf KEINEN Fall verpassen).
 * Die kleine Zahl auf der Karte reicht dafuer nicht: ein grosser Zaehler schwebt
 * ueber dem Helden, beim Start schiessen Ringe und Funken heraus, beim Erreichen
 * von 9999 gibt es einen Blitz ueber den ganzen Schirm, einen Knall und Funken.
 * Alles liegt im Overlay ueber der Textbox (z-index 90500), ohne Zeigerereignisse.
 * Liefert `{ tick(wert), ende(wert) }` oder null (Animationen aus / Held fehlt).
 */
function atkWowStart(heldSelektor) {
  if (window._playAnimations === false) return null;
  const zone = document.querySelector(heldSelektor);
  if (!zone) return null;
  const r = zone.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const wurzel = document.createElement('div');
  wurzel.className = 'atk-wow';
  wurzel.style.left = cx + 'px';
  wurzel.style.top = cy + 'px';
  const schrift = Math.max(30, Math.min(58, r.width * 0.8));
  const zahl = document.createElement('div');
  zahl.className = 'atk-wow-zahl';
  zahl.style.fontSize = schrift + 'px';
  zahl.style.top = (-(r.height / 2) - 6) + 'px';
  zahl.innerHTML = '<span class="atk-wow-label">ATK</span><span class="atk-wow-wert">0</span>';
  wurzel.appendChild(zahl);
  document.body.appendChild(wurzel);
  const wertEl = zahl.querySelector('.atk-wow-wert');
  const c47 = window.ppFx47Wow ? window.ppFx47Wow(cx, cy) : null;      // app-fx-47.jsx: Ringe/Funken/Blitz als EINE Pixelart-Leinwand statt ~75 DOM-Elementen mit eigener Animation
  const FARBEN = ['#fad54a', '#ff9a1a', '#ff491a', '#ffffff', '#f9ecb3'];
  const ring = (verzoegerung, groesse) => {
    if (c47) { c47.ring(verzoegerung, groesse); return; }
    const e = document.createElement('div');
    e.className = 'atk-wow-ring';
    e.style.animationDelay = verzoegerung + 'ms';
    e.style.setProperty('--ring-groesse', groesse + 'px');
    wurzel.appendChild(e);
  };
  const funken = (anzahl, weit) => {
    if (c47) { c47.funken(anzahl, weit); return; }
    for (let i = 0; i < anzahl; i++) {
      const e = document.createElement('div');
      e.className = 'atk-wow-funke';
      const w = Math.random() * Math.PI * 2, d = weit * (0.45 + Math.random() * 0.55);
      e.style.setProperty('--c', FARBEN[i % FARBEN.length]);
      e.style.setProperty('--dx', Math.cos(w) * d + 'px');
      e.style.setProperty('--dy', Math.sin(w) * d + 'px');
      e.style.animationDelay = Math.round(Math.random() * 120) + 'ms';
      wurzel.appendChild(e);
    }
  };
  const blitz = (stark) => {
    if (c47) { c47.blitz(stark); return; }
    const b = document.createElement('div');
    b.className = 'atk-wow-blitz' + (stark ? ' atk-wow-blitz-stark' : '');
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1100);
  };
  ring(0, 300); ring(180, 380); ring(360, 460);
  funken(28, 220);
  blitz(false);
  let fertig = false;
  return {
    tick(wert) { if (!fertig) wertEl.textContent = String(wert); },
    ende(wert) {
      if (fertig) return;
      fertig = true;
      wertEl.textContent = String(wert);
      wurzel.classList.add('atk-wow-fertig');
      ring(0, 420); ring(140, 560);
      funken(40, 300);
      blitz(true);
      if (window.playSFX) {
        window.playSFX('critical_strike', { volume: 0.9, dedupe: 0 });
        window.playSFX('heavy_impact', { volume: 0.6, dedupe: 0, delay: 40 });
      }
      // Kurz stehen lassen, dann ausblenden und aufraeumen.
      setTimeout(() => wurzel.classList.add('atk-wow-aus'), 2100);
      setTimeout(() => { wurzel.remove(); if (c47) c47.stop(); }, 2700);
    },
  };
}

/** Tutorial 3: Antonias „Gefallen" — Willy bekommt 9999 ATK (Server), die
 *  Anzeige zaehlt ueber ~1,6 s hoch. */
function tutorial3WillyBoost() {
  const sel = '[data-hero-owner="me"][data-hero-name*="Willy"]';
  const el = document.querySelector(sel + ' .board-card-atk-num');
  const von = el ? (parseInt(el.textContent, 10) || 0) : 0;
  const wow = atkWowStart(sel);
  socket.emit('tutorial_modify', { type: 'tutorial3_boost' });
  zaehleAtkHoch(sel, von, 9999, 1600, wow);
}

const TUTORIAL_SCRIPTS = {
  1: {
    // Phasenwechsel von Hand nur von Main 1 in die Action Phase — und erst mit
    // Destruction Magic 3 an Ida (s. Board).
    nurActionPhase: true,
    // Regieanweisungen des Skripts: ein Highlight gilt ab der Seite, vor
    // der es steht, bis zur naechsten Anweisung. Highlights pulsieren
    // standardmaessig leicht (s. TextBox).
    intro: [
      { text: 'Heya! Welcome to the battlefield!' },
      { text: "I'm Monia Bot, the coolest Bot there is, beep-boop!\nI'll show you the ropes and make you a Pixel-Powerhouse!" },
      // ── Highlight (NUR diese Box): Beato und die beiden leeren gegnerischen Heldenzonen ──
      { text: "Let's start with the basics:\nTo win a game of Pixel Parties, you must defeat all of your opponent's Heroes!",
        highlights: [
          '[data-hero-owner="opp"][data-hero-name="Beato, the Butterfly Witch"]',
          '[data-hero-zone][data-hero-owner="opp"][data-hero-name=""]',
        ] },
      { text: 'To do that, you deal damage to them until their HP drop to 0. You usually use {red:**Attacks, Spells**} **and** {green:**Creatures**} for that!' },
      // ── Highlight: Beato und Magic Hammer ──
      { text: "Let's try hitting my {purple:**Beato**} with the big, strong {red:**Magic Hammer**} Spell in your hand!",
        highlights: [
          '[data-hero-owner="opp"][data-hero-name="Beato, the Butterfly Witch"]',
          '.game-hand-me [data-card-name="Magic Hammer"]',
        ] },
      { text: 'Well ... that would be **amazing**, beep-boop - but your Hero {purple:**Ida**} cannot use Magic Hammer yet.\nIts level is too high for her!',
        highlights: [
          '[data-hero-owner="opp"][data-hero-name="Beato, the Butterfly Witch"]',
          '.game-hand-me [data-card-name="Magic Hammer"]',
        ] },
      // ── Highlight: NUR Magic Hammer; Destruction Magic (auf Ida) kommt in der naechsten Box dazu ──
      { text: "See the number **3** on your Magic Hammer? That's its level. So you need a Hero that can use Spells with level 3!",
        highlights: [
          '.game-hand-me [data-card-name="Magic Hammer"]',
        ] },
      { text: 'And see your Ida? She has {#77c8ee:**Destruction Magic**}, so she CAN use **Destruction Spells** like Magic Hammer - but her Ability is only at level 2. She only has 2 copies of it attached to her.',
        highlights: [
          '.game-hand-me [data-card-name="Magic Hammer"]',
          '[data-ability-owner="me"][data-card-name="Destruction Magic"]',
        ] },
      { text: 'To be able to use a level 3 Spell like Magic Hammer, she needs a third copy!\nGood thing you have just that in your hand, beep-boop!',
        highlights: [
          '.game-hand-me [data-card-name="Magic Hammer"]',
          '[data-ability-owner="me"][data-card-name="Destruction Magic"]',
        ] },
      // ── Highlight: Destruction Magic in der Hand (Magic Hammer faellt weg) ──
      { text: 'Okay - time to hammer that Beato!\nAttach the third Destruction Magic from your hand to your Ida by clicking on it or dragging it onto her!',
        highlights: [
          '.game-hand-me [data-card-name="Destruction Magic"]',
          '[data-ability-owner="me"][data-card-name="Destruction Magic"]',
        ] },
      // ── Highlight: komplette Phasenleiste, nur die Action Phase „an" ──
      { text: 'Then, go to your **Action Phase** and drag your Magic Hammer onto the Hero that should cast it - your Ida!\nClick on your target - Beato - and watch her get squished!',
        highlights: [
          { selector: '.board-phase-tracker', an: ['[data-phase-name="Action Phase"]'] },
        ] },
    ],
    outro: [
      { text: 'Excellent job, beep-boop!' },
      { text: 'To use Attacks or Spells, or to summon Creatures, you need to spend **Actions**.\nDuring your Action Phase, you only get one of those per turn - so spend it wisely, beep-boop!' },
      { text: 'How you choose to spend your Actions will decide your entire game!' },
      { text: "Alrighty - you've mastered how Spells are cast, how Abilities are stacked and how to win - pretty good progress, beep-boop!" },
      { text: 'Meet me again for Lesson 2!' },
    ],
  },
  2: {
    // Regieanweisungen wie in Tutorial 1: ein Highlight gilt ab der Seite,
    // vor der es steht, bis zur naechsten Anweisung.
    intro: [
      { text: 'Heya! Welcome back, beep-boop!' },
      { text: "Last time, you only had to squish a single Hero. But in a real game, that won't be enough - there's **three of them** to get rid of!" },
      { text: "With just a single Spell, taking out multiple Heroes won't be easy.\nBut {green:**Creatures**} can be used to spread lots of damage between different targets!" },
      // ── Highlight: die Haressassins ──
      { text: 'Look at your board.\nYour {green:**Haressassins**} can each deal **150 damage** to one target.',
        highlights: [
          '[data-support-owner="me"][data-card-name="Haressassin"]',
        ] },
      // ── Highlight: die gegnerischen Helden ──
      { text: 'And look at my Heroes - all three of them are already weakened and only have **150 HP left**!',
        highlights: [
          '[data-hero-owner="opp"][data-hero-name]',
        ] },
      { text: "A perfect setup - let's go!\nSend your Haressassins after my Heroes and slice them to ribbons, beep-boop!",
        highlights: [
          '[data-hero-owner="opp"][data-hero-name]',
        ] },
      // ── Highlight: komplette Phasenleiste, beide Main Phases „an" ──
      { text: "To activate a Creature's active effect, just click on it during either of your **Main Phases**!",
        highlights: [
          { selector: '.board-phase-tracker', an: ['[data-phase-name="Main Phase 1"]', '[data-phase-name="Main Phase 2"]'] },
        ] },
    ],
    outro: [
      { text: 'Cool!' },
      { text: 'The great thing about Creatures is that they can use their effects again and again, every turn!' },
      { text: 'So your Haressassins will be a constant source of damage!' },
      { text: "If you hadn't already won - you could just try again next turn! More pain, more **slashing**!" },
      { text: 'But the big **downside** of Creatures is that they cannot activate their active effects the turn you summon them.' },
      { text: "These Haressassins? They already survived a full turn, otherwise they wouldn't be usable!\nSo you'll need to find ways to keep your fragile little Creatures alive!" },
      { text: 'You got all that?\nGreat!' },
      { text: 'See you next lesson, beep-boop!' },
    ],
  },
  3: (() => {
    // Antonia (rechts): als „Jetpack Raccoon" gefuehrt, bis sie sich in
    // Tutorial 5 vorstellt; ALLE ihre Texte wackeln (`shakeText`).
    const A = (text, extra) => ({ text, side: 'right', speakerName: 'Jetpack Raccoon', nameColor: '#f03232', shakeText: true, ...extra });
    // Monia im Epilog: ausgebremst, daher Silber statt Rot.
    const M = (text) => ({ text, speakerName: 'Monia Bot', nameColor: 'silver' });
    return {
    opts: { rightSpeaker: '/Antonia.png', rightSpeakerName: 'Antonia' },
    // Phasenwechsel von Hand nur von Main 1 in die Action Phase (s. Board).
    nurActionPhase: true,
    intro: [
      { text: 'Heya!\nWelcome back to the battlefield!' },
      { text: "{green:**Creatures**} are great for spreading damage, but there are more efficient ways to deal with individual powerful targets!" },
      { text: 'Just look at-' },
      // ── Antonia tritt auf, die Musik wechselt (`enterRight`) ──
      A('Khekeke! You wants da **damage**?', { enterRight: true }),
      A('I gots da **damages** for ya!'),
      A("Listen, kiddo!\nDa real **big damages** aren't done with Blah-Blah-Spells or Who-Cares-Creatures, ya hear me?"),
      A("{red:**Attacks!**}\nDat's what it's all abouts, ya get me?!"),
      A("Can't go wrong with da **BEEG BONK** for da beeg damages, right?"),
      // ── Highlight Willy; sein Angriffswert steigt ueber ~1,6 s auf
      //    9999, dazu der Buff-Klang (kommt vom Server-Log `atk_grant`) ──
      A("Dere ya go - I've done ya a little somethin' of a favor, ya see?\nYour eternal gratitudes are appreciated, kheke!", {
        onShow: () => tutorial3WillyBoost(),
        highlights: [
          '[data-hero-owner="me"][data-hero-name*="Willy"]',
        ] }),
      A("Attacks do more ouchie de higher your Hero's **Attack stat** is - for bigger **BONK**!\nDis lil' boost I gave ya will help him hit **real hard!**", {
        highlights: [
          '[data-hero-owner="me"][data-hero-name*="Willy"]',
        ] }),
      // ── Willy bleibt gehighlightet, dazu das frisch angelegte Fighting ──
      A("Ya already know how to use da Spells, right?\nAttacks work the same way, just with da good ol' **Fighting** Ability instead of some boring nerd stuff like a Spell School!", {
        highlights: [
          '[data-hero-owner="me"][data-hero-name*="Willy"]',
          '[data-ability-owner="me"][data-card-name="Fighting"]',
        ] }),
      // ── Highlight Hammer Throw ──
      A("Now use dat {red:**Attack**} in ya hand to break some bonez.\nOr all of dem, khehe!", {
        highlights: [
          '.game-hand-me [data-card-name="Hammer Throw"]',
        ] }),
      // Das Hammer-Throw-Highlight haelt bis zum Ende der Einleitung.
      { text: '...', highlights: ['.game-hand-me [data-card-name="Hammer Throw"]'] },
      { text: 'What?', highlights: ['.game-hand-me [data-card-name="Hammer Throw"]'] },
      { text: 'But - that wasn\'t even necessary-!', highlights: ['.game-hand-me [data-card-name="Hammer Throw"]'] },
    ],
    outro: [
      A('Khehehe, nice show!', { enterRight: true }),
      A("Not bad, eh? Felt dat satisfyin' **CRUNCH**?\nDat poor princess'll feel dat one for a while!"),
      A("Or ... not feel it, being *dead* 'n' all.\nKhekekekeke!"),
      A("Hey? You're one fun lil' minion to bozz around!\nImma be back for ya later!"),
      A('See ya, khekeke!', { exitRight: true }),
      M('... what...? What *was*...?\nYou - you could have just...'),
      M("This really wasn't even necessary...!"),
      M('...'),
      M('Okay. Fine.\n{red:**Attacks**}. Big strong.\nWhatever that *stupid* raccoon said.'),
      M('...'),
      M('See you next lesson.'),
    ],
    };
  })(),
  4: (() => {
    const REIZA = '[data-hero-owner="me"][data-hero-name*="Reiza"]';
    const MEDEA = '[data-hero-owner="me"][data-hero-name*="Medea"]';
    const GIFT = '.game-hand-me [data-card-name="Divine Gift of Fire"]';
    const QUICK = '.game-hand-me [data-card-name="Quick Attack"]';
    const BLOW = '.game-hand-me [data-card-name="Blow of the Venom Snake"]';
    const GEGNER = '[data-hero-owner="opp"][data-hero-name]';
    return {
    // Kein `nurActionPhase`: die Statusschaeden ticken erst am Zugende, das
    // Tutorial braucht also den manuellen Phasenwechsel bis ans Ende.
    // Regieanweisungen: ein Highlight gilt ab der Seite, vor der es steht,
    // bis zur naechsten Anweisung.
    intro: [
      { text: '...' },
      { text: 'Is ... is that raccoon gone?' },
      { text: '...' },
      { text: 'Okay. Good.' },
      { text: '...' },
      { text: 'Ahem.' },
      { text: 'Heya! Welcome back!' },
      { text: "What I was **trying** to say last time was that this *thing's* interference really was not necessary.",
        onShow: () => { socket.emit('tutorial_modify', { type: 'tutorial4_suppress_reiza' }); } },
      { text: 'With the cards you had access to, you were fully capable of winning that game on your own!' },
      { text: "Not purely with the damage of your Attack - but with **status effects**.\nLet's look at those properly here." },
      // ── Highlight: Reiza ──
      { text: 'Your Hero {purple:**Reiza**} applies {purple:**Poison**} and {yellow:**Stun**} to whatever she hits.',
        highlights: [REIZA] },
      { text: "Stun, as well as {#7fdfff:**Freeze**}, prevents a target from taking Actions and negates its effects and Abilities. You can use it to control your opponent's options.",
        highlights: [REIZA] },
      { text: 'And Poison is 30 bonus damage every turn - dealt at the **start of the poisoned player\'s turn**.',
        highlights: [REIZA] },
      // ── Highlight: Medea ──
      { text: 'And look - your Hero {purple:**Medea**} **doubles** any Poison damage your opponent suffers!',
        highlights: [MEDEA] },
      { text: '**Poison** comes in **Stacks**, so each individual Stack is now 60 damage thanks to Medea!',
        highlights: [MEDEA] },
      { text: "And that's not your *only* source of status damage!",
        highlights: [MEDEA] },
      // ── Highlight: Divine Gift of Fire ──
      { text: 'With your {red:**Divine Gift of Fire**}, you can also apply a {orange:**Burn**} effect - which is another flat 60 damage each turn!',
        highlights: [GIFT] },
      // ── Highlight: Quick Attack und Gift of Fire ──
      { text: 'Also - see these two cards?\nThey can both be used as **additional Actions**!',
        highlights: [QUICK, GIFT] },
      { text: 'That means you can use them **outside your Action Phase**, without spending your Action on them - for free!',
        highlights: [QUICK, GIFT] },
      // ── Highlight: Reiza ──
      { text: 'And since {red:**Quick Attack**} is an Attack - it will trigger your Reiza...',
        highlights: [REIZA] },
      // ── Highlight: Blow of the Venom Snake ──
      { text: '... and count as a previous Attack for your {red:**Blow of the Venom Snake**}!',
        highlights: [BLOW] },
      // ── Highlight: Monias drei Helden ──
      { text: 'With all that, you should have plenty of status and Attack damage available to beat my poor Heroes.',
        highlights: [GEGNER] },
      { text: 'Good luck, beep-boop!',
        highlights: [GEGNER] },
    ],
    outro: [
      { text: 'Perfect, beep-boop!' },
      { text: 'You can use {yellow:**Stun**}, {#7fdfff:**Freeze**} and other inhibiting status effects to slow your opponent down, while {purple:**Poison**} and {orange:**Burn**} whittle them down!' },
      { text: 'With one caveat:\nAfter an inhibiting status effect runs out on a target, it becomes **immune** to further non-damaging status effects for 1 turn!' },
      { text: 'You have to time your status effects properly if you want to truly control the flow of the battle!' },
      { text: 'You got that?\nNice!' },
      { text: 'See you next lesson!' },
    ],
    };
  })(),
  5: (() => {
    const BOOK = '.game-hand-me [data-card-name="Book of Doom"]';
    const HOWITZER = '.game-hand-me [data-card-name="Lifeforce Howitzer"]';
    const ALCHEMY = '[data-ability-owner="me"][data-card-name="Alchemy"]';
    const ADVENTUROUSNESS = '[data-ability-owner="me"][data-card-name="Adventurousness"]';
    const FRIENDSHIP = '[data-ability-owner="me"][data-card-name="Friendship"]';
    // Alle Karten auf dem Brett (Helden, Abilities, Creatures ... — `zone-has-card`)
    // und in der eigenen Hand.
    const ALLE_KARTEN = ['.zone-has-card', '.game-hand-me [data-card-name]'];
    // Antonia (rechts), alle Texte wackeln. Bis zu ihrer Vorstellung heisst
    // sie „Jetpack Raccoon", danach „Antonia".
    const A = (text, extra) => ({ text, side: 'right', speakerName: 'Antonia', nameColor: '#f03232', shakeText: true, ...extra });
    const AJ = (text, extra) => A(text, { speakerName: 'Jetpack Raccoon', ...extra });
    // Antonia im Epilog: LINKS, an Monias Stelle, nachdem sie sie umgerannt hat.
    const AL = (text, extra) => ({ text, portrait: ANTONIA_PORTRAIT, speakerName: 'Antonia', nameColor: '#f03232', shakeText: true, ...extra });
    return {
    opts: { rightSpeaker: '/Antonia.png', rightSpeakerName: 'Antonia' },
    // Kein `nurActionPhase`: das Raetsel handelt vom Gold-Einkommen — das
    // fliesst in der Resource Phase, also braucht es den Zugwechsel.
    // Regieanweisungen: ein Highlight gilt ab der Seite, vor der es steht,
    // bis zur naechsten Anweisung.
    intro: [
      { text: 'Heya!\nWelcome back!' },
      { text: "So far, we've looked at different ways for your Heroes to deal damage or summon Creatures to do that for you." },
      // ── Highlight: Book of Doom und Lifeforce Howitzer ──
      { text: 'However, there are also other ways.\n{#fad54a:**Artifacts**} are cards that you play by spending **Gold**...',
        highlights: [BOOK, HOWITZER] },
      // ── Antonia tritt rechts auf, die Musik wechselt, alle Highlights aus ──
      AJ("**GOLDS???**\nWhere's de Gold?\nI wants itttt!", { enterRight: true }),
      { text: '...' },
      { text: "Oh.\nIt's *you* again.\nThat raccoon." },
      A('Youse can call Antonia the **GRRRRREAT Antonia!**\nPleasure\'s all yours!'),
      { text: '... if you say so.' },
      A("So! What's dis about **Golds**?"),
      // ── Highlight: Alchemy ──
      { text: '**Gold** is earned every turn. You can spend it on Artifacts or **certain active effects**, like...',
        highlights: [ALCHEMY] },
      A("'Earned'? Whatever would you *mean* by dat?"),
      // ── Highlight: komplette Phasenleiste, nur die Resource Phase „an" (nur diese Seite) ──
      { text: '... you gain **4 Gold** during your **Resource Phase** each turn, along with drawing a card. You can save that up between turns to-',
        highlights: [
          { selector: '.board-phase-tracker', an: ['[data-phase-name="Resource Phase"]'] },
        ] },
      A('No wayyyy...!\nIs dat where **my Golds** keep disappearing to???'),
      { text: '... *your* Gold?' },
      A('Of course!\n**All Golds dere is belongs to the GRRRRREAT Antonia!**'),
      A('So **you** be de one stealing from **my** vault???'),
      { text: '...' },
      A('Khehehe, I finally caught dem thieves red-handed, how nice!'),
      A('But worry not - for the GRRRRREAT Antonia is nothing if not *merciful*, khehe!'),
      A('Youse can **keep spending MY Golds** in your little games.'),
      A("You just ... **owe me a big ol' loan.**"),
      A('Sounds fair?\nKhehehe, I know it does!'),
      A('...'),
      A("And what's dis?"),
      // ── Highlight: ALLE Karten auf dem Brett und in der Hand, bis zum „..." ──
      A("Some kinda puzzle or somethin'?", { highlights: ALLE_KARTEN }),
      A("You tryin' to learn how to spend *my Golds*?", { highlights: ALLE_KARTEN }),
      A('...'),
      A("Well, dis one really isn't too hard.\nJust **find how you gain Golds in this setup.**"),
      // ── Highlight: Book of Doom, Howitzer UND Alchemy ──
      A("And don't forget that ya can spend Golds not just on **Artifacts**, but some effects too.",
        { highlights: [BOOK, HOWITZER, ALCHEMY] }),
      // ── Tipp (Tester: das Raetsel verlangt drei Abilities, die man noch nie brauchte) ──
      // ── Highlight: Alchemy, Adventurousness UND beide Main Phases in der Phasenleiste ──
      A("Want a lil' hint...? Khehehe! Some {#4580f6:**Abilities**} can be activated during da **Main Phase** or even da **Action Phase**!",
        { highlights: [
          ALCHEMY, ADVENTUROUSNESS,
          { selector: '.board-phase-tracker', an: ['[data-phase-name="Main Phase 1"]', '[data-phase-name="Main Phase 2"]'] },
        ] }),
      A("And some Abilities let ya do cool passive stuff in ya **Main Phase**! Okay - enough makin' things easy for ya, khehe - show me what ya can do!",
        { highlights: [FRIENDSHIP] }),
      A('And try not to spend *all* my Golds at once.', { highlights: [BOOK, HOWITZER, ALCHEMY] }),
      // ── Antonia geht rechts ab (`exitRight`), danach keine Highlights mehr ──
      A("I'll see ya around ... to collect the debt, khehehehehe!", { highlights: [BOOK, HOWITZER, ALCHEMY], exitRight: true }),
      { text: '...' },
      { text: '...' },
      { text: "... at least this time, it didn't ruin the setup by giving you infinite Gold or some nonsense." },
      { text: 'Okay...' },
      { text: "Well, you heard the raccoon.\nUmmm ... 'Antonia'." },
      { text: 'Try to defeat my Heroes using your Gold!' },
      { text: 'Good luck, beep-boop!' },
    ],
    outro: [
      { text: '...' },
      { text: 'Does it ... *stay* away?' },
      { text: '...' },
      { text: 'Good.' },
      { text: 'So!\nYou did it! Great job, beep-boop!' },
      { text: 'As you can see, **Gold** can be an excellent way to apply damage, along with many other things! It can even be worth inflicting your own Hero with Poison to get access to more of it.' },
      // ── Highlight: Alchemy ──
      { text: 'And **Alchemy** and the {#9d612f:**Potions**} it provides can be incredibly valuable cards as well!',
        highlights: [ALCHEMY] },
      { text: "I feel like you're really starting to get a hang of things!\nNext time-",
        highlights: [ALCHEMY] },
      // ── Antonia fliegt von rechts ueber die Textbox, rammt Monia Bot und
      //    wirft sie aus dem Bild; danach steht sie links (`tackle`, `portrait`) ──
      AL('Khehehehe!', { tackle: true }),
      AL('Good job!'),
      AL('Me be very proud of ya!'),
      AL('Now, the GRRRRREAT Antonia will take you under Her wing.\nRejoice, khehehehehe!'),
      AL("Come - I'll take you to my **lair**, khehehehe!"),
    ],
    };
  })(),
  6: (() => {
    const CASTLE = '.game-hand-me [data-card-name="Deepsea Castle"]';
    // Antonia ist die einzige Sprecherin und steht durchgehend LINKS — kein
    // Auftritt, kein Abgang, kein Monia Bot. Name und Farbe stehen an jeder
    // Seite (der Namenslauf liest sie von den Seiten), alle Texte wackeln.
    const A = (text, extra) => ({ text, speakerName: 'Antonia', nameColor: '#f03232', shakeText: true, ...extra });
    // Ab „Now - look-see ..." bis zum Ende der Einleitung: Deepsea Castle.
    const AC = (text) => A(text, { highlights: [CASTLE] });
    return {
    opts: { speaker: '/Antonia.png', speakerName: 'Antonia' },
    intro: [
      A("Khehehehe!\nWelcome to the GRRRRREAT Antonia's lair!"),
      A('Or ... my {red:**Area**}, ya could say!'),
      A("Areas do be mighty useful, y'know?\nDey can be Spells, Attacks, even Artifacts!"),
      A("Y'know what makes dem **great**?"),
      A('Dey give ya some bonus **every single turn**, beeg payoff for ya investment!'),
      A("Dey work right away, even da turn ya play 'em - much more reliable dan dose *Creatures*!"),
      A("Dey transform da entire battlefield!\nImagine it as *teleportin' ya opponent to ya lair*!"),
      A('Simple enough for ya pea brain, eh?'),
      A("Of course, dat means ya opponent can also use 'em."),
      A('Even better, right?'),
      A('Means double de power since it affects double de players!'),
      // ── Highlight: Deepsea Castle in der Hand ──
      AC('Now - look-see at dat {green:**Deepsea Castle**} in ya hand!'),
      AC('Lets ya swap out one of ya Creatures on board for one in hand.'),
      AC('Mighty convenient for stuff dat activates when summoned.'),
      AC("Or if ya just get tired of one of ya Creatures' stupid faces, khehehe!"),
      AC('The GRRRRREAT Antonia has *mercifully* set up Her lair for ya as an easy little puzzle.'),
      AC("Go solve it and show me ya gratitude by learnin' somethin', will ya?!"),
    ],
    outro: [
      A('About time, khehehe!'),
      A("Fell asleep at least twice while ya were slammin' ya head into dis puzzle!"),
      A('But did ya see? How ya gots transported **deep under da sea**?\nPretty neat, eh?'),
      A('Ya praise and eternal gratitude for dis showcase do be appreciated!'),
      A("Anyways - now dat ya got all dis and solved my puzzle, I think it's about time for a **real test**!"),
      A("Get ready, minion - next time, the GRRRRREAT Antonia will have somethin' *difficult* for ya!"),
      A("Somethin' to make ya {purple:**Ascend**}, khehehehe!"),
      A("Let's see if ya can promote yaself to a *full-fledged minion*!"),
    ],
    };
  })(),
  7: (() => {
    const BEATO = '[data-hero-zone][data-hero-owner="me"][data-hero-name^="Beato"]';
    const DECK = '[data-my-deck="1"]';
    // Antonia steht wieder allein links, durchgehend. Alle Texte wackeln.
    const A = (text, extra) => ({ text, speakerName: 'Antonia', nameColor: '#f03232', shakeText: true, ...extra });
    return {
    opts: { speaker: '/Antonia.png', speakerName: 'Antonia' },
    // Letztes Tutorial: nach dem Epilog Feuerwerk und langsames Ausblenden
    // (app-board.jsx, Ergebnis-Overlay); erst danach wird der Skin freigeschaltet.
    isFinalTutorial: true,
    intro: [
      A('Khehehe - dere ya are!'),
      A('Alrighty, lackey!\nWanna get promoted to full-fledged **minion**?'),
      A('Den get ready!'),
      A("Ya know - some Heroes can {purple:**Ascend**} - just like ya're tryin' to do right now!"),
      A('Dey have different kinds of **conditions** to do dat, different strong effects as payoffs - and grant ya different **bonuses when Ascending**.'),
      // ── Highlight: Beato ──
      A('See dat **Beato**?', { highlights: [BEATO] }),
      A("She's one of dose Heroes dat can Ascend!", { highlights: [BEATO] }),
      // ── Highlight: das eigene Deck ──
      A("Check out ya deck - ya'll need de cards in dere, and it'll show ya exactly how to get her Ascended!", { highlights: [DECK] }),
      A("Now - find out how to win dis lil' puzzle, will ya?!", { highlights: [DECK] }),
    ],
    outro: [
      A("Daaaat's it, dat's a good lil' minion!"),
      A("Alrighty - as promised, ya're now my *official* minion!"),
      A("Dat means ya're now **allowed** to use my Golds in games, earn **delicious, delicious** {#fad54a:**Smug Coins**} with games, and bring 'em to me in my {#fad54a:**Shop**}!"),
      A("And don't worry about de Golds - it aaaaaall finds its way back to the GRRRRREAT Antonia again anyway, khehehehehe!"),
    ],
    };
  })(),
};

window.canCardTypeEnterSection = canCardTypeEnterSection;
window.typeColor = typeColor;
window.typeClass = typeClass;
window.sortDeckCards = sortDeckCards;
window.shuffleArray = shuffleArray;
window.AppContext = AppContext;
window.Notification = Notification;
window.CardMini = CardMini;
// Die EINE Anschlussstelle für alles über dem Kartenbild (Rarity-Effekt, Skin-Holo, Vollbild-Schraffur): CardFoil → RarityLayer.
window.CardFoil = CardFoil;
window.GlanzBand = GlanzBand;      // v1264
window.LotsenGlanz = LotsenGlanz;  // v1264
// ★ v1206: Zonen-Einschlag. Kampfbrett und Puzzle-Editor rufen
// dieselbe Funktion — es gibt nur EINE Stelle, die den Effekt kennt.
window.spawnZoneLandFx = spawnZoneLandFx;
window.spawnZoneLandFxAt = spawnZoneLandFxAt;
window.spawnZoneLandFxBatch = spawnZoneLandFxBatch;
window.applyHandTilt = applyHandTilt;
window.setHandDragFlag = setHandDragFlag;
window.handDropIndex = handDropIndex;
window.handMove = handMove;
window.handItemsWithGap = handItemsWithGap;
window.clearHandTilt = clearHandTilt;
// ★ v1233: EIN Faecher fuer Duell und Editor — Geometrie, Stilobjekt
// und der Messhelfer fuer Fluege, die eine gedrehte Karte anpeilen.
window.handFanGeometry = handFanGeometry;
window.handFanStyle = handFanStyle;
window.handFanMaxLift = handFanMaxLift;
window.handFanCardBox = handFanCardBox;
window.playCardDragSFX = playCardDragSFX;
window.zoneLandStyle = zoneLandStyle;
window.VolumeControl = VolumeControl;

// Eigenes Dropdown statt `<select>`: das native Auswahlfenster malt das Betriebssystem — auf Android holt es im Vollbild die Systemleiste
// („Programme anzeigen / Zurueck") nach oben, und seine Eintraege nutzen nicht die Pixel-Emoji-Schrift (📋 blieb System-Emoji).
// `options`: [{ value, label, disabled? }] (disabled = Trennzeile), `onChange(value)`.
function PPDropdown({ value, options, onChange, style, className = 'select', minWidth, disabled, title }) {
  const [offen, setOffen] = useState(false);
  const [pos, setPos] = useState(null);
  const knopf = useRef(null);
  const liste = useRef(null);
  const aktuell = (options || []).find(o => o.value === value);
  useEffect(() => {
    if (!offen) return;
    const zu = (e) => { if (knopf.current && knopf.current.contains(e.target)) return; if (liste.current && liste.current.contains(e.target)) return; setOffen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOffen(false); };
    document.addEventListener('pointerdown', zu, true); window.addEventListener('keydown', esc, true); window.addEventListener('resize', () => setOffen(false), { once: true });
    return () => { document.removeEventListener('pointerdown', zu, true); window.removeEventListener('keydown', esc, true); };
  }, [offen]);
  const auf = () => {
    if (disabled) return;
    if (offen) { setOffen(false); return; }
    const r = knopf.current.getBoundingClientRect();
    const platzUnten = window.innerHeight - r.bottom - 8;
    const hoch = Math.max(120, Math.min(window.innerHeight - 16, 320));
    const nachUnten = platzUnten >= Math.min(hoch, 200) || r.top < platzUnten;
    const rechts = r.left > window.innerWidth / 2;
    setPos({ left: rechts ? undefined : Math.max(4, r.left), right: rechts ? Math.max(4, window.innerWidth - r.right) : undefined, width: r.width, top: nachUnten ? r.bottom + 2 : undefined, bottom: nachUnten ? undefined : window.innerHeight - r.top + 2, maxHeight: Math.max(100, (nachUnten ? platzUnten : r.top - 8)) });
    setOffen(true);
  };
  return (
    <>
      <button type="button" ref={knopf} className={className} onClick={auf} aria-haspopup="listbox" aria-expanded={offen} disabled={disabled} title={title}
        style={{ textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth, fontFamily: 'inherit', ...style }}>
        {aktuell ? aktuell.label : ''}
      </button>
      {offen && pos && ReactDOM.createPortal(
        <div ref={liste} role="listbox" style={{ position: 'fixed', left: pos.left, right: pos.right, top: pos.top, bottom: pos.bottom, minWidth: Math.max(pos.width, 160), maxHeight: pos.maxHeight, overflowY: 'auto', zIndex: 100001, background: 'var(--bg2)', border: '2px solid var(--player-color)', boxSizing: 'border-box' }}>
          {(options || []).map((o, i) => o.disabled
            ? <div key={'t' + i} style={{ padding: '4px 10px', fontSize: 11, color: 'var(--text2)', whiteSpace: 'nowrap' }}>{o.label}</div>
            : <button type="button" key={o.value} role="option" aria-selected={o.value === value} onClick={() => { setOffen(false); if (o.value !== value) onChange(o.value); }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', fontSize: 12, fontFamily: 'inherit', whiteSpace: 'nowrap', border: 'none', borderBottom: '1px solid var(--bg4)', background: o.value === value ? 'var(--bg4)' : 'transparent', color: o.value === value ? 'var(--player-color)' : 'var(--text)', cursor: 'pointer', fontFamily: 'inherit' }}>
                {o.label}
              </button>)}
        </div>, document.body)}
    </>
  );
}
window.PPDropdown = PPDropdown;

// Drop-in-Ersatz fuer `<select>` MIT `<option>`-Kindern (und `<optgroup>`): gleiche Props (`value`, `onChange(e)` mit `e.target.value`, `className`, `style`,
// `disabled`, `title`), aber das eigene Pixel-Auswahlfenster statt des nativen — kein Android-Systemfenster im Vollbild, Pixel-Emoji in den Eintraegen.
function _ppSelectText(n) {
  if (n == null || n === false || n === true) return '';
  if (Array.isArray(n)) return n.map(_ppSelectText).join('');
  if (typeof n === 'object' && n.props) return _ppSelectText(n.props.children);
  return String(n);
}
function _ppSelectOptionen(children, aus) {
  React.Children.forEach(children, (c) => {
    if (!c || typeof c !== 'object') return;
    if (c.type === React.Fragment) { _ppSelectOptionen(c.props.children, aus); return; }
    if (c.type === 'optgroup') { aus.push({ value: '__gruppe' + aus.length, disabled: true, label: c.props.label || '' }); _ppSelectOptionen(c.props.children, aus); return; }
    if (c.type === 'option') {
      const label = _ppSelectText(c.props.children);
      aus.push({ value: String(c.props.value != null ? c.props.value : label), disabled: !!c.props.disabled, label });
    }
  });
  return aus;
}
function PPSelect({ value, onChange, children, className, style, disabled, title }) {
  const options = _ppSelectOptionen(children, []);
  return (
    <PPDropdown value={value == null ? '' : String(value)} options={options} className={className} style={style} disabled={disabled} title={title}
      onChange={(v) => { if (onChange) onChange({ target: { value: v }, currentTarget: { value: v } }); }} />
  );
}
window.PPSelect = PPSelect;

// Farbwahl aus der Spielpalette statt `<input type="color">` (das System-Farbfenster: auf Android ausserhalb des Spiels, nicht Pixelart, freie Farben).
// Es gibt nur die 256 Palettenfarben — genau die, auf die das Profil die Namensfarbe ohnehin einrastet (`ppSnap`).
function PPColorPicker({ value, onChange, style }) {
  const [offen, setOffen] = useState(false);
  const [pos, setPos] = useState(null);
  const knopf = useRef(null);
  const feld = useRef(null);
  const palette = window.PP_PALETTE || [];
  const aktuell = String(value || '').toLowerCase();
  useEffect(() => {
    if (!offen) return undefined;
    const zu = (e) => { if (knopf.current && knopf.current.contains(e.target)) return; if (feld.current && feld.current.contains(e.target)) return; setOffen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOffen(false); };
    document.addEventListener('pointerdown', zu, true); window.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', zu, true); window.removeEventListener('keydown', esc, true); };
  }, [offen]);
  const auf = () => {
    if (offen) { setOffen(false); return; }
    const r = knopf.current.getBoundingClientRect();
    const untenPlatz = window.innerHeight - r.bottom - 8;
    const nachUnten = untenPlatz >= 260 || r.top < untenPlatz;
    setPos({ left: Math.max(4, Math.min(r.left, window.innerWidth - 300)), top: nachUnten ? r.bottom + 2 : undefined, bottom: nachUnten ? undefined : window.innerHeight - r.top + 2, maxHeight: Math.max(120, nachUnten ? untenPlatz : r.top - 8) });
    setOffen(true);
  };
  return (
    <>
      <button type="button" ref={knopf} onClick={auf} aria-haspopup="dialog" aria-expanded={offen} title="Pick a colour"
        style={{ width: 44, height: 34, border: '2px solid var(--bg4)', padding: 3, cursor: 'pointer', background: 'var(--bg)', ...style }}>
        <span style={{ display: 'block', width: '100%', height: '100%', background: value || '#000000' }} />
      </button>
      {offen && pos && ReactDOM.createPortal(
        <div ref={feld} role="dialog" style={{ position: 'fixed', left: pos.left, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight, overflowY: 'auto', zIndex: 100001, background: 'var(--bg2)', border: '2px solid var(--player-color)', padding: 6, boxSizing: 'border-box', display: 'grid', gridTemplateColumns: 'repeat(16, 18px)', gap: 2 }}>
          {palette.map((c) => (
            <button type="button" key={c} onClick={() => { setOffen(false); if (c.toLowerCase() !== aktuell && onChange) onChange(c); }} title={c}
              style={{ width: 18, height: 18, padding: 0, cursor: 'pointer', background: c, border: 'none', boxShadow: c.toLowerCase() === aktuell ? '0 0 0 2px #ffffff, 0 0 0 4px #000000' : 'none', position: 'relative', zIndex: c.toLowerCase() === aktuell ? 1 : 0 }} />
          ))}
        </div>, document.body)}
    </>
  );
}
window.PPColorPicker = PPColorPicker;

// Eigene Rueckfrage-/Eingabefenster statt `window.confirm` / `window.prompt` (System-Dialoge verlassen auf Android das Vollbild). Beide liefern ein Promise:
// `ppConfirm(text, opts)` → true/false, `ppPrompt(text, vorgabe, opts)` → Text oder null (Abbrechen).
function PPDialogBox({ text, eingabe, vorgabe, okText, abbruchText, gefahr, fertig }) {
  const [wert, setWert] = useState(vorgabe || '');
  const eingabeRef = useRef(null);
  useEffect(() => { if (eingabe && eingabeRef.current) { eingabeRef.current.focus(); eingabeRef.current.select(); } }, [eingabe]);
  const ok = () => fertig(eingabe ? wert : true);
  const nein = () => fertig(eingabe ? null : false);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { e.preventDefault(); nein(); } else if (e.key === 'Enter') { e.preventDefault(); ok(); } };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  });
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100002, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,6,12,.8)' }} onClick={nein}>
      <div onClick={(e) => e.stopPropagation()} style={{ minWidth: 260, maxWidth: 'min(92vw, 420px)', padding: '16px 18px', background: 'var(--bg2)', border: '3px solid ' + (gefahr ? 'var(--danger)' : 'var(--accent)'), textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5, marginBottom: 12, whiteSpace: 'pre-wrap' }}>{text}</div>
        {eingabe && <input ref={eingabeRef} data-pp-tastatur="an" className="input" value={wert} onChange={(e) => setWert(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', marginBottom: 12, fontSize: 13 }} />}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className={'btn' + (gefahr ? ' btn-danger' : ' btn-success')} style={{ padding: '8px 22px', fontSize: 12 }} onClick={ok}>{okText || 'OK'}</button>
          {abbruchText !== false && <button className="btn" style={{ padding: '8px 22px', fontSize: 12 }} onClick={nein}>{abbruchText || 'Cancel'}</button>}
        </div>
      </div>
    </div>
  );
}
function _ppDialogOeffnen(props) {
  return new Promise((aufloesen) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    let root = null;
    const zu = (v) => { try { if (root && root.unmount) root.unmount(); else ReactDOM.unmountComponentAtNode(host); } catch (e) {} host.remove(); aufloesen(v); };
    const el = React.createElement(PPDialogBox, { ...props, fertig: zu });
    if (ReactDOM.createRoot) { root = ReactDOM.createRoot(host); root.render(el); } else ReactDOM.render(el, host);
  });
}
window.ppConfirm = (text, opts) => _ppDialogOeffnen({ text, ...(opts || {}) });
// Hinweis mit nur einem OK-Knopf (z. B. „Server ist voll“).
window.ppHinweis = (text, opts) => _ppDialogOeffnen({ text, abbruchText: false, ...(opts || {}) });
// ── KARTEN VORWAERMEN (tropfenweise, siehe CardImageShim.warmDrip) ───────────────────────────────────────────────────────────────────────
// Tutorial-Karten: einmal pro Sitzung holen (Server rechnet die Liste aus den Missionen) und im Leerlauf nach und nach bereitlegen.
let _ppTutorialWarm = false;
window.ppTutorialVorwaermen = async () => {
  if (_ppTutorialWarm) return null;
  _ppTutorialWarm = true;
  try {
    const r = await fetch('/api/tutorial-assets', { headers: window.AUTH_TOKEN ? { 'x-auth-token': window.AUTH_TOKEN } : {} });
    if (!r.ok) { _ppTutorialWarm = false; return null; }
    const a = await r.json();
    if (window.CardImageShim && window.CardImageShim.warmDrip) window.CardImageShim.warmDrip(a.cards, { heroes: a.heroes, abilities: a.abilities, delay: 1200 });
    return a;
  } catch (e) { _ppTutorialWarm = false; return null; }
};
// Kartenliste eines Gegner-/Beispiel-Decks (`{cards, heroes, abilities}` vom Server, Feld `warm`): `keep` falsch = nur zeichnen und merken.
window.ppDeckVorwaermen = (w, keep) => {
  if (!w || !Array.isArray(w.cards) || !(window.CardImageShim && window.CardImageShim.warmDrip)) return;
  window.CardImageShim.warmDrip(w.cards, { heroes: w.heroes, abilities: w.abilities, keep: keep !== false, delay: 1500, front: true });
};

window.ppPrompt = (text, vorgabe, opts) => _ppDialogOeffnen({ text, eingabe: true, vorgabe, ...(opts || {}) });
window.CardTooltipContent = CardTooltipContent;
window.useCardTooltip = useCardTooltip;
window.useStickyHoverFlag = useStickyHoverFlag;
window.showGameTooltip = showGameTooltip;
window.showCursorTooltip = showCursorTooltip;
window.hideGameTooltip = hideGameTooltip;
window.GameTooltip = GameTooltip;
window.StatusBadges = StatusBadges;
window.BuffColumn = BuffColumn;
window.TextBox = TextBox;
window.showTextBox = showTextBox;
// Die Kampagnen-Dialogbox (app-campaign.jsx) baut auf DENSELBEN
// Textbausteinen auf wie die Tutorial-Textbox — gleiche Auszeichnung
// (**fett**, *kursiv*, {purple:…}), gleicher Schreibmaschineneffekt.
window.parseInlineMarkdown = parseInlineMarkdown;
window.renderMarkdownSlice = renderMarkdownSlice;
window.applyShake = applyShake;
window.TUTORIAL_SCRIPTS = TUTORIAL_SCRIPTS;
window.useAntoniaPresent = useAntoniaPresent;
window.isAntoniaPresent = isAntoniaPresent;
window.setAntoniaPresent = setAntoniaPresent;
window.tutorialStartsWithAntonia = tutorialStartsWithAntonia;
// Tutorial-Gegner: Monia Bot oder Antonia (s. `setTutorialGegner`).
window.setTutorialGegner = setTutorialGegner;
window.useTutorialGegner = useTutorialGegner;
window.tutorialErsterSprecher = tutorialErsterSprecher;
// Tutorial: Helden-Figuren erst nach dem Gespraech (s. `setTutorialFigurenGesperrt`).
window.setTutorialFigurenGesperrt = setTutorialFigurenGesperrt;
window.useTutorialFigurenGesperrt = useTutorialFigurenGesperrt;
window.setTapTooltip = setTapTooltip;
// v1166: Doppelschulen-Filter fuer Deck-Builder und Puzzle-Macher.
window.istDoppelKarte = istDoppelKarte;
window.doppelFilterMoeglich = doppelFilterMoeglich;
window.doppelFilterAnwenden = doppelFilterAnwenden;

// CamelCase-Namen (Avatare) mit Leerzeichen anzeigen: "SmugEvil" -> "Smug Evil", "FTGunslinger" -> "FT Gunslinger".
// Entspricht avatarDisplayName() in server.js.
function ppCamelSpaces(s) {
  return String(s == null ? '' : s).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').replace(/([A-Za-z])(\d)/g, '$1 $2');
}


// ═══ Sprach-Flagge (Login + Hauptmenü): Pixelart-Sprites, Klick wechselt EN <-> DE ═══
function LangFlag({ menu }) {
  const lang = (window.PP_I18N && window.PP_I18N.get()) || 'en';
  const next = lang === 'en' ? 'de' : 'en';
  const stripes = [];
  if (lang === 'en') {
    // US-Flagge 19×10 Zellen: 7 rote/6 weisse Streifen (vereinfacht auf 10 Reihen), blaues Feld oben links
    for (let y = 0; y < 10; y++) stripes.push(<rect key={'s' + y} x="0" y={y} width="19" height="1" fill={y % 2 === 0 ? '#b21a29' : '#ffffff'} />);
    stripes.push(<rect key="c" x="0" y="0" width="8" height="5" fill="#2b457e" />);
    [[1,1],[3,1],[5,1],[2,3],[4,3],[6,3]].forEach(([x, y]) => stripes.push(<rect key={'t' + x + y} x={x} y={y} width="1" height="1" fill="#ffffff" />));
  } else {
    stripes.push(<rect key="a" x="0" y="0" width="19" height="3.34" fill="#000000" />);
    stripes.push(<rect key="b" x="0" y="3.34" width="19" height="3.33" fill="#c80000" />);
    stripes.push(<rect key="c" x="0" y="6.67" width="19" height="3.33" fill="#ffd61a" />);
  }
  return (
    <button className={"lang-flag-btn" + (menu ? " lang-flag-btn--menu" : "")} data-pp-px="aus" onClick={() => { if (window.playSFX) window.playSFX('ui_click'); const next = lang === 'en' ? 'de' : 'en'; if (window.AUTH_TOKEN && window.api) window.api('/profile/lang', { method: 'POST', body: JSON.stringify({ lang: next }) }).catch(() => {}); window.PP_I18N.set(next); }}
      title={lang === 'en' ? 'Language: English (click for Deutsch)' : 'Sprache: Deutsch (Klick für English)'} aria-label={'Language ' + next}>
      <svg viewBox="0 0 19 10" width="38" height="20" shapeRendering="crispEdges" style={{ imageRendering: 'pixelated', display: 'block' }}>{stripes}</svg>
    </button>
  );
}
window.LangFlag = LangFlag;
