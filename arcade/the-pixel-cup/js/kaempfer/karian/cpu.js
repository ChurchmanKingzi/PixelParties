// THE PIXEL CUP: Grand Inquisitor Karian, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { abstand } from '../../kampf.js';
import { innen } from '../../arenen.js';
import { aufStacheln, trittauf } from '../../objekte.js';
import { HIEB, WIRBEL } from '../../karian.js';
export default {
  /** Karian: hinter dem eigenen Fels stehen und hindurchstechen; Stacheln vor Anstürmende; der Wirbel, wenn einer zwischen ihm und Fels oder Stacheln steht oder ihm zu nahe kommt. */
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), ida = f.id === 'ida' && c.laedt(f); if (ida) return d < HIEB && quer < 12 ? ['d', r] : null; const laedt = f.id === 'bartas' && f.anim === 'a', offen = c.offen(f), z = c.zufall(), hinter = [f.x + (f.x - ich.x) / (d || 1) * 45, f.y + (f.y - ich.y) / (d || 1) * 45];
    const fels = k.dinge.filter(q => q.von === ich && !q.weg), crash = fels.some(q => abstand(q, ...hinter) < 24) || (trittauf(f) && aufStacheln(k, ...hinter, 14));
    if (laedt && d < WIRBEL - 6 && f.panzer > 0 && f.seit < .3) return ['s', r];      // gerade angefangen und gegen Haken gefeit: Der Wirbel ist knapp schneller
    if (laedt) return d < HIEB && quer < 11 && !(f.panzer > 0) && f.seit < .6 && d > 40 ? ['d', r] : d > 60 && f.seit < .4 && z < .3 ? ['w', r] : null;      // stören, solange er sich stören lässt; sonst weg oder einen Fels dazwischen
    const schwarm = k.falter.filter(q => !c.harmlos(q) && q.t > .2 && abstand(ich, q.x, q.y) < 40); if (schwarm.length > 3 && d > HIEB) { const [e] = c.besteRichtung(schwarm[0].x, schwarm[0].y); if (z < .2) return ['d', e]; }      // Falter zerschneiden, aber nicht darüber das Näherkommen vergessen
    if ((c.trupp(WIRBEL - 4) > 1 || (f.id === 'sett' && d < WIRBEL - 6)) && z < .6) return ['s', r]; if (ich.abbruch) return d < WIRBEL && z < .3 ? ['s', r] : z < .7 ? ['d', r] : null;
    if (d < WIRBEL - 4 && !laedt && z < (crash ? .55 : f.id === 'beato' ? .6 : offen || ich.taumel > 1 ? (f.id === 'monia' ? .3 : .4) : f.id === 'bartas' ? .35 : .06)) return ['s', r];      // taumelfest: jetzt stört ihn beim Ausholen kein Haken
    if (d > 22 && d < 95 && quer < 26 && trittauf(f) && !k.stacheln.some(s => s.von === ich && s.t < 4) && z < (f.id === 'beato' ? .005 : .5)) return ['a', r];
    if (d < HIEB && quer < 11 && (d > 26 || c.nah > c.zoegern)) return z < (f.id === 'bartas' ? .6 : f.id === 'beato' ? .95 : f.id === 'sett' ? .3 : .8) ? ['d', r] : null;
    if (d > 44 && d < 130 && quer < 22 && !fels.some(q => abstand(q, ich.x, ich.y) < 60) && z < (f.id === 'beato' ? .05 : fels.length < 2 ? .3 : .08)) return ['w', r];
    return null;
  },
  naehe: (c, f) => (f.id === 'sett' ? [18, 24, 30] : f.id === 'bartas' ? [44, 50, 64] : f.id === 'monia' ? [50, 56, 66] : f.id === 'beato' ? [22, 26, 30] : [50, 50, 54, 40, 90]),
  dran: 44, stoerer: .25,
  /** Deckung: der Fels zwischen ihm und dem Feind. */
  ort(c, f) { const { ich, k } = c; if (f.anim === 'falter' || c.deckungAus > c.zeit) return null; const q = k.dinge.find(q => q.von === ich && abstand(q, f.x, f.y) < HIEB - 12 && abstand(q, ich.x, ich.y) < 70); if (!q) return null; const l = Math.hypot(q.x - f.x, q.y - f.y) || 1; return innen(k.arena, q.x + (q.x - f.x) / l * 21, q.y + (q.y - f.y) / l * 17); },
  /** Eigene Stacheln kennt er: Hindurch läuft er nur, wenn es sonst nicht weitergeht. */
  teuer: (c, drauf) => (c.k.stacheln.some(q => q.von === c.ich) ? (drauf ? .8 : c.stockt > 1.2 ? .5 : 2.6) : null),
  pause: (c, f) => (f.id === 'beato' ? .25 : 1),
  laedt: (c, f) => c.ich.id !== 'bartas' && f.anim === 's' && f.teil === 'an' && f.seit < .5,
  warnt(c, f, h) { if (f.anim === 's' && !f.vorbei && f.teil !== 'aus' && f.seit > c.reaktion) h.flieh(f.x, f.y, c.weite(f, WIRBEL + 20, f.seit)); },
};
