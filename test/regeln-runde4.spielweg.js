'use strict';
// Hilfsprozess zu `regeln-runde4.test.js` (kein eigener Test): Regelentscheidungen vom 1.1.2027.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const H = (...abil) => ({ hp: 900, maxHp: 900, atk: 80, abil });
const M = (h, o) => ({ ...h, ...o });
const hp = (g, p) => [0, 1, 2].map(i => g.hp(p, i));
const ziel = (g, re, ids, p = 0) => g.on(re, ids, { p, kind: 'target', always: true });
const status = (h) => Object.keys(h.statuses || {}).join();
/** Reaktionen in dieser Reihenfolge (einzeln oder in der Galerie); alles andere wird abgelehnt. `g.rest` = nie angeboten, `g.angebote` = alles, was `[Spieler, Karte]` gefragt wurde. */
function folge(g, liste) {
  g.rest = liste.slice(); g.angebote = [];
  const dran = (p, t) => g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1]);
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => { const t = ep.title || ''; g.angebote.push(`${ep.ownerIdx}:${t}`); if (!dran(ep.ownerIdx, t)) return { cancelled: true }; g.rest.shift(); return { confirmed: true }; } });
  g.rules.unshift({ kind: 'cardGallery', t: /Chain a Reaction/, always: true, a: ep => { for (const c of ep.cards) g.angebote.push(`${ep.ownerIdx}:${c.name}`); const c = ep.cards.find(k => dran(ep.ownerIdx, k.name)); if (!c) return { cancelled: true }; g.rest.shift(); return { cardName: c.name, source: c.source }; } });
}

