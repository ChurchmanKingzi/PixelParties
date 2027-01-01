// HOUR OF THE BEAST: Takt, Zustände (Titel, Intro, Spiel, Pause, Outro, Ende), Steuerung, Ton und Spielstand.
// Ein RPG-Maker-Spiel des Spielgestalters („Dämonenstunde“, 2021), auf Englisch und mit The Root statt des Großen Sataniel. Aufbau: rpg.js Kern (Karte, Ereignisse,
// läuft in Node) · daten/karte.json Ablauf des Originals (tools/import.py) · daten/texte.json alle Texte · bild.js Anzeige · bilderfolge.js Intro und Outro ·
// figuren.js Figuren der Textbox. Textboxen: gemeinsames Dialogfenster (arcade/shared/dialog.js).
// Der Spielstand speichert sich bei jeder Textbox von selbst (localStorage). Kurz vor der Auflösung muss der Spieler den Mörder benennen (tools/anklage.py);
// jede Anklage hat ihr Ende (ENDEN in bilderfolge.js), nur die richtige bringt die Belohnung.
// Davor wählt er immer wieder, was Kris sagt (tools/gespraech.py); das entscheidet still, wer Kris vertraut und was er erfährt. Testhilfe: ?outro=<asriel|rhia|stephen|kris|gehoert>, ?intro, ?skip=<Textkennung> (spult bis dorthin vor).
import { Eingabe } from '../../shared/eingabe.js';
import { ladeSchrift, text, breite } from '../../shared/schrift.js';
import { Dialog } from '../../shared/dialog.js';
import { rahmen, raster } from '../../shared/kasten.js';
import { klang, musik, verlassen, menueOffen, freigabe, abschluss, abspann } from '../../shared/bruecke.js';
import { KlangBank } from '../../shared/klang.js';
import { ladebild } from '../../shared/ladebild.js';
import { Rpg, DT } from './rpg.js';
import { Buehne, B, H, py, ladeKarte, ladeKulissen, dasBild } from './bild.js';
import { Bilderfolge, INTRO, ENDEN, ladeFiguren } from './bilderfolge.js';
import { FIGUREN, WORTE, BETONT, zeile, zeilen } from './figuren.js';

const leinwand = document.getElementById('feld'), g = leinwand.getContext('2d', { alpha: false }), adr = new URLSearchParams(location.search);
const ein = new Eingabe(window), dialog = new Dialog(FIGUREN, { worte: WORTE, betont: BETONT }), bank = new KlangBank('hour-of-the-beast');
const ton = (n, o) => bank.spiele(n, { streu: .02, ...o }), klick = () => klang('ui_click', { volume: 1 });

