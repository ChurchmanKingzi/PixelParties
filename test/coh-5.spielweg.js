'use strict';
// Hilfsprozess zu `coh-5.test.js` (kein eigener Test): Nachträge zu Clash of Heroes in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s], BIRD = 'Bird', DAJAN = 'Legendary Explorer Dajan';
const GIFT = { poisoned: { appliedTurn: 4, appliedBy: 1, stacks: 1 } };
const grau = (g, k) => (g.state[0].unactivatableArtifacts || []).includes(k);
/** Dajan spielt `karte` aus dem Deck; Rückgabe [geklappt, bezahltes Gold]. */
const dajan = async (g, karte) => { let da = false; g.on(/Dajan/, (ep) => { da = (ep.cards || []).some(c => c.name === karte); return da ? karte : 'no'; }, { kind: 'cardGallery' }); const v = g.ps[0].gold; const ok = await g.heroFx(0, 0); return [da && ok, v - g.ps[0].gold]; };
const mitDajan = (karte, o = {}, gegner = {}) => game({ gold: 26, rawDeck: [BIRD, karte, BIRD, ...(o.deck || [])], ...o, heroes: [{ name: DAJAN, ...(o.h0 || {}) }, ...(o.rest || [{}, {}])] }, gegner, { phase: 3 });

