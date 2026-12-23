'use strict';
// Hilfsprozess zu `community-set-9.test.js` (kein eigener Test): behobene mittlere Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs, DB } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const G = (n) => `Gigantisaur ${n}`;
const HEINZ = 'Future Tech Mecha Pilot Heinz', CAT = 'Pocket Catapult', TREX = G('King Trex');
const toeten = (g, von, p, h, s) => g.run(g.e.actionDestroyCard({ name: 'x', owner: von, heroIdx: 0 }, g.inst(p, h, s), { fireCreatureDeath: true }));
const FREMD = { heroOwner: 1, charmedOwner: 1 };
// Golden Apple: P0 kontrolliert den Helden 1 des Gegners.
const apfel = async (p0, p1 = {}) => { const g = await game({ ...p0, hand: ['Golden Apple', ...(p0.hand || [])] }, p1, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Golden Apple'); await g.phase(3); return g; };

// Grau in der Hand (so sieht es der Client)?
const grau = (g, pi, n) => { const st = g.state[pi], me = st.players?.[pi] || {}; return (st.unactivatableArtifacts || me.unactivatableArtifacts || []).includes(n); };
// P0 leiht sich mit dem Golden Apple den Hero 0 des Gegners.
const leihe = async (hand, held, p0 = {}, p1 = {}) => {
  const g = await game({ gold: 60, ...p0, hand: ['Golden Apple', ...hand] }, { ...p1, heroes: [held, ...(p1.heroes || [])] }, { phase: 2 });
  g.on(/Golden Apple/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Golden Apple'); return g;
};
const LEIH = { hero: 0, charmedOwner: 1 };

const SZENEN = {
  // Staff of Uncontrollable Destruction: „cards cannot leave your discard pile“ sperrt auch Teal Fishing Rod und Lone Survivor.
  sperre: async () => {
    const e = {};
    for (const n of ['Teal Fishing Rod', 'Lone Survivor']) {
      const g = await game({ hand: ['Staff of Uncontrollable Destruction', n], deck: ['Cute Dog', 'Cute Dog', 'Cute Dog'], discard: ['Bird'], gold: 40 }, {}, { phase: 2 });
      const davor = grau(g, 0, n); await g.play(0, 'Staff of Uncontrollable Destruction'); if (!g.ps[0].hand.includes(n)) g.give(0, n); g.e.sync();
      e[n] = [davor, grau(g, 0, n), !!(await g.play(0, n)), g.ps[0].discardPile.includes('Bird')];
    }
    return e;
  },
  // Alchemic Journal: die 5 zusätzlichen Gold rechnen mit dem echten Preis und Kents Kredit.
  journal: async () => {
    const J = 'Alchemic Journal', pt = ['Acid Vial', 'Bottled Flame'];
    const wahl = async (p0) => { const g = await game({ hand: [J], potions: pt, ...p0 }, {}, { phase: 2 }); g.on(/Alchemic/, 'draw', { kind: 'optionPicker' }); await g.play(0, J); return g.prompts.some(p => p.kind === 'optionPicker' && /Alchemic/.test(p.title)); };
    return { kent: await wahl({ gold: 4, heroes: [{ name: 'Kent, the Indebted Apprentice' }] }), arm: await wahl({ gold: 4 }), reich: await wahl({ gold: 20 }) };
  },
  // Blood-Soaked Coin: auch die eigene Creature unter einem besiegten Hero.
  muenze: async () => {
    const g = await game({ hand: ['Blood-Soaked Coin'], gold: 10, heroes: [{ hp: 0, sup: ['Bird'] }] }, {}, { phase: 2 });
    g.on(/Blood/, 'equip-0-0-0', { kind: 'target' }); g.on(/Blood/, 'dmg-100', { kind: 'optionPicker' }); await g.play(0, 'Blood-Soaked Coin'); return g.hp(0, 0, 0);
  },
  // The Yeeting: gegen eine in der ersten Runde geschützte Karte verpufft es, statt endlos neu zu fragen.
  yeeting: async () => {
    const Y = 'The Yeeting', g = await game({ hand: [Y, Y], gold: 40 }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2, first: true });
    g.on(/which Hero/, 'hero-0-0', { always: true }); g.on(/Choose Target/, 'equip-1-0-0', { always: true }); await g.play(0, Y);
    return { ablage: g.ps[0].discardPile, hp: g.hp(0, 0), bird: sup(g, 1, 0)[0], zweite: !!(await g.play(0, Y)), fragen: g.find(/Choose Target/).length };
  },
  // The First Circle of Hell holt die gelöschten Potions zurück: Liquid Luck und Flashbang wirken trotzdem weiter.
  hoelle: async () => {
    const LL = 'Liquid Luck', FB = 'Flashbang';
    const g = await game({ hand: [LL, FB], area: 'The First Circle of Hell', deck: ['Fireball'] }, { hand: ['Bird', 'Bird'] }, { phase: 2 });
    g.on(/Liquid/, { cardName: 'Bird' }, { kind: 'cardNamePicker' }); g.on(/Liquid/, { cardName: 'Fireball', source: 'deck' }, { kind: 'cardGallery', always: true });
    await g.play(0, LL); await g.play(0, FB); await g.end(); await g.phase(3); await g.play(1, 'Bird', { hero: 0, slot: 0 });
    return { gesucht: g.ps[0].hand.includes('Fireball'), amZug: g.gs.activePlayer };
  },
  // Liquid Luck lässt sich auch unter Hand- und Suchsperre ansagen; gesucht wird erst im Zug des Gegners.
  ansage: async () => {
    const e = {};
    for (const k of ['handLocked', 'searchLocked']) { const g = await game({ hand: ['Liquid Luck'] }, {}, { phase: 2 }); g.ps[0][k] = true; g.e.sync(); g.on(/Liquid/, { cardName: 'Bird' }, { kind: 'cardNamePicker' }); await g.play(0, 'Liquid Luck'); e[k] = g.ps[0].hand.length; }
    return e;
  },
  // Monster in a Bottle: Zusatzaktion — gesperrt nach Overflowing Chalice und ohne handlungsfähigen Hero, unter Flashbang endet danach der Zug.
  monster: async () => {
    const M = 'Monster in a Bottle', H = 'Gon, the Frostbringer', st = { webbed: { appliedTurn: 4, appliedBy: 1, duration: 2 } };
    const a = await game({ hand: ['Overflowing Chalice', M, 'Bird'] }, {}, { phase: 2 }); a.on(/Chalice/, null, { p: 0 }); await a.play(0, 'Overflowing Chalice'); const nachKelch = !!(await a.play(0, M));
    const b = await game({ hand: [M, 'Bird'], heroes: [{ name: H, st }, null, null] }, {}, { phase: 2 }); const netz = !!(await b.play(0, M));
    const c = await game({ hand: ['Flashbang'] }, { hand: [M, 'Bird'] }, { phase: 2 }); await c.play(0, 'Flashbang'); await c.end(); c.on(/Monster/, p => ({ cardName: 'Bird', source: 'hand' }), { kind: 'cardGallery' }); c.on(/Monster/, { heroIdx: 0, slotIdx: 0, owner: 1 }, { kind: 'zonePick' }); await c.play(1, M);
    return { nachKelch, netz, blitz: [sup(c, 1, 0)[0], c.gs.activePlayer] };
  },
  // Sculpture Theft holt die Creature auf die Hand des Diebs: Homecoming des Besitzers darf reagieren.
  heimkehr: async () => {
    const g = await game({ hand: ['Instant Cryo Stasis', 'Sculpture Theft'], heroes: [{ abil: [DE, MA, DM] }] }, { hand: ['Homecoming'], heroes: [{ abil: [MA, SM, x3('Support Magic')], sup: ['Bird'] }] }, { phase: 3 });
    g.on(/Homecoming/, 'yes', { kind: 'confirm' }); g.on(/Cryo/, 'equip-1-0-0', { kind: 'target' }); g.on(/Sculpture/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Instant Cryo Stasis', { hero: 0 }); await g.settle(); if (g.ps[0].hand.includes('Sculpture Theft')) { await g.phase(4); await g.play(0, 'Sculpture Theft', { hero: 0 }); }
    return { gefragt: g.prompts.some(p => p.pi === 1 && /Homecoming/.test(p.title)) || g.find(/Homecoming/).length > 0, dieb: g.ps[0].hand.includes('Bird'), besitzer: g.ps[1].hand.includes('Bird'), feld: sup(g, 1, 0)[0] };
  },
  // Zwei Spectral Armor auf denselben Hero halbieren zweimal.
  ruestung: async () => {
    const e = [];
    for (const n of [1, 2]) { const g = await game({ hand: ['Fire Bolts'], heroes: [{ abil: [['Destruction Magic']] }] }, { hand: Array(n).fill('Spectral Armor'), heroes: [{ abil: [['Magic Arts']] }] }, { phase: 3 }); g.on(/Fire Bolts/, 'hero-1-0', { p: 0 }); g.on(/Spectral/, 'yes', { kind: 'confirm', always: true }); const v = g.hp(1, 0); await g.play(0, 'Fire Bolts', { hero: 0 }); e.push(v - g.hp(1, 0)); }
    return e;
  },
  // „An enemy target“: auch der eigene Hero, den gerade der Gegner kontrolliert; der übernommene Gegnerhero nicht.
  feind: async () => {
    const g = await game({ hand: ['Fire Bolts'], heroes: [{}, { abil: [DM] }] }, {}, { phase: 3 }); await g.e.actionTakeHeroPermanently(1, 0, 0, { sourceName: 'Test' }); g.e.sync();
    let z = []; g.on(/Fire Bolts/, p => { z = p.validTargets.map(t => t.id).sort(); return ['hero-0-0']; }, { kind: 'target', p: 0 }); await g.play(0, 'Fire Bolts', { hero: 1 });
    const l = await leihe(['Fire Bolts'], {}, { heroes: [{ abil: [DM] }] }); await l.phase(3); let y = []; l.on(/Fire Bolts/, p => { y = p.validTargets.map(t => t.id).sort(); return ['hero-1-1']; }, { kind: 'target', p: 0 }); await l.play(0, 'Fire Bolts', { hero: 0 });
    return { abgegeben: z, geliehen: y };
  },
  // Geliehener Hero: Instant Cryo Stasis und Guard Change lesen SEINE Stufe, nicht die des eigenen Heroes am selben Platz.
  leihstufe: async () => {
    const e = {};
    for (const [n, s, sch] of [['Instant Cryo Stasis', DE, 'cryo'], ['Guard Change', x3('Support Magic'), 'guard']]) {
      const opt = { deck: ['Bird'], heroes: [{ sup: ['Bird'] }, { sup: ['Bird'] }] };
      const a = await leihe([n], { abil: [s] }, opt, { heroes: [{ sup: ['Bird'] }] }), b = await leihe([n], { abil: [[s[0]]] }, { ...opt, heroes: [{ abil: [s], sup: ['Bird'] }, { sup: ['Bird'] }] }, { heroes: [{ sup: ['Bird'] }] });
      const da = (g) => JSON.stringify(g.state[0].heroPlayableCards?.charmed || {}).includes(n);
      e[sch] = [da(a), da(b)];
    }
    return e;
  },
  // Compulsory Body Swap und Aurora Borealis mit geliehenem Wirker.
  tausch: async () => {
    const S = 'Compulsory Body Swap', A = 'Aurora Borealis', akt = (g) => g.prompts.some(p => p.kind === 'heroAction');
    const a = await leihe([S, 'Fire Bolts'], { abil: [MA] }, { heroes: [{}, { abil: [DM] }] }); await a.phase(3); a.on(/Choose any 2/, ['hero-0-0', 'hero-0-1']); await a.play(0, S, LEIH);
    const b = await leihe([S, 'Fire Bolts'], { abil: [MA, DM] }); await b.phase(3); b.on(/Choose any 2/, ['hero-1-0', 'hero-0-1']); await b.play(0, S, LEIH);
    const au = async (h, p0 = {}) => { const g = await leihe([A], h, { deck: ['Fire Bolts', 'Cure', 'Haste'], ...p0 }); await g.phase(3); g.on(/Choose up to/, ['Fire Bolts', 'Cure', 'Haste']); await g.play(0, A, LEIH); return g.prompts.some(p => /Delete 2/.test(p.msg)); };
    return { fremd: akt(a), dabei: akt(b), aurora: [await au({ abil: [MA, DM] }), await au({ abil: [MA] }, { heroes: [{ abil: [DM] }] })] };
  },
  // Friendship, die per Tausch vom Gegner kommt, gewährt ihre Zusatzaktion noch in diesem Zug; die eigene kein zweites Mal.
  freund: async () => {
    const S = 'Compulsory Body Swap', SU = ['Support Magic'], g = await game({ hand: [S, 'Heal', 'Heal'], heroes: [{ abil: [MA] }, { hp: 200 }] }, { heroes: [{ abil: [['Friendship'], SU] }] }, { phase: 3 });
    g.on(/Choose any 2/, ['hero-0-1', 'hero-1-0']); g.on(/Heal/, 'hero-0-1'); await g.play(0, S, { hero: 0 }); const erste = !!(await g.play(0, 'Heal', { hero: 1 })), zweite = !!(await g.play(0, 'Heal', { hero: 1 }));
    return { erste, zweite };
  },
};

(async () => {
  const E = {}; const nur = process.argv.slice(2);
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
