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
  // Raptoren: die Folge-Beschwörung ist eine Zusatzaktion — ohne Ladung der Mission gibt es sie nicht.
  raptoren: async () => {
    const lauf = async (lad) => { const g = await game({ hand: [G('Raptoren'), G('Triceras')], heroes: [{ abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3, after: (x) => { if (lad != null) { x.ps[0]._missionLockTurn = x.gs.turn; x.ps[0]._missionCharges = lad; } } });
      await g.play(0, G('Raptoren'), { hero: 0, slot: 0 }); await g.settle(); return [sup(g, 0, 1).join(''), g.ps[0]._missionCharges ?? null]; };
    return { frei: await lauf(null), eine: await lauf(1), keine: await lauf(0) };
  },
  // Brachion und Test Dummy: Schaden kann nicht negiert werden (Guardian, Resilient Monkee); Defending the Gate negiert die ganze Karte (Nr. 92).
  brachion: async () => {
    const lauf = async (n, schild) => { const g = await game({ heroes: [{ sup: [n] }] }, {}, { phase: 2 }); const i = g.inst(0, 0, 0); if (schild) i.counters._monkeeShieldUntilTurn = g.gs.turn + 1;
      await g.run(g.e.actionDealCreatureDamage({ name: 'Bird', owner: 1, heroIdx: 0 }, i, 30, 'creature', { sourceOwner: 1, canBeNegated: true })); return g.inst(0, 0, 0) ? g.hp(0, 0, 0) : 'weg'; };
    const tor = await game({ hand: ['Bird', 'Bird'], heroes: [{ sup: [G('Spinor')] }] }, { heroes: [{ abil: [x3('Support Magic'), SM, MA], sup: [G('Brachion')], sur: 'Defending the Gate' }] }, { phase: 2 }); tor.on(/Defending/, 'yes'); tor.on(/Spinor/, 'equip-1-0-0', { kind: 'target' }); await tor.creature(0, 0, 0);
    return { brachion: await lauf(G('Brachion'), true), dummy: await lauf('Test Dummy', true), bird: await lauf('Bird', true), tor: [tor.hp(1, 0, 0) < 400, tor.ps[1].surpriseZones[0].length] };
  },
  // King Trex: Stufe 0 gilt laufend für jeden kontrollierten Helden, aber nur für Handkarten.
  trexStufe: async () => {
    const wieder = await game({ hand: [G('Ankylos')], heroes: [{ sup: [TREX] }, { hp: 0 }] }, {}, { phase: 3 }); await wieder.run(wieder.e.actionReviveHero(0, 1, 400, {})); await wieder.settle();
    const leih = await apfel({ hand: [G('Ankylos')], heroes: [{ sup: [TREX] }] });
    const frost = await game({ hand: [G('Ankylos')], heroes: [{ sup: [TREX] }] }, {}, { phase: 3 }); frost.inst(0, 0, 0).counters.frozen = 1; await frost.settle();
    return { wiederbelebt: await wieder.play(0, G('Ankylos'), { hero: 1, slot: 0 }), geliehen: await leih.play(0, G('Ankylos'), { hero: 1, slot: 0, ...FREMD }), gefroren: await frost.play(0, G('Ankylos'), { hero: 1, slot: 0 }) };
  },
  // King Trex: Opfer und „1 je Hero" nach Brettseite.
  trexSeite: async () => {
    const a = await apfel({ hand: [G('Triceras'), TREX], heroes: [{ sup: [G('Raptoren')] }, { abil: [SM] }] }, { heroes: [{}, { abil: [SM] }] }); await a.play(0, G('Triceras'), { hero: 1, slot: 0, ...FREMD }); a.on(/Trex/, 'equip-0-0-0', { kind: 'target' }); await a.play(0, TREX, { hero: 1, slot: 0 });
    const b = await apfel({ hand: [G('Triceras')], heroes: [{ sup: [] }] }, { heroes: [{ sup: [G('Raptoren')] }, { abil: [SM] }] }); await b.play(0, G('Triceras'), { hero: 1, slot: 0, ...FREMD }); await b.end(); b.give(1, TREX); await b.phase(3);
    return { triceras: sup(a, 1, 1)[0], raptoren: sup(a, 0, 0)[0], trex: sup(a, 0, 1)[0], zweiter: await b.play(1, TREX, { hero: 1, slot: 1 }) };
  },
  // Ankylos: der übernommene Held ist der einzige mögliche Beschwörer.
  ankylos: async () => { const g = await apfel({ hand: [G('Ankylos')], heroes: [{ sup: [G('Triceras')] }, { sup: [G('Stegon')] }, { sup: [G('Spinor')] }] }, { heroes: [{}, { abil: [SM] }] }); await g.play(0, G('Ankylos'), { hero: 1, slot: 0, ...FREMD }); return sup(g, 1, 1)[0]; },
  // Slippery Ice schiebt keinen zweiten Gigantisaur zu einem Helden; Guard Change darf zwei tauschen.
  versetzen: async () => {
    const g = await game({ heroes: [{ sup: [G('Ankylos')] }, { sup: [G('Triceras')] }] }); const [a, b] = [g.inst(0, 0, 0), g.inst(0, 1, 0)]; const q = { still: true, source: { name: 'Guard Change', owner: 0 }, sourceOwner: 0 };
    return { zweiter: g.e.kreaturVersetzenGesperrt(a, 0, 1, 1, q), frei: g.e.kreaturVersetzenGesperrt(a, 0, 2, 0, q), tausch: g.e.kreaturVersetzenGesperrt(a, 0, 1, 0, { ...q, tauschMit: b }), bird: g.e.kreaturVersetzenGesperrt(b, 0, 2, 0, q) };
  },
  // Stomp: „in its Support Zones" und „once per Hero" nach Brettseite.
  stomp: async () => {
    const ST = G('Stomp'); const g = await apfel({ hand: [G('Triceras'), ST, ST], heroes: [{ abil: [SM] }, {}] }, { heroes: [{}, { abil: [SM] }] }); await g.play(0, G('Triceras'), { hero: 1, slot: 0, ...FREMD });
    g.on(/Stomp/, 'hero-1-0', { always: true }); const leer = await g.play(0, ST, { hero: 1 }); const geliehen = await g.play(0, ST, { hero: 1, ...FREMD }); g.give(1, ST); await g.end(); await g.phase(3); return { leer, geliehen, gegner: await g.play(1, ST, { hero: 1 }) };
  },
  // Pangaia erhöht die HP einer Kreatur nicht, die von allen Spells unberührt bleibt.
  pangaia: async () => { const BT = 'Black-Thorn Dragon'; const g = await game({ area: 'Pangaia, the Dino Domain', hand: [BT], heroes: [{ abil: [SM], sup: ['Dragolfin', 'Bird'] }] }, {}, { phase: 3 }); await g.play(0, BT, { hero: 0, slot: 2 }); const i = g.e.cardInstances.find(c => c.name === BT && c.zone === 'support'); return i ? i.counters.maxHp ?? 250 : 'fehlt'; },
  // Zwei Skulls: die zweite wird nicht angeboten, der Creature-Effekt bleibt negiert.
  skull: async () => { const g = await game({ hand: [G('Skull'), G('Skull')] }, { heroes: [{ sup: [G('Triceras')] }], hand: ['Bird'] }, { active: 1, phase: 2 }); await g.creature(1, 0, 0); return { skulls: g.ps[0].hand.length, bird: g.ps[1].hand.includes('Bird') }; },
  // Bouldor Demon nimmt den für die laufende Beschwörung gehaltenen Platz nicht weg.
  daemon: async () => { const BI = 'Blue-Ice Dragon'; const g = await game({ hand: [BI], deck: ['Infernous Demon'], heroes: [{ abil: [SM], sup: ['Bouldor Demon', 'Bird', 'Bird'] }, { sup: ['Bird'] }] }, {}, { phase: 2 }); g.on(/Blue-Ice/, ['equip-0-1-0'], { kind: 'target' }); await g.play(0, BI, { hero: 0, slot: 0 }); return sup(g, 0, 0)[0]; },
  // Heinz: der HP-Zuschlag wird nach Wiederbelebung und nach dem Ende einer Negation abgeglichen; ein gewonnener Heinz-Effekt löst Ausrüstungen zweimal aus.
  heinz: async () => {
    const hh = (g) => [g.ps[0].heroes[0].hp, g.ps[0].heroes[0].maxHp]; const mk = (h = {}, o = {}) => game({ gold: 50, hand: [CAT, 'Bird'], heroes: [{ name: HEINZ, hp: 600, maxHp: 600 }, h] }, o, { phase: 2 });
    const a = await mk(); await a.play(0, CAT, { hero: 0, slot: 0 }); const mit = hh(a); await a.run(a.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, a.ps[0].heroes[0], 2000, 'other')); await a.settle(); await a.run(a.e.actionReviveHero(0, 0, 200, {})); await a.settle();
    const b = await mk(); await b.play(0, CAT, { hero: 0, slot: 0 }); b.ps[0].heroes[0].statuses.negated = { appliedTurn: 5, appliedBy: 1 }; await toeten(b, 1, 0, 0, 0); await b.settle(); await b.run(b.e.removeHeroStatus(0, 0, 'negated', { bypassUnhealable: true })); await b.settle();
    const P = 'Pseudonia, the Skill Devourer'; const c = await game({ gold: 50, hand: [CAT, 'Bird'], heroes: [{ name: P }, { name: HEINZ }] }, {}, { phase: 2 }); c.on(/Pseudonia/, 'yes'); await c.run(c.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, c.ps[0].heroes[1], 2000, 'other')); await c.settle(); await c.play(0, CAT, { hero: 0, slot: 0 }); await c.equip(0, 0, 0);
    return { mit, belebt: hh(a), negation: hh(b)[1], gewonnen: 400 - Math.min(...c.ps[1].heroes.map(h => h.hp)) };
  },
  // Harpyformer Choir: der Schild geht nicht an Treffer verloren, die ohnehin keinen (senkbaren) Schaden machen.
  choir: async () => {
    const lauf = async (n) => { const g = await game({ heroes: [{ sup: [n, G('Triceras')] }] }); g.ps[0]._kreaturenSchild = [{ by: 'Harpyformer Choir', reduce: 100, turn: g.gs.turn }]; const src = { name: 'Bird', owner: 1, heroIdx: 0 };
      await g.run(g.e.processCreatureDamageBatch([0, 1].map(s => ({ inst: g.inst(0, 0, s), amount: 150, type: 'creature', source: src, sourceOwner: 1, canBeNegated: true, isStatusDamage: false, animType: null })))); return g.hp(0, 0, 1); };
    return { baihu: await lauf('Cardinal Beast Baihu'), brachion: await lauf(G('Brachion')), triceras: await lauf(G('Stegon')) };
  },
  // Suchsperre: Ska & Co. fragen nicht (und Ska zieht keine HP ab).
  suchsperre: async () => {
    const lauf = async (n, ab) => { const g = await game({ hand: [n], deck: [ab], heroes: [{ abil: [SM] }] }, { heroes: [{ sup: ['Siege'] }] }, { phase: 2 }); const vor = g.prompts.length; await g.play(0, n, { hero: 0, slot: 0 }); return [g.ps[0].heroes[0].hp, g.prompts.slice(vor).filter(p => JSON.stringify(p).includes(n)).length]; };
    return { ska: await lauf('Ska Harpyformer', 'Performance'), choir: await lauf('Harpyformer Choir', 'Summoning Magic') };
  },
  // Ska: legt auch an übernommene Helden an; Resistance fängt das Anlegen ab, die Ability bleibt im Deck.
  ska: async () => {
    const SK = 'Ska Harpyformer'; const a = await game({ hand: ['Performance'], deck: ['Fighting'], heroes: [{ sup: [SK] }] }, {}, { phase: 2, after: (x) => { x.e.actionStealHero(0, 1, 0, { sourceName: 'Cute Angel Molinda' }); } }); await a.settle(); let wahl = null;
    a.on(/Ska/, (ep) => { wahl = ep.options.length; return { optionId: ep.options[ep.options.length - 1].id }; }, { kind: 'optionPicker' }); await a.creature(0, 0, 0);
    const b = await game({ hand: ['Performance'], deck: ['Fighting'], heroes: [{ sup: [SK], abil: [x3('Resistance')] }] }, {}, { phase: 2 }); b.on(/Ska/, { optionId: '0' }, { kind: 'optionPicker' }); await b.creature(0, 0, 0);
    return { wahl, fremd: (a.ps[1].abilityZones[0] || []).flat().includes('Fighting'), resistance: b.ps[0].mainDeck.includes('Fighting') };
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
