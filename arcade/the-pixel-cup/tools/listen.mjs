// THE PIXEL CUP: Sammellisten der Kämpfer erzeugen: js/kaempfer/alle-daten.js, alle-kern.js, alle-cpu.js, alle-bild.js und die Vorlade-Zeilen in index.html. Quelle sind die Ordner js/kaempfer/<id>/.
// Aufruf nach jedem neuen Kämpfer und nach jedem Merge, der diese Dateien berührt: node arcade/the-pixel-cup/tools/listen.mjs        (ein Konflikt darin wird NIE von Hand gelöst: einfach neu erzeugen)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ORT = path.join(WURZEL, 'js', 'kaempfer');
/** Die sechs, gegen die jeder Neue gemessen wird (labor.mjs, gruppe.mjs, Tests). Ihre Werte und ihr Verhalten ändern sich nicht, solange Neue gebaut werden. */
export const REFERENZ = ['monia', 'bartas', 'beato', 'karian', 'ida', 'sett'];
/** Reihenfolge im Auswahlschirm: erst die sechs, dann alphabetisch. */
export const alle = () => { const D = fs.readdirSync(ORT, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(ORT, d.name, 'daten.js'))).map(d => d.name); return [...REFERENZ.filter(d => D.includes(d)), ...D.filter(d => !REFERENZ.includes(d)).sort()]; };
const WAS = { daten: ['DATEN', 'Werte, Texte, Körper, Blätter und Klänge'], kern: ['KERN', 'Wirkung der Fähigkeiten'], cpu: ['KOPF', 'Verhalten der CPU und wie die anderen auf ihn reagieren'], bild: ['BILD', 'Anzeige: eigene Ebenen, Effekte, Symbole, Vorführung'] };
export function erzeuge() {
  const K = alle(), aus = {}; for (const [n, [name, was]] of Object.entries(WAS)) aus[`js/kaempfer/alle-${n}.js`] = `// ERZEUGT von tools/listen.mjs, nie von Hand ändern (auch nicht bei einem Merge-Konflikt: neu erzeugen). ${was} je Kämpfer.\n// Getter, weil sich die Module gegenseitig brauchen: Gelesen wird erst, wenn alle geladen sind.\n${K.map(k => `import ${k} from './${k}/${n}.js';`).join('\n')}\nexport const ${name} = {\n${K.map(k => `  get ${k}() { return ${k}; },`).join('\n')}\n};\n`;
  /* Konfliktmarken eines Merges verschwinden mit */ const html = fs.readFileSync(path.join(WURZEL, 'index.html'), 'utf8'), ohne = html.split('\n').filter(z => !/modulepreload" href="js\/kaempfer\/|^(<{7}|={7}|>{7}|\|{7})( |$)/.test(z)), stelle = ohne.findIndex(z => /modulepreload" href="js\/main\.js/.test(z)) + 1;
  const L = [...Object.keys(WAS).map(n => `alle-${n}`), ...K.flatMap(k => fs.readdirSync(path.join(ORT, k)).filter(d => d.endsWith('.js')).sort().map(d => `${k}/${d.slice(0, -3)}`))]; ohne.splice(stelle, 0, ...L.map(d => `<link rel="modulepreload" href="js/kaempfer/${d}.js">`)); aus['index.html'] = ohne.join('\n'); return aus;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) { for (const [d, t] of Object.entries(erzeuge())) fs.writeFileSync(path.join(WURZEL, d), t, { encoding: 'utf8' }); console.log(alle().join(', ')); }
