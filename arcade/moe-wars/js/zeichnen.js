// MOE WARS: Anzeige. Malt den Zustand des Spielkerns auf die 640×360-Leinwand; ändert ihn nie.
import { ladeBlatt, ladeBild, leinwand } from '../../shared/sprites.js';
import { text, breite } from '../../shared/schrift.js';
import { rahmen, balken, raster } from '../../shared/kasten.js';
import { B, H, MAX_BOMBEN, GLUT_WARNUNG, FLAMME_AUS } from './spiel.js';
import { TYPEN } from './gegner.js';
import { STUFEN } from './level.js';
import { BOSSE } from './bosse.js';

const S = '/arcade/moe-wars/sprites/', eigen = (n) => 'arcade:moe-wars/' + n;
const blatt = {}, bild = {}, teile = {};
const LEER = { n: 1, m: {}, w: 0, h: 0, frame: () => 0, zeichne() {} };
export async function lade() {
  const blaetter = { molinda: eigen('molinda-flug'), monami: eigen('monami-helfer'), helfer: eigen('cute-bird-helfer'), bombe: eigen('moe-bomb'), herzen: eigen('herzen'), flammen: eigen('flammen'), explosion: eigen('explosion'), puff: eigen('puff'), einschlag: eigen('einschlag'), moe: eigen('moe-explosion'), blitz: eigen('moe-blitz'), warnung: eigen('warnung'), herzBeute: eigen('herz-beute'), symbole: eigen('symbole') };
  for (const T of Object.values(TYPEN)) blaetter[T.blatt] = eigen(T.blatt);
  for (const T of Object.values(BOSSE)) { blaetter[T.blatt] = T.blatt; if (T.ramme) blaetter[T.ramme] = T.ramme; }
  await Promise.all([
    ...Object.entries(blaetter).map(async ([k, q]) => { try { blatt[k] = await ladeBlatt(q); } catch (e) { console.warn(e.message); blatt[k] = LEER; } }),       // ein fehlendes Bild hält das Spiel nicht an
    ...['tag', 'pink'].flatMap(a => ['erde-' + a, 'wolken-nah-' + a, 'wolken-fern-' + a, 'inseln-nah-' + a, 'inseln-fern-' + a]).map(async n => { bild[n] = await ladeBild(S + n + '.png'); }),
    ...STUFEN.map(async st => { bild[st.boss] = await ladeBild('/data/card-art/native/' + st.bild + '.png'); }),
    ladeBild(S + 'logo.png').then(b => { bild.logo = b; }, () => {}),
    ...['wolken', 'inseln'].map(async n => { const j = await fetch(S + n + '.json').then(r => r.json()); teile[n] = j.teile; if (j.fern) teile[n + 'Fern'] = j.fern; }),
  ]);
}

