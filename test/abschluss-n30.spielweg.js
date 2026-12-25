'use strict';
// Hilfsprozess zu `abschluss-n30.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Ghuanjun: die Kombo gilt auch nach einer Creature oder Ability und übersteht eine von sich aus freie Attack; ebenso Karians zweite Aktion
  komboBleibt: async () => {
    const r = [], z = (g) => [g.gs.currentPhase, g.ps[0].bonusActions?.remaining ?? 0];
    for (const k of [BIRD, 'Adventurousness', 'Heavy Hit']) {
      const g = await game({ hand: [BIRD, 'Heavy Hit', 'Rocket Fist', 'You! Help!'], heroes: [{ name: 'Ghuanjun, the Undead Martial Artist', abil: [KF, ['Summoning Magic'], ['Adventurousness']] }, {}, {}] }, {}, { phase: 3 });
      g.on(/Heavy|Rocket/, 'hero-1-0', { kind: 'target', always: true }); g.on(/Help/, 'hero-0-1', { kind: 'target' });
      if (k === 'Adventurousness') await g.ability(0, 0, 2); else await g.play(0, k, { hero: 0, slot: 0 });
      r.push(k, z(g)); await g.play(0, 'You! Help!', { hero: 0 }); r.push(z(g)); r.push(await g.play(0, 'Rocket Fist', { hero: 0 }), z(g));
    }
    const g = await game({ hand: [BIRD, 'Rocket Fist'], heroes: [{ name: 'Grand Inquisitor Karian', abil: [KF, ['Summoning Magic']], st: { frozen: { appliedTurn: 4, appliedBy: 1, duration: 3 } } }, {}, {}] }, {}, { phase: 3 });
    g.on(/Rocket/, 'hero-1-0', { kind: 'target' }); await g.play(0, BIRD, { hero: 0, slot: 0 }); r.push('Karian', g.gs.currentPhase, await g.play(0, 'Rocket Fist', { hero: 0 }), g.gs.currentPhase);
    return r;
  },
  // „until the end of the turn" endet mit dem Gegnerzug, in dem es begann: Ghuanjuns HP-Boden (Epic Entrance), Hunting 2, Soul Shard Ka
  gegnerzugEnde: async () => {
    const r = [];
    const g = await game({ hand: ['Epic Entrance'], heroes: [{ name: 'Ghuanjun, the Undead Martial Artist', abil: [KF] }, {}, {}] }, { hand: ['Burning Skeleton'], heroes: [{ abil: [['Summoning Magic']] }, {}, {}] }, { active: 1, phase: 3 });
    await g.play(1, 'Burning Skeleton', { hero: 0, slot: 0 }); const boden = () => !!g.inst(1, 0, 0)?.counters.buffs?.immortal; r.push(g.hp(1, 0, 0), boden()); await g.end(); r.push(boden());
    const h = await game({ hand: ['Epic Entrance'], heroes: [{ abil: [['Fighting'], ['Hunting', 'Hunting']] }, {}, {}] }, { hand: ['Burning Skeleton'], heroes: [{ abil: [['Summoning Magic']] }, {}, {}] }, { active: 1, phase: 3 });
    await h.play(1, 'Burning Skeleton', { hero: 0, slot: 0 }); r.push(!!h.inst(0, 0, 0)?.counters.negated); await h.end(); r.push(!!h.inst(0, 0, 0)?.counters.negated);
    const k = await game({ discard: ['Soul Shard Ka'], deck: ['Burning Skeleton'], heroes: [{ abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic']], sup: ['Undurdle', '', ''] }, {}, {}] }, { hand: ['Quick Attack'], heroes: [{ atk: 500, abil: [['Fighting']] }, {}, {}] }, { active: 1, phase: 2 });
    k.on(/Quick/, 'equip-0-0-0', { kind: 'target' }); await k.play(1, 'Quick Attack', { hero: 0 }); const neg = () => k.e.cardInstances.filter(c => c.zone === 'support' && c.name === 'Burning Skeleton').map(c => !!c.counters.negated); r.push(neg()); await k.end(); r.push(neg());
    return r;
  },
  // Blade of the Frostbringer: ein vom Frost geheilter Hero wird im nächsten Zug nicht wieder eingefroren, erst im übernächsten
  klingeGeheilt: async () => {
    const g = await game({ hand: ['Quick Attack', 'Quick Attack', 'Quick Attack'], heroes: [{ name: 'Zamorin, the Spice Rajah', atk: 10, abil: [['Fighting']], sup: ['Blade of the Frostbringer', '', ''] }, { name: 'Lord Mithuru, the Rotten Mastermind' }, {}] }, { hand: ['Juice'], heroes: [{}, {}, {}] }, { phase: 2 });
    g.on(/Juice/, 'no', { kind: 'confirm', always: true }); g.on(/Quick|Juice/, 'hero-1-0', { kind: 'target', always: true }); const r = [], f = () => !!g.ps[1].heroes[0].statuses?.frozen;
    await g.play(0, 'Quick Attack', { hero: 0 }); r.push(f()); await g.end(); await g.play(1, 'Juice'); r.push(f()); await g.end();
    await g.play(0, 'Quick Attack', { hero: 0 }); r.push(f()); await g.end(); await g.end(); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(f());
    return r;
  },
  // Muscle Training zählt die Attacks am Hero: ein übernommener Hero, der schon angegriffen hat, spielt sie nicht mehr gratis, der eigene Hero am gleichen Platz schon
  muscleUebernommen: async () => {
    const r = [];
    for (const [sup0, sup1, ziel] of [['', 'Blade of the Frostbringer', 1], ['Blade of the Frostbringer', '', 0]]) {
      const g = await game({ hand: ['Quick Attack', 'Muscle Training'], deck: ['Fighting'], heroes: [{ abil: [['Fighting']], sup: [sup0, '', ''] }, {}, {}] }, { heroes: [{ abil: [['Fighting']], sup: [sup1, '', ''] }, {}, {}] }, { phase: 2 });
      await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle(); g.on(/Quick/, 'hero-1-1', { kind: 'target' });
      r.push(await g.play(0, 'Quick Attack', { hero: 0, heroOwner: 1, charmedOwner: 1 }), await g.play(0, 'Muscle Training', ziel ? { hero: 0, heroOwner: 1, charmedOwner: 1 } : { hero: 0 }), g.gs.currentPhase);
    }
    return r;
  },
  // „its max HP" eines Clone ist das Maximum des geteilten HP-Vorrats: Heragas, Ultimate Destroyer Punch
  cloneMaxHp: async () => {
    const g = await game({ heroes: [{ name: 'Heragas, the Monster Slayer' }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900, sup: ['Clone', '', ''] }, {}, {}] }, { phase: 2 });
    g.ps[1].heroes[0].maxHp = 300; g.on(/Heragas/, 'equip-1-0-0', { kind: 'target', always: true }); const r = [await g.heroFx(0, 0), g.hp(1, 0), await g.heroFx(0, 0)];
    const h = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ abil: [KF] }, {}, {}] }, { heroes: [{ sup: ['Clone', '', ''] }, {}, {}] }, { phase: 3 });
    h.on(/Punch/, 'equip-1-0-0', { kind: 'target' }); await h.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); return [...r, h.hp(1, 0)];
  },
  // Nur der Schaden wird umgeleitet (Johanna, Prophecy of Tempeste, Brachion): Burn, Bleed, HP-Boden, Gift und das Messer gelten dem getroffenen Ziel, nie dem Ersatzziel
  umgeleiteteZusaetze: async () => {
    const r = [], st = (s) => ['frozen', 'burned', 'bleeding', 'poisoned'].filter(k => s?.[k]).join('+') || '-';
    for (const [name, sup] of [['Zamorin, the Spice Rajah', 'The Sun Sword'], ['Devlin, the Masked Butcher', ''], ['Ghuanjun, the Undead Martial Artist', ''], ['Zamorin, the Spice Rajah', 'Blade of the Swamp Witch'], ['Zamorin, the Spice Rajah', 'Super-Killing Knife, the Tool of Liquidation']]) for (const art of ['Johanna', 'Prophecy', 'Brachion']) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ name, atk: 60, abil: [['Fighting']], sup: [sup, '', ''] }, {}, {}] },
        { hand: [BIRD, BIRD, BIRD], heroes: [{ sup: ['Cavalry', '', ''] }, { name: art === 'Johanna' ? 'Johanna, Crusader of Light' : 'Gon, the Frostbringer', sup: [art === 'Prophecy' ? 'Prophecy of Tempeste' : '', '', ''] }, { sup: [art === 'Brachion' ? 'Gigantisaur Brachion' : '', '', ''] }] }, { phase: 2 });
      g.on(/Quick/, art === 'Brachion' ? 'hero-1-2' : 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      const k = g.inst(1, 0, 0), b = g.inst(1, 2, 0), hs = g.ps[1].heroes, im = (x) => (x ? '!' : '');
      r.push([(sup || name).slice(0, 12), art, art === 'Brachion' ? st(hs[2].statuses) + im(hs[2].buffs?.immortal) : k ? st(k.counters) + im(k.counters.buffs?.immortal) : 'weg',
        art === 'Brachion' ? (b ? st(b.counters) + im(b.counters.buffs?.immortal) : 'weg') : st(hs[1].statuses) + im(hs[1].buffs?.immortal)].join(' '));
    }
    return r;
  },
  // Zielabfragen nennen den wirklichen Schaden: Whirlwind Strike, Fireball und Ricochet mit Cheering Rabbit bzw. Ghuanjun, Effekt-Attacks (Bamboo Staff, Javelin Throw), Folgeschlag von Shattering Strike mit übernommenem Hero
  schadensVorschau: async () => {
    const r = [], zahl = (g, re) => (/(\d+)(?: \([^)]*\))?[- ]damage/.exec(g.find(re)[0]?.msg || '') || [])[1];
    for (const [name, sup, k] of [['Zamorin, the Spice Rajah', 'Cheering Rabbit', 'Whirlwind Strike'], ['Zamorin, the Spice Rajah', 'Cheering Rabbit', 'Fireball'], ['Zamorin, the Spice Rajah', 'Cheering Rabbit', 'Ricochet'], ['Ghuanjun, the Undead Martial Artist', '', 'Whirlwind Strike'], ['Ghuanjun, the Undead Martial Artist', '', 'Ricochet']]) {
      const g = await game({ hand: [k], heroes: [{ name, atk: 80, abil: [KF, DM], sup: [sup, '', ''] }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900 }, {}, {}] }, { phase: 3 }); if (!sup) g.ps[0].heroes[0].atk = 120;   // Grund-Attack 80
      g.on(new RegExp(k), ['hero-1-0'], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, zahl(g, new RegExp(k)), 900 - g.hp(1, 0)]);
    }
    const g = await game({ discard: ['Heal'], heroes: [{ name: 'Zamorin, the Spice Rajah', atk: 80, sup: ['Bamboo Staff', 'Cheering Rabbit', ''] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Bamboo/, 'hero-1-0', { kind: 'target' }); await g.run(g.e.addCardFromDiscardToHand(0, 'Heal', 0, { source: 'x' })); await g.settle(); r.push(['Bamboo Staff', zahl(g, /Bamboo/), 400 - g.hp(1, 0)]);
    const j = await game({ hand: ['Javelin Throw'], heroes: [{ name: 'Zamorin, the Spice Rajah', atk: 80, abil: [['Fighting']], sup: ['Glass Sword', 'Cheering Rabbit', ''] }, {}, {}] }, {}, { phase: 2 });
    j.on(/Choose an Artifact/, 'equip-0-0-0', { kind: 'target' }); j.on(/hurls/, 'hero-1-0', { kind: 'target' }); await j.play(0, 'Javelin Throw'); r.push(['Javelin Throw', (/controls — (\d+)/.exec(j.find(/hurls/)[0]?.msg || '') || [])[1], 400 - j.hp(1, 0)]);
    const s = await game({ hand: ['Shattering Strike'], heroes: [{ abil: [KF], sup: ['Possessed Blade of Sinister Vengeance', '', ''] }, {}, {}] }, { heroes: [{ atk: 200, abil: [KF] }, { sup: [BIRD, BIRD, BIRD] }, {}] }, { phase: 3 });
    await s.run(s.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await s.settle(); s.inst(1, 1, 1).counters.currentHp = s.inst(1, 1, 1).counters.maxHp = 900;
    s.on(/Choose an opponent/, 'equip-1-1-0', { kind: 'target' }); s.on(/was defeated/, 'equip-1-1-1', { kind: 'target' }); await s.play(0, 'Shattering Strike', { hero: 0, heroOwner: 1, charmedOwner: 1 });
    r.push(['Shattering Strike', zahl(s, /was defeated/), 900 - s.hp(1, 1, 1)]); return r;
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
