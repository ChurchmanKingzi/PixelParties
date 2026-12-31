// MOE WARS: Anzeige. Malt den Zustand des Spielkerns auf die 640×360-Leinwand; ändert ihn nie.
import { ladeBlatt, ladeBild, leinwand } from '../../shared/sprites.js';
import { text, breite } from '../../shared/schrift.js';
import { rahmen, balken, raster } from '../../shared/kasten.js';
import { LEUTE, KREUZ_TAKT, B, H, MAX_BOMBEN, GLUT_WARNUNG, FLAMME_AUS, LICHT_FRIST } from './spiel.js';
import { UPGRADES } from './upgrades.js';
import { TYPEN } from './gegner.js';
import { STUFEN } from './level.js';
import { BOSSE } from './bosse.js';
import * as FB from './finale-bild.js';

const S = '/arcade/moe-wars/sprites/', eigen = (n) => 'arcade:moe-wars/' + n;
const blatt = {}, bild = {};
const LEER = { n: 1, m: {}, w: 0, h: 0, frame: () => 0, zeichne() {} };
/** Alle Blätter des Spiels: Name → Quelle. */
function alleBlaetter() {
  const blaetter = { molinda: eigen('molinda-flug'), monami: eigen('monami-helfer'), helfer: eigen('cute-bird-helfer'), bombe: eigen('moe-bomb'), herzen: eigen('herzen'), flammen: eigen('flammen'), explosion: eigen('explosion'), puff: eigen('puff'), einschlag: eigen('einschlag'), moe: eigen('moe-explosion'), blitz: eigen('moe-blitz'), warnung: eigen('warnung'), herzBeute: eigen('herz-beute'), symbole: eigen('symbole'), ...Object.fromEntries(LEUTE.map(n => [n, 'creature:' + n])), buch: eigen('buch'), rauch: eigen('rauch'), kreuz: eigen('kreuz'), grosseHerzen: eigen('grosse-herzen') };
  for (const T of Object.values(TYPEN)) blaetter[T.blatt] = T.blatt.includes(':') ? T.blatt : eigen(T.blatt);
  for (const T of Object.values(BOSSE)) { blaetter[T.blatt] = T.blatt; if (T.ramme) blaetter[T.ramme] = T.ramme; }
  return blaetter;
}
const hole = async (k, q) => { try { blatt[k] = await ladeBlatt(q); } catch (e) { console.warn(e.message); blatt[k] = LEER; } };      // ein fehlendes Bild hält das Spiel nicht an
/** Nur was der Titel zeigt (leute = die Zuschauer auf seinen Inseln). Alles andere kommt mit ladeRest, sonst wartet man auf 4 MB statt auf ein halbes. */
export async function lade(leute = []) {
  const alle = alleBlaetter(); for (const k of Object.keys(alle)) blatt[k] = blatt[k] || LEER;
  await Promise.all([...new Set(['molinda', 'herzen', ...leute])].map(k => hole(k, alle[k])).concat(ladeHimmel('titel'), ladeBild(S + 'logo.png').then(b => { bild.logo = b; }, () => {})));
}
/** Bilder der Schlussszene (gut 1 MB): erst wenn alles andere da ist, gebraucht werden sie frühestens am Ende der letzten Stufe. */
export async function ladeFinale() {
  const N = { phoenixGross: 'cute-phoenix-gross', maryAlt: 'mary-alt-flug', maryKoerper: 'mary-koerper', maryFluegel: 'mary-fluegel', schaedel: 'fluch-schaedel', feder: 'feder', verwandlung: 'cute-conversion' };
  for (const k of Object.keys(N)) blatt[k] = blatt[k] || LEER; await Promise.all(Object.entries(N).filter(([k]) => blatt[k] === LEER).map(([k, n]) => hole(k, eigen(n))));
}
/** Alles Übrige; muss da sein, bevor eine Stufe beginnt. Zuerst die Kartenbilder der Stufenwahl. */
export async function ladeRest() {
  await Promise.all(STUFEN.map(async st => { bild[st.boss] = await ladeBild('/data/card-art/native/' + st.bild + '.png').catch(() => null); }));
  await Promise.all(Object.entries(alleBlaetter()).filter(([k]) => blatt[k] === LEER || !blatt[k]).map(([k, q]) => hole(k, q)));
}

