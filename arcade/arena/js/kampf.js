// ARENA (Arbeitstitel), Kern: die Fähigkeiten von Monia und Bartas mit Wirkung und Effekten. Zeichnet nicht und läuft in Node.
// `fx` = laufende Effekte {art, x, y, z, t, ebene}: ebene 0 liegt auf dem Boden (unter den Figuren), 1 sortiert sich nach y ein, 2 liegt darüber.
import { Figur, ACHT, DT } from './figur.js';
export const MASSE = { breite: 320, hoehe: 180, rand: [20, 42, 300, 170] };
const abstand = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / .72);     // Kreise am Boden sind durch den Blickwinkel flach
const vom = (a, x, y, blick, kraft) => { let dx = a.x - x, dy = a.y - y; const l = Math.hypot(dx, dy); if (l < 2) [dx, dy] = [-ACHT[blick][0], -ACHT[blick][1]]; const m = Math.hypot(dx, dy); return [dx / m * kraft, dy / m * kraft * .8]; };

export class Kampf {
  constructor(blaetter) { this.blaetter = blaetter; this.figuren = []; this.fx = []; this.kreuze = []; this.sterne = []; this.ruckeln = 0; this.zeit = 0; this.stopp = 0; }
  dazu(id, x, y, blick) { const f = new Figur(id, this.blaetter[id], x, y, blick); this.figuren.push(f); return f; }
  zeige(art, x, y, o = {}) { const e = Object.assign({ art, x, y, z: 0, t: 0, ebene: 1 }, o); this.fx.push(e); return e; }
  andere(f) { return this.figuren.filter(a => a !== f && a.anim !== 'ko'); }
  /** Taste W, A, S oder D. */
  faehigkeit(f, k) {
    if (f.id === 'monia') return f.aktion(k, k === 's' ? .2 : 0);
    return k === 'a' ? f.aktion('a', 1.15) : f.aktion(k);
  }
  knall(x, y, r, kraft, wen, gross) {
    this.zeige(gross ? 'explosion-gross' : 'explosion', x, y, { ebene: 1 }); this.zeige('brand', x, y, { ebene: 0, r: gross ? 34 : 15 }); this.ruckeln = Math.max(this.ruckeln, gross ? 9 : 4);
    for (const a of wen) if (abstand(a, x, y) < r) a.treffe(vom(a, x, y, a.blick, kraft), 'schleudern', gross ? .5 : .34);
  }
  schlag(f) {
    const [dx, dy] = ACHT[f.blick], W = { monia: {
      w: () => { this.sterne.push({ x: f.x + dx * 16, y: f.y + dy * 12, z: f.hoehe + 12, dx, dy, t: 0, von: f }); this.zeige('ring', f.x + dx * 15, f.y + dy * 11, { z: f.hoehe + 12, ebene: 2, blick: f.blick }); },
      a: () => { this.zeige('beben', f.x, f.y + 1, { ebene: 0 }); this.zeige('brocken', f.x, f.y, { ebene: 1 }); this.ruckeln = 8; for (const a of this.andere(f)) if (abstand(a, f.x, f.y) < 62 && !a.fliegt) a.treffe([0, 0], 'wackeln', 1.1); },
      s: () => { f.vx = dx * 380; f.vy = dy * 300; f.beute = null; },
      d: () => { for (const a of this.andere(f)) if (abstand(a, f.x + dx * 15, f.y + dy * 11) < 17) { this.treffer(a, f); a.treffe([dx * 190, dy * 150], 'treffer', .12); } },
    }, bartas: {
      w: () => this.kreuz(f.x + dx * 46, f.y + dy * 36, 1),
      los: () => { this.zeige('wirbel', f.x, f.y, { z: 14, ebene: 2 }); this.knall(f.x, f.y, 84, 300, this.andere(f), true); },
      s: () => [0, -1, 1].forEach((s, i) => { const [a, b] = ACHT[(f.blick + s + 8) % 8], w = s ? 58 : 84; this.kreuz(f.x + a * w, f.y + b * w * .78, .8 + i * .3); }),
      d: () => { const a = this.andere(f).find(q => abstand(q, f.x + dx * 16, f.y + dy * 12) < 18); if (!a) return; this.knall(f.x + dx * 15, f.y + dy * 12 + 1, 0, 0, []); a.treffe([dx * 250, dy * 200], 'schleudern', .36); f.treffe([-dx * 220, -dy * 175], 'schleudern', .3); },
    } }[f.id][f.anim]; if (W) W();
  }
  treffer(a, f) { this.zeige('faustknall', (a.x + f.x) / 2, (a.y + f.y) / 2 + 1, { z: 14, ebene: 2 }); this.stopp = .05; }
  kreuz(x, y, zuender) { const [l, o, r, u] = MASSE.rand; this.kreuze.push({ x: Math.max(l, Math.min(r, x)), y: Math.max(o, Math.min(u, y)), t: 0, zuender }); }

