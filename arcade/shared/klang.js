// ARCADE, gemeinsam: eigene Klänge eines Spiels (arcade/<spiel>/klaenge/*.ogg + liste.json) mit Stereo-Lage, leichter Tonhöhen-Streuung und Begrenzer.
// Der Pegel kommt bei jedem Klang frisch vom Hauptspiel (window.parent._ppGetSfxVolume: SFX-Regler, Stummschaltung, 0 im Hintergrund-Tab).
// Klänge des Hauptspiels (public/sounds) laufen dagegen über `klang` in bruecke.js.
const FAKTOR = .55;       // laut 1 = etwas kräftiger als ein normaler Klang des Hauptspiels
function pegel() {
  try { const p = window.parent; if (p !== window && typeof p._ppGetSfxVolume === 'function') return p._ppGetSfxVolume(); } catch (e) { /* fremdes Fenster */ }
  return document.hidden ? 0 : .2;
}
export class KlangBank {
  constructor(spiel) { this.pfad = `/arcade/${spiel}/klaenge/`; this.puffer = {}; this.varianten = {}; this.zuletzt = {}; this.ctx = null; }
  /** nur: Liste von Klängen, falls ein Spiel sich bloß ein paar aus der Bank eines anderen leiht. */
  async lade(nur = null) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.aus = this.ctx.createDynamicsCompressor(); this.aus.threshold.value = -9; this.aus.ratio.value = 6; this.aus.attack.value = .002; this.aus.release.value = .12; this.aus.connect(this.ctx.destination);
    const wecke = () => { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); };
    for (const e of ['keydown', 'pointerup', 'click']) window.addEventListener(e, wecke, true);
    const namen = nur || await fetch(this.pfad + 'liste.json').then(r => r.json());
    await Promise.all(namen.map(async n => { this.puffer[n] = await this.ctx.decodeAudioData(await fetch(this.pfad + n + '.ogg').then(r => r.arrayBuffer())); }));
    for (const n of namen) { const m = /^(.+)_\d+$/.exec(n); if (m) (this.varianten[m[1]] = this.varianten[m[1]] || []).push(n); }      // „miau_1“, „miau_2“ … = Varianten von „miau“
  }
  /** o: laut (1), rate (1), streu (Tonhöhe ± Anteil), x (−1 links … 1 rechts), dedupe (ms), spaeter (ms). */
  spiele(name, o = {}) {
    const v0 = this.varianten[name], c = this.ctx, v = pegel(); if (!c || c.state !== 'running' || v <= 0) return false;
    const jetzt = performance.now(); if (jetzt - (this.zuletzt[name] || -1e9) < (o.dedupe == null ? 35 : o.dedupe)) return false;
    let wahl = name; if (v0) { const rest = v0.filter(n => n !== v0.letzte); wahl = v0.letzte = rest[Math.floor(Math.random() * rest.length)] || v0[0]; }      // nie zweimal dieselbe hintereinander
    const b = this.puffer[wahl]; if (!b) return false;
    this.zuletzt[name] = jetzt;
    const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; q.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (o.streu == null ? .05 : o.streu));
    g.gain.value = v * FAKTOR * (o.laut == null ? 1 : o.laut); q.connect(g);
    if (c.createStereoPanner && o.x) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.x)) * .6; g.connect(p); p.connect(this.aus); } else g.connect(this.aus);
    q.start(o.spaeter ? c.currentTime + o.spaeter / 1000 : 0);
    return true;
  }
}
