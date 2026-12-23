'use strict';
// Hilfsprozess zu `community-set-11.test.js` (kein eigener Test): die leichten Funde des Community-Sets, gespielt als kleine Partien (`partie.spielweg.js`). Eine Zeile `ERGEBNIS {…}`.
// Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting'), AD = ['Adventurousness'];
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const grau = (g, pi, n) => { const st = g.state[pi]; return [...(st.unactivatableArtifacts || []), ...(st.blockedSpells || []), ...(st.cardGateBlockedCards || [])].includes(n); };
const klick = (g, pi, n) => (g.state[pi].activatableCreatures || []).some(x => x.cardName === n && x.canActivate);
const brennt = () => ({ st: { burned: { appliedTurn: 4, appliedBy: 1 } } });

const SZENEN = {
  // Keine leeren Klicks: ohne Nutzen (alles brennt, Suche gesperrt, kein aktiver Effekt) ist der Effekt nicht anklickbar.
  leereKlicks: async () => {
    const h = await game({ hand: ['Destruction Magic'], heroes: [{ ...brennt(), sup: ['Grunge Harpyformer'] }, brennt(), brennt()] }, { heroes: [brennt(), brennt(), brennt()] }, { phase: 2 });
    h.inst(0, 0, 0).counters.burned = true; h.e.sync(); await h.settle();
    const d = await game({ heroes: [{ sup: ['Steam Dwarf Diver'] }] }, { heroes: [{ sup: ['Siege'] }] }, { phase: 2 });
    Object.assign(d.inst(0, 0, 0).counters, { currentHp: 250, maxHp: 250 }); d.e.sync(); await d.settle();
    const m = await game({ heroes: [{ sup: ['Taunting Elephant', 'Bomb Mite'] }] }, {}, { phase: 2 });
    return { harpy: klick(h, 0, 'Grunge Harpyformer'), diver: klick(d, 0, 'Steam Dwarf Diver'), mite: klick(m, 0, 'Bomb Mite') };
  },
  // Karten ohne mögliche Wirkung sind ausgegraut (und der Server lehnt sie ab).
  ausgegraut: async () => {
    const e = {}, f = async (n, a, b = {}, o = { phase: 2 }, vor = null) => { const g = await game({ hand: [n, ...(a.hand || [])], ...a, ...(a.hand ? { hand: [n, ...a.hand] } : {}) }, b, o); if (vor) await vor(g); return [grau(g, 0, n), !!(await g.play(0, n))]; };
    e.doom3 = await f('Book of Doom', {}, {}, { phase: 2 }, (g) => { g.ps[0].gold = 3; return g.settle(); }); e.doom4 = await f('Book of Doom', {}, {}, { phase: 2 }, (g) => { g.ps[0].gold = 4; return g.settle(); });
    e.guardian = await f('Dead Guardian', { gold: 30 }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] });
    e.illusion = await f('Create Illusion', { hand: ['Create Illusion'], deck: x3('Bird'), heroes: [{ abil: [MA] }] }, {}, { phase: 2 }, (g) => g.play(0, 'Create Illusion'));
    return e;
  },
  // Divine Awakening: ein per Golden Apple geliehener Hero ist gegen eigene Karten immun und kein Träger.
  erwachen: async () => {
    const g = await game({ hand: ['Golden Apple', 'Divine Awakening'], gold: 60, heroes: [{ abil: [['Summoning Magic'], MA, x3('Support Magic')] }] }, { heroes: [{}, { name: 'Arthor, the King of Blackport' }] }, { phase: 2 });
    g.on(/Golden/, 'hero-1-1'); await g.play(0, 'Golden Apple'); return grau(g, 0, 'Divine Awakening');
  },
  // Petrification Break: auch ein übernommener, betäubter Hero kann sie nutzen.
  versteinert: async () => {
    const g = await game({ hand: ['Petrification Break'], heroes: ['Molinda, the Cutest Being in the Sky'] }, { heroes: [{}, { st: { stunned: { appliedTurn: 4, appliedBy: 0, duration: 2 } }, abil: [x3('Support Magic')] }] }, { phase: 2 });
    g.on(/Molinda/, 'hero-1-1'); await g.heroFx(0, 0); await g.phase(3); await g.play(0, 'Petrification Break', { hero: 1, heroOwner: 1, charmedOwner: 1 }); return [sup(g, 1, 1)[0], !!g.ps[1].heroes[1].statuses.stunned];
  },
  // Monster Nest: der eigene Platz zählt für eine Drei-Zonen-Creature mit.
  nest: async () => { const g = await game({ deck: ['Populated Island Turtle'], heroes: [{ abil: [SM], sup: ['Monster Nest'] }] }, {}, { phase: 2 }); g.on(/Nest/, 'Populated Island Turtle'); await g.creature(0, 0, 0); return g.ps[0].supportZones[0].map(z => z[0]); },
  // Charm of Balance mit 8 Handkarten angelegt: sofort in die Ablage.
  charm: async () => { const g = await game({ hand: ['Charm of Balance', ...Array(8).fill('Bird')], gold: 30 }, {}, { phase: 2 }); await g.play(0, 'Charm of Balance'); return [g.ps[0].discardPile.includes('Charm of Balance'), g.sup(0).flat().includes('Charm of Balance')]; },
  // Blood-Soaked Coin: Gold nach Schaden, auch wenn die Hydra statt zu sterben heilt.
  hydra: async () => { const g = await game({ hand: ['Blood-Soaked Coin'], gold: 20, heroes: [{ sup: ['Great Immortal Hydra'] }] }, {}, { phase: 2 }); g.on(/Blood/, 'equip-0-0-0', { kind: 'target' }); g.on(/Blood/, 'dmg-300'); const v = g.ps[0].gold; await g.play(0, 'Blood-Soaked Coin'); return g.ps[0].gold - v; },
  // Giga Steroids: ein Hero-Effekt als zweite Aktion beendet die Action Phase.
  steroide: async () => {
    const g = await game({ hand: ['Giga Steroids', 'Bird'], deck: x3('Bird'), gold: 30, heroes: ['Champion, the Stormbringer', { abil: [AD, SM] }] }, {}, { phase: 2 });
    await g.play(0, 'Giga Steroids'); await g.phase(3); g.on(/Champion/, { selectedCards: [{ handIndex: 0, cardName: 'Bird' }] }); await g.ability(0, 1, 0); const a = g.gs.currentPhase; await g.heroFx(0, 0); return [a, g.gs.currentPhase];
  },
  // Sword in a Bottle: „only 1 per turn“ auch nach Verpuffen am Erste-Runden-Schutz und mit 0 Attack.
  schwert: async () => {
    const e = [], N = 'Sword in a Bottle';
    for (const [h, o] of [[{}, { first: true }], [{ atk: 0 }, { phase: 2 }]]) { const g = await game({ hand: [N, N], heroes: [h] }, {}, o); if (g.gs.currentPhase !== 2) await g.phase(2); g.on(/Sword/, ['hero-0-0', 'hero-1-0'], { always: true }); e.push(!!(await g.play(0, N)), !!(await g.play(0, N))); }
    return e;
  },
  // Dark Deal: auf dieselbe Aktivierung kommt kein zweites Angebot.
  darkDeal: async () => {
    const g = await game({ heroes: [{ sup: ['Cannon Tower'] }] }, { hand: ['Dark Deal', 'Dark Deal'], heroes: [{ abil: [['Decay Magic']] }] }, { phase: 2 });
    g.on(/Dark Deal/, 'yes', { always: true }); g.on(/Cannon/, 'hero-0-0', { always: true }); await g.creature(0, 0, 0); return g.ps[1].hand.filter(x => x === 'Dark Deal').length;
  },
  // Chasing the Legend: unter Hand-Sperre kein Angebot.
  legende: async () => {
    const g = await game({ hand: ['Magic Hammer'], heroes: [{ abil: [DM] }] }, { hand: ['Chasing the Legend'], heroes: [{ abil: [['Summoning Magic']], sup: ['Bird'] }] }, { phase: 3 });
    g.ps[1].handLocked = true; g.on(/Hammer/, 'equip-1-0-0'); await g.play(0, 'Magic Hammer'); return g.ps[1].hand.join();
  },
  // Lawn Gnome: „once per turn“ gilt auch nach der Rückkehr per Homecoming.
  gnom: async () => {
    const N = 'Inconspicuous Lawn Gnome', g = await game({ hand: ['Quick Attack', 'Homecoming'], heroes: [{ atk: 300, abil: [['Fighting'], ['Magic Arts']], sup: [N] }] }, {}, { phase: 2 });
    g.on(/Lawn/, 'lvl2'); await g.creature(0, 0, 0); await g.phase(3); g.on(/Quick/, 'equip-0-0-0'); g.on(/Homecoming/, 'yes'); await g.play(0, 'Quick Attack', { hero: 0 }); g.on(/Lawn/, 'lvl3'); return [g.ps[0].hand.includes(N), !!(await g.handFx(0, N))];
  },
  // Gobbo zahlt auch für Jump in the River (Level 2) seine 200 HP.
  gobbo: async () => { const g = await game({ hand: ['Jump in the River'], heroes: ['Gobbo, Chief of Goblin'] }, {}, { phase: 2 }), h = g.ps[0].heroes[0], v = h.maxHp; await g.end(); return v - h.maxHp; },
  // Hand of Death aus Skeleton Priests Hand: „the user“ ist der Priest, nicht sein Hero.
  handDesTodes: async () => {
    const e = [];
    for (const tot of ['priest', 'hero']) {
      const g = await game({ discard: ['Hand of Death'], heroes: [{ sup: ['Skeleton Priest'] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); await g.end();
      if (tot === 'priest') await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); else await g.run(g.e.actionDefeatHero({ name: 'x', owner: 1 }, g.ps[0].heroes[0], { reason: 'x' }));
      g.on(/Hand of Death/, 'hero-1-0'); await g.end(); e.push(g.hp(1, 0) <= 0);
    }
    return e;
  },
  // Luck: eine gespielte Ascended Hero-Karte ist eine gespielte Karte.
  luck: async () => {
    const A = 'Stormkissed Waflav', g = await game({ heroes: [{ abil: [['Luck']] }] }, { hand: [A, A], heroes: [{ name: 'Waflav, the Metamorphing Monstrosity' }] }, { phase: 2 });
    g.on(/Luck/, A); await g.freeAbility(0, 0, 0); await g.end(); const i = g.e.cardInstances.find(c => c.name === 'Luck' && c.owner === 0 && c.zone === 'ability'); const n = g.ps[0].hand.length;
    await g.handFx(1, A); const r = await g.play(1, A, { hero: 0 }); return [i?.counters?.luckTarget, !!r?.success, g.ps[0].hand.length - n];
  },
  // Skulltop Castle: die Marke bleibt an der Karte, auch wenn sie über einen Deepsea-Bounce zurück auf die Hand kommt; Elana zählt sie nicht mit.
  skulltop: async () => {
    const g = await game({ hand: ['Bird', 'Bird'], heroes: ['Elana, the Rocky Rebel'] }, { discard: ['Beer'] }, { phase: 2 }); const i = await g.e.handZugang(g.ps[0], 'Beer', { originalOwner: 1 }); g.e.skulltopMarkieren(0, g.ps[0].hand.indexOf('Beer')); g.e.sync(); g.prompts.length = 0;
    await g.heroFx(0, 0); return (g.find(/Elana/)[0]?.msg || '').match(/\d+/g);
  },
  // Smuggler's Pier: ein Abbruch schreibt keinen Kampflog-Eintrag.
  pier: async () => { const N = "Smuggler's Pier", g = await game({ area: N, gold: 30 }, {}, { phase: 2 }); g.on(/Pier/, null); await g.area(0, 0, N); return g.log(/area_effect_activated/).length; },
  // Box Spider: unter Knight of Kings [B] keine leere Suche.
  box: async () => { const g = await game({ deck: ['Booby Trap'], heroes: [{ sup: ['Box Spider'] }] }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, { phase: 4 }); await g.end(); return g.find(/Box/).length; },
  // Salt Worm: konnte gestohlen werden, ist das Abwerfen fürs Heilen keine abbrechbare Wahl mehr.
  wurm: async () => {
    const g = await game({ hand: ['Cute Cat'], heroes: [{ sup: ['Salt Worm'] }] }, { hand: ['Bird'] }, { phase: 2 }); g.on(/Worm/, { optionId: 'heal' }, { kind: 'optionPicker' });
    await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1 }, g.inst(0, 0, 0), 30, 'other', { sourceOwner: 1 })); return g.prompts.find(p => p.kind === 'handPick')?.ep?.cancellable;
  },
  // Paraseed Control hält den Hero bei 100 HP: auch Nao heilt nicht darüber. Rick belebt mit über dem Maximum liegenden HP.
  belebt: async () => {
    const g = await game({ heroes: ['Nao, the Barrier Priestess', { hp: 0 }, { hp: 0 }] }, {}, { phase: 2 }), [a, b, c] = g.ps[0].heroes;
    await g.run(g.e.actionReviveHero(0, 1, 100, { hpFest: true, maxHpCap: 100 })); await g.run(g.e.actionHealHero({ name: a.name, owner: 0, heroIdx: 0 }, b, 200));
    await g.run(g.e.actionReviveHero(0, 2, 600, { ueberMaxHp: true })); return [b.hp, c.hp, c.maxHp];
  },
  // Elven Rider: jede besiegte Elven ist ein eigenes Ereignis, auch mehrere gleichnamige am selben Platz.
  rider: async () => {
    const R = 'Elven Rider', A = 'Elven Archer', g = await game({ hand: [R, R, R], heroes: [{ abil: [['Summoning Magic']], sup: [A] }] }, { heroes: [{ sup: [A, A, A] }] }, { phase: 2, active: 1 });
    g.on(/Archer/, 'equip-0-0-0', { always: true }); g.on(/Rider/, 'yes', { always: true }); for (let i = 0; i < 3; i++) await g.creature(1, 0, i); return [sup(g, 0, 0)[0], g.ps[0].hand.filter(x => x === R).length];
  },
  // Salt Ray und Jungle Wall negieren auch das Selbstlöschen („when defeated, delete it“): Hell Fox landet in der Ablage.
  hellFox: async () => {
    const e = [], N = 'Hell Fox';
    for (const w of ['', 'Jungle Wall']) for (const weg of [0, 1]) {
      const g = await game({ deck: ['Bird'], heroes: [{ sup: [w, N] }] }, {}, { phase: 2 }), i = g.inst(0, 0, 1);
      await g.run(weg ? g.e.actionDestroyCard({ name: 'x', owner: 1 }, i) : g.e.actionDealCreatureDamage({ name: 'x', owner: 1 }, i, 500, 'other', { sourceOwner: 1 })); await g.settle();
      e.push(g.ps[0].deletedPile.includes(N) ? 'gelöscht' : g.ps[0].discardPile.includes(N) ? 'Ablage' : '?');
    }
    return e;
  },
  // Gewinnt Pseudonia den Effekt von Future Tech Mecha Pilot Heinz, zählt schon angelegte Ausrüstung sofort (+100 HP).
  pseudonia: async () => {
    const g = await game({ hand: ['Pocket Catapult'], gold: 30, heroes: ['Pseudonia, the Skill Devourer', 'Future Tech Mecha Pilot Heinz'] }, {}, { phase: 2 }), h = g.ps[0].heroes[0]; g.on(/Pseudonia/, 'yes');
    await g.play(0, 'Pocket Catapult', { hero: 0 }); const v = h.maxHp; await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[1], 2000, 'other')); await g.settle(); return h.maxHp - v;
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
