// THE PIXEL CUP, Kern: Setts Totenbeschwörung (Spielgestalter 2.1.2027), dazu zwei Zustände, die jeder Kämpfer haben kann: STUMM und BLIND. Zeichnet nicht und läuft in Node. Die Skelette selbst: skelette.js.
// PASSIVE: Ein Skelett zerfällt zu Knochenstaub (k.staub {x, y, t, von, form}). Läuft ein Gegner hindurch, ist er eine Weile blind; läuft Sett hindurch, nimmt er ihn auf (`f.pulver`), und sein nächstes Skelett wird
// größer und stärker, beliebig weit. Horten geht nicht: Jede Beschwörung verbraucht alles, was er hat. Jedes Skelett hinterlässt genau einen Haufen, egal wie groß es war (sonst wüchse das von allein ins Unendliche).
// STUMM (`f.stumm`, Sekunden): magische Fähigkeiten gehen nicht, und eine, die gerade ausholt, bricht ab. Was magisch ist, steht bei JEDER Fähigkeit in helden.js (`art`). Danach ist man kurz davor sicher (STUMMFREI).
// BLIND (`f.blind`): Der Spieler sieht nur noch einen kleinen Kreis um sich (main.js), die CPU nimmt nichts wahr, was weiter weg ist als SICHT (cpu.js).
import { ACHT } from './figur.js';
import { HELDEN } from './helden.js';
import { innen } from './arenen.js';
import { zerstoere, zerstreuen } from './falter.js';
import { beschaedige, dingBei, trittauf } from './objekte.js';
import { neuesSkelett, zerfalle } from './skelette.js';
const F = .72;
export const HOECHSTENS = 3, SICHT = 46, STAUB = { r: 11, leben: 14, still: .35 }, BLIND = 2.4, BLINDFREI = 2, STUMMFREI = 3, GRIFF = 60;
export const KNECHT = { w: 'archer', a: 'knight', s: 'bard' };

export const magisch = (id, taste) => HELDEN[id] && HELDEN[id].faehig[taste] && HELDEN[id].faehig[taste].art === 'magisch';
/** Nimmt einem Kämpfer für `dauer` Sekunden seine Magie. Den Bard, der selbst magisch ist, bringt es aus dem Takt. */
export function verstumme(k, a, dauer) {
  if (a.stumm > 0 || a.stummfrei > 0 || a.schutz > 0 || a.segen > 0 || a.anim === 'ko' || a.weg) return false; a.stumm = dauer; a.stummfrei = dauer + STUMMFREI; k.klang('verstummt', a.x);
  if (a.anim === 'falter') { zerstreuen(k, a); a.vx = a.vy = 0; a.starte('idle'); k.klang('zurueck', a.x); } else if (a.aktiv && !a.zugeschlagen && magisch(a.id, a.taste)) { a.vx = a.vy = 0; a.starte('idle'); k.klang('verpufft', a.x); }
  return true;
}
export const skeletteVon = (k, f) => k.diener.filter(d => d.herr === f && !d.weg);

