// THE PIXEL CUP: Sett, the Adept of Necromancy, als Computergegner: wie er spielt (`waehle`, `naehe`) und wie die anderen auf ihn reagieren (`warnt`, `gefahren`, `laedt`). c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js.
import { abstand } from '../../kampf.js';
import { GRIFF, skeletteVon } from '../../sett.js';
export default {
  /** Sett: Hinter seinen Skeletten bleiben, sie ersetzen, Staub einsammeln und Aufdringliche wegwerfen. Erst der Knight als Schild, dann der Bard, dann Archer. Mit viel Staub darf auch das älteste Skelett gehen. */
  waehle(c, f) {
    const { ich, k } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), offen = c.offen(f), z = c.zufall(), meine = skeletteVon(k, ich), hat = (id) => meine.filter(q => q.id === id).length, p = ich.pulver || 0;
    if (d < GRIFF - 2 && quer < 11 && (d > 24 || c.nah > c.zoegern) && !f.hilflos && f.id !== 'bard' && z < (c.laedt(f) ? 1 : .8)) return ['d', r]; if (ich.stumm > 0) return null;
    const ruhig = d > (f.id === 'bartas' ? 112 : 78) || offen || ich.abbruch; if (!ruhig && z > .12) return null; const weg = (r + 4) % 8, seite = (r + (c.seite > 0 ? 2 : 6)) % 8;
    if (f.id === 'bartas' && hat('knight') < 2) return ['a', r];      // seine Bomben räumen alles ab, was nicht viel aushält: zwei Knights als Schild
    if (!hat('knight')) return ['a', r]; if (!hat('bard') && d > 90) return ['s', weg]; if (meine.length < 3) return hat('archer') ? ['a', r] : ['w', seite];
    if (p > 0 && z < .12 + p * .12) return z < .1 ? ['w', seite] : ['a', r]; return null;
  },
  naehe: (c, f) => (f.id === 'bartas' ? [155, 165, 175] : [105, 120, 135, 90]),
  dran: (c, f) => (c.laedt(f) ? 44 : 90), reiz: -.45, pause: .6, pauseGegen: .6,
  /** Wer auflädt, den greift er sich lieber, als vor ihm wegzulaufen. */
  bleibt: (c, f, laedt) => laedt && f.seit < .55 && abstand(c.ich, f.x, f.y) < 95,
  /** Zuerst Staub einsammeln: das nächste Häufchen, das nah bei ihm und nicht neben dem Feind liegt. */
  zuerst(c, f) { const s = staub(c, f); return s ? [s.x, s.y] : null; },
  gefahren: [[20, (c, h) => {
    const { ich, k } = c;
    for (const o of h.sichtbar(k.hagel)) if (!c.harmlos(o) && o.t > c.reaktion && c.geahnt(o, .85)) h.flieh(o.x, o.y, c.weite(o, o.r + 12));      // der Schatten am Boden zeigt, wo die Pfeile fallen
    for (const s of h.sichtbar(k.pfeile)) if (!c.harmlos(s) && s.t > .12 && c.geahnt(s, .4)) { const [l, q] = [(ich.x - s.x) * s.dx + (ich.y - s.y) * s.dy, Math.abs((ich.x - s.x) * s.dy * .8 - (ich.y - s.y) * s.dx)]; if (l > 0 && l < 75 && q < c.weite(s, 13)) { h.x += -s.dy * c.seite; h.y += s.dx * c.seite; } }
    for (const s of h.sichtbar(k.risse)) if (!c.harmlos(s) && !s.erwischt.has(ich) && s.t > c.reaktion * .7 && c.geahnt(s, .7)) { const a = ich.x - s.x, b = ich.y - s.y, l = a * s.dx + b * s.dy, q = a * s.dy - b * s.dx; if (l > -4 && l < 110 && Math.abs(q) < c.weite(s, s.lang + 14)) { const v = Math.abs(q) < 3 ? c.seite : Math.sign(q); h.x += s.dy * v * 1.4; h.y -= s.dx * v * 1.4; } }
    for (const d of h.sichtbar(k.diener)) if (d.team !== ich.team && d.id === 'knight' && (d.anim === 'd' || d.anim === 's') && !d.zugeschlagen && d.seit > c.reaktion && c.geahnt(d.tat, .5)) h.flieh(d.x, d.y, c.weite(d, 34 * d.gr, d.seit));
  }]],
};
function staub(c, f) { const { ich, k } = c; let best = null, n = 130; for (const s of k.staub) if (s.von === ich && !s.weg) { const w = abstand(ich, s.x, s.y); if (w < n && abstand(f, s.x, s.y) > Math.min(46, w + 12)) { n = w; best = s; } } return best; }
