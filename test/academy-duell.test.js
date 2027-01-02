'use strict';
// Duelle der Pixel Academy am echten Server (`academy-duell.spielweg.js`, eigener Prozess) und was die Kampagne damit macht: Funde aus Testrunde 8 (2.1.2027).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const vm = require('node:vm');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

const laeufe = new Promise((fertig) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'academy-duell.spielweg.js')], { env: { ...process.env }, timeout: 180000 });
  let aus = '', err = ''; p.stdout.on('data', d => { aus += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { const z = aus.split('\n').find(l => l.startsWith('ERGEBNIS ')); fertig(z ? JSON.parse(z.slice(9)) : { prozess: { fehler: `kein Ergebnis: ${err.slice(-1500)}` } }); });
});
const gleich = (name, k, soll) => test(name, async () => assert.deepEqual((await laeufe)[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', async () => {
  for (const [k, v] of Object.entries(await laeufe)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Buddy Decks mit Heroes im Main Deck (Felix, Wren, Branden) und Rafas Deck starten vollständig', 'decks', { felix: [null, 60], wren: [null, 60], branden: [null, 60], rafa: [null, 60] });
gleich('dieselben Deckregeln wie im Deck-Builder, mit Grund; ein gedraftetes Deck darf mehr Kopien haben', 'regeln', {
  fuenf: 'Your deck is not legal: At most 4 copies of "Fireball" (5/4).', gedraftet: null, zuviel: 'Your deck is not legal: Main deck needs exactly 60 cards (61/60).',
  token: 'Your deck is not legal: "Pollution Token" is a Token and cannot be in a deck.', held: 'Your deck is not legal: "Nicolas, the Hidden Alchemist" can only be one of your Starting Heroes once.',
  tausch: "Your opponent's deck is not legal: Need exactly 3 Heroes (2/3).", tauschOk: null });
const AUF = (ziel) => [1, ['d1', false, 'surrender', 1, ziel], true, 1, false];
gleich('Aufgeben endet wie ein reguläres Kampagnen-Duell: ein Ergebnis-Ereignis, keine CPU-Statistik', 'aufgeben', [[AUF(null), AUF(false), AUF(false)], 0]);
gleich('nach einer Trennung: lebt der Raum, kommt der Zustand noch einmal; sonst sagt es der Server', 'raumWeg', [[true, true], [false, false], [true, true], [true, true], [false, false], [false, false]]);
gleich('Skill-Test-Runde: nach einer Trennung in der Vorbereitung ist der Raum weg', 'skilltest', [true, false]);

// ── Brücke der Kampagne (academy/src/core/game-bridge.js) mit gestelltem Spielfenster: ein Duell, das nicht zustande kam, ist keine Niederlage ──
const { find } = require('../academy/tools/lib');
const SRC = path.join(__dirname, '..', 'academy', 'src');
/** `antworten`: je Anfrage das `duel_result`; `wahlen`: je Auswahl der Text, der gewählt wird; `probleme`: was die Deckprüfung nacheinander meldet. */
async function bruecke(step, { antworten, wahlen = [], probleme = [] }) {
  const hoerer = [], log = [], knoten = () => ({ hidden: false, innerHTML: '', textContent: '', className: '', appendChild() {}, append() {}, classList: { add() {}, remove() {}, toggle() {} } }), el = {};
  const win = { addEventListener: (t, f) => { if (t === 'message') hoerer.push(f); }, parent: { postMessage(m) {
    if (m.type === 'deck_edit') { log.push('Deckbau'); return setImmediate(() => antwort({ type: 'deck_closed' })); }
    if (m.type !== 'duel') return; log.push('Duell'); const a = antworten.shift(); setImmediate(() => antwort({ type: 'duel_result', ...a })); } } };
  const antwort = (m) => hoerer.forEach(f => f({ origin: 'x', data: { pp: 'academy', ...m } }));
  win.PPCards = { load: async () => {}, ensure() {}, decks: () => [], problems: () => probleme.shift() || [] };
  const ctx = vm.createContext({ window: win, location: { search: '?game=1', origin: 'x' }, URLSearchParams, document: { documentElement: knoten(), createElement: knoten }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console,
    setTimeout: () => 0, clearTimeout() {}, MUSIC: {}, curMusic: null, musicEl: null, startMusic() {}, toggleSound() {}, sfx() {}, audioOn: true, KEY: 'k', STORY: {}, W: { locations: {}, cast: {} }, DATA: { px: [] }, S: { v: 3, deck: { heroes: [], main: {}, potions: {} }, vars: {} }, io: {},
    $: (id) => (el[id] ||= knoten()), esc: String, met: () => true, aliasName: () => '', unlockAudio() {}, toast() {}, mutate() {}, curBg: null,
    say: async (o) => { log.push(o.text); }, choose: async (c) => { const t = wahlen.shift(), i = c.options.findIndex(o => o.text === t); log.push('> ' + t); assert.ok(i >= 0, `„${t}“ fehlt in ${c.options.map(o => o.text)}`); return i; } });
  vm.runInContext(fs.readFileSync(find(SRC, 'game-bridge.js'), 'utf8'), ctx);
  const won = await ctx.io.duel({ duel: 'd', opponent: 'nathan', ...step });
  return { won, log, error: ctx.io.duelError, reason: ctx.io.lastDuel?.reason ?? null };
}

test('abgelehntes Deck und verlorener Raum: das Duell wird noch einmal angeboten und erst dann gewertet', async () => {
  const r = await bruecke({}, { antworten: [{ won: false, error: 'busy' }, { won: false, error: 'connection lost', lost: true }, { won: true, turns: 4 }], wahlen: ['Try again.', 'Play it again.'] });
  assert.deepEqual(r, { won: true, error: null, reason: null, log: ['Duell', 'The duel could not start: busy', '> Try again.', 'Duell', 'The connection was lost, and the duel with it. It does not count.', '> Play it again.', 'Duell'] });
  const d = await bruecke({}, { antworten: [{ won: false, error: 'x' }, { won: true }], wahlen: ['Change the deck first.'] });
  assert.deepEqual([d.won, d.log], [true, ['Duell', 'The duel could not start: x', '> Change the deck first.', 'Deckbau', 'Duell']]);
});

test('verloren hat nur, wer ausdrücklich aufgibt; Szenen mit eigenem Zweig (checkDeck) werten es gar nicht', async () => {
  const auf = await bruecke({}, { antworten: [{ won: false, error: 'x' }], wahlen: ['Forfeit the duel.'] }); assert.deepEqual([auf.won, auf.error, auf.reason], [false, null, 'forfeit']);
  const tisch = await bruecke({ checkDeck: () => [] }, { antworten: [{ won: false, error: 'x' }], wahlen: ['Leave it for now.'] }); assert.deepEqual([tisch.won, tisch.error], [false, 'x']);
  const echt = await bruecke({}, { antworten: [{ won: false, turns: 3, reason: 'surrender' }] }); assert.deepEqual([echt.won, echt.error, echt.reason], [false, null, 'surrender']);
});

test('unfertiges Deck: nach dem Deckbau zurück zur Wahl statt gleich verloren', async () => {
  const r = await bruecke({}, { antworten: [{ won: true }], probleme: [['59/60.'], ['59/60.'], []], wahlen: ['Back to the deck builder.'] });
  assert.equal(r.won, true); assert.deepEqual(r.log.filter(x => /^Deckbau|^>|^Duell/.test(x)), ['Deckbau', '> Back to the deck builder.', 'Deckbau', 'Duell']);
});
