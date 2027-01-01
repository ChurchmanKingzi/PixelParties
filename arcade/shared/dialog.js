// ARCADE, gemeinsam: Dialogfenster auf der Leinwand (Tafel mit Porträt aus dem Kartenbild, Name, Text im Schreibmaschinentakt).
// Eine Szene ist eine Liste von Zeilen { wer, text } und liegt als Daten im Spielordner; `figuren` bildet `wer` auf { name, bild, farbe, seite } ab
// (bild = Kartenbild, größere werden 1:1 auf 76×51 beschnitten, `mitte` = [x, y] des Ausschnitts; seite 'l' | 'r'). Weiter: Leertaste, Enter oder Klick (die ersten 0,3 s nicht, damit Tastendrücke aus dem Kampf nichts überspringen); Escape überspringt die ganze Szene.
// Zusätzlich (für Spiele mit viel Text, zuerst Hour of the Beast): `new Dialog(figuren, { worte: { Klaus: '#66b6ff' }, betont: '#f9b3b3' })` färbt Namen mitten im
// Text, `*Wort*` färbt es in `betont`; `oben = true` setzt das Fenster an den oberen Rand; eine Figur ohne Namen erzählt (ohne Namenszeile, `textfarbe`);
// Gesichtsausdrücke: Hat eine Figur `mimik: ['neutral', 'wuetend', …]`, liegen im `bild` so viele Porträts nebeneinander; die Zeile wählt mit `mimik: 'wuetend'` (sonst das erste).
// eine Zeile mit `auto: Sekunden` blättert nach dem letzten Zeichen von selbst um, `langsam: true` schreibt sie gemächlich (Auslassungspunkte).
import { text, umbruch, breite } from './schrift.js';
import { ladeBild } from './sprites.js';
import { rahmen } from './kasten.js';
import { klang } from './bruecke.js';

const TEMPO = 38;      // Zeichen je Sekunde; eine Figur kann mit `tempo` schneller oder langsamer reden

