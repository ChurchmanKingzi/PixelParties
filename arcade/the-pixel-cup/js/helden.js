// THE PIXEL CUP: die Kämpfer mit Werten, Texten und Skins, gesammelt aus js/kaempfer/<id>/daten.js. NEUER KÄMPFER: nur sein eigener Ordner, siehe js/kaempfer/LIES-MICH.js; hier ändert sich nichts.
// Es gibt KEINE Abklingzeiten (Spielgestalter 2.1.2027: „wie in Smash Bros.“): Jede Fähigkeit ist immer da, ihr Risiko steckt in den Zeiten (Sekunden):
//   vor = Startup bis zum Schlag, nach = End-Lag danach (volle Blöße, wenn sie verfehlt), treff = nach einem TREFFER darf man den End-Lag schon so früh abbrechen und
//   nachsetzen. art = 'physisch' oder 'magisch' (Spielgestalter 2.1.2027: JEDE Fähigkeit ist das eine oder das andere): Wer stumm ist (sett.js), kann nichts Magisches. schaden = Lebenspunkte. D ist bei jedem ein einfacher Nahkampfangriff; Besonderheiten sind Passiven. musik = bgm_<name> des Hauptspiels, läuft, wenn man gegen ihn antritt.
import { DATEN } from './kaempfer/alle-daten.js';
export const HELDEN = Object.fromEntries(Object.entries(DATEN).map(([id, d]) => [id, d.held]));
/** Ein Wert, der wächst, steht als Paar [am Anfang, am Ende]; g = 0..1 mischt alle Paare einer Fähigkeit (Idas Glut). */
export function mische(q, g) { const o = {}; for (const n in q) o[n] = Array.isArray(q[n]) ? q[n][0] + (q[n][1] - q[n][0]) * g : q[n]; return o; }
/** Alle Blätter eines Kämpfers (sprites/<id>-<name>). */
export const bewegungen = (id) => ['idle', DATEN[id].koerper.gang, 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg', ...(DATEN[id].extra || [])];
/** Diener (Skelette): Name → { koerper, bewegungen }. */
export const DIENER = Object.assign({}, ...Object.values(DATEN).map(d => d.diener || {}));
export const KOEPFE = Object.keys(HELDEN);
export const GEWICHT_TEXT = { leicht: ['Light', 'fast, but easy to interrupt'], mittel: ['Medium', 'balanced'], schwer: ['Heavy', 'slow, but hard to interrupt'] };
export const TASTEN = ['w', 'a', 's', 'd'];

// AUSSEHEN („Look“): die Grundfigur und ihre Skins aus Pixel Parties (data/skins.json). Die Blätter eines Skins (tools/skins.py) haben dieselben Bilder, Zeiten und Düsen wie das
// Original, nur das Aussehen ist anders; darum gibt es für sie keine eigene .json. Regeln (Spielgestalter 1.1.2027): Selbst spielen darf man einen Skin nur, wenn man ihn in Pixel
// Parties freigeschaltet hat; der Gegner darf jeden tragen. Zwei Kämpfer sehen nie gleich aus; reichen die Skins nicht, tragen die übrigen Recolors (recolor.js, aufstellung.js).
export const SKINS = Object.fromEntries(Object.entries(DATEN).map(([id, d]) => [id, d.skins || {}]));
export const looks = (id) => [id, ...Object.keys(SKINS[id] || {})];
export const lookName = (id, look) => (SKINS[id] && SKINS[id][look]) || HELDEN[id].voll;
/** besitz: Menge der freigeschalteten Skins (Namen). */
export const lookFrei = (id, look, besitz) => look === id || besitz.has(lookName(id, look));
/** Was der Gegner tragen darf; im Spiegelkampf alles außer dem eigenen Aussehen. */
export const gegnerLooks = (id, ich, ichLook) => looks(id).filter(l => id !== ich || l !== ichLook);