// ── Kulisse: Erde tief unten, ferne Inseln und Wolken, dann nahe Wolken und Inseln, jede Schicht mit eigenem Tempo ──
const FERN = [[2, 95, 40], [5, 545, 120], [7, 320, 215], [0, 150, 320], [3, 490, 400], [1, 250, 500], [6, 590, 560]];
const WOLK_F = [[2, 70, 30], [5, 440, 130], [1, 200, 250], [4, 580, 330], [3, 90, 440], [6, 400, 480]];
const WOLK_N = [[4, 560, 60], [6, 230, 170], [1, 80, 330], [2, 420, 520], [0, 600, 720]];
function stueck(g, b, t, x, y) { g.drawImage(b, t[0], t[1], t[2], t[3], Math.round(x - t[2] / 2), Math.round(y - t[3] / 2), t[2], t[3]); }
function schicht(g, b, ts, liste, scroll, tempo, runde) { for (const [v, x, y] of liste) { const t = ts[v % ts.length], yy = (y + scroll * tempo) % runde - 130; if (yy - t[3] < H) stueck(g, b, t, x, yy); } }
function kulisse(g, s, art) {
  const o = Math.floor(s.scroll * 6) % 720, e = bild['erde-' + art];
  g.drawImage(e, 0, o - 720); if (o < H) g.drawImage(e, 0, o);
  schicht(g, bild['wolken-fern-' + art], teile.wolken, WOLK_F, s.scroll, 9, 560);
  schicht(g, bild['inseln-fern-' + art], teile.inselnFern, FERN, s.scroll, 13, 640);
  schicht(g, bild['wolken-nah-' + art], teile.wolken, WOLK_N, s.scroll, 19, 820);
  for (const i of s.inseln) stueck(g, bild['inseln-nah-' + art], teile.inseln[i.v % teile.inseln.length], i.x, i.y);
}
let _pink = null;
function himmel(g, s) {
  if (s.himmel >= 1) return kulisse(g, s, 'pink');
  kulisse(g, s, 'tag');
  if (s.himmel <= 0) return;
  _pink = _pink || leinwand(B, H); const q = _pink.getContext('2d');
  q.globalCompositeOperation = 'source-over'; kulisse(q, s, 'pink');
  q.globalCompositeOperation = 'destination-in'; q.fillStyle = raster(q, '#ffffff', s.himmel * 16); q.fillRect(0, 0, B, H);
  g.drawImage(_pink, 0, 0);
}

/** Effekt als Bildfolge über seine Dauer; die Herz-Explosion der MOE Bomb füllt den Schirm, am Zündpunkt blitzt es. */
function effekt(g, e) {
  if (e.alter < 0) return;
  const hz = blatt.herzen, k = e.alter / e.dauer, folge = (b, x, y, q = k) => { if (q < 1) b.zeichne(g, 0, Math.min(b.n - 1, Math.floor(q * b.n)), x, y); };
  if (e.art === 'herz') { const [ab, n] = hz.m.bluehen; hz.zeichne(g, e.farbe, ab + Math.min(n - 1, Math.floor(k * n)), e.x, e.y); }
  else if (e.art === 'moe') { folge(blatt.moe, B / 2, H / 2); folge(blatt.blitz, e.x, e.y, k * 3.2); }
  else folge(blatt[e.art], e.x, e.y);
}

function boss(g, s, b) {
  const T = BOSSE[b.id], w = b.blitz > 0 ? '#ffffff/2' : null;
  if (b.zielt) {        // Monias Anlauf: Pfeilkette in Stoßrichtung
    const q = blatt.warnung, an = Math.floor(b.t * 14);
    for (let i = 2; i < 40; i++) { const x = Math.round(b.x + Math.cos(b.zielt.a) * i * 16), y = Math.round(b.y + Math.sin(b.zielt.a) * i * 16); if (x < 0 || x > B || y < 0 || y > H) break; q.zeichne(g, 'spur', (an + 40 - i) % q.n, x, y); }
  }
  const q = blatt[T.ramme && b.ramme ? T.ramme : T.blatt];
  q.zeichne(g, 'r' + (T.ramme && b.ramme ? b.dir : b.blick), q.frame(b.t * (b.ruht ? .6 : 1.3)), b.x, b.y, w);
}

