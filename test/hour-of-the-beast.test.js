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

/** Spielt mit Tasten; beantwortet Textboxen sofort, Auswahlen nach `plan` (nächster Eintrag, sobald er angeboten wird), alle übrigen Gesprächsoptionen nach `stil`:
 *  Nummer der Möglichkeit oder Funktion (Worte) → Nummer. */
class Spieler {
  constructor(s, plan = [], stil = 0) { this.s = s; this.plan = plan; this.stil = stil; this.texte = []; this.ende = false; }
  takt(e) { const s = this.s; s.schritt(e); s.ereignisse.length = 0; const q = s.z.frage; if (!q) return; if (q.art === 'text') { this.texte.push(q.id); s.antwort(); } else if (q.art === 'wahl') s.antwort(q.worte.includes('Yes') ? 0 : this._wahl(q)); else { this.ende = true; this.wie = q.wie; } }
  _wahl(q) { const n = this.plan.length ? q.worte.indexOf(this.plan[0]) : -1; if (n >= 0) { this.plan.shift(); return n; } assert.ok(!q.worte.includes('Myself'), 'Anklage ohne Plan'); return typeof this.stil === 'function' ? this.stil(q.worte) : Math.min(this.stil, q.worte.length - 1); }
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

/** Was Kris sagen kann, damit Stephen ihm am Ende glaubt: in jeder Wahl die Möglichkeit, die ihm am meisten bringt (Variable 81). */
const [KLUG, PLUMP] = (() => { const wert = new Map(); for (const l of K.ereignisse[7].seiten.map(x => x.tun)) { let n = null, t = 0; for (const b of l) { if (b[0] === 20140) { n = b[2]; t = b[1]; if (!wert.has(n)) wert.set(n, 0); } else if (b[0] === 20141 && b[1] === t) n = null; else if (n && b[0] === 10220 && b[3] === 81) wert.set(n, wert.get(n) + b[7]); } } const beste = (v) => (worte) => worte.reduce((m, w, i) => (v * wert.get(w) > v * wert.get(worte[m]) ? i : m), 0); return [beste(1), beste(-1)]; })();      // PLUMP: das Gegenteil

test('Durchlauf: vom Klopfen bis zum Outro, mit jeder Antwort auf die Frage nach dem Verfolger und jeder Gesprächsoption', async () => {
  const { Rpg } = await kern(), gesehen = new Set(), staende = []; for (const stil of [0, 1, 2]) { const p = new Spieler(new Rpg(K), [], stil); p.bisFrei(); assert.deepStrictEqual([p.s.z.held.x, p.s.z.held.y], [10, 2]); p.texte.forEach(t => gesehen.add(t)); staende.push(p.s.stand()); }
  [['Kris'], ['Asriel'], ['Stephen'], ['Someone else', 'Ingo'], ['Someone else', 'Rhia'], ['Someone else', 'Erwin'], ['Someone else', 'Rachel']].forEach((plan, i) => { const p = new Spieler(new Rpg(K).lade(staende[i % 3]), [...plan, 'Asriel'], i % 3); suche(p); assert.ok(p.ende, plan.join()); assert.ok(['asriel', 'gehoert'].includes(p.wie)); assert.strictEqual(p.plan.length, 0); p.texte.forEach(t => gesehen.add(t)); });
  const handlung = Object.keys(T).filter(t => /^(t0(0[0-9]{2}|[1-6][0-9]{2}|7[0-5][0-9]|760|761)|w\d+_[a-z]\d?|z_\d)$/.test(t) && !['t0001'].includes(t)); for (const wie of ['stolz', 'klug']) { const p = new Spieler(new Rpg(K), ['Someone else', 'Rhia', 'Asriel'], wie === 'klug' ? KLUG : PLUMP); p.bisFrei(); suche(p); assert.strictEqual(p.wie, wie === 'klug' ? 'gehoert' : 'asriel'); p.texte.forEach(t => gesehen.add(t)); }
  assert.deepStrictEqual(handlung.filter(t => !gesehen.has(t)), [], 'jede Zeile der Handlung kommt vor');
});
test('Gesprächsoptionen: viele, keine ohne Folge für Vertrauen oder Wissen; sie passen ins Fenster; nur Stephens Vertrauen öffnet das gute Ende', async () => {
  const glyphen = JSON.parse(fs.readFileSync(path.join(R, 'public/cardgen/glyphs.json'), 'utf8')).glyphs, breit = (w) => [...w].reduce((s, c) => s + (glyphen[c] || { a: 800 }).a / 200, 0); let n = 0;
  for (const s of K.ereignisse[7].seiten) s.tun.forEach((b, i) => { if (b[0] === 20140) assert.ok(breit(b[2]) <= 500, b[2]); if (b[0] === 10140 && /\s/.test((s.tun[i + 1] || [])[2] || '')) { n++; let e = i; while (!(s.tun[e][0] === 20141 && s.tun[e][1] === b[1])) e++; assert.ok(s.tun.slice(i, e).some(c => (c[0] === 10220 && c[3] >= 81 && c[3] <= 83) || (c[0] === 10210 && c[3] >= 81)), 'ohne Folge: ' + s.tun[i + 1][2]); } });
  assert.ok(n >= 15, n + ' Stellen'); const { Rpg } = await kern(), p = new Spieler(new Rpg(K), ['Someone else', 'Rhia', 'Let me think again ...', 'Asriel'], KLUG); p.bisFrei(); const nach = p.s.wert(81); suche(p); assert.ok(nach >= 4 && p.s.wert(81) >= 6); assert.strictEqual(p.wie, 'gehoert'); for (const t of ['f_2', 'w20_s', 'g_1', 'g_12']) assert.ok(p.texte.includes(t), t); assert.ok(!p.texte.includes('t0761'));
});
test('Anklage: Der Spieler benennt den Mörder; jede Anklage überzeugt und hat ihr eigenes Ende, nur Asriel löst den Fall', async () => {
  const { Rpg } = await kern(), a = new Spieler(new Rpg(K), [], PLUMP); a.bisFrei(); let vor = null; const takt = a.takt.bind(a); a.plan = ['Kris', 'Asriel']; a.takt = (e) => { takt(e); if (!vor && a.texte[a.texte.length - 1] === 't0685') { const s = new Rpg(K).lade(a.s.stand()); while (!(s.z.frage && s.z.frage.id === 'f_wer')) { if (s.z.frage) s.antwort(); s.schritt(); } vor = s.stand(); } }; suche(a); assert.ok(vor);
  const worte = { Asriel: ['asriel', 't0687'], Rhia: ['rhia', 'r_1'], Stephen: ['stephen', 's_1'], Myself: ['kris', 'm_1'] }, alle = new Set();
  for (const [w, [wie, erste]] of Object.entries(worte)) { const p = new Spieler(new Rpg(K).lade(vor), ['Let me think again ...', w]); p.bisFrei(); assert.strictEqual(p.wie, wie); assert.deepStrictEqual(p.texte.slice(0, 3), ['f_wer', 'f_2', 'f_3']); assert.ok(p.texte.includes(erste)); p.texte.forEach(t => alle.add(t)); if (w !== 'Asriel') assert.ok(!p.texte.some(t => /^t0/.test(t)), 'die Auflösung kommt nur bei Asriel'); }
  assert.deepStrictEqual(Object.keys(T).filter(t => /^[rsm]_/.test(t) && !alle.has(t)), []);
  const folge = lies('js/bilderfolge.js'), m = lies('js/main.js'); for (const wie of ['asriel', 'rhia', 'stephen', 'kris', 'gehoert']) assert.match(folge, new RegExp(`\\n  ${wie}: \\{ nr: \\d, titel`)); assert.strictEqual(folge.match(/geloest: true/g).length, 2); assert.match(m, /if \(ende\.geloest\) abschluss\(\)/); assert.match(m, /ende\.geloest\) abspann\(\)/);
  for (const [id, t] of Object.entries(T)) if (/^([rsm]e|f)_/.test(id)) assert.ok(!/Asriel (did|killed|was the murderer|murdered)/.test(t.text), id + ' verrät den Mörder');
});
test('Ingo erinnert an das, was noch fehlt; ohne alle Hinweise lässt er Kris nicht zurück', async () => {
  const { Rpg } = await kern(), p = new Spieler(new Rpg(K)); p.bisFrei(); p.geh(9, 7); p.druck(2); p.geh(9, 11); const h = p.s.z.held, i = p.s.z.fig[24]; p.tu(i.y < h.y ? 0 : i.y > h.y ? 2 : i.x < h.x ? 3 : 1); assert.strictEqual(p.texte.pop(), 'h_tuer');
  p.geh(9, 9); p.druck(0); assert.ok(p.texte.includes('t0799')); assert.ok(h.y > 8);
});
test('Spielstand: mitten in einer Textbox gesichert läuft alles gleich weiter; Vorspulen hält an jeder Szene und endet spielbar', async () => {
  const { Rpg } = await kern(), a = new Rpg(K); while (!(a.z.frage && a.z.frage.id === 't0123')) { if (a.z.frage) a.antwort(); a.schritt(); }
  const b = new Rpg(K).lade(a.stand()); for (const s of [a, b]) for (let n = 0; n < 4000; n++) { if (s.z.frage) s.antwort(); s.schritt(); } assert.strictEqual(a.stand(), b.stand());
  const v = new Rpg(K); let n = 0; while (!v.heldFrei) { v.vorspulen(); if (v.z.frage && v.z.frage.art === 'wahl') v.antwort(0); assert.ok(++n < 40); } assert.ok(n >= 4, 'Szenen: ' + n); assert.strictEqual(v.z.musik, 'demonic');
});
test('Kein Aufblitzen: Das Spiel beginnt schwarz, und aus dem Dunkel wird es nie in einem Bild hell', async () => {
  const { Rpg } = await kern(), s = new Rpg(K), dunkel = () => Math.max(1 - s.z.ton.jetzt, s.z.blende.jetzt); let vor = dunkel(); assert.strictEqual(vor, 1);
  for (let n = 0; n < 60 * 60 * 6 && !s.heldFrei; n++) { if (s.z.frage) s.antwort(); s.schritt(); const d = dunkel(); assert.ok(vor - d < .06, `Takt ${n}: ${vor} → ${d}`); vor = d; }
});
test('Twist: Dass Klaus den falschen Kreis absichtlich gezeigt hat, fällt erst in Kris\' Auflösung', () => {
  assert.match(T.t0750.text, /ON PURPOSE/); for (const [id, t] of Object.entries(T)) if (id < 't0750' || /^[wfz]/.test(id)) assert.ok(!/on purpose|a trap|Klaus knew/i.test(t.text), id);
});
test('Texte: vollständig, englisch, The Root statt Sataniel, höchstens vier Zeilen; Klänge, Musik und Bilder gibt es', async () => {
  const listen = [...Object.values(K.ereignisse).flatMap(e => e.seiten.map(s => s.tun)), ...Object.values(K.gemeinsam).map(g => g.tun)].flat(), figuren = lies('js/figuren.js'), folge = lies('js/bilderfolge.js');
  for (const b of listen) if (b[0] === 'text') assert.ok(T[b[2]], b[2]); for (const [, id] of [...folge.matchAll(/'((?:t\d{4}|[io]_[a-z]+|[rsmg]e_\d))'/g)]) assert.ok(T[id], id);
  const glyphen = JSON.parse(fs.readFileSync(path.join(R, 'public/cardgen/glyphs.json'), 'utf8')).glyphs;
  for (const [id, t] of Object.entries(T).flatMap(([id, t]) => [[id, t], ...(t.mehr || []).map(m => [id, m])])) {
    assert.ok(!/Satan|Stefan|Bruder|Schwester|\\/.test(t.text), id); assert.ok(!t.wer || figuren.includes(`\n  ${t.wer}: {`), id); for (const c of t.text) assert.ok(c === ' ' || c === '♥' || glyphen[c], id + ' ' + c);
    const breit = (w) => [...w].reduce((s, c) => s + (glyphen[c] || { a: 800 }).a / 200, 0); let z = 1, l = 0; for (const w of t.text.replace(/\*/g, '').split(' ')) { if (l && l + 4 + breit(w) > (t.wer ? 444 : 532)) { z++; l = breit(w); } else l += (l ? 4 : 0) + breit(w); } assert.ok(z <= 4, id + ' ist zu lang');
  }
  const klaenge = json('klaenge/liste.json'), da = (p) => fs.existsSync(path.join(R, p)); for (const k of klaenge) assert.ok(da(`arcade/hour-of-the-beast/klaenge/${k}.ogg`), k);
  for (const b of listen) { if (b[0] === 11550) assert.ok(klaenge.includes(b[2]), b[2]); if (b[0] === 11510) assert.ok(da(`public/music/bgm_hotb_${b[2]}.ogg`), b[2]); if (b[0] === 11110 && !/^(IntroText|Blackscreen)/.test(b[2])) { assert.ok(da(`arcade/hour-of-the-beast/sprites/bild_${b[2]}.png`), b[2]); assert.ok(lies('js/bild.js').includes(`'${b[2]}'`), b[2]); } }
  for (const [, n] of folge.matchAll(/\[[\d.]+, '(\w+)', \.?\d/g)) assert.ok(klaenge.includes(n), n); for (const [, n] of folge.matchAll(/kulisse\(g, '(\w+)'\)/g)) assert.ok(da(`arcade/hour-of-the-beast/sprites/kulisse_${n}.png`) && lies('js/bild.js').includes(`'${n}'`), n); for (const [, n] of folge.matchAll(/ding\(g, '(\w+)'/g)) assert.ok(da(`arcade/hour-of-the-beast/sprites/ding_${n}.png`), n); for (const [k, z] of Object.entries(JSON.parse(lies('daten/texte.json')))) for (const y of [z, ...(z.mehr || [])]) if (y.mimik) assert.ok(y.wer && ['wuetend', 'traurig', 'genervt', 'froh'].includes(y.mimik), k); for (const m of ['hotb_stille', 'hotb_haunted', 'hotb_malice', 'hotb_showdown', 'baaliel']) assert.ok(da(`public/music/bgm_${m}.ogg`), m);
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

test('Hinweise der Durchsuchung: jeder Fund hat Text und Auslöser im Ablauf, kommt genau einmal und nie vor der Durchsuchung; das Testament liegt als Blatt vor', async () => {
  const { Rpg, FUNDE, SCHALTER } = await import(pathToFileURL(path.join(__dirname, '..', 'arcade/hour-of-the-beast/js/rpg.js')));
  const karte = json('daten/karte.json'), texte = json('daten/texte.json'), ablauf = JSON.stringify(karte);
  for (const [t, c] of Object.entries(FUNDE)) { assert.ok(texte[t] && ablauf.includes(`"${t}"`), t); assert.ok(texte[c] && texte[c].text.length <= 46, c); }
  assert.ok(Object.keys(texte).filter(k => k.startsWith('c_')).every(k => Object.values(FUNDE).includes(k)));
  const s = new Rpg(karte); s.ereignisse.length = 0; const funde = () => s.ereignisse.filter(e => e.art === 'fund').map(e => e.id);
  s.z.s[SCHALTER.intro] = false; s._fund('t0793'); assert.deepStrictEqual(funde(), []);
  s.z.s[SCHALTER.intro] = true; delete s.z.funde; s._fund('t0793'); s._fund('t0793'); s._fund('t0782'); s._fund('t0785'); assert.deepStrictEqual(funde(), ['c_handy', 'c_rollen']);
  for (const b of ['testament', 'ding_lupe']) assert.ok(fs.existsSync(path.join(S, `sprites/${b}.png`)), b);
});
