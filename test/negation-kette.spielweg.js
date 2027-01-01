'use strict';
// Hilfsprozess zu `negation-kette.test.js` (kein eigener Test): Negation, Schutz und Fenster mitten in einer Auflösung (Testrunde 4, 1.1.2027).
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), DE = x3('Destruction Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), DC = x3('Decay Magic'), SM = x3('Summoning Magic');
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const ja = (g, name, p) => g.on(new RegExp('^' + name), { confirmed: true }, { p, kind: 'confirm' });
const spur = (g) => process.env.SPUR && out(g.prompts.map(q => `${q.pi}:${q.kind}:${q.title}=${JSON.stringify(q.ans)}`.slice(0, 110)).join('\n'));
const hp = (g, p) => [0, 1, 2].map(i => g.hp(p, i));
const ORB = [H({ abil: [DE, SU, MA] }), H(), H()];

const SZENEN = {
  // Ein mitten in der Karte ausgelöster Effekt, der keine Creature ist (Bakhm, Smugness), wird negiert: die äußere Karte wirkt weiter
  ausgeloest: async () => {
    const r = {};
    for (const neg of [false, true]) {
      const jet = (q) => q.on(/^Cool Tech Jetpack/, neg ? { confirmed: true } : 'no', { p: 0, kind: 'confirm' });
      let g = await game({ hand: ['Fireball', 'Bird', 'Bird'], heroes: [H({ abil: [DE, SU, MA], sup: [null, 'Cool Tech Jetpack'] }), H(), H()] },
        { heroes: [H({ sur: 'Spider Avalanche', abil: [DE, MA] }), H(), H({ name: 'Bakhm, the Desert Digger' })] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0', 'hero-1-1'], { p: 0, kind: 'target' }); ja(g, 'Spider Avalanche', 1); g.on(/Bakhm/, ['hero-0-0'], { p: 1, kind: 'target' }); jet(g);
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); spur(g); r['Bakhm ' + neg] = [hp(g, 0), hp(g, 1)];
      g = await game({ hand: ['Flame Avalanche', 'Bird', 'Bird'], heroes: [H({ abil: [DE, SU, MA], sup: [null, 'Cool Tech Jetpack'] }), H(), H()] },
        { heroes: [H({ name: 'Thunderstruck Waflav', abil: [x3('Smugness')] }), H(), H()] }, { phase: 3 });
      g.on(/Smugness/, ['hero-0-0'], { p: 1, kind: 'target' }); jet(g);
      await g.play(0, 'Flame Avalanche', { hero: 0 }); await g.settle(); r['Smugness ' + neg] = [hp(g, 0), hp(g, 1)];
    }
    return r;
  },
  // Crimson Web, im Trefferfenster negiert: Ablage statt offen in der Surprise Zone
  crimsonWeb: async () => {
    const r = {};
    for (const abwehr of ['MOE Shield', 'Anti Magic Shield', 'Divine Gift of Rain']) {
      const g = await game({ hand: ['Fireball', abwehr], heroes: ORB }, { heroes: [H({ sur: 'Crimson Web', abil: [DC, MA] }), H(), H()] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0'], { p: 0, kind: 'target' }); ja(g, 'Crimson Web', 1); ja(g, abwehr, 0);
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle();
      r[abwehr] = [g.ps[1].surpriseZones[0].length, g.ps[1].discardPile.includes('Crimson Web'), g.hp(1, 0)];
    }
    return r;
  },
  // Spike Trap, von Magic Mirror negiert: der Fireball darunter trifft beide Ziele
  spikeTrap: async () => {
    const r = {};
    for (const falle of ['Spike Trap']) for (const spiegel of [false, true]) {
      const g = await game({ hand: ['Fireball'], heroes: [H({ abil: [DE, SU, MA], sur: spiegel ? 'Magic Mirror' : undefined }), H(), H()] }, { heroes: [H({ sur: falle, abil: [DE, DC, SM] }), H({ abil: [MA] }), H()] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0', 'hero-1-1'], { p: 0, kind: 'target' }); ja(g, falle, 1); ja(g, 'Magic Mirror', 0); g.on(new RegExp(falle), 'no', { p: 0, kind: 'confirm' });
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); spur(g); r[falle + ' ' + spiegel] = hp(g, 1);
    }
    return r;
  },
  // Cool Rescuer Monia: der bezahlte Schutz übersteht eine Reaction mitten in der Karte
  monia: async () => {
    const r = {};
    for (const reaktion of [false, true]) {
      const g = await game({ hand: ['Flame Avalanche'], heroes: ORB }, { hand: ['Bird', 'Bird', 'Heal', 'Heal', ...(reaktion ? ['Fireshield'] : [])],
        heroes: [H({ abil: [DE, MA] }), H({ sup: ['Lunatic Golem'] }), H({ name: 'Cool Rescuer Monia' })] }, { phase: 3, mut: q => { q.gs.heroFlags = { '1-2': { moniaProtection: true } }; } });
      let n = 0; g.rules.push({ p: 1, kind: 'optionPicker', always: true, a: ep => (/Rescue/.test(ep.title || '') ? (n++ ? { cancelled: true } : { optionId: 'save-all' }) : { cancelled: true }) }); ja(g, 'Fireshield', 1);
      await g.play(0, 'Flame Avalanche', { hero: 0 }); await g.settle();
      r[reaktion] = [n, g.sup(1)[1][0] || '-', !g.ps[1].hand.includes('Fireshield')];
    }
    return r;
  },
  // Fenster derselben Art liegen ineinander: Rocket Sneeze verteilt Schaden → Last Second Escape; Core Explosion tötet eine Creature → deren Core Explosion
  fenster: async () => {
    const r = {};
    let g = await game({ hand: ['Magic Arrows', 'Rocket Sneeze'], heroes: ORB }, { hand: ['Last Second Escape'], heroes: [H(), H({ hp: 30, abil: [MA] }), H()] }, { phase: 3 });
    const fragen = []; g.rules.push({ kind: 'confirm', always: true, a: ep => { fragen.push(`${ep.ownerIdx}:${ep.title}`); return /Rocket/.test(ep.title) ? { confirmed: true } : { cancelled: true }; } });
    g.on(/Magic Arrows/, ['hero-1-0'], { p: 0, kind: 'target' }); await g.play(0, 'Magic Arrows', { hero: 0 }); await g.settle(); r.rocketSneeze = [fragen.includes('0:Rocket Sneeze'), fragen.includes('1:Last Second Escape')];
    g = await game({ hand: ['Fireball', 'Core Explosion'], heroes: [H({ abil: [DE, SU, MA], sup: ['Cheeky Monkee'] }), H(), H()] }, { hand: ['Core Explosion'], heroes: [H({ abil: [DE, MA, SU], sup: ['Skeleton Reaper'] }), H(), H()] }, { phase: 3 });
    const f2 = []; g.rules.push({ kind: 'confirm', always: true, a: ep => { f2.push(ep.ownerIdx); return ep.ownerIdx === 1 ? { confirmed: true } : { cancelled: true }; } }); g.on(/Fireball/, ['equip-1-0-0'], { p: 0, kind: 'target' });
    await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); spur(g); if (process.env.SPUR) out(JSON.stringify([g.sup(0), g.sup(1), hp(g, 0)])); r.coreExplosion = f2;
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
