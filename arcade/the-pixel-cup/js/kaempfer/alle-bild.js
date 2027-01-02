// ERZEUGT von tools/listen.mjs, nie von Hand ändern (auch nicht bei einem Merge-Konflikt: neu erzeugen). Anzeige: eigene Ebenen, Effekte, Symbole, Vorführung je Kämpfer.
// Getter, weil sich die Module gegenseitig brauchen: Gelesen wird erst, wenn alle geladen sind.
import monia from './monia/bild.js';
import bartas from './bartas/bild.js';
import beato from './beato/bild.js';
import karian from './karian/bild.js';
import ida from './ida/bild.js';
import sett from './sett/bild.js';
export const BILD = {
  get monia() { return monia; },
  get bartas() { return bartas; },
  get beato() { return beato; },
  get karian() { return karian; },
  get ida() { return ida; },
  get sett() { return sett; },
};
