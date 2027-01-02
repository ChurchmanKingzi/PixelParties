// THE PIXEL CUP, Kern: eine Figur und ihre Bewegungen. Zeichnet nicht und läuft in Node.
// Alle Bewegungen beginnen und enden in derselben Grundhaltung (tools/figuren.py), darum darf jede in jede übergehen: Aktionen laufen nach `aus` in die Idle bzw.
// gleich in den Flug/Lauf, und ein Treffer bricht an jeder Stelle ab. Blatt: teile {name: [erstes Bild, Anzahl]}; der Teil „schleife“ läuft `dauer` Sekunden lang.
export const DT = 1 / 60;
export const ACHT = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);      // r0 = rechts, im Uhrzeigersinn
export const richtung = (x, y) => (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8;
const AKTION = new Set(['w', 'a', 'los', 's', 'd', 'falter']), HILFLOS = new Set(['treffer', 'schleudern', 'wackeln', 'ko']);
/** Gewichtsklassen (Spielgestalter 2.1.2027): leicht = schnell, mittel = ausgewogen, schwer = langsam, dafür schwerer zu unterbrechen.
 *  tempo = Pixel je Sekunde, stoss = so viel vom Rückstoß kommt an, halt = so viel Wucht steckt er weg (Luftstern 1, Haken 2; `haelt` in kampf.js). */
export const GEWICHT = { leicht: { tempo: 108, stoss: 1, halt: 0 }, mittel: { tempo: 94, stoss: .9, halt: 1 }, schwer: { tempo: 64, stoss: .8, halt: 2 } };
export const ART = {
  monia: { gewicht: 'leicht', schwebt: 8, gang: 'flug' },     // schwebt: Höhe über dem Boden; Fallen am Boden treffen sie nicht
  bartas: { gewicht: 'schwer', schwebt: 0, gang: 'lauf' },
  beato: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  karian: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  ida: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  sett: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  archer: { gewicht: 'leicht', schwebt: 0, gang: 'lauf' }, knight: { gewicht: 'schwer', schwebt: 0, gang: 'lauf' }, bard: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },      // Setts Skelette; Tempo und Standfestigkeit setzt skelette.js
};
/** Kätzchen laufen alle gleich schnell, egal wer darin steckt. Als großer Falter fliegt Beato schneller als zu Fuß. */
export const KATZENTEMPO = 88, FALTERTEMPO = 122, FALTERHOEHE = 12;
for (const a of Object.values(ART)) Object.assign(a, GEWICHT[a.gewicht]);

export class Figur {
  constructor(id, blaetter, x, y, blick = 2) {
    Object.assign(this, { id, look: id, art: ART[id], blaetter, x, y, blick, z: 0, vx: 0, vy: 0, uhr: Math.random() * 5, will: null, ereignisse: [] });
    this.hoehe = this.art.schwebt; this.schutz = 0; this.katze = 0; this.gedrueckt = null;      // katze: Restzeit als Kätzchen; gedrueckt: gerade gehaltene Taste (Beatos S)
    this.starte('idle');
  }
  get blatt() { return this.blaetter[this.anim]; }
  get reihe() { const r = this.blatt.reihen.indexOf('r' + this.blick); return r < 0 ? 0 : r; }
  get frei() { return this.anim === 'idle' || this.anim === this.art.gang; }
  get hilflos() { return HILFLOS.has(this.anim) && !this.steigtAuf; }
  get aktiv() { return AKTION.has(this.anim); }
  /** Lädt er gerade etwas auf, das JEDER Treffer abbricht? Bei A hält nur, wer taumelfest ist (`haelt` in kampf.js); Idas Lawine hält nie. */
  get wehrlosBeimLaden() { return this.id === 'ida' && this.anim === 's' && !this.zugeschlagen; }
  /** In der Luft ist Monia immer, am Boden nur, wenn sie aufschlägt oder liegt. */
  get fliegt() { return this.hoehe + this.z > 4 && this.anim !== 'schleudern' && !(this.anim === 'a' && this.teil === 'einschlag'); }

