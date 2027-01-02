'use strict';
// Hilfsprozess zu `fristen-runde7.test.js` (kein eigener Test): Dauer von Wirkungen, Funde aus Testrunde 7 (2.1.2027).
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, DC, SM, FI, SU] = ['Destruction Magic', 'Magic Arts', 'Decay Magic', 'Summoning Magic', 'Fighting', 'Support Magic'].map(x3);
const Z = 'Zamorin, the Spice Rajah', LOCKE = 'Locke, the Unseen Saboteur', NULL = 'Null, the Mage Slayer', ZHU = 'Guardian Beast Zhu', BISHOP = 'Bishop of Kings [B]';
const H = (o = {}) => ({ name: Z, hp: 900, maxHp: 900, atk: 10, ...o });
const ziel = (g, re, id, p = 0) => g.on(re, id, { p, kind: 'target', always: true });
const weg = async (g, name, von) => { const i = g.e.cardInstances.find(c => c.name === name && c.zone === 'support'); await g.run(g.e.actionDestroyCard({ name: 'Disintegrate', owner: von, controller: von, heroIdx: 0 }, i)); await g.settle(); };
const TIERE = ['Guardian Beast Gou', 'Guardian Beast Ji', 'Guardian Beast Long', ...Array(6).fill('Bird')];
const zhu = (g, p, h) => {
  g.on(/Zhu/, ep => ({ selectedCards: [...ep.cards].sort((a, b) => /Guardian/.test(b.name) - /Guardian/.test(a.name)).slice(0, ep.selectCount || ep.maxSelect || 8).map(c => c.name) }), { p, always: true, kind: 'cardGalleryMulti' });
  return g.creature(p, h, 0);
};
/** Zugnummern (ab jetzt, `n` Züge), in denen `an()` gilt; `vor[zug]` läuft zu Beginn dieses Zuges. */
async function verlauf(g, n, an, vor = {}) {
  const r = [];
  for (let k = 0; k < n; k++) { const t = g.gs.turn; await vor[t]?.(); if (an()) r.push(t); await g.end(); }
  return r;
}
const negiert = (g, p = 1, h = 0) => () => !!g.ps[p].heroes[h].statuses.negated;

