'use strict';
// Hilfsprozess zu `abschluss-n21.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Chaos Magic: auch ein Spell, den ein Effekt wirken ließ (Folgezauber von Victory Phoenix Cannon), gilt als aufgelöst und wird nicht noch einmal angenommen
  chaosGemerkt: async () => {
    const r = [];
    for (const vpc of [1, 0]) {
      const S = 'Magic Arrows', V = 'Victory Phoenix Cannon', g = await game({ hand: vpc ? [V, S, 'Chaos Magic'] : [S, 'Chaos Magic'], rawDeck: Array(9).fill(S), heroes: [{ abil: [DM] }, { abil: [['Destruction Magic']] }] }, {}, { phase: 3 });
      g.on(/Victory/, S, { kind: 'cardGallery' }); await g.play(0, vpc ? V : S, { hero: 0 }); await g.end(); await g.end(); await g.phase(3);
      const x = g.ps[0].deletedPile.length; await g.play(0, 'Chaos Magic', { hero: 1 }); r.push(g.ps[0].deletedPile.length - x);
    }
    return r;
  },
  // Chaos Magic und der Spell, zu dem sie wird, sind EIN Spell: Arthor und Santa Klaus lösen einmal aus, Tarleinn und Taio fragen einmal, Clone kopiert den gefundenen Spell, Cheering Rabbit verstärkt ihn
  chaosEinSpell: async () => {
    const r = [], S = 'Burning Finger', C = 'Chaos Magic';
    const spiel = async (held, x = {}, regeln = () => {}) => {
      const g = await game({ hand: [C, ...Array(5).fill(BIRD), 'Quick Attack'], rawDeck: ['Quick Attack', ...Array(6).fill(S)], heroes: [{ name: held, abil: [DM, ['Support Magic']], ...x }] }, { hand: ['Heal', 'Cure', 'Beer'] }, { phase: 3 });
      g.on(/^Burning/, 'hero-1-0', { kind: 'target' }); regeln(g); await g.play(0, C, { hero: 0 }); return g;
    };
    let g = await spiel('Arthor, the King of Blackport'); r.push(g.ps[1].discardPile.length);
    g = await spiel('Santa Klaus'); r.push(g.ps[1].hand.length);
    g = await spiel('Tarleinn the Traveler', { hp: 100 }, (g) => g.on(/Tarleinn/, null, { always: true })); r.push(zahl(g, /Tarleinn/));
    g = await spiel("Taio, Absorber of the Mountain's Heart", { abil: [DM, ['Fighting']] }, (g) => g.on(/Taio/, null, { always: true })); r.push(zahl(g, /Taio/));
    g = await spiel('Gon, the Frostbringer', { sup: ['Clone'] }); r.push([g.hp(1, 0), g.ps[0].deletedPile.length]);
    g = await spiel('Gon, the Frostbringer', { sup: ['Cheering Rabbit'] }); r.push(g.hp(1, 0));
    return r;
  },
  // Ist bei einer Mehrfachwahl nur 1 Ziel erlaubt (Ida, zweiter Treffer von Bartas), sagt die Frage das auch; der Knopf nennt den Schaden je Ziel
  einZielText: async () => {
    const r = [];
    for (const [S, held] of [['Explosion', 'Ida, the Adept of Destruction'], ['Explosion', 'Gon, the Frostbringer'], ['Dance of the Flame Pillars', 'Gon, the Frostbringer'], ['Dance of the Flame Pillars', 'Ida, the Adept of Destruction']]) {
      const g = await game({ hand: [S], discard: ['Fireball', 'Burning Finger'], heroes: [{ name: held, abil: [DM] }] }, {}, { phase: 3 });
      g.on(new RegExp('^' + S), (pt) => { r.push([pt.config.maxTotal, pt.config.description, pt.config.confirmLabel]); return null; }, { kind: 'target' }); await g.play(0, S, { hero: 0 });
    }
    return r;
  },
  // Alice zählt als Spell der Stufe ihres Destruction-Magic-Levels: Tarleinn heilt mit Level 3 um 150, mit Level 2 um 80
  aliceStufe: async () => {
    const r = [];
    for (const n of [3, 2]) { const g = await game({ heroes: [{ name: 'Alice, the Puppeteer Girl', hp: 100, abil: [Array(n).fill('Destruction Magic'), ['Support Magic']], sup: [BIRD] }, { name: 'Tarleinn the Traveler' }] }, {}, { phase: 2 }); g.on(/Tarleinn/, 'hero-0-0', { kind: 'target' }); await g.heroFx(0, 0); r.push(g.hp(0, 0)); }
    return r;
  },
  // Dichotomy halbiert auch einen Treffer, den Tempeste schon auf 0 gesenkt hätte (ihr Abzug gilt nicht zusätzlich); ein Bonus und Shrinks Verdopplung zählen unabhängig davon, wer zuerst lauscht
  dichotomyTempeste: async () => {
    const r = [], BR = { burned: { permanent: true, appliedBy: 1, appliedTurn: 3 } }, TE = 'Tempeste, the Weather Fairy';
    for (const S of ['Burning Finger', 'Magic Hammer']) { const g = await game({ hand: [S], heroes: [{ abil: [S === 'Magic Hammer' ? DM : ['Destruction Magic']] }] }, { heroes: [{ st: BR, sup: ['Dichotomy of Luna and Tempeste'] }, { name: TE }] }, { phase: 3 }); g.on(new RegExp(S), 'hero-1-0', { kind: 'target' }); await g.play(0, S, { hero: 0 }); r.push(400 - g.hp(1, 0)); }
    const g = await game({ hand: ['Core Explosion'], heroes: [{ abil: [['Destruction Magic']], sup: ['Field Cannon', 'Cheering Rabbit'] }] }, { hand: ['Magic Hammer'], heroes: [{ name: TE, abil: [DM] }] }, { active: 1, phase: 3 });
    g.on(/Hammer/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Magic Hammer', { hero: 0 }); r.push(400 - g.hp(1, 1));   // 90 + 50 − 100
    const s = await game({ hand: ['Quick Attack'], heroes: [{ atk: 100, abil: [['Fighting']] }] }, { heroes: [{ name: TE }, { sup: ['Shrink'], st: { shrunk: { permanent: true, appliedBy: 0, appliedTurn: 3 } } }] }, { phase: 3 });
    s.on(/Quick/, 'hero-1-1', { kind: 'target' }); await s.play(0, 'Quick Attack', { hero: 0 }); r.push(400 - s.hp(1, 1));   // 100 × 2 − 100
    return r;
  },
  // Rocket Sneeze: nach der ersten Kopie darf beim nächsten Ziel derselben Karte die zweite gespielt werden; ein Nein gilt für die ganze Karte
  sneezeZweiKopien: async () => {
    const r = [];
    for (const nein of [0, 1]) { const g = await game({ hand: ['Rocket Sneeze', 'Rocket Sneeze', 'Magic Arrows'], heroes: [{ abil: [['Destruction Magic']] }] }, {}, { phase: 3 }); g.on(/^Magic/, ['hero-1-0', 'hero-1-1', 'hero-1-2'], { kind: 'target' }); if (nein) g.on(/Rocket/, null, { always: true }); await g.play(0, 'Magic Arrows', { hero: 0 }); r.push([zahl(g, /Rocket Sneeze/), [0, 1, 2].map(h => g.hp(1, h))]); }
    return r;
  },
  // Explosion Toss antwortet auch, wenn der Gegner die besiegte Creature mit Hunting in seine Support Zone holt
  huntingToss: async () => {
    const g = await game({ hand: ['Explosion Toss'], heroes: [{ abil: [['Destruction Magic']], sup: ['Haressassin'] }] }, { hand: ['Quick Attack'], heroes: [{ atk: 100, abil: [['Fighting'], ['Hunting', 'Hunting']] }] }, { active: 1, phase: 3 });
    g.on(/Quick/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); return [zahl(g, /Explosion Toss/), g.sup(1)[0], g.hp(1, 0), g.ps[0].discardPile];
  },
  // Der Rückstoß von Fireshield auf eine angreifende Creature ist negierbar wie der von Firewall (Divine Gift of the Guardian)
  fireshieldNegierbar: async () => {
    const g = await game({ hand: ['Fireshield'], heroes: [{ abil: [DM] }] }, { hand: ['Divine Gift of the Guardian'], heroes: [{ abil: [Array(3).fill('Summoning Magic')], sup: ['Haressassin'] }] }, { active: 1, phase: 2 });
    g.on(/Haress/, 'hero-0-0', { kind: 'target' }); await g.creature(1, 0, 0); return [g.hp(0, 0), g.sup(1)[0], g.ps[1].discardPile];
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
