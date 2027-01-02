// THE PIXEL CUP, Kern: Objekte auf der Kampffläche (Spielgestalter 2.1.2027, eingeführt mit Karian). Zeichnet nicht und läuft in Node. Gerufen von kampf.js und falter.js.
//   k.dinge      feste Dinge {art, x, y, r, hp, hpMax, von, t}: Niemand läuft hindurch (auch Fliegende nicht), Geschosse und Windstöße enden daran, und wer dahinter steht, hat DECKUNG.
//   k.stacheln   Teppiche am Boden {punkte, von, t}: wer hindurchläuft, zahlt je Schritt; Fliegende nicht.
// REGEL: Alles, was einen Kämpfer treffen kann, trifft und beschädigt auch Dinge. Neue Fähigkeiten rufen dafür `treffDinge` (Flächen, Schläge) bzw. `dingBei` + `beschaedige` (Geschosse)
// und fragen mit `deckung`, ob ein Ding dazwischen steht. Neues Ding: Eintrag in DING, Bild in bild.js (`ding`).
import { innen } from './arenen.js';
const F = .72, entfernung = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / F);      // wie `abstand` in kampf.js
export const DING = { fels: { r: 13, hp: 10, flug: .26, wachsen: .28, weit: 42, hoechstens: 3 } };
const KOERPER = 6, CRASH = 120;      // Halbmesser eines Kämpfers am Boden; ab diesem Tempo ist ein Aufprall ein Crash
export const STACHEL = { flug: .28, ruhe: .16, leben: 5.5, zerfall: .35, schritt: 10, schaden: 7, nah: 7 };

/** Wie groß ist es gerade? 0 = fliegt noch, 1 = ausgewachsen. */
export const wuchs = (d) => Math.max(0, Math.min(1, (d.t - DING[d.art].flug) / DING[d.art].wachsen));
const radius = (d) => (d.t < DING[d.art].flug ? 0 : d.r * (.35 + .65 * wuchs(d)));
const steht = (d) => !d.weg && d.t >= DING[d.art].flug;

/** Ein Ding entsteht; von (x0, y0) fliegt es als Kiesel nach (x, y) und wächst dort. Mehr als `hoechstens` je Kämpfer gibt es nicht: Dann zerbröselt sein ältestes. */
export function neuesDing(k, art, von, x0, y0, x, y) {
  [x, y] = innen(k.arena, x, y); const D = DING[art], meine = k.dinge.filter(d => d.von === von && d.art === art && !d.weg); while (meine.length >= D.hoechstens) zerbrich(k, meine.shift());
  const d = { art, von, x, y, x0, y0, r: D.r, hp: D.hp, hpMax: D.hp, t: 0, blitz: 0, loecher: [] }; k.dinge.push(d); return d;
}
export function zerbrich(k, d) { if (d.weg) return; d.weg = true; k.zeige('truemmer', d.x, d.y, { ebene: 1, gr: wuchs(d) }); k.zeige('staub', d.x, d.y, { ebene: 0, gross: true }); k.ruckeln = Math.max(k.ruckeln, 3); k.klang('felsbricht', d.x); }
export function beschaedige(k, d, n) {
  if (!steht(d)) return false; n = Math.max(1, Math.round(n)); d.hp -= n; d.blitz = .09; k.zeige('zahl', d.x, d.y, { z: 34, ebene: 2, n, ding: true }); k.klang('felstreffer', d.x); if (d.hp <= 0) zerbrich(k, d); return true;
}
/** Das Ding, das an dieser Stelle steht (r = Halbmesser dessen, was dagegen stößt). */
export const dingBei = (k, x, y, r = 0, ausser = null) => k.dinge.find(d => d !== ausser && steht(d) && entfernung(d, x, y) < radius(d) + r) || null;
/** Alle Dinge im Umkreis treffen; filter: z. B. nur fremde. */
export function treffDinge(k, x, y, r, n, filter = null) { let z = 0; for (const d of [...k.dinge]) if (steht(d) && entfernung(d, x, y) < radius(d) * .8 + r && (!filter || filter(d)) && beschaedige(k, d, n)) z++; return z; }
/** Steht ein Ding zwischen den beiden Punkten? Dann ist man dahinter sicher. filter: z. B. ohne die eigenen. */
export function deckung(k, x0, y0, x1, y1, filter = null) {
  const a = [x1 - x0, (y1 - y0) / F], l2 = a[0] ** 2 + a[1] ** 2 || 1;
  return k.dinge.find(d => { if (!steht(d) || (filter && !filter(d))) return false; const b = [d.x - x0, (d.y - y0) / F], p = (a[0] * b[0] + a[1] * b[1]) / l2; return p > .05 && p < .95 && Math.hypot(b[0] - a[0] * p, b[1] - a[1] * p) < radius(d) * .8; }) || null;
}

