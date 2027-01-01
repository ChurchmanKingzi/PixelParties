'use strict';
// Arcade-Spiel „Hour of the Beast“ (arcade/hour-of-the-beast/, Import eines RPG-Maker-Spiels): vollständiger Durchlauf des Kerns in Node (Intro, alle sieben Hinweise,
// jede Antwort der Auswahl, Auflösung), Texte, Dateien, Spielstand, Vorspulen, Belohnung und Verdrahtung.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const R = path.join(__dirname, '..'), S = path.join(R, 'arcade/hour-of-the-beast');
const lies = (p) => fs.readFileSync(path.join(S, p), 'utf8'), json = (p) => JSON.parse(lies(p));
const K = json('daten/karte.json'), T = json('daten/texte.json');
const kern = () => import(pathToFileURL(path.join(S, 'js/rpg.js')).href);
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], HINWEISE = 70;

/** Spielt mit Tasten; beantwortet Textboxen sofort und Auswahlen nach `plan`. */
class Spieler {
  constructor(s, plan = []) { this.s = s; this.plan = plan; this.texte = []; this.ende = false; }
  takt(e) { const s = this.s; s.schritt(e); s.ereignisse.length = 0; const q = s.z.frage; if (!q) return; if (q.art === 'text') { this.texte.push(q.id); s.antwort(); } else if (q.art === 'wahl') s.antwort(q.worte.includes('Yes') ? 0 : this.plan.length ? this._wahl(q) : 0); else { this.ende = true; this.wie = q.wie; } }
  _wahl(q) { const w = this.plan.shift(), n = q.worte.indexOf(w); assert.ok(n >= 0, `„${w}“ fehlt in ${q.worte}`); return n; }
  bisFrei(max = 60 * 60 * 12) { for (let n = 0; !this.ende && (!this.s.heldFrei || this.s.z.held.rest); n++) { assert.ok(n < max, 'hängt: ' + JSON.stringify(this.s.z.haupt)); this.takt(); } }
  weg(zx, zy) {
    const h = this.s.z.held, k = (x, y) => y * 20 + x, von = { [k(h.x, h.y)]: null }, q = [[h.x, h.y]];
    while (q.length) { const [x, y] = q.shift(); for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (this.s.kann(h, d, x, y) && !(k(nx, ny) in von)) { von[k(nx, ny)] = [x, y, d]; q.push([nx, ny]); } } }
    assert.ok(k(zx, zy) in von, `kein Weg von ${h.x},${h.y} nach ${zx},${zy}`); let d = null; for (let c = [zx, zy]; von[k(...c)]; c = von[k(...c)]) d = von[k(...c)][2]; return d;
  }
  geh(x, y) { const h = this.s.z.held; while (h.x !== x || h.y !== y) { this.takt({ dir: this.weg(x, y) }); this.bisFrei(); } }
  druck(d) { this.takt({ dir: d }); this.takt(); this.bisFrei(); }
  tu(d) { this.s.z.held.dir = d; this.takt({ tu: true }); this.takt(); this.bisFrei(); }
}
function suche(p) {
  const s = p.s; p.geh(12, 4); p.tu(1); p.geh(9, 7); p.druck(2); p.geh(9, 13); p.druck(2); p.geh(6, 11); p.tu(0); p.geh(7, 11); p.tu(0); p.geh(6, 11);      // Buch, Ausgang, Fackel, Riss
  p.druck(3); p.geh(1, 11); p.tu(0); p.geh(3, 12); p.tu(3); p.geh(3, 11); p.druck(0); p.geh(1, 7); p.tu(0); p.geh(3, 9); p.druck(2); p.geh(4, 11); p.druck(1);      // Rhia, Rachel
  p.geh(13, 11); p.druck(1); p.geh(18, 11); p.tu(0); p.geh(16, 12); p.tu(1); p.geh(16, 11); p.druck(0); p.geh(17, 6); p.tu(0); p.geh(18, 6); p.tu(0); p.tu(2);      // Asriel, Erwin
  assert.strictEqual(s.wert(HINWEISE), 7); p.geh(16, 9); p.druck(2); p.geh(15, 11); p.druck(3); p.geh(9, 9); p.druck(0); p.bisFrei();
}