// ── Himmel: je Stufe ein Satz Bilder (tools/kulisse.py, THEMEN). Von hinten: Land und Meer, Schwebendes, ferne Wolken und Inseln, Teilchen, nahe Wolken
// und Inseln, jede Schicht mit eigenem Tempo ──
const himmelSatz = {};
/** Lädt einen Himmel (einmal). Der Titel kommt vor dem Start, die Stufen lädt main.js danach im Hintergrund, die nächste zuerst. */
export function ladeHimmel(T) {
  return himmelSatz[T] = himmelSatz[T] || (async () => {
    const o = { da: false }, p = S + 'himmel/' + T; himmelSatz[T + '!'] = o;
    const [j, ...b] = await Promise.all([fetch(p + '.json').then(r => r.json()), ...['erde', 'wolken', 'inseln', 'deko'].map(n => ladeBild(p + '-' + n + '.png'))]);
    Object.assign(o, j, { erdeB: b[0], wolkenB: b[1], inselnB: b[2], dekoB: b[3], da: true });
  })().catch((e) => { console.warn('Himmel ' + T + ': ' + e.message); delete himmelSatz[T]; });
}
const satz = (T) => { const h = himmelSatz[T + '!']; if (h && h.da) return h; ladeHimmel(T); return himmelSatz['titel!']; };      // noch nicht da: solange der des Titels
const FERN = [[2, 95, 40], [5, 545, 120], [1, 320, 215], [0, 150, 320], [3, 490, 400], [4, 250, 500], [2, 590, 560]];
const WOLK_F = [[2, 70, 30], [5, 440, 130], [1, 200, 250], [4, 580, 330], [3, 90, 440], [6, 400, 480]];
const WOLK_N = [[4, 560, 60], [6, 230, 170], [1, 80, 330], [2, 420, 520], [0, 600, 720]];
const SCHWEBT = [[0, 130, 210], [1, 520, 330], [0, 400, 450]];
/** t = [x, y, Breite, Höhe, Anker x, Anker y] im Blatt; ohne Anker mittig. Bei Inseln liegt der Anker in der Mitte der Grundform, damit Figuren darauf stehen können. */
function stueck(g, b, t, x, y) { g.drawImage(b, t[0], t[1], t[2], t[3], Math.round(x - (t[4] ?? t[2] / 2)), Math.round(y - (t[5] ?? t[3] / 2)), t[2], t[3]); }
function schicht(g, b, ts, liste, scroll, tempo, runde) { if (ts.length) for (const [v, x, y] of liste) { const t = ts[v % ts.length], yy = (y + scroll * tempo) % runde - 130; if (yy - t[3] < H) stueck(g, b, t, x, yy); } }
/** Blätter, Schnee, Glitzer, Funken, Noten: reine Funktion der Zeit, kein Zustand. */
function teilchen(g, h, s) {
  const n = h.teilchen.length; if (!n) return;
  const auf = h.wind === 'steigen' ? -1 : 1, z = s.scroll * .55 + s.zeit * .45;
  for (let i = 0; i < 38; i++) {
    const v = 16 + (i * 37 % 23), y = ((auf * z * v + i * 97) % (H + 20) + H + 20) % (H + 20) - 10, x = ((i * 173 + (h.wind === 'wehen' ? z * (26 + i % 9 * 4) : 0) + Math.sin(s.zeit * (.7 + i % 5 * .2) + i) * 13) % (B + 20) + B + 20) % (B + 20) - 10;
    if (h.wind === 'wehen' && Math.floor(s.zeit * 3 + i) % 4 === 0) continue;      // Glitzern
    stueck(g, h.dekoB, h.teilchen[(i * 7) % n], x, y);
  }
}
/** Wie weit hebt sich die Figur in jedem Bild ihrer Idle? Auf den ziehenden Inseln sieht man deren einen Pixel nicht, darum wird die Bewegung dort verdreifacht. */
function hub(b) {
  if (b.hub) return b.hub; if (!b.bild) return [0]; const c = leinwand(b.bild.width, b.h), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(b.bild, 0, 0); const d = q.getImageData(0, 0, c.width, b.h).data, oben = [];
  for (let f = 0; f < b.n; f++) { let y = 0; for (; y < b.h; y++) { let n = 0; for (let x = 0; x < b.w; x++) if (d[(y * c.width + f * b.w + x) * 4 + 3] > 127) n++; if (n > 1) break; } oben.push(y); }
  const tief = Math.max(...oben); return b.hub = oben.map(y => Math.min(2, tief - y));
}
export function kulisse(g, s, T) {
  const h = satz(T), o = Math.floor(s.scroll * 6) % 720;
  g.drawImage(h.erdeB, 0, o - 720); if (o < H) g.drawImage(h.erdeB, 0, o);
  if (h.stern && h.stern.length) stueck(g, h.dekoB, h.stern[0], 505, (70 + s.scroll * 1.4) % (H + 90) - 10);
  schicht(g, h.dekoB, h.schwebt, SCHWEBT, s.scroll, 8, 560);
  schicht(g, h.wolkenB, h.wolkenFern, WOLK_F, s.scroll, 9, 560);
  schicht(g, h.inselnB, h.inselnFern, FERN, s.scroll, 13, 640);
  schicht(g, h.wolkenB, h.wolken, WOLK_N, s.scroll, 19, 820);
  if (s.tiefe) s.tiefe(g);                             // wer abstürzt, verschwindet hinter den nahen Inseln
  for (const i of s.inseln) {
    stueck(g, h.inselnB, h.inseln[i.v % h.inseln.length], i.x, i.y);
    for (const l of i.leute || []) { const b = blatt[l.wer], q = s.wo(i, l); if (b && q) { const f = b.frame((s.zeit + l.t) * 1.7); b.zeichne(g, 0, f, q[0], q[1] - b.h / 2 + 2 - hub(b)[f] * 2, l.blitz > 0 ? '#ffffff/2' : null); } }      // Zuschauer
  }
  teilchen(g, h, s);
}
let _neu = null, _nacht = null;
function himmel(g, s) {
  if (s.misch >= 1) kulisse(g, s, s.thema);
  else {                                               // Übergang: der neue Himmel wächst im Raster über den alten
    kulisse(g, s, s.themaAlt);
    _neu = _neu || leinwand(B, H); const q = _neu.getContext('2d');
    q.globalCompositeOperation = 'source-over'; kulisse(q, s, s.thema);
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = raster(q, '#ffffff', s.misch * 16); q.fillRect(0, 0, B, H);
    g.drawImage(_neu, 0, 0);
  }
  if (s.fahrt > 4) {                                   // Rammflug: die Welt rast vorbei
    const n = Math.min(70, Math.round(s.fahrt)); g.fillStyle = raster(g, '#ffffff', Math.min(13, 3 + s.fahrt / 9));
    for (let i = 0; i < n; i++) { const l = 40 + i * 31 % 90; g.fillRect(i * 211 % B, Math.round((i * 157 + s.zeit * (900 + i % 7 * 160)) % (H + l * 2)) - l, 1 + i % 2, l); }
  }
}
/** Scheinwerfer: ringsum dunkel (Raster, unter den Figuren, damit nichts unsichtbar wird), Kegel von oben, heller Fleck. */
function scheinwerfer(g, s) {
  if (s.dunkel <= 0) return;
  _nacht = _nacht || leinwand(B, H); const q = _nacht.getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, B, H);
  q.fillStyle = raster(q, '#0f2412', 11 * s.dunkel); q.fillRect(0, 0, B, H);
  const kreis = (l, r) => { q.beginPath(); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); q.rect(Math.round(l.x) - w, Math.round(l.y) + y, w * 2, 1); } q.fill(); };
  q.globalCompositeOperation = 'destination-out';
  for (const l of s.spots) { const k = Math.min(1, l.alter / .5, (l.dauer - l.alter) / .3), r = Math.max(2, Math.round(l.r * k)); q.fillStyle = raster(q, '#ffffff', 8); kreis(l, r + 5); q.fillStyle = '#ffffff'; kreis(l, r); }
  g.drawImage(_nacht, 0, 0);
  for (const [i, l] of s.spots.entries()) {
    const k = Math.min(1, l.alter / .5, (l.dauer - l.alter) / .3), r = Math.round(l.r * k), farbe = ['#feff66', '#b3f9cf', '#fa6bed'][i % 3]; if (r < 3) continue;
    const lx = Math.round(l.x + (l.x - B / 2) * .35), ly = -20;                 // Lampe oben, außerhalb des Bilds
    g.fillStyle = raster(g, farbe, 2.2);
    for (let y = 0; y < l.y; y += 1) { const t = (y - ly) / (l.y - ly), m = lx + (l.x - lx) * t, w = 5 + (r - 5) * t; g.fillRect(Math.round(m - w), y, Math.round(w * 2), 1); }
    g.fillStyle = raster(g, farbe, 1); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(l.x) - w, Math.round(l.y) + y, w * 2, 1); }
    g.fillStyle = farbe; for (let a = 0; a < 48; a++) if ((a + Math.floor(s.zeit * 8)) % 4 < 2) g.fillRect(Math.round(l.x + Math.cos(a / 24 * Math.PI) * r), Math.round(l.y + Math.sin(a / 24 * Math.PI) * r), 2, 2);
  }
}

