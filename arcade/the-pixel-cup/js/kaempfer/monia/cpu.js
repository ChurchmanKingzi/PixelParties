// THE PIXEL CUP: Cool Rescuer Monia, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { abstand } from '../../kampf.js';
export default {
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), laedt = c.laedt(f), offen = c.offen(f), z = c.zufall();
    if (ich.abbruch) return d < 30 && z < .7 ? ['d', r] : d < 92 && quer < 14 && z < .5 ? ['s', r] : null;      // getroffen: nachsetzen
    if (c.trupp(42) > 1 && !laedt && z < .5) return ['a', r]; if (d < 28 && c.nah > c.zoegern) return z < .85 ? ['d', r] : ['a', r];
    if (d > 26 && d < 92 && quer < 10 && (laedt || offen || z < (f.id === 'ida' ? .5 : .22))) return ['s', r];
    if (d < 52 && !laedt && z < (offen ? .3 : .08)) return ['a', r];
    const schwaerme = k.falter.filter(q => !c.harmlos(q) && abstand(ich, q.x, q.y) < 90); if (schwaerme.length) { const [e] = c.besteRichtung(schwaerme[0].x, schwaerme[0].y), n = schwaerme.filter(q => { const [l, s] = c.linie(e, q.x, q.y); return l > 0 && s < 12; }).length; if (z < n * .14) return ['w', e]; }      // Falter vom Himmel holen, am liebsten mehrere auf einmal
    if (quer < 9 && d > 34 && d < 165 && (laedt || z < (f.id === 'beato' || f.id === 'sett' ? .1 : .3))) return ['w', r];
    return null;
  },
  naehe: (c, f) => (f.id === 'beato' ? [16, 16, 16, 16, 60] : f.id === 'karian' ? [14, 14, 16, 16] : f.id === 'ida' || f.id === 'sett' ? [12, 14, 16] : [18, 18, 18, 60, 95]),
  dran: 16,
  reiz: -.33,
  warnt(c, f, h) { if (f.anim === 'a' && f.teil !== 'aus' && f.seit > c.reaktion * .8) h.flieh(f.x, f.y, c.weite(f, 60, f.seit)); },
  gefahren: [[40, (c, h) => { const { ich, k } = c; for (const s of h.sichtbar(k.sterne)) if (!c.harmlos(s) && s.t > .1 && c.geahnt(s, .3)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && q < 14) { h.x += -s.dy * c.seite; h.y += s.dx * c.seite; } } }]],
};