test('Durchlauf: vom Klopfen bis zum Outro, mit jeder Antwort auf die Frage nach dem Verfolger', async () => {
  const { Rpg } = await kern(), gesehen = new Set(), start = new Spieler(new Rpg(K)); start.bisFrei(); assert.deepStrictEqual([start.s.z.held.x, start.s.z.held.y], [10, 2]); const stand = start.s.stand();
  start.texte.forEach(t => gesehen.add(t));
  for (const plan of [['Kris'], ['Asriel'], ['Stephen'], ['Someone else', 'Ingo'], ['Someone else', 'Rhia'], ['Someone else', 'Erwin'], ['Someone else', 'Rachel']]) { const p = new Spieler(new Rpg(K).lade(stand), [...plan, 'Asriel']); suche(p); assert.ok(p.ende, plan.join()); assert.strictEqual(p.wie, 'asriel'); assert.strictEqual(p.plan.length, 0); p.texte.forEach(t => gesehen.add(t)); }
  const handlung = Object.keys(T).filter(t => /^t0(0[0-9]{2}|[1-6][0-9]{2}|7[0-5][0-9]|760|761)$/.test(t) && !['t0001'].includes(t)); assert.deepStrictEqual(handlung.filter(t => !gesehen.has(t)), [], 'jede Zeile der Handlung kommt vor');
});
test('Anklage: Der Spieler benennt den Mörder; jede Anklage überzeugt und hat ihr eigenes Ende, nur Asriel löst den Fall', async () => {
  const { Rpg } = await kern(), a = new Spieler(new Rpg(K)); a.bisFrei(); let vor = null; const takt = a.takt.bind(a); a.plan = ['Kris', 'Asriel']; a.takt = (e) => { takt(e); if (!vor && a.texte[a.texte.length - 1] === 't0685') { const s = new Rpg(K).lade(a.s.stand()); while (!(s.z.frage && s.z.frage.id === 'f_wer')) { if (s.z.frage) s.antwort(); s.schritt(); } vor = s.stand(); } }; suche(a); assert.ok(vor);
  const worte = { Asriel: ['asriel', 't0687'], Rhia: ['rhia', 'r_1'], Stephen: ['stephen', 's_1'], Myself: ['kris', 'm_1'] }, alle = new Set();
  for (const [w, [wie, erste]] of Object.entries(worte)) { const p = new Spieler(new Rpg(K).lade(vor), ['Let me think again ...', w]); p.bisFrei(); assert.strictEqual(p.wie, wie); assert.deepStrictEqual(p.texte.slice(0, 3), ['f_wer', 'f_1', 'f_2']); assert.ok(p.texte.includes(erste)); p.texte.forEach(t => alle.add(t)); if (w !== 'Asriel') assert.ok(!p.texte.some(t => /^t0/.test(t)), 'die Auflösung kommt nur bei Asriel'); }
  assert.deepStrictEqual(Object.keys(T).filter(t => /^[frsm]_/.test(t) && !alle.has(t) && t !== 'f_wer'), []);
  const folge = lies('js/bilderfolge.js'), m = lies('js/main.js'); for (const wie of ['asriel', 'rhia', 'stephen', 'kris']) assert.match(folge, new RegExp(`\\n  ${wie}: \\{ nr: \\d, titel`)); assert.strictEqual(folge.match(/geloest: true/g).length, 1); assert.match(m, /if \(ende\.geloest\) abschluss\(\)/); assert.match(m, /ende\.geloest\) abspann\(\)/);
  for (const [id, t] of Object.entries(T)) if (/^([rsm]e|f)_/.test(id)) assert.ok(!/Asriel (did|killed|was the murderer|murdered)/.test(t.text), id + ' verrät den Mörder');
});
test('Ingo erinnert an das, was noch fehlt; ohne alle Hinweise lässt er Kris nicht zurück', async () => {
  const { Rpg } = await kern(), p = new Spieler(new Rpg(K)); p.bisFrei(); p.geh(9, 7); p.druck(2); p.geh(9, 11); const h = p.s.z.held, i = p.s.z.fig[24]; p.tu(i.y < h.y ? 0 : i.y > h.y ? 2 : i.x < h.x ? 3 : 1); assert.strictEqual(p.texte.pop(), 'h_tuer');
  p.geh(9, 9); p.druck(0); assert.ok(p.texte.includes('t0799')); assert.ok(h.y > 8);
});
test('Spielstand: mitten in einer Textbox gesichert läuft alles gleich weiter; Vorspulen hält an jeder Szene und endet spielbar', async () => {
  const { Rpg } = await kern(), a = new Rpg(K); while (!(a.z.frage && a.z.frage.id === 't0123')) { if (a.z.frage) a.antwort(); a.schritt(); }
  const b = new Rpg(K).lade(a.stand()); for (const s of [a, b]) for (let n = 0; n < 4000; n++) { if (s.z.frage) s.antwort(); s.schritt(); } assert.strictEqual(a.stand(), b.stand());
  const v = new Rpg(K); let n = 0; while (!v.heldFrei) { v.vorspulen(); assert.ok(++n < 20); } assert.ok(n >= 4, 'Szenen: ' + n); assert.strictEqual(v.z.musik, 'demonic');
});
test('Kein Aufblitzen: Das Spiel beginnt schwarz, und aus dem Dunkel wird es nie in einem Bild hell', async () => {
  const { Rpg } = await kern(), s = new Rpg(K), dunkel = () => Math.max(1 - s.z.ton.jetzt, s.z.blende.jetzt); let vor = dunkel(); assert.strictEqual(vor, 1);
  for (let n = 0; n < 60 * 60 * 6 && !s.heldFrei; n++) { if (s.z.frage) s.antwort(); s.schritt(); const d = dunkel(); assert.ok(vor - d < .1, `Takt ${n}: ${vor} → ${d}`); vor = d; }
});
test('Twist: Dass Klaus die falsche Gestalt anbetet, verrät vor Kris\' Auflösung keine Zeile', () => {
  for (const [id, t] of Object.entries(T)) if (/horn|hoo[fv]|pitchfork/i.test(JSON.stringify(t))) assert.ok(id >= 't0704' && id <= 't0766', id);
});
test('Texte: vollständig, englisch, The Root statt Sataniel, höchstens vier Zeilen; Klänge, Musik und Bilder gibt es', async () => {
  const listen = [...Object.values(K.ereignisse).flatMap(e => e.seiten.map(s => s.tun)), ...Object.values(K.gemeinsam).map(g => g.tun)].flat(), figuren = lies('js/figuren.js'), folge = lies('js/bilderfolge.js');
  for (const b of listen) if (b[0] === 'text') assert.ok(T[b[2]], b[2]); for (const [, id] of [...folge.matchAll(/'((?:t\d{4}|[io]_[a-z]+|[rsm]e_\d))'/g)]) assert.ok(T[id], id);
  const glyphen = JSON.parse(fs.readFileSync(path.join(R, 'public/cardgen/glyphs.json'), 'utf8')).glyphs;
  for (const [id, t] of Object.entries(T).flatMap(([id, t]) => [[id, t], ...(t.mehr || []).map(m => [id, m])])) {
    assert.ok(!/Satan|Stefan|Bruder|Schwester|\\/.test(t.text), id); assert.ok(!t.wer || figuren.includes(`\n  ${t.wer}: {`), id); for (const c of t.text) assert.ok(c === ' ' || c === '♥' || glyphen[c], id + ' ' + c);
    const breit = (w) => [...w].reduce((s, c) => s + (glyphen[c] || { a: 800 }).a / 200, 0); let z = 1, l = 0; for (const w of t.text.replace(/\*/g, '').split(' ')) { if (l && l + 4 + breit(w) > (t.wer ? 444 : 532)) { z++; l = breit(w); } else l += (l ? 4 : 0) + breit(w); } assert.ok(z <= 4, id + ' ist zu lang');
  }
  const klaenge = json('klaenge/liste.json'), da = (p) => fs.existsSync(path.join(R, p)); for (const k of klaenge) assert.ok(da(`arcade/hour-of-the-beast/klaenge/${k}.ogg`), k);
  for (const b of listen) { if (b[0] === 11550) assert.ok(klaenge.includes(b[2]), b[2]); if (b[0] === 11510) assert.ok(da(`public/music/bgm_hotb_${b[2]}.ogg`), b[2]); if (b[0] === 11110 && !/^(IntroText|Blackscreen)/.test(b[2])) { assert.ok(da(`arcade/hour-of-the-beast/sprites/bild_${b[2]}.png`), b[2]); assert.ok(lies('js/bild.js').includes(`'${b[2]}'`), b[2]); } }
  for (const [, n] of folge.matchAll(/\[[\d.]+, '(\w+)', \.?\d/g)) assert.ok(klaenge.includes(n), n); for (const m of ['hotb_stille', 'hotb_haunted', 'hotb_malice', 'hotb_showdown', 'baaliel']) assert.ok(da(`public/music/bgm_${m}.ogg`), m);
  for (const [, n] of figuren.matchAll(/karte\('(\w+)'\)/g)) assert.ok(da(`data/card-art/native/${n}.png`), n); for (const [, n] of figuren.matchAll(/eigen\('(\w+)'\)/g)) assert.ok(da(`arcade/hour-of-the-beast/sprites/portraet_${n}.png`), n);
});
test('Seite: Startbild aktuell, richtige Größe von Anfang an, alle Module vorgeladen, gemeinsames Dialogfenster, Belohnung: drei Skins', () => {
  const h = lies('index.html'), m = lies('js/main.js'), sp = JSON.parse(fs.readFileSync(path.join(R, 'arcade/spiele.json'), 'utf8')).spiele.find(q => q.id === 'hour-of-the-beast');
  assert.ok(h.includes('<img id="start" src="sprites/titel-start.png"')); assert.strictEqual(sp.start, '/arcade/hour-of-the-beast/sprites/titel-start.png'); assert.match(h, /ganz \/ voll > \.95/);
  const { stand } = require('../arcade/hour-of-the-beast/tools/titelstart.cjs'); assert.strictEqual(json('sprites/titel-start.json').stand, stand(), 'neu backen: node arcade/hour-of-the-beast/tools/titelstart.cjs');
  for (const f of fs.readdirSync(path.join(S, 'js'))) assert.ok(h.includes(`modulepreload" href="js/${f}"`), f); for (const [, f] of (m + lies('js/bilderfolge.js') + lies('js/bild.js')).matchAll(/shared\/(\w+\.js)/g)) assert.ok(h.includes('../shared/' + f), f);
  assert.match(m, /shared\/dialog\.js/); assert.match(m, /if \(ende\.geloest\) abschluss\(\)/); assert.match(m, /abspann\(\)/); assert.match(m, /then\(freigabe\)/);
  assert.deepStrictEqual(require('../arcade-belohnung').skinsVon('hour-of-the-beast'), ['Monster Prince Asriel', 'ELEGANT Ingo', 'Overlord Baaliel']); const skins = JSON.parse(fs.readFileSync(path.join(R, 'data/skins.json'), 'utf8')); for (const n of sp.skins) assert.ok(Object.values(skins).some(l => l.includes(n)), n);
});
