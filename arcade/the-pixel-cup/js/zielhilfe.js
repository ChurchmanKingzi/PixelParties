// THE PIXEL CUP, Kern: leichte Zielhilfe für den SPIELER (Spielgestalter 2.1.2027). Zeichnet nicht und läuft in Node. Gespielt wird mit acht Richtungen, der Gegner steht aber selten genau auf einer: Darum
//   · dreht sich ein Schlag (D) zu dem Nächsten in Reichweite, auch wenn er halb abgewandt steht, und trifft dann genau in seine Richtung,
//   · biegt sich alles, was geradeaus geht (Luftstern, Dash, Windstoß, Idas Feuer …), ein paar Grad zum nächsten Gegner, der ohnehin fast in der Bahn steht,
//   · rutschen Bartas' Kreuze ein Stück zum nächsten Gegner hin.
// REGEL: Nur wer `f.hilfe` trägt (der Mensch, duell.js), bekommt sie; die CPU zielt selbst, und ohne `hilfe` rechnet alles wie zuvor. Neue Fähigkeiten nehmen ihre Richtung aus `biege` statt direkt aus ACHT[f.blick].
import { ACHT, richtung } from './figur.js';
import { DATEN } from './kaempfer/alle-daten.js';
const F = .72, abstand = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / F), winkel = (x, y) => Math.atan2(y / .8, x), dreh = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** ARM (`arm` in daten.js): bis hierher dreht sich ein Schlag zum Ziel. KEGEL: so weit darf es dabei seitlich stehen (Bogenmaß, 1.75 = 100°, also noch knapp schräg hinter ihm). BIEGUNG: so weit biegen sich Geschosse. */
const ARM = (f) => (DATEN[f.id] && DATEN[f.id].arm) || 38, KEGEL = 1.75, BIEGUNG = .24, FANG = .2;
const naechster = (k, f, x, y, weit, passt = () => true) => { let b = null, nah = weit; for (const a of k.andere(f)) { const d = abstand(a, x, y); if (d < nah && !(a.schutz > .15) && passt(a)) { nah = d; b = a; } } return b; };

/** Vor einem Schlag: Blick auf den nächsten Gegner im Kegel. */
export function wende(k, f) { if (!f.hilfe) return; const w0 = Math.atan2(ACHT[f.blick][1], ACHT[f.blick][0]), a = naechster(k, f, f.x, f.y, ARM(f), q => Math.abs(dreh(winkel(q.x - f.x, q.y - f.y) - w0)) <= KEGEL); if (a && abstand(a, f.x, f.y) > 3) f.blick = richtung(a.x - f.x, (a.y - f.y) / .8); }
/** Die Richtung v (Einheitsvektor wie ACHT; vorgegeben: wohin f schaut), höchstens um `max` zum nächsten Gegner gebogen, der bis `weit` entfernt fast in der Bahn steht. */
export function biege(k, f, weit, max = BIEGUNG, v = ACHT[f.blick]) {
  if (!f.hilfe) return v; const w0 = Math.atan2(v[1], v[0]), ab = (a) => dreh(winkel(a.x - f.x, a.y - f.y) - w0), a = naechster(k, f, f.x, f.y, weit, q => Math.abs(ab(q)) <= max + FANG && abstand(q, f.x, f.y) > 3); if (!a) return v;
  const w = w0 + Math.max(-max, Math.min(max, ab(a))); return [Math.cos(w), Math.sin(w)];
}
/** Die Richtung eines Schlags: genau auf das Ziel, das `wende` angesehen hat. */
export const schlagrichtung = (k, f) => biege(k, f, ARM(f) + 6, .8);
/** Ein Ort am Boden, höchstens `max` Pixel zum nächsten Gegner im Umkreis `weit` gerückt, aber nie näher an f als `frei` (seine eigenen Bomben treffen auch ihn). */
export function ruecke(k, f, x, y, weit, max, frei) {
  if (!f.hilfe) return [x, y]; const a = naechster(k, f, x, y, weit); if (!a) return [x, y]; const d = abstand(a, x, y), n = d > max ? max / d : 1; x += (a.x - x) * n; y += (a.y - y) * n;
  const e = abstand(f, x, y); if (e < frei && e > 1) { x = f.x + (x - f.x) / e * frei; y = f.y + (y - f.y) / e * frei; } return [x, y];
}