  schritt(dt = DT) {
    if (this.stopp > 0) { this.stopp -= dt; return; }                    // Trefferstopp: ein Wimpernschlag Stillstand gibt dem Schlag Gewicht
    this.zeit += dt; this.ruckeln = Math.max(0, this.ruckeln - dt * 22);
    for (const f of this.figuren) {
      f.schritt(dt); const [l, o, r, u] = MASSE.rand; f.x = Math.max(l, Math.min(r, f.x)); f.y = Math.max(o, Math.min(u, f.y));
      for (const e of f.ereignisse.splice(0)) { if (e === 'schlag') this.schlag(f); if (e === 'ende:a' && f.id === 'bartas') f.starte('los'); if (e === 'aufprall') { this.zeige('staub', f.x, f.y, { ebene: 0, gross: true }); this.ruckeln = Math.max(this.ruckeln, 3); } }      // zu Ende aufgeladen, niemand hat ihn gestört
      if (f.id === 'monia' && f.anim === 's') {
        if (f.teil === 'schleife') {
          if (!(f._geist > f.uhr - .035)) { f._geist = f.uhr; this.zeige('geist', f.x, f.y, { ebene: 1, f, bild: f.bild, reihe: f.reihe, hoehe: f.hoehe + f.z }); }
          const [dx, dy] = ACHT[f.blick]; if (!f.beute) { f.beute = this.andere(f).find(a => abstand(a, f.x + dx * 9, f.y + dy * 7) < 18) || null; if (f.beute) { this.treffer(f.beute, f); f.beute.treffe([dx * 400, dy * 320], 'schleudern', .32); } }
        } else if (f.teil === 'aus' && Math.hypot(f.vx, f.vy) > 150) { f.vx *= .55; f.vy *= .55; }
      }
      if (f.anim === 'lauf' && f.teil === 'schleife') { const h = f.i % Math.ceil(f.k / 2); if (h === 0 && f._tritt !== f.i) this.zeige('staub', f.x - ACHT[f.blick][0] * 5, f.y - ACHT[f.blick][1] * 3 + 1, { ebene: 0 }); f._tritt = f.i; }
      if (f.anim === 'schleudern' && f.teil === 'aus' && !f.gelandet) { f.gelandet = true; if (f.id === 'bartas') this.zeige('staub', f.x, f.y, { ebene: 0, gross: true }); } else if (f.anim !== 'schleudern') f.gelandet = false;
    }
    for (const s of this.sterne) {
      s.t += dt; s.x += s.dx * 460 * dt; s.y += s.dy * 368 * dt;
      if (!(s.spur > s.t - .03)) { s.spur = s.t; this.zeige('ring', s.x - s.dx * 7, s.y - s.dy * 6, { z: s.z, ebene: 1, blick: ACHT.findIndex(a => a[0] === s.dx && a[1] === s.dy) }); }
      const a = this.andere(s.von).find(q => abstand(q, s.x, s.y) < 11), [l, o, r, u] = MASSE.rand;
      if (a || s.x < l - 12 || s.x > r + 12 || s.y < o - 12 || s.y > u + 12) { s.weg = true; this.zeige('sternknall', s.x, s.y, { z: s.z, ebene: 2 }); if (a) a.treffe([s.dx * 90, s.dy * 70], 'treffer', .1); }
    }
    this.sterne = this.sterne.filter(s => !s.weg);
    for (const k of this.kreuze) { k.t += dt; if (k.t >= k.zuender) this.knall(k.x, k.y, 32, 260, this.figuren.filter(f => f.anim !== 'ko')); }
    this.kreuze = this.kreuze.filter(k => k.t < k.zuender);
    for (const e of this.fx) e.t += dt;
  }
}
