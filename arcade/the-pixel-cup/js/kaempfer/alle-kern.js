// ERZEUGT von tools/listen.mjs, nie von Hand ändern (auch nicht bei einem Merge-Konflikt: neu erzeugen). Wirkung der Fähigkeiten je Kämpfer.
// Getter, weil sich die Module gegenseitig brauchen: Gelesen wird erst, wenn alle geladen sind.
import monia from './monia/kern.js';
import bartas from './bartas/kern.js';
import beato from './beato/kern.js';
import karian from './karian/kern.js';
import ida from './ida/kern.js';
import sett from './sett/kern.js';
export const KERN = {
  get monia() { return monia; },
  get bartas() { return bartas; },
  get beato() { return beato; },
  get karian() { return karian; },
  get ida() { return ida; },
  get sett() { return sett; },
};
