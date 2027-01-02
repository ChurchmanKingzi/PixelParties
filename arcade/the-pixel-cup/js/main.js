// THE PIXEL CUP: Takt, Zustände (Titel, Auswahl, Kampf, Pause, Ergebnis), Steuerung und Ton. Ein Arena-Kampf eins gegen eins gegen den Computer (Spielgestalter 1.1.2027).
// Aufbau: helden.js Kämpfer, Werte, Skins · arenen.js Arenen und Kampfflächen · figur.js Bewegungen und Übergänge · kampf.js Fähigkeiten, Schaden, Effekte ·
// objekte.js Felsen und Stacheln · karian.js Schlangenschwert · falter.js Beatos Falter, Kätzchen, Windstoß · cpu.js Computergegner · duell.js Runden · bild.js Figuren und Effekte · schirme.js Kampfanzeige und Auswahl · ton.js Klänge. Der Kern (alles bis duell.js)
// zeichnet nicht und läuft in Node (test/the-pixel-cup.test.js).
// Steuerung: Pfeiltasten oder rechte Maustaste (auch gehalten) laufen, W A S D Fähigkeiten, Esc Pause. Mit den Pfeiltasten zielt man, wohin man läuft bzw. schaut;
// wer mit der Maus läuft, zielt mit dem Zeiger. Testhilfe: ?monia&gegner=bartas&arena=hoehle startet sofort (dazu &look=delusional-monia&gegnerlook=…), ?schau lässt den Computer beide spielen.
import { Eingabe } from '../../shared/eingabe.js';
import { ladeSchrift, text, breite } from '../../shared/schrift.js';
import { rahmen, raster } from '../../shared/kasten.js';
import { klang, musik, verlassen, menueOffen, freigabe, meineSkins } from '../../shared/bruecke.js';
import { ladeBild } from '../../shared/sprites.js';
import { ladebild } from '../../shared/ladebild.js';
import { DT, richtung, Figur } from './figur.js';
import { Bild } from './bild.js';
import { Duell, AUFTAKT, LOS } from './duell.js';
import { HELDEN, KOEPFE, TASTEN, looks, lookFrei, gegnerLooks } from './helden.js';
import { ARENEN, WELT } from './arenen.js';
import { Schirme, B, H, SPIELER, CPU } from './schirme.js';
import { ton, ladeTon } from './ton.js';

