// THE PIXEL CUP: Sett, the Adept of Necromancy, Wirkung seiner Fähigkeiten. Zeichnet nicht und läuft in Node. Beschwörung, Knochenstaub, stumm und blind: js/sett.js; die Skelette selbst: js/skelette.js.
import { beschwoere, greife, settSchritt, KNECHT } from '../../sett.js';
import { denke, skelettSchlag, dienerSchritt, zerfalle, gemildert, lied, SKELETT } from '../../skelette.js';

export default {
  listen: ['staub', 'pfeile', 'hagel', 'risse'],
  beginnt(k, f, taste) { f.arm = null; if (taste !== 'd') k.klang('murmelt', f.x); },
  schlag: { w: (k, f) => beschwoere(k, f, KNECHT.w), a: (k, f) => beschwoere(k, f, KNECHT.a), s: (k, f) => beschwoere(k, f, KNECHT.s), d: (k, f) => greife(k, f) },
  tempo(k, f) { const b = lied(k, f); return b ? 1 + (SKELETT.bard.lied.tempo - 1) * b.V.tempo : 1; },
  mildert: [[10, gemildert]],
  welt: [[30, dienerSchritt], [31, settSchritt]],
  diener: Object.fromEntries(SKELETTE_NAMEN().map(id => [id, { denke: (k, d, dt) => denke(k, d, dt), schlag: (k, d) => skelettSchlag(k, d), stirb: (k, d) => zerfalle(k, d) }])),
};
/** Hier noch nicht SKELETTE benutzen: Beim Laden ist skelette.js unter Umständen noch nicht so weit. */
function SKELETTE_NAMEN() { return Object.values({ w: 'archer', a: 'knight', s: 'bard' }); }
