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
let _menue = null;
/** Titel/Pause offen? Dann zeigt das Hauptfenster seinen Lautstärke-Knopf. */
export function menueOffen(open) { if (open !== _menue) { _menue = open; sende({ type: 'menu', open }); } }
/** Zurück ins Hauptmenü von Pixel Parties. */
export function verlassen() { if (eltern()) sende({ type: 'exit' }); else window.location.href = '/'; }
