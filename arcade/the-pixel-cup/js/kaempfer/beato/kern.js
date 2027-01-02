// THE PIXEL CUP: Beato, the Butterfly Witch, Wirkung ihrer Fähigkeiten. Zeichnet nicht und läuft in Node. Falter, Kätzchen und Windstoß selbst: js/falter.js.
import { HELDEN } from '../../helden.js';
import { aufsteigen, wolke, schwarm, zerstreuen, verwandle, windstoss, falterSchritt, boenSchritt, KATZE } from '../../falter.js';
import { treffDinge } from '../../objekte.js';

export default {
  listen: ['falter', 'boeen'],
  beginnt(k, f, taste) { if (taste === 'a') k.klang('fluegel', f.x); if (taste === 's') k.klang('verpuppen', f.x); },
  ende(k, f, anim) { if (anim === 's') { f.starte('falter', Infinity); schwarm(k, f, HELDEN.beato.faehig.s.anzahl); k.zeige('verwandlung-gross', f.x, f.y, { z: 14, ebene: 2 }); k.klang('gestalt', f.x); } },
  verletzt: (k, a, n) => aufsteigen(k, a, n),
  schlag: {
    w(k, f) { wolke(k, f, HELDEN.beato.faehig.w.anzahl); k.klang('wolke', f.x); },
    a: (k, f) => windstoss(k, f),
    d(k, f, dx, dy, T) { k.klang('schwung', f.x); treffDinge(k, f.x + dx * 15, f.y + dy * 11, 12, T('d')); for (const a of k.erreichbar(f, f.x + dx * 15, f.y + dy * 11, 17)) { const sicher = a.taumel > 0 || a.fest > 0; if (k.haken(f, a, k.trifft(a, T('d'), [dx * 120, dy * 96], 'treffer', .12)) && !sicher) verwandle(k, a, KATZE.d); } },
  },
  /** S losgelassen: sofort wieder sie selbst, ohne End-Lag. */
  schritt(k, f) { if (f.anim === 'falter' && f.gedrueckt !== 's' && f.seit > .12) { zerstreuen(k, f); f.vx = f.vy = 0; f.starte('idle'); k.zeige('verwandlung-gross', f.x, f.y, { z: 14, ebene: 2 }); k.klang('zurueck', f.x); } },
  welt: [[10, falterSchritt], [11, (k, dt) => boenSchritt(k, dt, HELDEN.beato.faehig.a.schaden)]],
};
