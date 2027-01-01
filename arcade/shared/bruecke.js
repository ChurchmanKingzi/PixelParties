// ARCADE, gemeinsam: Brücke zum Hauptspiel.
// Ein Arcade-Spiel läuft in einem iframe (ArcadeScreen in public/app-arcade.jsx, gleiche Herkunft). Klänge und Musik kommen aus Pixel Parties,
// damit Lautstärke und Stummschaltung des Spielers gelten. Ohne Hauptfenster (Seite direkt geöffnet) bleibt alles stumm, das Spiel läuft trotzdem.
const eltern = () => { try { return window.parent !== window && window.parent.location.origin === window.location.origin ? window.parent : null; } catch (e) { return null; } };

function sende(m) { const p = eltern(); if (p) p.postMessage(Object.assign({ pp: 'arcade-frame' }, m), window.location.origin); }

/** Klang aus public/sounds/<name>.ogg. opts: volume, rate, delay (ms), dedupe (ms, gleicher Name höchstens so oft). */
export function klang(name, opts = {}) {
  const p = eltern();
  if (p && typeof p.playSFX === 'function') { try { p.playSFX(name, { dedupe: 40, category: null, ...opts }); } catch (e) { /* Ton ist nie spielentscheidend */ } }
}
let _track = null;
/** Hintergrundmusik: Datei public/music/bgm_<track>.ogg; null = Menümusik. */
export function musik(track) { if (track === _track) return; _track = track; sende({ type: 'music', track }); }
let _zeitAlt = null, _steht = 0;
/** Wo steht die Musik gerade (Sekunden im Stück)? null = unbekannt (Seite direkt geöffnet) oder sie läuft nicht. Einmal je Bild fragen. */
export function musikZeit() {
  const p = eltern(); let t = null;
  try { t = p && typeof p.__ppBgmZeit === 'function' ? p.__ppBgmZeit(_track) : null; } catch (e) { t = null; }
  if (t == null) { _zeitAlt = null; return null; }
  _steht = t === _zeitAlt ? _steht + 1 : 0; _zeitAlt = t;
  return _steht > 12 ? null : t;                   // steht sie (gesperrter Ton), läuft das Spiel nach eigener Uhr weiter
}
/** Vorstart: Das Hauptspiel lädt ein Arcade-Spiel schon unsichtbar, bevor man es wählt (data-wartet am iframe). Löst ein, sobald es gezeigt wird; sonst sofort. */
export function freigabe() {
  let f = null; try { f = eltern() && window.frameElement; } catch (e) { f = null; }
  if (!f || f.dataset.wartet == null) return Promise.resolve();
  return new Promise((ok) => { const b = new MutationObserver(() => { if (f.dataset.wartet == null) { b.disconnect(); ok(); } }); b.observe(f, { attributes: true, attributeFilter: ['data-wartet'] }); });
}
let _menue = null;
/** Titel/Pause offen? Dann zeigt das Hauptfenster seinen Lautstärke-Knopf. */
export function menueOffen(open) { if (open !== _menue) { _menue = open; sende({ type: 'menu', open }); } }
/** Das Spiel ist durchgespielt: Pixel Parties vergibt die Belohnung (`skins` in spiele.json; der Server gibt sie je Konto nur einmal). So früh wie möglich
 *  rufen, damit nichts verloren geht, wenn jemand den Abspann verlässt; gezeigt wird sie erst mit `abspann` oder beim Verlassen. */
export function abschluss() { sende({ type: 'abschluss' }); }
export function abspann() { sende({ type: 'abspann' }); }
/** Die Skins, die der Spieler in Pixel Parties freigeschaltet hat (Menge der Namen wie in data/skins.json); ohne Anmeldung oder Server leer. */
export function meineSkins() { return fetch('/api/shop/owned', { credentials: 'same-origin' }).then(r => (r.ok ? r.json() : null)).then(d => new Set(d && d.owned && d.owned.skin || [])).catch(() => new Set()); }
/** Zurück ins Hauptmenü von Pixel Parties. */
export function verlassen() { if (eltern()) sende({ type: 'exit' }); else window.location.href = '/'; }
