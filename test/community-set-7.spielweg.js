'use strict';
// Hilfsprozess zu `community-set-5.test.js` (kein eigener Test): behobene mittlere Fehler des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`).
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

const SZENEN = {
  // Slippery Narw legt genau eine Handinstanz an und meldet die Herkunft; Skates bewegen, was auf der eigenen Seite liegt; Umsetzen ist keine Beschwörung (Summoning Circle).
  slippery: async () => {
    const N = 'Slippery Narw', K = 'Slippery Skates';
    const zug = { ohne: async () => {
      const g = await game({ hand: [], discard: ['Cute Cat'], heroes: [{ sup: [N, 'Bird'] }] }, { discard: ['Future Tech Gear', 'Future Tech Gear'], heroes: [{}, { sup: ['', 'Future Tech Gear'] }] }, { phase: 4, active: 1 });
      let k = 0; g.on(/Slippery|Ice|move/i, (ep) => { if (k++) return { done: true }; const c = ep.creatures.find(x => x.name === N); return { instId: c.instId, destHeroIdx: c.dests[0].heroIdx, destSlot: c.dests[0].slotIdx }; }, { kind: 'slipperyMove', always: true });
      g.on(/Narw/, 'equip-0-0-1', { kind: 'target' }); g.on(/Narw/, () => ({ cardName: 'Cute Cat', source: 'discard' }), { kind: 'cardGallery' });
      await g.end(); return [g.ps[0].hand.filter(n => n === 'Cute Cat').length, g.e.cardInstances.filter(c => c.zone === 'hand' && c.name === 'Cute Cat').length, g.ps[0].discardPile];
    } };
    const s = await game({ heroes: [{ sup: ['', K] }] }, { hand: ['Elusive Hind'], heroes: [{ abil: [SM] }] }, { active: 1, phase: 3 });
    await s.play(1, 'Elusive Hind', { hero: 0, heroOwner: 0, slot: 0, targetOwner: 0, zoneOwner: 0 }); await s.end();
    s.on(/Skates/, ep => ({ creatureSlot: ep.creatures[0].zoneSlot, destHeroIdx: ep.destZones[0].heroIdx, destSlot: ep.destZones[0].slotIdx }), { kind: 'skatesMove' });
    const h = await game({ area: 'Slippery Ice', heroes: [{ sup: ['Bird'] }, { sup: ['Summoning Circle'] }] }, {}, { phase: 2 }); await h.area(0, 0, 'Slippery Ice');
    const b = h.e.cardInstances.find(c => c.name === 'Bird' && c.zone === 'support');
    return { narw: await zug.ohne(), skates: await s.equip(0, 0, 1), circle: [b.heroIdx, h.e.creatureCurrentHp(b)] };
  },
  // Echos negierte Kopie von Doomed Pirate wählt keinen Hero; Salt Ray negiert auch Paraseeds Rückkehr.
  echoRay: async () => {
    const g = await game({ heroes: [{ name: 'Echo, Child of the Salt Dunes', abil: [SM] }] }, { heroes: [{ sup: ['Doomed Pirate'] }] }, { phase: 2 });
    g.on(/^Echo/, { cardName: 'Doomed Pirate', source: 'echo' }, { kind: 'cardGallery' });
    await g.run(g.e.actionDealCreatureDamage({ name: 'Test', owner: 0 }, g.inst(1, 0, 0), 5, 'other', { sourceOwner: 0, canBeNegated: true })); await g.run(g.e._flushSurpriseDrawChecks()); await g.settle();
    const r = await game({ hand: ['Paraseed'], heroes: [{ sup: ['', 'Salt Ray'], abil: [SM] }] }, {}, { phase: 2 });
    r.on(/Salt Ray/, { cardName: 'Paraseed', source: 'hand' }, { kind: 'cardGallery' }); r.on(/Salt Ray/, { heroIdx: 0, slotIdx: 2, owner: 0 }, { kind: 'zonePick' });
    await r.run(r.e.actionDealCreatureDamage({ name: 'Test', owner: 1 }, r.inst(0, 0, 1), 10, 'other', { sourceOwner: 1, canBeNegated: true })); await r.run(r.e._flushSurpriseDrawChecks()); await r.settle();
    return { kopie: sup(g, 0, 0).includes('Doomed Pirate'), fragen: g.find(/Pirate/).length, paraseed: r.ps[0].discardPile };
  },
  // Crimson Web negiert auch ohne Platz am Angreifer; lösen darf (und zahlt) der Kontrolleur des gefesselten Heroes. Skull Spider: kein Bonus gegen den eigenen übernommenen Hero.
  spinnen: async () => {
    const CW = 'Crimson Web';
    const v = await game({ hand: ['Quick Attack'], heroes: [{ abil: [FI], sup: ['Bird', 'Bird', 'Bird'] }] }, { heroes: [{ abil: [DE], sur: CW }] }, { phase: 3 }); v.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); await v.play(0, 'Quick Attack', { hero: 0 });
    const g = await apfel({ hand: ['Fireball', 'Bird'], heroes: [{}] }, { hand: ['Bird', 'Bird'], heroes: [{ abil: [DE], sur: CW }, { abil: [DM] }] });
    g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 1, ...FREMD }); const vor = [g.ps[0].hand.length, g.ps[1].hand.length];
    await g.equip(0, 1, 0, { heroOwner: 1 }); const zahlt = [g.ps[0].hand.length - vor[0], g.ps[1].hand.length - vor[1]];
    const s = await apfel({ hand: ['Fireball'], heroes: [{ sup: ['Crimson Skull Spider'] }] }, { heroes: [{ abil: [DM], sur: 'Booby Trap' }, { abil: [DM] }] }); s.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); await s.play(0, 'Fireball', { hero: 1, ...FREMD });
    const b = await game({ hand: ['Baby Spider', 'Baby Spider'], heroes: [{ sup: ['Brain Spider'] }] }, {}, { phase: 3 }); await b.play(0, 'Baby Spider', { hero: 0, slot: 1 });
    return { voll: [v.hp(1, 0), v.ps[1].discardPile], zahlt, skull: s.hp(1, 1), baby: await b.play(0, 'Baby Spider', { hero: 0, slot: 2 }) };
  },
  // Brain Spider gilt in jedem Fenster: Zugende, Schadensfenster, Defending the Gate; mehrere Anwender → Wahl; ohne Brain Spider nichts.
  brain: async () => {
    const zugende = async (brain, zwei) => { const g = await game({ heroes: [{ abil: [DM], sup: brain ? ['Brain Spider'] : [] }, { name: 'Zamorin, the Spice Rajah', sur: 'Skull Carpet Bombing' }, { name: 'Zamorin, the Spice Rajah', abil: zwei ? [DM] : [] }] }, {}, { phase: 4 });
      if (zwei) g.on(/Carpet/, 'hero-0-2', { kind: 'target' }); await g.end(); return [g.hp(1, 0), g.find(/Carpet/).map(p => p.kind)]; };
    const tor = async (brain) => { const g = await game({ hand: ['Dark Gear'], gold: 40, heroes: [{}] }, { heroes: [{ abil: [MA], sup: brain ? ['Brain Spider', 'Bird'] : ['', 'Bird'] }, { name: 'Zamorin, the Spice Rajah', sur: 'Defending the Gate' }, 'Zamorin, the Spice Rajah'] }, { phase: 2 });
      g.on(/Dark Gear/, 'equip-1-0-1', { kind: 'target' }); await g.play(0, 'Dark Gear'); return sup(g, 1, 0)[1]; };
    return { mit: await zugende(true), ohne: await zugende(false), wahl: await zugende(true, true), tor: [await tor(true), await tor(false)] };
  },
  // Performance zählt bei Cannibalism und Terror mit; Terror zählt auch den Effekt einer liegenden Area und Stapel in Xals Support Zones.
  stufen: async () => {
    const heil = async (z) => { const g = await game({ heroes: [{ hp: 100, abil: [z], sup: ['Bird'] }] }, {}, { active: 1, phase: 2 }); await g.run(g.e.actionDealCreatureDamage({ name: 'Horned Demon', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0), 999, 'creature', { sourceOwner: 1 })); return g.hp(0, 0) - 100; };
    const schw = async (h) => { const g = await game({ heroes: [h, {}] }, {}, { phase: 2 }); return [g.e.terrorSchwelle(0).threshold, g.state[0].terrorThreshold]; };
    const a = await game({ area: 'Slippery Ice', heroes: [{ abil: [['Terror']], sup: ['Bird'] }] }, {}, { phase: 2 }); await a.area(0, 0, 'Slippery Ice');
    return { heil: [await heil(['Cannibalism']), await heil(['Cannibalism', 'Performance']), await heil(['Cannibalism', 'Performance', 'Performance'])],
      terror: [await schw({ abil: [['Terror']] }), await schw({ abil: [['Terror', 'Performance']] }), await schw({ abil: [['Terror', 'Performance', 'Performance']] }), await schw({ name: 'Xal, the Animated Armor', sup: [['Terror', 'Terror']] })],
      area: a.gs._terrorTracking?.[0] || [] };
  },
  // Diplomacy: „only control 1"; nach der Bezahlung ist der Effekt verbraucht. Trapping und Bakhm: auch die Zusatzzone von Flying Island in the Sky.
  abilities: async () => {
    const c = 'Cykyran War Counselor', D = ['Diplomacy', 'Diplomacy'];
    const w = await game({ gold: 60, heroes: [{ abil: [D], sup: [c] }] }, { heroes: [{ sup: [c] }] }, { phase: 2 });
    const t = await game({ gold: 60, heroes: [{ abil: [D] }] }, { heroes: [{ sup: ['Bird'], sur: 'Defending the Gate', abil: [MA] }] }, { phase: 2 });
    await t.freeAbility(0, 0, 0); const gold = t.ps[0].gold; const zweimal = await t.freeAbility(0, 0, 0);
    const b = await game({ hand: ['Flying Island in the Sky', 'Water Golem'], deck: ['Water Golem'], gold: 50, heroes: [{ name: 'Bakhm, the Desert Digger', abil: [['Trapping'], ['Summoning Magic']], sur: 'Booby Trap', sup: ['Bird', 'Bird', ''] }] }, {}, { phase: 2 });
    await b.play(0, 'Flying Island in the Sky', { hero: 0, slot: 2 });
    return { counselor: [await w.freeAbility(0, 0, 0), w.ps[0].gold], gold, zweimal, trapping: await b.freeAbility(0, 0, 0) };
  },
  // Luck: die Ansage endet zu Beginn des eigenen Zuges, auch gestunnt, negiert oder besiegt; Übernehmen ist kein Spielen, eine Artifact-Area zählt einmal.
  luck: async () => {
    const ende = async (st) => { const g = await game({ heroes: [{ abil: [['Luck']] }] }, {}, { phase: 2 }); g.on('Luck', 'Bird'); await g.freeAbility(0, 0, 0); await g.end(); const h = g.ps[0].heroes[0];
      if (st === 'tot') await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, h, 9999, 'destruction')); else if (st) h.statuses[st] = { appliedTurn: g.gs.turn, appliedBy: 1 };
      await g.end(); return g.e.cardInstances.find(c => c.name === 'Luck' && c.zone === 'ability').counters.luckTarget ?? null; };
    const zieht = async (ansage, p1, tun) => { const g = await game({ heroes: [{ abil: [['Luck']], sup: ['Bird'] }] }, { gold: 60, ...p1 }, { phase: 2 }); g.on('Luck', ansage); await g.freeAbility(0, 0, 0); await g.end(); const n = g.ps[0].hand.length; await tun(g); return g.ps[0].hand.length - n; };
    return { offen: [await ende(), await ende('stunned'), await ende('negated'), await ende('tot')],
      uebernommen: await zieht('Bird', { heroes: [{ abil: [x3('Diplomacy')] }] }, (g) => { g.on('Diplomacy', 'equip-0-0-0'); return g.freeAbility(1, 0, 0); }),
      pier: await zieht("Smuggler's Pier", { hand: ["Smuggler's Pier"] }, (g) => g.play(1, "Smuggler's Pier")) };
  },
  // Skulltop Castle: die Marke wandert mit aufs Brett (Area, Artifact-Area, Ability).
  skulltop: async () => {
    const S = 'Skulltop Castle';
    const nimm = async (n, o0) => { const g = await game({ gold: 60, ...o0 }, { area: S, discard: [n] }, { phase: 2 }); g.on(S, n); await g.area(0, 1, S); return g; };
    const bagger = async (g) => { await g.play(0, 'Excavator Bucket', { hero: 0, slot: 0 }); g.on(/Excavator/, 'area-0-0'); await g.equip(0, 0, 0); return g.ps[1].deletedPile; };
    const a = await nimm('Graveyard of Limited Power', { hand: ['Excavator Bucket'], heroes: [{ abil: [['Decay Magic']] }] }); await a.phase(3); await a.play(0, 'Graveyard of Limited Power', { hero: 0 }); if (a.gs.currentPhase < 4) await a.phase(4);
    const p = await nimm("Smuggler's Pier", { hand: ['Excavator Bucket'] }); await p.play(0, "Smuggler's Pier");
    const l = await nimm('Luck', { heroes: [{ name: 'Patty, the Ninja of Revenge' }] }); await l.play(0, 'Luck', { hero: 0, slot: 0 }); await l.heroFx(0, 0);
    return { area: await bagger(a), pier: await bagger(p), ability: l.ps[1].deletedPile };
  },
  // Gesperrte Namen (Tamed Hell Fox …): auch keine Reaktion und kein Aufstieg; mit dem Zugende ist es für beide vorbei.
  sperre: async () => {
    const W = 'Waflav, the Metamorphing Monstrosity';
    const lauf = async (naechster) => { const g = await game({ hand: ['Bamboo Shield'], gold: 60, heroes: [{}] }, {}, { phase: 2 }); g.ps[0]._creationLockedNames = new Set(['Bamboo Shield']); if (naechster) await g.end();
      await g.run(g.e.actionDealDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, g.ps[0].heroes[0], 50, 'destruction')); return g.hp(0, 0); };
    const a = await game({ hand: ['Stormkissed Waflav'], heroes: [W] }, {}, { phase: 2 }); a.ps[0].heroes[0]._evolutionCounters = 3; a.ps[0]._creationLockedNames = new Set(['Stormkissed Waflav']); await a.play(0, 'Stormkissed Waflav', { hero: 0 });
    return { reaktion: await lauf(false), gegnerzug: await lauf(true), aufstieg: a.ps[0].heroes[0].name === W };
  },
  // Waflav zählt Heroes, die er ohne Schaden besiegt, genau einmal; Opfer durch HP-Kosten nicht.
  waflav: async () => {
    const W = 'Waflav, the Metamorphing Monstrosity', A = [FI, DM, DE]; const ev = (g) => g.ps[0].heroes[0]._evolutionCounters || 0;
    const m = await game({ hand: ['Midnight Assault'], heroes: [{ name: W, abil: A }] }, { heroes: [{ hp: 100 }] }, { phase: 3 }); m.on('Midnight Assault', 'hero-1-0'); await m.play(0, 'Midnight Assault', { hero: 0 });
    const d = await game({ hand: ['Eraser Beam'], heroes: [{ name: W, abil: A }] }, {}, { phase: 3 }); d.on('Eraser Beam', 'hero-1-0', { kind: 'target' }); await d.play(0, 'Eraser Beam', { hero: 0 });
    return { ohneSchaden: [m.hp(1, 0), ev(m)], mitSchaden: [d.hp(1, 0) > 0, ev(d)] };
  },
  // Rose antwortet auf Treffer ohne Schaden; Peony zählt die auflösende Karte nicht als Handkarte.
  blumen: async () => {
    const R = 'Heirloom Flower Rose', P = 'Heirloom Flower Peony'; const zaehler = (g, n, v) => { g.e.cardInstances.find(c => c.name === n && c.zone === 'support').counters.bloomCounter = v; };
    const g = await game({ heroes: [{ sup: [R] }] }, { hand: ['Curse'], heroes: [{ abil: [DE] }] }, { phase: 3, active: 1 }); zaehler(g, R, 2); g.on('Curse', 'hero-0-0'); await g.play(1, 'Curse', { hero: 0 });
    const p = await game({ hand: ['Treasure Chest', 'Bird', 'Bird', 'Bird'], gold: 20, heroes: [{ sup: [P] }] }, {}, { phase: 2 }); zaehler(p, P, 3); await p.play(0, 'Treasure Chest', { hero: 0 });
    return { rose: g.hp(1, 0), peony: p.ps[0].hand.length };
  },
  // Rückstoß (Fireshield, Spiky Armor) trifft den übernommenen Angreifer, nicht den Hero am selben Platz des Kontrolleurs.
  rueckstoss: async () => {
    const o = {};
    for (const [n, x] of [['Fireshield', { hand: ['Fireshield'], heroes: [{ abil: [DM] }, { abil: [FI] }] }], ['Spiky Armor', { hand: ['Spiky Armor'], gold: 40, heroes: [{}, { abil: [FI] }] }]]) {
      const g = await apfel({ hand: ['Quick Attack'], heroes: [{}, {}] }, x); g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 1, ...FREMD }); o[n] = [g.hp(1, 0) < 400, g.hp(0, 1), g.hp(1, 1) < 400];
    }
    return o;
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