export function molinda(g, s) { const p = s.spieler, m = blatt.molinda; m.zeichne(g, 'r' + p.blick, m.frame(s.zeit * (p.vy < 0 ? 1.35 : 1)), p.x, p.y, null); }
export function szene(g, s, zeit) {
  g.imageSmoothingEnabled = false;
  himmel(g, s);
  const hz = blatt.herzen, fl = blatt.flammen, p = s.spieler;
  for (const f of s.flammen) {
    const rest = f.leben - f.alter, [a, n] = rest < FLAMME_AUS ? fl.m.vergluehen : fl.m.flackern;
    fl.zeichne(g, 0, a + (rest < FLAMME_AUS ? Math.min(n - 1, Math.floor((1 - rest / FLAMME_AUS) * n)) : Math.floor(f.alter * 11 + f.x) % n), f.x, f.y - 3);
  }
  for (const b of s.beute) { const q = b.herz ? blatt.herzBeute : blatt.bombe; q.zeichne(g, 0, q.frame(b.alter), b.x, b.y); }
  for (const x of s.gegner) if (!x.faellt || x.y > -30) { const q = blatt[TYPEN[x.typ].blatt]; q.zeichne(g, x.dir, q.frame(x.steht ? x.t * .7 : x.t), x.x, x.y, x.blitz > 0 ? '#ffffff/2' : null); }
  for (const b of s.bosse) boss(g, s, b);
  if (s.helferin) { const m = blatt.monami; m.zeichne(g, 'r' + s.helferin.blick, m.frame(s.zeit), s.helferin.x, s.helferin.y); }
  if (!p.tot && p.sichtbar && !(p.schutz > 0 && Math.floor(p.schutz * 12) % 2)) {
    molinda(g, s);
    hz.zeichne(g, 'molinda', 0, p.x, p.y);          // das kleine Herz zeigt die Trefferstelle
  }
  for (const b of s.bomben) { const q = blatt.bombe; q.zeichne(g, 0, q.frame(b.alter * 2), b.x, b.y, b.alter > .8 && Math.floor(b.alter * 20) % 2 ? '#ffffff' : null); }
  for (const h of s.schuesse) {
    if (h.vogel) blatt.helfer.zeichne(g, h.dir, blatt.helfer.frame(s.zeit), h.x, h.y);
    else hz.zeichne(g, h.farbe, h.gr, h.x, h.y);
  }
  for (const e of s.effekte) if (e.art !== 'moe') effekt(g, e);
  for (const h of s.feind) {
    let gr = h.gr;
    if (h.glut != null) { const k = 1 - h.glut / GLUT_WARNUNG; gr = Math.floor(k * 14) % 2 ? 5 : 4; hz.zeichne(g, 'feuer', gr, h.x, h.y, Math.floor(k * 14) % 2 ? '#ffffff' : null); } else hz.zeichne(g, h.farbe, gr, h.x, h.y);
  }
  for (const w of s.warnungen) blatt.warnung.zeichne(g, 'ausruf', blatt.warnung.frame(s.zeit), w.x, w.y);
  for (const e of s.effekte) if (e.art === 'moe') effekt(g, e);
}

