'use strict';
// Hilfsprozess zu `schwere-funde.test.js` (kein eigener Test): die sechs schweren Fehler der Pool-Prüfung vom 31.12.2026 in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, DB, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const DM = x3('Destruction Magic');
const TR = '???, the Throne Robber', SH = '???, the Shapeshifter', IR = 'Initiation Ritual', CR = 'Crown of The Emperor', FALLE = 'Flesh-Eating Swarm Trap';
const klau = (g) => g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
/** Ein Hero auf Platz 0: eigen (Seite 0) oder dem Gegner dauerhaft weggenommen (Seite 1). */
const mitHero = async (hero, gestohlen, p0, x) => { const g = await game({ ...p0, heroes: [gestohlen ? {} : hero, {}, {}] }, { heroes: [gestohlen ? hero : {}, {}, {}] }, x); if (gestohlen) await klau(g); return [g, gestohlen ? 1 : 0, gestohlen ? { heroOwner: 1, charmedOwner: 1 } : {}]; };

const SZENEN = {
  // Eine beim Anlegen negierte Ability liegt in der Ablage und wirkt nicht mehr
  negierteAbility: async () => {
    const r = [];
    for (const [A, falle] of [['Magic Arts', true], ['Wealth', true], ['Wealth', false], ['Cannibalism', true], ['Cannibalism', false]]) {
      const g = await game({ hand: [A], gold: 10, heroes: [{ hp: 300, abil: [['Magic Arts']], sup: ['Bird'] }, {}, {}] }, { hand: falle ? [FALLE] : [], heroes: [{ abil: [x3('Decay Magic'), DM, x3('Magic Arts')] }, {}, {}] }, { phase: 2 });
      await g.play(0, A, { hero: 0 }); const hp = g.hp(0, 0); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); const heil = g.hp(0, 0) - hp;
      g.def = 'no'; await g.end(); const v = g.ps[0].gold; await g.end();
      r.push([A, falle, heil, g.ps[0].gold - v, g.e.cardInstances.filter(c => c.zone === 'ability' && c.owner === 0).length]);
    }
    return r;
  },
  // Formwechsel aus dem Heldeneffekt an einem übernommenen Hero: neue Form mit ihren Passiven, alte weg
  formGestohlen: async () => {
    const r = [];
    for (const st of [false, true]) {
      const H = 'Future Tech Mecha Pilot Heinz'; let [g, s, X] = await mitHero({ name: TR, hp: 700 }, st, { deck: [H, 'Bird'], hand: ['Glass Sword'] }, { phase: 2 });
      g.on(/Throne Robber/, () => ({ cardName: H, source: 'deck' }), { kind: 'cardGallery' }); await g.heroFx(0, 0, X); const h = g.ps[s].heroes[0], v = h.maxHp;
      await g.play(0, 'Glass Sword', { hero: 0, slot: 0, ...X }); const n = g.e.heldInstanz(s, 0)?.name; r.push([h.name === H, n === H, h.maxHp - v]);
      [g, s, X] = await mitHero({ name: 'Flamebathed Waflav' }, st, {}, { phase: 2, mut: (q) => { q.ps[st ? 1 : 0].heroes[0]._formStack = ['Waflav, the Metamorphing Monstrosity']; } });
      await g.heroFx(0, 0, X); r.push([g.ps[s].heroes[0].name, g.e.heldInstanz(s, 0)?.name]);
    }
    return r;
  },
  // Der übernommene Shapeshifter stempelt sich selbst, nicht den eigenen Hero des Kontrolleurs am gleichen Platz
  gestaltGestohlen: async () => {
    const r = [];
    for (const n of ['Ida, the Adept of Destruction', 'Friedhelm, the Misled Avenger', 'Beato, the Butterfly Witch', 'Grand Inquisitor Karian']) {
      const [g, , X] = await mitHero({ name: SH }, true, { hand: [n] }, { phase: 2 }); g.on(/Shapeshifter/, () => ({ cardName: n, source: 'hand' }), { kind: 'cardGallery' });
      await g.heroFx(0, 0, X); const spur = (q) => { const h = g.ps[q].heroes[0]; return [!!g.gs.heroFlags?.[q + '-0']?.forcesSingleTarget, h._maxActionsPerTurn || 0, h.bypassLevelReq?.maxLevel || 0, !!h.statuses.bound_immune].map(Number).join(''); };
      const a = [spur(0), spur(1)]; await g.end(); await g.end(); r.push([g.ps[1].heroes[0].name === SH, ...a, spur(0), spur(1)]);
    }
    return r;
  },
  // Initiation Ritual: mit der angelegten Hero-Karte geht auch, was sie ihrem Träger aufgestempelt hat
  ritualVerlust: async () => {
    const r = [];
    for (const n of ['Beato, the Eternal Butterfly', 'Beato, the Butterfly Witch', 'Ida, the Adept of Destruction', 'Grand Inquisitor Karian', 'Rescued Damsel Cecilia', 'Friedhelm, the Misled Avenger', 'Taio, the Sun Fencer', 'Toras, Master of all Weapons', 'Fiedel, the Mercenary Mage', 'Future Tech Mecha Pilot Heinz', 'Broghan, the Frozen Guardian of the North']) {
      const g = await game({ hand: [IR], gold: 50, heroes: [{ name: n, hp: 0, maxHp: DB[n].hp }, {}, { sup: ['Glass Sword'] }] }, {}, { phase: 2, mut: (q) => { Object.assign(q.ps[0].heroes[0], { diedOnTurn: 1, _koProcessed: true }); } });
      const h = g.ps[0].heroes[2], bild = () => JSON.stringify([h.atk, h.maxHp, h.bypassLevelReq || 0, h._maxActionsPerTurn || 0, h._extraLife || 0, h.levelOverrideCards || 0, Object.keys(h.statuses).sort(), Object.entries(g.gs.heroFlags?.['0-2'] || {}), h.gainedEffectNames || 0]);
      const vor = bild(); g.on(/Initiation/, 'hero-0-0', { kind: 'target' }); g.on(/Initiation/, 'hero-0-2', { kind: 'target' }); await g.play(0, IR); const mit = bild();
      await g.run(g.e.sendBoardCardToDiscard(g.e.cardInstances.find(c => c.name === n && c.zone === 'support'), { source: 'x', sourceOwner: 1 })); g.e.sync(); await g.settle();
      r.push([n.split(',')[0], mit !== vor, bild() === vor]);
    }
    return r;
  },
  // Der Name einer gezogenen Karte geht nicht auf die Leitung (weder an den Gegner noch an Zuschauer), das Protokoll des Servers behält ihn
  ziehenGeheim: async () => {
    const g = await game({ rawDeck: ['Quick Attack', 'Icebolt', 'Bird'] }, {}, { phase: 2 }); g.events[0].length = g.events[1].length = 0;
    await g.run(g.e.actionDrawCards(0, 1, { source: 'x' })); await g.settle();
    const zug = (i) => g.events[i].filter(([e, d]) => e === 'action_log' && d.type === 'draw');
    return [g.ps[0].hand.includes('Icebolt'), zug(0).length, zug(1).length, /Icebolt/.test(JSON.stringify(g.events[1]) + JSON.stringify(g.state[1])), g.log(/"draw"/).at(-1).card];
  },
  // Crown of The Emperor: die negierte Karte wirkt nicht (Verträge, die nicht über Haken laufen)
  kroneNegiert: async () => {
    const r = [];
    const S = async (name, wo, gegner, tun, hand = ['Beer', 'Beer']) => {
      const z = [];
      for (const krone of [false, true]) {
        const h1 = { name: 'Gabby, the Boarding Broad', ...(wo === 'abil' ? { abil: [x3(name)] } : { sup: [name] }) };
        const g = await game({ hand: [...hand], gold: 60, heroes: [{ sup: [CR], atk: 100, abil: [x3('Fighting'), DM, x3('Decay Magic')] }, {}, {}] }, { heroes: [h1, {}, {}], ...gegner }, { phase: 2 });
        while (g.ps[0].hand.length < 4) g.give(0, 'Beer'); while (g.ps[0].hand.length > 4) g.ps[0].hand.pop();
        if (krone) { g.on(/Crown of The Emperor/, wo === 'abil' ? 'ability-1-0-0' : 'equip-1-0-0', { kind: 'target' }); if (!await g.equip(0, 0, 0)) z.push('Krone ging nicht'); g.prompts.length = 0; }
        z.push(await tun(g));
      }
      r.push([name, ...z]);
    };
    const wirft = (karte, x = {}) => async (g) => { await g.phase(3); g.on(new RegExp('^' + karte), 'hero-1-0', { kind: 'target' }); const hp = g.hp(1, 0); await g.play(0, karte, { hero: 0, ...x }); return hp - g.hp(1, 0); };
    const status = (s) => async (g) => { await g.run(g.e.addHeroStatus(1, 0, s, { appliedBy: 0, sourceOwner: 0 })); await g.settle(); return !!g.ps[1].heroes[0].statuses[s]; };
    await S('Interference', 'abil', {}, wirft('Boiling Oil'), ['Boiling Oil']);
    await S('Energy Aura', 'sup', {}, wirft('Fireball'), ['Fireball']);
    await S('Smug Coin', 'sup', {}, async (g) => { await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[0], 900, 'attack')); await g.settle(); return g.hp(1, 0); });
    await S('Stoneskin', 'sup', {}, status('burned'));
    await S('Petrification Break', 'sup', {}, status('burned'));
    await S('Communication Device', 'sup', {}, async (g) => g.e.heldTraegtKommunikationsGeraet(1, 0));
    await S('Shipwrecked', 'sup', {}, async (g) => g.e.spielerIstVonAreasAusgenommen(1));
    await S('Diver Helmet', 'sup', {}, async (g) => g.e.heldIstVonAreasAusgenommen(1, 0));
    await S('Terror', 'abil', {}, async (g) => Number.isFinite(g.e.terrorSchwelle(0).threshold));
    await S('Jungle Wall', 'sup', {}, async (g) => require('../cards/effects/_jungle-shared').aktiv(g.e, 'Jungle Wall', 1));
    await S('The White Eye', 'sup', {}, async (g) => { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, g.inst(1, 0, 0))); await g.settle(); return g.ps[1].hand.includes('The White Eye'); });
    return r;
  },
};
(async () => {
  const E = {};
  for (const [k, f] of Object.entries(SZENEN)) { if (process.argv[2] && process.argv[2] !== k) continue; errs.length = 0; try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.join(' | ').slice(0, 600) }; } catch (e) { E[k] = { fehler: e.stack.slice(0, 600) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
