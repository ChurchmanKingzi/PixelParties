// THE PIXEL CUP: was klingt wie. Klänge aus MOE Wars (arcade/moe-wars/klaenge, ['name', laut, Tonhöhe, dedupe]) und aus dem Hauptspiel ({ spiel: 'name', volume, rate }).
import { KlangBank } from '../../shared/klang.js';
import { klang } from '../../shared/bruecke.js';
import { WELT } from './arenen.js';
import { DATEN } from './kaempfer/alle-daten.js';
/** Gemeinsame Klänge; die eigenen eines Kämpfers stehen in `klaenge` seiner daten.js. */
const TON = Object.assign({
  schwung: { spiel: 'slash', volume: .45, rate: 1.5 }, faust: { spiel: 'heavy_impact', volume: .9, rate: 1.35 },
  kreuz: ['zuender', .8, 1.2], explosion: ['explosion', 1.2], grosseExplosion: { spiel: 'explosion_big', volume: 1, rate: 1.15 },
  schritt: { spiel: 'footstep', volume: .5, rate: .7 }, verletzt: ['treffer', .8, .8], aufprall: ['aufprall', .9, .8], ko: { spiel: 'critical_strike', volume: 1, rate: .8 }, los: { spiel: 'war_horn', volume: .8, rate: 1.3 }, rundensieg: { spiel: 'turn_start', volume: .9 }, warnung: ['zuender', .9, 1.8],
  falter: ['federn', .7, 1.5], platzt: ['bluete', .5, 1.9, .05], katze: ['verwandlung', 1, 1.25], miau: ['tod_katze_2', .9, 1.15], zurueck: ['verwandlung', .8, 1.6], verweht: ['anlauf', .8, 1.3],
  wand: { spiel: 'heavy_impact', volume: 1, rate: .9 },
  felswaechst: ['aufprall', 1, .7], felstreffer: ['aufprall', .8, 1.5], felsbricht: ['zerschellt', 1, .7], pieks: ['treffer', .7, 1.4],
  verpufft: ['zisch', 1, .7],
  blind: ['bluete', 1, .55],
  verstummt: { spiel: 'negate', volume: .7, rate: 1.2 }, gehtnicht: { spiel: 'ui_error', volume: .6 },
  sieg: { spiel: 'victory', volume: .9 }, niederlage: { spiel: 'defeat', volume: .7 }, wahl: { spiel: 'match_found', volume: .8 },
}, ...Object.values(DATEN).map(d => d.klaenge || {}));
export const NAMEN = Object.keys(TON), GELIEHEN = [...new Set(Object.values(TON).filter(Array.isArray).map(t => t[0]))], AUS_DEM_SPIEL = [...new Set(Object.values(TON).filter(t => t.spiel).map(t => t.spiel))];
const bank = new KlangBank('moe-wars');
export const ladeTon = () => bank.lade(GELIEHEN).catch(() => {});      // Ton ist nie spielentscheidend
export function ton(name, x = WELT[0] / 2) { const t = TON[name]; if (!t) return; if (t.spiel) klang(t.spiel, t); else bank.spiele(t[0], { laut: t[1], rate: t[2] || 1, dedupe: t[3], x: x / WELT[0] * 2 - 1 }); }
