'use strict';
// Hilfsprozess zu `abschluss-mu.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Vampire on Fire gegen Sculpture Theft: die gestohlene Creature kommt vom Brett (Hinzufügen) und liegt danach im Gelöscht-Stapel ihres BESITZERS; Charme nimmt aus der Hand (kein Hinzufügen, 17.12.), dort öffnet sich nichts
  diebstahlGeloescht: async () => {
    const r = {}, V = 'Vampire on Fire', abil = [['Decay Magic', 'Decay Magic', 'Decay Magic'], MA, DE];
    let g = await game({ hand: ['Bird', V], heroes: [{ abil, sup: ['Rocky Slime'] }] }, { gold: 60, hand: ['Snow Cannon', 'Sculpture Theft'], heroes: [{ abil: [MA] }] }, { active: 1, phase: 2 });
    g.on(/Vampire on Fire/, 'yes', { always: true }); g.on(/./, ['equip-0-0-0'], { kind: 'target', p: 1, always: true });
    await g.play(1, 'Snow Cannon'); r.sculpture = [g.ps[0].deletedPile, g.ps[1].deletedPile, g.ps[1].hand.includes('Rocky Slime'), g.sup(0)[0][0], g.ps[0].discardPile, errs.length];
    g = await game({ hand: ['Bird', V], heroes: [{ abil }] }, { heroes: [{ abil: [['Charme', 'Charme']] }] }, { active: 1, phase: 2 });
    g.on(/used Charme/, 'Bird', { always: true }); await g.freeAbility(1, 0, 0); r.charme = [g.ps[0].hand, g.ps[1].hand.includes('Bird'), g.prompts.filter(p => p.title === V).length];
    return r;
  },
  // Hell Circles: kommt das erneute Spielen nicht zustande, liegt die Karte wieder bei den gelöschten, auch neben einer zweiten Kopie (nichts verschwindet, kein Absturz)
  hoellenkreisZurueck: async () => {
    const r = [], N = 'The Fourth Circle of Hell';
    for (const zweite of [0, 1]) {
      const g = await game({ heroes: [{ abil: [MA, DM, DE] }, { abil: [SM, SU] }] }, {}, { phase: 2 });
      g.ps[0].deletedPile.push(...Array(1 + zweite).fill(N)); const echt = g.e._castSpellImmediately; let rufe = 0; g.e._castSpellImmediately = async function () { rufe++; return { cancelled: true }; };
      g.on(/./, 'yes', { kind: 'confirm', always: true }); g.on(/./, (p) => [p.validTargets[0].id], { kind: 'target', always: true });
      const out = await g.run(require('../cards/effects/_hell-circles-shared').loeschenUndSpielen(g.e, 0, N)); g.e._castSpellImmediately = echt;
      r.push([rufe, out, g.ps[0].deletedPile.length, errs.length]);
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
