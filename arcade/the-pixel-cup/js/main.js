// THE PIXEL CUP: Takt, Zustände (Titel, Auswahl, Kampf, Pause, Ergebnis), Steuerung und Ton. Ein Arena-Kampf gegen den Computer, zu zweit bis zu viert, jeder gegen jeden oder in Teams (Spielgestalter 1. und 2.1.2027).
// Aufbau: helden.js Kämpfer, Werte, Skins · arenen.js Arenen und Kampfflächen · figur.js Bewegungen und Übergänge · kampf.js Fähigkeiten, Schaden, Effekte ·
// objekte.js Felsen und Stacheln · karian.js Schlangenschwert · ida.js Idas Hitze, Feuer und Lawine (lohe.js malt sie) · sett.js Beschwörung, Knochenstaub, stumm und blind · skelette.js Setts Skelette (gruft.js malt sie) · falter.js Beatos Falter, Kätzchen, Windstoß · cpu.js Computergegner · ziele.js Zielwahl, Profile, Aggro · stufen.js Schwierigkeit · duell.js Runden · recolor.js Farbvarianten · aufstellung.js Plätze und Teams · auswahl.js Wahl der Kämpfer · gruppe.js Anzeige ab drei Kämpfern · bild.js Figuren und Effekte · schirme.js Kampfanzeige und Auswahl · ton.js Klänge. Der Kern (alles bis aufstellung.js)
// zeichnet nicht und läuft in Node (test/the-pixel-cup.test.js).
// Steuerung: Pfeiltasten oder rechte Maustaste (auch gehalten) laufen, W A S D Fähigkeiten, Esc Pause. Mit den Pfeiltasten zielt man, wohin man läuft bzw. schaut;
// wer mit der Maus läuft, zielt mit dem Zeiger. Testhilfe: ?monia&gegner=bartas&arena=hoehle startet sofort (dazu &look=delusional-monia&gegnerlook=…, auch Recolors: monia~gold), ?monia&gegner=bartas,beato,karian zu viert, mit &teams 2 gegen 2, &stufe=easy|medium|hard (sonst hard); ?schau lässt den Computer alle spielen (wie die Wahl auf Platz 1).
import { Eingabe } from '../../shared/eingabe.js';
import { ladeSchrift, text, breite } from '../../shared/schrift.js';
import { rahmen, raster } from '../../shared/kasten.js';
import { klang, musik, verlassen, menueOffen, freigabe, meineSkins } from '../../shared/bruecke.js';
import { ladeBild } from '../../shared/sprites.js';
import { ladebild } from '../../shared/ladebild.js';
import { DT, richtung, Figur } from './figur.js';
import { Bild } from './bild.js';
import { Duell, LOS, SIEGE } from './duell.js';
import { HELDEN, KOEPFE, TASTEN, looks } from './helden.js';
import { RecolorBlaetter, alleLooks, farbeVon, grund } from './recolor.js';
import { Aufstellung, ZUFALL, PLAETZE, TEAMS, rufname } from './aufstellung.js';
import { auswahlSchirm } from './auswahl.js';
import { STUFEN } from './stufen.js';
import { gruppenAnzeige, entzerre, aggroZeichen, randpfeil, ausgeschieden, zuschauerZeile, endstand } from './gruppe.js';
import { aggro, WARNUNG } from './ziele.js';
import { ARENEN, WELT } from './arenen.js';
import { Schirme, B, H, CPU } from './schirme.js';
import { ton, ladeTon } from './ton.js';
import { SICHT, BLIND } from './sett.js';

