// THE PIXEL CUP: die Aufstellung vor dem Kampf: wer auf welchem der zwei bis vier Plätze steht, was er trägt, in welchem Team er kämpft und wie stark die CPU spielt. Zeichnet nicht und läuft in Node. Platz 0 ist der Spieler, oder auch er eine CPU (`zuschauen`): Dann kämpfen nur Computer, und man sieht zu.
// Alles wird auf EINEM Bildschirm eingestellt wie in Smash Bros. (Spielgestalter 2.1.2027; auswahl.js), darum darf man jeden Platz jederzeit ändern. Regeln: Zwei Kämpfer sehen nie gleich aus; wollen zwei
// dasselbe, behält es der vordere Platz, und der hintere bekommt das nächste freie Aussehen (erst Original und Skins, dann Recolors). Der Spieler darf nur Skins tragen, die er in Pixel Parties besitzt, und
// Recolors davon; Recolors des Originals hat jeder. CPU dürfen alles tragen. Ein Platz auf „Zufall“ wird für jedes Match neu gelost.
import { HELDEN, KOEPFE, lookFrei } from './helden.js';
import { STUFENFOLGE } from './stufen.js';
import { alleLooks, grund, farbeVon, mitFarbe, recolors, farbName, vollerName } from './recolor.js';

export const ZUFALL = KOEPFE.length, MINDESTENS = 2, PLAETZE = 4;      // ZUFALL: Nummer der Zufalls-Kachel, hinter allen Kämpfern
/** Teams mit ihren Farben: je Mitglied ein eigener Ton, damit man auch Partner auseinanderhält. */
export const TEAMS = [{ name: 'Blue', farben: ['#1ca9fd', '#7fdfff', '#b3d8f9'] }, { name: 'Red', farben: ['#e73b41', '#ff8566', '#f9b3b3'] }, { name: 'Gold', farben: ['#f9ac20', '#ffe469', '#f7e0b5'] }];
const SOLO = ['#1ca9fd', '#e73b41', '#f9ac20', '#a159e9'];

export class Aufstellung {
  constructor() { this.stufe = 'medium'; this.zuschauen = false; this.n = 2; this.teams = false; this.plaetze = Array.from({ length: PLAETZE }, (_, i) => this._neu(i)); }
  /** wunsch: Kämpfer → ausdrücklich gewähltes Aussehen. */
  _neu(i) { return { nr: i % KOEPFE.length, wunsch: {}, team: i % 2, stufe: this.stufe }; }

  // ── Plätze und Teams ──
  /** Ein weiterer Gegner; mit Teams kommt er dorthin, wo am wenigsten sind. */
  dazu() { if (this.n >= PLAETZE) return false; const i = this.n++; this.plaetze[i] = this._neu(i); this.plaetze[i].team = this._kleinstes(i); return true; }
  weg(i) { if (i < 1 || i >= this.n || this.n <= MINDESTENS) return false; this.plaetze.push(...this.plaetze.splice(i, 1)); this.n--; return true; }
  _kleinstes(i) { const z = [0, 1].map(t => this.plaetze.slice(0, i).filter(p => p.team === t).length); return z[1] <= z[0] ? 1 : 0; }
  /** Jeder gegen jeden oder Teams. Beim Einschalten teilt es sich von selbst auf: zu viert 2 gegen 2, zu dritt der Spieler gegen zwei. */
  teamsUm() { this.teams = !this.teams; if (this.teams) this.plaetze.forEach((p, i) => { p.team = this.n === 4 ? (i < 2 ? 0 : 1) : i ? 1 : 0; }); }
  naechstesTeam(i) { this.plaetze[i].team = (this.plaetze[i].team + 1) % TEAMS.length; }
  /** Die nächste Schwierigkeit für diese CPU; wer danach dazukommt, beginnt mit der zuletzt gewählten. */
  naechsteStufe(i) { if (i < 0 || i >= this.n) return false; if (!i) return this._spielerUm(); this.stufe = this.plaetze[i].stufe = STUFENFOLGE[(STUFENFOLGE.indexOf(this.plaetze[i].stufe) + 1) % STUFENFOLGE.length]; return true; }
  /** Platz 0 wechselt zwischen dem Spieler selbst und den Stufen: Spieler → Easy → Medium → Hard → Spieler. */
  _spielerUm() { const P = this.plaetze[0], j = this.zuschauen ? STUFENFOLGE.indexOf(P.stufe) + 1 : 0; this.zuschauen = j < STUFENFOLGE.length; if (this.zuschauen) P.stufe = STUFENFOLGE[j]; return true; }
  cpu(i) { return i > 0 || this.zuschauen; }
  /** Stehen alle im selben Team, gibt es keinen Kampf. */
  get moeglich() { return !this.teams || new Set(this.plaetze.slice(0, this.n).map(p => p.team)).size > 1; }
  /** Farbe je Platz: Ringe, Rahmen, Namen. */
  platzFarben() { const z = TEAMS.map(() => 0); return this.teams ? this.plaetze.slice(0, this.n).map(({ team }) => TEAMS[team].farben[Math.min(2, z[team]++)]) : SOLO; }
  platzName(i) { return !this.cpu(i) ? 'You' : !this.zuschauen && this.teams && this.plaetze[i].team === this.plaetze[0].team ? 'Partner' : 'CPU'; }