const SZENEN = {
  // Nr. 10, 11: [Zhu von niemandem, von mir (Gegnerzug 6 entfällt), vom Gegner (mein Zug 7 entfällt)] → Züge, in denen die Wirkung gilt
  uebersprungen: async () => {
    const r = {};
    for (const q of ['Locke', 'Sparky', 'Jack']) for (const wer of ['niemand', 'ich', 'Gegner']) {
      const held = { Locke: LOCKE, Sparky: Z, Jack: 'Jack, the Crooked Killer' }[q];
      const g = await game({ hand: ['Sparky Slime', 'Attack'], discard: TIERE, heroes: [H({ name: held, abil: [SM, FI], sup: [ZHU] }), H(), H()] }, { discard: TIERE, heroes: [H({ hp: q === 'Jack' ? 10 : 900 }), H({ sup: [ZHU] }), H()] }, q === 'Locke' ? { phase: 2, active: 1, turn: 4 } : { phase: 3, turn: 5 });
      g.on(/Locke/, 'hero-1-0', { kind: 'target', p: 0 }); g.on(/Locke/, 'no', { kind: 'target', p: 0, always: true }); ziel(g, /Sparky|Attack/, 'hero-1-0');
      if (q === 'Locke') await g.end(); else if (q === 'Sparky') await g.play(0, 'Sparky Slime', { hero: 0, slot: 1 }); else await g.play(0, 'Attack', { hero: 0 });
      const an = q === 'Jack' ? () => g.e.heroBlocksTargeting(0, 0, { casterIdx: 1, cardName: 'Fireball', cardType: 'Spell' }) || g.e.heldUnwaehlbar(0, 0) : negiert(g);
      r[q] = [...(r[q] || []), await verlauf(g, 4, an, { 5: () => wer === 'ich' && (g.gs.currentPhase = 2, zhu(g, 0, 0)), 6: () => wer === 'Gegner' && zhu(g, 1, 1) })];
    }
    return r;
  },
  // Locke, von Reflection auf seinen eigenen Hero gelenkt: bis zum Beginn seines nächsten Zuges [Züge; danach immun]
  umgelenkt: async () => {
    const g = await game({ heroes: [H({ name: LOCKE }), H(), H()] }, { heroes: [H({ abil: [MA, SU], sur: 'Reflection' }), H(), H()] }, { phase: 2, active: 1, turn: 4 });
    g.on(/Locke/, 'hero-1-0', { kind: 'target', p: 0 }); g.on(/Locke/, 'no', { kind: 'target', p: 0, always: true }); ziel(g, /Reflection/, 'hero-0-1', 1); await g.end(); let immun = null;
    return [await verlauf(g, 3, negiert(g, 0, 1), { 7: () => { immun = !!g.ps[0].heroes[1].statuses.immune; } }), immun];
  },
  // Locke kann denselben Hero nicht zwei Züge hintereinander treffen: nach dem Ablauf ist er immun
  immun: async () => {
    const g = await game({ heroes: [H({ name: LOCKE }), H(), H()] }, {}, { phase: 2, active: 1, turn: 4 }); ziel(g, /Locke/, 'hero-1-0'); await g.end();
    return verlauf(g, 6, negiert(g));
  },
  // Nr. 8, 45, 46: mehrere Negationen nebeneinander (Quelle geht zu Beginn des genannten Zuges) → negierte Züge
  nebeneinander: async () => {
    const r = {};
    const hero = async (k, wegIn, vorher, karte, gehend, von) => {
      const g = await game({ hand: ['Sparky Slime', 'Attack', 'Decisive Defeat'], area: gehend === BISHOP ? 'Board of Kings' : undefined, heroes: [H({ name: NULL, abil: [FI, SM, DC], sup: [null, 'Knight of Kings [W]'] }), H({ sup: gehend === BISHOP ? [BISHOP] : [], abil: [DC] }), H()] }, {}, { phase: 3 });
      ziel(g, /./, 'hero-1-0'); if (vorher) await g.play(0, vorher, { hero: 1 }); g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; await g.play(0, karte, { hero: 0, slot: 0 }); await g.settle();
      r[k] = await verlauf(g, 7, negiert(g), { [wegIn]: () => weg(g, gehend, von) });
    };
    await hero('Bishop+Sparky', 7, null, 'Sparky Slime', BISHOP, 0); await hero('Bishop+Null', 7, null, 'Attack', BISHOP, 0); await hero('Bishop+Null spät', 10, null, 'Attack', BISHOP, 0);
    await hero('Decisive Defeat+Null', 7, 'Decisive Defeat', 'Attack', 'Decisive Defeat', 1);
    for (const [k, erst] of [['Golem+Null', true], ['Null+Golem', false]]) {
      const g = await game({ hand: ['Attack'], heroes: [H({ name: NULL, abil: [FI] }), H({ sup: ['Water Golem'] }), H()] }, { heroes: [H({ sup: ['Cannon Tower'] }), H(), H()] }, { phase: 3 }); ziel(g, /./, 'equip-1-0-0');
      const golem = async () => { g.inst(0, 1, 0).counters._golemTarget = { type: 'creature', instId: g.inst(1, 0, 0).id }; await g.run(g.e.runHooks('onPhaseStart', { phase: 'x', phaseIndex: 3, _skipReactionCheck: true })); await g.settle(); };
      if (erst) await golem(); await g.play(0, 'Attack', { hero: 0 }); if (!erst) await golem();
      r[k] = await verlauf(g, 7, () => !!g.inst(1, 0, 0)?.counters.negated, { [erst ? 7 : 11]: () => weg(g, 'Water Golem', 1) });
    }
    return r;
  },
  // Nr. 9: Burn zu Beginn des Zuges NACH der Frist zählt nicht mehr dazu; Cloud Pillow („until the beginning …") umfasst ihn [Schaden je Zugbeginn]
  brand: async () => {
    const r = {};
    for (const [n, o] of Object.entries({
      'Cloud in a Bottle': { active: 1, opfer: 0, h0: 'Cloud in a Bottle' }, 'Cloud Pillow': { opfer: 0, h0: 'Cloud Pillow' }, 'Disruption Ray': { opfer: 1, h0: 'Disruption Ray' }, Rool: { active: 1, opfer: 1, held: 'Rool, the Troll Guard' },
    })) for (const art of ['hero', 'creature']) {
      if (n === 'Rool' && art === 'creature') continue;
      const g = await game({ hand: o.h0 ? [o.h0] : [], heroes: [H({ name: o.held || Z, abil: [FI, MA, DC], sup: ['Cannon Tower'] }), H(), H()] }, { hand: ['Attack'], heroes: [H({ abil: [FI, MA, DE], sup: ['Cannon Tower'] }), H(), H()] }, { phase: 3, active: o.active ?? 0, turn: o.active ? 6 : 5 });
      const held = art === 'hero', b = o.opfer, id = held ? `hero-${b}-0` : `equip-${b}-0-0`, hp = () => held ? g.hp(b, 0) : g.hp(b, 0, 0);
      if (held) g.ps[b].heroes[0].statuses.burned = { permanent: true, appliedTurn: 4 }; else Object.assign(g.inst(b, 0, 0).counters, { burned: 1, currentHp: 900, maxHp: 900 });
      g.on(/Cloud in/, 'yes', { p: 0 }); ziel(g, /./, n === 'Rool' ? 'hero-0-0' : id, o.active ?? 0); if (n === 'Cloud Pillow') g.gs.currentPhase = 2;
      await g.play(o.active ?? 0, o.active ? 'Attack' : o.h0, { hero: 0 }); await g.settle(); const s = []; let v = hp();
      for (let k = 0; k < 4; k++) { await g.end(); s.push(v - hp()); v = hp(); }
      r[`${n} ${art}`] = s;
    }
    return r;
  },
  // Nr. 47: Schaden am Ende des letzten geschützten Zuges [Storm Piano: HP-Verlust je Zugende; Cheat Chair: HP, Schutz danach weg]
  zugende: async () => {
    const g = await game({ area: 'Blood Rock', heroes: [H(), H(), H()] }, {}, { phase: 2 }), i = g.put(0, 0, 0, 'Storm Piano');
    await g.run(g.e.actionDestroyCard({ name: 'Disintegrate', owner: 1, controller: 1, heroIdx: 0 }, i)); await g.settle(); const piano = []; let v = g.hp(0, 0);
    for (let k = 0; k < 5; k++) { await g.end(); piano.push(v - g.hp(0, 0)); v = g.hp(0, 0); }
    const c = await game({ hand: ['Attack'], heroes: [H({ atk: 200, abil: [FI] }), H(), H()] }, { hand: ['Cheat Chair'], area: 'The Salt Dunes', heroes: [H({ hp: 0 }), H({ hp: 100, maxHp: 400 }), H({ hp: 0 })] }, { phase: 3, turn: 3 });
    c.on(/Cheat/, 'yes', { p: 1 }); ziel(c, /Attack/, 'hero-1-1'); c.on(/Dunes/, { selectedCards: [] }, { always: true, kind: 'handPick' }); await c.play(0, 'Attack', { hero: 0 }); await c.end();
    return [piano, [c.hp(1, 1), !!c.ps[1].heroes[1].statuses.cheat_chair_guard]];
  },
};

(async () => {
  const E = {}, nur = process.argv[2];
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); } catch (e) { E[n] = { fehler: e.stack.slice(0, 600) }; } if (errs.length) E[n] = { fehler: errs[0].slice(0, 600) }; }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