/** Figur oder Effekt in der Ferne: `mal` verkleinert (in festen Stufen, jedes Pixel bleibt eine Farbe des Originals), `deckung` löst sie im Raster auf. */
const _fern = new Map();
function fern(g, b, reihe, frame, x, y, mal, deckung = 1) {
  const r = typeof reihe === 'number' ? reihe : Math.max(0, b.reihen.indexOf(reihe)), f = frame % b.n, w = Math.max(3, Math.round(b.w * mal / 2) * 2), h = Math.max(3, Math.round(b.h * w / b.w)), k = [b.m.sheet, r, f, w].join('|');
  let c = _fern.get(k);
  if (!c) {
    if (_fern.size > 900) _fern.clear();
    const roh = leinwand(b.w, b.h), q = roh.getContext('2d', { willReadFrequently: true }); q.drawImage(b.bild, f * b.w, r * b.h, b.w, b.h, 0, 0, b.w, b.h);
    const d = q.getImageData(0, 0, b.w, b.h).data; c = leinwand(w, h); const o = c.getContext('2d'), bild = o.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x0 = Math.floor(i * b.w / w), x1 = Math.max(x0 + 1, Math.floor((i + 1) * b.w / w)), y0 = Math.floor(j * b.h / h), y1 = Math.max(y0 + 1, Math.floor((j + 1) * b.h / h)); let n = 0; const m = [0, 0, 0], da = [];
      for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const p = (v * b.w + u) * 4; if (d[p + 3] > 127) { da.push(p); n++; m[0] += d[p]; m[1] += d[p + 1]; m[2] += d[p + 2]; } }
      if (n * 2.6 < (x1 - x0) * (y1 - y0)) continue;
      let best = da[0], ab = 1e9; for (const p of da) { const e = (d[p] - m[0] / n) ** 2 + (d[p + 1] - m[1] / n) ** 2 + (d[p + 2] - m[2] / n) ** 2; if (e < ab) { ab = e; best = p; } }
      const z = (j * w + i) * 4; bild.data[z] = d[best]; bild.data[z + 1] = d[best + 1]; bild.data[z + 2] = d[best + 2]; bild.data[z + 3] = 255;
    }
    o.putImageData(bild, 0, 0); _fern.set(k, c);
  }
  if (deckung < 1) {
    const s = Math.round(deckung * 16), kk = k + '#' + s; let e = _fern.get(kk);
    if (!e) { e = leinwand(w, h); const q = e.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-in'; q.fillStyle = raster(q, '#ffffff', s); q.fillRect(0, 0, w, h); _fern.set(kk, e); }
    c = e;
  }
  g.drawImage(c, Math.round(x - w / 2), Math.round(y - h / 2));
}

