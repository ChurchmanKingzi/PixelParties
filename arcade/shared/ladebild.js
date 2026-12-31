// ARCADE, gemeinsam: Überbrückung der Ladezeit. Die Seite des Spiels zeigt von Anfang an ein Startbild (erstes Bild seines Titels als PNG, <img id="start">);
// hier wird es am Ende unmerklich gegen die Leinwand getauscht, Logo und Knöpfe wachsen dann im Raster heraus. Nur wenn das Laden ungewöhnlich lange dauert
// (GEDULD Sekunden), füllt sich unten ein kleines Pixelherz mit dem Anteil der geladenen Bilder.
import { raster } from './kasten.js';
import { ladestand, leinwand } from './sprites.js';
const VOLL = ['#710122', '#ae264c', '#ec2d62', '#fe6794', '#f8b4c8', '#fae5eb'], LEER = ['#08060c', '#1a1a2e', '#2b2348', '#3e3e51'], BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], BLENDE = .5, GEDULD = 2;
const R = 15;
/** start: das <img>, herz: durchsichtige Leinwand darüber, feld: die (noch unsichtbare) Leinwand des Spiels. Rückgabe: fertig() tauscht; davor und danach malt
    schleier(g, dt) nach jedem Spielbild den Rest des Startbilds im Raster darüber. */
export function ladebild(start, herz, feld) {
  let laeuft = true, stand = 0, rest = BLENDE, rahmen = null; const t0 = performance.now(), h = herz.getContext('2d'), B = herz.width, H = herz.height;
  const male = () => {
    if (!laeuft) return; requestAnimationFrame(male); const t = (performance.now() - t0) / 1000; if (t < GEDULD) return;
    h.clearRect(0, 0, B, H); stand = Math.max(stand, ladestand.offen ? ladestand.fertig / ladestand.offen : 0); const pegel = R - stand * R * 2.05 + Math.sin(t * 5) * .8, hopp = Math.sin(t * 5) > .8 ? 1 : 0;
    for (let y = -R; y < R - 2; y++) for (let x = -R; x <= R; x++) {
      const u = x / R * 1.22, v = -y / R * 1.22 + .12, f = (u * u + v * v - 1) ** 3 - u * u * v * v * v; if (f > 0) continue;
      const voll = y > pegel + Math.sin(x * .35 + t * 6), T = voll ? VOLL : LEER, w = Math.max(0, Math.min(T.length - 1.01, (.52 - u * .28 + v * .34 + (f > -.02 ? -.25 : 0)) * (T.length - 1))), i = Math.floor(w);
      h.fillStyle = T[i + (w - i > (BAYER[(y + R) % 4 * 4 + (x + R) % 4] + .5) / 16 ? 1 : 0)]; h.fillRect(Math.round(B / 2) + x, H - 34 + y - hopp, 1, 1);
    }
  };
  requestAnimationFrame(male);
  return {
    fertig() { laeuft = false; feld.style.visibility = 'visible'; start.remove(); herz.remove(); },
    schleier(g, dt) {
      if (rest <= 0 || !start.naturalWidth) return; rahmen = rahmen || leinwand(B, H); const q = rahmen.getContext('2d');
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, B, H); q.drawImage(start, 0, 0, B, H); q.globalCompositeOperation = 'destination-in'; q.fillStyle = raster(q, '#ffffff', rest / BLENDE * 16); q.fillRect(0, 0, B, H);
      g.drawImage(rahmen, 0, 0); rest -= dt;
    },
  };
}