const feld = document.getElementById('feld'), g = feld.getContext('2d', { alpha: false }), adr = new URLSearchParams(location.search), ein = new Eingabe(window); g.imageSmoothingEnabled = false;
const welt = document.createElement('canvas'); welt.width = B / 2; welt.height = H / 2; const w = welt.getContext('2d', { alpha: false });
const BEWEGUNGEN = { monia: ['idle', 'flug', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], bartas: ['idle', 'lauf', 'w', 'a', 'los', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], beato: ['idle', 'lauf', 'w', 'a', 's', 'falter', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], karian: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], ida: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], sett: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'] };
const KNECHTE = { archer: ['idle', 'lauf', 'w', 'd', 's', 'treffer', 'schleudern', 'wackeln'], knight: ['idle', 'lauf', 'd', 's', 'treffer', 'schleudern', 'wackeln'], bard: ['idle', 's', 'treffer', 'schleudern', 'wackeln'] };      // Setts Skelette (skelette.js)
const EFFEKTE = ['aura', 'beben', 'boe', 'explosion', 'explosion-klein', 'explosion-gross', 'falter', 'faustknall', 'fels', 'glitzer', 'kaetzchen', 'kreuz', 'platzen', 'stachel', 'stern', 'sternknall', 'verwandlung', 'verwandlung-gross', 'wirbel'], ARENA = Object.keys(ARENEN);
const blaetter = {}, figurblaetter = Object.fromEntries([...KOEPFE, ...Object.keys(KNECHTE)].map(k => [k, {}])), bilder = {};
const klick = () => klang('ui_click', { volume: 1 });

let zustand = 'titel', nr = 0, zeit = 0, knoepfe = [], duell = null, bild = null, schirme = null, wartet = false, cam = [40, 38], ziel = null, maus = null, mitMaus = false, endeUhr = 0, titelfiguren = [];
const auf = new Aufstellung(); let platz = 0, arena = 0, spult = false, gewarntAggro = false;      // platz: der angewählte Platz im Auswahlschirm; spult: der Rest der Runde wird übersprungen
let besitz = new Set(), gewarnt = -9;      // freigeschaltete Skins des Spielers; wann er zuletzt ein gesperrtes Aussehen wählen wollte

// ── Auswahlschirm: Alles gilt sofort für den angewählten Platz (auswahl.js zeichnet, aufstellung.js merkt es sich) ──
const waehlt = () => zustand === 'kaempfer', farben = () => auf.platzFarben();
const TUN = {
  platz: (i) => { if (i < auf.n) platz = i; else return TUN.dazu(); },
  dazu: () => { if (!auf.dazu()) return false; platz = auf.n - 1; },
  weg: (i) => { if (!auf.weg(i)) return false; if (platz >= auf.n || platz > i) platz--; },
  teams: () => auf.teamsUm(),
  team: (i) => { if (!auf.teams) auf.teamsUm(); else auf.naechstesTeam(i); },
  stufe: (i) => auf.naechsteStufe(i),
  kachel: (j) => { if (auf.plaetze[platz].nr === j) return; auf.plaetze[platz].nr = j; },
  skin: (look) => auf.setzeSkin(platz, auf.held(platz), look),
  farbe: (look) => auf.setze(platz, auf.held(platz), look),
  zeige: (t) => { schirme.zeige(t); return null; },
  /** Weiter zur Arena; ein gesperrtes Aussehen des Spielers oder ein einziges Team hält auf. */
  kampf: () => { if (!auf.erlaubt(0, auf.held(0), besitz)) { platz = 0; gewarnt = zeit; return false; } if (!auf.moeglich) return false; gehe('arena'); ton('wahl'); return null; },
  weiter: () => { if (!auf.erlaubt(platz, auf.held(platz), besitz)) { gewarnt = zeit; return false; } if (platz + 1 >= auf.n) return TUN.kampf(); platz++; },
};
/** Rückgabe der Aktion: false = geht nicht (Fehlerton), null = hat schon selbst geklungen, sonst Klick. */
function tue(art, wert) { const e = TUN[art](wert); if (e === false) klang('ui_error', { volume: 1 }); else if (e !== null) klick(); }
function auswahlTakt() {
  const id = auf.held(platz), K = ZUFALL + 1, nr = auf.plaetze[platz].nr;
  if (ein.neu('Escape')) { klick(); gehe('titel'); return; }
  for (const t of TASTEN) if (ein.neu('Key' + t.toUpperCase())) schirme.zeige(t);      // W A S D führen die Fähigkeiten vor, gewechselt wird nur mit Pfeiltasten und Maus
  if (ein.neu('ArrowLeft')) tue('kachel', (nr + K - 1) % K); if (ein.neu('ArrowRight')) tue('kachel', (nr + 1) % K);
  const dreh = ein.neu('ArrowUp') ? -1 : ein.neu('ArrowDown') ? 1 : 0, L = id ? looks(id) : []; if (dreh && L.length > 1) tue('skin', L[(L.indexOf(grund(auf.look(platz))) + dreh + L.length) % L.length]);
  const farbe = ein.neu('KeyQ') ? -1 : ein.neu('KeyE') ? 1 : 0; if (farbe && id && auf.naechsteFarbe(platz, id, farbe)) klick();
  for (let i = 0; i < PLAETZE; i++) if (ein.neu('Digit' + (i + 1), 'Numpad' + (i + 1))) tue('platz', i); if (ein.neu('Tab')) tue('platz', (platz + 1) % auf.n);
  if (ein.neu('Delete', 'Backspace')) tue('weg', platz); if (ein.neu('NumpadAdd')) tue('dazu'); if (ein.neu('KeyT')) tue('teams'); if (ein.neu('KeyR')) tue('team', platz); if (ein.neu('KeyL')) tue('stufe', platz); if (ein.neu('Enter', 'Space')) tue('weiter');
}