/** Effekt als Bildfolge über seine Dauer; die Herz-Explosion der MOE Bomb füllt den Schirm, am Zündpunkt blitzt es. */
function effekt(g, e) {
  if (e.alter < 0) return;
  const hz = blatt.herzen, k = e.alter / e.dauer, folge = (b, x, y, q = k) => { if (q >= 1) return; const f = Math.min(b.n - 1, Math.floor(q * b.n)); if (e.mal < 1) fern(g, b, 0, f, x, y, e.mal); else b.zeichne(g, 0, f, x, y); };
  if (e.art === 'herz') { const [ab, n] = hz.m.bluehen; hz.zeichne(g, e.farbe, ab + Math.min(n - 1, Math.floor(k * n)), e.x, e.y); }
  else if (e.art === 'moe') { folge(blatt.moe, B / 2, H / 2); folge(blatt.blitz, e.x, e.y, k * 3.2); }
  else if (e.art === 'rauch') { const b = blatt.rauch, f = Math.min(b.n - 1, Math.floor(k * b.n)); if (e.mal < 1) fern(g, b, e.form, f, e.x, e.y, e.mal); else b.zeichne(g, e.form, f, e.x, e.y); }
  else if (e.art === 'punkte' && e.klein) text(g, e.text, e.x, e.y - Math.round(aufwaerts(k) * 14), { an: 'm', farbe: e.farbe || '#f1e5fa', kontur: '#401a66' });
  else if (e.art === 'punkte') text(g, e.text, e.x, e.y - Math.round(aufwaerts(k) * 22), { an: 'm', gross: 2, farbe: Math.floor(e.alter * 12) % 2 ? '#ffffff' : ['#fff196', '#ffdd00', '#ff9b3a'], kontur: '#4b1021' });
  else folge(blatt[e.art], e.x, e.y);
}
const aufwaerts = (k) => 1 - (1 - k) ** 2;

// ── Bausteine für den Vorspann (vorspann.js) ──
/** Figur nach Blattname ('cute-cat-flug', 'melissa-flug', 'super-fan'); r = Blickrichtung 0–7. */
export function figur(g, n, r, t, x, y, farbe) { const b = blatt[n] || blatt['arcade:moe-wars/' + n] || blatt['creature:' + n] || (n === 'molinda-flug' ? blatt.molinda : LEER); b.zeichne(g, b.m.richtungen ? r : 0, b.frame(t), x, y, farbe); }
export function punkt(g, farbe, x, y, n) { g.fillStyle = farbe; g.fillRect(Math.round(x), Math.round(y), n, n); }
/** Das große Herz von den Karten hinter einer Figur. */
export function grossesHerz(g, farbe, x, y, mal = 1) { const b = blatt.grosseHerzen, r = b.reihen.indexOf(farbe); g.drawImage(b.bild, 0, r * b.h, b.w, b.h, Math.round(x - b.w * mal / 2), Math.round(y - b.h * mal / 2), b.w * mal, b.h * mal); }
/** Lichtstrahl von (x, y) aus, Winkel a, halbe Öffnung o; im Raster. */
export function strahl(g, farbe, x, y, a, o) { g.fillStyle = raster(g, farbe, 5);
  const P = [[x, y], [x + Math.cos(a - o) * 700, y + Math.sin(a - o) * 700], [x + Math.cos(a + o) * 700, y + Math.sin(a + o) * 700]];      // zeilenweise, ohne Kantenglättung
  for (let z = Math.max(0, Math.floor(Math.min(...P.map(p => p[1])))); z < Math.min(H, Math.max(...P.map(p => p[1]))); z++) {
    const s = []; for (let i = 0; i < 3; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 3]; if ((y1 <= z) !== (y2 <= z)) s.push(x1 + (z - y1) / (y2 - y1) * (x2 - x1)); }
    if (s.length === 2) { const l = Math.max(0, Math.round(Math.min(...s))), r = Math.min(B, Math.round(Math.max(...s))); if (r > l) g.fillRect(l, z, r - l, 1); }
  }
}