// ── Spielstand ──
const SPEICHER = 'pp_arcade_hour_of_the_beast', FASSUNG = 6, ANKLAGE = 'f_wer';      // FASSUNG hochzählen, wenn sich karte.json oder der Zustand des Kerns ändert
// { v, stand: Spielstand, anklage: Spielstand vor der Frage nach dem Mörder, enden: [Kennungen der erreichten Enden] }
const lies = () => { try { return JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch (e) { return {}; } };
const schreibe = (o) => { try { localStorage.setItem(SPEICHER, JSON.stringify({ ...lies(), ...o, v: FASSUNG })); } catch (e) { /* ohne Speicher */ } };
const gespeichert = () => { const o = lies(); return o.v === FASSUNG && o.stand ? o : null; };
const speichere = () => schreibe({ stand: spiel.stand() });
const gefunden = () => (lies().enden || []).filter(e => ENDEN[e]);

let karte, texte, folge, spiel = null, titelspiel = null, zustand = 'titel', nr = 0, zeit = 0, knoepfe = [], klickWeiter = false, frage = null, wahlNr = 0, sperre = 0, endeUhr = 0, ende = null, seitSpeichern = 0, ansprechRuhe = 0;      // ansprechRuhe: kurz nach einer Textbox spricht die Taste niemanden an
const buehne = new Buehne(), titelbuehne = new Buehne();

function verarbeite() {
  for (const e of spiel.ereignisse) { if (e.art === 'musik') musik('hotb_' + (e.name || 'stille')); else if (e.art === 'klang') ton(e.name, { laut: e.laut, rate: e.rate, x: e.x, dedupe: e.dedupe || 30, ...(e.dedupe && { streu: .08 }) }); }
  spiel.ereignisse.length = 0;
}
function neuesSpiel() { schreibe({ stand: null, anklage: null }); zustand = 'folge'; musik('hotb_haunted'); folge.starte(INTRO, () => beginne(null)); }
function beginne(stand) { spiel = new Rpg(karte); if (stand) spiel.lade(stand); buehne.fackeln = {}; buehne.cam = null; frage = null; zustand = 'spiel'; verarbeite(); }
function zumTitel() { zustand = 'titel'; nr = 0; spiel = null; frage = null; dialog.zeilen = null; musik('hotb_malice'); }
/** Das Ende zu einer Anklage. Danach steht der Spielstand wieder vor der Frage, damit man jemand anderen beschuldigen kann. */
function outro(wie) {
  ende = ENDEN[wie]; if (ende.geloest) abschluss(); schreibe({ stand: lies().anklage, enden: [...new Set([...gefunden(), wie])] });
  buehne.fackeln = {}; buehne.male(spiel.z); const ab = Math.min(112, Math.round(buehne.cam) + 8), c = document.createElement('canvas'); c.width = 320; c.height = 128; c.ab = ab; c.getContext('2d').drawImage(buehne.c, 0, ab, 320, 128, 0, 0, 320, 128);      // die Flammen malt das Outro selbst, lebendig
  zustand = 'folge'; folge.starte(ende.bilder, () => { zustand = 'ende'; endeUhr = 0; nr = 0; musik('hotb_showdown'); }, c);
}

// ── Textboxen und Auswahl des Kerns ──
function nimmFrage() {
  frage = spiel.z.frage; if (!frage) return;
  if (frage.art === 'ende') { outro(frage.wie); return; }
  const fuss = (py(spiel.z.held) + 16 - buehne.cam) * 2;      // das Fenster verdeckt Kris nie
  dialog.oben = frage.oben ? fuss - 64 > 92 : fuss > H - 92;
  if (frage.art === 'text') { speichere(); if (frage.id === ANKLAGE) schreibe({ anklage: spiel.stand() }); dialog.starte(zeilen(texte[frage.id]), () => { frage = null; ansprechRuhe = .3; spiel.antwort(); }); return; }
  wahlNr = 0; sperre = .25; if (!dialog.offen && texte[frage.text]) { dialog.starte([zeile(texte[frage.text])], null); dialog.zeit = 99; }
}
function waehle(i) { ton('choice1', { laut: .7 }); dialog.zeilen = null; frage = null; eilHalt = false; gehalten = 0; spiel.antwort(i); }
// Eildurchlauf: Wer die Aktionstaste hält, jagt Textboxen und Szene durch. Eine Auswahl hält ihn an, ebenso wenn Kris wieder frei läuft; dann erst loslassen und neu drücken.
const AKTION = ['Enter', 'Space', 'KeyE'], EIL_AB = .4, EIL_BOX = .07, EIL_TEMPO = 6;
let gehalten = 0, eilHalt = false, eilUhr = 0, freiSeit = 0;
function eilt(dt) {
  if (!ein.an(...AKTION)) { gehalten = 0; eilHalt = false; return false; }
  gehalten += dt; freiSeit = zustand === 'spiel' && !frage && spiel.heldFrei ? freiSeit + dt : 0;
  if ((zustand === 'spiel' && frage && frage.art === 'wahl') || freiSeit > .3) { eilHalt = true; gehalten = 0; }
  return !eilHalt && gehalten >= EIL_AB;
}
/** Im Eildurchlauf: Steht die Textbox lange genug, um weiterzublättern? Der Text steht dabei sofort ganz da. */
function eilBlatt(dt) { if (!dialog.offen) { eilUhr = 0; return false; } dialog.zeit = 99; dialog.sperre = 0; eilUhr += dt; if (eilUhr < EIL_BOX) return false; eilUhr = 0; return true; }
function spielTakt(dt) {
  const eil = eilt(dt);
  ansprechRuhe -= dt; let tu = !frage && !spiel.z.frage && ansprechRuhe <= 0 && ein.neu('Enter', 'Space', 'KeyE');      // VOR der Textbox lesen: Der Druck, der sie schließt, darf nicht gleich wieder ansprechen
  if (frage && frage.art === 'wahl') {
    sperre -= dt; const n = frage.worte.length;
    if (ein.neu('ArrowUp', 'KeyW')) { wahlNr = (wahlNr + n - 1) % n; ton('cursor1', { laut: .8 }); } if (ein.neu('ArrowDown', 'KeyS')) { wahlNr = (wahlNr + 1) % n; ton('cursor1', { laut: .8 }); }
    if (sperre <= 0 && ein.neu('Enter', 'Space', 'KeyE')) waehle(wahlNr);
  } else if (frage) dialog.schritt(dt, eil ? eilBlatt(dt) : ein.neu(...AKTION) || klickWeiter, false);
  for (rest += eil && !frage && !spiel.heldFrei ? dt * EIL_TEMPO : dt; rest >= DT; rest -= DT) {
    const dir = ein.an('ArrowUp', 'KeyW') ? 0 : ein.an('ArrowDown', 'KeyS') ? 2 : ein.an('ArrowLeft', 'KeyA') ? 3 : ein.an('ArrowRight', 'KeyD') ? 1 : null;
    spiel.schritt({ dir, tu }); tu = false; buehne.schritt(spiel.z); verarbeite();
    if (spiel.z.frage && !frage) { nimmFrage(); if (zustand !== 'spiel') return; }
  }
  seitSpeichern += dt; if (seitSpeichern > 3 && spiel.heldFrei && !spiel.z.held.rest) { seitSpeichern = 0; speichere(); }
}
/** Zur nächsten Szene springen (Pause): der Kern spult ohne Ton und Anzeige vor. */
function szeneWeiter() { dialog.zeilen = null; frage = null; spiel.vorspulen(); verarbeite(); buehne.cam = null; buehne.fackeln = {}; zustand = 'spiel'; if (spiel.z.frage) { buehne.schritt(spiel.z); nimmFrage(); } }

// ── Menüs ──
const MENU = {
  titel: () => [...(gespeichert() ? [['Continue', () => beginne(gespeichert().stand)]] : []), ['New Game', neuesSpiel], ['Back to Pixel Parties', verlassen]],
  pause: () => [['Resume', () => { zustand = 'spiel'; }], ...(spiel.heldFrei ? [] : [['Skip this scene', szeneWeiter]]), ['Save and quit', () => { speichere(); zumTitel(); }]],
  ende: () => [...(gespeichert() ? [['Accuse somebody else', () => beginne(gespeichert().stand)]] : []), ['Back to title', zumTitel], ['Back to Pixel Parties', verlassen]],
};
function menueTakt() {
  const m = MENU[zustand](); nr = Math.min(nr, m.length - 1);
  if (ein.neu('Escape')) { klick(); if (zustand === 'titel') verlassen(); else if (zustand === 'pause') zustand = 'spiel'; else zumTitel(); return; }
  if (ein.neu('ArrowUp', 'KeyW')) { nr = (nr + m.length - 1) % m.length; klick(); } if (ein.neu('ArrowDown', 'KeyS')) { nr = (nr + 1) % m.length; klick(); }
  if (ein.neu('Enter', 'Space')) druecke(nr);
}
let wartet = false;
function druecke(i) { const m = MENU[zustand](); if (!m[i] || wartet) return; klick(); if (zustand === 'titel' && m[i][1] !== verlassen) { wartet = true; alles.then(() => { wartet = false; if (zustand === 'titel') m[i][1](); }); } else m[i][1](); }
const mausfeld = (e) => { const r = leinwand.getBoundingClientRect(), x = (e.clientX - r.left) * B / r.width, y = (e.clientY - r.top) * H / r.height; return knoepfe.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h); };
const wahlOffen = () => zustand === 'spiel' && frage && frage.art === 'wahl';
leinwand.addEventListener('mousemove', (e) => { const i = mausfeld(e); if (i >= 0) { if (wahlOffen()) wahlNr = i; else nr = i; } leinwand.style.cursor = i >= 0 ? 'pointer' : 'default'; });
leinwand.addEventListener('click', (e) => { const i = mausfeld(e); if (wahlOffen()) { if (i >= 0 && sperre <= 0) waehle(i); } else if (i >= 0 && MENU[zustand]) { nr = i; druecke(i); } else klickWeiter = true; });
ein.beiVerlust = () => { if (zustand === 'spiel' && !wahlOffen()) { zustand = 'pause'; nr = 0; } };

