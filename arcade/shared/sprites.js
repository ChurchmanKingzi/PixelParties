// ARCADE, gemeinsam: Sprite-Blätter laden und zeichnen. Ein Format für alles: Spalten = Frames, Zeilen = `reihen` (fehlt es: eine Zeile).
// Quellen (jedes Arcade-Spiel darf alle nutzen, auch die der anderen):
//   'hero:cute-princess-mary'     data/hero-animations/       (Idle der Heroes)
//   'creature:cute-cat'           data/creature-animations/   (Idle der Creatures)
//   'arcade:moe-wars/cute-cat-flug'   arcade/<spiel>/sprites/  (eigene Sheets der Arcade-Spiele)
// Umgekehrt nutzt Pixel Parties die eigenen Sheets über /arcade/<spiel>/sprites/<name>.png|json (gleiche Felder wie die Idle-Sheets).
const WURZEL = { hero: '/data/hero-animations/', creature: '/data/creature-animations/' };
export function pfad(quelle) {
  const [art, name] = quelle.split(':');
  if (art === 'arcade') { const [spiel, blatt] = name.split('/'); return `/arcade/${spiel}/sprites/${blatt}`; }
  return WURZEL[art] + name;
}
/** Zählt alle angeforderten und fertigen Bilder (für das Ladebild, ladebild.js). */
export const ladestand = { offen: 0, fertig: 0 };
export function ladeBild(src) {
  ladestand.offen++;
  return new Promise((ok, fehler) => { const i = new Image(); i.onload = () => { ladestand.fertig++; ok(i); }; i.onerror = () => fehler(new Error('Bild fehlt: ' + src)); i.src = src; });
}
export function leinwand(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export class Blatt {
  constructor(bild, m) {
    this.bild = bild; this.m = m; this.w = m.frameWidth; this.h = m.frameHeight; this.n = m.frames; this.ms = m.frameMs || 80;
    this.reihen = m.reihen || ['']; this.toene = {};
  }
  /** Einfarbige Fassung (Treffer-Blitz, Schattenriss). */
  ton(farbe) {
    if (!this.toene[farbe]) {
      const c = leinwand(this.bild.width, this.bild.height), g = c.getContext('2d');
      const raster = farbe.endsWith('/2');        // '#rrggbb/2': nur jedes zweite Pixel (Schachbrett), das Motiv bleibt darunter erkennbar
      g.fillStyle = raster ? farbe.slice(0, -2) : farbe;
      if (raster) { const k = leinwand(2, 2), q = k.getContext('2d'); q.fillStyle = g.fillStyle; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); g.fillStyle = g.createPattern(k, 'repeat'); }
      g.drawImage(this.bild, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillRect(0, 0, c.width, c.height);
      this.toene[farbe] = c;
    }
    return this.toene[farbe];
  }
  /** Mit 1 Pixel Umrandung in einer Farbe (Zelle für Zelle, läuft also nie in die Nachbarn). */
  zeichneRand(g, reihe, frame, x, y, rand, farbe) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) this.zeichne(g, reihe, frame, x + dx, y + dy, rand); this.zeichne(g, reihe, frame, x, y, farbe); }
  frame(sek) { return Math.floor(sek * 1000 / this.ms) % this.n; }
  /** Mittig auf (x, y), auf ganze Pixel gerundet. reihe: Nummer oder Name. */
  zeichne(g, reihe, frame, x, y, farbe) {
    const r = typeof reihe === 'number' ? reihe : Math.max(0, this.reihen.indexOf(reihe));
    const male = (b) => g.drawImage(b, (frame % this.n) * this.w, r * this.h, this.w, this.h, Math.round(x - this.w / 2), Math.round(y - this.h / 2), this.w, this.h);
    if (!farbe || farbe.endsWith('/2')) male(this.bild);
    if (farbe) male(this.ton(farbe));
  }
}
const _lager = {};
export function ladeBlatt(quelle) {
  if (!_lager[quelle]) {
    const p = pfad(quelle);
    _lager[quelle] = Promise.all([ladeBild(p + '.png'), fetch(p + '.json').then(r => { if (!r.ok) throw new Error('Blatt fehlt: ' + p); return r.json(); })]).then(([b, m]) => new Blatt(b, m));
  }
  return _lager[quelle];
}
