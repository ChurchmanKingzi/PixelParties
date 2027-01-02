// THE PIXEL CUP: Spielen sich die sechs Referenz-Kämpfer noch genau wie vorher? Lässt dieselben Kämpfe (fester Zufall) mit dem alten und dem neuen Stand laufen; jede Zahl muss übereinstimmen.
// PFLICHT vor jedem Merge eines neuen Kämpfers: Wer etwas Gemeinsames (kampf.js, cpu.js, figur.js …) erweitert, darf damit niemanden sonst verändern.
// Aufruf: node arcade/the-pixel-cup/tools/unveraendert.mjs [alter Stand, origin/main oder ein Ordner]        (unter einer Minute, alle Prozessorkerne)
// Meldet es Unterschiede, obwohl du nur einen neuen Kämpfer gebaut hast, ist das ein Fehler in deiner Erweiterung. Nur der gemeinsame Balance-Durchgang am Ende darf die sechs ändern.
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
const ICH = fileURLToPath(import.meta.url), HIER = path.join(path.dirname(ICH), '..', '..', '..'), K = ['monia', 'bartas', 'beato', 'karian', 'ida', 'sett'];
const DUELLE = K.flatMap(a => K.flatMap(b => ['ausgeglichen', 'nur S', 'Abstand halten', 'Wegstoßen'].flatMap(mo => [1, 2].map(saat => ['duell', a, mo, b, saat]))));
const GRUPPEN = K.flatMap((a, i) => [1, 2].map(saat => ['vier', [a, K[(i + 1) % 6], K[(i + 2) % 6], K[(i + 3 + saat) % 6]], saat]));
if (!isMainThread) {
  const ort = (t) => pathToFileURL(path.join(workerData.wurzel, 'arcade', 'the-pixel-cup', 'tools', t)).href, L = await import(ort('labor.mjs')), G = await import(ort('gruppe.mjs')), B = L.blaetter();
  parentPort.postMessage(workerData.arbeit.map(([nr, w]) => { const r = w[0] === 'duell' ? L.runde(B, [w[1], w[2]], [w[3], 'ausgeglichen'], w[4]) : G.runde(B, w[1].map(id => ({ id })), w[2]); return [nr, `${r.s ?? r.sieger}:${r.t.toFixed(4)}${r.ende ? ':' + r.ende.map(t => t.toFixed(3)).join('/') : ''}`]; }));
} else {
  const ref = process.argv[2] || 'origin/main', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pokal-')); let alt = ref;
  if (!fs.existsSync(ref)) { alt = tmp; const tar = path.join(tmp, 'stand.tar'); execFileSync('git', ['archive', '-o', tar, ref, 'arcade/the-pixel-cup/js', 'arcade/the-pixel-cup/tools/labor.mjs', 'arcade/the-pixel-cup/tools/gruppe.mjs', 'arcade/the-pixel-cup/sprites', ...(execFileSync('git', ['ls-tree', '--name-only', ref, 'arcade/the-pixel-cup/tools/listen.mjs'], { cwd: HIER }).length ? ['arcade/the-pixel-cup/tools/listen.mjs'] : []), 'arcade/shared'], { cwd: HIER }); execFileSync('tar', ['-xf', tar, '-C', tmp]); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}', { encoding: 'utf8' }); }
  const A = [...DUELLE, ...GRUPPEN].map((w, i) => [i, w]), n = Math.max(1, Math.floor(os.cpus().length / 2));
  const lauf = async (wurzel) => new Map((await Promise.all(Array.from({ length: n }, (_, c) => new Promise((ok, f) => { const w = new Worker(ICH, { workerData: { wurzel, arbeit: A.filter((_, i) => i % n === c) } }); w.on('message', ok); w.on('error', f); })))).flat());
  const [x, y] = await Promise.all([lauf(alt), lauf(HIER)]), anders = A.filter(([i]) => x.get(i) !== y.get(i)); fs.rmSync(tmp, { recursive: true, force: true });
  for (const [i, w] of anders.slice(0, 12)) console.log('ANDERS', w.flat().join(' '), ' vorher', x.get(i), ' jetzt', y.get(i));
  console.log(anders.length ? `${anders.length} von ${A.length} Kämpfen laufen anders als in ${ref}.` : `Unverändert: ${A.length} Kämpfe laufen genau wie in ${ref}.`); process.exitCode = anders.length ? 1 : 0;
}
