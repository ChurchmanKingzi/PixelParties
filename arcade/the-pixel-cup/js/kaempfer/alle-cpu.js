// ERZEUGT von tools/listen.mjs, nie von Hand ändern (auch nicht bei einem Merge-Konflikt: neu erzeugen). Verhalten der CPU und wie die anderen auf ihn reagieren je Kämpfer.
// Getter, weil sich die Module gegenseitig brauchen: Gelesen wird erst, wenn alle geladen sind.
import monia from './monia/cpu.js';
import bartas from './bartas/cpu.js';
import beato from './beato/cpu.js';
import karian from './karian/cpu.js';
import ida from './ida/cpu.js';
import sett from './sett/cpu.js';
export const KOPF = {
  get monia() { return monia; },
  get bartas() { return bartas; },
  get beato() { return beato; },
  get karian() { return karian; },
  get ida() { return ida; },
  get sett() { return sett; },
};