const SZENEN = {
  // Andras: beim zweiten Ziel fragt Tail Slap den Gegner erneut, solange er noch Creatures hat
  tailSlap: async () => {
    const r = [];
    for (const wahl of [['equip-1-0-0', 'equip-1-0-1'], ['equip-1-0-0', 'no'], ['no', 'no'], [['equip-1-0-0', 'equip-1-0-1'], 'no']]) {
      const g = await game({ hand: ['Tail Slap'], heroes: [{ name: 'Andras, the Human Weapon', atk: 100, abil: [x3('Fighting')] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: [BIRD, BIRD] }, { hp: 900, maxHp: 900 }, {}] }, { phase: 3 });
      for (const w of wahl) g.on(/Tail Slap/, w, { p: 1, kind: 'target' });
      g.on(/Tail Slap/, 'hero-1-0', { p: 0, kind: 'target' }); g.on(/Tail Slap/, 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, 'Tail Slap');
      r.push([900 - g.hp(1, 0), 900 - g.hp(1, 1), g.prompts.filter(p => p.pi === 1 && p.kind === 'target').length]);
    }
    return r;
  },
  // „hit all targets": jedes Ziel einzeln; ein vorher besiegtes Ziel wird ausgelassen, nie durch ein eigenes ersetzt
  tailSlapAlle: async () => {
    const g = await game({ hand: ['Tail Slap'], heroes: [{ name: 'Definitely not Andras, the Human Weapon', atk: 50, abil: [x3('Fighting')] }] }, { heroes: [{ hp: 900, maxHp: 900, sup: [BIRD] }, { hp: 900, maxHp: 900 }, { hp: 900, maxHp: 900 }] }, { phase: 3 });
    for (const w of ['no', 'no', 'equip-1-0-0']) g.on(/Tail Slap/, w, { p: 1, kind: 'target' }); g.on(/Tail Slap/, 'hero-1-0', { p: 0, kind: 'target' });
    const eigene = [0, 1, 2].map(i => g.hp(0, i)).join(); await g.play(0, 'Tail Slap'); return [[0, 1, 2].map(i => 900 - g.hp(1, i)), g.sup(1)[0][0], eigene === [0, 1, 2].map(i => g.hp(0, i)).join(), g.prompts.filter(p => p.pi === 1 && p.kind === 'target').length];
  },
  // Beer ist auch ohne heilbares Ziel spielbar und kostet dann nichts
  beer: async () => { const r = []; for (const st of [null, GIFT]) { const g = await game({ hand: ['Beer'], gold: 20, heroes: [{}, { st }] }, {}, { phase: 2 }); const G = g.ps[0].gold; g.on(/Beer/, () => [], { kind: 'target' }); r.push([grau(g, 'Beer'), await g.play(0, 'Beer'), G - g.ps[0].gold, g.ps[0].hand.includes('Beer'), g.ps[0].discardPile.includes('Beer')]); } return r; },
  // Mizune räumt auch unter einer Ziehsperre eine Surprise ab
  mizune: async () => { const g = await game({ deck: x3(BIRD), heroes: [{ name: 'Silent Water Mizune', sur: 'Booby Trap' }] }, {}, { phase: 2 }); g.ps[0].drawLocked = true; await g.settle(); const h = g.ps[0].hand.length, an = (g.state[0].activeHeroEffects || []).length; return [an, await g.heroFx(0, 0), g.ps[0].surpriseZones[0].length, g.ps[0].hand.length - h, g.ps[0].discardPile]; },
  // Dajan spielt auch Artifacts mit veränderlichen Kosten: die 10 gehen vom fertigen Preis ab
  dajanBook: async () => { const r = []; for (const n of [2, 3, 5]) { const g = await mitDajan('Book of Doom'); g.on(/Book of Doom/, ['hero-1-0', 'hero-1-1', 'hero-1-2', 'hero-0-1', 'hero-0-2'].slice(0, n), { kind: 'target' }); const v = [0, 1, 2].map(i => g.hp(1, i)); r.push([...await dajan(g, 'Book of Doom'), v.map((x, i) => x - g.hp(1, i)), g.ps[0].discardPile]); } return r; },
  dajanBookArm: async () => { const g = await mitDajan('Book of Doom'); g.ps[0].gold = 0; await g.settle(); let max = null; g.on(/Book of Doom/, (pt) => { max = pt.config.maxTotal; return ['hero-1-0', 'hero-1-1']; }, { kind: 'target' }); return [...await dajan(g, 'Book of Doom'), max]; },
  dajanBeer: async () => {
    const r = [];
    for (const n of [0, 1, 3]) { const g = await mitDajan('Beer', { h0: { st: GIFT }, rest: [{ st: GIFT }, { st: GIFT }] }); g.on(/Beer/, ['hero-0-0', 'hero-0-1', 'hero-0-2'].slice(0, n), { kind: 'target' }); g.on(/Beer/, { selectedStatuses: ['poisoned'] }, { kind: 'statusSelect', always: true }); r.push([...await dajan(g, 'Beer'), [0, 1, 2].filter(i => !g.ps[0].heroes[i].statuses.poisoned).length, g.ps[0].discardPile]); }
    const g = await mitDajan('Beer'); g.on(/Beer/, () => [], { kind: 'target' }); r.push([...await dajan(g, 'Beer'), 0, g.ps[0].discardPile]); return r;
  },
  dajanStufen: async () => {
    const r = {}; let g;
    g = await mitDajan('Dark Gear', {}, { heroes: [{ sup: ['3-Headed Giant'] }] }); g.on(/Dark Gear/, 'equip-1-0-0', { kind: 'target' }); r.darkGear = [...await dajan(g, 'Dark Gear'), g.sup(1)[0][0], g.sup(0).flat().includes('3-Headed Giant')];
    g = await mitDajan('Capture Net', {}, { heroes: [{ sup: ['3-Headed Giant'] }] }); g.on(/Capture Net/, 'equip-1-0-0', { kind: 'target' }); r.captureNet = [...await dajan(g, 'Capture Net'), g.sup(1)[0][0]];
    g = await mitDajan('Staff of Illusions', { deck: ['3-Headed Giant'] }); g.on(/Staff of Illusions/, '3-Headed Giant', { kind: 'cardGallery' }); r.staff = [...await dajan(g, 'Staff of Illusions'), g.sup(0).flat().includes('3-Headed Giant')];
    g = await mitDajan('Cool Repair', { discard: ['Vampiric Sword'] }); r.coolRepair = [...await dajan(g, 'Cool Repair'), g.sup(0).flat().includes('Vampiric Sword')];
    g = await mitDajan('Cool Presents', { hand: ['Beer', 'Heal', BIRD, 'Fireball'] }); g.on(/Cool Presents/, (pt) => pt.validTargets.filter(t => t.cardName !== 'Quick Attack').map(t => t.id), { kind: 'target' }); r.coolPresents = [...await dajan(g, 'Cool Presents'), g.ps[1].hand.length];
    return r;
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
