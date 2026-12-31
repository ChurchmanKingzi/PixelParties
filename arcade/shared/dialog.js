// ARCADE, gemeinsam: Dialogfenster auf der Leinwand (Tafel mit Porträt aus dem Kartenbild, Name, Text im Schreibmaschinentakt).
// Eine Szene ist eine Liste von Zeilen { wer, text } und liegt als Daten im Spielordner; `figuren` bildet `wer` auf { name, bild, farbe, seite } ab
// (bild = Kartenbild, größere werden 1:1 auf 76×51 beschnitten, `mitte` = [x, y] des Ausschnitts; seite 'l' | 'r'). Weiter: Leertaste, Enter oder Klick (die ersten 0,3 s nicht, damit Tastendrücke aus dem Kampf nichts überspringen); Escape überspringt die ganze Szene.
import { text, umbruch } from './schrift.js';
import { ladeBild } from './sprites.js';
import { rahmen } from './kasten.js';
import { klang } from './bruecke.js';

const TEMPO = 38;      // Zeichen je Sekunde; eine Figur kann mit `tempo` schneller oder langsamer reden

export class Dialog {
  constructor(figuren) { this.figuren = figuren; this.bilder = {}; this.zeilen = null; }
  lade() { return Promise.all(Object.entries(this.figuren).map(async ([k, f]) => { if (f.bild) this.bilder[k] = await ladeBild(f.bild); })); }
  get offen() { return !!this.zeilen; }
  starte(zeilen, fertig) { this.zeilen = zeilen; this.nr = 0; this.zeit = 0; this.sperre = .3; this.fertig = fertig; if (!zeilen.length) this._ende(); }
  get tempo() { return (this.figuren[this.zeile.wer] || {}).tempo || TEMPO; }
  get zeile() { return this.zeilen && this.zeilen[this.nr]; }
  /** Beben einer Zeile mit `wut`: ganze Pixel, klingt aus. */
  get beben() { const z = this.zeile; if (!z || !z.wut) return [0, 0]; const k = Math.max(1, Math.round(4 - this.zeit * 1.5)), n = Math.floor(this.zeit * 24); return [(n * 7 % 3 - 1) * k, (n * 5 % 3 - 1) * k]; }
  _ende() { const f = this.fertig; this.zeilen = null; this.fertig = null; if (f) f(); }
  schritt(dt, weiter, ueberspringen) {
    if (!this.zeilen) return;
    const z = this.zeilen[this.nr], tempo = this.tempo, vor = Math.floor(this.zeit * tempo); this.zeit += dt;
    if (vor < z.text.length && Math.floor(this.zeit * tempo / 3) !== Math.floor(vor / 3)) klang('ui_click', { volume: .45, rate: (this.figuren[z.wer] || {}).stimme || 1.6, dedupe: 45 });
    if (this.sperre > 0) { this.sperre -= dt; return; }
    if (ueberspringen) { this._ende(); return; }
    if (weiter) {
      if (this.zeit * tempo < z.text.length) { this.zeit = 99; return; }
      this.nr++; this.zeit = 0;
      if (this.nr >= this.zeilen.length) this._ende();
    }
  }
  zeichne(g, B, H) {
    if (!this.zeilen) return;
    const z = this.zeilen[this.nr], f = this.figuren[z.wer] || { name: z.wer }, b = this.bilder[z.wer];
    const [bx, by] = this.beben, h = 71, x = 40 + bx, y = H - h - 14 + by, w = B - 80, rechts = f.seite === 'r';
    rahmen(g, x, y, w, h, z.wut ? (Math.floor(this.zeit * 8) % 2 ? '#ff1a1a' : '#ffdd00') : f.farbe, z.wut ? '#4b1021' : undefined);
    const px = rechts ? x + w - 86 : x + 10;
    if (b) { g.fillStyle = f.farbe || '#a89370'; g.fillRect(px - 2, y + 8, 80, 55); g.fillStyle = '#12101f'; g.fillRect(px - 1, y + 9, 78, 53); const w0 = Math.min(76, b.width), h0 = Math.min(51, b.height), [mx, my] = f.mitte || [b.width / 2, b.height / 2]; g.drawImage(b, Math.max(0, Math.min(b.width - w0, Math.round(mx - w0 / 2))), Math.max(0, Math.min(b.height - h0, Math.round(my - h0 / 2))), w0, h0, px, y + 10, 76, 51); }
    const tx = b && !rechts ? x + 100 : x + 14, tw = w - (b ? 116 : 28);
    text(g, f.name, tx, y + 11, { farbe: f.farbe || '#fbc86a' });
    let rest = Math.floor(this.zeit * this.tempo);
    umbruch(z.text, tw).slice(0, 4).forEach((l, i) => { if (rest > 0) text(g, l.slice(0, rest), tx, y + 24 + i * 11, { farbe: z.wut ? '#fff196' : '#ffffff', kontur: null }); rest -= l.length + 1; });
    if (rest >= 0 && Math.floor(this.zeit * 3) % 2 === 0) { const ax = rechts ? px - 14 : x + w - 14; g.fillStyle = f.farbe || '#fbc86a'; g.fillRect(ax, y + h - 14, 7, 1); g.fillRect(ax + 1, y + h - 13, 5, 1); g.fillRect(ax + 2, y + h - 12, 3, 1); g.fillRect(ax + 3, y + h - 11, 1, 1); }
  }
}
