'use strict';
// Eine Namenssperre („you cannot play … cards with that name", `ps._creationLockedNames`) gilt für jeden Weg ins Spiel. Je Weg zweimal gespielt: ohne und mit Sperre.
// NUR=<regex> beschränkt auf einzelne Wege, W=1 zeigt die Fragen. `node test/namenssperre.spielweg.js`
const { game, out, DB } = require('./partie.spielweg.js');
const x = (s) => [s, s, s];
const MA = x('Magic Arts'), SM = x('Summoning Magic'), SU = x('Support Magic'), DM = x('Destruction Magic'), DE = x('Decay Magic');
const GS = 'Vampiric Sword', BIRD = 'Bird', AREA = 'Acid Rain';

// Name: [Karte, Aufbau { hero, abil, sup, h2 (zweiter Hero), hand, deck, discard, potions, phase, sur }, Aktion]
const WEGE = {
  'Psychic Scout': [BIRD, { sup: ['Psychic Scout'], hand: [BIRD], abil: [SM] }, g => g.creature(0, 0, 0)],
  'Necromancy': ['Elven Forager', { abil: [x('Necromancy'), SM], discard: ['Elven Forager'] }, g => g.freeAbility(0, 0, 0)],
  'Monster in a Bottle': [BIRD, { hand: ['Monster in a Bottle', BIRD], abil: [SM] }, g => g.play(0, 'Monster in a Bottle')],
  'Create Illusion': [BIRD, { hand: ['Create Illusion'], deck: [BIRD], abil: [MA], phase: 3 }, g => g.play(0, 'Create Illusion')],
  'Cardinal Beast Xuanwu': [BIRD, { sup: ['Cardinal Beast Xuanwu'], discard: [BIRD], abil: [SM] }, g => g.creature(0, 0, 0)],
  'Layn': ['Elven Forager', { hero: "Layn, Master of Deri's Relic", discard: ['Elven Forager', 'Elven Forager'] }, g => g.heroFx(0, 0)],
  'Legendary Explorer Dajan': [GS, { hero: 'Legendary Explorer Dajan', deck: [GS], phase: 3 }, g => g.heroFx(0, 0)],
  'Weapon Collecting Wight': ['Cute Crown', { sup: ['Weapon Collecting Wight'], discard: ['Cute Crown'] }, g => g.creature(0, 0, 0)],
  'Future Tech Gunslinger Riffel': [GS, { hero: 'Future Tech Gunslinger Riffel', discard: [GS], deck: [GS] }, g => g.heroFx(0, 0)],
  'Cool Repair': [GS, { hand: ['Cool Repair'], discard: [GS] }, g => g.play(0, 'Cool Repair')],
  'Planet in a Bottle': [AREA, { hand: ['Planet in a Bottle'], deck: [AREA] }, g => g.play(0, 'Planet in a Bottle')],
  'Reality Crack': [AREA, { hand: ['Reality Crack'], deck: [AREA], abil: [MA], area: 'Slippery Ice', phase: 3 }, g => g.play(0, 'Reality Crack')],
  'Masterpiece': ['Jumper Spider', { hand: ['Masterpiece'], deck: ['Jumper Spider'], abil: [MA, SU, SM], phase: 3 }, g => g.play(0, 'Masterpiece')],
  'Trapping': ['Jumper Spider', { abil: [x('Trapping')], deck: ['Jumper Spider'] }, g => g.freeAbility(0, 0, 0)],
  'Tempeluna': ['Fern, the Ship Slave', { hero: 'Tempeluna, the Convergence Fairy', hand: Object.values(DB).filter(c => c.cardType === 'Hero' && /Fairy/.test(c.name)).slice(0, 1).map(c => c.name) }, g => g.heroFx(0, 0)],
  'The Shapeshifter': ['Ingo, Investor of Evil', { hero: '???, the Shapeshifter', deck: ['Ingo, Investor of Evil'] }, g => g.heroFx(0, 0)],
  'True Form': ['Ingo, Investor of Evil', { hand: ['True Form', 'Ingo, Investor of Evil'], abil: [MA, SU, SM], phase: 3 }, g => g.play(0, 'True Form')],
};
WEGE.Tempeluna[0] = WEGE.Tempeluna[1].hand[0];

const liegt = (g, X) => {
  const p = g.ps[0];
  return [p.supportZones, p.surpriseZones, p.abilityZones, g.gs.areaZones].some(z => (z || []).flat(9).includes(X)) || p.heroes.some(h => h.name === X || JSON.stringify(h).includes(JSON.stringify(X)));
};
(async () => {
  const aus = {};
  for (const [name, [X, o, tun]] of Object.entries(WEGE)) {
    if (process.env.NUR && !new RegExp(process.env.NUR).test(name)) continue;
    const zeile = [];
    try {
      for (const sperre of [false, true]) {
        const g = await game({ hand: [...(o.hand || []), 'Beer', 'Quick Attack', 'Coffee'], deck: [...(o.deck || []), 'Fireball', 'Heal', 'Icebolt', 'Haste'], discard: o.discard || [], gold: 60, area: o.area,
          heroes: [{ name: o.hero, abil: o.abil || [], sup: o.sup || [] }, {}, {}] }, { heroes: [{ hp: 400 }, {}, {}] }, { phase: o.phase || 2 });
        if (sperre) g.ps[0]._creationLockedNames = new Set([X]);
        await tun(g); await g.settle();
        if (process.env.W) out(name, sperre, g.prompts.map(p => p.kind + ':' + p.title + '=' + JSON.stringify(p.ans)).join(' > ').slice(0, 400), g.warn.join().slice(0, 200));
        zeile.push(liegt(g, X));
      }
      aus[name] = zeile;
    } catch (e) { aus[name] = { fehler: String(e.stack).slice(0, 500) }; }
  }
  // Sperren, die nur die Hand meinen (Knight of Kings [W]: „cannot play … from their hand"), lassen den Weg aus dem Deck offen.
  if (!process.env.NUR || /Hand/.test(process.env.NUR)) {
    const g = await game({ hand: ['Beer'], deck: [GS, 'Fireball', 'Heal'], gold: 60, heroes: [{ name: 'Legendary Explorer Dajan' }, {}, {}] }, {}, { phase: 3 });
    g.ps[0]._handPlayLock = { turn: g.gs.turn };
    await g.heroFx(0, 0); await g.settle();
    aus['nur die Hand'] = [liegt(g, GS), g.e.isHandPlayLocked(0, 'Beer')];
  }
  out('ERGEBNIS ' + JSON.stringify(aus)); process.exit(0);
})();