// ── Anzeige ──
const TITELTIEF = 64;      // die Szene steht im Titel tiefer, damit das Logo niemanden verdeckt
function knopf(t, x, y, w, an) {
  rahmen(g, x, y, w, 21, an ? '#e73b41' : '#520a0c', an ? '#8b0d0d' : '#12101f'); text(g, t, x + w / 2, y + 7, { an: 'm', farbe: an ? '#ffffff' : '#a89370' });
  if (an) for (const s of [-1, 1]) { const fx = s < 0 ? x + 12 : x + w - 13, n = Math.floor(zeit * 8) % 2; g.fillStyle = '#fae5eb'; g.fillRect(fx - 1, y + 10, 3, 6); g.fillStyle = '#ff8b1a'; g.fillRect(fx - 1, y + 7, 3, 2); g.fillRect(fx, y + 5 + n, 1, 2); g.fillStyle = '#fff196'; g.fillRect(fx, y + 7, 1, 2); }      // Kerzen
  knoepfe.push([x, y, w, 21]);
}
function titelHintergrund(g, flammen = true) { titelbuehne.male(titelspiel.z); if (!flammen) titelbuehne.fackeln = {}; g.fillStyle = '#000000'; g.fillRect(0, 0, B, H); g.imageSmoothingEnabled = false; g.drawImage(titelbuehne.c, 0, 0, 320, 148, 0, TITELTIEF, B, 296); }
function male() {
  knoepfe = []; menueOffen(zustand === 'titel' || zustand === 'pause' || zustand === 'ende');
  if (zustand === 'folge') { folge.zeichne(g); return; }
  if (zustand === 'titel') {
    titelHintergrund(g); g.fillStyle = raster(g, '#000000', 8); g.fillRect(0, 286, B, H - 286);
    const l = dasBild('logo'), d = Math.floor(Math.sin(zeit * 1.3) * 1.5); g.drawImage(l, B / 2 - l.width, 4 + d, l.width * 2, l.height * 2);
    const m = MENU.titel(); m.forEach(([t], i) => knopf(t, B / 2 - 95, 289 + (3 - m.length) * 11 + i * 23, 190, i === nr));
    [['WASD / Arrows', 'walk'], ['Space', 'look, talk'], ['Hold Space', 'fast-forward'], ['Esc', 'pause']].forEach(([k, was], i) => { text(g, k, 12, 306 + i * 12, { farbe: '#f4ae64' }); text(g, was, 12 + breite(k) + 6, 306 + i * 12, { farbe: '#a89370' }); });
    if (gefunden().length) text(g, `Endings ${gefunden().length}/${Object.keys(ENDEN).length}`, B - 12, 318, { an: 'r', farbe: '#f4ae64' });
    if (wartet) text(g, 'One moment' + '.'.repeat(1 + Math.floor(zeit * 3) % 3), B - 90, 342, { farbe: '#a89370' });
    return;
  }
  if (zustand === 'ende') {
    titelHintergrund(g); g.fillStyle = raster(g, '#000000', 12); g.fillRect(0, 0, B, H);
    text(g, 'THE END', B / 2, 110, { gross: 5, an: 'm', farbe: ['#f7e0b5', '#ff8b1a', '#e73b41', '#cc2b00', '#8b0d0d'], kontur: '#08060c' });
    text(g, `Ending ${ende.nr} of ${Object.keys(ENDEN).length}: ${ende.titel}`, B / 2, 168, { an: 'm', farbe: '#f7e0b5' });
    text(g, ende.gut ? 'Case closed! And nobody had to go to hell for it.' : ende.geloest ? 'Case closed! If only somebody had listened ...' : 'The real murderer got away ...', B / 2, 184, { an: 'm', farbe: ende.geloest ? '#5bbd7e' : '#e73b41' });
    if (endeUhr > 1) MENU.ende().forEach(([t], i) => knopf(t, B / 2 - 95, 212 + i * 27, 190, i === nr)); return;
  }
  const [bx, by] = dialog.offen ? dialog.beben : [0, 0];
  buehne.male(spiel.z); buehne.zeige(g, spiel.z.knall ? spiel.z.knall.t >> 1 & 1 : 0); if (bx || by) g.drawImage(leinwand, bx, by);
  if (dialog.offen && zustand !== 'pause') dialog.zeichne(g, B, H);
  if (wahlOffen()) {
    const w = Math.max(...frage.worte.map(t => breite(t))) + 52, h = frage.worte.length * 16 + 15, x = Math.max(40, B - 52 - w), y = dialog.oben ? 92 : H - 92 - h; rahmen(g, x, y, w, h, '#a89370');
    frage.worte.forEach((t, i) => { const an = i === wahlNr, ty = y + 11 + i * 16; if (an) { g.fillStyle = '#520a0c'; g.fillRect(x + 6, ty - 4, w - 12, 14); g.fillStyle = '#f4ae64'; for (let q = 0; q < 4; q++) g.fillRect(x + 12 + q, ty + q, 1, 7 - q * 2); } text(g, t, x + 24, ty, { farbe: WORTE[t] || (an ? '#ffffff' : '#d2d2db'), kontur: null }); knoepfe.push([x + 6, ty - 4, w - 12, 14]); });
  }
  if (zustand === 'pause') {
    knoepfe = []; g.fillStyle = raster(g, '#08060c', 9); g.fillRect(0, 0, B, H); text(g, 'Paused', B / 2, 96, { gross: 3, an: 'm', farbe: ['#f7e0b5', '#ff8b1a', '#e73b41'], kontur: '#270d0c' });
    MENU.pause().forEach(([t], i) => knopf(t, B / 2 - 95, 150 + i * 28, 190, i === nr));
  }
}

