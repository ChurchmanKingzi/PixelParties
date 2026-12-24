'use strict';
// Hilfsprozess zu `coh-1.test.js` (kein eigener Test): schwere Fehler aus Clash of Heroes in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;

const MA3 = x3('Magic Arts'), SU3 = x3('Support Magic'), DM3 = x3('Destruction Magic');
const NIEHT = 'Nieht, the Blitz Blade', INYA = 'Card Game Player Inya', ZI = 'Timeless King Zi', MM = 'Mass Multiplication', CHAOS = 'Chaos Magic', F3 = x3('Fighting');
const stapel = (g, p, n) => ({ hand: g.ps[p].hand.filter(c => c === n).length, ablage: g.ps[p].discardPile.filter(c => c === n).length, geloescht: g.ps[p].deletedPile.filter(c => c === n).length, brett: g.ps[p].supportZones.flat(2).filter(c => c === n).length + (g.ps[p].permanents || []).filter(x => x.name === n).length });
const nieht = async (bonus, hp = 900) => {
  const g = await game({ hand: ['Heavy Hit', bonus], heroes: [{ name: NIEHT, abil: [F3] }] }, { heroes: [{ hp }] }, { phase: 3 });
  g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' }); g.on(/Level 1 or lower Attack/, bonus, { kind: 'cardGallery' });
  await g.play(0, 'Heavy Hit'); return [stapel(g, 0, 'Heavy Hit'), stapel(g, 0, bonus)];
};
const chaos = async (deck, hero = {}) => {
  const g = await game({ hand: [CHAOS, BIRD, 'Cute Bird'], rawDeck: Array(12).fill(deck), heroes: [{ abil: [MA3, DM3], ...hero }] }, {}, { phase: 3 }); await g.play(0, CHAOS); return g;
};

const SZENEN = {
  // 1) Knight of Kings [B]: nichts darf das Deck verlassen → Zi ist nicht aktivierbar
  zi: async () => {
    const r = [];
    for (const zu of [false, true]) {
      const g = await game({ rawDeck: ['Quick Attack', 'Fire Bolts', 'Icebolt', 'Fireball', BIRD, BIRD, BIRD, BIRD], heroes: [{ name: ZI }] }, {}, { phase: 3 }); if (zu) g.e.pileOutAllowed = (pi, pile) => pile !== 'deck'; await g.settle();
      const ok = await g.heroFx(0, 0); r.push([ok, g.ps[0].mainDeck.length + g.ps[0].discardPile.length + g.ps[0].deletedPile.length]);
    }
    return r;
  },
  // 2) Nieht: die Bonus-Attack darf sich aufs Brett legen oder auf die Hand zurückkehren, ohne die erste Attack zu verlieren
  niehtAlliance: () => nieht('Alliance'), niehtCoolness: () => nieht('Divine Gift of Coolness'), niehtRocket: () => nieht('Rocket Fist', 200), niehtNormal: () => nieht('Attack'),
  // die laufende erste Attack selbst steht nicht zur Wahl, eine zweite Kopie schon
  niehtSelbst: async () => {
    const r = [];
    for (const hand of [['Heavy Hit'], ['Heavy Hit', 'Heavy Hit']]) {
      const g = await game({ hand, rawDeck: x3(BIRD).concat(x3(BIRD)), heroes: [{ name: NIEHT, abil: [F3] }] }, { heroes: [{ hp: 900 }] }, { phase: 3 }); g.on(/Heavy Hit/, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Heavy Hit'); r.push([zahl(g, /Immediately perform another/), stapel(g, 0, 'Heavy Hit').ablage, g.hp(1, 0)]);
    }
    return r;
  },
  // 3) Inya: der Buddy ersetzt die Ablage-Karte
  inyaMass: async () => {
    const g = await game({ hand: [MM, 'Quick Attack'], deck: ['Quick Attack'], heroes: [{ name: INYA, abil: [MA3, SU3] }] }, {}, { phase: 3 }); await g.play(0, MM); return [stapel(g, 0, MM), zahl(g, /Fantasy Buddy/)];
  },
  inyaChaos: async () => { const g = await chaos(BIRD, { name: INYA }); return [stapel(g, 0, CHAOS), zahl(g, /Fantasy Buddy/), g.ps[0].hand.length]; },
  // 4) Chaos Magic: wirkt sie einen Spell, der seinen Weg selbst nimmt, bleibt jede Karte genau einmal da
  chaosForbidden: async () => { const g = await chaos('Forbidden Zone'); return [stapel(g, 0, CHAOS), g.ps[0].deletedPile.length, g.hp(1, 0)]; },
  chaosBalance: async () => { const g = await chaos('Divine Gift of Balance'); return [stapel(g, 0, CHAOS), stapel(g, 0, 'Divine Gift of Balance').brett, g.ps[0].deletedPile.length]; },
  chaosNichts: async () => { const g = await chaos(BIRD); return [stapel(g, 0, CHAOS), g.ps[0].hand.length, g.ps[0].discardPile.length, g.ps[0].deletedPile.length]; },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
