// THE PIXEL CUP: Bomb Berserker Bartas, Wirkung seiner Fähigkeiten. Zeichnet nicht und läuft in Node. Kreuze, Explosionen und Feuerbälle selbst kann jeder benutzen (kampf.js: `kreuz`, `knall`, `explosion`).
import { ACHT } from '../../figur.js';
import { HELDEN } from '../../helden.js';
import { abstand, KNALL, GROSSER_KNALL } from '../../kampf.js';
import { ruecke } from '../../zielhilfe.js';
import { dingBei, beschaedige } from '../../objekte.js';

export default {
  dauer: (k, f, taste, zeit) => (taste === 'a' ? zeit.vor - .25 : 0),      // .25: die Bilder vor und nach der Ladeschleife
  beginnt(k, f, taste) { if (taste === 'a') k.klang('aufladen', f.x); },
  ende(k, f, anim) { if (anim === 'a') { f.starte('los'); f.dehne({ vor: .07, nach: HELDEN.bartas.faehig.a.nach }); } },      // zu Ende aufgeladen, niemand hat ihn gestört
  schlag: {
    w(k, f, dx, dy, T) { k.kreuz(...ruecke(k, f, f.x + dx * 46, f.y + dy * 36, 60, 18, KNALL + 5), 1, T('w')); },
    los(k, f, dx, dy, T) { k.zeige('wirbel', f.x, f.y, { z: 14, ebene: 2 }); k.knall(f.x, f.y, GROSSER_KNALL, 260, () => k.andere(f), true, T('a')); },
    s(k, f, dx, dy, T) { [0, -1, 1].forEach((s, i) => { const [a, b] = ACHT[(f.blick + s + 8) % 8], w = s ? 58 : 84; k.kreuz(...ruecke(k, f, f.x + a * w, f.y + b * w * .78, 50, 14, KNALL + 5), .8 + i * .3, T('s')); }); },
    d(k, f, dx, dy, T) {
      k.klang('schwung', f.x); const a = k.erreichbar(f, f.x + dx * 18, f.y + dy * 13, 19).filter(q => !(q.schutz > 0)).sort((p, q) => abstand(p, f.x, f.y) - abstand(q, f.x, f.y))[0];
      if (!a) { const d = dingBei(k, f.x + dx * 18, f.y + dy * 13, 12); if (d) { beschaedige(k, d, T('d')); k.explosion(f, d.x, d.y, null); } return; } const { x, y } = a;      // auch ein Ding explodiert, wenn er es schlägt
      const wie = k.trifft(a, T('d') + HELDEN.bartas.beruehrung.schaden, [dx * 180, dy * 144], 'schleudern', .24); if (wie && !k.explosion(f, x, y, a) && wie !== 'steckt') f.traf = f.seit;      // heil davongekommen: nachsetzen
    },
  },
};
