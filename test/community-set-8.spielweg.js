'use strict';
// Hilfsprozess zu `community-set-8.test.js` (kein eigener Test): behobene mittlere Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const G = (n) => `Gigantisaur ${n}`;
const HEINZ = 'Future Tech Mecha Pilot Heinz', CAT = 'Pocket Catapult', TREX = G('King Trex');
const toeten = (g, von, p, h, s) => g.run(g.e.actionDestroyCard({ name: 'x', owner: von, heroIdx: 0 }, g.inst(p, h, s), { fireCreatureDeath: true }));
const FREMD = { heroOwner: 1, charmedOwner: 1 };
// Golden Apple: P0 kontrolliert den Helden 1 des Gegners.
const apfel = async (p0, p1 = {}) => { const g = await game({ ...p0, hand: ['Golden Apple', ...(p0.hand || [])] }, p1, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Golden Apple'); await g.phase(3); return g; };

const SZENEN = {
  // 500 Piranhas legen sich beim Gegner ab: spielbar auch bei vollen eigenen Support Zones.
  piranhas: async () => {
    const P = '500 Piranhas in a Monster Suit', voll = { sup: ['Bird', 'Bird', 'Bird'] };
    const g = await game({ hand: [P], heroes: [voll, voll, voll] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 });
    const ok = await g.play(0, P, { hero: 0, slot: 0 }); return { ok, gegner: sup(g, 1, 0)[0], ablage: g.ps[1].discardPile, ich: sup(g, 0, 0)[0] };
  },
  // Bleed-Ziele nach Kontrolle: Ghoul Guard lässt den Gegner nur unter seinen eigenen Heroes wählen.
  ghoul: async () => {
    const g = await apfel({ heroes: [{ sup: ['Ghoul Guard'] }] }, {}); let ziele = [];
    g.on(/Ghoul/, p => { ziele = p.validTargets.map(t => t.id).sort(); return [ziele[0]]; }, { kind: 'target' });
    await toeten(g, 1, 0, 0, 0); await g.settle(); return ziele;
  },
  // Grave Worm kehrt in die Zone des übernommenen Heroes zurück, in der die Creature fiel.
  wurm: async () => {
    const g = await apfel({ discard: ['Grave Worm'], hand: ['Bird'] }, {}); await g.play(0, 'Bird', { hero: 1, slot: 1, ...FREMD });
    g.on(/Grave Worm/, 'yes'); await toeten(g, 0, 1, 1, 1); await g.settle(); return { dort: sup(g, 1, 1)[1], eigene: sup(g, 0, 1)[1] };
  },
  // Weapon Storm fragt den wirkenden (übernommenen) Hero nach Karten zum Abwerfen.
  storm: async () => {
    const g = await apfel({ hand: ['Weapon Storm'], heroes: [{}, { abil: [] }] }, { heroes: [{}, { abil: [FI], sup: ['Club of Gobbo'] }] });
    g.on(/Storm/, p => [p.validTargets[0].id], { kind: 'target', always: true }); await g.play(0, 'Weapon Storm', { hero: 1, ...FREMD }); return g.ps[0].hand.includes('Weapon Storm');
  },
  // Water Golem: gelöscht (The Root of all Evil) ist nicht abgelegt; nach Dark Gear bleibt sein Ziel gemerkt.
  golem: async () => {
    const W = 'Water Golem', S3 = { abil: [SM] };
    const g = await game({ hand: ['Trap Sabotage'], heroes: [{ abil: [DM] }] }, { heroes: [{ ...S3, sup: ['The Root of all Evil'], sur: W }, { sur: 'Cactus Creature' }] }, { phase: 3 });
    g.on(/Sabotage/, 'surprise-1-1', { kind: 'target' }); g.on(/Golem/, 'yes', { kind: 'confirm' }); await g.play(0, 'Trap Sabotage', { hero: 0 });
    const h = await game({ hand: ['Dark Gear'], gold: 50, heroes: [{ ...S3, sup: ['Skeleton Archer'] }] }, { heroes: [{ ...S3, sur: W }, { sur: 'Booby Trap' }] }, { phase: 2 });
    h.on(/Archer/, 'surprise-1-1', { kind: 'target' }); h.on(/Golem/, 'yes', { kind: 'confirm' }); h.on(/Golem/, 'hero-0-0', { kind: 'target' }); await h.creature(0, 0, 0);
    const vorher = !!h.ps[0].heroes[0].statuses.negated;
    h.on(/Dark Gear/, 'equip-1-0-0', { kind: 'target' }); await h.play(0, 'Dark Gear'); const ruht = !h.ps[0].heroes[0].statuses.negated;
    await h.end(); return { root: g.find(/Golem/).length, vorher, ruht, nachher: !!h.ps[0].heroes[0].statuses.negated };
  },
  // Monster Nest taucht sofort auf, wenn die Creature darauf wegbewegt wird.
  nest: async () => {
    const N = 'Monster Nest', g = await game({ deck: ['Bird'], heroes: [{ sup: [N, 'Slippery Skates'], abil: [SM] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0);
    const zone = () => g.e.cardInstances.find(c => c.name === N).zone; const vorher = zone();
    g.on(/Skates/, () => ({ creatureSlot: 0, destHeroIdx: 1, destSlot: 0 }), { always: true }); await g.equip(0, 0, 1); return { vorher, nachher: zone(), bird: sup(g, 0, 1)[0] };
  },
  // Ein Artifact, das mitten in einem Creature-Effekt auslöst, ist kein Creature-Effekt: Shield of Life löst die eigene Firewall nicht aus.
  quelle: async () => {
    const g = await game({ heroes: [{ sup: ['Shield of Life'] }, { hp: 300, sur: 'Firewall', abil: [DM] }] }, { heroes: [{ sup: ['Skeleton Archer'] }] }, { phase: 2, active: 1 });
    g.on(/Skeleton/, 'hero-0-0'); g.on(/Shield of Life/, 'hero-0-1'); await g.creature(1, 0, 0); return { fragen: g.find(/Firewall/).length, hp: g.hp(0, 1), archer: sup(g, 1, 0)[0] };
  },
  // The Brewer's Blade: Brettseite des Trägers; auch die Challenge im Umleitungsfenster ist eine ausgeführte Attack.
  brewer: async () => {
    const B = "The Brewer's Blade", P = 'Healing Potion', zahl = (g, p) => g.ps[p].hand.filter(n => n === P).length;
    const a = await apfel({ hand: ['Quick Attack'], potions: [P] }, { potions: [P], heroes: [{}, { sup: [B], abil: [FI] }] }); a.on(/Quick/, 'hero-1-0', { kind: 'target' }); await a.play(0, 'Quick Attack', { hero: 1, ...FREMD });
    const b = await apfel({ hand: ['Quick Attack'], potions: [P], heroes: [{}, { sup: [B] }] }, { heroes: [{}, { abil: [FI] }] }); b.on(/Quick/, 'hero-1-0', { kind: 'target' }); await b.play(0, 'Quick Attack', { hero: 1, ...FREMD });
    const c = await game({ hand: ['Quick Attack'], heroes: [{ abil: [FI] }] }, { hand: ['Challenge'], potions: [P], heroes: [{}, { sup: [B], abil: [FI] }] }, { phase: 3 });
    c.on(/Quick/, 'hero-1-0', { kind: 'target', p: 0 }); c.on(/Challenge/, 'yes', { kind: 'confirm' }); c.on(/Challenge/, 'hero-1-1', { kind: 'target' }); await c.play(0, 'Quick Attack', { hero: 0 });
    return { uebernommen: zahl(a, 0), falscherHero: zahl(b, 0), challenge: zahl(c, 1) };
  },
  // Charm of Balance: jeder Handzuwachs über 7 legt ihn ab (Charme, Noble Mummy Guards).
  charm: async () => {
    const C = 'Charm of Balance', B = n => Array(n).fill('Bird');
    const g = await game({ hand: B(6), heroes: [{ sup: [C], abil: [['Charme', 'Charme']] }] }, { hand: B(2) }, { phase: 2 }); await g.freeAbility(0, 0, 0);
    const h = await game({ hand: [...B(5), 'Fighting'], heroes: [{ sup: [C], abil: [['Thieving']] }] }, { heroes: [{ sur: 'Noble Mummy Guards', abil: [SM] }] }, { phase: 2 });
    h.give(0, 'Bird'); await h.play(0, 'Fighting', { hero: 0, slot: 1 });
    return { charme: [g.ps[0].hand.length, sup(g, 0, 0)[0]], guards: [h.ps[0].hand.length, sup(h, 0, 0)[0]] };
  },
  // Balloons: gegen Afflicted Pests, Crimson Web (Attack bleibt negiert, das Netz haftet nicht) und Gold Trap (das Gold bleibt beim Spieler).
  balloons: async () => {
    const B = 'Balloons';
    const p = await game({ hand: [B, 'Shield of Life'], gold: 10, heroes: [{ sup: ['Bird'] }] }, { heroes: [{ sur: 'Afflicted Pests', abil: [SM] }] }, { phase: 2 });
    p.on(/Pests/, 'equip-0-0-0', { kind: 'target' }); await p.play(0, 'Shield of Life', { hero: 0, slot: 1 });
    const w = await game({ hand: ['Rocket Fist', B], gold: 10, heroes: [{ abil: [FI] }] }, { heroes: [{ sur: 'Crimson Web', abil: [DE] }] }, { phase: 3 });
    w.on(/Rocket/, 'hero-1-0', { p: 0 }); await w.play(0, 'Rocket Fist', { hero: 0 });
    const t = await game({ hand: [B], gold: 10, heroes: [{ abil: [['Thieving']] }] }, { gold: 20, heroes: [{ sur: 'Gold Trap', abil: [DE] }] }, { phase: 2 }); const davor = [t.ps[0].gold, t.ps[1].gold];
    await t.freeAbility(0, 0, 0);
    return { pests: sup(p, 0, 0), web: [!!w.ps[0].heroes[0].statuses.webbed, sup(w, 0, 0)[0], w.hp(1, 0), w.ps[1].discardPile], gold: [t.ps[0].gold - davor[0], t.ps[1].gold - davor[1]] };
  },
};

(async () => {
  const E = {}; const nur = process.argv.slice(2);
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
