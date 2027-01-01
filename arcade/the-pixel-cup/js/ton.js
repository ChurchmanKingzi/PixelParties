// THE PIXEL CUP: was klingt wie. Klänge aus MOE Wars (arcade/moe-wars/klaenge, ['name', laut, Tonhöhe, dedupe]) und aus dem Hauptspiel ({ spiel: 'name', volume, rate }).
import { KlangBank } from '../../shared/klang.js';
import { klang } from '../../shared/bruecke.js';
import { WELT } from './arenen.js';
const TON = {
  stern: ['schuss_boss', 1, 1.3], sternknall: ['bluete', .8, 1.3], dash: ['anlauf', 1.1, 1.1], schwung: { spiel: 'slash', volume: .45, rate: 1.5 }, faust: { spiel: 'heavy_impact', volume: .9, rate: 1.35 },
  abheben: ['ramme', .9, 1.3], einschlag: ['explosion', 1.2, .6], kreuz: ['zuender', .8, 1.2], aufladen: ['aufladen', 1.1, 1.7], explosion: ['explosion', 1.2], grosseExplosion: { spiel: 'explosion_big', volume: 1, rate: 1.15 },
  schritt: { spiel: 'footstep', volume: .5, rate: .7 }, verletzt: ['treffer', .8, .8], aufprall: ['aufprall', .9, .8], ko: { spiel: 'critical_strike', volume: 1, rate: .8 }, los: { spiel: 'war_horn', volume: .8, rate: 1.3 }, rundensieg: { spiel: 'turn_start', volume: .9 },
  sieg: { spiel: 'victory', volume: .9 }, niederlage: { spiel: 'defeat', volume: .7 }, bereit: ['licht', .28, 1.8], nichtBereit: { spiel: 'ui_error', volume: .4 }, wahl: { spiel: 'match_found', volume: .8 },
};
export const NAMEN = Object.keys(TON), GELIEHEN = [...new Set(Object.values(TON).filter(Array.isArray).map(t => t[0]))], AUS_DEM_SPIEL = [...new Set(Object.values(TON).filter(t => t.spiel).map(t => t.spiel))];
const bank = new KlangBank('moe-wars');
export const ladeTon = () => bank.lade(GELIEHEN).catch(() => {});      // Ton ist nie spielentscheidend
export function ton(name, x = WELT[0] / 2) { const t = TON[name]; if (!t) return; if (t.spiel) klang(t.spiel, t); else bank.spiele(t[0], { laut: t[1], rate: t[2] || 1, dedupe: t[3], x: x / WELT[0] * 2 - 1 }); }
