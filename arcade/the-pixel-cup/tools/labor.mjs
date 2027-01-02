// THE PIXEL CUP: Balancing-Labor (Idee des Spielgestalters, 2.1.2027). Lässt Spielweisen („MOs“) gegeneinander antreten und zeigt, welche verdächtig oft gewinnt: Das spricht für
// einen Fehler im Entwurf (Endlos-Combo, fehlender End-Lag, fehlende Unverwundbarkeit). Alle nehmen wie die CPU wahr (Reaktionszeit, Ausweichen vor Bomben), nur die Wahl der
// Fähigkeiten und der Abstand unterscheiden sich.
// Aufruf: node arcade/the-pixel-cup/tools/labor.mjs [Runden je Paarung, 40] [json-Datei für alle Zahlen oder ''] [nur Paarungen mit diesem Kämpfer]      (nutzt alle Prozessorkerne; alle gegen alle mit 8 Runden rund zehn Minuten, mit `'' ida` ein Drittel davon)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { Kampf, abstand } from '../js/kampf.js';
import { Cpu } from '../js/cpu.js';
import { DT } from '../js/figur.js';
import { ARENEN, plaetze, innen, mitteVon } from '../js/arenen.js';

const SPRITES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sprites'), GRENZE = 180;      // GRENZE: nach so vielen Sekunden zählt, wer mehr Anteil an Lebenspunkten hat (90 war zu kurz: Gegen Ida, die erst am Ende stark wird, sah Sett wie der Sieger aus, im Spiel verlor er fast immer)
export const wuerfel = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function blaetter() { const B = {}; for (const d of fs.readdirSync(SPRITES)) { const m = /^(monia|bartas|beato|karian|ida|sett|archer|knight|bard)-(\w+)\.json$/.exec(d); if (m) (B[m[1]] = B[m[1]] || {})[m[2]] = JSON.parse(fs.readFileSync(path.join(SPRITES, d), 'utf8')); } return B; }

