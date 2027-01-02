// THE PIXEL CUP: die Aufstellung vor dem Kampf, also Kampfart, wer auf welchem Platz steht und wer was trägt. Zeichnet nicht und läuft in Node. Platz 0 ist immer der Spieler.
// Regeln: Zwei Kämpfer sehen nie gleich aus. Der Spieler darf nur Skins tragen, die er in Pixel Parties besitzt, und Recolors davon; Recolors des Originals hat jeder. CPU dürfen alles tragen; ohne
// Wunsch bekommen sie das nächste freie Aussehen (erst Original und Skins, dann Recolors). Ein Platz auf „Zufall“ wird für jedes Match neu gelost.
import { HELDEN, KOEPFE, lookFrei } from './helden.js';
import { alleLooks, grund, farbeVon, mitFarbe, recolors, farbName, vollerName } from './recolor.js';

/** teams: Teamnummer je Platz; ohne = jeder gegen jeden. */
export const MODI = [
  { id: 'duell', n: 2, name: 'Duel', text: 'One on one.' },
  { id: 'drei', n: 3, name: 'Three-Way', text: 'Everybody for themselves. Hide for too long, and they all come for you!' },
  { id: 'vier', n: 4, name: 'Four-Way', text: 'Everybody for themselves. Hide for too long, and they all come for you!' },
  { id: 'teams', n: 4, name: '2 vs 2', teams: [0, 0, 1, 1], text: 'You and a partner against two others. Partners never hurt each other.' },
];
export const ZUFALL = KOEPFE.length;      // Nummer der Zufalls-Kachel, hinter allen Kämpfern
/** Farbe je Platz: Ringe, Rahmen, Namen. In Teams blau gegen rot. */
export const platzFarben = (modus) => (modus.teams ? ['#1ca9fd', '#7fdfff', '#e73b41', '#ff8566'] : ['#1ca9fd', '#e73b41', '#f9ac20', '#a159e9']);
export const platzName = (modus, i) => (i === 0 ? 'You' : modus.teams && modus.teams[i] === modus.teams[0] ? 'Partner' : 'CPU');

export class Aufstellung {
  constructor() { this.modus = MODI[0]; this.plaetze = [0, 1, 2, 3].map(i => ({ nr: i % KOEPFE.length, looks: Object.fromEntries(KOEPFE.map(k => [k, k])) })); }
  get n() { return this.modus.n; }
  held(i) { return KOEPFE[this.plaetze[i].nr] || null; }      // null = Zufall
  look(i, id = this.held(i)) { return this.plaetze[i].looks[id]; }
  /** Was die Plätze vor diesem schon tragen. */
  vergeben(i) { return new Set(this.plaetze.slice(0, i).map((p, j) => this.held(j) && this.look(j)).filter(Boolean)); }
  frei(i, look) { return !this.vergeben(i).has(look); }
  /** Vor der Wahl auf Platz i: Wer dort etwas Vergebenes trüge, bekommt das nächste freie Aussehen. Bei CPU beginnt jede Wahl beim Original. */
  vorbereiten(i) { const P = this.plaetze[i]; for (const id of KOEPFE) { if (i) P.looks[id] = id; if (!this.frei(i, P.looks[id])) P.looks[id] = alleLooks(id).find(l => this.frei(i, l)); } }
  /** Die Farben eines Aussehens: [{ look, farbe (null = Original), frei }]. */
  farben(i, id) { const g = grund(this.look(i, id)); return [g, ...recolors(g)].map(look => ({ look, farbe: farbeVon(look), frei: this.frei(i, look) })); }
  /** Ist dieses vergeben, nimmt er die nächste freie Farbe davon. */
  setze(i, id, look) { this.plaetze[i].looks[id] = [look, grund(look), ...recolors(look)].find(l => this.frei(i, l)); return true; }
  /** Skin wechseln; die Farbe bleibt, wenn es sie dort gibt. */
  setzeSkin(i, id, skin) { const f = farbeVon(this.look(i, id)), l = mitFarbe(skin, f); return this.setze(i, id, f && recolors(skin).includes(l) ? l : skin); }
  naechsteFarbe(i, id, schritt) { const L = this.farben(i, id).filter(f => f.frei), j = L.findIndex(f => f.look === this.look(i, id)); if (L.length < 2) return false; return this.setze(i, id, L[(j + schritt + L.length) % L.length].look); }
  /** Darf der Spieler das tragen? */
  erlaubt(i, id, besitz) { return i > 0 || lookFrei(id, grund(this.look(i, id)), besitz); }
  /** Für das Duell: [{ id, look, team }]; Zufallsplätze werden hier gelost. */
  kaempfer(zufall = Math.random) { return this.plaetze.slice(0, this.n).map((_, i) => { const id = this.held(i) || KOEPFE[Math.floor(zufall() * KOEPFE.length)]; return { id, look: this.held(i) ? this.look(i) : id, ...(this.modus.teams ? { team: this.modus.teams[i] } : {}) }; }); }
}

/** So heißt jemand in Ansagen: kurz, solange er eindeutig ist, sonst mit Skin oder Farbe („Gold Bartas“). */
export function rufname(f, alle) { const kurz = HELDEN[f.id].name; if (alle.filter(q => q.id === f.id).length < 2 || f.look === f.id) return kurz; return farbeVon(f.look) ? farbName(f.look) + ' ' + kurz : vollerName(f.id, f.look); }
