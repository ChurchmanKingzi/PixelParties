'use strict';
// Hilfsprozess zu `regeln-runde5.test.js` (kein eigener Test): Funde aus Testrunde 5 (1.1.2027) im Duell.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI, WI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting', 'Wisdom'].map(x3);
const H = (...abil) => ({ hp: 900, maxHp: 900, atk: 80, abil }), M = (h, o) => ({ ...h, ...o });
const ziel = (g, re, ids, p = 0) => g.on(re, ids, { p, kind: 'target', always: true });
const status = h => Object.keys(h.statuses || {}).join();
/** Antworten der Reihe nach annehmen (einzeln oder in der Galerie), alles andere ablehnen; `g.angebote` = alles, was gefragt wurde, `g.rest` = nie angeboten. `immer` = bei jeder Frage ja. */
function folge(g, liste, immer = []) {
  g.rest = liste.slice(); g.angebote = [];
  const dran = (p, t) => g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1]) && !(g.rest[0][2]-- > 0);   // dritter Wert: so viele Angebote vorher ablehnen
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => { const t = ep.title || ''; g.angebote.push(`${ep.ownerIdx}:${t}`); if (immer.some(n => t.startsWith(n))) return { confirmed: true }; if (!dran(ep.ownerIdx, t)) return { cancelled: true }; g.rest.shift(); return { confirmed: true }; } });
  g.rules.unshift({ kind: 'cardGallery', t: /Chain a Reaction/, always: true, a: ep => { for (const c of ep.cards) g.angebote.push(`${ep.ownerIdx}:${c.name}`); const c = ep.cards.find(k => dran(ep.ownerIdx, k.name)); if (!c) return { cancelled: true }; g.rest.shift(); return { cardName: c.name, source: c.source }; } });
}
const karten = (ps, n) => ['hand', 'discardPile', 'deletedPile'].reduce((k, z) => k + ps[z].filter(x => x === n).length, 0);

