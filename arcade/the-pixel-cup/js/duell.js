// THE PIXEL CUP, Kern: ein Match mit zwei bis vier Kämpfern über mehrere Runden, jeder gegen jeden oder in Teams. Zeichnet nicht und läuft in Node. Eine Runde endet, sobald nur noch ein Team steht;
// wer zuerst SIEGE Runden gewinnt, gewinnt das Match. Gehen die letzten zugleich zu Boden (Bartas sprengt sich gern selbst), zählt die Runde für niemanden. Der Spieler ist immer der Erste, sein Team 0.
// phase: auftakt (Ansage, niemand bewegt sich) → kampf → ko (Zeitlupe, Siegerpose) → nächste Runde oder ende.
import { Kampf } from './kampf.js';
import { Cpu } from './cpu.js';
import { richtung, DT } from './figur.js';
import { ARENEN, plaetze, mitteVon } from './arenen.js';
import { alleLooks } from './recolor.js';
import { loseProfile, neueUhren } from './ziele.js';
export const SIEGE = 2, AUFTAKT = 2.1, LOS = 1.35, HOECHSTENS = 4;      // LOS: ab hier steht „Fight!“ da
const KO_ZEIT = 3.2, ZEITLUPE = .75, PUFFER = .2;      // PUFFER: so lange wird eine zu früh gedrückte Taste gemerkt

/** Jeder sieht anders aus: Wer dasselbe Aussehen trüge wie einer vor ihm, bekommt das nächste freie (erst Skins, dann Recolors). */
export function verschieden(L) { const weg = new Set(); return L.map(w => { const look = [w.look || w.id, ...alleLooks(w.id)].find(l => !weg.has(l)); weg.add(look); return { ...w, look }; }); }

