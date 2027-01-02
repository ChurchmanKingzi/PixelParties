// THE PIXEL CUP: schnelle Paarungen. CPU gegen CPU (Hard, ausgeglichen), ein Kämpfer gegen die sechs Referenz-Kämpfer: der Maßstab beim Nachregeln, in rund einer Minute.
// Aufruf: node arcade/the-pixel-cup/tools/paarung.mjs <kämpfer> [Runden je Paarung, 120] [Saat, 40000] [alle]      (alle: auch gegen die anderen Neuen, nur im gemeinsamen Balance-Durchgang)
// Ziel: im Schnitt 45 bis 55 %, keine Paarung unter 30 oder über 70 %. IMMER mit einer anderen Saat gegenprüfen; unter 60 Runden schwankt es um ±10 %. Danach das große Labor (labor.mjs).
import os from 'os';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { KOEPFE } from '../js/helden.js';
import { REFERENZ } from './listen.mjs';
import { runde, blaetter } from './labor.mjs';
if (!isMainThread) { const B = blaetter(); for (const [a, b, von, bis, saat] of workerData.P) { let s = 0, t = 0; for (let i = von; i < bis; i++) { const x = [a, 'ausgeglichen'], y = [b, 'ausgeglichen'], q = i % 2, r = q ? runde(B, y, x, i + saat) : runde(B, x, y, i + saat); s += q ? 1 - r.s : r.s; t += r.t; } parentPort.postMessage([b, s, bis - von, t]); } } else {
  const [, , ich, n = 120, saat = 40000, alle] = process.argv; if (!KOEPFE.includes(ich)) { console.error('Welcher Kämpfer? ' + KOEPFE.join(', ')); process.exit(1); }
  const G = KOEPFE.filter(g => g !== ich && (alle || REFERENZ.includes(g))), kerne = os.cpus().length, M = Object.fromEntries(G.map(g => [g, [0, 0, 0]]));
  await Promise.all(Array.from({ length: kerne }, (_, c) => new Promise((ok, f) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { P: G.map(g => [ich, g, Math.round(n * c / kerne), Math.round(n * (c + 1) / kerne), +saat]) } }); w.on('message', ([g, ...r]) => r.forEach((x, i) => { M[g][i] += x; })); w.on('error', f); w.on('exit', ok); })));
  for (const g of G) { const [s, m, t] = M[g], p = s / m * 100; console.log(`${ich} gegen ${g}:`.padEnd(28), p.toFixed(0).padStart(3) + ' %', `  (${(t / m).toFixed(0)} s)`, p < 30 || p > 70 ? '  << zu einseitig' : ''); } console.log('Schnitt:'.padEnd(28), (G.reduce((z, g) => z + M[g][0] / M[g][1], 0) / G.length * 100).toFixed(0).padStart(3) + ' %');
}