let letzte = 0, rest = 0;
function bildtakt(jetzt) {
  requestAnimationFrame(bildtakt); const dt = Math.min((jetzt - letzte) / 1000, .1); if (dt < .012) return; letzte = jetzt; zeit += dt;
  if (zustand === 'folge') { const eil = eilt(dt); folge.schritt(eil ? dt * EIL_TEMPO : dt, eil ? eilBlatt(dt) : ein.neu(...AKTION) || klickWeiter, ein.neu('Escape')); }
  else if (zustand === 'spiel') { if (ein.neu('Escape', 'KeyP')) { zustand = 'pause'; nr = 0; klick(); } else spielTakt(dt); }
  else { endeUhr += dt; if (zustand !== 'ende' || endeUhr > 1) { if (zustand === 'ende' && endeUhr - dt <= 1 && ende.geloest) abspann(); menueTakt(); } }
  if (zustand === 'titel' || zustand === 'ende') for (let n = Math.round(dt * 60); n > 0; n--) { titelspiel.z.takte++; titelbuehne.schritt(titelspiel.z); }
  klickWeiter = false; ein.bildEnde(); male(); laden.schleier(g, Math.min(.05, dt));
}

const laden = ladebild(document.getElementById('start'), document.getElementById('laden'), leinwand);
const hole = (d) => fetch('daten/' + d).then(r => { if (!r.ok) throw new Error('Fehlt: ' + d); return r.json(); });
/** Kulisse des Titels: das Ritual im Augenblick vor dem Mord. */
export const TITELTEXT = 't0087';
function spuleBis(s, id) { s.schnell = true; for (let n = 0; n < 60 * 60 * 30; n++) { const q = s.z.frage; if (q) { if (q.art !== 'text' || q.id === id) break; s.antwort(); } s.schritt(); } s.schnell = false; s.ereignisse = []; return s; }
let alles = null;
Promise.all([hole('karte.json'), hole('texte.json'), ladeKarte(), ladeSchrift()]).then(([k, t]) => {
  karte = k; texte = t; folge = new Bilderfolge(dialog, texte, ton); titelspiel = spuleBis(new Rpg(karte), TITELTEXT); titelbuehne.cam = 0;
  alles = Promise.all([ladeKulissen(), ladeFiguren(), dialog.lade(), bank.lade().catch(e => console.warn('Klänge:', e.message))]);
}).then(freigabe).then(async () => {
  male(); laden.schleier(g, 0); laden.fertig(); leinwand.focus(); musik('hotb_malice');
  window.__hotb = { bank, dialog, folge, buehne, titelHintergrund, alles, get spiel() { return spiel; }, get zustand() { return zustand; } };      // Testzugang
  if (adr.has('skip') || adr.has('outro') || adr.has('intro')) { await alles; if (adr.has('intro')) neuesSpiel(); else { beginne(null); spuleBis(spiel, adr.get('skip')); frage = null; buehne.schritt(spiel.z); if (adr.has('outro')) { outro(ENDEN[adr.get('outro')] ? adr.get('outro') : 'asriel'); } else if (spiel.z.frage) nimmFrage(); } }
  requestAnimationFrame((t) => { letzte = t; bildtakt(t); });
}).catch(e => { laden.fertig(); console.error(e); g.fillStyle = '#12101f'; g.fillRect(0, 0, B, H); document.title = 'Hour of the Beast: ' + e.message; });
