'use strict';
// Hilfsprozess zu `sod-4.test.js` (kein eigener Test): leichte Fehler aus PP SOD in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic'), DE = x3('Decay Magic');
const NULL = 'Null, the Mage Slayer', L = 'Layn, Defender of Deri', LM = "Layn, Master of Deri's Relic", HA = 'Earth-Shattering Hammer, Relic of Deri', BIRD = 'Bird', TOR = 'Defending the Gate';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const kp = (g, p, h, s) => { const i = g.inst(p, h, s); return i ? g.e.creatureCurrentHp(i) : null; };
const siege = { heroes: [{ sup: ['Siege'] }] };

const X = '???, the Shapeshifter', SPY = "Spy in the Enemy's Camp", CT = 'Cannon Tower';
const akt = (g, p, name) => (g.state[p].activatableCreatures || []).filter(c => c.cardName === name).map(c => c.canActivate);
const dran = (g, p, name) => { const l = g.state[p].heroPlayableCards || {}; return Object.values(l.own || l).some(x => Array.isArray(x) && x.includes(name)); };

const SZENEN = {
  // 1) verwandelt besiegt und im selben Zug wiederbelebt → wieder ???, ohne Layns Effekt
  wiederbelebt: async () => {
    const g = await game({ hand: [L, BIRD], heroes: [{ name: X, hp: 30 }] }, {}, { phase: 2 }); await g.heroFx(0, 0); const h = g.ps[0].heroes[0], v = h.name;
    await g.run(g.e.actionDealDamage({ name: 't', owner: 1, heroIdx: 1, controller: 1 }, h, 50, 'attack')); await g.settle(); await g.run(g.e.actionReviveHero(0, 0, 100, { source: 'x' })); await g.settle();
    await g.phase(3); await g.play(0, BIRD, { hero: 1 }); return [v, h.name, h.hp, kp(g, 0, 1, 0), g.ps[0].discardPile.filter(c => c === L).length];
  },
  // 2) Shattering Strike: das Folgefenster nennt den Schaden mit Warhorse
  shattering: async () => {
    const g = await game({ hand: ['Shattering Strike'], heroes: [{ atk: 100, abil: [KF], sup: ['Warhorse'] }] }, { heroes: [{ sup: [BIRD, 'Cavalry', 'Cute Bird'] }] }, { phase: 3 });
    g.on(/Shattering/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Shattering Strike'); return g.find(/Choose another opponent's Creature/).map(p => /deal 150 damage/.test(p.msg));
  },
  // 3) Field Standard bietet gleichnamige Creatures einzeln an, nimmt aber höchstens eine je Name
  standard: async () => {
    const r = [];
    for (const wahl of [['equip-0-1-0'], ['equip-0-0-0', 'equip-0-1-0']]) {
      const g = await game({ hand: ['Field Standard', BIRD, BIRD, BIRD], gold: 20, heroes: [{ sup: ['Drill Sergeant'] }, { sup: ['Drill Sergeant'] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); await g.creature(0, 1, 0);
      let z = null; g.on(/Field Standard/, (pt) => { z = pt.validTargets.length; return wahl; }, { kind: 'target' }); await g.play(0, 'Field Standard'); r.push([z, akt(g, 0, 'Drill Sergeant').length, [0, 1].map(h => g.gs.hoptUsed[`creature-effect:${g.inst(0, h, 0).id}`] !== g.gs.turn)]);
    }
    return r;
  },
  // 4) Gravedigger bei leerem Gegnerdeck
  gravedigger: async () => {
    const r = []; for (const leer of [false, true]) { const g = await game({ heroes: [{ sup: ['Gravedigger'] }] }, {}, { phase: 2 }); if (leer) g.ps[1].mainDeck.length = 0; await g.settle(); const a = akt(g, 0, 'Gravedigger'); r.push([a, await g.creature(0, 0, 0), g.ps[1].discardPile.length]); } return r;
  },
  // 5) Spike Trap: wer „2 abwerfen" wählt, darf mit Ambush the Scout antworten und behält die Karten
  spikeAmbush: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) {
      const g = await game({ hand: ['Quick Attack', BIRD, BIRD, 'Ambush the Scout'], heroes: [{ abil: [KF, DE] }] }, { hand: [BIRD, BIRD, BIRD], heroes: [{ abil: [MA, DE], sur: 'Spike Trap' }] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); g.on(/Ambush/, ja, { kind: 'confirm' }); await g.play(0, 'Quick Attack');
      r.push([zahl(g, /Activate Ambush/), g.ps[0].hand.filter(c => c === BIRD).length, g.ps[1].hand.length, g.hp(1, 0) < 400, g.hp(0, 0)]);
    }
    return r;
  },
  // 6) Spy: Cardinal Beasts sind „unaffected by all cards and effects" — kein Angebot, keine Marke
  spyCardinal: async () => {
    const g = await game({ hand: [SPY], heroes: [{ abil: [DE, MA, SU] }] }, { hand: ['Cardinal Beast Baihu'], heroes: [{ abil: [SM, SM] }] }, { phase: 3, active: 1 });
    await g.play(1, 'Cardinal Beast Baihu'); const da = !!g.inst(1, 0, 0); while (g.gs.activePlayer === 1) await g.end(); return [da, zahl(g, /Activate Spy/), akt(g, 0, 'Cardinal Beast Baihu')];
  },
  // 7) Spy: Creature unter meinem Hero, den der Gegner übernommen hat — in meinem Zug benutzbar, danach wieder seine
  spyHeim: async () => {
    const g = await game({ hand: [SPY], heroes: [{ abil: [DE, DM, MA] }, { abil: [SM] }] }, { hand: [CT] }, { phase: 3, active: 1 }); await klau(g, 1, 0, 1);
    await g.play(1, CT, { hero: 1, heroOwner: 0, charmedOwner: 0 }); const da = !!g.inst(0, 1, 0); while (g.gs.activePlayer === 1) await g.end();
    const a = akt(g, 0, CT); g.on(/Cannon Tower/, 'hero-1-0', { kind: 'target' }); const ok = await g.creature(0, 1, 0); const i = g.inst(0, 1, 0); return [da, a, ok, g.hp(1, 0), i.controller, i.owner, i.stolenBy ?? null];
  },
  // 8+9) Prayer: unter Zieh-Sperre und mit leerem Deck nicht aktivierbar
  prayer: async () => {
    const r = [];
    for (const fall of ['normal', 'drawLocked', 'handLocked', 'leer']) {
      const g = await game({ hand: ['Fighting', 'Charme'], heroes: [{ sup: ['Prayer'] }] }, {}, { phase: 2 }); if (fall === 'leer') g.ps[0].mainDeck.length = 0; else if (fall !== 'normal') g.ps[0][fall] = true;
      const v = g.ps[0].hand.length; const a = await g.equip(0, 0, 0); r.push([fall, a !== false, g.ps[0].discardPile.length, g.ps[0].hand.length - v]);
    }
    return r;
  },
  // 10) Mass Routing ohne passende Creature ist grau
  massRouting: async () => {
    const r = [];
    for (const sup of [[], [CT], [BIRD], ['Cardinal Beast Baihu']]) { const g = await game({ hand: ['Mass Routing'], heroes: [{ abil: [['Decay Magic']] }] }, { heroes: [{ sup }] }, { phase: 3 }); const d = dran(g, 0, 'Mass Routing'); r.push([sup[0] || null, d, await g.play(0, 'Mass Routing') !== false]); }
    return r;
  },
  // 11) unter Siege: Cute Annoyance Mini und Lunatic Cycle - New Moon werfen nichts für nichts ab
  siegeAbwurf: async () => {
    const r = [];
    for (const s of [{}, siege]) {
      { const g = await game({ hand: ['Bluff'], deck: ['Quick Attack', 'Cute Bird', 'Cute Cat'], heroes: [{ name: 'Cute Annoyance Mini' }] }, s, { phase: 2 }); await g.heroFx(0, 0); r.push(['Mini', g.ps[0].discardPile.length > 0]); }
      { const g = await game({ hand: ['Bluff'], deck: ['Quick Attack', 'Lunatic Cycle - Full Moon'], heroes: [{ sup: ['Lunatic Cycle - New Moon'] }] }, s, { phase: 2 }); await g.equip(0, 0, 0); r.push(['New Moon', g.ps[0].discardPile.length > 0]); }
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
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
