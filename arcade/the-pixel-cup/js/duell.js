// THE PIXEL CUP, Kern: ein Duell über mehrere Runden. Zeichnet nicht und läuft in Node. Wer zuerst SIEGE Runden gewinnt, gewinnt das Duell; gehen beide zugleich
// zu Boden (Bartas sprengt sich gern selbst), zählt die Runde für niemanden.
// phase: auftakt (Ansage, niemand bewegt sich) → kampf → ko (Zeitlupe, Siegerpose) → nächste Runde oder ende.
import { Kampf } from './kampf.js';
import { Cpu } from './cpu.js';
import { richtung, DT } from './figur.js';
import { ARENEN, plaetze } from './arenen.js';
import { gegnerLooks } from './helden.js';
export const SIEGE = 2, AUFTAKT = 2.1, LOS = 1.35;      // LOS: ab hier steht „Fight!“ da
const KO_ZEIT = 3.2, ZEITLUPE = .75, PUFFER = .2;      // PUFFER: so lange wird eine zu früh gedrückte Taste gemerkt

export class Duell {
  /** wahl: { ich, gegner, arena, ichLook?, gegnerLook? }; cpus: [Optionen|null, Optionen|null] je Seite (null = Spieler). */
  constructor(blaetter, wahl, cpus = [null, {}]) { Object.assign(this, { blaetter, wahl, cpus, runde: 0, siege: [0, 0], toene: [] }); this.neueRunde(); }
  neueRunde() {
    this.runde++; const arena = ARENEN[this.wahl.arena], zufall = (this.cpus.find(c => c && c.zufall) || {}).zufall, k = this.k = new Kampf(this.blaetter, arena, zufall), [p, q] = plaetze(arena);
    const { ich, gegner, ichLook = ich, gegnerLook = gegner } = this.wahl, L = gegnerLooks(gegner, ich, ichLook);
    this.ich = k.dazu(ich, ...p, 0, ichLook); this.gegner = k.dazu(gegner, ...q, 4, L.includes(gegnerLook) ? gegnerLook : L[0]);      // Spiegelkampf: der Gegner sieht immer anders aus
    this.koepfe = k.figuren.map((f, i) => (this.cpus[i] ? new Cpu(k, f, this.cpus[i]) : null)); this.puffer = null; this.phase = 'auftakt'; this.t = 0; this.sieger = null; this.angesagt = false;
  }
  /** eingabe des Spielers: { x, y } Laufrichtung, taste (neu gedrückt) oder null, blick (Zielrichtung der Maus) oder null. */
  schritt(dt = DT, eingabe = {}) {
    const k = this.k; this.t += dt;
    if (this.phase === 'auftakt') { if (!this.angesagt && this.t >= LOS) { this.angesagt = true; k.klang('los', 200); } if (this.t >= AUFTAKT) { this.phase = 'kampf'; this.t = 0; } k.schritt(dt); return; }
    if (this.phase === 'kampf') k.figuren.forEach((f, i) => this._steuere(f, this.koepfe[i] ? this.koepfe[i].schritt(dt) : eingabe, dt, !this.koepfe[i]));
    else k.figuren.forEach(f => { f.gedrueckt = null; if (f.frei) f.gehe(0, 0); });
    k.schritt(this.phase === 'ko' && this.t < ZEITLUPE ? dt * .3 : dt);
    const um = k.figuren.map(f => f.anim === 'ko');
    if (this.phase === 'kampf' && (um[0] || um[1])) { this.phase = 'ko'; this.t = 0; }
    if (this.phase === 'ko') {
      if (this.sieger === null && this.t > ZEITLUPE + .25) { this.sieger = um[0] && um[1] ? -1 : um[0] ? 1 : 0; if (this.sieger >= 0) { this.siege[this.sieger]++; k.klang('rundensieg', 200); } }
      if (this.sieger >= 0 && this.sieger !== null) { const f = k.figuren[this.sieger]; if (f.anim === 'idle' && !f.jubelt) { f.jubelt = true; f.blick = 2; f.starte('sieg', Infinity); } }
      if (this.t > KO_ZEIT) { if (Math.max(...this.siege) >= SIEGE) { this.phase = 'ende'; this.t = 0; } else this.neueRunde(); }
    }
  }
  get gewonnen() { return this.siege[0] >= SIEGE; }
  _steuere(f, e, dt, mensch) {
    const x = e.x || 0, y = e.y || 0; f.gedrueckt = e.halt || null;
    if (e.taste) { const halt = x || y ? richtung(x, y) : null; this.puffer = mensch ? { taste: e.taste, blick: e.blick != null ? e.blick : halt, rest: PUFFER } : this.puffer; if (!mensch) this.k.faehigkeit(f, e.taste, e.blick); }
    if (mensch && this.puffer) { const p = this.puffer; if (this.k.faehigkeit(f, p.taste, p.blick) || (p.rest -= dt) <= 0) this.puffer = null; }
    f.gehe(x, y);
  }
}