export class Duell {
  /** wahl: { arena, kaempfer: [{ id, look?, team?, stufe? }, …] } (ohne team ist jeder sein eigenes, ohne stufe spielt die CPU auf Hard), der Spieler zuerst; fürs Duell zu zweit auch kurz { ich, gegner, arena, ichLook?, gegnerLook? }.
   *  cpus: je Kämpfer Optionen der CPU oder null = Spieler; was fehlt, ist CPU. Jede CPU ohne `profil` bekommt eines gelost und behält es das ganze Match (`profile`, nirgends angezeigt). */
  constructor(blaetter, wahl, cpus = [null]) {
    const L = wahl.kaempfer || [{ id: wahl.ich, look: wahl.ichLook }, { id: wahl.gegner, look: wahl.gegnerLook }]; this.teams = [...new Set(L.map((w, i) => w.team === undefined ? i : w.team))];
    this.kaempfer = verschieden(L).map((w, i) => ({ ...w, team: this.teams.indexOf(w.team === undefined ? i : w.team) })); this.cpus = L.map((_, i) => (cpus[i] === undefined ? {} : cpus[i])); this.zufall = (this.cpus.find(c => c && c.zufall) || {}).zufall;
    const P = this.cpus.some(c => c && !c.profil) ? loseProfile(L.length, this.zufall) : []; this.profile = this.cpus.map((c, i) => c && (c.profil || P[i])); Object.assign(this, { blaetter, wahl, runde: 0, siege: this.teams.map(() => 0) }); this.neueRunde();
  }
  neueRunde() {
    this.runde++; const arena = ARENEN[this.wahl.arena], k = this.k = new Kampf(this.blaetter, arena, this.zufall), L = this.kaempfer, P = plaetze(arena, L.length, L.map(w => w.team)), [mx, my] = mitteVon(arena);
    L.forEach(({ id, look, team }, i) => { const f = k.dazu(id, ...P[i], richtung(mx - P[i][0], my - P[i][1]), look, team); f.siege = this.siege[team]; f.hilfe = !this.cpus[i]; }); [this.ich, this.gegner] = k.figuren;      // hilfe: leichte Zielhilfe, nur für den Menschen (zielhilfe.js)
    this.koepfe = k.figuren.map((f, i) => (this.cpus[i] ? new Cpu(k, f, { stufe: this.kaempfer[i].stufe, ...this.cpus[i], profil: this.profile[i] }) : null)); this.raus = []; this.puffer = null; this.phase = 'auftakt'; this.t = 0; this.sieger = null; this.angesagt = false;
  }
  /** Welche Teams stehen noch? */
  get uebrig() { return [...new Set(this.k.figuren.filter(f => f.anim !== 'ko').map(f => f.team))]; }
  /** eingabe des Spielers: { x, y } Laufrichtung, taste (neu gedrückt) oder null, blick (Zielrichtung der Maus) oder null. */
  schritt(dt = DT, eingabe = {}) {
    const k = this.k; this.t += dt;
    if (this.phase === 'auftakt') { if (!this.angesagt && this.t >= LOS) { this.angesagt = true; k.klang('los', 200); } if (this.t >= AUFTAKT) { this.phase = 'kampf'; this.t = 0; k.figuren.forEach(neueUhren); } k.schritt(dt); return; }
    if (this.phase === 'kampf') k.figuren.forEach((f, i) => this._steuere(f, this.koepfe[i] ? this.koepfe[i].schritt(dt) : eingabe, dt, !this.koepfe[i]));
    else k.figuren.forEach(f => { f.gedrueckt = null; if (f.frei) f.gehe(0, 0); });
    k.schritt(this.phase === 'ko' && this.t < ZEITLUPE ? dt * .3 : dt); const uebrig = this.uebrig;
    for (const f of k.figuren) if (f.anim === 'ko' && !this.raus.some(r => r.f === f)) this.raus.push({ f, t: k.zeit });      // in der Reihenfolge des Ausscheidens
    if (this.phase === 'kampf' && uebrig.length < 2) { this.phase = 'ko'; this.t = 0; }
    if (this.phase === 'ko') {
      if (this.sieger === null && this.t > ZEITLUPE + .25) { this.sieger = uebrig.length ? uebrig[0] : -1; if (this.sieger >= 0) { this.siege[this.sieger]++; k.klang('rundensieg', 200); } }
      if (this.sieger >= 0 && this.sieger !== null) for (const f of k.figuren) if (f.team === this.sieger && f.anim === 'idle' && !f.jubelt) { f.jubelt = true; f.blick = 2; f.starte('sieg', Infinity); }
      if (this.t > KO_ZEIT) { if (Math.max(...this.siege) >= SIEGE) { this.phase = 'ende'; this.t = 0; } else this.neueRunde(); }
    }
  }
  /** Spielt ein Mensch mit, oder kämpfen nur Computer? */
  get mensch() { return !this.koepfe[0]; }
  /** Der Spieler ist draußen oder war nie dabei, und es wird noch gekämpft: Er darf den Rest überspringen (`spule`). */
  get zuschauer() { return this.phase === 'kampf' && (!this.mensch || this.ich.anim === 'ko'); }
  /** Den Rest der Runde stumm zu Ende rechnen, höchstens `schritte` auf einmal. Rückgabe: fertig? */
  spule(schritte = 400) { for (let i = 0; i < schritte && this.phase === 'kampf'; i++) { this.schritt(DT); this.k.klaenge.length = this.k.fx.length = 0; } return this.phase !== 'kampf'; }
  get gewonnen() { return this.siege[0] >= SIEGE; }
  _steuere(f, e, dt, mensch) {
    const x = e.x || 0, y = e.y || 0; f.gedrueckt = e.halt || null;
    if (e.taste) { const halt = x || y ? richtung(x, y) : null; this.puffer = mensch ? { taste: e.taste, blick: e.blick != null ? e.blick : halt, rest: PUFFER } : this.puffer; if (!mensch) this.k.faehigkeit(f, e.taste, e.blick); }
    if (mensch && this.puffer) { const p = this.puffer; if (this.k.faehigkeit(f, p.taste, p.blick) || (p.rest -= dt) <= 0) this.puffer = null; }
    f.gehe(x, y);
  }
}
