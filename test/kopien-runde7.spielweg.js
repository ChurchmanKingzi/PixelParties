'use strict';
// Hilfsprozess zu `kopien-runde7.test.js` (kein eigener Test): gewonnene, kopierte und geliehene Effekte, Funde aus Testrunde 7 (2.1.2027).
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, DC, SM, FI, SU] = ['Destruction Magic', 'Magic Arts', 'Decay Magic', 'Summoning Magic', 'Fighting', 'Support Magic'].map(x3);
const Z = 'Zamorin, the Spice Rajah', HULIJING = 'Hulijing, the Foxdemon', FERN = 'Fern, the Liberated Fairy', TUSHU = 'Tushu, the Knowledge Keeper', TEMPELUNA = 'Tempeluna, the Convergence Fairy', SNOW = 'Mischief Militia - SnowItAll', INGO = 'Ingo, Investor of Evil';
const H = (o = {}) => ({ name: Z, hp: 400, maxHp: 400, ...o });
const ziel = (g, re, id, p = 0) => g.on(re, id, { p, kind: 'target', always: true });
const gewinnen = async (g, p, h, n) => { g.e.grantHeroEffect(p, h, n, {}); await g.run(g.e.finishGainedHeroEffects(p, h)); await g.settle(); };
const ueberall = (g, n) => g.ps.flatMap(p => [p.hand, p.mainDeck, p.discardPile, p.deletedPile, p.supportZones.flat(2)].flat()).filter(x => x === n).length;