const SZENEN = {
  // 1: liegt auf dem Artifact schon eine Antwort, darf Tool Freezer nicht mehr darauf zielen; auf die oberste Karte schon
  oberste: async () => {
    const r = {};
    for (const mit of [false, true]) {
      const g = await game({ hand: ['Birthday Present', 'Front Soldier', 'Bird'], gold: 50, heroes: [H(MA, SM), H(), H()] }, { hand: ['Tool Freezer', "The Master's Plan"], gold: 50, heroes: [H(DC, MA), H(), H()] }, { phase: 2 });
      folge(g, mit ? [[1, "The Master's Plan"], [0, 'Front Soldier']] : []); await g.play(0, 'Birthday Present', {}); await g.settle();
      r[mit] = [g.rest.length, g.angebote.filter(x => x === '1:Tool Freezer').length];
    }
    return r;
  },
  // 1: Pfeile lassen sich weiter stapeln
  pfeile: async () => {
    const g = await game({ hand: ['Quick Attack', 'Flame Arrow', 'Angelfeather Arrow'], gold: 50, heroes: [H(FI), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 3 });
    ziel(g, /^Quick Attack/, ['hero-1-0']); folge(g, [[0, 'Flame Arrow'], [0, 'Angelfeather Arrow']]); await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); return [g.rest.length, g.hp(1, 0) < 820, status(g.ps[1].heroes[0])];
  },
  // 3: Front Soldier gegen Burning Fuse kostet die Hauptaktion nicht
  hauptaktion: async () => {
    const bb = Object.values(require('../data/cards.json')).filter(c => /Bomblebee/.test(c.name) && /Creature/.test(c.cardType)).map(c => c.name)[0];
    const g = await game({ hand: ['Front Soldier', 'Fireball'], heroes: [H(SM, DE), H(), H()] }, { hand: ['Burning Fuse'], heroes: [M(H(DE, DC, SM), { sup: [bb] }), H(), H()] }, { phase: 2, mut: q => { for (const i of q.e.cardInstances) i.turnPlayed = 1; } });
    folge(g, [[1, 'Burning Fuse'], [0, 'Front Soldier']]); await g.phase(3); await g.settle();
    return [g.rest.length, g.gs.currentPhase, g.sup(0)[0].includes('Front Soldier'), (g.ps[0].heroesActedThisTurn || []).length];
  },
  // 4: Front Soldier nimmt die letzte Zone, die Creature fizzelt in die Ablage, die Action ist weg
  letzteZone: async () => {
    const voll = ['Warhorse', 'Warhorse', 'Warhorse'];
    const g = await game({ hand: ['Bird', 'Front Soldier'], heroes: [M(H(SM), { sup: ['Warhorse', 'Warhorse'] }), M(H(), { sup: voll }), M(H(), { sup: voll })] }, { hand: ["The Master's Plan"], heroes: [H(DC, MA), H(), H()] }, { phase: 3 });
    folge(g, [[1, "The Master's Plan"], [0, 'Front Soldier']]); await g.play(0, 'Bird', { hero: 0, slot: 2 }); await g.settle();
    return [g.rest.length, g.sup(0)[0][2], g.ps[0].discardPile.includes('Bird'), g.ps[0].hand.includes('Bird'), g.gs.currentPhase];
  },
  // 6: Magic Mirror führt eine Kopie der negierten Surprise bzw. Reaction aus [HP des Gegners, Status], ohne eine Karte zu hinterlassen
  spiegel: async () => {
    const r = {};
    for (const [k, sur] of [['Booby Trap', 1], ['Frost Rune', 1], ['Tharxian Horse', 1], ['Crimson Web', 1], ['Fireshield', 0], ['Corpse Explosion', 0], ['Nasty Prank', 0]]) {
      const tot = k === 'Corpse Explosion';
      const g = await game({ hand: ['Fireball'], heroes: [M(H(DE, MA), { sur: 'Magic Mirror' }), H(), H()] }, { hand: sur ? [] : [k], heroes: [M(H(DE, MA, DC), sur ? { sur: k } : {}), H(), M(H(), { hp: 100 })] }, { phase: 3 });
      ziel(g, /^Fireball/, [tot ? 'hero-1-2' : 'hero-1-0']); ziel(g, /./, ['hero-1-0']); folge(g, [[1, k], [0, 'Magic Mirror']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle();
      r[k] = [g.rest.length, hp(g, 1), status(g.ps[1].heroes[0]), g.ps[0].discardPile.filter(x => x === k).length + g.ps[0].deletedPile.filter(x => x === k).length];
    }
    return r;
  },
  // 7: alle drei Umleiter antworten auf die Wahl bei Reverse Prism
  prisma: async () => {
    const r = {};
    for (const n of ['Anti-Magnet', 'Challenge', 'Martyry']) {
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Reverse Prism', n], gold: 50, heroes: [H(SU, FI, MA), H(SU, FI, MA), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0', 'hero-1-1']); ziel(g, /Reverse Prism/, ['hero-1-0']); folge(g, [[1, 'Reverse Prism'], [1, n]]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[n] = [g.rest.length, hp(g, 1)];
    }
    return r;
  },
  // 8: Jumpscare betäubt auch, wenn der Auslöser danach negiert wird
  jumpscare: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['MOE Shield'], heroes: [M(H(DC, MA, SU), { sur: 'Jumpscare' }), H(SU, MA), H()] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0', 'hero-1-1']); ziel(g, /Jumpscare/, ['hero-0-0'], 1); folge(g, [[1, 'Jumpscare'], [1, 'MOE Shield']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, hp(g, 1), status(g.ps[0].heroes[0])];
  },
  // 9: der Rückstoß von Fireshield ist ein Treffer (Booby Trap), Punch in the Box ist eine Potion (kein „Attack, Spell or Creature effect")
  rueckstoss: async () => {
    const r = {};
    for (const k of ['Fireshield', 'Punch in the Box']) {
      const g = await game({ hand: ['Fireball'], heroes: [M(H(DE), { sur: 'Booby Trap' }), H(), H()] }, { hand: [k], gold: 50, heroes: [H(DE), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); ziel(g, /^Punch/, ['hero-0-0'], 1); folge(g, [[1, k], [0, 'Booby Trap']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[k] = [g.rest.map(x => x[1]).join(), g.hp(1, 0)];
    }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
