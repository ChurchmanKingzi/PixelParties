'use strict';
// Crestinas Vorrat im Client (Testrunde 8, 2.1.2027): ein Platz `handIndex` zählt in der Hand ODER im Vorrat. Wer ihn weiterreicht, muss die Herkunft `fromCreation` mitgeben — fehlt sie, schlägt der
// Server den Vorratsplatz in der Hand nach: nichts passiert, oder es wird eine andere Karte gespielt. Liest `public/*.jsx` mit Babel und meldet jede Stelle ohne Herkunft.
//   · Objekt mit `handIndex` (Sendung, Antwort auf eine Frage, gemerkte Auswahl)           → braucht `fromCreation`
//   · `setPlayDrag`/`setAbilityDrag`/`setHandDrag({ idx, cardName … })`                     → braucht `fromCreation`
//   · Aufruf mit `x.handIndex` oder `prev.idx` als Argument                                 → braucht `x.fromCreation` daneben
// Betrifft eine Stelle wirklich nur Handkarten, steht `nur Hand` als Kommentar in der Zeile.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('../scripts/vendor/babel.min.js');
const PUB = path.join(__dirname, '..', 'public');

const name = (k) => k?.name ?? k?.value;
const felder = (o) => o.properties.map(p => (p.type === 'SpreadElement' ? '…' : name(p.key)));

function verstoesse(quelle) {
  const zeilen = quelle.split('\n'), out = [];
  const melde = (n, was) => { const z = zeilen.slice(n.loc.start.line - 1, n.loc.end.line); if (!z.some(l => /nur Hand/.test(l))) out.push(`${n.loc.start.line}: ${was}`); };
  const ZIEH = new Set(['setPlayDrag', 'setAbilityDrag', 'setHandDrag']);
  B.transform(quelle, { ast: false, code: false, configFile: false, babelrc: false, parserOpts: { sourceType: 'script', plugins: ['jsx'] }, plugins: [() => ({ visitor: {
    ObjectExpression(p) { const f = felder(p.node); if (f.includes('handIndex') && !f.includes('fromCreation')) melde(p.node, 'Objekt mit handIndex ohne fromCreation'); },
    CallExpression(p) {
      if (p.node.callee.type !== 'Identifier') return;   // `Number.isInteger(d.handIndex)`, `map.set(h.handIndex, h)`
      const a = p.node.arguments, feld = (x, n) => x?.type === 'MemberExpression' && !x.computed && x.property.name === n && x.object.type === 'Identifier' ? x.object.name : null;
      if (ZIEH.has(p.node.callee.name) && a[0]?.type === 'ObjectExpression' && felder(a[0]).includes('idx') && !felder(a[0]).includes('fromCreation')) melde(a[0], `${p.node.callee.name} ohne fromCreation`);
      for (const x of a) {
        const von = feld(x, 'handIndex') ?? (feld(x, 'idx') === 'prev' ? 'prev' : null);
        if (von && !a.some(y => feld(y, 'fromCreation') === von)) melde(p.node, `${p.node.callee.name}(${von}.…) ohne ${von}.fromCreation`);
      }
    },
  } })] });
  return out;
}

test('Der Client gibt zu jedem Handplatz die Herkunft mit (Hand oder Crestinas Vorrat)', () => {
  const funde = [];
  for (const f of fs.readdirSync(PUB).filter(n => n.endsWith('.jsx') && n !== 'app.jsx')) {   // app.jsx: Altbestand, wird nicht geladen
    const q = fs.readFileSync(path.join(PUB, f), 'utf-8');
    if (/handIndex|DragStart|setPlayDrag/.test(q)) funde.push(...verstoesse(q).map(v => `public/${f}:${v}`));
  }
  assert.deepEqual(funde, [], 'fromCreation mitgeben (oder `nur Hand` in der Zeile begründen)');
});

test('Die Prüfung erkennt Sendungen, Ziehzustände und Aufrufe ohne Herkunft', () => {
  assert.equal(verstoesse("socket.emit('play_artifact', { cardName, handIndex: idx });").length, 1);
  assert.equal(verstoesse('setPlayDrag({ idx, cardName, isEquip: true });').length, 1);
  assert.equal(verstoesse('routeCrossSideSummon(pick.cardName, pick.handIndex, pick.card, ziel);').length, 1);
  assert.equal(verstoesse('route(prev.cardName, prev.idx, prev.card);').length, 1);
  assert.deepEqual(verstoesse("emit({ handIndex: 1 });   // nur Hand\nemit({ handIndex: i, fromCreation }); setPlayDrag({ idx, fromCreation }); route(p.handIndex, p.fromCreation);"), []);
});

test('Vorratskarten hängen am selben Griff wie Handkarten: Touch sagt das nachgeschobene mousedown ab', () => {
  const q = fs.readFileSync(path.join(PUB, 'app-board.jsx'), 'utf-8');
  for (const k of ['data-hand-idx={item.origIdx}', 'data-creation-idx={item.origIdx}']) assert.match(q.split('\n').find(z => z.includes(k)) || '', /data-touch-drag="1"/, k);
  assert.match(q, /e\.type === 'mousedown' && performance\.now\(\) - \(window\._ppTouchAt/);   // Tablet: `touchstart` lässt sich dort nicht immer absagen
});

test('Der Vorrat endet vor Sort, Shuffle und Gold', () => {
  const css = fs.readFileSync(path.join(PUB, 'style.css'), 'utf-8');
  assert.match(css.slice(css.indexOf('\n.game-hand-creation {')).split('}')[0], /margin-right: var\(--hand-zone\)/);
  assert.match(css, /\.creation-slot:last-child \{ flex-shrink: 0; \}/);
});