  starte(anim, dauer = 0) {
    this.anim = anim; this.schleife = dauer; this.plan = Object.entries(this.blatt.teile).sort((a, b) => a[1][0] - b[1][0]).map(q => q[0]);
    this.seit = 0; this.takt = null; this.traf = null; this.nachlauf = null; this.aufprall = this.zugeschlagen = false; this._teil(0);
  }
  _teil(n) {
    this.nr = n; this.teil = this.plan[n]; this.imTeil = 0; const [a, k] = this.blatt.teile[this.teil];
    this.a = a; this.k = this.teil === 'schleife' && this.blatt.zahl ? this.blatt.zahl[this.reihe] : k; this._bild(0);
  }
  _bild(i) { this.i = i; this.t = 0; this.bild = this.a + i; if (this.blatt.marken.schlag === this.bild && !this.nachlauf && !this.zugeschlagen) { this.zugeschlagen = true; this.ereignisse.push('schlag'); } }
  get bildDauer() { return (this.takt && this.teil !== 'schleife' ? (this.bild < this.blatt.marken.schlag ? this.takt[0] : this.takt[1]) : 1) * (this.blatt.zyklus && this.teil === 'schleife' ? this.blatt.zyklus / this.k : this.blatt.dauer[this.bild]) / 1000; }

  /** Laufen/Fliegen beenden: den Anlauf rückwärts zurück in die Grundhaltung. */
  halte() { if (this.anim === this.art.gang && !this.nachlauf) { if (this.teil !== 'an') this._teil(this.plan.indexOf('an')); this.nachlauf = true; this.i = this.k - 1; this.bild = this.a + this.i; this.t = 0; } }
  gehe(x, y) {
    const l = Math.hypot(x, y); if (this.anim === 'falter') { if (l > .1) this.blick = richtung(x, y); const w = l > .1 ? this.tempo / l : 0, n = .16; this.vx += (x * w - this.vx) * n; this.vy += (y * w * .8 - this.vy) * n; return; }      // der große Falter gleitet weich
    if (!this.frei && !((this.abbruch || this.steigtAuf) && l > .1)) { this.will = [x, y]; return; }
    if (l < .1) { this.vx = this.vy = 0; if (this.anim !== 'idle') this.halte(); return; }
    this.blick = richtung(x, y); this.vx = x / l * this.tempo; this.vy = y / l * this.tempo * .8;
    if (this.anim !== this.art.gang || this.nachlauf) this.starte(this.art.gang, Infinity); else if (this.teil === 'schleife' && this.blatt.zahl) { this.k = this.blatt.zahl[this.reihe]; if (this.i >= this.k) this._bild(0); }
  }
  /** Getroffen! Der Rest des End-Lags lässt sich nach `treff` Sekunden mit einer neuen Aktion oder einem Schritt abbrechen. */
  get abbruch() { return this.aktiv && this.traf !== null && this.seit - this.traf >= this.treff; }
  /** Liegt nicht mehr, steht gerade wieder auf: Man kann schon handeln und weglaufen. */
  get steigtAuf() { return this.anim === 'schleudern' && this.teil === 'aus'; }
  /** Darf gerade eine neue Aktion beginnen? Sonst nur aus der Ruhe, beim Aufstehen und beim Erholen von einem leichten Treffer (so kann man zurückschlagen). */
  get bereit() { return !(this.katze > 0) && (this.frei || this.abbruch || this.steigtAuf || (this.anim === 'treffer' && this.teil === 'aus')); }
  get tempo() { return this.katze > 0 ? KATZENTEMPO : this.anim === 'falter' ? FALTERTEMPO : this.art.tempo * (this.schwung || 1); }      // schwung: das Lied des Bards (skelette.js)
  /** zeit: { vor, nach, treff } aus helden.js. Die Bilder vor dem Schlag dauern zusammen `vor`, die danach `nach` Sekunden (eine Schleife dazwischen kommt dazu). */
  aktion(anim, dauer = 0, zeit = null) {
    if (!this.bereit) return false; this.vx = this.vy = 0; this.starte(anim, dauer); this.seitDruck = 0; this.treff = zeit && zeit.treff != null ? zeit.treff : Infinity; this.gesamt = zeit ? zeit.vor + zeit.nach + ((anim === 's' || this.id === 'ida') && this.blatt.teile.schleife ? dauer : 0) : 1; if (zeit) this.dehne(zeit); return true;
  }
  dehne({ vor, nach }) {
    const { dauer, teile, marken, frames } = this.blatt, n = marken.schlag; if (n === undefined) return; const summe = (a, b) => { let s = 0; for (let i = a; i < b; i++) if (!(teile.schleife && i >= teile.schleife[0] && i < teile.schleife[0] + teile.schleife[1])) s += dauer[i] / 1000; return s; };
    this.takt = [vor / (summe(0, n) || 1), nach / (summe(n, frames) || 1)];
  }
  /** Treffer: bricht jede eigene Aktion ab. stoss [x, y] in Pixeln je Sekunde. */
  treffe(stoss, anim = 'treffer', dauer = .15) {
    if (this.anim === 'ko') return; const l = Math.hypot(...stoss);
    if (l > 1) this.blick = richtung(-stoss[0], -stoss[1]);          // sie fliegt rückwärts, das Gesicht zur Quelle
    const last = this.art.stoss; this.vx = stoss[0] * last; this.vy = stoss[1] * last; this.starte(anim, dauer); this.flug = anim === 'schleudern' ? dauer + .12 : 0;
  }