export class Dialog {
  constructor(figuren, { worte = null, betont = '#fbc86a' } = {}) { this.figuren = figuren; this.bilder = {}; this.zeilen = null; this.oben = false; this.worte = worte; this.betont = betont; this._muster = worte && new RegExp('\\b(' + Object.keys(worte).join('|') + ')\\b', 'g'); }
  lade() { return Promise.all(Object.entries(this.figuren).map(async ([k, f]) => { if (f.bild) this.bilder[k] = await ladeBild(f.bild); })); }
  get offen() { return !!this.zeilen; }
  starte(zeilen, fertig) { this.zeilen = zeilen; this.nr = 0; this.zeit = 0; this.sperre = .3; this.fertig = fertig; if (!zeilen.length) this._ende(); }
  get tempo() { return this.zeile.langsam ? 5 : (this.figuren[this.zeile.wer] || {}).tempo || TEMPO; }
  /** Text einer Zeile ohne Sternchen, dazu die Farbe je Zeichen (null = Grundfarbe). Ohne `worte` bleibt alles, wie es dasteht. */
  _lies(z) {
    if (!this.worte) return [z.text, null]; if (z._l) return z._l;
    let t = '', an = false; const f = []; for (const c of z.text) { if (c === '*') { an = !an; continue; } t += c; f.push(an ? this.betont : null); }
    for (const m of t.matchAll(this._muster)) for (let i = 0; i < m[0].length; i++) f[m.index + i] = this.worte[m[0]];
    return z._l = [t, f];
  }
  get zeile() { return this.zeilen && this.zeilen[this.nr]; }
  /** Beben einer Zeile mit `wut`: ganze Pixel, klingt aus. */
  get beben() { const z = this.zeile; if (!z || !z.wut) return [0, 0]; const k = Math.max(1, Math.round(4 - this.zeit * 1.5)), n = Math.floor(this.zeit * 24); return [(n * 7 % 3 - 1) * k, (n * 5 % 3 - 1) * k]; }
  _ende() { const f = this.fertig; this.zeilen = null; this.fertig = null; if (f) f(); }
  schritt(dt, weiter, ueberspringen) {
    if (!this.zeilen) return;
    const z = this.zeilen[this.nr], lang = this._lies(z)[0].length, tempo = this.tempo, vor = Math.floor(this.zeit * tempo); this.zeit += dt;
    if (z.auto && this.zeit > lang / tempo + z.auto) weiter = true;
    if (vor < lang && Math.floor(this.zeit * tempo / 3) !== Math.floor(vor / 3)) klang('ui_click', { volume: .45, rate: (this.figuren[z.wer] || {}).stimme || 1.6, dedupe: 45 });
    if (this.sperre > 0) { this.sperre -= dt; return; }
    if (ueberspringen) { this._ende(); return; }
    if (weiter) {
      if (this.zeit * tempo < lang) { this.zeit = 99; return; }
      this.nr++; this.zeit = 0;
      if (this.nr >= this.zeilen.length) this._ende();
    }
  }
  zeichne(g, B, H) {
    if (!this.zeilen) return;
    const z = this.zeilen[this.nr], f = this.figuren[z.wer] || { name: z.wer }, b = this.bilder[z.wer];
    const [bx, by] = this.beben, h = 71, x = 40 + bx, y = (this.oben ? 14 : H - h - 14) + by, w = B - 80, rechts = f.seite === 'r';
    rahmen(g, x, y, w, h, z.wut ? (Math.floor(this.zeit * 8) % 2 ? '#ff1a1a' : '#ffdd00') : f.farbe, z.wut ? '#4b1021' : undefined);
    const px = rechts ? x + w - 86 : x + 10;
    if (b) { g.fillStyle = f.farbe || '#a89370'; g.fillRect(px - 2, y + 8, 80, 55); g.fillStyle = '#12101f'; g.fillRect(px - 1, y + 9, 78, 53); const stufen = f.mimik ? f.mimik.length : 1, bw = b.width / stufen, w0 = Math.min(76, bw), h0 = Math.min(51, b.height), [mx, my] = f.mitte || [bw / 2, b.height / 2]; g.drawImage(b, Math.max(0, stufen > 1 ? f.mimik.indexOf(z.mimik) : 0) * bw + Math.max(0, Math.min(bw - w0, Math.round(mx - w0 / 2))), Math.max(0, Math.min(b.height - h0, Math.round(my - h0 / 2))), w0, h0, px, y + 10, 76, 51); }
    const tx = b && !rechts ? x + 100 : x + 14, tw = w - (b ? 116 : 28);
    text(g, f.name, tx, y + 11, { farbe: f.farbe || '#fbc86a' });
    let rest = Math.floor(this.zeit * this.tempo), ab = 0; const [t, farben] = this._lies(z), grund = z.wut ? '#fff196' : f.textfarbe || '#ffffff', zl = umbruch(t, tw).slice(0, 4), ty = y + (f.name ? 24 : 13 + (4 - zl.length) * 5);
    zl.forEach((l, i) => {
      if (rest > 0 && !farben) text(g, l.slice(0, rest), tx, ty + i * 11, { farbe: grund, kontur: null });
      else if (rest > 0) for (let a = 0, wx = tx, n = Math.min(rest, l.length); a < n;) { const c = farben[ab + a] || null; let e = a + 1; while (e < n && (farben[ab + e] || null) === c) e++; const teil = l.slice(a, e); text(g, teil, wx, ty + i * 11, { farbe: c || grund, kontur: null }); wx += breite(teil); a = e; }
      rest -= l.length + 1; ab += l.length + 1;
    });
    if (rest >= 0 && Math.floor(this.zeit * 3) % 2 === 0) { const ax = rechts ? px - 14 : x + w - 14; g.fillStyle = f.farbe || '#fbc86a'; g.fillRect(ax, y + h - 14, 7, 1); g.fillRect(ax + 1, y + h - 13, 5, 1); g.fillRect(ax + 2, y + h - 12, 3, 1); g.fillRect(ax + 3, y + h - 11, 1, 1); }
  }
}