/** Niemand steht in einem Ding. Wer mit Schwung dagegen fliegt, prallt ab; hat ihn ein Wurf mit `f.wurf = {schaden}` geschleudert (Karians Wirbel), zerspringt es und es tut doppelt weh. */
export function stossAnDinge(k, f) {
  if (f.anim !== 'schleudern') f.wurf = null; if (f.anim === 'ko' || !k.dinge.length) return;
  for (const d of k.dinge) {
    if (!steht(d)) continue; const r = radius(d) + KOERPER; let dx = f.x - d.x, dy = (f.y - d.y) / F, l = Math.hypot(dx, dy); if (l >= r) continue; if (l < .5) { [dx, dy] = [f.von === d.von ? -1 : 1, 0]; l = 1; }
    const n = [-dx / l, -dy / l], v = (f.vx * n[0] + f.vy / .8 * n[1]);      // n zeigt in das Ding hinein, v = Tempo darauf zu
    if (f.anim === 'schleudern' && f.teil !== 'aus' && v > CRASH) {
      if (f.wurf) { const { schaden: s, von } = f.wurf; f.wurf = null; zerbrich(k, d); k.zeige('faustknall', d.x, d.y, { z: 14, ebene: 2 }); k.stopp = .07; k.ruckeln = Math.max(k.ruckeln, 7); k.klang('wand', f.x); f.vx *= .25; f.vy *= .25; f.blitz = .09; k.zieheAb(f, s, von); continue; }
      if (f.geweht) { f.prall = n; f.prallDing = d; } else { f.vx *= -.25; f.vy *= -.25; }
    }
    if (f.id === 'monia' && f.anim === 's' && f.teil === 'schleife' && f.rammt !== d) { f.rammt = d; f.vx = f.vy = 0; f.beute = d; k.zeige('faustknall', (f.x + d.x) / 2, (f.y + d.y) / 2, { z: 14, ebene: 2 }); beschaedige(k, d, k.schadenVon(f)); }      // der Dash endet am Fels
    if (d.weg) continue; f.x = d.x - n[0] * r; f.y = d.y - n[1] * r * F; [f.x, f.y] = innen(k.arena, f.x, f.y);
  }
}

// ── Stacheln ──
export function neueStacheln(k, von, punkte) { k.stacheln.push({ von, punkte, t: 0, x: punkte.reduce((a, p) => a + p.x, 0) / punkte.length, y: punkte.reduce((a, p) => a + p.y, 0) / punkte.length }); k.klang('streuen', von.x); }
export const spitz = (s) => s.t >= STACHEL.flug + STACHEL.ruhe && s.t < STACHEL.flug + STACHEL.ruhe + STACHEL.leben;
const ab = (f) => !f.fliegt && !(f.art.schwebt > 0 && !(f.katze > 0));      // wer den Boden berührt: Monia nur als Kätzchen, Beato nicht als Schmetterling
/** Stacheln stechen jeden, auch den, der sie gestreut hat, nur nicht dessen Partner. */
const trifft = (s, f) => s.von === f || s.von.team !== f.team;
/** Liegt hier ein Stachelteppich (auch einer, der gleich aufgeht)? wen: nur solche, die diesem Kämpfer wehtun. */
export const aufStacheln = (k, x, y, nah = STACHEL.nah, wen = null) => k.stacheln.some(s => (!wen || trifft(s, wen)) && s.t < STACHEL.flug + STACHEL.ruhe + STACHEL.leben && entfernung(s, x, y) < 70 && s.punkte.some(p => entfernung(p, x, y) < nah));
export const trittauf = ab;

export function dingeSchritt(k, dt) {
  for (const d of k.dinge) { const flog = d.t < DING[d.art].flug; d.t += dt; d.blitz = Math.max(0, d.blitz - dt); if (flog && d.t >= DING[d.art].flug) { k.klang('felswaechst', d.x); k.zeige('staub', d.x, d.y, { ebene: 0, gross: true }); } }
  k.dinge = k.dinge.filter(d => !d.weg);
  for (const s of k.stacheln) { const vor = spitz(s); s.t += dt; if (!vor && spitz(s)) k.klang('stacheln', s.x); if (vor && !spitz(s)) k.klang('felsbricht', s.x); }
  k.stacheln = k.stacheln.filter(s => s.t < STACHEL.flug + STACHEL.ruhe + STACHEL.leben + STACHEL.zerfall);
  for (const f of k.alle) {                          // je Schritt ein Stich, und der erste sofort, sobald man einen Fuß hineinsetzt (oder die Stacheln unter einem aufgehen)
    const weg = f._ort ? Math.hypot(f.x - f._ort[0], (f.y - f._ort[1]) / .8) : 0; f._ort = [f.x, f.y]; f.stachelruhe = Math.max(0, (f.stachelruhe || 0) - dt);
    const s = k.stacheln.find(s => spitz(s) && trifft(s, f) && s.punkte.some(p => entfernung(p, f.x, f.y) < STACHEL.nah)); if (f.anim === 'ko' || f.weg || !ab(f) || !s) { if (!(f.stachelruhe > 0)) f.stachelweg = STACHEL.schritt; continue; }
    f.stachelweg = (f.stachelweg === undefined ? STACHEL.schritt : f.stachelweg) + weg * (f.anim === 'schleudern' ? .35 : 1);      // wer hindurchgeschleudert wird, streift sie nur
    if (f.stachelweg < STACHEL.schritt || f.schutz > 0) continue; f.stachelweg = 0; f.stachelruhe = .5; f.blitz = Math.max(f.blitz || 0, .05); k.klang('pieks', f.x); k.zieheAb(f, STACHEL.schaden, s.von);
  }
}
