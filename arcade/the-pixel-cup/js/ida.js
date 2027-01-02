// THE PIXEL CUP, Kern: Idas Feuer (Spielgestalter 2.1.2027). Zeichnet nicht und läuft in Node; die Flammen malt lohe.js.
// PASSIVE: `glut` (0..1) ist der Anteil ihres Lebens, den sie verloren hat. Sie startet sehr schwach und endet extrem stark: Jeder Wert ihrer Fähigkeiten in helden.js, der ein Paar [kalt, glühend] ist, liegt je nach
// glut dazwischen (`werte`): Schaden, Startup, End-Lag, Zahl, Größe, Tempo und Dauer. REGEL: Neue Werte für Ida immer als Paar, nie eine zweite Stufe oder ein Schwellenwert daneben.
//   k.flammen   A: einzelne Flammen auf den vier Diagonalen {x, y, dx, dy, t (negativ = kommt noch), leben, tempo, r, schaden, von}
//   k.feuer     W: brennende Stellen am Boden {x, y, t, leben, r, schaden, von}; sie tun allen weh, die den Boden berühren (`trittauf`), nur Ida und ihrem Partner nicht
//   k.lawinen   S: eine Wand aus Feuer, die langsam geradeaus rollt {x, y, u (Richtung am Boden), t, leben, breit, tief, tempo, schaden, von, erwischt}; sie überrollt auch Felsen
import { ACHT } from './figur.js';
import { biege, schlagrichtung } from './zielhilfe.js';
import { HELDEN } from './helden.js';
import { draussen } from './arenen.js';
import { zerstoere } from './falter.js';
import { treffDinge, dingBei, beschaedige, trittauf } from './objekte.js';
const F = .72, VOLL = .85, ZACK = .15, WINKEL = .9, TAKT = .65, SPUR = 9;      // VOLL: bei diesem Anteil verlorenen Lebens glüht sie ganz; ZACK: Sekunden je Zacke, WINKEL: so schräg (Bogenmaß); TAKT: so oft tut Bodenfeuer weh; SPUR: Pixel zwischen zwei Brandstellen

/** Wie heiß ist sie? 0 = unverletzt, 1 = am Ende ihrer Kräfte und am stärksten. `hitze` überschreibt es in der Vorführung. */
export const glut = (f) => (f.id !== 'ida' ? 0 : f.hitze !== undefined ? f.hitze : Math.min(1, (1 - f.lp / f.lpMax) / VOLL));
/** Die Werte einer Fähigkeit, wie sie gerade gelten: Paare [kalt, glühend] gemischt, alles andere unverändert. */
export function werte(id, k, g = 0) { const q = HELDEN[id].faehig[k]; if (id !== 'ida') return q; const o = {}; for (const n in q) o[n] = Array.isArray(q[n]) ? q[n][0] + (q[n][1] - q[n][0]) * g : q[n]; return o; }
const nun = (f, k) => werte('ida', k, glut(f));
const amBoden = ([dx, dy]) => { const x = dx, y = dy * .8 / F, l = Math.hypot(x, y); return [x / l, y / l]; };      // Richtung in Bodenmaßen
// Ihre Flammen treffen, was sie sichtbar streifen (Spielgestalter 2.1.2027): halbe Körperbreite des Ziels je Art dazu
const RAND = { zickzack: 14, flamme: 8, boden: 7, lawine: 7 };