// Reichweite, in der eine Fähigkeit treffen kann: [von, bis, erlaubter Abstand quer zur Schlagrichtung]
const WEITE = { monia: { w: [0, 160, 9], a: [0, 54, 99], s: [0, 92, 14], d: [0, 30, 99] }, bartas: { w: [18, 74, 24], a: [0, 80, 99], s: [40, 110, 34], d: [0, 36, 99] }, beato: { w: [0, 165, 99], a: [0, 80, 14], s: [0, 120, 99], d: [0, 30, 99] }, ida: { w: [20, 140, 26], a: [0, 95, 14], s: [40, 220, 30], d: [0, 29, 99] }, karian: { w: [30, 130, 30], a: [20, 76, 24], s: [0, 53, 99], d: [0, 72, 9] }, sett: { w: [0, 400, 99], a: [0, 400, 99], s: [0, 400, 99], d: [0, 62, 11] } };
const PLATZ = { ida: { w: 80, a: 55, s: 130, d: 18 }, monia: { w: 90, a: 26, s: 60, d: 18 }, bartas: { w: 46, a: 30, s: 78, d: 30 }, beato: { w: 100, a: 45, s: 60, d: 18 }, karian: { w: 60, a: 55, s: 30, d: 56 }, sett: { w: 120, a: 110, s: 130, d: 45 } };
/** Eine Spielweise. was(bot, f, d) → Taste oder null; nah(bot, f) → Wunschabstand; stur: ohne Ausweichen und ohne auf Unverwundbare zu achten. */
export const MOS = {
  ausgeglichen: null,                                  // die CPU des Spiels
  'alles spammen': { was: (b) => b.treffbar('wasd'[Math.floor(b.zufall() * 4)]), nah: () => 26 },
  'blind hämmern': { was: (b) => 'wasd'[Math.floor(b.zufall() * 4)], nah: () => 26, stur: true },
  'nur W': { was: (b) => b.treffbar('w'), nah: (b) => b.platzFuer('w') },
  'nur A': { was: (b) => b.treffbar('a'), nah: (b) => b.platzFuer('a') },
  'nur S': { was: (b) => b.treffbar('s'), nah: (b) => b.platzFuer('s') },
  'nur D': { was: (b) => b.treffbar('d'), nah: (b) => b.platzFuer('d') },
  'S dann D': { was: (b) => (b.ich.abbruch || b.ich.taste === 's' ? b.treffbar('d') || b.treffbar('s') : b.treffbar('s') || b.treffbar('d')), nah: (b) => b.platzFuer('d') },
  'A dann D': { was: (b, f) => (f.hilflos ? b.treffbar('d') : b.treffbar('a')), nah: () => 24 },
  'Rein und raus': { was: (b) => (b.zeit > (b.flucht || 0) ? b.treffbar('s') || b.treffbar('d') || b.treffbar('w') : null), nah: (b) => (b.zeit > (b.flucht || 0) ? b.platzFuer('d') : 130), danach: (b) => { b.flucht = b.zeit + 1.3; } },
  'Abstand halten': { was: (b, f, d) => (b.ich.id === 'karian' ? (d < 72 ? b.treffbar('d') : b.treffbar('a') || (b.k.dinge.length < 2 ? b.treffbar('w') : null)) : d < 32 ? b.treffbar('d') : b.treffbar('w') || (b.ich.id === 'bartas' ? b.treffbar('s') : null)), nah: (b) => (b.ich.id === 'karian' ? 67 : 110) },
  'Wegstoßen': { was: (b, f, d) => (b.ich.id === 'karian' ? (d < 50 ? b.treffbar('s') : b.treffbar('d') || b.treffbar('a')) : d < 60 ? b.treffbar(b.ich.id === 'bartas' ? 'd' : 'a') : b.treffbar('w')), nah: (b) => (b.ich.id === 'karian' ? 52 : 90) },
  'Lauern': { was: (b, f, d) => (d < 38 && (b.offen(f) || b.nah > .35) ? b.treffbar('d') : b.offen(f) ? b.treffbar('s') : null), nah: (b, f) => (b.offen(f) ? 24 : 62) },
};
export class Bot extends Cpu {
  constructor(k, ich, name, zufall) { super(k, ich, { zufall }); this.mo = MOS[name]; if (this.mo) { this[ich.id] = (f) => this.waehle(f); this.platz = (f) => this.ort(f); } }
  treffbar(t) { const { ich, f } = this, [von, bis, quer] = WEITE[ich.id][t], d = abstand(ich, f.x, f.y), [, q] = this.besteRichtung(f.x, f.y); return d >= von && d <= bis && q <= quer ? t : null; }
  platzFuer(t) { return PLATZ[this.ich.id][t]; }
  waehle(f) { this.f = f; const t = this.mo.was(this, f, abstand(this.ich, f.x, f.y)); return t ? [t, (this.besteRichtung(f.x, f.y)[0] + (t === 'a' && this.ich.id === 'ida' ? 1 : 0)) % 8] : null; }      // Idas X geht nie geradeaus
  ort(f) {
    this.f = f; const { ich, k } = this, nah = this.mo.nah(this, f), w = Math.atan2((ich.y - f.y) / .8, ich.x - f.x), r = Math.round((w + this.seite * .2) / (Math.PI / 4)) * Math.PI / 4; let [x, y] = innen(k.arena, f.x + Math.cos(r) * nah, f.y + Math.sin(r) * nah * .8);
    if (abstand(f, x, y) < nah * .6) [x, y] = mitteVon(k.arena); return [x, y];
  }
  gefahr() { return this.mo && this.mo.stur ? null : super.gefahr(); }
  schritt(dt) {
    if (!this.mo) return super.schritt(dt); this.ruhe = 0; const e = super.schritt(dt); if (e.taste === 's') this.halten = 2.5; if (e.taste && this.mo.danach) this.mo.danach(this); return e;
  }
}
/** Eine Runde: [1, 0], [0, 1] oder [.5, .5], dazu Dauer und was wie viel Schaden gemacht hat. */
export function runde(B, [h1, mo1], [h2, mo2], saat) {
  const arena = ARENEN[Object.keys(ARENEN)[saat % 3]], z = wuerfel(saat * 7919 + 13), k = new Kampf(B, arena, z), [p, q] = plaetze(arena), a = k.dazu(h1, ...p, 0), b = k.dazu(h2, ...q, 4), L = [new Bot(k, a, mo1, z), new Bot(k, b, mo2, z)]; let t = 0;
  for (; t < GRENZE && a.anim !== 'ko' && b.anim !== 'ko'; t += DT) { const E = L.map(c => c.schritt(DT)); [a, b].forEach((f, i) => { const e = E[i]; f.gedrueckt = e.halt; if (e.taste) k.faehigkeit(f, e.taste, e.blick); f.gehe(e.x, e.y); }); k.schritt(DT); k.klaenge.length = 0; k.fx.length = 0; }
  const x = a.anim === 'ko' ? 0 : a.lp / a.lpMax, y = b.anim === 'ko' ? 0 : b.lp / b.lpMax; return { s: Math.abs(x - y) < .01 ? .5 : x > y ? 1 : 0, t };
}
if (!isMainThread && Array.isArray(workerData)) {
  const B = blaetter(); for (const [nr, a, b, n] of workerData) { let s = 0, t = 0; for (let i = 0; i < n; i++) { const tausch = i % 2, r = tausch ? runde(B, b, a, nr * 1000 + i) : runde(B, a, b, nr * 1000 + i); s += tausch ? 1 - r.s : r.s; t += r.t; } parentPort.postMessage([nr, s / n, t / n]); }
} else if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const n = +process.argv[2] || 40, N = Object.keys(MOS), K = Object.keys(WEITE), arbeit = []; const nur = process.argv[4]; K.forEach((p, a) => K.forEach((q, b) => { if (b >= a && (!nur || p === nur || q === nur)) N.forEach((x, i) => N.forEach((y, j) => { if (p !== q || j > i) arbeit.push([arbeit.length, [p, x], [q, y], n]); })); }));
  const kerne = Math.max(1, os.cpus().length), erg = []; await Promise.all(Array.from({ length: kerne }, (_, c) => new Promise((ok, f) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: arbeit.filter((_, i) => i % kerne === c) }); w.on('message', ([nr, s, t]) => { erg[nr] = { a: arbeit[nr][1], b: arbeit[nr][2], s, t }; }); w.on('error', f); w.on('exit', ok); })));
  const wert = new Map(); for (const e of erg) { wert.set([...e.a, ...e.b].join(), e.s); wert.set([...e.b, ...e.a].join(), 1 - e.s); } const gegen = (h, mo, g, mo2) => wert.get([h, mo, g, mo2].join()), mittel = (l) => l.reduce((a, b) => a + b, 0) / l.length, pz = (x) => (x * 100).toFixed(0) + ' %';
  const rate = (h, mo, g) => mittel(N.map(x => gegen(h, mo, g, x)).filter(x => x !== undefined));
  // Cheese ist, wogegen nichts hilft: je Gegner die beste Antwort auf diese Spielweise
  for (const h of K) {
    console.log(`\n${h}`.padEnd(20), K.map(g => ('gegen ' + g).padStart(13)).join(''), 'gesamt'.padStart(9), '   bester Konter (Siegchance; unter 50 % = CHEESE, es hilft nichts dagegen)');
    for (const mo of N) { const z = K.map(g => rate(h, mo, g)), t = K.map(g => { if (nur && h !== nur && g !== nur) return ''; const [m, v] = N.map(x => [x, gegen(g, x, h, mo)]).filter(q => q[1] !== undefined).sort((x, y) => y[1] - x[1])[0]; return `${g}: ${m} ${pz(v)}${v < .5 ? ' << CHEESE' : ''}`.padEnd(32); }); console.log(mo.padEnd(19), z.map(x => pz(x).padStart(13)).join(''), pz(mittel(z.filter(x => x === x))).padStart(9), '  ', t.join(' ')); }
  }
  console.log('\nKämpfer gegeneinander (alle Spielweisen / ausgeglichen gegen ausgeglichen):'); for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) if (!nur || K[a] === nur || K[b] === nur) console.log(`  ${K[a]} gegen ${K[b]}: ${pz(mittel(N.map(mo => rate(K[a], mo, K[b]))))} / ${pz(gegen(K[a], 'ausgeglichen', K[b], 'ausgeglichen'))}`);
  console.log(`${arbeit.length * n} Runden, im Schnitt ${mittel(erg.map(e => e.t)).toFixed(0)} s`);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ namen: N, ergebnisse: erg }), 'utf8');
}
