// THE PIXEL CUP: was klingt wie. Klänge aus MOE Wars (arcade/moe-wars/klaenge, ['name', laut, Tonhöhe, dedupe]) und aus dem Hauptspiel ({ spiel: 'name', volume, rate }).
import { KlangBank } from '../../shared/klang.js';
import { klang } from '../../shared/bruecke.js';
import { WELT } from './arenen.js';
const TON = {
  stern: ['schuss_boss', 1, 1.3], sternknall: ['bluete', .8, 1.3], dash: ['anlauf', 1.1, 1.1], schwung: { spiel: 'slash', volume: .45, rate: 1.5 }, faust: { spiel: 'heavy_impact', volume: .9, rate: 1.35 },
  abheben: ['ramme', .9, 1.3], einschlag: ['explosion', 1.2, .6], kreuz: ['zuender', .8, 1.2], aufladen: ['aufladen', 1.1, 1.7], explosion: ['explosion', 1.2], grosseExplosion: { spiel: 'explosion_big', volume: 1, rate: 1.15 },
  schritt: { spiel: 'footstep', volume: .5, rate: .7 }, verletzt: ['treffer', .8, .8], aufprall: ['aufprall', .9, .8], ko: { spiel: 'critical_strike', volume: 1, rate: .8 }, los: { spiel: 'war_horn', volume: .8, rate: 1.3 }, rundensieg: { spiel: 'turn_start', volume: .9 }, warnung: ['zuender', .9, 1.8],
  falter: ['federn', .7, 1.5], wolke: ['federn', 1.1, 1.1], platzt: ['bluete', .5, 1.9, .05], katze: ['verwandlung', 1, 1.25], miau: ['tod_katze_2', .9, 1.15], zurueck: ['verwandlung', .8, 1.6], fluegel: ['federn', 1, .7], windstoss: { spiel: 'elem_wind', volume: .9, rate: 1.25 }, verweht: ['anlauf', .8, 1.3],
  wand: { spiel: 'heavy_impact', volume: 1, rate: .9 }, verpuppen: ['licht', .8, 1.3], gestalt: ['verwandlung', 1.1, .9],
  griff: ['anlauf', .6, 1.6], wurf: { spiel: 'slash', volume: .4, rate: .8 }, felswaechst: ['aufprall', 1, .7], felstreffer: ['aufprall', .8, 1.5], felsbricht: ['zerschellt', 1, .7], streuen: ['bluete', .7, .8], stacheln: ['einschlag', 1, 1.3], pieks: ['treffer', .7, 1.4],
  ausholen: ['aufladen', .7, 2.2], klinge: { spiel: 'slash', volume: .7, rate: 1.8 }, wirbelklinge: { spiel: 'slash', volume: 1, rate: .75 },
  entflammt: { spiel: 'elem_fire', volume: .8, rate: 1.1 }, zischt: ['ramme', 1, 1.5], funken: ['zisch', .8, 1.2], feuerstoss: { spiel: 'elem_fire', volume: .7, rate: 1.5 }, glimmt: ['aufladen', 1, 1.3], lawine: { spiel: 'explosion_big', volume: .9, rate: .8 }, verpufft: ['zisch', 1, .7], grollt: ['feuer', .9, .7], brennt: { spiel: 'burn', volume: .7, rate: 1.2 }, zisch: ['zisch', .6, 1.5, .1],
  murmelt: ['dunkel', .7, 1.5], beschwoert: { spiel: 'summon', volume: .75, rate: .8 }, verstaerkt: { spiel: 'buff', volume: .8, rate: .8 }, greift: { spiel: 'pull_crack', volume: .8, rate: 1.1 }, schleudert: ['anlauf', 1.1, .8], saugt: { spiel: 'pull_swell', volume: .6, rate: 1.5 }, blind: ['bluete', 1, .55],
  verstummt: { spiel: 'negate', volume: .7, rate: 1.2 }, gehtnicht: { spiel: 'ui_error', volume: .6 }, zerfaellt: ['zerschellt', 1, 1.25], spannt: ['federn', .9, .8], schiesst: { spiel: 'projectile', volume: .7, rate: 1.3 }, hagel: { spiel: 'elem_wind', volume: .6, rate: 1.7 }, einschlaege: ['einschlag', .7, 1.9], pfeiltrifft: ['treffer', .8, 1.5],
  knochenhieb: { spiel: 'slash', volume: .7, rate: .9 }, riss: { spiel: 'elem_dark', volume: .8, rate: 1.3 }, solo: ['show', 1, 1.15],
  sieg: { spiel: 'victory', volume: .9 }, niederlage: { spiel: 'defeat', volume: .7 }, wahl: { spiel: 'match_found', volume: .8 },
};
export const NAMEN = Object.keys(TON), GELIEHEN = [...new Set(Object.values(TON).filter(Array.isArray).map(t => t[0]))], AUS_DEM_SPIEL = [...new Set(Object.values(TON).filter(t => t.spiel).map(t => t.spiel))];
const bank = new KlangBank('moe-wars');
export const ladeTon = () => bank.lade(GELIEHEN).catch(() => {});      // Ton ist nie spielentscheidend
export function ton(name, x = WELT[0] / 2) { const t = TON[name]; if (!t) return; if (t.spiel) klang(t.spiel, t); else bank.spiele(t[0], { laut: t[1], rate: t[2] || 1, dedupe: t[3], x: x / WELT[0] * 2 - 1 }); }