const feld = document.getElementById('feld'), g = feld.getContext('2d', { alpha: false }), adr = new URLSearchParams(location.search), ein = new Eingabe(window); g.imageSmoothingEnabled = false;
const welt = document.createElement('canvas'); welt.width = B / 2; welt.height = H / 2; const w = welt.getContext('2d', { alpha: false });
const BEWEGUNGEN = { monia: ['idle', 'flug', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], bartas: ['idle', 'lauf', 'w', 'a', 'los', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], beato: ['idle', 'lauf', 'w', 'a', 's', 'falter', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], karian: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'] };
const EFFEKTE = ['aura', 'beben', 'boe', 'explosion', 'explosion-klein', 'explosion-gross', 'falter', 'faustknall', 'fels', 'glitzer', 'kaetzchen', 'kreuz', 'platzen', 'stachel', 'stern', 'sternknall', 'verwandlung', 'verwandlung-gross', 'wirbel'], ARENA = Object.keys(ARENEN);
const blaetter = {}, figurblaetter = Object.fromEntries(KOEPFE.map(k => [k, {}])), bilder = {};
const klick = () => klang('ui_click', { volume: 1 });

let zustand = 'titel', nr = 0, zeit = 0, knoepfe = [], duell = null, bild = null, schirme = null, wartet = false, cam = [40, 38], ziel = null, maus = null, mitMaus = false, endeUhr = 0, titelfiguren = [];
const wahl = { ich: 0, gegner: 1, arena: 0, ichLook: Object.fromEntries(KOEPFE.map(k => [k, k])), gegnerLook: Object.fromEntries(KOEPFE.map(k => [k, k])) };      // …Look: gewähltes Aussehen je Kämpfer
let besitz = new Set(), gewarnt = -9;      // freigeschaltete Skins des Spielers; wann er zuletzt ein gesperrtes Aussehen wählen wollte

// ── Aussehen ──
const ichLook = () => wahl.ichLook[KOEPFE[wahl.ich]], gegnerLook = () => wahl.gegnerLook[KOEPFE[wahl.gegner]];
/** Was der Kämpfer auf dem Auswahlschirm tragen kann: [{ look, frei }]. */
const auswahl = (id) => (zustand === 'gegner' ? gegnerLooks(id, KOEPFE[wahl.ich], ichLook()).map(look => ({ look, frei: true })) : looks(id).map(look => ({ look, frei: lookFrei(id, look, besitz) })));
function gegnerAnders() { for (const id of KOEPFE) { const L = gegnerLooks(id, KOEPFE[wahl.ich], ichLook()); if (!L.includes(wahl.gegnerLook[id])) wahl.gegnerLook[id] = L[0]; } }      // im Spiegelkampf nie dasselbe Aussehen
function lookWechsel(schritt) { const id = KOEPFE[nr], L = auswahl(id).map(a => a.look), W = zustand === 'ich' ? wahl.ichLook : wahl.gegnerLook; if (L.length < 2) return; W[id] = L[(L.indexOf(W[id]) + schritt + L.length) % L.length]; klick(); }

// ── Ablauf ──
const gehe = (z) => { zustand = z; if (z === 'ich') meineSkins().then(s => { besitz = s; }); if (z === 'gegner') { for (const id of KOEPFE) wahl.gegnerLook[id] = id; gegnerAnders(); } nr = z === 'ich' ? wahl.ich : z === 'gegner' ? wahl.gegner : z === 'arena' ? wahl.arena : 0; if (z === 'titel' || z === 'ich' || z === 'gegner' || z === 'arena') musik('champion'); };
function kampfBeginnt() {
  const w = { ich: KOEPFE[wahl.ich], gegner: KOEPFE[wahl.gegner], arena: ARENA[wahl.arena], ichLook: ichLook(), gegnerLook: gegnerLook() }; duell = new Duell(figurblaetter, w, [adr.has('schau') ? {} : null, {}]); ziel = null; mitMaus = false; schirme.spur = [1, 1]; cam = null;
  musik(HELDEN[w.gegner].musik); zustand = 'kampf';
}
const MENU = {
  titel: () => [['Fight!', () => gehe('ich')], ['Back to Pixel Parties', verlassen]],
  pause: () => [['Resume', () => { zustand = 'kampf'; }], ['Restart match', kampfBeginnt], ['Choose fighters', () => gehe('ich')], ['Quit to title', () => gehe('titel')]],
  ende: () => [['Rematch', kampfBeginnt], ['Choose fighters', () => gehe('ich')], ['Back to title', () => gehe('titel')]],
};
const VOR = { ich: () => { const id = KOEPFE[nr]; if (!lookFrei(id, wahl.ichLook[id], besitz)) { gewarnt = zeit; klang('ui_error', { volume: 1 }); return false; } wahl.ich = nr; gehe('gegner'); }, gegner: () => { wahl.gegner = nr; gehe('arena'); }, arena: () => { wahl.arena = nr; kampfBeginnt(); } }, ZURUECK = { ich: 'titel', gegner: 'ich', arena: 'gegner' };
const anzahl = () => (VOR[zustand] ? (zustand === 'arena' ? ARENA.length : KOEPFE.length) : MENU[zustand] ? MENU[zustand]().length : 0);
function druecke(i) {
  if (wartet || i >= anzahl()) return; nr = i;
  if (VOR[zustand]) { if (VOR[zustand]() !== false) ton('wahl'); return; }
  klick(); const tu = MENU[zustand]()[i][1]; if (zustand === 'titel' && tu !== verlassen) { wartet = true; alles.then(() => { wartet = false; if (zustand === 'titel') tu(); }); } else tu();
}
function menueTakt() {
  const n = anzahl(), vorher = nr, quer = !!VOR[zustand];
  if (ein.neu('Escape')) { klick(); if (zustand === 'titel') verlassen(); else if (zustand === 'pause') zustand = 'kampf'; else gehe(ZURUECK[zustand] || 'titel'); return; }
  if (zustand === 'ich' || zustand === 'gegner') for (const t of TASTEN) if (ein.neu('Key' + t.toUpperCase())) schirme.zeige(t);      // in der Auswahl führen W A S D die Fähigkeiten vor, gewechselt wird nur mit Pfeiltasten und Maus
  const auswahlschirm = zustand === 'ich' || zustand === 'gegner'; if (auswahlschirm) { if (ein.neu('ArrowUp')) lookWechsel(-1); if (ein.neu('ArrowDown')) lookWechsel(1); }      // links/rechts der Kämpfer, hoch/runter sein Aussehen
  if (quer ? (ein.neu('ArrowLeft') || (!auswahlschirm && ein.neu('ArrowUp'))) : ein.neu('ArrowUp', 'KeyW')) nr = (nr + n - 1) % n; if (quer ? (ein.neu('ArrowRight') || (!auswahlschirm && ein.neu('ArrowDown'))) : ein.neu('ArrowDown', 'KeyS')) nr = (nr + 1) % n; if (nr !== vorher) klick();
  if (ein.neu('Enter', 'Space')) druecke(nr);
}

// ── Maus ──
const ort = (e) => { const r = feld.getBoundingClientRect(); return [(e.clientX - r.left) * B / r.width, (e.clientY - r.top) * H / r.height]; };
const treffer = ([x, y]) => knoepfe.findIndex(([a, b, c, d]) => x >= a && x < a + c && y >= b && y < b + d);
const vorfuehrung = ([x, y]) => (schirme && schirme.felder || []).findIndex(([a, b, c, d]) => x >= a && x < a + c && y >= b && y < b + d);      // Klick auf eine Fähigkeit in der Liste
const lookfeld = ([x, y]) => (schirme && schirme.lookfelder || []).findIndex(([a, b, c, d]) => x >= a && x < a + c && y >= b && y < b + d);      // Klick auf ein Aussehen
const inWelt = ([x, y]) => [x / 2 + (cam ? cam[0] : 0), y / 2 + (cam ? cam[1] : 0)];
window.addEventListener('contextmenu', (e) => e.preventDefault());
feld.addEventListener('pointerdown', (e) => { const p = ort(e); maus = p; if (zustand === 'kampf') { if (e.button === 2) { ziel = inWelt(p); mitMaus = true; zeigerMarke = { x: ziel[0], y: ziel[1], t: 0 }; try { feld.setPointerCapture(e.pointerId); } catch (f) { /* nur Komfort */ } } return; } if (e.button === 0) { const i = treffer(p); if (i >= 0) druecke(i); else if (zustand === 'ich' || zustand === 'gegner') { const t = vorfuehrung(p), l = lookfeld(p), id = KOEPFE[nr]; if (t >= 0) schirme.zeige(TASTEN[t]); if (l >= 0) { (zustand === 'ich' ? wahl.ichLook : wahl.gegnerLook)[id] = auswahl(id)[l].look; klick(); } } } });
feld.addEventListener('pointermove', (e) => { maus = ort(e); if (zustand === 'kampf') { feld.style.cursor = 'crosshair'; if (e.buttons & 2) { ziel = inWelt(maus); mitMaus = true; } return; } const i = treffer(maus); if (i >= 0 && i !== nr) { nr = i; klick(); } feld.style.cursor = i >= 0 || ((zustand === 'ich' || zustand === 'gegner') && (vorfuehrung(maus) >= 0 || lookfeld(maus) >= 0)) ? 'pointer' : 'default'; });
ein.beiVerlust = () => { if (zustand === 'kampf' && !adr.has('schau')) { zustand = 'pause'; nr = 0; } };
let zeigerMarke = null;

// ── Kampf ──
let gehaltenTaste = null, gehaltenSeit = 0;
/** Was der Spieler gerade will, als { x, y, taste, blick } für das Duell. */
function eingabe() {
  const f = duell.ich; let x = (ein.an('ArrowRight') ? 1 : 0) - (ein.an('ArrowLeft') ? 1 : 0), y = (ein.an('ArrowDown') ? 1 : 0) - (ein.an('ArrowUp') ? 1 : 0), blick = null;
  if (x || y) { ziel = null; mitMaus = false; } else if (ziel) { x = ziel[0] - f.x; y = (ziel[1] - f.y) / .8; if (Math.hypot(x, y) < 3) { ziel = null; x = y = 0; } }
  if (mitMaus && maus) { const [mx, my] = inWelt(maus), dx = mx - f.x, dy = my - (f.y - 14); if (Math.hypot(dx, dy) > 4) blick = richtung(dx, dy); }
  const code = (t) => 'Key' + t.toUpperCase(); let taste = TASTEN.find(t => ein.neu(code(t))) || null; if (taste) { gehaltenTaste = taste; gehaltenSeit = zeit; } else if (gehaltenTaste && ein.an(code(gehaltenTaste))) { if (zeit - gehaltenSeit > .25 && f.bereit && !(f.katze > 0)) taste = gehaltenTaste; } else gehaltenTaste = null;      // gehalten: immer wieder
  return { x, y, taste, blick, halt: gehaltenTaste };      // halt: Beatos Schmetterlingsgestalt dauert, solange S gedrückt ist
}
let rest = 0;
function kampfTakt(dt) {
  if (ein.neu('Escape', 'KeyP')) { zustand = 'pause'; nr = 0; klick(); return; }
  const e = eingabe(), runde = duell.runde; for (rest += dt; rest >= DT; rest -= DT) { duell.schritt(DT, e); e.taste = null; for (const [n, x] of duell.k.klaenge.splice(0)) ton(n, x); }
  if (duell.runde !== runde) { ziel = null; schirme.spur = [1, 1]; cam = null; }
  if (duell.phase === 'ende') { zustand = 'ende'; nr = 0; endeUhr = 0; musik(duell.gewonnen ? 'win' : 'defeat'); ton(duell.gewonnen ? 'sieg' : 'niederlage'); }
}
/** Die Kamera folgt der Mitte beider Kämpfer, der Spieler bleibt immer im Bild. */
function kamera(dt) {
  const [a, b] = duell.k.figuren, W = B / 2, h = H / 2, zx = a.x * .55 + b.x * .45 - W / 2, zy = a.y * .55 + b.y * .45 - 12 - h / 2, neu = !cam; if (neu) cam = [zx, zy];
  const f = neu ? 1 : 1 - Math.exp(-dt * 5); cam[0] += (zx - cam[0]) * f; cam[1] += (zy - cam[1]) * f; cam[0] = Math.max(a.x - W + 24, Math.min(a.x - 24, cam[0])); cam[0] = Math.max(0, Math.min(WELT[0] - W, cam[0])); cam[1] = Math.max(0, Math.min(WELT[1] - h, cam[1]));
}
function maleKampf(dt, anzeige = true) {
  const k = duell.k; kamera(dt); const r = k.ruckeln, x = Math.round(cam[0]) + (r > .5 ? Math.round(Math.sin(k.zeit * 90) * r * .45) : 0), y = Math.round(cam[1]) + (r > .5 ? Math.round(Math.cos(k.zeit * 77) * r * .35) : 0);
  w.setTransform(1, 0, 0, 1, 0, 0); w.fillStyle = '#08060c'; w.fillRect(0, 0, B / 2, H / 2); w.setTransform(1, 0, 0, 1, -x, -y); w.drawImage(bilder[ARENEN[duell.wahl.arena].bild], 0, 0); k.ringe = [SPIELER, CPU];
  if (zeigerMarke) { zeigerMarke.t += dt; const p = zeigerMarke.t / .35; if (p >= 1) zeigerMarke = null; else { bild.ellipse(zeigerMarke.x, zeigerMarke.y, 8 - p * 6, 4 - p * 3, '#08060c', 16, .5); bild.ellipse(zeigerMarke.x, zeigerMarke.y, 7 - p * 6, 3.4 - p * 3, '#7fdfff', 16, .6); } }
  bild.kampf(k); w.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(welt, 0, 0, B, H);
  if (!anzeige) return; k.figuren.forEach((f, i) => { if (f.anim !== 'ko') schirme.schild(HELDEN[f.id].name, f.lp, (f.x - x) * 2, Math.max(96, (f.y - y - f.hoehe - Math.max(0, f.z) - 33) * 2), i ? '#ff8566' : '#7fdfff'); }); for (const d of k.dinge) if (d.hp < d.hpMax && d.hp > 0) schirme.hp(d.hp, (d.x - x) * 2, (d.y - y - 44) * 2); schirme.anzeige(duell, dt);
  if (duell.phase === 'auftakt') { const los = duell.t >= LOS, p = Math.min(1, (los ? duell.t - LOS : duell.t) / .15), t = duell.siege[0] === duell.siege[1] && duell.siege[0] ? 'Final round' : 'Round ' + duell.runde; if (los) schirme.ansage('Fight!', 78, 7, ['#fff196', '#f9ac20', '#ee6428', '#b62600'], p); else schirme.ansage(t, 86, 5, undefined, p); if (duell.runde === 1 && !los) hilfe(290); }
  if (duell.phase === 'ko') { if (duell.t < 1.6) schirme.ansage(duell.sieger === -1 || k.figuren.every(f => f.anim === 'ko') ? 'Double K.O.!' : 'K.O.!', 78, 7, ['#ff8566', '#e73b41', '#c80000', '#8b0d0d'], Math.min(1, duell.t / .12)); else { const s = duell.sieger; schirme.ansage(s < 0 ? 'Nobody wins this round' : s === 0 ? 'You win the round!' : `${HELDEN[k.figuren[1].id].name} wins the round!`, 84, 3, s === 1 ? ['#ff8566', '#e73b41', '#8b0d0d'] : undefined); } }
}
function hilfe(y) { const T = [['Arrows / Right-click', 'move'], ['W A S D', 'skills'], ['Esc', 'pause']], b = T.map(([a, c]) => breite(a) + 6 + breite(c)); let x = (B - b.reduce((a, c) => a + c, 0) - 2 * 26) / 2; T.forEach(([a, c], i) => { text(g, a, x, y, { farbe: '#fad54a' }); text(g, c, x + breite(a) + 6, y, { farbe: '#f7e0b5' }); x += b[i] + 26; }); }

// ── Titel, Pause, Ergebnis ──
function knopf(t, x, y, b, an) { rahmen(g, x, y, b, 22, an ? '#fad54a' : '#6b4a2a', an ? '#02398c' : '#14285a'); text(g, t, x + b / 2, y + 8, { an: 'm', farbe: an ? '#ffffff' : '#a89370' }); if (an) for (const s of [0, 1]) schirme.pokal(s ? x + b - 20 : x + 11, y + 6); knoepfe.push([x, y, b, 22]); }
function maleTitel(dt) {
  g.drawImage(bilder.titel, 0, 0, B, H);
  w.setTransform(1, 0, 0, 1, 0, 0); w.globalCompositeOperation = 'copy'; w.drawImage(bilder.titel, 0, 0); w.globalCompositeOperation = 'source-over';      // dasselbe Bild einfach groß, darauf die beiden Rivalen vor dem Pokal
  for (const f of titelfiguren) { f.schritt(dt); f.ereignisse.length = 0; bild.schatten(f); bild.figur(f); } g.drawImage(welt, 0, 0, B, H);
  const d = Math.round(Math.sin(zeit * 1.3) * 1.5); text(g, 'The Pixel Cup', B / 2, 26 + d, { an: 'm', gross: 6, farbe: ['#fff196', '#fad54a', '#f9ac20', '#ee6428', '#b62600'], kontur: '#270d0c' });
  MENU.titel().forEach(([t], i) => knopf(t, B / 2 - 95, 296 + i * 27, 190, i === nr));
  [['Arrows / Right-click', 'move'], ['W A S D', 'skills'], ['Esc', 'pause']].forEach(([k, was], i) => { text(g, k, 12, 316 + i * 13, { farbe: '#fad54a' }); text(g, was, 12 + breite(k) + 6, 316 + i * 13, { farbe: '#a89370' }); }); text(g, 'Prototype', B - 12, 342, { an: 'r', farbe: '#a89370' });
  if (wartet) text(g, 'One moment' + '.'.repeat(1 + Math.floor(zeit * 3) % 3), B - 90, 326, { farbe: '#a89370' });
}
function maleEnde(dt) {
  maleKampf(dt, false); g.fillStyle = raster(g, '#08060c', Math.min(11, endeUhr * 22)); g.fillRect(0, 0, B, H); const s = duell.gewonnen, f = duell.k.figuren[s ? 0 : 1], k = Math.min(1, endeUhr / .3);
  if (s) { const p = bilder.pokal, y = Math.round(74 - (1 - k) * (1 - k) * 60); g.drawImage(p, Math.round(B / 2 - p.width * 1.5), y + 24, p.width * 3, p.height * 3); konfetti(); } else { rahmen(g, B / 2 - 62, 92, 124, 124, CPU, '#14285a'); g.drawImage(schirme.portraet(f.look), B / 2 - 56, 98, 112, 112); }
  schirme.ansage(s ? 'You win the Pixel Cup!' : `${HELDEN[f.id].name} takes the cup ...`, 30, 4, s ? undefined : ['#ff8566', '#e73b41', '#8b0d0d'], k); text(g, `${duell.siege[0]} : ${duell.siege[1]}`, B / 2 + (s ? 130 : 90), 130, { gross: 4, farbe: '#ffffff', kontur: '#270d0c' });
  if (endeUhr > .9) MENU.ende().forEach(([t], i) => knopf(t, B / 2 - 95, 262 + i * 27, 190, i === nr));
}
function konfetti() { const F = ['#fad54a', '#e73b41', '#1ca9fd', '#5bbd7e', '#fc69c6', '#ffffff']; for (let i = 0; i < 70; i++) { const v = 34 + i * 37 % 40, y = (i * 53 % 380 + endeUhr * v) % 380 - 10, x = (i * 97 % B) + Math.sin(endeUhr * 2 + i) * 8; g.fillStyle = F[i % 6]; const breit = Math.floor(endeUhr * 6 + i) % 2; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, breit ? 4 : 2, breit ? 2 : 4); } }