/** W, A, S: aus dem Boden vor ihm steigt ein Skelett. Mehr als HOECHSTENS hat er nie: Dann zerfällt sein ältestes, und dessen Staub gehört zum Plan. */
export function beschwoere(k, f, art) {
  const meine = skeletteVon(k, f), [dx, dy] = ACHT[f.blick]; if (meine.length >= HOECHSTENS) zerfalle(k, meine[0]);
  let ort = null; for (const [v, s] of [[25, 0], [20, 14], [20, -14], [-22, 0]]) { const [x, y] = innen(k.arena, f.x + dx * v - dy * s, f.y + (dy * v + dx * s) * .8); if (!dingBei(k, x, y, 8)) { ort = [x, y]; break; } }
  const p = f.pulver || 0; f.pulver = 0; neuesSkelett(k, f, art, ...(ort || [f.x, f.y]), p); k.klang('beschwoert', f.x); if (p) k.klang('verstaerkt', f.x);
}
/** D: Unter der Kutte schießt ein langer Knochenarm hervor, packt den Ersten in seiner Bahn und wirft ihn in eine zufällige Richtung, grob nach vorn. Ein Ding hält ihn auf. */
export function greife(k, f) {
  const [dx, dy] = f.richt || ACHT[f.blick], u = [dx, dy * .8 / F], m = Math.hypot(...u), lage = (o) => { const a = o.x - f.x, b = (o.y - f.y) / F; return [(a * u[0] + b * u[1]) / m, (a * u[1] - b * u[0]) / m]; }, S = HELDEN.sett.faehig.d.schaden; let weit = GRIFF, griff = false;
  for (const d of k.dinge) { const [l, q] = lage(d); if (l > 0 && l - d.r < weit && Math.abs(q) < d.r) { weit = Math.max(10, l - d.r * .6); griff = d; } } if (griff) beschaedige(k, griff, S);
  const beute = k.andere(f).map(a => [a, ...lage(a)]).filter(([a, l, q]) => l > -3 && l < weit + 6 && Math.abs(q) < 12 && !(a.schutz > 0)).sort((a, b) => a[1] - b[1])[0]; k.klang('greift', f.x);
  // Auch wer nach einem Wurf noch fest steht, lässt sich packen: Er fliegt so weit weg, dass der Arm ihn nie festnagelt, und es ist Setts einzige Verteidigung gegen stures Bedrängen
  if (beute) { const [a, l] = beute, w = Math.atan2(dy * .8, dx) + (k.zufall() - .5) * 1.7; weit = Math.max(12, l); griff = a; a.fest = 0; k.faust(a, f); k.stopp = .09; if (k.trifft(a, S, [Math.cos(w) * 320, Math.sin(w) * 320], 'schleudern', .24)) f.traf = f.seit; k.klang('schleudert', a.x); }
  for (let l = 10; l < weit; l += 10) zerstoere(k, f.x + dx * l, f.y + dy * l * .8, 11, f); f.arm = { weit, griff: !!griff };
}

/** Zustände laufen ab, Staub wird aufgewirbelt oder aufgenommen. */
export function settSchritt(k, dt) {
  for (const a of k.alle) { for (const n of ['stumm', 'stummfrei', 'blind', 'blindfrei', 'segen']) if (a[n] > 0) a[n] = Math.max(0, a[n] - dt); if (a.segen > 0) a.schutz = Math.max(a.schutz, .05); }      // der Segen des Bards (Solo) macht unverwundbar
  for (const s of k.staub) {
    s.t += dt; if (s.t > STAUB.leben) { s.weg = true; continue; } if (s.t < STAUB.still) continue; for (const b of k.boeen) if (b.von.team !== s.von.team && Math.hypot(s.x - b.x, (s.y - b.y) / F) < 20) { s.weg = true; k.zeige('staub', s.x, s.y, { ebene: 0, gross: true }); }      // Wind verweht ihn
    if (s.weg) continue; const nah = (a) => a.anim !== 'ko' && Math.hypot(a.x - s.x, (a.y - s.y) / F) < STAUB.r;
    if (nah(s.von)) { s.weg = true; s.von.pulver = (s.von.pulver || 0) + 1; k.zeige('sog', s.x, s.y, { ebene: 1, f: s.von }); k.klang('saugt', s.x); continue; }
    for (const a of k.figuren) if (a.team !== s.von.team && nah(a) && trittauf(a) && !(a.schutz > 0) && !(a.blindfrei > 0)) { a.blind = BLIND; a.blindfrei = BLIND + BLINDFREI; k.zeige('staub', a.x, a.y, { ebene: 1, gross: true }); k.klang('blind', a.x); }      // Skelette haben keine Augen, die man blenden könnte
  }
  k.staub = k.staub.filter(s => !s.weg);
}