/** Monia mit abgeschaltetem Jetpack: dasselbe Blatt ohne die Flammenfarben. */
let _aus = null;
function triebwerkAus(b) {
  if (_aus) return _aus; const c = leinwand(b.bild.width, b.bild.height), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(b.bild, 0, 0); const d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const [r, gr, bl] = [p[i], p[i + 1], p[i + 2]]; if (p[i + 3] && r > 190 && ((gr < 70 && bl < 70) || (r > 235 && bl < 100) || (r > 240 && gr > 235 && bl > 150 && bl < 200) || (r === 255 && gr === bl && gr > 140 && gr < 175))) p[i + 3] = 0; }
  q.putImageData(d, 0, 0); _aus = Object.assign(Object.create(Object.getPrototypeOf(b)), b, { bild: c, m: { ...b.m, sheet: b.m.sheet + '#aus' }, toene: {} }); return _aus;
}
function boss(g, s, b) {
  if (b.gestalt) { FB.mary(g, s, b, blatt, fern); return; }
  const T = BOSSE[b.id], w = b.blitz > 0 ? '#ffffff/2' : null;
  if (b.zielt) {        // Monias Anlauf: Pfeilkette in Stoßrichtung
    const q = blatt.warnung, an = Math.floor(b.t * 14);
    for (let i = 2; i < 40; i++) { const x = Math.round(b.x + Math.cos(b.zielt.a) * i * 16), y = Math.round(b.y + Math.sin(b.zielt.a) * i * 16); if (x < 0 || x > B || y < 0 || y > H) break; q.zeichne(g, 'spur', (an + 40 - i) % q.n, x, y); }
  }
  const q = blatt[T.ramme && b.ramme ? T.ramme : T.blatt];
  if (b.aus && !b.stuerzt) { triebwerkAus(q).zeichne(g, 'r' + b.blick, 0, b.x, b.y); return; }
  if (b.stuerzt) { fern(g, b.aus ? triebwerkAus(q) : q, 'r' + b.blick, q.frame(b.t * 1.6), b.x, b.y, b.mal, b.deckung); return; }
  q.zeichne(g, 'r' + (T.ramme && b.ramme ? b.dir : b.blick), q.frame(b.t * (b.ruht ? .6 : 1.3)), b.x + (b.hopp ? b.hopp[0] : 0), b.y + (b.hopp ? b.hopp[1] : 0), w);
}