// ── HUD ──
export function hud(g, s) {
  const p = s.spieler, hz = blatt.herzen;
  if (p.herzen <= 9) for (let i = 0; i < p.herzen; i++) hz.zeichne(g, 'molinda', p.herzen === 1 && Math.floor(s.zeit * 4) % 2 ? 5 : 4, 16 + i * 20, 16);
  else { hz.zeichne(g, 'molinda', 5, 18, 17); text(g, 'x' + p.herzen, 34, 10, { gross: 2, farbe: ['#ffffff', '#f8b4df', '#fe6794'], kontur: '#4b1021' }); }      // ab zehn als Zahl
  const x0 = B / 2 - (MAX_BOMBEN - 1) * 9;
  for (let i = 0; i < MAX_BOMBEN; i++) {
    if (i < p.bomben) blatt.bombe.zeichne(g, 0, 0, x0 + i * 18, 14);
    else { g.fillStyle = '#12101f'; g.fillRect(x0 + i * 18 - 2, 15, 4, 4); g.fillStyle = '#b4cff8'; g.fillRect(x0 + i * 18 - 1, 16, 2, 2); }
  }
  text(g, String(s.punkte).padStart(7, '0'), B - 10, 11, { an: 'r', farbe: ['#ffffff', '#fbe181'] });
  const wach = s.bosse.filter(b => b.wach || b.besiegt);
  wach.forEach((b, i) => {
    const T = BOSSE[b.id], gast = b.gast, w = gast ? 130 : 320, x = gast ? (b.id === 'mini' ? 60 : B - 60 - w) : (B - w) / 2, y = gast ? 62 : 42;
    text(g, b.name, gast ? (b.id === 'mini' ? x : x + w) : B / 2, y - 11, { an: gast ? (b.id === 'mini' ? 'l' : 'r') : 'm', farbe: [T.farben[0], '#ffffff', T.farben[0]] });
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
/** Stufenwahl: fünf Tafeln mit dem Bild des Bosses; gesperrte sind grau. */
export function stufenwahl(g, STUFEN, frei, nr) {
  g.fillStyle = raster(g, '#12101f', 9); g.fillRect(0, 0, B, H);
  text(g, 'Choose a stage', B / 2, 62, { gross: 2, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
  text(g, 'Beat a stage to unlock the next one', B / 2, 90, { an: 'm', farbe: '#fbe181' });
  return STUFEN.map((st, i) => {
    const w = 112, h = 122, x = B / 2 + (i - 2) * 120 - w / 2, auf = i <= frei, an = i === nr && auf, y = an ? 116 : 120, b = bild[st.boss];
    rahmen(g, x, y, w, h, !auf ? '#535353' : an ? '#fe6794' : '#7e41ba', !auf ? '#222222' : an ? '#47117e' : '#1a1a2e');
    text(g, 'Stage ' + (i + 1), x + w / 2, y + 12, { an: 'm', farbe: !auf ? '#7f7f7f' : an ? '#fff196' : '#d6bbf1' });
    g.fillStyle = !auf ? '#535353' : an ? '#fe6794' : '#7e41ba'; g.fillRect(x + 16, y + 26, 80, 55); g.fillStyle = '#12101f'; g.fillRect(x + 17, y + 27, 78, 53);
    if (auf && b) g.drawImage(b, x + 18, y + 28, 76, 51); else text(g, '?', x + w / 2, y + 42, { gross: 3, an: 'm', farbe: '#535353', kontur: '#08060c' });
    const n = auf ? st.name.split(' ') : ['?????'], k = n.length > 2 ? 2 : 1;
    (auf ? [n.slice(0, k).join(' '), n.slice(k).join(' ')] : n).forEach((l, z) => text(g, l, x + w / 2, y + 90 + z * 11, { an: 'm', farbe: auf ? '#ffffff' : '#7f7f7f', kontur: null }));
    return [x, y, w, h];
  });
}
export function wahltafel(g, UPGRADES, ids, nr, umbruch, von) {
  g.fillStyle = raster(g, '#12101f', 9); g.fillRect(0, 0, B, H);
  text(g, 'You feel more popular!', B / 2, 66, { gross: 2, an: 'm', farbe: ['#ffffff', '#f8b4df', '#fc69c6'], kontur: '#4b1021' });
  text(g, von ? 'Choose an upgrade (' + von[0] + ' of ' + von[1] + ')' : 'Choose one', B / 2, 92, { an: 'm', farbe: '#fbe181' });
  return ids.map((id, i) => {
    const u = UPGRADES[id], w = 160, x = B / 2 + (i - (ids.length - 1) / 2) * 176 - w / 2, y = i === nr ? 114 : 118, an = i === nr;
    rahmen(g, x, y, w, 122, an ? '#fe6794' : '#7e41ba', an ? '#47117e' : '#1a1a2e');
    blatt.symbole.zeichne(g, u.zeichen, 0, x + w / 2, y + 36);
    text(g, u.name, x + w / 2, y + 68, { an: 'm', farbe: an ? '#fff196' : '#d6bbf1' });
    umbruch(u.text, w - 22).forEach((l, k) => text(g, l, x + w / 2, y + 84 + k * 11, { an: 'm', farbe: '#ffffff', kontur: null }));
    return [x, y, w, 122];
  });
}
export function abdunkeln(g, n = 9) { g.fillStyle = raster(g, '#12101f', n); g.fillRect(0, 0, B, H); }
export { text, rahmen, blatt };
