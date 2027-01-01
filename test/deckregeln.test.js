'use strict';
// Deckbau-Regeln (public/deck-rules.js, Client und Server): was ein Deck darf, alle mitgelieferten Decks, und am echten Server (`deckregeln.spielweg.js`, eigener Prozess):
// Start mit gespeichertem Deck und Seitendeck-Tausch. Funde der sechsten Testrunde (1.1.2027).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

const R = path.join(__dirname, '..');
const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
const Regeln = require('../public/deck-rules.js').create(() => DB);
const SLIME = 'Infinitely Reproducing Slime', S = ['Gon, the Frostbringer', 'Ida, the Adept of Destruction', 'Lord Mithuru, the Rotten Mastermind'];
const n = (x, k) => Array(k).fill(x);
const deck = (team, main = [], potion = [], side = []) => ({ heroes: team.map(hero => ({ hero })), mainDeck: [...main, ...n(SLIME, Math.max(0, 60 - main.length))], potionDeck: potion, sideDeck: side });

test('unerlaubte Startheroes und Karten machen ein Deck illegal', () => {
  assert.deepEqual(Regeln.isDeckLegal(deck(S)), { legal: true, reasons: [] });
  const schlecht = {
    aufgestiegen: [deck(['Beato, the Eternal Butterfly', S[1], S[2]]), /Ascended Hero/], nichtStart: [deck(['Quetzahuitl, Receiver of Sacrifices', S[1], S[2]]), /cannot be one of your Starting Heroes/],
    keinHero: [deck(['Fireball', S[1], S[2]]), /not a Hero/], dreimal: [deck(n(S[0], 3)), /only be one of your Starting Heroes once/],
    alice: [deck(['Alice, the Puppeteer Girl', 'Alice, the Transfer Student', S[2]]), /same team/], token: [deck(S, ['Pollution Token']), /Token/], tokenSide: [deck(S, [], [], ['Pollution Token']), /Token/],
    unbekannt: [deck(S, ['Gibt es nicht']), /Unknown card/], zhigao: [deck(['Zhigao, the Heavenly Emperor', S[1], S[2]]), /only bring 1 other Hero/], side: [deck(S, [], [], n('Fighting', 16)), /Side Deck/],
    mainHeroes: [deck(S, n('Tri Ad, the Puppet Mistress', 5)), /At most 4 copies/],
  };
  for (const [k, [d, grund]] of Object.entries(schlecht)) { const r = Regeln.isDeckLegal(d); assert.equal(r.legal, false, k); assert.match(r.reasons.join(' | '), grund, k); }
  for (const d of [deck(n('Peter Röll, the Protagonist', 3)), deck(['Zhigao, the Heavenly Emperor', S[1]]), deck(S, ['Tri Ad, the Puppet Mistress', 'Beato, the Eternal Butterfly']), deck(['Alice, the Puppeteer Girl', S[1], S[2]])]) assert.deepEqual(Regeln.isDeckLegal(d).reasons, []);
});

test('Import: Unfertiges geht, Verbotenes nicht; ein Cube nimmt nur Karten fürs Main Deck', () => {
  const halb = { heroes: [{ hero: S[0] }, { hero: null }, { hero: null }], mainDeck: n('Fireball', 4), potionDeck: ['Poison Vial'], sideDeck: [] };
  assert.equal(Regeln.isDeckLegal(halb).legal, false); assert.deepEqual(Regeln.importProblems(halb), []);
  for (const d of [deck(['Beato, the Eternal Butterfly']), deck(n(S[0], 2)), deck(S, n('Fireball', 5)), deck(S, ['Pollution Token']), deck(S, [], ['Fireball'])]) assert.ok(Regeln.importProblems(d).length > 0);
  const cube = (main) => ({ mode: 'cube', heroes: [{ hero: null }], mainDeck: main, potionDeck: [], sideDeck: [] });
  assert.deepEqual(Regeln.importProblems(cube(['Fireball', 'Performance', S[0]])), []); assert.ok(Regeln.importProblems(cube(['Fighting'])).length > 0);
});