// ── Ablauf ──
/** Zustände der Reihe nach: titel → kaempfer → arena → kampf → ende. */
const gehe = (z) => { zustand = z; if (z === 'kaempfer') { platz = 0; meineSkins().then(s => { besitz = s; }); } nr = z === 'arena' ? arena : 0; if (z !== 'pause' && z !== 'ende') musik('champion'); };
function kampfBeginnt() {
  const kaempfer = auf.kaempfer(); duell = new Duell(figurblaetter, { arena: ARENA[arena], kaempfer }, [auf.zuschauen ? {} : null]); ziel = null; mitMaus = false; neueRunde();
  for (const { id, look } of duell.kaempfer) if (farbeVon(look)) for (const a of BEWEGUNGEN[id]) blaetter[look + '-' + a].bild;      // jetzt umfärben, nicht mitten im Kampf
  musik(HELDEN[duell.gegner.id].musik); zustand = 'kampf';
}
function neueRunde() { ziel = null; schirme.spur = duell.k.figuren.map(() => 1); cam = null; spult = gewarntAggro = false; }
const MENU = {
  titel: () => [['Fight!', () => gehe('kaempfer')], ['Back to Pixel Parties', verlassen]],
  pause: () => [['Resume', () => { zustand = 'kampf'; }], ['Restart match', kampfBeginnt], ['New match', () => gehe('kaempfer')], ['Quit to title', () => gehe('titel')]],
  ende: () => [['Rematch', kampfBeginnt], ['New match', () => gehe('kaempfer')], ['Back to title', () => gehe('titel')]],
};
const anzahl = () => (zustand === 'arena' ? ARENA.length : MENU[zustand] ? MENU[zustand]().length : 0);
function druecke(i) {
  if (wartet || i >= anzahl()) return; nr = i;
  if (zustand === 'arena') { arena = nr; kampfBeginnt(); ton('wahl'); return; }
  klick(); const tu = MENU[zustand]()[i][1]; if (zustand === 'titel' && tu !== verlassen) { wartet = true; alles.then(() => { wartet = false; if (zustand === 'titel') tu(); }); } else tu();
}
function menueTakt() {
  if (waehlt()) { auswahlTakt(); return; } const n = anzahl(), vorher = nr;
  if (ein.neu('Escape')) { klick(); if (zustand === 'titel') verlassen(); else if (zustand === 'pause') zustand = 'kampf'; else if (zustand === 'arena') gehe('kaempfer'); else gehe('titel'); return; }
  if (zustand === 'arena' ? ein.neu('ArrowLeft', 'ArrowUp') : ein.neu('ArrowUp', 'KeyW')) nr = (nr + n - 1) % n; if (zustand === 'arena' ? ein.neu('ArrowRight', 'ArrowDown') : ein.neu('ArrowDown', 'KeyS')) nr = (nr + 1) % n; if (nr !== vorher) klick();
  if (ein.neu('Enter', 'Space')) druecke(nr);
}