  // ── Kämpfer und Aussehen ──
  held(i) { return KOEPFE[this.plaetze[i].nr] || null; }      // null = Zufall
  look(i, id = this.held(i)) { const w = this.plaetze[i].wunsch[id], weg = this.vergeben(i); return [...(w ? [w, grund(w), ...recolors(w)] : []), ...alleLooks(id)].find(l => !weg.has(l)); }
  /** Was die Plätze vor diesem schon tragen. */
  vergeben(i) { const weg = new Set(); for (let j = 0; j < i; j++) { const id = this.held(j); if (!id) continue; const w = this.plaetze[j].wunsch[id]; weg.add([...(w ? [w, grund(w), ...recolors(w)] : []), ...alleLooks(id)].find(l => !weg.has(l))); } return weg; }
  /** Wem steht er in der Vorführung gegenüber? Dem ersten Gegner (sonst dem ersten anderen): { id, look } oder null, wenn der erst noch gelost wird. */
  gegenueber(i) { const L = this.plaetze.slice(0, this.n).map((_, j) => j).filter(j => j !== i), j = L.find(j => !this.teams || this.plaetze[j].team !== this.plaetze[i].team) ?? L[0]; return this.held(j) ? { id: this.held(j), look: this.look(j) } : null; }
  /** Die Farben eines Aussehens: [{ look, farbe (null = Original), frei }]. */
  farben(i, id) { const g = grund(this.look(i, id)), weg = this.vergeben(i); return [g, ...recolors(g)].map(look => ({ look, farbe: farbeVon(look), frei: !weg.has(look) })); }
  setze(i, id, look) { this.plaetze[i].wunsch[id] = look; }
  /** Skin wechseln; die Farbe bleibt, wenn es sie dort gibt. */
  setzeSkin(i, id, skin) { const l = mitFarbe(skin, farbeVon(this.look(i, id))); this.setze(i, id, recolors(skin).includes(l) ? l : skin); }
  naechsteFarbe(i, id, schritt) { const L = this.farben(i, id).filter(f => f.frei), j = L.findIndex(f => f.look === this.look(i, id)); if (L.length < 2) return false; this.setze(i, id, L[(j + schritt + L.length) % L.length].look); return true; }
  /** Darf der Spieler das tragen? (Eine CPU darf alles.) */
  erlaubt(i, id, besitz) { return this.cpu(i) || !id || lookFrei(id, grund(this.look(i, id)), besitz); }
  /** Für das Duell: [{ id, look, stufe, team }]; Zufallsplätze werden hier gelost. */
  kaempfer(zufall = Math.random) { return this.plaetze.slice(0, this.n).map(({ team, stufe }, i) => { const id = this.held(i) || KOEPFE[Math.floor(zufall() * KOEPFE.length)]; return { id, look: this.held(i) ? this.look(i) : id, stufe, ...(this.teams ? { team } : {}) }; }); }
}

/** So heißt jemand in Ansagen: kurz, solange er eindeutig ist, sonst mit Skin oder Farbe („Gold Bartas“). */
export function rufname(f, alle) { const kurz = HELDEN[f.id].name; if (alle.filter(q => q.id === f.id).length < 2 || f.look === f.id) return kurz; return farbeVon(f.look) ? farbName(f.look) + ' ' + kurz : vollerName(f.id, f.look); }