const SZENEN = {
  // Nr. 28: nur ein gewonnener Hero-Effekt ist kein angelegter Hero [Aufstieg möglich ohne / mit angelegtem Hero]
  fiona: async () => {
    const S = require('../cards/effects/_fiona-shared.js'), r = [];
    for (const echt of [false, true]) {
      const g = await game({ heroes: [H({ name: 'Fiona, the Princess of Blackport', sup: ['Forbidden Grimoire of a Forgotten Sorceress'] }), H(), H()] }, {}, { phase: 2 });
      await gewinnen(g, 0, 0, INGO); if (echt) g.put(0, 0, 1, 'Gon, the Frostbringer').counters.treatAsEquip = true;
      r.push(S.fionaAscensionMet(g.e, 0, 0));
    }
    return r;
  },
  // Nr. 29: der Träger eines gewonnenen Effekts ist keine Karte [Ingo-Karten irgendwo, Effekt noch da, Bird im Deck bzw. in der Ablage]
  traeger: async () => {
    const r = {};
    for (const karte of ['Last Second Escape', 'Metamorphosis of Serket']) {
      const flucht = karte[0] === 'L', schulen = [DB[karte].spellSchool1, DB[karte].spellSchool2].filter(Boolean).map(x3);
      const g = await game({ hand: [karte, 'Haressassin'], heroes: [H({ name: 'Gon, the Frostbringer', hp: flucht ? 100 : 400, abil: [SM, ...schulen].slice(-3), sup: ['Bird'] }), H(), H()] }, { hand: ['Fireball'], heroes: [H({ abil: [DE] }), H(), H()] }, { phase: 3, active: flucht ? 1 : 0, turn: flucht ? 6 : 5 });
      await gewinnen(g, 0, 0, INGO); const held = g.ps[0].heroes[0]; ziel(g, /Fireball/, 'hero-0-0', 1);
      if (flucht) await g.play(1, 'Fireball', { hero: 0 }); else await g.play(0, karte, { hero: 0 }); await g.settle();
      r[karte] = [g.ps[0].hand.includes(karte), ueberall(g, INGO), (held.gainedEffectNames || []).includes(INGO), flucht ? g.ps[0].mainDeck.includes('Bird') : g.ps[0].discardPile.includes('Bird')];
    }
    const g = await game({ hand: Array(7).fill('Bird'), heroes: [H(), H({ sup: ['Reins of The Chariot', 'Glass Sword'] }), H()] }, {}, { phase: 2 }); await gewinnen(g, 0, 0, INGO);
    let angebot = null; g.on(/Reins/, ep => { angebot = ep.validTargets.map(t => t.cardName).sort(); return []; }, { kind: 'target', always: true });
    await g.run(require('../cards/effects/reins-of-the-chariot.js').onEquipEffect?.(g.e._createContext(g.inst(0, 1, 0), {})) ?? Promise.resolve()); r.Reins = angebot;
    return r;
  },
  // Nr. 30: Tempeluna per Initiation Ritual angelegt, danach zerstört: auch Luna und Tempeste gehen [gewonnene Effekte vorher / nachher, Träger, anderswo gewonnene Luna bleibt]
  tempeluna: async () => {
    const r = [];
    for (const luna of [false, true]) {
      const g = await game({ hand: ['Initiation Ritual'], gold: 40, heroes: [H(), H(), H({ name: TEMPELUNA })] }, { hand: ['Fire Bomb'] }, { phase: 2, mut: g => { const h = g.ps[0].heroes[2]; h.hp = 0; h.diedOnTurn = 3; } });
      if (luna) await gewinnen(g, 0, 0, 'Luna, the Flame Fairy');
      g.on(/Placement|living Hero/i, ['equip-0-0-0'], { kind: 'target' }); g.on(/Initiation|defeated Hero/, ['hero-0-2'], { kind: 'target' }); await g.play(0, 'Initiation Ritual'); await g.settle();
      const h = g.ps[0].heroes[0], vor = (h.gainedEffectNames || []).length; await g.end();
      g.on(/Fire Bomb/, ep => ep.validTargets.filter(t => /^equip-0-0-0/.test(t.id)).map(t => t.id), { kind: 'target', p: 1 }); await g.play(1, 'Fire Bomb'); await g.settle();
      r.push([vor, h.gainedEffectNames || [], g.e.cardInstances.filter(c => c.counters?._gainedEffectOnly).length]);
    }
    return r;
  },
  // Nr. 31: Chaos Magic als Teleportal — die gewählte Karte kommt zu Beginn des nächsten eigenen Zuges [offen, danach offen, auf der Hand, im Gegnerzug noch offen]
  teleportal: async () => {
    const r = {};
    for (const karte of ['Teleportal', 'Chaos Magic']) {
      const g = await game({ hand: [karte], gold: 30, heroes: [H({ abil: [MA, SU, DE] }), H(), H()] }, {}, { phase: 3 });
      g.e.shuffleDeck = () => {};   // Chaos Magic deckt genau das eine Teleportal auf
      g.ps[0].mainDeck = [...(karte === 'Teleportal' ? [] : ['Teleportal']), ...Array(8).fill('Bird'), 'Learning']; g.on(/^Teleportal/, 'Learning', { kind: 'cardGallery' }); await g.play(0, karte, { hero: 0 }); await g.settle(); const offen = () => g.ps[0].permanents.map(p => p.name);
      const a = offen(); await g.end(); const b = offen(); await g.end(); r[karte] = [a, b, offen(), g.ps[0].hand.includes('Learning')];
    }
    return r;
  },
  // Nr. 32: Hulijing mit einer Creature, die sich selbst besiegt oder opfert [Effekt benutzt, HP von Hulijing, was die Wirkung brachte]
  hulijing: async () => {
    const r = {};
    for (const C of ['Giant Exploding Skull', 'Rebelliokai Camouflaged Kappa', 'Hockey Genie']) {
      const g = await game({ hand: [C], deck: ['Learning'], discard: ['Bird'], heroes: [H(), H({ name: HULIJING, abil: [MA, SM] }), H({ sup: ['Haressassin'] })] }, { heroes: [H({ sup: ['Bird'] }), H(), H()] }, { phase: 2 });
      g.on(/Hulijing/, C, { kind: 'cardGallery' }); g.on(/Kappa/, 'Learning', { kind: 'cardGallery' }); await g.heroFx(0, 1); await g.settle();
      const ok = !!(await g.creature(0, 1, -1)); await g.settle();
      r[C] = [ok, g.ps[0].heroes[1].hp, { G: () => g.sup(0).concat(g.sup(1)).flat().filter(Boolean).length, R: () => g.ps[0].discardPile.includes('Learning') || g.ps[0].deletedPile.includes('Learning'), H: () => g.ps[0].discardPile.includes('Bird') }[C[0]]()];
    }
    return r;
  },
  // Nr. 33: SnowItAll ohne Frozen-Ziel [selbst beschworen, per Forceful Revival („may activate its active effect this turn")]
  snow: async () => {
    const r = [];
    for (const weg of ['Hand', 'Forceful Revival']) {
      const g = await game({ hand: ['Bird', 'Forceful Revival', ...(weg === 'Hand' ? [SNOW] : [])], discard: weg === 'Hand' ? [] : [SNOW], gold: 30, heroes: [H({ abil: [SM, FI] }), H(), H()] }, {}, { phase: 3 });
      g.on(/Forceful/, SNOW, { kind: 'cardGallery' }); await g.play(0, weg === 'Hand' ? SNOW : weg, { hero: 0, slot: 0 }); await g.settle(); if (g.gs.currentPhase === 3) await g.phase(4);
      const i = g.e.cardInstances.find(c => c.name === SNOW && c.zone === 'support'); r.push([!!i, !!i && !!(await g.creature(0, i.heroIdx, i.zoneSlot))]);
    }
    return r;
  },
  // Nr. 58: Scroll Token in Tushus letzter Support Zone, der Spell braucht eine freie [leuchtet, gewirkt, Zonen]
  tushu: async () => {
    const r = [], T = require('../cards/effects/tushu-the-knowledge-keeper.js');
    for (const voll of [true, false]) {
      const g = await game({ heroes: [H({ name: TUSHU, abil: [MA, SM, DC], sup: ['Bird', voll ? 'Haressassin' : ''] }), H(), H()] }, { heroes: [H({ sup: ['Cute Cat'] }), H(), H()] }, { phase: 2 });
      T.puzzleSupportKarte(g.e, g.put(0, 0, 2, 'Betrayal')); g.e.sync(); g.on(/Tushu/, 'scroll_cast', { kind: 'optionPicker' }); ziel(g, /Betrayal/, 'equip-1-0-0');
      r.push([(g.state[0].activeHeroEffects || []).some(x => x.heroIdx === 0), !!(await g.heroFx(0, 0)), g.sup(0)[0].filter(Boolean).sort().join()]);
    }
    return r;
  },
  // Nr. 59: gewonnene Fern an einem dauerhaft übernommenen Hero [Einträge im Menü, Effekt geht, wo der Hero liegt]
  fern: async () => {
    const g = await game({ heroes: [H(), H(), null] }, { heroes: [H(), H(), H()] }, { phase: 2 });
    await gewinnen(g, 1, 2, FERN); await g.run(g.e.actionTakeHeroPermanently(0, 1, 2, { sourceName: 'x', ohneSchutz: true })); await g.settle(); ziel(g, /Fern/, 'hero-0-1');
    return [g.state[0].activeHeroEffects.filter(x => x.heroIdx === 2).length, !!(await g.heroFx(0, 2, { heroOwner: 1, charmedOwner: 1 })), g.sup(0)[1][0]];
  },
};

(async () => {
  const E = {}, nur = process.argv[2];
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); } catch (e) { E[n] = { fehler: e.stack.slice(0, 600) }; } if (errs.length) E[n] = { fehler: errs[0].slice(0, 600) }; }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
