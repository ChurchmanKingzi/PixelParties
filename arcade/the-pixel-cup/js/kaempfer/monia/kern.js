// THE PIXEL CUP: Cool Rescuer Monia, Wirkung ihrer Fähigkeiten. Zeichnet nicht und läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { ACHT, richtung } from '../../figur.js';
import { HELDEN } from '../../helden.js';
import { abstand } from '../../kampf.js';
import { draussen } from '../../arenen.js';
import { zerstoere } from '../../falter.js';
import { treffDinge, dingBei, beschaedige, deckung } from '../../objekte.js';
const REICHWEITE = .36;      // Sekunden, bis ein Luftstern verpufft

export default {
  listen: ['sterne'],      // Luftsterne {x, y, z, dx, dy, t, von}
  dauer: (k, f, taste) => (taste === 's' ? .2 : 0),
  beginnt(k, f, taste) { if (taste === 'a') k.klang('abheben', f.x); },
  schlag: {
    w(k, f, dx, dy) { k.sterne.push({ x: f.x + dx * 16, y: f.y + dy * 12, z: f.hoehe + 12, dx, dy, t: 0, von: f }); k.zeige('ring', f.x + dx * 15, f.y + dy * 11, { z: f.hoehe + 12, ebene: 2, blick: f.blick }); k.klang('stern', f.x); },
    a(k, f, dx, dy, T) { k.zeige('beben', f.x, f.y + 1, { ebene: 0 }); k.zeige('brocken', f.x, f.y, { ebene: 1 }); k.ruckeln = 8; k.klang('einschlag', f.x); treffDinge(k, f.x, f.y, 46, T('a')); for (const a of k.andere(f)) if (abstand(a, f.x, f.y) < 46 && k.trifft(a, T('a'), [0, 0], 'wackeln', .8)) f.traf = f.seit; },
    s(k, f, dx, dy) { f.vx = dx * 380; f.vy = dy * 300; f.beute = f.rammt = null; k.klang('dash', f.x); },
    d(k, f, dx, dy, T) { k.klang('schwung', f.x); treffDinge(k, f.x + dx * 15, f.y + dy * 11, 12, T('d')); for (const a of k.erreichbar(f, f.x + dx * 15, f.y + dy * 11, 17)) k.haken(f, a, k.trifft(a, T('d'), [dx * 190, dy * 150], 'treffer', .12)); },
  },
  /** Der Dash: wirft den Ersten, den er erwischt, vor sich her. */
  schritt(k, f) {
    if (f.anim !== 's') return;
    if (f.teil === 'schleife') {
      if (!(f._geist > f.uhr - .035)) { f._geist = f.uhr; k.zeige('geist', f.x, f.y, { ebene: 1, f, bild: f.bild, reihe: f.reihe, hoehe: f.hoehe + f.z }); }
      const [dx, dy] = f.richt || ACHT[f.blick]; if (!f.beute) { f.beute = k.andere(f).find(a => abstand(a, f.x + dx * 9, f.y + dy * 7) < 15 && !(a.schutz > 0) && !deckung(k, f.x, f.y, a.x, a.y)) || null; if (f.beute) { k.faust(f.beute, f); k.trifft(f.beute, HELDEN.monia.faehig.s.schaden, [dx * 210, dy * 168], 'schleudern', .22) !== 'steckt' && (f.traf = f.seit); } }
    } else if (f.teil === 'aus' && Math.hypot(f.vx, f.vy) > 150) { f.vx *= .55; f.vy *= .55; }
  },
  /** Der Dash endet am Fels. */
  amDing(k, f, d) { if (f.anim === 's' && f.teil === 'schleife' && f.rammt !== d) { f.rammt = d; f.vx = f.vy = 0; f.beute = d; k.zeige('faustknall', (f.x + d.x) / 2, (f.y + d.y) / 2, { z: 14, ebene: 2 }); beschaedige(k, d, k.schadenVon(f)); } },
  welt: [[40, sterneSchritt]],
};
function sterneSchritt(k, dt) {
  for (const s of k.sterne) {
    k.wer = s.von; s.t += dt; s.x += s.dx * 460 * dt; s.y += s.dy * 368 * dt;
    if (!(s.spur > s.t - .03)) { s.spur = s.t; k.zeige('ring', s.x - s.dx * 7, s.y - s.dy * 6, { z: s.z, ebene: 1, blick: richtung(s.dx, s.dy) }); }
    zerstoere(k, s.x, s.y, 13, s.von); const a = k.andere(s.von).find(q => abstand(q, s.x, s.y) < 11 && !(q.schutz > 0)), d = a ? null : dingBei(k, s.x, s.y, 4); if (d) beschaedige(k, d, HELDEN.monia.faehig.w.schaden);
    if (a || d || s.t > REICHWEITE || draussen(k.arena, s.x, s.y, 14)) { s.weg = true; k.zeige('sternknall', s.x, s.y, { z: s.z, ebene: 2 }); k.klang('sternknall', s.x); if (a) k.trifft(a, HELDEN.monia.faehig.w.schaden, [s.dx * 90, s.dy * 70], 'treffer', .1, 1); }
  }
  k.sterne = k.sterne.filter(s => !s.weg);
}
