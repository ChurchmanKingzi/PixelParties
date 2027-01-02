// THE PIXEL CUP: Labor für drei und vier Kämpfer. Prüft, was das Labor fürs Duell (labor.mjs) nicht sehen kann: Gewinnt jemand, der nur wegläuft oder sich erst einmischt, wenn die anderen sich
// zerlegt haben? Ist ein Profil oder ein Kämpfer jeder gegen jeden klar im Vorteil? Fair sind bei vier Kämpfern 25 %, bei dreien 33 %.
// Aufruf: node arcade/the-pixel-cup/tools/gruppe.mjs [Runden je Zeile, 100] [Filter, z. B. flieht oder '4 .*monia'] [neuer Kämpfer | alle]
//   gruppe.mjs 100 . zora      EIN NEUER: nur seine Zeilen, Mitspieler sind er und die sechs Referenz-Kämpfer (listen.mjs) · ohne: die sechs unter sich · alle: jeder Kämpfer, den es gibt (gemeinsamer Balance-Durchgang)
// Nutzt alle Prozessorkerne; ohne Filter mehrere Minuten, ein Neuer rund eine.
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { Kampf, abstand } from '../js/kampf.js';
import { Cpu } from '../js/cpu.js';
import { DT } from '../js/figur.js';
import { KOEPFE } from '../js/helden.js';
import { ARENEN, plaetze, innen, mitteVon } from '../js/arenen.js';
import { PROFILE, loseProfile, aggro } from '../js/ziele.js';
import { blaetter, wuerfel } from './labor.mjs';
import { REFERENZ } from './listen.mjs';

