'use strict';
// Hilfsprozess zu `abschluss-p3.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Entscheidung 184: Paraseed-Gift liegt als eigener Stapel neben sonstigem Gift; geht die Paraseed, geht nur ihr Stapel, das übrige Gift ist danach wieder heilbar
  giftGetrennt: async () => {
    const r = [], P = 'Paraseed', st = (g) => { const p = g.ps[1].heroes[0].statuses?.poisoned; return p ? [p.stacks, p.paraseedStacks || 0, !!p.unhealable] : null; };
    const ab = (n) => ({ poisoned: { stacks: n, appliedTurn: 3, appliedBy: 0 } });
    for (const n of [0, 2]) {
      const g = await game({ hand: [BIRD] }, { hand: ['Juice', 'Juice'], gold: 30, heroes: [{ st: n ? ab(n) : undefined, sup: [P] }] }, { phase: 4 });
      const a = st(g); await g.end(); const hp = [g.hp(1, 0), g.ps[1].heroes[0].maxHp]; await g.play(1, 'Juice'); const b = st(g);
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(1, 0, 0), {})); const c = st(g); await g.play(1, 'Juice');
      r.push([n, a, hp, b, c, st(g)]);
    }
    return r;
  },
  // Ebenso unter Stinky Stables, bei unentfernbarem Gift (Venom Infusion mit Decay Magic 3) und wenn die Paraseed ruht statt geht
  giftGesperrt: async () => {
    const r = [], P = 'Paraseed', st = (g) => { const p = g.ps[1].heroes[0].statuses?.poisoned; return p ? [p.stacks, p.paraseedStacks || 0, !!p.unhealable] : null; };
    for (const [area, fest, weg] of [['Stinky Stables', false, true], ['', true, true], ['', false, false]]) {
      const g = await game({ hand: [BIRD], area }, { heroes: [{ st: { poisoned: { stacks: 2, appliedTurn: 3, appliedBy: 0, ...(fest ? { unhealable: true } : {}) } }, sup: [P] }] }, { phase: 2 });
      const a = st(g), i = g.inst(1, 0, 0);
      if (weg) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, i, {}));
      else { await g.run(g.e.actionNegateCreature(i, 'x', { expiresAtTurn: 6, expiresForPlayer: 1 })); }
      const b = st(g); if (!weg) { await g.end(); await g.end(); } r.push([area, a, b, st(g)]);
    }
    return r;
  },
  // Zwei Paraseeds halten zwei Stapel, jede nur ihren; neues Gift kommt dazu und bleibt, wenn beide gehen
  giftJeParaseed: async () => {
    const r = [], P = 'Paraseed', st = (g, h) => { const p = g.ps[1].heroes[h].statuses?.poisoned; return p ? [p.stacks, p.paraseedStacks || 0, !!p.unhealable, p.appliedBy] : null; };
    const g = await game({ hand: ['Poison Vial'], gold: 30, heroes: [{}] }, { heroes: [{ sup: [P, P] }, {}] }, { phase: 2 });
    r.push(st(g, 0)); g.on(/Poison Vial/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Poison Vial'); r.push(st(g, 0));
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(1, 0, 0), {})); r.push(st(g, 0));
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(1, 0, 1), {})); r.push(st(g, 0));
    return r;
  },
  // Eine besiegte Paraseed nistet beim vergifteten Angreifer: ihr Stapel kommt dazu, der Tick (ein Treffer) zählt alle und senkt die max HP einmal um den ganzen Betrag; Paraseed Greenhouse trägt nur ihren Stapel zum neuen Hero
  giftNistet: async () => {
    const P = 'Paraseed', r = [], st = (g) => g.ps[0].heroes.map(h => h.statuses?.poisoned ? [h.statuses.poisoned.stacks, h.statuses.poisoned.paraseedStacks || 0] : null);
    const g = await game({ hand: ['Quick Attack', BIRD], area: 'Paraseed Greenhouse', heroes: [{ abil: [KF], st: { poisoned: { stacks: 2, appliedTurn: 4, appliedBy: 1 } } }, {}, {}] }, { heroes: [{ sup: [P] }] }, { phase: 3 });
    g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(st(g), g.sup(0)[0][0]);
    await g.end(); await g.end(); r.push([g.hp(0, 0), g.ps[0].heroes[0].maxHp]);
    let n = 0; g.on(/Greenhouse/, () => (n++ ? null : ['equip-0-0-0']), { kind: 'target', always: true }); g.on(/Greenhouse/, { owner: 0, heroIdx: 1, slotIdx: 0 }, { kind: 'zonePick' });
    r.push(await g.area(0, 0, 'Paraseed Greenhouse'), st(g)); return r;
  },
  // Resistance fängt an einem Hero mit Paraseed weiter fremdes Gift ab, aber nur die neuen Stapel; das Paraseed-Gift und schon liegendes Gift bleiben
  giftResistance: async () => {
    const r = [], P = 'Paraseed', st = (g) => { const p = g.ps[1].heroes[0].statuses?.poisoned; return p ? [p.stacks, p.paraseedStacks || 0] : null; };
    for (const [n, sup] of [[0, [P]], [1, [P]], [1, []]]) {
      const g = await game({ hand: ['Poison Vial'], gold: 30 }, { heroes: [{ abil: [['Resistance']], st: n ? { poisoned: { stacks: n, appliedTurn: 3, appliedBy: 0 } } : undefined, sup }] }, { phase: 2 });
      const a = st(g); g.on(/Poison Vial/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Poison Vial'); r.push([a, st(g), g.log(/resistance_block/).length]);
    }
    return r;
  },
  // Chilly Wizard überträgt sein Gift zusätzlich zum Paraseed-Gift; geht er, bleibt der Stapel der Paraseed, und umgekehrt
  giftWizard: async () => {
    const r = [], P = 'Paraseed', W = 'Mischief Militia - Chilly Wizard', st = (g) => { const p = g.ps[1].heroes[0].statuses?.poisoned; return p ? [p.stacks, p.paraseedStacks || 0] : null; };
    for (const slot of [0, 1]) {
      const g = await game({ hand: ['Poison Vial'], gold: 30 }, { heroes: [{ sup: [P, W] }] }, { phase: 2 });
      g.on(/Poison Vial/, 'equip-1-0-1', { kind: 'target' }); await g.play(0, 'Poison Vial'); const a = st(g);
      await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1 }, g.inst(1, 0, slot), {})); r.push([a, st(g)]);
    }
    return r;
  },
  // Entscheidung 210: unter Petrification Break schadet auch schon vorhandener Burn und Poison nicht mehr (die Status bleiben liegen), ebenso unter Gibbous Moon, Johanna und Light Ball, bei Creatures unter Light Ball; Stoneskin hält nur neue ab
  unberuehrt: async () => {
    const r = [], fest = { poisoned: { stacks: 2, appliedTurn: 3, appliedBy: 0, unhealable: true }, burned: { appliedTurn: 3, appliedBy: 0, unhealable: true } };
    for (const [sup, buffs, zweiter] of [[['Petrification Break']], [[], { negative_status_immune: { source: 'Lunatic Cycle - Gibbous Moon' } }], [[], null, { name: 'Johanna, Crusader of Light' }], [[], null, { sup: ['Light Ball'] }], [['Stoneskin']], [[]]]) {
      const g = await game({}, { heroes: [{ st: fest, sup }, zweiter || {}] }, { phase: 4 }); if (buffs) g.ps[1].heroes[0].buffs = buffs;
      await g.end(); r.push([sup[0] || Object.keys(buffs || {})[0] || zweiter?.name || zweiter?.sup?.[0] || '', g.hp(1, 0), Object.keys(g.ps[1].heroes[0].statuses).filter(k => fest[k]).length]);
    }
    for (const ball of [true, false]) { const g = await game({}, { heroes: [{ sup: ['Cardinal Beast Baihu', 'Archer'] }, { sup: ball ? ['Light Ball'] : [] }] }, { phase: 4 });
      const i = g.inst(1, 0, 1); i.counters.poisoned = 1; i.counters.poisonStacks = 1; i.counters.poisonedUnhealable = true; const v = g.e.creatureCurrentHp(i); await g.end(); r.push(['Creature', ball, v - (g.inst(1, 0, 1) ? g.e.creatureCurrentHp(i) : 0)]); }
    return r;
  },
  // Ebenso der echte Ablauf: ein betäubter, vergifteter Hero nutzt Petrification Break und nimmt zu Beginn seines nächsten Zuges keinen Schaden; Bleed nach der eigenen Aktion schadet auch nicht
  petrificationBreak: async () => {
    const r = [];
    for (const nutzt of [true, false]) {
      const g = await game({ hand: ['Petrification Break', 'Quick Attack'], heroes: [{ abil: [SU, KF], st: { stunned: { duration: 1, appliedTurn: 4, appliedBy: 1 }, poisoned: { stacks: 2, appliedTurn: 4, appliedBy: 1 }, burned: { appliedTurn: 4, appliedBy: 1, permanent: true }, bleeding: { appliedTurn: 4, appliedBy: 1 } } }] }, {}, { phase: 3 });
      const ok = nutzt ? await g.play(0, 'Petrification Break', { hero: 0 }) : null; const h = g.ps[0].heroes[0], a = [ok, h.hp, !!h.statuses.stunned];
      await g.end(); await g.end(); const b = h.hp; await g.phase(3); g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([a, b, h.hp, Object.keys(h.statuses).sort()]);
    }
    return r;
  },
  // Entscheidung 163: nach Lockes Negierung ist auch eine Creature bis zu ihrem nächsten Zug immun; Locke negiert sie nicht in zwei aufeinanderfolgenden Zügen, danach wieder. Heroes wie bisher
  lockeImmun: async () => {
    const r = [];
    for (const ziel of ['equip-1-0-0', 'hero-1-0']) {
      const g = await game({ heroes: [{ name: 'Locke, the Unseen Saboteur' }] }, { heroes: [{ sup: ['Archer'] }] }, { active: 1, phase: 4 });
      g.on(/Locke/, [ziel], { kind: 'target', always: true }); const z = [], neg = () => ziel[0] === 'h' ? !!g.ps[1].heroes[0].statuses.negated : !!g.inst(1, 0, 0).counters.negated;
      for (let i = 0; i < 3; i++) { await g.end(); z.push(neg()); await g.end(); }
      r.push([ziel, z]);
    }
    return r;
  },
  // Entscheidung 162: Zhuque darf einen brennenden Hero wählen, solange eine seiner Creatures noch nicht brennt; brennen schon alle, nicht mehr
  zhuqueBrennt: async () => {
    const r = [], b = { burned: { appliedTurn: 3, appliedBy: 0, permanent: true } };
    for (const [sup, schon] of [[['Archer', 'Bird'], 1], [['Archer', 'Bird'], 2], [[], 0]]) {
      const g = await game({ heroes: [{ sup: ['Cardinal Beast Zhuque'] }] }, { heroes: [{ st: b, sup }] }, { phase: 2 }); let z;
      for (let i = 0; i < schon; i++) g.inst(1, 0, i).counters.burned = 1;
      g.on(/Zhuque/, (ep) => { z = ep.validTargets.some(t => t.id === 'hero-1-0' && !t.ineligible); return z ? ['hero-1-0'] : null; }, { kind: 'target' });
      await g.creature(0, 0, 0); r.push([sup.length, schon, z, sup.map((_, i) => !!g.inst(1, 0, i).counters.burned)]);
    }
    return r;
  },
  // Entscheidung 183: schon Gefrorene sind für Icy Grave, Divine Gift of Biseria, Instant Cryo Stasis und Icy Slime wählbar, und es gilt der längere Frost (nie addiert, nie verkürzt, auch nicht durch Gons Zusatzrunde)
  laengererFrost: async () => {
    const r = [];
    for (const [karte, phase, ziel, vorher, gon] of [['Icy Grave', 3, 'hero', 3, true], ['Icy Grave', 3, 'hero', 2, true], ['Icy Grave', 3, 'kreatur', 3, true], ['Icy Grave', 3, 'hero', 1], ['Icy Grave', 3, 'hero', 3], ['Icy Grave', 3, 'kreatur', 1], ['Icy Grave', 3, 'kreatur', 3], ['Divine Gift of Biseria', 3, 'hero', 1], ['Divine Gift of Biseria', 3, 'kreatur', 2], ['Divine Gift of Biseria', 3, 'hero', 5], ['Instant Cryo Stasis', 3, 'kreatur', 1], ['Instant Cryo Stasis', 3, 'kreatur', 9999], ['Snowstorm Mischief', 3, 'kreatur', 1], ['Icy Slime', 3, 'hero', 1], ['Icy Slime', 3, 'kreatur', 3]]) {
      const held = ziel === 'hero', g = await game({ hand: [karte], heroes: [{ name: gon ? 'Gon, the Frostbringer' : 'Zamorin, the Spice Rajah', abil: [DE, SM] }, null, null] }, { heroes: [{ name: 'Zamorin, the Spice Rajah', sup: ['Archer'], st: held ? { frozen: { duration: vorher, appliedTurn: 3, appliedBy: 0 } } : undefined }] }, { phase }); const i = g.inst(1, 0, 0);
      if (!held) { i.counters.frozen = 1; if (vorher > 1) i.counters.frozenDuration = vorher; }
      g.on(/./, [held ? 'hero-1-0' : 'equip-1-0-0'], { kind: 'target' }); const ok = await g.play(0, karte, { hero: 0 });
      r.push([karte, ziel, vorher, ok, held ? g.ps[1].heroes[0].statuses.frozen.duration : i.counters.frozenDuration || 1, (held ? g.ps[1].heroes[0].statuses.frozen : { endetMitZugVon: i.counters.frozenEndetMitZugVon }).endetMitZugVon ?? null]);
    }
    return r;
  },
  // Ebenso an Grand Inquisitor Karian (ihr Frost liegt still, zählt aber): Icy Grave verkürzt einen längeren Frost nicht
  frostKarian: async () => {
    const r = [];
    for (const vorher of [3, 1]) { const g = await game({ hand: ['Icy Grave'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [DE] }, null, null] }, { heroes: [{ name: 'Grand Inquisitor Karian' }] }, { phase: 3 });
      await g.run(g.e.addHeroStatus(1, 0, 'frozen', { duration: vorher, appliedBy: 0, source: 'x' })); g.on(/Icy Grave/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Icy Grave', { hero: 0 });
      const h = g.ps[1].heroes[0]; r.push([vorher, !!h.statuses.frozen, h._karianSuspendedParalysis?.frozen?.duration]); }
    return r;
  },
  // Water Golem hält sich an dieselbe Immunität: eine eben erst frei gewordene Creature negiert er erst wieder, wenn ihr nächster Zug begonnen hat
  golemImmun: async () => {
    const g = await game({ heroes: [{ sup: ['Water Golem'] }] }, { heroes: [{ sup: ['Archer'] }] }, { active: 1, phase: 4 }), i = g.inst(1, 0, 0), G = g.inst(0, 0, 0), r = [];
    G.counters._golemTarget = { type: 'creature', instId: i.id }; i.counters.cc_immune = 1; i.counters.buffs = { cc_immune_post: { expiresAtTurn: 7, expiresForPlayer: 1, fristBeginn: true, clearCountersOnExpire: ['cc_immune'], source: 'cc_immune' } };
    for (let k = 0; k < 2; k++) { await g.end(); await g.phase(2); r.push([g.gs.activePlayer, !!i.counters.cc_immune, !!i.counters.negated]); } return r;
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