// ── W: als Flamme im Zickzack ──
export function zuender(k, f) { f.erwischt = new Set(); f.richt = biege(k, f, 150); f.spur = null; k.zeige('lohe', f.x, f.y, { ebene: 2, r: 9 + glut(f) * 8 }); k.klang('zischt', f.x); }
/** Ein Schritt des Flugs: schnell, im Zickzack um die Blickrichtung, trifft jeden einmal und setzt den Boden in Brand. */
export function zickzack(k, f) {
  const V = nun(f, 'w'), v = f.richt || ACHT[f.blick], w = Math.atan2(v[1], v[0]) + (Math.floor(f.imTeil / ZACK + .5) % 2 ? -WINKEL : WINKEL), dx = Math.cos(w), dy = Math.sin(w); f.vx = dx * V.tempo; f.vy = dy * V.tempo * .8;
  if (!f.spur || Math.hypot(f.x - f.spur[0], f.y - f.spur[1]) >= SPUR) { f.spur = [f.x, f.y]; k.feuer.push({ x: f.x, y: f.y, t: 0, leben: V.brennt * (.85 + k.zufall() * .3), r: V.fleck, schaden: Math.max(1, Math.round(V.brand)), von: f, phase: Math.floor(k.zufall() * 48) }); }
  const d = dingBei(k, f.x + dx * 6, f.y + dy * 5, 9, null); if (d && !f.erwischt.has(d)) { f.erwischt.add(d); beschaedige(k, d, V.schaden); f.schleife = 0; }      // an einem Fels ist Schluss
  for (const a of k.erreichbar(f, f.x, f.y, RAND.zickzack + V.r)) { if (f.erwischt.has(a) || a.schutz > 0) continue; f.erwischt.add(a); k.faust(a, f); k.trifft(a, V.schaden, [dx * 200, dy * 160], 'treffer', .16, 1); if (a.id === 'knight') f.schleife = Math.min(f.schleife, f.imTeil + .32); }      // am massigen Death Knight bleibt sie fast hängen: Nur glühend kommt sie noch ein gutes Stück an ihm vorbei
}
// ── A: das X ──
export function kreuzfeuer(k, f) {
  const V = nun(f, 'a'), n = Math.round(V.anzahl); for (const s of [1, -1, 3, -3]) { const [dx, dy] = biege(k, f, V.tempo * V.leben + 25, .2, ACHT[(f.blick + s + 8) % 8]); for (let i = 0; i < n; i++) k.flammen.push({ x: f.x + dx * 15, y: f.y + dy * 12, dx, dy, t: -i * .1, leben: V.leben, tempo: V.tempo, r: V.r, schaden: V.schaden, frisst: V.frisst, von: f, phase: i * 7 + (s + 3) * 5 }); }
  k.klang('feuerstoss', f.x); k.zeige('lohe', f.x, f.y, { ebene: 1, r: 6 + V.r });
}
// ── S: die Lawine ──
export function lawine(k, f) { const V = nun(f, 's'), [dx, dy] = biege(k, f, 220); k.lawinen.push({ x: f.x + dx * 24, y: f.y + dy * 19, u: amBoden([dx, dy]), t: 0, leben: V.leben, breit: V.breit, tief: V.tief, tempo: V.tempo, schaden: V.schaden, von: f, erwischt: new Set(), glut: glut(f) }); k.ruckeln = Math.max(k.ruckeln, 5 + glut(f) * 4); k.klang('lawine', f.x); }
/** Lage eines Punkts zur Lawine: [Strecke nach vorn, Abstand quer dazu] in Bodenmaßen. */
export const lageZu = (l, x, y) => { const a = x - l.x, b = (y - l.y) / F; return [a * l.u[0] + b * l.u[1], a * l.u[1] - b * l.u[0]]; };
// ── D ──
export function brandfaust(k, f) {
  const V = nun(f, 'd'), [dx, dy] = schlagrichtung(k, f), r = V.weite; k.klang('schwung', f.x); treffDinge(k, f.x + dx * 15, f.y + dy * 11, r - 5, V.schaden);
  for (const a of k.erreichbar(f, f.x + dx * 15, f.y + dy * 11, r)) if (k.haken(f, a, k.trifft(a, V.schaden, [dx * V.stoss, dy * V.stoss * .8], 'treffer', .12))) { k.zeige('lohe', a.x, a.y, { ebene: 2, z: 8, r: 4 + glut(f) * 6 }); k.klang('brennt', a.x); }
}