  schritt(dt = DT) {
    this.uhr += dt; this.seit += dt; this.seitDruck += dt; this.t += dt; this.imTeil += dt;
    while (this.t >= this.bildDauer - 1e-6) {
      const rest = this.t - this.bildDauer, fertig = this.teil === 'schleife' && this.imTeil >= (this.schleife || 0) && !(this.anim === 'idle' || this.schleife === Infinity);
      if (this.nachlauf) { if (this.i === 0) { this.starte('idle'); break; } this.i--; this.bild = this.a + this.i; }
      else if (this.teil === 'schleife' && !fertig) this._bild((this.i + 1) % this.k);
      else if (this.teil !== 'schleife' && this.i + 1 < this.k) this._bild(this.i + 1);
      else if (this.nr + 1 < this.plan.length) this._teil(this.nr + 1);
      else { this.ereignisse.push('ende:' + this.anim); this.starte('idle'); break; }
      this.t = rest;
    }
    // Bewegung: Rückstoß bremst am Boden, im Flug kaum
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.drift) { const d = this.drift, b = Math.exp(-dt * 7); this.x += d[0] * dt; this.y += d[1] * dt; d[0] *= b; d[1] *= b; if (Math.hypot(...d) < 5) this.drift = null; }      // geschoben, ohne dass es ihn unterbricht
    if (this.hilflos || this.steigtAuf || (this.aktiv && this.teil !== 'schleife')) { const b = Math.exp(-dt * (this.geweht ? 4.6 : this.anim === 'schleudern' && this.seit < this.flug ? .6 : 9)); this.vx *= b; this.vy *= b; }
    const hoch = this.katze > 0 ? 0 : this.anim === 'falter' ? FALTERHOEHE : this.art.schwebt; this.hoehe += Math.max(-90 * dt, Math.min(90 * dt, hoch - this.hoehe)); this.z = this._z();
  }
  _z() {
    const { anim, teil } = this, p = this.k ? (this.i + Math.min(1, this.t / this.bildDauer)) / this.k : 0;
    if (anim === 'schleudern' && this.seit < this.flug) return Math.sin(this.seit / this.flug * Math.PI) * (this.id === 'bartas' ? 9 : 14);
    if (anim === 'ko') {                               // fällt wirklich bis auf den Boden, schlägt auf und federt einmal kurz nach
      const ziel = this.blatt.liegt[this.reihe] - this.blatt.fuss[1] - 3 - this.hoehe, auf = .42, t = this.seit; if (!this.aufprall && t >= auf) { this.aufprall = true; this.ereignisse.push('aufprall'); }
      return t < auf ? ziel * (t / auf) ** 2 : ziel + (t < auf + .2 ? Math.sin((t - auf) / .2 * Math.PI) * 3 : 0);
    }
    if (this.id === 'ida' && anim === 'w' && teil === 'schleife') return 6;      // als Flamme fliegt sie über alles am Boden hinweg
    if (this.id !== 'monia') return 0;
    if (anim === 'a') return teil === 'steigen' ? 24 * (1 - (1 - p) ** 2) : teil === 'sturz' ? 24 * (1 - p * p) : 0;
    return 0;                                          // das Auf und Ab steckt schon in ihrer Idle
  }
}
