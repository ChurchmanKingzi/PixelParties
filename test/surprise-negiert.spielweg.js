'use strict';
// Hilfsprozess zu `surprise-negiert.test.js` (kein eigener Test): wird eine Surprise/Reaction negiert, die mitten in einer Karte antwortet, gilt das nur ihr — die Karte, auf die sie antwortet, löst normal auf (1.1.2027).
const { game, out, errs } = require('./partie.spielweg.js');
const D3 = (n) => Array(3).fill(n), DC = D3('Decay Magic'), MA = D3('Magic Arts'), SU = D3('Support Magic'), DE = D3('Destruction Magic'), KF = D3('Fighting'), SM = D3('Summoning Magic');
const PLAGUE = 'Tier 3 - Plague', SPINNEN = 'Spider Avalanche';
/** `karte` auf Alleria, die mit `surprise` antwortet; `abwehr` (oder null) negiert diese. Ergebnis: HP-Verlust der gegnerischen Heroes, meiner, Abwehrkarte verbraucht, `karte` abgelegt. */
const lauf = async (karte, abwehr, { ziel, hero = 0, surprise = SPINNEN, abil = [DE] } = {}) => {
  const st = { poisoned: { stacks: 2, appliedBy: 0, appliedTurn: 3 } };
  const g = await game({ hand: [karte, ...(abwehr ? [abwehr] : [])], heroes: [{ abil: [DC, MA, DE] }, { abil: [SU, MA] }, { abil: [KF, SU, SM] }] },
    { heroes: [{ name: 'Alleria, the Queen of Spiders', hp: 900, maxHp: 900, abil, sur: surprise, sup: ['Blue-Ice Dragon'], st }, { hp: 900, maxHp: 900, st }, { hp: 900, maxHp: 900, st }] }, { phase: 3 });
  g.on(new RegExp(surprise), { confirmed: true }, { p: 1, kind: 'confirm' }); if (abwehr) g.on(new RegExp(abwehr), { confirmed: true }, { p: 0, kind: 'confirm' });
  if (ziel) g.on(new RegExp(karte), [ziel], { kind: 'target' });
  await g.play(0, karte, { hero }); await g.settle();
  return [[0, 1, 2].map(i => 900 - g.hp(1, i)), g.ps[0].heroes.map(h => h.maxHp - h.hp), abwehr ? !g.ps[0].hand.includes(abwehr) : null, g.ps[0].discardPile.includes(karte)];
};

const SZENEN = {
  plague: async () => [await lauf(PLAGUE, null), await lauf(PLAGUE, 'MOE Shield')],
  spells: async () => [await lauf('Flame Avalanche', 'MOE Shield'), await lauf('Icebolt', 'Anti Magic Shield', { ziel: 'hero-1-0' })],
  attack: async () => [await lauf('Quick Attack', 'Divine Gift of Rain', { ziel: 'hero-1-0', hero: 2 })],
  tearRiver: async () => [await lauf('Quick Attack', 'Anti Magic Shield', { ziel: 'hero-1-0', hero: 2, surprise: 'Mountain Tear River' })],
  // Ohne Surprise davor negiert MOE Shield den Zauber selbst weiterhin ganz
  direkt: async () => {
    const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DE] }] }, { hand: ['MOE Shield'], heroes: [{ hp: 900, maxHp: 900, abil: [SU] }, {}, {}] }, { phase: 3 });
    g.on(/MOE/, { confirmed: true }, { p: 1, kind: 'confirm' }); await g.play(0, 'Flame Avalanche', { hero: 0 }); return [900 - g.hp(1, 0), g.ps[1].hand.includes('MOE Shield')];
  },
  // Enhanced Guard Dog negiert Afflicted Pests, nicht den Attachment-Spell, auf den sie antwortet: er zählt als gewirkt (`afterSpellResolved`)
  guardDog: async () => {
    const r = [];
    for (const dog of [false, true]) {
      const g = await game({ hand: ['Curse', ...(dog ? ['Enhanced Guard Dog'] : [])], heroes: [{ abil: [DC, SM], sup: ['Club of Gobbo'] }, {}, {}] }, { heroes: [{ abil: [DC, SM], sur: 'Afflicted Pests' }, {}, {}] }, { phase: 3 });
      const gewirkt = [], runHooks = g.e.runHooks; g.e.runHooks = function (h, c) { if (h === 'afterSpellResolved') gewirkt.push(c.spellName); return runHooks.apply(this, arguments); };
      g.on(/Pests/, { confirmed: true }, { p: 1, kind: 'confirm' }); g.on(/Pests/, ['equip-0-0-0'], { p: 1, kind: 'target' }); g.on(/Guard Dog/, { confirmed: true }, { p: 0, kind: 'confirm' }); g.on(/Curse/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Curse', { hero: 0 }); await g.settle();
      r.push([gewirkt.includes('Curse'), g.sup(0)[0][0] || '-', g.ps[1].supportZones.flat(2).includes('Curse')]);
    }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2), R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(R[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  process.exit(0);
})();