function male(dt) {
  knoepfe = []; menueOffen(zustand !== 'kampf');
  if (zustand === 'titel') maleTitel(dt);
  else if (zustand === 'ich' || zustand === 'gegner') { schirme.kaempfer(zustand === 'ich' ? 0 : 1, nr, zustand === 'ich' ? null : KOEPFE[wahl.ich], zeit, dt, zustand === 'ich' ? wahl.ichLook : wahl.gegnerLook, auswahl(KOEPFE[nr]), zeit - gewarnt); knoepfe = schirme.knoepfe; }
  else if (zustand === 'arena') { schirme.arena(nr, KOEPFE[wahl.ich], KOEPFE[wahl.gegner], zeit, ichLook(), gegnerLook()); knoepfe = schirme.knoepfe; }
  else if (zustand === 'kampf') maleKampf(dt);
  else if (zustand === 'ende') maleEnde(dt);
  else if (zustand === 'pause') { maleKampf(0); g.fillStyle = raster(g, '#08060c', 10); g.fillRect(0, 0, B, H); text(g, 'Paused', B / 2, 84, { gross: 4, an: 'm', farbe: ['#fff196', '#fad54a', '#ee6428'], kontur: '#270d0c' }); MENU.pause().forEach(([t], i) => knopf(t, B / 2 - 95, 140 + i * 29, 190, i === nr)); }
}
let letzte = 0;
function bildtakt(jetzt) {
  requestAnimationFrame(bildtakt); const dt = Math.min((jetzt - letzte) / 1000, .1); if (dt < .012) return; letzte = jetzt; zeit += dt;
  if (zustand === 'kampf') kampfTakt(dt); else { if (zustand === 'ende') { const vor = endeUhr; endeUhr += dt; duell.k.schritt(Math.min(dt, DT * 2)); duell.k.klaenge.length = 0; if (vor > .9) menueTakt(); } else menueTakt(); }
  ein.bildEnde(); male(dt); laden.schleier(g, Math.min(.05, dt));
}

