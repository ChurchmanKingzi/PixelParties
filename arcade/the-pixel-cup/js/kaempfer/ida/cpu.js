// THE PIXEL CUP: Ida, the Adept of Destruction, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { ACHT } from '../../figur.js';
import { abstand } from '../../kampf.js';
import { glut, werte, lageZu } from '../../ida.js';
export default {
  /** Ida: kalt hält sie Abstand, zündelt und riskiert die Lawine nur, wenn niemand sie stören kann; je heißer, desto näher will sie heran. Mit A dreht sie sich so, dass der Feind auf einer der Diagonalen steht. */
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), laedt = c.laedt(f), offen = c.offen(f), z = c.zufall(), h = glut(ich), A = werte('ida', 'a', h), weitA = A.tempo * A.leben + A.r, schraeg = (r + (c.seite > 0 ? 1 : 7)) % 8;
    const gruft = k.diener.some(q => q.team !== ich.team); if (gruft && !ich.abbruch && d > 36 && d < 85 + h * 80 && quer < 16 && z < .38) return ['w', r];      // mitten durch die Skelette hindurch zu Sett; für die Lawine lassen sie ihr keine Zeit (jeder Pfeil bricht sie ab)
    if (ich.abbruch) return d < 30 && z < .5 ? ['d', r] : d < 70 && quer < 16 ? ['a', schraeg] : d < 110 && z < .6 ? ['w', r] : null;      // getroffen: nachsetzen
    if (d < 26 + h * 5 && c.nah > c.zoegern * (1 - h * .4)) return z < .8 ? ['d', r] : ['a', schraeg];
    if (d > 28 && d < weitA * .95 && quer < 9 + h * 5 && z < (laedt || offen ? .9 : .6)) return ['a', schraeg];
    if (d > 40 && d < 95 + h * 80 && z < (laedt || offen ? .6 : .2 + h * .1)) return ['w', r];
    if (!k.lawinen.some(l => l.von === ich && l.t < 1.5) && !(gruft && (c.trupp(75) > 0 || k.diener.some(q => q.id === 'archer' && q.team !== ich.team))) && d > (f.hilflos || f.katze > 0 ? 40 : 115 - h * 35) && d < 200 && quer < 20 + h * 25 && z < .35 + h * .25) return ['s', r];
    return null;
  },
  naehe: (c, f) => (f.id === 'sett' ? [30, 45, 60] : f.id === 'karian' ? [95, 110, 120] : glut(c.ich) < .45 ? [45, 55, 90, 30] : [18, 22, 30, 75]),
  dran: 24,
  reiz: (f) => glut(f) * .85,
  /** Was man ihr außer dem Üblichen ansieht. */
  zeigt: (f) => ({ glut: glut(f) }),
  /** Ihre Lawine lädt lange: stören, wenn man noch rechtzeitig kommt; dann läuft man auch zu ihr hin (`eilt`). */
  laedt: (c, f) => f.anim === 's' && !f.vorbei && zuSchaffen(c, f), eilt: true,
  gefahren: [[30, (c, h) => {
    const { ich, k } = c;
    for (const l of h.sichtbar(k.lawinen)) if (!c.harmlos(l) && !l.erwischt.has(ich) && l.t > c.reaktion) { const [v, q] = lageZu(l, ich.x, ich.y); if (v < -12 || v > 95 || Math.abs(q) > c.weite(l, l.breit + 16)) continue; const s = Math.abs(q) < 4 ? c.seite : Math.sign(q), weit = l.breit - Math.abs(q) > v * .9 ? 1.2 : 0; h.x += (l.u[1] * s + l.u[0] * weit) * 2; h.y += (-l.u[0] * s + l.u[1] * weit) * 1.5; }      // vor der Lawine zur nächsten Seite hinaus, notfalls erst ein Stück vor ihr her
    for (const q of h.feinde) if (q.id === 'ida' && q.anim === 's' && q.seit > c.reaktion) { const f = (c.spuren.get(q) || [q])[0], V = werte('ida', 's', f.glut); if (f.anim !== 's' || zuSchaffen(c, f)) continue; const [l, quer] = c.linie(f.blick, ich.x, ich.y, f), [dx, dy] = ACHT[f.blick], s = (ich.x - f.x) * dy - (ich.y - f.y) * dx > 0 ? 1 : -1; if (l > 0 && l < 130 && quer < c.weite(q, V.breit + 18, q.seit)) { h.x += dy * s * 1.5; h.y -= dx * s * 1.5; } }
    for (const f of h.feinde) if (f.id === 'ida' && f.anim === 'w' && f.seit > c.reaktion) { const [l, q] = c.linie(f.blick, ich.x, ich.y, f); if (l > 0 && l < 130 && q < c.weite(f, 30, f.seit) && c.geahnt(f.tat, .65)) { const [dx, dy] = ACHT[f.blick], s = (ich.x - f.x) * dy - (ich.y - f.y) * dx > 0 ? 1 : -1; h.x += dy * s; h.y -= dx * s; } }
    for (const s of h.sichtbar(k.flammen)) if (!c.harmlos(s) && s.t > .05 && c.geahnt(s, .35)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && l < 80 && q < c.weite(s, 15)) { h.x += -s.dy * c.seite; h.y += s.dx * c.seite; } }
  }]],
};
/** Kommt man noch rechtzeitig, um ihre Lawine zu stören? Sonst geht man ihr lieber gleich aus der Bahn. */
const zuSchaffen = (c, f) => c.schafftEs(f, werte('ida', 's', f.glut).vor);
