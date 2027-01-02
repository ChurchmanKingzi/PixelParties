// ERZEUGT von tools/listen.mjs, nie von Hand ändern (auch nicht bei einem Merge-Konflikt: neu erzeugen). Werte, Texte, Körper, Blätter und Klänge je Kämpfer.
// Getter, weil sich die Module gegenseitig brauchen: Gelesen wird erst, wenn alle geladen sind.
import monia from './monia/daten.js';
import bartas from './bartas/daten.js';
import beato from './beato/daten.js';
import karian from './karian/daten.js';
import ida from './ida/daten.js';
import sett from './sett/daten.js';
export const DATEN = {
  get monia() { return monia; },
  get bartas() { return bartas; },
  get beato() { return beato; },
  get karian() { return karian; },
  get ida() { return ida; },
  get sett() { return sett; },
};