// ── Laden: erst, was der Titel zeigt, dann der Rest ──
const laden = ladebild(document.getElementById('start'), document.getElementById('laden'), feld);
const blatt = async (n) => { const [b, m] = await Promise.all([ladeBild('sprites/' + n + '.png'), fetch('sprites/' + n + '.json').then(r => { if (!r.ok) throw new Error('Fehlt: ' + n); return r.json(); })]); blaetter[n] = { bild: b, m }; const [id, ...a] = n.split('-'); if (figurblaetter[id]) figurblaetter[id][a.join('-')] = m; };
const skinblatt = async (id, look, a) => { if (a === 'falter') { blaetter[look + '-falter'] = { get bild() { return blaetter['beato-falter'].bild; }, get m() { return figurblaetter[id][a]; } }; return; }      // als Schmetterling sieht Beato immer gleich aus
  const q = await ladeBild('sprites/' + look + '-' + a + '.png'); blaetter[look + '-' + a] = { bild: q, get m() { return figurblaetter[id][a]; } }; };      // Zeiten, Düsen … sind die des Originals
const hole = async (n) => { bilder[n] = await ladeBild('sprites/' + n + '.png'); };
let alles = null;
Promise.all([ladeSchrift(), hole('titel'), ...['monia-idle', 'monia-flamme', 'bartas-idle'].map(blatt)]).then(async () => {
  alles = Promise.all([ladeTon(), hole('pokal'), hole('hp'), ...KOEPFE.flatMap(looks).map(l => hole('portraet-' + l)), blatt('beato-fluegel'), ...Object.values(ARENEN).flatMap(a => [hole(a.bild), hole(a.bild + '-klein')]), ...KOEPFE.flatMap(id => BEWEGUNGEN[id].filter(a => !blaetter[id + '-' + a]).map(a => blatt(id + '-' + a))), ...KOEPFE.flatMap(id => looks(id).slice(1).flatMap(look => BEWEGUNGEN[id].map(a => skinblatt(id, look, a)))), ...EFFEKTE.map(e => blatt('fx-' + e))]);
  bild = new Bild(w, blaetter); schirme = new Schirme(g, blaetter, figurblaetter, bilder); schirme.beiKlang = (n, x) => ton(n, x);
  titelfiguren = [new Figur('monia', figurblaetter.monia, 84, 156, 1), new Figur('bartas', figurblaetter.bartas, 236, 156, 3)];
  await freigabe(); gehe('titel');
  const ich = KOEPFE.findIndex(k => adr.has(k)); if (ich >= 0) { await alles; wahl.ich = ich; wahl.gegner = Math.max(0, KOEPFE.indexOf(adr.get('gegner') || KOEPFE[ich ? 0 : 1])); wahl.arena = Math.max(0, ARENA.indexOf(adr.get('arena'))); for (const [n, W, i] of [['look', wahl.ichLook, wahl.ich], ['gegnerlook', wahl.gegnerLook, wahl.gegner]]) if (looks(KOEPFE[i]).includes(adr.get(n))) W[KOEPFE[i]] = adr.get(n); gegnerAnders(); kampfBeginnt(); }
  letzte = performance.now(); male(0); laden.fertig(); requestAnimationFrame(bildtakt); window.__pokal = { get duell() { return duell; }, get zustand() { return zustand; }, alles };
});