test('alle mitgelieferten Decks sind spielbar', () => {
  const lies = (datei) => {
    const d = { heroes: [], mainDeck: [], potionDeck: [], sideDeck: [] }; let z = null;
    for (const roh of fs.readFileSync(datei, 'utf8').split(/\r?\n/).slice(1)) {
      const l = roh.trim(), kopf = /^== (HEROES|MAIN DECK|POTION DECK|SIDE DECK) ==$/.exec(l);
      if (kopf) { z = kopf[1]; continue; }
      if (!z || !l || l === '(empty)') continue;
      if (z === 'HEROES') { d.heroes.push({ hero: l }); continue; }
      const m = /^(\d+)x\s+(.+)$/.exec(l); if (m) d[z === 'MAIN DECK' ? 'mainDeck' : z === 'POTION DECK' ? 'potionDeck' : 'sideDeck'].push(...n(m[2].trim(), +m[1]));
    }
    return d;
  };
  const schlecht = []; let gelesen = 0;
  const lauf = (ordner) => { for (const e of fs.readdirSync(path.join(R, ordner), { withFileTypes: true })) { const p = ordner + '/' + e.name; if (e.isDirectory()) lauf(p); else if (e.name.endsWith('.txt') && fs.readFileSync(path.join(R, p), 'utf8').includes('PIXEL PARTIES DECK')) { gelesen++; const r = Regeln.isDeckLegal(lies(path.join(R, p))); if (!r.legal) schlecht.push(p + ': ' + r.reasons.join('; ')); } } };
  for (const o of ['data/SampleDecks', 'public/campaign/decks', 'academy/data/decks']) lauf(o);
  assert.ok(gelesen > 300, `nur ${gelesen} Decks gelesen`);
  // Rafas Gegnerdeck (Nicolas, 19 Potions) ist seit jeher keins für Spieler; die Kampagne prüft ihre Decks selbst (`campaignDeckLegal`)
  assert.deepEqual(schlecht, ['public/campaign/decks/academy_rafa.txt: Combined Potions in Main + Potion Deck cannot exceed 15 (19/15)']);
});

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'deckregeln.spielweg.js')], { env: { ...process.env }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));
const DOPPELT = (h) => `"${h}" can only be one of your Starting Heroes once`, KLINGE = 'At most 4 copies of "Fireball" (5/4)', KLEIN = 'Main deck needs exactly 60 cards (59/60)';

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Ranked/Unranked: ein unerlaubtes gespeichertes Deck startet keine Partie, der Grund steht dabei; berichtigt geht es im selben Raum los', 'start', [
  [false, `X's deck is not legal: "Beato, the Eternal Butterfly" is an Ascended Hero and cannot be one of your Starting Heroes; ${DOPPELT('Beato, the Eternal Butterfly')}; "Quetzahuitl, Receiver of Sacrifices" cannot be one of your Starting Heroes`],
  [false, `X's deck is not legal: ${DOPPELT(S[0])}`], [false, `X's deck is not legal: ${KLINGE}`], [false, `X's deck is not legal: ${KLINGE}`],
  [false, 'X\'s deck is not legal: "Pollution Token" is a Token and cannot be in a deck'], [false, true]]);
gleich('Starting Abilities kommen von der Karte, nicht aus dem gespeicherten Deck', 'abilities', [true, true]);
gleich('CPU-Duell: unerlaubtes Deck abgelehnt, ein gedraftetes darf mehr Kopien haben', 'cpu', [`Your deck is not legal: ${DOPPELT(S[0])}`, true]);
gleich('Seitendeck: derselbe Hero zweimal nur als Zwischenschritt', 'held', [[DOPPELT('Zamorin, the Spice Rajah')], `This deck is not legal: ${DOPPELT('Zamorin, the Spice Rajah')}`, false, ['Zamorin, the Spice Rajah', 'Zamorin, the Spice Rajah', S[2]], [], 'fertig']);
gleich('Seitendeck: Zhigao ändert die Heldenzahl und lässt sich nicht tauschen', 'zhigao', ['With Zhigao, the Heavenly Emperor you may only bring 1 other starting Hero, so he cannot be swapped in or out.', 'fertig']);
gleich('Seitendeck: The Sacred Blade geht erst mit der fünften Kopie hinaus', 'klinge', [[KLINGE], `This deck is not legal: ${KLINGE}`, [], 'fertig']);
gleich('Seitendeck: die Deckgröße stimmt beim Bestätigen', 'groesse', [[KLEIN], `This deck is not legal: ${KLEIN}`, [], 'fertig']);
gleich('Seitendeck: Heroes fürs Main Deck gehen hinein und hinaus', 'mainhero', [[], 'Tri Ad, the Puppet Mistress', [], 'Quetzahuitl, Receiver of Sacrifices', [], 'fertig']);
gleich('mitten im Satz wechselt niemand das Deck', 'deckwechsel', [true, true]);
