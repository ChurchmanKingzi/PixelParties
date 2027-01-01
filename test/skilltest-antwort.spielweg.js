'use strict';
// Hilfsprozess zu `skilltest-antwort.test.js` (kein eigener Test): vier Spieler, S0 am Zug greift S1 an, S1 antwortet. „Your opponent" ist S0, nicht der nächste Sitz S2.
const { st, x3, out, errs, FERTIG } = require('./partie-skilltest.spielweg.js');
const H = (o = {}) => ({ hp: 900, ...o });
const AB = ['Destruction Magic', 'Magic Arts', 'Decay Magic'].map(x3);

async function lauf(karte, { surprise = false, hp1 = 900, plan = false } = {}) {
  const g = await st([0, 1, 2, 3].map(k => ({
    hand: k === 0 ? ['Fireball', ...(plan ? ["The Master's Plan"] : []), 'Bird', 'Beer'] : k === 1 ? [...(surprise ? [] : [karte]), ...(plan ? ["The Master's Plan"] : []), 'Bird', 'Beer'] : ['Bird', 'Beer', 'Heal'],
    gold: 60, heroes: [H({ abil: AB, sup: ['Bird'] }), H({ abil: k === 1 ? AB : [], sup: ['Cute Dog'], ...(k === 1 && surprise ? { sur: karte } : {}) }), H({ abil: k === 1 ? [x3('Support Magic')] : [] })],
  })));
  for (let k = 0; k < 4 && g.gs.activePlayer !== 0; k++) await g.pass();
  g.ps[1].heroes[1].hp = hp1; g.wen = 0;
  const vorher = g.ps.map(p => p.hand.length), ziele = ['hero-1-1', ...(hp1 === 900 ? ['hero-1-0'] : [])], gefragt = [];
  await g.play(0, 'Fireball', { heroIdx: 0 }, f => {
    const titel = f.ep?.title || '';
    if (f.pi !== 1 && (titel + (f.pt?.config?.title || '') + (f.pt?.config?.description || '')).includes(karte)) gefragt.push(f.pi);
    if (f.art === 'ziel' && f.pi === 0) return ziele.filter(i => f.pt.validTargets.some(t => t.id === i && !t.ineligible)).slice(0, f.pt.config?.maxTotal || f.pt.config?.max || 2);
    if (f.art !== 'confirm') return undefined;
    if (plan && /Master/.test(titel)) return { confirmed: f.pi === 0 ? true : f.pi === 1 && !/Front/.test(f.ep.message || '') };
    return f.pi === 1 && titel.startsWith(karte) ? { confirmed: true } : { cancelled: true };
  });
  const r = g.ps.map((p, i) => p.hand.length - vorher[i]);
  const hp = g.ps.map(p => p.heroes.reduce((s, h) => s + Math.max(0, h.hp), 0));
  g.zu();
  return { hand: r, hp, gefragt };
}

(async () => {
  const R = {};
  const S = {
    frontSoldier: async () => (await lauf('Front Soldier', { plan: true })).hand,          // S0: Fireball und The Master's Plan gespielt, 2 gezogen
    spikeTrap: async () => [...new Set((await lauf('Spike Trap', { surprise: true })).gefragt)],         // wer darf abwerfen
    reversePrism: async () => [...new Set((await lauf('Reverse Prism')).gefragt)],
    lootTheLeftovers: async () => (await lauf('Loot the Leftovers', { hp1: 50 })).hand,   // wem wird gestohlen
    punchInTheBox: async () => (await lauf('Punch in the Box')).hp,
  };
  for (const [k, f] of Object.entries(S)) {
    if (process.argv[2] && process.argv[2] !== k) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
  }
  // Rocket Sneeze („a target your opponent controls"): jeder Gegner des Getroffenen wird gefragt, der Schaden geht an den Getroffenen
  {
    errs.length = 0;
    const g = await st([0, 1, 2, 3].map(k => ({ hand: k === 0 ? ['Magic Arrows', 'Beer'] : k === 1 ? ['Rocket Sneeze', 'Beer'] : ['Beer'], gold: 60, heroes: [H({ abil: AB }), H(), H()] })));
    for (let k = 0; k < 4 && g.gs.activePlayer !== 0; k++) await g.pass();
    await g.play(0, 'Magic Arrows', { heroIdx: 0 }, f => (f.art === 'ziel' && f.pi === 0 ? ['hero-3-1'] : f.art === 'confirm' ? { confirmed: (f.ep.title || '').startsWith('Rocket Sneeze') && f.pi === 1 } : undefined));
    R.rocketSneeze = errs.length ? { fehler: errs[0].slice(0, 600) } : g.ps.map(p => p.heroes.map(h => 900 - h.hp)); g.zu();
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  FERTIG();
})();
