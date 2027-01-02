// THE PIXEL CUP: Grand Inquisitor Karian, Wirkung seiner Fähigkeiten. Zeichnet nicht und läuft in Node. Das Schlangenschwert: js/karian.js, Felsen und Stacheln: js/objekte.js.
import { werfeFels, streue, hieb, wirbel, DREHUNG } from '../../karian.js';

export default {
  dauer: (k, f, taste) => (taste === 's' ? DREHUNG : 0),
  beginnt(k, f, taste) { if (taste === 'a') k.klang('griff', f.x); if (taste === 's') { f.erwischt = null; k.klang('ausholen', f.x); } },
  schlag: { w: (k, f) => werfeFels(k, f), a: (k, f) => streue(k, f), d: (k, f) => hieb(k, f), s: (k, f) => k.klang('wirbelklinge', f.x) },
  schritt(k, f) { if (f.anim === 's' && f.teil === 'schleife') wirbel(k, f); },
};