const GRENZE = 120;      // Sekunden, dann ist es ein Patt
/** Läuft vor allen davon (mit derselben Reaktionszeit wie die CPU), an der Wand entlang, und schlägt nie zu (`greiftAn` = null) oder erst, wenn höchstens so viele Gegner übrig sind. Mit `stich` wirft er aus der Ferne sein W. */
export class Laeufer extends Cpu {
  constructor(k, ich, o, { ab = 0, stich = false } = {}) { super(k, ich, o); Object.assign(this, { ab, stich }); }
  schritt(dt) {
    const echt = this.k.andere(this.ich); if (echt.length <= this.ab) return super.schritt(dt); this.zeit += dt; const G = echt.map(f => this._merke(f)); const { ich, k } = this, aus = { x: 0, y: 0, taste: null, blick: null, halt: null }, [mx, my] = mitteVon(k.arena); let best = -1e9;
    for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8, [x, y] = innen(k.arena, ich.x + Math.cos(w) * 45, ich.y + Math.sin(w) * 36); let p = -abstand({ x: mx, y: my }, x, y) * .12 + (this.weg === i ? 6 : 0); for (const g of G) p -= 9000 / (abstand(g, x, y) + 12) + 3000 / (abstand(g, (x + ich.x) / 2, (y + ich.y) / 2) + 12); if (k.kreuze.some(q => abstand(q, x, y) < 40)) p -= 300; if (p > best) { best = p; this.neu = i; aus.x = x - ich.x; aus.y = (y - ich.y) / .8; } }
    this.weg = this.neu; if (this.stich && ich.bereit && (this.ruhe -= dt) < 0) { const f = G.sort((a, b) => abstand(ich, a.x, a.y) - abstand(ich, b.x, b.y))[0]; if (abstand(ich, f.x, f.y) > 70) { aus.taste = 'w'; aus.blick = this.besteRichtung(f.x, f.y)[0]; this.ruhe = .6; } } return aus;
  }
}
/** Eine Runde. L: [{ id, stufe?, art: Profilname | 'flieht' | 'wartet' | 'wartetZwei' | 'stichelt' | null, team }]. Rückgabe: { sieger: Teamnummer | -1, t, platz, aggro: Mittel je Kämpfer }. */
export function runde(B, L, saat, messe = null) {
  const arena = ARENEN[Object.keys(ARENEN)[saat % 3]], z = wuerfel(saat * 7919 + 13), k = new Kampf(B, arena, z), P = plaetze(arena, L.length, L.map((w, i) => w.team ?? i)), dreh = L.some(w => w.team !== undefined) ? 0 : saat % L.length, lose = loseProfile(L.length, z); let t = 0;
  const koepfe = L.map(({ id, art, team, stufe }, i) => { const f = k.dazu(id, ...P[(i + dreh) % L.length], 0, id, team ?? i), o = { stufe, zufall: z, profil: PROFILE[art] ? art : lose[i] }; return { flieht: () => new Laeufer(k, f, o), wartet: () => new Laeufer(k, f, o, { ab: 1 }), wartetZwei: () => new Laeufer(k, f, o, { ab: 2 }), stichelt: () => new Laeufer(k, f, o, { ab: 1, stich: true }) }[art]?.() || new Cpu(k, f, o); });
  const uebrig = () => new Set(k.figuren.filter(f => f.anim !== 'ko').map(f => f.team)).size, ende = L.map(() => GRENZE);
  for (; t < GRENZE && uebrig() > 1; t += DT) { const E = koepfe.map(c => c.schritt(DT)); k.figuren.forEach((f, i) => { const e = E[i]; f.gedrueckt = e.halt; if (e.taste) k.faehigkeit(f, e.taste, e.blick); f.gehe(e.x, e.y); if (f.anim === 'ko' && ende[i] === GRENZE) ende[i] = t; }); k.schritt(DT); k.klaenge.length = k.fx.length = 0; if (messe) messe(k, t); }
  const S = k.figuren.filter(f => f.anim !== 'ko'); return { sieger: t >= GRENZE || !S.length ? -1 : S[0].team, t, ende };
}
const wer = isMainThread ? process.argv[4] : (workerData || {}).wer, TOPF = KOEPFE.filter(id => wer === 'alle' || REFERENZ.includes(id) || id === wer), EINER = wer && wer !== 'alle' ? [wer] : TOPF;
const ZEILEN = [];
for (const n of [4, 3]) for (const art of ['flieht', 'wartet', 'wartetZwei', 'stichelt']) { if (n === 3 && art === 'wartetZwei') continue; for (const id of EINER) ZEILEN.push({ n, art, id }); }
if (EINER === TOPF) for (const art of Object.keys(PROFILE)) ZEILEN.push({ n: 4, art, id: null }); for (const id of EINER) ZEILEN.push({ n: 4, art: null, id });
if (!isMainThread && workerData && workerData.gruppe) {
  const B = blaetter(); for (const [nr, von, bis] of workerData.gruppe) { const { n, art, id } = ZEILEN[nr]; let s = 0, t = 0, patt = 0, erster = 0, m = 0; for (let i = von; i < bis; i++) { const z = wuerfel(nr * 131 + i * 977 + 5), L = Array.from({ length: n }, (_, j) => (j ? { id: TOPF[Math.floor(z() * TOPF.length)], art: null } : { id: id || TOPF[i % TOPF.length], art })), r = runde(B, L, nr * 1000 + i); m++; t += r.t; if (r.sieger === 0) s++; if (r.sieger < 0) patt++; if (r.ende[0] === Math.min(...r.ende)) erster++; } parentPort.postMessage([nr, m, s, t, patt, erster]); }
} else if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const N = +process.argv[2] || 100, filter = new RegExp(process.argv[3] || '.'), name = ({ n, art, id }) => `${n} ${art || 'Zufallsprofil'} ${id || 'alle'}`, kerne = Math.max(1, os.cpus().length), T = Array.from({ length: kerne }, () => []); ZEILEN.forEach((w, nr) => { if (filter.test(name(w))) for (let c = 0; c < kerne; c++) T[c].push([nr, Math.round(N * c / kerne), Math.round(N * (c + 1) / kerne)]); });
  const erg = ZEILEN.map(() => [0, 0, 0, 0, 0]), pz = (x) => (x * 100).toFixed(0).padStart(3) + ' %'; console.log('Kämpfer, Spielweise, als'.padEnd(32), 'Siege (fair)   zuerst raus   Schnitt s   Patt');
  await Promise.all(T.map(gruppe => new Promise((ok, f) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { gruppe, wer } }); w.on('error', f); w.on('exit', ok); w.on('message', ([nr, ...r]) => { const E = erg[nr]; r.forEach((x, i) => { E[i] += x; }); if (E[0] < N) return; const [m, s, t, p, e] = E; console.log(name(ZEILEN[nr]).padEnd(32), pz(s / m), `(${(100 / ZEILEN[nr].n).toFixed(0)})`, '      ', pz(e / m), '    ', (t / m).toFixed(0).padStart(5), '    ', pz(p / m)); }); })));
}
