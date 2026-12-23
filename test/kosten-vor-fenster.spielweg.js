'use strict';
// Hilfsprozess zu `kosten-vor-fenster.test.js` (kein eigener Test): „X abwerfen/heilen/löschen, um diese Creature als Zusatzaktion zu beschwören" gegen Off Duty, in echten Partien.
// Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), KF = x3('Fighting'), BIRD = 'Bird';
const GIFT = { poisoned: { stacks: 1, appliedTurn: 1, appliedBy: 1 } }, BRAND = { burned: { appliedTurn: 1, appliedBy: 1, permanent: true } };
const ab = (...n) => (g) => n.every(k => g.ps[0].discardPile.includes(k));
const drei = [{ sur: 'Booby Trap' }, { sur: 'Booby Trap' }, { sur: 'Booby Trap' }];
const ueber = (n) => (g) => g.ps[0].discardPile.filter(c => c === 'Booby Trap').length === n;
/** Karte → [Aufbau der eigenen Seite, „Preis bezahlt?"] */
const KARTEN = {
  'Archer': [{ hand: ['Bomb Arrow'] }, ab('Bomb Arrow')],
  'Big Gwen Guard': [{ hand: ['Embodiment of Aeterna'] }, ab('Embodiment of Aeterna')],
  'Candlestick Squire': [{ heroes: [{ abil: [SM], st: BRAND }, { abil: [SM] }] }, (g) => !g.ps[0].heroes[0].statuses?.burned],
  'Doctor Fester': [{ heroes: [{ abil: [SM, KF] }, { abil: [SM] }] }, (g) => !!g.ps[0].heroes[0].statuses?.bleeding],
  'Mountain Boars': [{ area: 'Jungle Moat' }, (g) => g.ps[0].deletedPile.includes('Jungle Moat')],
  'Pet Snake': [{ heroes: [{ abil: [SM], st: GIFT }, { abil: [SM] }] }, (g) => !g.ps[0].heroes[0].statuses?.poisoned],
  'Potion Juggler': [{ hand: ['Elixir of Rage'] }, (g) => g.ps[0].deletedPile.includes('Elixir of Rage')],
  'Sky Archeologist': [{ hand: ['Legendary Sword of a Barbarian King'] }, ab('Legendary Sword of a Barbarian King')],
  'Slave Trader': [{ hand: ['Cannon Tower'] }, ab('Cannon Tower')],
  'Super Fan': [{ hand: ['Fighting', 'Magic Arts'] }, ab('Fighting', 'Magic Arts')],
  'Waitress': [{ heroes: [{ abil: [SM], st: GIFT }, { abil: [SM] }] }, (g) => !g.ps[0].heroes[0].statuses?.poisoned],
  'Brain Spider': [{ heroes: drei.map(h => ({ ...h, abil: [SM] })) }, ueber(1)],
  'Diamond Spider': [{ heroes: drei.map(h => ({ ...h, abil: [SM] })) }, ueber(2)],
  'Box Spider': [{ heroes: drei.map(h => ({ ...h, abil: [SM] })) }, ueber(3)],
  'Crimson Skull Spider': [{ heroes: drei.map(h => ({ ...h, abil: [SM] })) }, ueber(3)],
  'Spirit of the Shattered Trident': [{ heroes: [{ abil: [SM], sup: ['', 'Shattered Trident, Treasure of the Deepsea'] }, { abil: [SM] }] }, (g) => g.ps[0].deletedPile.includes('Shattered Trident, Treasure of the Deepsea')],
};
/** Alles beantworten: „Special" wählen (oder ablehnen), Kosten zahlen, Off Duty auslösen, keine Ersatzaktion. */
const antworten = (g, name, special) => {
  g.on(/perform a different/, { cancelled: true }, { always: true });
  g.on(/Off Duty/, 'yes', { p: 1, always: true });
  g.on(/./, (ep) => {
    if (ep.type === 'confirm') return special ? 'yes' : { confirmed: false, cancelled: true };
    if (ep.type === 'optionPicker') return { optionId: special ? 'special' : 'normal' };
    if (ep.type === 'pickSurprise') return { selectedSurprises: ep.surprises.slice(0, ep.selectCount) };
    if (ep.type === 'handPick') return { selectedCards: ep.eligibleIndices.slice(0, ep.minSelect || 1).map(i => ({ handIndex: i, cardName: g.ps[0].hand[i] })) };
    if (ep.type === 'forceDiscardCancellable') return { handIndex: ep.eligibleIndices[0], cardName: g.ps[0].hand[ep.eligibleIndices[0]] };
    if (ep.type === 'zonePick') return ep.zones[ep.zones.length - 1];   // Waitress, Candlestick Squire: letzter Hero (nicht der gewählte Platz)
    if (ep.type === 'cardGallery') return { cardName: ep.cards[0].name, source: ep.cards[0].source };
    if (ep.validTargets) return [ep.validTargets[0].id];
    return undefined;
  }, { p: 0, always: true });
};

const SZENEN = {
  // je Karte: [Main Phase negiert, Action Phase „Special" negiert, Action Phase „Normal" negiert, Action Phase „Special" gelandet] → [Preis bezahlt, auf dem Brett, im Deck, Ersatzaktionen, Hauptaktion verbraucht]
  alle: async () => {
    const r = {};
    for (const [name, [seite, bezahlt]] of Object.entries(KARTEN)) {
      r[name] = [];
      for (const [phase, off, special] of [[2, 1, 1], [3, 1, 1], [3, 1, 0], [3, 0, 1]]) {
        const g = await game({ heroes: [{ abil: [SM] }, { abil: [SM] }], ...seite, hand: [name, ...(seite.hand || [])] }, { hand: off ? ['Off Duty'] : [], heroes: [{ abil: [DE] }] }, { phase });
        antworten(g, name, special); await g.play(0, name, { hero: 0 });
        r[name].push([bezahlt(g), g.ps[0].supportZones.flat(2).includes(name), g.ps[0].mainDeck.includes(name), g.find(/perform a different/).length, g.gs.currentPhase !== phase].map(Number).join(''));
      }
      r[name] = r[name].join(' ');
    }
    return r;
  },
  // Abbruch der Kostenwahl: nichts bezahlt, die Karte bleibt auf der Hand, der Gegner wird nicht gefragt
  abbruch: async () => {
    const r = {};
    for (const name of ['Archer', 'Pet Snake', 'Waitress', 'Super Fan', 'Brain Spider']) {
      const [seite, bezahlt] = KARTEN[name];
      const g = await game({ heroes: [{ abil: [SM] }], ...seite, hand: [name, ...(seite.hand || [])] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 2 });
      g.on(/./, { cancelled: true }, { p: 0, always: true }); await g.play(0, name, { hero: 0 });
      r[name] = [bezahlt(g), g.ps[0].hand.includes(name), g.find(/Off Duty/).length];
    }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
