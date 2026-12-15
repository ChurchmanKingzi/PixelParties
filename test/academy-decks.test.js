'use strict';
// Decks der Pixel Academy: EINE Quelle je Deck, alles Ausgelieferte stimmt damit überein.
//   • academy/data/decks/**/<id>.txt (figures/, magnus/, draft/, rally/, singleton/) → public/campaign/decks/academy_<id>.txt
//   • academy/data/duel-lines.json → public/campaign/decks/academy-lines.json
//   • Kartenprofile fürs Karten-Schenken (CG_DECKS in 49-card-gifts.js, STORY.cardGift.addDeck in den Stadt-Dateien) passen zur
//     ausgelieferten Deckdatei der Figur: gleiche Heroes und Potions, jede Deckkarte im Profil (Main oder Ability), keine fremde Karte.
// Schreiben: python3 academy/tools/decks.py academy/pa-data.json .   (läuft in der Kette vor build-game.js)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { load } = require('../academy/tools/lib');

const ROOT = path.join(__dirname, '..'), A = path.join(ROOT, 'academy'), OUT = path.join(ROOT, 'public', 'campaign', 'decks');
const FIX = 'python3 academy/tools/decks.py academy/pa-data.json .';
const parse = (t) => { let sec = ''; const h = [], m = new Set(), p = new Set();
  for (const raw of t.split('\n')) { const l = raw.trim(); if (l.startsWith('== ')) { sec = l; continue; }
    const x = /^(\d+)x\s+(.+)$/.exec(l); if (sec === '== HEROES ==' && l) h.push(l);
    if (x && sec === '== MAIN DECK ==') m.add(x[2]); if (x && sec === '== POTION DECK ==') p.add(x[2]); }
  return { h, m, p }; };

test('Academy-Decks: jede Deckliste aus academy/data/decks ist ausgeliefert, Namen eindeutig', () => {
  const seen = {}, walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const L = walk(path.join(A, 'data', 'decks')).filter(f => f.endsWith('.txt'));
  assert.ok(L.length > 50, 'zu wenige Decklisten gefunden');
  for (const f of L) {
    const id = path.basename(f, '.txt');
    assert.ok(!seen[id], 'Deckname doppelt: ' + seen[id] + ' und ' + f); seen[id] = f;
    const o = path.join(OUT, 'academy_' + id + '.txt');
    assert.ok(fs.existsSync(o), 'nicht ausgeliefert: ' + path.relative(ROOT, f) + ' → ' + FIX);
    assert.equal(fs.readFileSync(o, 'utf8'), fs.readFileSync(f, 'utf8'), 'veraltet: academy_' + id + '.txt → ' + FIX);
  }
});

test('Academy-Decks: Duell-Sprüche ausgeliefert (academy-lines.json = academy/data/duel-lines.json)', () => {
  assert.equal(fs.readFileSync(path.join(OUT, 'academy-lines.json'), 'utf8'), fs.readFileSync(path.join(A, 'data', 'duel-lines.json'), 'utf8'),
    'academy-lines.json veraltet (nie in public/ ändern) → ' + FIX);
});

test('Academy-Decks: Kartenprofile zum Karten-Schenken passen zu den Deckdateien', () => {
  const STORY = load(path.join(A, 'src')), CG = STORY.cardGift;
  const bible = JSON.parse(fs.readFileSync(path.join(A, 'pa-data.json'), 'utf8')), CAST = bible.cast.CAST;
  const bad = [];
  for (const [id, d] of Object.entries(CG.decks)) {
    const f = path.join(OUT, 'academy_' + id + '.txt'), nm = (a) => (a || []).map(CG.cardName);
    if (!fs.existsSync(f)) { if (!(CAST[id] && CAST[id].nodeck)) bad.push(id + ': Kartenprofil, aber keine Deckdatei (und kein „nodeck“ in der Bibel)'); continue; }
    const x = parse(fs.readFileSync(f, 'utf8')), H = nm(d.h), M = new Set(nm(d.m)), AB = new Set(nm(d.a)), P = new Set(nm(d.p));
    const diff = (a, b) => [...a].filter(c => !b.has(c));
    const e = [];
    if (diff(H, new Set(x.h)).length || diff(x.h, new Set(H)).length) e.push('Heroes ' + H.join('/') + ' ≠ ' + x.h.join('/'));
    if (diff(M, x.m).length) e.push('nicht im Deck: ' + diff(M, x.m).join(', '));
    const fehlt = [...x.m].filter(c => !M.has(c) && !AB.has(c)); if (fehlt.length) e.push('fehlt im Profil: ' + fehlt.join(', '));
    if (diff(P, x.p).length || diff(x.p, P).length) e.push('Potions ' + [...P].join('/') + ' ≠ ' + [...x.p].join('/'));
    if (e.length) bad.push(id + ': ' + e.join('; '));
  }
  assert.deepEqual(bad, []);
});