/** Alles, was nach ihrem Schlag allein weiterbrennt. */
export function idaSchritt(k, dt) {
  for (const s of k.flammen) {
    k.wer = s.von; s.t += dt; if (s.t < 0) { if (s.von.anim === 'ko') s.weg = true; continue; } s.x += s.dx * s.tempo * dt; s.y += s.dy * s.tempo * .8 * dt; s.frisst -= zerstoere(k, s.x, s.y, s.r + 2, s.von); if (s.frisst <= 0) { s.weg = true; k.zeige('lohe', s.x, s.y, { ebene: 1, z: 6, r: s.r }); continue; }      // eine kalte Flamme erlischt an einem einzigen Falter
    const a = k.andere(s.von).find(q => !(q.schutz > 0) && Math.hypot(q.x - s.x, (q.y - s.y) / F) < s.r + RAND.flamme), d = a ? null : dingBei(k, s.x, s.y, s.r * .5); if (d) beschaedige(k, d, s.schaden); if (a) { k.trifft(a, s.schaden, [s.dx * 130, s.dy * 104], 'treffer', .12, 1); k.klang('brennt', s.x); }
    if (a || d || s.t > s.leben || draussen(k.arena, s.x, s.y, 10)) { s.weg = true; k.zeige('lohe', s.x, s.y, { ebene: 1, z: 6, r: s.r }); }
  }
  for (const l of k.lawinen) {
    k.wer = l.von; l.t += dt; l.x += l.u[0] * l.tempo * dt; l.y += l.u[1] * F * l.tempo * dt; if (l.t > l.leben || draussen(k.arena, l.x, l.y, 26)) { l.weg = true; continue; }
    const auf = Math.min(1, l.t / .35), drin = (x, y, r) => { const [v, q] = lageZu(l, x, y); return Math.abs(v) < l.tief * auf + r && Math.abs(q) < l.breit * auf + r * .6; };
    for (const a of k.andere(l.von)) if (!l.erwischt.has(a) && !(a.schutz > 0) && drin(a.x, a.y, RAND.lawine)) { l.erwischt.add(a); k.trifft(a, l.schaden, [l.u[0] * 210, l.u[1] * F * 210], 'schleudern', .22); k.zeige('lohe', a.x, a.y, { ebene: 2, z: 8, r: 12 }); k.klang('brennt', a.x); }
    for (const d of [...k.dinge]) if (!l.erwischt.has(d) && drin(d.x, d.y, d.r) && beschaedige(k, d, l.schaden)) l.erwischt.add(d);
    for (const q of k.falter) if (!q.weg && q.von !== l.von && drin(q.x, q.y, 6)) zerstoere(k, q.x, q.y, 2, l.von);
    if (!(l.grollt > l.t - .5)) { l.grollt = l.t; k.klang('grollt', l.x); k.ruckeln = Math.max(k.ruckeln, 2); }
  }
  for (const b of k.boeen) {                            // Wind bläst Feuer aus: Flammen im Flug und brennende Stellen, nicht die Lawine
    for (const s of k.flammen) if (!s.weg && s.t > 0 && s.von !== b.von && Math.hypot(s.x - b.x, (s.y - b.y) / F) < 20) { s.weg = true; k.zeige('glitzer', s.x, s.y, { z: 6, ebene: 2 }); } for (const q of k.feuer) if (q.von !== b.von && Math.hypot(q.x - b.x, (q.y - b.y) / F) < 20) q.leben = Math.min(q.leben, q.t + .3);
  }
  for (const q of k.feuer) q.t += dt; k.wer = null;
  for (const f of k.alle) {
    f.brennt = Math.max(0, (f.brennt || 0) - dt); if (f.anim === 'ko' || f.weg || f.brennt > 0 || f.schutz > 0 || !trittauf(f)) continue;
    const q = k.feuer.find(q => q.t > .12 && q.t < q.leben && q.von.team !== f.team && Math.hypot(f.x - q.x, (f.y - q.y) / F) < q.r + RAND.boden); if (!q) continue; f.brennt = TAKT; f.blitz = Math.max(f.blitz || 0, .05); k.klang('zisch', f.x); k.zieheAb(f, q.schaden, q.von);
  }
  for (const d of k.dinge) { d.brennt = Math.max(0, (d.brennt || 0) - dt); if (d.brennt > 0) continue; const q = k.feuer.find(q => q.t > .12 && q.t < q.leben && Math.hypot(d.x - q.x, (d.y - q.y) / F) < q.r + d.r * .7); if (q && beschaedige(k, d, q.schaden)) d.brennt = TAKT * 2; }
  k.flammen = k.flammen.filter(s => !s.weg); k.lawinen = k.lawinen.filter(l => !l.weg); k.feuer = k.feuer.filter(q => q.t < q.leben);
}
/** Brennt es hier (für die CPU)? ich: eigenes Feuer und das des Partners zählt nicht. */
export const inFlammen = (k, x, y, ich, r = RAND.boden + 1) => k.feuer.some(q => q.von.team !== ich.team && q.leben - q.t > .25 && Math.hypot(q.x - x, (q.y - y) / F) < q.r + r);
