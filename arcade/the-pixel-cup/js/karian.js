// THE PIXEL CUP, Kern: Karians Schlangenschwert (Spielgestalter 2.1.2027). Fels und Stacheln selbst stehen in objekte.js. Zeichnet nicht und läuft in Node.
import { ACHT } from './figur.js';
import { biege, schlagrichtung } from './zielhilfe.js';
import { HELDEN } from './helden.js';
import { zerstoere } from './falter.js';
import { DING, neuesDing, neueStacheln, beschaedige, deckung } from './objekte.js';
const F = .72, W = () => HELDEN.karian.faehig;
export const HIEB = 72, BREIT = 9, WIRBEL = 48, DREHUNG = .34;      // Reichweite des Schlags und halbe Breite, Halbmesser der Wirbelattacke, Sekunden für eine Umdrehung

/** W: ein Kiesel fliegt nach vorn und wächst zum Felsbrocken. */
export function werfeFels(k, f) { const [dx, dy] = ACHT[f.blick], w = DING.fels.weit; neuesDing(k, 'fels', f, f.x + dx * 8, f.y + dy * 6, f.x + dx * w, f.y + dy * w * .8); k.klang('wurf', f.x); }
/** A: Steinchen fächerförmig vor sich ausstreuen. */
export function streue(k, f) {
  const v = biege(k, f, 80), w0 = Math.atan2(v[1], v[0]), P = [];
  for (let reihe = 0; reihe < 5; reihe++) { const r = 20 + reihe * 9, n = 3 + reihe; for (let i = 0; i < n; i++) { const w = w0 + ((i + .5) / n - .5) * 1.15 + (k.zufall() - .5) * .09, q = r + (k.zufall() - .5) * 5, x = f.x + Math.cos(w) * q, y = f.y + Math.sin(w) * q * .8; if (!k.ausserhalb(x, y)) P.push({ x, y, v: Math.floor(k.zufall() * 3), spaet: k.zufall() * .1 }); } }
  if (P.length) neueStacheln(k, f, P); for (const p of P) Object.assign(p, { x0: f.x, y0: f.y });
}
/** (Zielhilfe des Spielers: Steht ein Fels in Reichweite, bleibt es bei den acht Richtungen, sonst passten Klinge und Gang nicht zusammen.) D und der Anfang von S: die Klinge schnappt in einer Linie vor. Sie geht durch seine eigenen Felsen hindurch (ein Loch bleibt), fremde Dinge halten sie auf. */
export function hieb(k, f) {
  const [dx, dy] = f.richt = k.dinge.some(d => Math.hypot(d.x - f.x, (d.y - f.y) / F) < HIEB + d.r) ? ACHT[f.blick] : schlagrichtung(k, f), u = [dx, dy * .8 / F], m = Math.hypot(...u), lage = (o) => { const a = o.x - f.x, b = (o.y - f.y) / F; return [(a * u[0] + b * u[1]) / m, (a * u[1] - b * u[0]) / m]; }; let weit = HIEB;
  for (const d of [...k.dinge].sort((a, b) => lage(a)[0] - lage(b)[0])) { const [l, q] = lage(d); if (l < 0 || l - d.r > weit || Math.abs(q) > d.r) continue; if (d.von === f) loch(d, f); else { weit = Math.max(8, l - d.r * .6); beschaedige(k, d, W().d.schaden); } }
  f.klinge = weit; k.klang('klinge', f.x); for (let l = 10; l < weit + 8; l += 9) zerstoere(k, f.x + dx * l, f.y + dy * l * .8, 20, f);      // unterwegs zerschneidet sie fremde Falter
  for (const a of k.andere(f).map(a => [a, ...lage(a)]).filter(([, l, q]) => l > -2 && l < weit + 6 && Math.abs(q) < BREIT + 3).sort((a, b) => a[1] - b[1])) k.haken(f, a[0], k.trifft(a[0], W().d.schaden, [dx * 180, dy * 144], 'treffer', .12));
}
/** Die Klinge bohrt einen Gang durch den Fels: gemerkt wird nur, von wo und wohin er schlug; wie das aussieht, rechnet die Anzeige aus (`gelocht` in bild.js). */
function loch(d, f) {
  const l = { x: Math.round(f.x - d.x), y: Math.round(f.y - d.y), blick: f.blick }, [dx, dy] = ACHT[f.blick], neben = (o) => Math.abs((o.x - l.x) * dy * .8 - (o.y - l.y) * dx);
  if (!d.loecher.some(o => o.blick % 4 === l.blick % 4 && neben(o) < 3)) { d.loecher.push(l); if (d.loecher.length > 6) d.loecher.shift(); }
}
/** S: eine ganze Umdrehung; jeder im Umkreis wird einmal getroffen, sobald die Klinge bei ihm ankommt. Der eigene Fels bleibt heil (die Klinge geht hindurch), damit man Gegner hineinschleudern kann. */
export function wirbel(k, f) {
  const p = Math.min(1, f.imTeil / DREHUNG) * Math.PI * 2, w0 = Math.atan2(ACHT[f.blick][1], ACHT[f.blick][0]); f.winkel = w0 + p; f.erwischt = f.erwischt || new Set();
  const dran = (o) => { const w = Math.atan2((o.y - f.y) / F, o.x - f.x), d = ((w - w0) % (Math.PI * 2) + Math.PI * 2 + .35) % (Math.PI * 2); return d <= p + .35; }, nah = (o, r) => Math.hypot(o.x - f.x, (o.y - f.y) / F) < WIRBEL + r, fremd = (d) => d.von !== f;
  for (const l of [18, 44]) zerstoere(k, f.x + Math.cos(f.winkel) * l, f.y + Math.sin(f.winkel) * l * .8, 24, f);      // die Spur fegt fremde Falter rundum weg
  for (const d of [...k.dinge]) if (fremd(d) && !f.erwischt.has(d) && nah(d, d.r * .6) && dran(d)) { f.erwischt.add(d); beschaedige(k, d, W().s.schaden); }
  for (const a of k.andere(f)) {
    if (f.erwischt.has(a) || a.schutz > 0 || !nah(a, 5) || !dran(a) || deckung(k, f.x, f.y, a.x, a.y, fremd)) continue; f.erwischt.add(a); let x = a.x - f.x, y = a.y - f.y; const l = Math.hypot(x, y) || 1; if (l < 2) [x, y] = ACHT[f.blick]; else { x /= l; y /= l; }
    k.faust(a, f); const wie = k.trifft(a, W().s.schaden, [x * 270, y * 216], 'schleudern', .22); if (wie && wie !== 'steckt') { f.traf = f.seit; if (a.anim === 'schleudern') a.wurf = { schaden: W().s.crash, von: f }; }
  }
}