const SZENEN = {
  // Nr. 9: Opfer-Beschwörung in die freigemachte Zone ← The Master's Plan ← Front Soldier: gespielt, in die Ablage
  opferZone: async () => {
    const voll = ['Warhorse', 'Warhorse', 'Warhorse'];
    const g = await game({ hand: ['Deepsea Bats', 'Front Soldier'], heroes: [M(H(SM), { sup: ['Bird', 'Bird', 'Deepsea Primordium'] }), M(H(), { sup: voll }), M(H(), { sup: voll })] }, { hand: ["The Master's Plan"], heroes: [H(DC, MA), H(), H()] }, { phase: 3, mut: q => { for (const i of q.e.cardInstances) i.turnPlayed = 1; } });
    folge(g, [[1, "The Master's Plan"], [0, 'Front Soldier']]); await g.play(0, 'Deepsea Bats', { hero: 0, slot: 2 }); await g.settle(); return [g.rest.length, g.sup(0)[0][2], g.ps[0].discardPile.includes('Deepsea Bats'), g.ps[0].hand.includes('Deepsea Bats')];
  },
  // Nr. 11, 12: die Kopie von Magic Mirror trifft keine eigenen Ziele und kostet keine Wisdom-Abwürfe
  spiegel: async () => {
    const r = {};
    for (const k of ['Spike Trap', 'Frost Rune']) {
      const g = await game({ hand: ['Fireball', 'Bird', 'Bird', 'Bird'], heroes: [M(H(DE, MA, WI), { sur: 'Magic Mirror' }), H(), H()] }, { heroes: [M(H(DE, MA, DC), { sur: k }), H(), H()] }, { phase: 3 });
      ziel(g, /./, ['hero-1-0']); folge(g, [[1, k], [0, 'Magic Mirror']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[k] = [g.rest.length, g.ps[0].hand.length];
    }
    return r;
  },
  // Nr. 14: der Schutz gegen Cataclysm hält das Freeze von Heli Troopers (fällt dabei) nicht auf
  fremderStatus: async () => {
    const g = await game({ hand: ['Cataclysm'], heroes: [M(H(DE), { sup: ['Mischief Militia - Heli Troopers'] }), H(), H()] }, { heroes: [M(H(), { sup: ['', 'Castling'] }), H(), H()] }, { phase: 3 }); g.inst(0, 0, 0).counters.currentHp = 10;
    ziel(g, /Heli/, ['hero-1-0']); folge(g, [[1, 'Castling']]); await g.play(0, 'Cataclysm', { hero: 0 }); await g.settle(); return [g.rest.length, g.hp(1, 0), status(g.ps[1].heroes[0])];
  },
  // Nr. 15, 45: Ja gegen Bomb Arrow bzw. Cataclysm gilt nicht der Attack bzw. der Corpse Explosion
  torJeKarte: async () => {
    const g = await game({ hand: ['Quick Attack', 'Bomb Arrow'], gold: 50, heroes: [H(FI), H(), H()] }, { heroes: [M(H(DE, MA, SU), { sup: ['Bird'], sur: 'Defending the Gate' }), H(), H()] }, { phase: 3 }); Object.assign(g.inst(1, 0, 0).counters, { currentHp: 900, maxHp: 900 });
    ziel(g, /./, ['equip-1-0-0']); folge(g, [[0, 'Bomb Arrow'], [1, 'Defending the Gate']]); await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); return [g.rest.length, g.inst(1, 0, 0).counters.currentHp];
  },
  // Nr. 16: die eigene Golden Wings ist keine gegnerische Karte für Preserving Puppet Vinny
  golden: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Golden Wings'], heroes: [M(H(SU), { sup: ['Bird', 'Preserving Puppet Vinny'] }), H(), H()] }, { phase: 3 }); Object.assign(g.inst(1, 0, 0).counters, { currentHp: 900, maxHp: 900, preserve: 1 });
    ziel(g, /./, ['equip-1-0-0']); folge(g, [[1, 'Golden Wings']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, g.angebote.filter(x => /Vinny/.test(x)).length, g.inst(1, 0, 0).counters.currentHp];
  },
  // Nr. 17: Emergency Spell Armor rettet auch vor Schaden, der „cannot be reduced or negated" ist
  armor: async () => {
    const g = await game({ hand: ['Rockfall'], heroes: [H(DE, MA, DC), H(), H()] }, { hand: ['Emergency Spell Armor'], heroes: [M(H(SU, DE, MA), { hp: 60 }), H(), H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Emergency Spell Armor']]); await g.play(0, 'Rockfall', { hero: 0 }); await g.settle(); const h = g.ps[1].heroes[0]; return [g.rest.length, h.hp, h.maxHp];
  },
  // Nr. 18: nach Lockes Effekt gilt Locke nicht weiter als die wirkende Karte
  quelle: async () => {
    const g = await game({ heroes: [{ name: 'Locke, the Unseen Saboteur' }, H(), H()] }, { heroes: [M(H(), { sup: ['Bird'] }), H(), H()] }, { phase: 2 }); ziel(g, /Locke/, ['equip-1-0-0']); g.rules.unshift({ kind: 'confirm', always: true, a: () => ({ confirmed: true }) });
    await g.end(0); await g.end(1); await g.settle(); await new Promise(r => setImmediate(r)); return [!!(g.inst(1, 0, 0)?.counters.negated), g.e._currentEffectSource];
  },
  // Regelfrage 12: die ÄNDERUNG des Maximums gilt beim Zurückverwandeln für Hulijings eigenes (400 + 380)
  hulijing: async () => {
    const g = await game({ heroes: [{ name: 'Hulijing, the Foxdemon', hp: 300, maxHp: 400 }, H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 2 }), h = g.ps[0].heroes[0]; h.heldKreatur = { name: 'Bird', maxHpDelta: -280, hpBeiAnlage: 300 }; h.maxHp = 120;
    await g.e.actionSetHeroHp(h, { hp: 200, maxHp: 500 }, { sourceOwner: 0, source: 'Voodoo Curse' }); const r = [h.hp, h.maxHp]; require('../cards/effects/_hero-creature-shared').maxHpZurueck(g.e, h); return [...r, h.hp, h.maxHp];
  },
  // Nr. 20, 21: Umsetzen auf derselben Seite ist keine Übernahme, Übernehmen keine Beschwörung
  umsetzen: async () => {
    const g = await game({ hand: ['Betrayal'], gold: 50, heroes: [M(H(DC, MA, SU), { sup: ['Bird'] }), H(), H()] }, { heroes: [M(H(), { sup: ['Sentient Bomb Golems'] }), H(), H()] }, { phase: 3 }); let n = 0; const orig = g.e.runHooks.bind(g.e); g.e.runHooks = (k, c, ...a) => { if (k === 'onTakeControl') n++; return orig(k, c, ...a); };
    await g.e.actionTransferCreature(g.inst(0, 0, 0), 0, 1, 0, { sourceName: 'Paraseed Greenhouse' }); const r = [n]; ziel(g, /./, ['equip-1-0-0']); await g.play(0, 'Betrayal', { hero: 0 }); await g.settle(); r.push(n, g.sup(0).flat().includes('Sentient Bomb Golems'), g.ps[0]._golemSummonTurn === g.gs.turn); return r;
  },
  // Nr. 44: nach Bamboo Shield gibt es nichts mehr umzuleiten
  umleiten: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Bamboo Shield', 'Beer'], gold: 90, heroes: [M(H(SU), { sup: ['Gigantisaur Brachion'] }), { name: 'Johanna, Crusader of Light', hp: 900, maxHp: 900 }, H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Bamboo Shield']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, g.angebote.filter(x => /Johanna|Brachion/.test(x)).length, [0, 1].map(i => g.hp(1, i))];
  },
  // Nr. 46: ein Nein zu Vinny gilt für die Karte, auf die es antwortet — einmal je Karte gefragt, bei der nächsten wieder
  vinny: async () => {
    const g = await game({ hand: ['Fireball', 'Fireball'], heroes: [H(DE), H(DE), H()] }, { heroes: [M(H(), { sup: ['Bird', 'Preserving Puppet Vinny'] }), H(), H()] }, { phase: 3 }); Object.assign(g.inst(1, 0, 0).counters, { currentHp: 900, maxHp: 900, preserve: 1 });
    ziel(g, /./, ['hero-1-0', 'equip-1-0-0']); folge(g, []); const n = () => g.angebote.filter(x => /Vinny/.test(x)).length; await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); const a = n(); g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; g.ps[0]._actionsPlayedThisPhase = 0; await g.play(0, 'Fireball', { hero: 1 }); await g.settle(); return [a, n()];
  },
  // Nr. 47: Petrifier macht keinen Schaden — Bamboo Shield wird nicht angeboten
  schadenlos: async () => {
    const g = await game({ hand: ['Petrifier'], heroes: [H(DC, MA, SU), H(), H()] }, { hand: ['Bamboo Shield'], gold: 90, heroes: [H(SU), H(), H()] }, { phase: 3 }); ziel(g, /./, ['hero-1-0']); folge(g, []); await g.play(0, 'Petrifier', { hero: 0 }); await g.settle(); return [g.angebote.filter(x => /Bamboo/.test(x)).length, status(g.ps[1].heroes[0])];
  },
  // Nr. 50: die gesuchte Potion ist auf der Hand richtig erfasst
  instanz: async () => {
    const g = await game({ hand: ['Alchemic Journal'], gold: 50, heroes: [H(), H(), H()] }, {}, { phase: 2 }); g.ps[0].potionDeck = ['Beer', 'Juice']; g.rules.unshift({ kind: 'optionPicker', always: true, a: () => ({ optionId: 'choose' }) });
    await g.play(0, 'Alchemic Journal', {}); await g.settle(); return [g.ps[0].hand.length, g.e.cardInstances.filter(c => c.zone === 'hand' && c.owner === 0).length];
  },
  // Regelfrage 9: Smug Coin und Elixir of Rage retten auch vor „cannot be reduced or negated"
  mindestens1: async () => {
    const r = {};
    for (const q of ['Rockfall', 'Acid Vial', 'Surefire Shot']) for (const s of ['Smug Coin', 'Elixir of Rage']) {
      const g = await game({ hand: [q], heroes: [M(H(DE, MA, FI), {}), H(), H()] }, { hand: s === 'Elixir of Rage' ? [s] : [], heroes: [M(H(), { hp: 60, sup: s === 'Smug Coin' ? [s] : [] }), H(), H()] }, { phase: q === 'Acid Vial' ? 2 : 3 });
      ziel(g, /./, ['hero-1-0']); folge(g, [[1, s]]); await g.play(0, q, { hero: 0 }); await g.settle(); const h = g.ps[1].heroes[0]; r[`${q}+${s}`] = [h.hp, h.atk, g.ps[1].deletedPile.includes(s)];
    }
    return r;
  },
  // Regelfrage 10: Aquatic Shield senkt auf 0 — der Status derselben Karte trifft trotzdem
  aquatic: async () => {
    const r = {};
    for (const q of ['Blow of the Venom Snake', 'Heavy Hit']) {
      const g = await game({ hand: [q], heroes: [H(FI, DC), H(), H()] }, { heroes: [M(H(SU, MA, DC), { sur: 'Aquatic Shield' }), H(), H()] }, { phase: 3 }); g.ps[0].heroes[0].atk = 20;
      ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Aquatic Shield']]); await g.play(0, q, { hero: 0 }); await g.settle(); r[q] = [g.rest.length, g.hp(1, 0), status(g.ps[1].heroes[0])];
    }
    return r;
  },
  // Regelfrage 2: Reverse Trap auf die Kopie einer Reaction (Magic Mirror gegen Fireshield) — negiert, es gibt keine Karte zu nehmen
  umkehrKopie: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [M(H(DE, MA), { sur: 'Magic Mirror' }), H(), H()] }, { hand: ['Fireshield'], heroes: [H(DE, MA, DC), M(H(MA, DC, SM), { sur: 'Reverse Trap' }), H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Fireshield'], [0, 'Magic Mirror'], [1, 'Reverse Trap', 1]]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, karten(g.ps[0], 'Fireshield'), karten(g.ps[1], 'Fireshield'), g.ps[1].hand, g.hp(1, 0)];
  },
  // Regelfrage 8: die Kopie von Magic Mirror ist ein eigener Spell — Balloons wird nicht angeboten
  ballons: async () => {
    const g = await game({ hand: ['Icebolt', 'Balloons'], gold: 50, heroes: [H(DE), H(), H()] }, { heroes: [M(H(DE, MA), { sur: 'Magic Mirror' }), H(), H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); ziel(g, /./, ['hero-0-0'], 1); folge(g, [[1, 'Magic Mirror']]); await g.play(0, 'Icebolt', { hero: 0 }); await g.settle(); return [g.rest.length, g.angebote.filter(x => /Balloons/.test(x)).length, g.hp(0, 0), status(g.ps[0].heroes[0])];
  },
};

(async () => {
  const nur = process.argv[2], E = {}; void karten;
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
