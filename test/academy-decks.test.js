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

// Kopiengrenzen (Spielgestalter 25.12.2026): 4 je Karte, 2 je Potion, Abilities frei; Sonderregeln im Kartentext („up to 8 copies", „any number"), Schachfiguren zählen [B] und [W] zusammen,
// The Sacred Jewel/Blade und Cecilia erlauben 5. Gilt für ALLE Listen (academy/data/decks/** und die Bibel), auch die gedrafteten.
test('Academy-Decks: Kopiengrenzen und Deckgrößen', () => {
  const DB = {}; for (const c of require('../data/cards.json')) DB[c.name] = c;
  const fam = (n) => n.replace(/ \[[WB]\]$/, '');
  const pruefe = (id, heroes, main, pot) => {
    const zahl = {}, art = {}, e = [];
    for (const [n, k] of [...main, ...pot]) { const c = DB[n]; if (!c) { e.push('unbekannt: ' + n); continue; } zahl[fam(n)] = (zahl[fam(n)] || 0) + k; art[fam(n)] = c; }
    for (const [n, k] of Object.entries(zahl)) {
      const c = art[n], t = c.cardType, frei = /your deck may contain (?:up to (\d+) copies|any number)/i.exec(c.effect || '');
      const fuenf = (t === 'Artifact' && zahl['The Sacred Jewel'] >= 4) || (/^(Attack|Spell|Creature)$/.test(t) && zahl['The Sacred Blade'] >= 4) || (/^(Attack|Spell|Artifact)$/.test(t) && heroes.includes('Cecilia, the Harrowing Crusader'));
      const max = t === 'Ability' ? Infinity : frei ? (frei[1] ? +frei[1] : Infinity) : t === 'Potion' ? 2 : fuenf ? 5 : 4;
      if (k > max) e.push(n + ' ' + k + ' von ' + max);
    }
    const m = main.reduce((a, [, k]) => a + k, 0), p = pot.reduce((a, [, k]) => a + k, 0);
    if (m !== 60 && !(zahl['The Sacred Mirror'] >= 4 && m > 60 && m <= 80)) e.push('Main Deck ' + m);
    if (p !== 0 && (p < 5 || p > 15)) e.push('Potion Deck ' + p);
    return e.length ? [id + ': ' + e.join(', ')] : [];
  };
  const bad = [];
  for (const f of fs.readdirSync(OUT).filter(f => /^academy_.*\.txt$/.test(f))) {
    let sec = ''; const h = [], m = [], p = [];
    for (const raw of fs.readFileSync(path.join(OUT, f), 'utf8').split('\n')) { const l = raw.trim(); if (l.startsWith('== ')) { sec = l; continue; }
      const x = /^(\d+)x\s+(.+)$/.exec(l); if (sec === '== HEROES ==' && l) h.push(l); if (x && sec === '== MAIN DECK ==') m.push([x[2], +x[1]]); if (x && sec === '== POTION DECK ==') p.push([x[2], +x[1]]); }
    bad.push(...pruefe(f, h, m, p));
  }
  for (const [id, d] of Object.entries(JSON.parse(fs.readFileSync(path.join(A, 'pa-data.json'), 'utf8')).decks.DECKS)) bad.push(...pruefe('Bibel ' + id, d.heroes, d.main.map(([k, n]) => [n, k]), (d.potions || []).map(([k, n]) => [n, k])));
  assert.deepEqual(bad, []);
});

// Decks, die Rowan in Szenen leiht oder bekommt (`deckOverride`: Swap Night, Decktausch-Quests, Rallye): der Server prüft sie nach public/deck-rules.js wie jedes eigene Deck.
test('Academy-Decks: jedes Leihdeck einer Szene ist nach den Regeln des Deck-Builders spielbar', () => {
  const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c])), Regeln = require('../public/deck-rules.js').create(() => DB);
  const liste = (z) => Object.entries(z || {}).flatMap(([n, k]) => Array(k).fill(n)), gesehen = new Set(), bad = []; let n = 0;
  const lauf = (o) => {
    if (!o || typeof o !== 'object' || gesehen.has(o)) return; gesehen.add(o);
    if (Array.isArray(o.heroes) && o.main && typeof o.main === 'object' && !Array.isArray(o.main)) { n++; const g = Regeln.deckProblems({ heroes: o.heroes.map(hero => ({ hero })), mainDeck: liste(o.main), potionDeck: liste(o.potions), sideDeck: [] }).all; if (g.length) bad.push(o.name + ': ' + g.join('; ')); }
    for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch (e) { continue; } lauf(v); }
  };
  lauf(load(path.join(A, 'src')));
  assert.ok(n >= 7, `nur ${n} Leihdecks gefunden`); assert.deepEqual(bad, []);
});
