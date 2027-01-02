// THE PIXEL CUP: Ida, the Adept of Destruction, Wirkung ihrer Fähigkeiten. Zeichnet nicht und läuft in Node. Ihr Feuer und ihre Glut: js/ida.js.
import { glut, werte, zuender, zickzack, kreuzfeuer, lawine, brandfaust, idaSchritt } from '../../ida.js';

export default {
  listen: ['flammen', 'feuer', 'lawinen'],
  werte: (f, taste) => werte('ida', taste, glut(f)),
  dauer: (k, f, taste, zeit) => (taste === 'w' ? zeit.dauer : 0),
  beginnt(k, f, taste) { if (taste === 'a') k.klang('funken', f.x); if (taste === 'w' || taste === 's') k.klang(taste === 'w' ? 'entflammt' : 'glimmt', f.x); },
  /** Wieder ein Viertel heißer: eine Stichflamme. */
  verletzt(k, a) { if (!(a.lp > 0)) return; const s = Math.floor(glut(a) * 4); if (s > (a.stufe || 0)) { a.stufe = s; k.zeige('lohe', a.x, a.y, { ebene: 1, r: 7 + s * 3 }); k.klang('entflammt', a.x); } },
  schlag: { w: (k, f) => zuender(k, f), a: (k, f) => kreuzfeuer(k, f), s: (k, f) => lawine(k, f), d: (k, f) => brandfaust(k, f) },
  schritt(k, f) { if (f.anim !== 'w') return; if (f.teil === 'schleife') zickzack(k, f); else if (f.teil === 'aus') { f.vx *= .8; f.vy *= .8; if (f.traf === null && f.erwischt && f.erwischt.size) f.traf = f.seit; } },
  welt: [[20, idaSchritt]],
};