// ── Maus ──
const ort = (e) => { const r = feld.getBoundingClientRect(); return [(e.clientX - r.left) * B / r.width, (e.clientY - r.top) * H / r.height]; };
const inFeld = ([x, y], L) => (L || []).findIndex((f) => f && x >= f[0] && x < f[0] + f[2] && y >= f[1] && y < f[1] + f[3]), treffer = (p) => inFeld(p, knoepfe);
/** Was auf dem Auswahlschirm unter dem Zeiger liegt: [x, y, b, h, Art, Wert] oder null. */
const unterZeiger = (p) => (waehlt() && p && schirme.klickbar && schirme.klickbar[inFeld(p, schirme.klickbar)]) || null;
const inWelt = ([x, y]) => [x / 2 + (cam ? cam[0] : 0), y / 2 + (cam ? cam[1] : 0)];
window.addEventListener('contextmenu', (e) => e.preventDefault());
feld.addEventListener('pointerdown', (e) => { const p = ort(e); maus = p; if (zustand === 'kampf') { if (!duell.mensch) return; if (e.button === 0 && duell.zuschauer) { spult = true; klick(); } if (e.button === 2) { ziel = inWelt(p); mitMaus = true; zeigerMarke = { x: ziel[0], y: ziel[1], t: 0 }; try { feld.setPointerCapture(e.pointerId); } catch (f) { /* nur Komfort */ } } return; } if (e.button === 0) { const i = treffer(p); if (i >= 0) druecke(i); else { const u = unterZeiger(p); if (u) tue(u[4], u[5]); } } });
feld.addEventListener('pointermove', (e) => { maus = ort(e); if (zustand === 'kampf') { feld.style.cursor = duell.mensch ? 'crosshair' : 'default'; if (duell.mensch && e.buttons & 2) { ziel = inWelt(maus); mitMaus = true; } return; } const i = treffer(maus); if (i >= 0 && i !== nr) { nr = i; klick(); } feld.style.cursor = i >= 0 || unterZeiger(maus) ? 'pointer' : 'default'; });
ein.beiVerlust = () => { if (zustand === 'kampf' && duell.mensch) { zustand = 'pause'; nr = 0; } };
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
  if (duell.zuschauer && ein.neu('Space', 'Enter')) { spult = true; klick(); } if (spult && duell.spule()) spult = false; if (spult) return;
  const e = eingabe(), runde = duell.runde; for (rest += dt; rest >= DT; rest -= DT) { duell.schritt(DT, e); e.taste = null; for (const [n, x] of duell.k.klaenge.splice(0)) ton(n, x); }
  if (duell.runde !== runde) neueRunde();
  const laut = duell.mensch && !duell.zuschauer && duell.phase === 'kampf' && duell.k.figuren.length > 2 && aggro(duell.ich) >= WARNUNG; if (laut && !gewarntAggro) ton('warnung'); gewarntAggro = laut;      // hörbar, sobald er selbst das Ausrufezeichen trägt
  if (duell.phase === 'ende') { zustand = 'ende'; nr = 0; endeUhr = 0; const gut = duell.gewonnen || !duell.mensch; musik(gut ? 'win' : 'defeat'); ton(gut ? 'sieg' : 'niederlage'); }
}
/** Die Kamera folgt der Mitte zwischen dem Spieler und allen anderen, die noch stehen; der Spieler bleibt immer im Bild. Ist er draußen oder nur Zuschauer, zählen alle gleich, die noch stehen. */
function kamera(dt) {
  const ich = duell.ich, da = duell.mensch && (ich.anim !== 'ko' || duell.phase !== 'kampf'), L = duell.k.figuren.filter(f => (!da || f !== ich) && f.anim !== 'ko'), R = L.length ? L : duell.k.figuren.slice(1), mx = R.reduce((a, f) => a + f.x, 0) / R.length, my = R.reduce((a, f) => a + f.y, 0) / R.length, p = da ? .55 : 0;
  const W = B / 2, h = H / 2, zx = ich.x * p + mx * (1 - p) - W / 2, zy = ich.y * p + my * (1 - p) - 12 - h / 2, neu = !cam; if (neu) cam = [zx, zy]; const f = neu ? 1 : 1 - Math.exp(-dt * (da ? 5 : 3)); cam[0] += (zx - cam[0]) * f; cam[1] += (zy - cam[1]) * f;
  if (da) cam[0] = Math.max(ich.x - W + 24, Math.min(ich.x - 24, cam[0])); cam[0] = Math.max(0, Math.min(WELT[0] - W, cam[0])); cam[1] = Math.max(0, Math.min(WELT[1] - h, cam[1]));
}
function maleKampf(dt, anzeige = true) {
  const k = duell.k; kamera(dt); const r = k.ruckeln, x = Math.round(cam[0]) + (r > .5 ? Math.round(Math.sin(k.zeit * 90) * r * .45) : 0), y = Math.round(cam[1]) + (r > .5 ? Math.round(Math.cos(k.zeit * 77) * r * .35) : 0);
  w.setTransform(1, 0, 0, 1, 0, 0); w.fillStyle = '#08060c'; w.fillRect(0, 0, B / 2, H / 2); w.setTransform(1, 0, 0, 1, -x, -y); w.drawImage(bilder[ARENEN[duell.wahl.arena].bild], 0, 0); const F = farben(), gruppe = k.figuren.length > 2; k.ringe = F;
  if (zeigerMarke) { zeigerMarke.t += dt; const p = zeigerMarke.t / .35; if (p >= 1) zeigerMarke = null; else { bild.ellipse(zeigerMarke.x, zeigerMarke.y, 8 - p * 6, 4 - p * 3, '#08060c', 16, .5); bild.ellipse(zeigerMarke.x, zeigerMarke.y, 7 - p * 6, 3.4 - p * 3, '#7fdfff', 16, .6); } }
  bild.kampf(k); w.setTransform(1, 0, 0, 1, 0, 0); const ich = duell.ich, blind = duell.mensch && ich.anim !== 'ko' && ich.blind > 0 && duell.phase === 'kampf', sicht = blind ? SICHT + Math.max(0, .3 - (BLIND - ich.blind)) * 500 + Math.max(0, .5 - ich.blind) * 300 : 1e9; if (blind) bild.gruft.schleier(w, ich.x - x, ich.y - y - 12, sicht, B / 2, H / 2);      // Knochenstaub in den Augen: Er sieht nur noch, was ganz nah ist
  const sieht = (o) => Math.hypot(o.x - ich.x, (o.y - ich.y) / .86) < sicht; g.drawImage(welt, 0, 0, B, H);
  if (!anzeige) return; const hell = gruppe ? F : ['#7fdfff', '#ff8566'];
  const ort = (f) => [(f.x - x) * 2, (f.y - y - f.hoehe - Math.max(0, f.z) - 33) * 2], stehen = k.figuren.filter(f => f.anim !== 'ko'), hoch = gruppe && entzerre(stehen.map(ort));
  k.figuren.forEach((f, i) => { if (f.anim === 'ko' || !sieht(f)) return; const [sx, y0] = ort(f), sy = gruppe ? hoch[stehen.indexOf(f)] : Math.max(96, y0); schirme.schild(HELDEN[f.id].name, f.lp, sx, sy, hell[i]); if (f.pulver > 0) schirme.pulver(f.pulver, sx, sy); if (gruppe) { aggroZeichen(schirme, f, sx, sy, zeit); randpfeil(schirme, f, sx, (f.y - y - 14) * 2, F[i]); } });
  for (const d of k.dinge) if (d.hp < d.hpMax && d.hp > 0 && sieht(d)) schirme.hp(d.hp, (d.x - x) * 2, (d.y - y - 44) * 2);
  if (gruppe) { gruppenAnzeige(schirme, duell, dt, auf, F); ausgeschieden(schirme, duell); } else schirme.anzeige(duell, dt, auf); if (duell.zuschauer && (spult || duell.mensch || duell.t < 4)) zuschauerZeile(schirme, spult, zeit, duell.mensch);      // wer nur zuschaut, bekommt den Hinweis bloß kurz
  if (duell.phase === 'auftakt') { const los = duell.t >= LOS, p = Math.min(1, (los ? duell.t - LOS : duell.t) / .15), t = duell.siege.every(s => s === SIEGE - 1) ? 'Final round' : 'Round ' + duell.runde; if (los) schirme.ansage('Fight!', 78, 7, ['#fff196', '#f9ac20', '#ee6428', '#b62600'], p); else schirme.ansage(t, 86, 5, undefined, p); if (duell.runde === 1 && !los && duell.mensch) hilfe(290); }
  if (duell.phase === 'ko') {
    const s = duell.sieger; if (duell.t < 1.6) schirme.ansage(s === -1 || !duell.uebrig.length ? 'Double K.O.!' : 'K.O.!', 78, 7, ['#ff8566', '#e73b41', '#c80000', '#8b0d0d'], Math.min(1, duell.t / .12));
    else schirme.ansage(s < 0 ? 'Nobody wins this round' : `${siegerName(s)} ${siegerName(s) === 'You' ? 'win' : 'wins'} the round!`, 84, 3, s > 0 && duell.mensch ? ['#ff8566', '#e73b41', '#8b0d0d'] : undefined);
  }
}
/** Wer gehört zum Team s? Und wie heißt es in Ansagen? */
const team = (s) => duell.k.figuren.filter(f => f.team === s), siegerName = (s) => (s === 0 && duell.mensch ? (team(0).length > 1 ? 'Your team' : 'You') : auf.teams && team(s).length > 1 ? `The ${TEAMS[duell.teams[s]].name.toLowerCase()} team` : rufname(team(s)[0], duell.k.figuren));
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
  maleKampf(dt, false); g.fillStyle = raster(g, '#08060c', Math.min(11, endeUhr * 22)); g.fillRect(0, 0, B, H); const s = duell.gewonnen && duell.mensch, sieger = duell.siege.findIndex(n => n >= SIEGE), L = team(s ? 0 : sieger), k = Math.min(1, endeUhr / .3), gruppe = duell.k.figuren.length > 2;
  if (s) { const p = bilder.pokal, y = Math.round((gruppe ? 50 : 74) - (1 - k) * (1 - k) * 60); g.drawImage(p, Math.round(B / 2 - p.width * 1.5), y + 24, p.width * 3, p.height * 3); konfetti(); } else L.forEach((f, i) => { const x = B / 2 - 62 + (i - (L.length - 1) / 2) * 136; rahmen(g, x, gruppe ? 74 : 92, 124, 124, farben()[duell.k.figuren.indexOf(f)], '#14285a'); g.drawImage(schirme.portraet(f.look), x + 6, gruppe ? 80 : 98, 112, 112); });
  if (!duell.mensch) konfetti(); schirme.ansage(s ? `${siegerName(0)} ${team(0).length > 1 ? 'wins' : 'win'} the Pixel Cup!` : duell.mensch ? `${siegerName(sieger)} takes the cup ...` : `${siegerName(sieger)} wins the Pixel Cup!`, 30, 4, s || !duell.mensch ? undefined : ['#ff8566', '#e73b41', '#8b0d0d'], k); if (gruppe) endstand(schirme, duell, 212, farben()); else text(g, `${duell.siege[0]} : ${duell.siege[1]}`, B / 2 + (s ? 130 : 90), 130, { gross: 4, farbe: '#ffffff', kontur: '#270d0c' });
  if (endeUhr > .9) MENU.ende().forEach(([t], i) => knopf(t, B / 2 - 95, 262 + i * 27, 190, i === nr));
}
function konfetti() { const F = ['#fad54a', '#e73b41', '#1ca9fd', '#5bbd7e', '#fc69c6', '#ffffff']; for (let i = 0; i < 70; i++) { const v = 34 + i * 37 % 40, y = (i * 53 % 380 + endeUhr * v) % 380 - 10, x = (i * 97 % B) + Math.sin(endeUhr * 2 + i) * 8; g.fillStyle = F[i % 6]; const breit = Math.floor(endeUhr * 6 + i) % 2; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, breit ? 4 : 2, breit ? 2 : 4); } }