const FEIND = '#ff1a1a';      // Umrandung aller gegnerischen Geschosse (Spielgestalter 31.12.2026)
export function molinda(g, s) { const p = s.spieler, m = blatt.molinda; m.zeichne(g, 'r' + p.blick, m.frame(s.zeit * (p.vy < 0 ? 1.35 : 1)), p.x, p.y, null); }
export function szene(g, s, zeit) {
  g.imageSmoothingEnabled = false;
  s.tiefe = s.effekte.some(e => e.tief) || s.bosse.some(b => b.tief) ? (q) => { for (const e of s.effekte) if (e.tief && e.art === 'rauch') effekt(q, e); for (const b of s.bosse) if (b.tief) boss(q, s, b); for (const e of s.effekte) if (e.tief && e.art !== 'rauch') effekt(q, e); } : null;
  himmel(g, s); scheinwerfer(g, s); const F = s.finale; if (F) FB.hinten(g, F, strahl, grossesHerz);
  const hz = blatt.herzen, fl = blatt.flammen, p = s.spieler;
  for (const f of s.flammen) {
    const rest = f.leben - f.alter, [a, n] = rest < FLAMME_AUS ? fl.m.vergluehen : fl.m.flackern;
    fl.zeichne(g, 0, a + (rest < FLAMME_AUS ? Math.min(n - 1, Math.floor((1 - rest / FLAMME_AUS) * n)) : Math.floor(f.alter * 11 + f.x) % n), f.x, f.y - 3);
  }
  for (const b of s.beute) { const q = b.buch ? blatt.buch : b.herz ? blatt.herzBeute : blatt.bombe; q.zeichne(g, 0, q.frame(b.alter), b.x, b.y); }
  for (const x of s.gegner) if (!x.faellt || x.y > -30) { const q = blatt[TYPEN[x.typ].blatt]; const f = q.frame(x.steht ? x.t * .7 : x.t), r = q.m.richtungen ? x.dir : 0, w = x.blitz > 0 ? '#ffffff/2' : null; if (x.typ === 'vogel' && !x.harmlos) q.zeichneRand(g, r, f, x.x, x.y, FEIND, w); else q.zeichne(g, r, f, x.x, x.y, w); }      // Vögel sind Geschosse: wie die Herzen rot umrandet, Molindas eigene nicht
  for (const e of s.effekte) if (e.art === 'rauch' && !e.tief) effekt(g, e);          // Rauchfahne hinter der Stürzenden
  for (const b of s.bosse) if (!b.tief) boss(g, s, b);
  if (F) FB.mitte(g, F, blatt);
  if (s.helferin && s.helferin.verwandelt) { const m = blatt['cute-bird-flug']; m.zeichne(g, s.helferin.blick, m.frame(s.zeit), s.helferin.x, s.helferin.y); }      // Marys Barrage hat sie verwandelt
  else if (s.helferin) { const m = blatt.monami; m.zeichne(g, 'r' + s.helferin.blick, m.frame(s.zeit), s.helferin.x, s.helferin.y); }
  if (!p.tot && p.sichtbar && !(p.schutz > 0 && !s.ruhe && Math.floor(p.schutz * 12) % 2)) {      // in Zwischenszenen blinkt sie nie
    molinda(g, s);
    if (s.streifUhr > 0) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + s.zeit * 4; punkt(g, i % 2 ? '#7fdfff' : '#ffffff', p.x + Math.cos(a) * 21 - 1, p.y + Math.sin(a) * 19 - 1, 2); }      // Too Cool to Care: läuft gerade
    hz.zeichne(g, 'molinda', 0, p.x, p.y);          // das kleine Herz zeigt die Trefferstelle
  }
  if (!p.tot && p.sichtbar) for (const q of s.taenzer) if (q.fehlt < 1.2) hz.zeichne(g, 'molinda', q.fehlt > 0 ? Math.floor((1.2 - q.fehlt) / .4) : 3 + Math.floor(s.zeit * 3) % 2, q.x, q.y);
  for (const b of s.bomben) { const q = blatt.bombe; q.zeichne(g, 0, q.frame(b.alter * 2), b.x, b.y, b.alter > .8 && Math.floor(b.alter * 20) % 2 ? '#ffffff' : null); }
  for (const h of s.schuesse) {
    if (h.vogel) blatt.helfer.zeichne(g, h.dir, blatt.helfer.frame(s.zeit), h.x, h.y);
    else hz.zeichne(g, h.farbe, h.gr, h.x, h.y, h.krit && Math.floor(s.zeit * 20) % 2 ? '#ffffff' : null);
  }
  for (const e of s.effekte) if (e.art !== 'moe' && e.art !== 'rauch' && e.art !== 'punkte' && !e.tief) effekt(g, e);
  for (const h of s.feind) {                           // Alles, was Molinda schadet, trägt eine rote Umrandung (FEIND); eigene Herzen und Vögel nie
    const glut = h.glut != null, k = glut ? 1 - h.glut / GLUT_WARNUNG : 0, gr = glut ? (Math.floor(k * 14) % 2 ? 5 : 4) : h.gr, art = glut ? 'feuer' : h.farbe, hell = (glut ? Math.floor(k * 14) % 2 : h.neutral && Math.floor(h.alter * 14 + h.x) % 3 === 0) ? '#ffffff' : null;
    if (h.harmlos) hz.zeichne(g, art, gr, h.x, h.y, hell); else hz.zeichneRand(g, art, gr, h.x, h.y, FEIND, hell);
  }
  if (s.imDunkel > .12 && !p.tot && Math.floor(s.imDunkel * 9) % 2 === 0) blatt.warnung.zeichne(g, 'ausruf', 0, p.x, p.y - 34);      // raus aus dem Dunkeln!
  for (const w of s.warnungen) blatt.warnung.zeichne(g, 'ausruf', blatt.warnung.frame(s.zeit), w.x, w.y);
  for (const e of s.effekte) if (e.art === 'moe') effekt(g, e);
  if (F) FB.vorn(g, F, blatt);
}

