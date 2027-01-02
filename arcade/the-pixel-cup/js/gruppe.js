// THE PIXEL CUP, Anzeige für drei und vier Kämpfer: schmale Lebensanzeigen, Randpfeile, Aggro-Zeichen, Zwischenstand. Das Duell zu zweit behält seine große Anzeige (schirme.js).
import { text, breite } from '../../shared/schrift.js';
import { rahmen, raster, balken } from '../../shared/kasten.js';
import { HELDEN } from './helden.js';
import { aggro, WARNUNG } from './ziele.js';
import { rufname } from './aufstellung.js';
import { SIEGE } from './duell.js';
const B = 640, MATT = '#a89370', GOLD = ['#fff196', '#fad54a', '#f9ac20', '#ee6428'], GRUEN = ['#3ddc57', '#20ac37', '#167927'];
/** Kleine Sprites als Textraster. */
function stempel(g, M, F, x, y, spiegel = false, z2 = 1) { M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + (spiegel ? z.length - 1 - i : i) * z2, y + j * z2, z2, z2); } })); }

/** Die Anzeige oben: ein Feld je Kämpfer. */
export function gruppenAnzeige(S, duell, dt, A, farben) {
  const g = S.g, n = duell.k.figuren.length, W = 150, luft = (B - 16 - n * W) / (n - 1); for (const [y, h, d] of [[0, 46, 11], [46, 6, 8], [52, 5, 5], [57, 4, 2]]) { g.fillStyle = raster(g, '#08060c', d); g.fillRect(0, y, B, h); }
  duell.k.figuren.forEach((f, i) => {
    const x = Math.round(8 + i * (W + luft)), aus = f.anim === 'ko', an = f.lp / f.lpMax; nachlauf(S, i, an, dt); rahmen(g, x, 8, 36, 36, aus ? '#59606e' : farben[i], '#14285a'); g.drawImage(S.portraet(f.look), x + 4, 12); if (aus) { g.fillStyle = raster(g, '#08060c', 11); g.fillRect(x + 4, 12, 28, 28); text(g, 'K.O.', x + 18, 22, { an: 'm', farbe: '#ff8566', kontur: '#08060c' }); }
    const bx = x + 43, w = W - 45, voll = rufname(f, duell.k.figuren), name = breite(voll) <= w ? voll : HELDEN[f.id].name; text(g, name, bx, 9, { farbe: aus ? '#7f7f7f' : '#ffffff' }); balken(g, bx, 21, w, 8, an, S.spur[i], GRUEN);
    S.hp(f.lp, bx + 16, 34); text(g, A.platzName(i), bx + 37, 34, { farbe: farben[i] }); const sieg = duell.siege[f.team]; for (let s = 0; s < SIEGE; s++) S.pokal(bx + w - 9 - s * 12, 33, sieg > s);
  });
  if (duell.mensch && duell.ich.anim !== 'ko') S.leiste(duell.ich);
}
function nachlauf(S, i, an, dt) { S.spur[i] = S.spur[i] < an ? an : Math.max(an, S.spur[i] - dt * .5); }

/** Namensschilder ordnen: L = [[x, y], …] (Mitte über dem Kopf). Wer im Gedränge ein anderes verdecken würde, rückt eine Zeile höher oder tiefer. Rückgabe: die y-Werte. */
export function entzerre(L, oben = 72) {
  const da = []; return L.map(([x, y]) => { y = Math.max(oben, y); for (const d of [0, -22, 22, -44, 44, 66]) if (y + d >= oben && !da.some(([a, b]) => Math.abs(a - x) < 46 && Math.abs(b - y - d) < 21)) { y += d; break; } da.push([x, y]); return y; });
}

/** Ein Ausrufezeichen über dem, der gerade alle gegen sich aufbringt (ziele.js, Aggro). (x, y) = Mitte über seinem Namen. */
const RUF = ['.kkkk.', 'khrrdk', 'khrrdk', 'khrrdk', 'khrddk', '.krdk.', '.krdk.', '..kk..', '.krdk.', '.kddk.', '..kk..'];
export function aggroZeichen(S, f, x, y, zeit) { const a = aggro(f); if (a < WARNUNG) return false; const hoch = Math.floor(zeit * (f.gejagt ? 6 : 3)) % 2, F = { k: '#08060c', h: '#f9b3b3', r: '#f03232', d: '#8b0d0d' }; stempel(S.g, RUF, hoch && f.gejagt ? { ...F, h: '#ffffff', r: '#ff8566', d: '#e73b41' } : F, Math.round(x) - 6, Math.round(y) - 46 - hoch * 2, false, 2); return true; }

/** Wer außerhalb des Bildes kämpft, hat einen Pfeil am Rand. (x, y) = seine Stelle auf dem Bildschirm. */
const PFEIL = ['....kk', '...kwk', '..kwfk', '.kwffk', 'kwfffk', 'kwfffk', '.kffdk', '..kfdk', '...kdk', '....kk'];
export function randpfeil(S, f, x, y, farbe) {
  const links = x < 0; if (!links && x <= B) return; y = Math.round(Math.max(90, Math.min(290, y))); const F = { k: '#08060c', w: '#ffffff', f: farbe, d: raster(S.g, '#08060c', 8) }; stempel(S.g, PFEIL, { ...F, d: farbe }, links ? 4 : B - 10, y - 5, !links); stempel(S.g, PFEIL, { d: F.d }, links ? 4 : B - 10, y - 5, !links);
  S.g.drawImage(S.portraet(f.look), 4, 0, 20, 20, links ? 13 : B - 33, y - 10, 20, 20);
}
/** „Bartas is out!“, solange die anderen weiterkämpfen. */
export function ausgeschieden(S, duell) { const r = duell.raus[duell.raus.length - 1]; if (!r || duell.phase !== 'kampf' || duell.k.zeit - r.t > 1.7) return; const ich = duell.mensch && r.f === duell.ich; text(S.g, ich ? 'You are out!' : rufname(r.f, duell.k.figuren) + ' is out!', B / 2, 60, { an: 'm', gross: 2, farbe: ich ? ['#ff8566', '#e73b41', '#8b0d0d'] : GOLD, kontur: '#270d0c' }); }
export function zuschauerZeile(S, spult, zeit, mensch) { const t = spult ? 'Skipping ahead ...' : (mensch ? 'Space / Click' : 'Space') + ': skip to the end of the round', b = breite(t) + 24; rahmen(S.g, Math.round(B / 2 - b / 2), 322, b, 22, Math.floor(zeit * 2) % 2 && !spult ? '#fad54a' : MATT, '#14285a'); text(S.g, t, B / 2, 330, { an: 'm', farbe: '#ffffff' }); }
/** Endstand: jeder mit Porträt und gewonnenen Runden. */
export function endstand(S, duell, y, farben) { const L = duell.k.figuren, W = 116, x0 = Math.round(B / 2 - L.length * W / 2); L.forEach((f, i) => { const x = x0 + i * W; rahmen(S.g, x, y, 36, 36, farben[i], '#14285a'); S.g.drawImage(S.portraet(f.look), x + 4, y + 4); text(S.g, HELDEN[f.id].name, x + 42, y + 6, { farbe: '#ffffff' }); for (let s = 0; s < SIEGE; s++) S.pokal(x + 43 + s * 13, y + 20, duell.siege[f.team] > s); }); }