function male(dt) {
  knoepfe = []; menueOffen(zustand !== 'kampf');
  if (zustand === 'titel') maleTitel(dt);
  else if (waehlt()) auswahlSchirm(schirme, auf, platz, zeit, dt, besitz, zeit - gewarnt, (unterZeiger(maus) || [])[4]);
  else if (zustand === 'arena') { schirme.arena(nr, auf, zeit); knoepfe = schirme.knoepfe; }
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
  alles = Promise.all([ladeTon(), hole('pokal'), hole('hp'), ...KOEPFE.flatMap(looks).map(l => hole('portraet-' + l)), blatt('beato-fluegel'), ...Object.values(ARENEN).flatMap(a => [hole(a.bild), hole(a.bild + '-klein')]), ...KOEPFE.flatMap(id => BEWEGUNGEN[id].filter(a => !blaetter[id + '-' + a]).map(a => blatt(id + '-' + a))), ...KOEPFE.flatMap(id => looks(id).slice(1).flatMap(look => BEWEGUNGEN[id].map(a => skinblatt(id, look, a)))), ...Object.entries(KNECHTE).flatMap(([id, L]) => L.map(a => blatt(id + '-' + a))), ...EFFEKTE.map(e => blatt('fx-' + e))]);
  alles = alles.then(() => { const R = new RecolorBlaetter(blaetter, bilder); for (const id of KOEPFE) for (const look of looks(id)) R.melde(id, look, BEWEGUNGEN[id]); });
  bild = new Bild(w, blaetter); schirme = new Schirme(g, blaetter, figurblaetter, bilder); schirme.beiKlang = (n, x) => ton(n, x);
  titelfiguren = [new Figur('monia', figurblaetter.monia, 84, 156, 1), new Figur('bartas', figurblaetter.bartas, 236, 156, 3)];
  await freigabe(); gehe('titel');
  const ich = KOEPFE.findIndex(k => adr.has(k)); if (ich >= 0) {
    await alles; const G = (adr.get('gegner') || KOEPFE[ich ? 0 : 1]).split(',').slice(0, 3), L = [adr.get('look'), ...(adr.get('gegnerlook') || '').split(',')]; auf.n = G.length + 1; if (adr.has('teams')) auf.teamsUm(); auf.zuschauen = adr.has('schau'); for (const p of auf.plaetze) p.stufe = STUFEN[adr.get('stufe')] ? adr.get('stufe') : 'hard'; arena = Math.max(0, ARENA.indexOf(adr.get('arena')));
    [KOEPFE[ich], ...G].forEach((id, i) => { const j = KOEPFE.indexOf(id); auf.plaetze[i].nr = j < 0 ? ZUFALL : j; if (j >= 0 && alleLooks(id).includes(L[i])) auf.setze(i, id, L[i]); }); kampfBeginnt();
  }
  letzte = performance.now(); male(0); laden.fertig(); requestAnimationFrame(bildtakt); window.__pokal = { get duell() { return duell; }, get zustand() { return zustand; }, get schirme() { return schirme; }, alles };
});
