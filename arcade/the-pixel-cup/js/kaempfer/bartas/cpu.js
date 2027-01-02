// THE PIXEL CUP: Bomb Berserker Bartas, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { abstand, GROSSER_KNALL } from '../../kampf.js';
import { innen } from '../../arenen.js';
export default {
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), laedt = (f.id === 'bartas' && f.anim === 'a') || (f.id === 'ida' && c.laedt(f)), offen = c.offen(f), z = c.zufall();
    if (ich.abbruch) return z < .5 ? ['s', r] : ['w', r];      // mit langem Arm getroffen: gleich eine Bombe hinterher
    if (d < 37 && c.nah > c.zoegern && (d > 25 || (z < .4 && ich.lp > 20))) return ['d', r];      // am liebsten mit ausgestreckter Faust, sonst explodiert er mit
    if (d < 40 && ich.panzer > 1.1 && c.nah > c.zoegern && z > .55) return ['a', r];      // taumelfest und bedrängt: Haken stoppen ihn jetzt nicht
    if (d < GROSSER_KNALL - 2 && (f.anim === 'schleudern' ? z < .25 : z < .015)) return ['a', r];
    const [x, y] = innen(k.arena, f.x + f.vx * .55, f.y + f.vy * .55), e = abstand(ich, x, y), [q, neben] = c.besteRichtung(x, y);      // Kreuze brauchen Zeit: dorthin, wo der Feind gleich ist
    if (k.kreuze.length < 4) {
      if (Math.abs(e - 46) < 28 && neben < 20 && z < (laedt || offen ? .9 : .5)) return ['w', q];
      if (e > 40 && e < 112 && neben < 32 && z > .65) return ['s', q];
      if (d < 30 && !k.kreuze.length && z < .2) return ['w', (r + 4) % 8];      // Rückzug: das Kreuz hinter sich
    }
    return null;
  },
  naehe: [30, 30, 30, 50],
  dran: 30, nahkampf: 37, stoerer: .25, reiz: -.33,
  laedt: (c, f) => f.anim === 'a',
  warnt(c, f, h) { if (f.anim === 'a' && f.seit > c.reaktion) h.flieh(f.x, f.y, c.weite(f, GROSSER_KNALL + 18, f.seit)); },
};
