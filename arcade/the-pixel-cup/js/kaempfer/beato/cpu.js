// THE PIXEL CUP: Beato, the Butterfly Witch, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { ACHT } from '../../figur.js';
import { abstand } from '../../kampf.js';
import { innen } from '../../arenen.js';
export default {
  /** Beato hält Abstand: Wolken aus der Ferne, der Windstoß gegen Aufdringliche (am liebsten Richtung Wand), die Gestalt im richtigen Moment, und Kätzchen werden nachgesetzt. */
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), laedt = c.laedt(f), offen = c.offen(f), z = c.zufall(), fern = f.anim === 'falter';
    if (laedt && f.id === 'ida' && d > 29 && d < 140) return ['w', r];      // ein einziger Falter genügt, um die Lawine zu stören
    if (ich.abbruch) return f.id === 'bartas' ? (z < .25 ? ['a', r] : d < 32 ? ['d', r] : null) : z < .45 ? ['a', r] : ['w', r];
    const [dx, dy] = ACHT[r], [wx, wy] = innen(k.arena, f.x + dx * 75, f.y + dy * 60), wand = Math.hypot(f.x + dx * 75 - wx, f.y + dy * 60 - wy) > 12;
    if (c.trupp(60) > 1 && z < (f.id === 'sett' ? .12 : .3)) { c.halten = 2 + c.zufall() * 1.5; return ['s', r]; } if (d < 29 && c.nah > c.zoegern) return z < (f.id === 'bartas' || f.id === 'ida' ? .85 : .6) ? ['d', r] : ['a', r];
    if (quer < 13 && d < 95 && !f.hilflos && z < (laedt ? .7 : f.id === 'ida' ? (wand ? .95 : .8) : f.id === 'bartas' ? .05 : wand ? .5 : d < 50 ? .35 : .08)) return ['a', r];
    const feuer = k.flammen.find(s => !c.harmlos(s) && s.t > 0 && abstand(ich, s.x, s.y) < 60); if (feuer && z < .4) return ['a', c.besteRichtung(feuer.x, feuer.y)[0]];      // Idas Flammen ausblasen
    const eigene = k.falter.filter(q => q.von === ich && q.art === 'wolke').length; if (f.id === 'sett' && z > .25) return null;      // Falter stürzen sich auf seine Skelette: lieber selbst zu ihm hin
    if (d > (f.id === 'bartas' ? 48 : 30) && d < 150 && eigene < (f.id === 'karian' ? 8 : f.id === 'ida' ? 7 : 4) && z < (f.id === 'karian' || f.id === 'ida' ? .75 : f.id === 'bartas' ? (laedt ? .6 : .1) : offen || fern ? .8 : .45)) return ['w', r];      // Bartas ist aus der Nähe harmloser als auf Bombenweite: an ihn heran
    if (!laedt && d > (f.id === 'karian' ? 95 : 60) && d < 130 && z > (f.id === 'bartas' ? .84 : .95)) { c.halten = 1.6 + c.zufall() * 1.8; return ['s', r]; }
    return null;
  },
  naehe: (c, f) => (f.id === 'sett' ? [14, 16, 18] : f.id === 'bartas' ? [16, 16, 16, 110] : f.id === 'ida' ? [38, 45, 52] : f.id === 'karian' ? [88, 92, 98] : [16, 16, 60, 80, 100]),
  dran: (c, f) => (f.id === 'karian' ? 92 : 45),
  reiz: .15,
  /** Mitten in der Verwandlung und als Falter steuert sie ganz anders. */
  eigen: (c, f, dt, aus) => (c.ich.anim === 's' || c.ich.anim === 'falter' ? alsFalter(c, f, dt, aus) : null),
  /** Vor ihren Faltern weicht man nur nebenbei aus und greift dabei ruhig weiter an. */
  sanfte: [[10, (c, h) => {
    const { k, ich } = c; for (const q of h.sichtbar(k.falter)) if (!c.harmlos(q) && !(ich.katze > 0) && q.t > c.reaktion && q.art !== 'schwarm' && !(ich.id === 'karian' && q.art === 'wolke') && c.geahnt(q, q.art === 'passiv' ? .85 : .3)) h.flieh(q.x, q.y, 26);
    for (const f of h.feinde) if (f.anim === 'falter' && f.seit > c.reaktion) h.flieh(f.x, f.y, 52);
    for (const b of k.boeen) if (!c.harmlos(b) && b.t > .12 && c.geahnt(b, .4) && abstand(ich, b.x, b.y) < 70) { h.x += -b.dy * c.seite; h.y += b.dx * c.seite; }
  }]],
};
/** Als großer Falter: dicht um den Feind kreisen, bis der Schwarm aufgebraucht ist oder es brenzlig wird. */
function alsFalter(c, f, dt, aus) {
  const { ich, k } = c; if (ich.anim === 's') { aus.halt = 's'; return aus; } c.halten -= dt; const voll = k.falter.filter(q => q.von === ich && q.art === 'schwarm').length, brenzlig = (f.id === 'bartas' && f.anim === 'a' && f.seit > c.reaktion) || k.kreuze.some(q => q.t > c.reaktion && !c.harmlos(q) && abstand(ich, q.x, q.y) < 36);
  if (c.halten > 0 && voll > 3 && !brenzlig) aus.halt = 's'; const w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x) + c.seite * .9, r = f.katze > 0 ? 12 : 17, [x, y] = innen(k.arena, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r * .8); aus.x = x - ich.x; aus.y = (y - ich.y) / .8; return aus;
}
