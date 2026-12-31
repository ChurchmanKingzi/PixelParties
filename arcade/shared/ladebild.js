// ARCADE, gemeinsam: Ladebild. Auf dunklem Grund füllt sich ein Pixelherz mit dem Anteil der geladenen Bilder; danach wächst das erste Bild des Spiels im
// Raster aus dem Dunkel. Braucht selbst keine Datei, steht also vom ersten Augenblick an.
import { raster } from './kasten.js';
import { ladestand } from './sprites.js';
const GRUND = '#12101f', VOLL = ['#710122', '#ae264c', '#ec2d62', '#fe6794', '#f8b4c8', '#fae5eb'], LEER = ['#08060c', '#1a1a2e', '#2b2348', '#3e3e51'], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], BLENDE = .5;
const R = 23;
/** Startet das Ladebild auf dem Kontext g (Größe B×H). Rückgabe: fertig() beendet es; danach malt schleier(dt) je Bild den Rest der Aufblende. */
export function ladebild(g, B, H) {
  let laeuft = true, stand = 0, start = performance.now(), rest = BLENDE;
  const grund = () => { g.fillStyle = GRUND; g.fillRect(0, 0, B, H); };
  const male = () => {
    if (!laeuft) return; requestAnimationFrame(male); grund();
    const t = (performance.now() - start) / 1000; if (t < .15) return;                     // aus dem Zwischenspeicher geht es so schnell, dass kein Herz aufblitzen soll
    stand = Math.max(stand, ladestand.offen ? ladestand.fertig / ladestand.offen : 0); const pegel = R - stand * R * 2.05 + Math.sin(t * 5) * .8, hopp = Math.sin(t * 5) > .8 ? 1 : 0;
    for (let y = -R; y < R - 4; y++) for (let x = -R; x <= R; x++) {
      const u = x / R * 1.22, v = -y / R * 1.22 + .12, f = (u * u + v * v - 1) ** 3 - u * u * v * v * v; if (f > 0) continue;
      const voll = y > pegel + Math.sin(x * .35 + t * 6), T = voll ? VOLL : LEER, w = Math.max(0, Math.min(T.length - 1.01, (.52 - u * .28 + v * .34 + (f > -.02 ? -.25 : 0)) * (T.length - 1))), i = Math.floor(w);
      g.fillStyle = T[i + (w - i > (BAYER[(y + R) % 4 * 4 + (x + R) % 4] + .5) / 16 ? 1 : 0)]; g.fillRect(Math.round(B / 2) + x, Math.round(H / 2) + y - hopp, 1, 1);
    }
  };
  grund(); requestAnimationFrame(male);
  return { fertig() { laeuft = false; }, schleier(dt) { if (rest <= 0) return; g.fillStyle = raster(g, GRUND, rest / BLENDE * 16); g.fillRect(0, 0, B, H); rest -= dt; } };
}