// ── HUD ──
export function hud(g, s) {
  if (s.finale) FB.streifen(g, s.finale, blatt);
  if (s.finale && s.finale.balken > .3) return;             // Kinostreifen: keine Anzeige
  for (const e of s.effekte) if (e.art === 'punkte') effekt(g, e);        // Extrapunkte liegen über allen Herzen
  const p = s.spieler, hz = blatt.herzen;
  if (p.herzen <= 9) for (let i = 0; i < p.herzen; i++) hz.zeichne(g, 'molinda', p.herzen === 1 && Math.floor(s.zeit * 4) % 2 ? 5 : 4, 16 + i * 20, 16);
  else { hz.zeichne(g, 'molinda', 5, 18, 17); text(g, 'x' + p.herzen, 34, 10, { gross: 2, farbe: ['#ffffff', '#f8b4df', '#fe6794'], kontur: '#4b1021' }); }      // ab zehn als Zahl
  const x0 = B / 2 - (MAX_BOMBEN - 1) * 9;
  for (let i = 0; i < MAX_BOMBEN; i++) {
    if (i < p.bomben) blatt.bombe.zeichne(g, 0, 0, x0 + i * 18, 14);
    else { g.fillStyle = '#12101f'; g.fillRect(x0 + i * 18 - 2, 15, 4, 4); g.fillStyle = '#b4cff8'; g.fillRect(x0 + i * 18 - 1, 16, 2, 2); }
    if (s.sperre && i < Math.max(3, p.bomben)) {        // gesperrt: rotes Kreuz, stempelt sich von oben auf
      const a = s.sperre.alter - i * KREUZ_TAKT; if (a > 0) blatt.kreuz.zeichne(g, 0, 0, x0 + i * 18 + (s.sperre.blink > 0 ? (Math.floor(s.sperre.blink * 30) % 2 ? 1 : -1) : 0), 16 - (a < .07 ? 5 : 0), a < .1 || (s.sperre.blink > 0 && Math.floor(s.sperre.blink * 15) % 2) ? '#ffffff' : null);
    }
  }
  text(g, String(s.punkte).padStart(7, '0'), B - 10, 11, { an: 'r', farbe: ['#ffffff', '#fbe181'] });
  if (s.dunkel > .5 && s.spots.length) {              // wie lange das Publikum noch wartet
    const k = 1 - Math.min(1, s.imDunkel / LICHT_FRIST); balken(g, Math.round(p.x) - 15, Math.round(p.y) + 22, 30, 3, k, k, ['#feff66', '#ffdd00', '#c68206']);
  }
  const wach = s.bosse.filter(b => b.wach && !b.besiegt && (!b.stoer || b.gast));      // Mini und Magenta zeigen ihre Balken auch schon unterwegs
  wach.forEach((b, i) => {
    const T = BOSSE[b.id], gast = b.gast, w = gast ? 130 : 320, platz = { mini: 0, magenta: 2 }[b.id] ?? 1, x = gast ? [60, (B - w) / 2, B - 60 - w][platz] : (B - w) / 2, y = b.stoer ? H - 14 : gast ? 66 : 42;      // unterwegs unten, oben stehen die Zwischenrufe
    text(g, b.name, gast ? x + [0, w / 2, w][platz] : B / 2, y - 11, { an: gast ? 'lmr'[platz] : 'm', farbe: [T.farben[0], '#ffffff', T.farben[0]] });
    balken(g, x, y, w, gast ? 5 : 7, b.lp / b.lpMax, b.spur, T.farben);
  });
}
export function einblendung(g, e, zeit) {
  const k = Math.min(1, zeit * 4, (e.dauer - zeit) * 4); if (k <= 0) return;
  const h = e.unter ? 54 : 38, y = 176;
  g.fillStyle = raster(g, '#12101f', 12 * k); g.fillRect(0, y, B, h); g.fillStyle = raster(g, '#fe6794', 16 * k); g.fillRect(0, y - 2, B, 2); g.fillRect(0, y + h, B, 2);
  if (k < .7) return;
  text(g, e.titel, B / 2, y + 12, { gross: 2, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
  if (e.unter) text(g, e.unter, B / 2, y + 37, { an: 'm', farbe: '#fbe181' });
}

// ── Tafeln (Titel, Pause, Wahl, Ende). Knöpfe melden ihre Rechtecke für die Maus zurück ──
export function knopf(g, t, x, y, w, an) {
  rahmen(g, x, y, w, 21, an ? '#fe6794' : '#7e41ba', an ? '#a60f39' : '#1a1a2e');
  text(g, t, x + w / 2, y + 7, { an: 'm', farbe: an ? '#ffffff' : '#d6bbf1' });
  if (an) { blatt.herzen.zeichne(g, 'molinda', 2, x + 14, y + 11); blatt.herzen.zeichne(g, 'molinda', 2, x + w - 14, y + 11); }
  return [x, y, w, 21];
}
export function titelbild(g, s, zeit) {
  for (let i = 0; i < 9; i++) blatt.herzen.zeichne(g, ['rosa', 'molinda', 'lila'][i % 3], 3 + i % 3, (i * 83 + 40 + Math.round(Math.sin(zeit + i) * 8)) % B, H - ((zeit * (18 + i * 3) + i * 57) % (H + 30)) + 10);
  if (bild.logo) { g.drawImage(bild.logo, Math.round((B - bild.logo.width) / 2), Math.round(76 - bild.logo.height / 2)); return; }
  const y = 40;
  text(g, 'MOE WARS', B / 2 + 3, y + 4, { gross: 6, an: 'm', farbe: '#4b1021', kontur: '#4b1021' });
  text(g, 'MOE WARS', B / 2, y, { gross: 6, an: 'm', farbe: ['#ffffff', '#fae5eb', '#f8b4df', '#fc69c6', '#ea2f80', '#ec2d62', '#a60f39'], kontur: '#12101f' });
}
/** Stufenwahl: eine Tafel je Stufe mit ihrer Karte, umrandet in der Farbe des Bosses; gesperrte sind grau. */
/** Zwischenruf mitten im Kampf: kleines Fenster oben, schreibt sich selbst und verschwindet; das Spiel läuft weiter. */
export function spruch(g, z, figuren, bilder, t, umbruch) {
  const dauer = z.text.length / (figuren[z.wer].tempo || 34) + 2.6; if (t > dauer) return;
  const f = figuren[z.wer], b = bilder[z.wer], w = 330, h = 43, x = Math.round((B - w) / 2), y = Math.round(28 - Math.max(0, .15 - t, t - dauer + .15) / .15 * 74); let rest = Math.floor(t * (f.tempo || 34));
  rahmen(g, x, y, w, h, f.farbe); if (b) { const [mx, my] = f.mitte || [b.width / 2, b.height / 2]; g.drawImage(b, Math.round(mx - 24), Math.round(my - 16), 48, 33, x + 5, y + 5, 48, 33); }
  umbruch(z.text, w - 70).slice(0, 3).forEach((l, i) => { if (rest > 0) text(g, l.slice(0, rest), x + 60, y + 9 + i * 11, { farbe: '#ffffff', kontur: null }); rest -= l.length + 1; });
}
/** upg: { Stufe: Kennung } der gespeicherten Verbesserungen; ihr Symbol steht unter der Stufe, der Text zur gewählten darunter. */
export function stufenwahl(g, STUFEN, frei, nr, upg = {}) {
  g.fillStyle = raster(g, '#12101f', 9); g.fillRect(0, 0, B, H);
  { const u = UPGRADES[upg[nr]]; text(g, u ? u.name + ': ' + u.text : nr < frei ? 'Beat this boss again to choose an upgrade' : 'Beat this stage to earn its upgrade', B / 2, 284, { an: 'm', farbe: u ? '#fff196' : '#d6bbf1' }); if (u) text(g, 'Beat the stage again to swap it', B / 2, 297, { an: 'm', farbe: '#a4a4b4', kontur: null }); }
  text(g, 'Choose a stage', B / 2, 52, { gross: 2, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
  text(g, 'Beat a stage to unlock the next one', B / 2, 80, { an: 'm', farbe: '#fbe181' });
  return STUFEN.map((st, i) => {
    const w = 86, h = 166, x = Math.round(B / 2 + (i - (STUFEN.length - 1) / 2) * 90 - w / 2), F = BOSSE[st.boss].farben, auf = i <= frei, an = i === nr && auf, y = an ? 100 : 104, b = bild[st.boss];
    rahmen(g, x, y, w, h, !auf ? '#535353' : an ? '#fe6794' : F[1], !auf ? '#222222' : an ? '#47117e' : '#1a1a2e');
    text(g, 'Stage ' + (i + 1), x + w / 2, y + 12, { an: 'm', farbe: !auf ? '#7f7f7f' : an ? '#fff196' : '#d6bbf1' });
    g.fillStyle = !auf ? '#535353' : F[0]; g.fillRect(x + 4, y + 27, 78, 53);
    if (auf && b) g.drawImage(b, 0, 0, 76, 51, x + 5, y + 28, 76, 51); else text(g, '?', x + w / 2, y + 42, { gross: 3, an: 'm', farbe: '#535353', kontur: '#08060c' });
    const n = auf ? st.name.split(' ') : ['?????'], k = n.length > 2 ? 2 : 1;
    (auf ? [n.slice(0, k).join(' '), n.slice(k).join(' ')] : n).forEach((l, z) => text(g, l, x + w / 2, y + 90 + z * 11, { an: 'm', farbe: auf ? '#ffffff' : '#7f7f7f', kontur: null }));
    if (UPGRADES[upg[i]]) blatt.symbole.zeichne(g, UPGRADES[upg[i]].zeichen, 0, x + w / 2, y + 140);
    return [x, y, w, h];
  });
}
/** wunsch: { wahl, stufe, alt } aus ablauf.js. */
export function wahltafel(g, UPGRADES, wunsch, nr, umbruch, STUFEN) {
  const ids = wunsch.wahl;
  g.fillStyle = raster(g, '#12101f', 9); g.fillRect(0, 0, B, H);
  text(g, 'You feel more popular!', B / 2, 66, { gross: 2, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
  text(g, STUFEN[wunsch.stufe].name + ': choose one upgrade to keep', B / 2, 92, { an: 'm', farbe: '#fbe181' });
  if (wunsch.alt) text(g, 'Your choice replaces ' + UPGRADES[wunsch.alt].name + ' for good', B / 2, 252, { an: 'm', farbe: '#d6bbf1' });
  return ids.map((id, i) => {
    const u = UPGRADES[id], w = 160, x = B / 2 + (i - (ids.length - 1) / 2) * 176 - w / 2, y = i === nr ? 114 : 118, an = i === nr;
    rahmen(g, x, y, w, 122, an ? '#fe6794' : '#7e41ba', an ? '#47117e' : '#1a1a2e');
    if (id === wunsch.alt) text(g, 'yours', x + w - 6, y + 6, { an: 'r', farbe: '#80e29f' });
    blatt.symbole.zeichne(g, u.zeichen, 0, x + w / 2, y + 36);
    text(g, u.name, x + w / 2, y + 68, { an: 'm', farbe: an ? '#fff196' : '#d6bbf1' });
    umbruch(u.text, w - 22).forEach((l, k) => text(g, l, x + w / 2, y + 84 + k * 11, { an: 'm', farbe: '#ffffff', kontur: null }));
    return [x, y, w, 122];
  });
}
export function abdunkeln(g, n = 9) { g.fillStyle = raster(g, '#12101f', n); g.fillRect(0, 0, B, H); }
export { text, rahmen, blatt };
