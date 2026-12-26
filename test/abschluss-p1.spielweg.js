'use strict';
// Hilfsprozess zu `abschluss-p1.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Expedition: der verzögerte Schlag löst alle „hits …"-Effekte des Nutzers aus (Nieht, Onima, Earth-Shattering Hammer, The Hands of Big Gwen, Heart of Ice am Ziel), aber kein zweites „performs an Action" (Güldefaber)
  expeditionTreffer: async () => {
    const r = [], st = (h) => ['frozen', 'stunned', 'poisoned'].filter(k => h.statuses?.[k]).join('+');
    for (const [name, sup, hand, victim] of [['Nieht, the Blitz Blade', '', ['Quick Attack'], ''], ['Idej Lord Todugawin', 'Idej Sword - Onima', [], ''], ['Gon, the Frostbringer', 'Earth-Shattering Hammer, Relic of Deri', [], ''],
      ['Gon, the Frostbringer', 'The Hands of Big Gwen', [], ''], ['Gon, the Frostbringer', 'Shattered Trident, Treasure of the Deepsea', [], ''], ['Gon, the Frostbringer', '', [], 'Heart of Ice'], ['Güldefaber, the King of Dwarfs', '', [], '']]) {
      const g = await game({ hand: ['Expedition', ...hand], deck: Array(5).fill(BIRD), discard: ['Fireball'], gold: 30, heroes: [{ name, atk: 80, abil: [KF], sup: [sup, 'Archer', ''] }, {}, {}] },
        { hand: ['Fireball'], heroes: [{ name: 'Zamorin, the Spice Rajah', hp: 400, maxHp: 400, abil: [['Fighting'], ['Wealth']], sup: [victim || 'Cute Dog', '', ''] }, {}, {}] }, { phase: 3 });
      g.on(/any number of your/, 'equip-0-0-1', { kind: 'target' }); g.on(/^(Expedition|Quick)/, 'hero-1-0', { kind: 'target', always: true });
      await g.play(0, 'Expedition', { hero: 0 }); await g.end(); await g.end(); const h = g.ps[0].hand.length, gold = g.ps[0].gold, o = g.ps[1].hand.length; await g.end();
      r.push([(sup || victim || name).slice(0, 12), 400 - g.hp(1, 0), st(g.ps[0].heroes[0]), g.ps[0].hand.length - h, g.ps[0].gold - gold, g.ps[1].hand.length - o, g.sup(0)[0][0], g.sup(1)[0][0]]);
    }
    return r;
  },
  // Hand of Death: ihr verzögerter Schlag ist ein Treffer des Spells, The White Eye fragt erst dann (nicht beim Spielen)
  todeshand: async () => {
    const g = await game({ hand: ['Hand of Death'], deck: Array(5).fill(BIRD), heroes: [{ abil: [DM, DE, MA], sup: ['The White Eye', '', ''] }, {}, {}] }, { hand: [BIRD, BIRD, BIRD], deck: Array(5).fill(BIRD) }, { phase: 3 });
    g.on(/^Hand of Death/, 'hero-1-1', { kind: 'target' }); const a = await g.play(0, 'Hand of Death', { hero: 0 }), b = zahl(g, /^The White Eye/); await g.end(); const h = g.ps[1].hand.length; await g.end();
    return [a, b, zahl(g, /^The White Eye/), g.hp(1, 1), g.ps[1].hand.length - h, g.ps[0]._skipNextTurn || null, g.gs.activePlayer];
  },
  // Expedition: Pfeile und Magic Topaz werden beim Spielen angekettet und wirken auf den verzögerten Schlag; Golden Arrow und Hydra Blood Arrow („hits") fragen erst beim Schlag
  expeditionPfeile: async () => {
    const r = [];
    for (const pfeile of [[], ['Angelfeather Arrow'], ['Flame Arrow'], ['Magic Topaz'], ['Golden Arrow'], ['Hydra Blood Arrow']]) {
      const g = await game({ hand: ['Expedition', ...pfeile], deck: Array(5).fill(BIRD), gold: 30, heroes: [{ abil: [KF], sup: ['', 'Cavalry', 'Cute Dog'] }, {}, {}] }, { heroes: [{ hp: 400, maxHp: 400 }, {}, {}] }, { phase: 3 });
      g.on(/any number of your/, ['equip-0-0-1', 'equip-0-0-2'], { kind: 'target' }); g.on(/^Expedition/, 'hero-1-0', { kind: 'target', always: true });
      await g.play(0, 'Expedition', { hero: 0 }); const beimSpielen = pfeile.length ? zahl(g, new RegExp('^' + pfeile[0])) > 0 : null; await g.end(); await g.end(); const gold = g.ps[0].gold; await g.end();
      const s = g.ps[1].heroes[0].statuses; r.push([pfeile.join('+'), beimSpielen, g.find(/^Expedition/).slice(-1)[0].msg, !!s.burned, s.poisoned?.stacks ?? 0, g.ps[0].gold - gold, g.log(/"damage"/).filter(l => l.source === 'Expedition').map(l => l.amount), g.hp(1, 0)]);
    }
    return r;
  },
  // Attacks ohne Schaden sind Treffer: Midnight Assault, Off with His Head!, Capture, Decapitating Strike, Alliance und Rescue Mission; eine übernommene Creature friert nicht ein und wird nicht betäubt
  ohneSchaden: async () => {
    const r = [], st = (x) => ['frozen', 'stunned', 'poisoned', 'bleeding', 'negated'].filter(k => x?.[k]).join('+') || '-';
    const lauf = async (karte, { name, sup = '', victim = '', blutet = 0 }) => {
      const kre = ['Capture', 'Rescue Mission'].includes(karte) || karte === 'Midnight Assault' && blutet, dec = karte === 'Decapitating Strike', off = karte.startsWith('Off');
      const g = await game({ hand: [karte, ...(dec ? ['Quick Attack'] : [])], deck: Array(5).fill(BIRD), discard: ['Fireball'], heroes: [{ name: name || 'Gon, the Frostbringer', atk: 50, abil: [KF], sup: [sup, '', ''] }, off ? { hp: 0 } : { atk: 50, abil: [['Fighting']] }, {}] },
        { hand: Array(6).fill('Fireball'), heroes: [{ name: 'Zamorin, the Spice Rajah', hp: 90, maxHp: 400, sup: [victim, 'Cute Dog', ''] }, {}, {}] }, { phase: 3 });
      const k = g.inst(1, 0, 1); if (blutet) k.counters.bleeding = 1; if (karte === 'Rescue Mission') k.originalOwner = 0;
      g.on(new RegExp('^(' + karte.replace(/!/g, '') + '|Quick)'), kre ? 'equip-1-0-1' : 'hero-1-0', { kind: 'target', always: true });
      const o = g.ps[1].hand.length; await g.play(0, dec ? 'Quick Attack' : karte, { hero: dec ? 1 : 0, slot: 1 });
      r.push([karte.slice(0, 9), (sup || victim || name).slice(0, 13), kre ? `${k.zone}/${g.e.kontrolleurVon(k)} ${st(k.counters)}` : `${g.hp(1, 0)} ${st(g.ps[1].heroes[0].statuses)}`, 'ich ' + (g.log(/heart_of_ice/).length ? 'vergolten' : g.log(/stormblade_cycle/).length ? 'gemischt' : st(g.ps[0].heroes[0].statuses)), victim[4] === 'S' ? g.ps[0].hand.length : g.ps[0].hand.filter(c => c !== BIRD).join('+'), victim[4] === 'S' ? 0 : g.ps[0].hand.filter(c => c === BIRD).length, g.ps[1].hand.length - o - (off ? 1 : 0)]);
    };
    for (const karte of ['Midnight Assault', 'Off with His Head!', 'Capture', 'Decapitating Strike', 'Alliance', 'Rescue Mission']) await lauf(karte, { sup: 'The Hands of Big Gwen' });
    for (const karte of ['Midnight Assault', 'Off with His Head!', 'Decapitating Strike', 'Alliance']) await lauf(karte, { victim: 'Heart of Ice' });
    for (const karte of ['Midnight Assault', 'Alliance']) await lauf(karte, { victim: 'The Stormblade' });
    for (const karte of ['Capture', 'Rescue Mission', 'Alliance']) { await lauf(karte, { sup: 'Blade of the Frostbringer' }); await lauf(karte, { name: 'Reiza, the Chief Tormentor' }); }
    for (const karte of ['Capture', 'Midnight Assault']) await lauf(karte, { name: 'Devlin, the Masked Butcher', blutet: 1 });
    await lauf('Decapitating Strike', { name: 'Nieht, the Blitz Blade' });
    return r;
  },
  // Ghuanjun: Surefire Shot lässt das Ziel bei 1 HP; unter Curse schlagen er und Quick Attack mit vollem Base ATK
  ghuanjun: async () => {
    const r = [], GH = 'Ghuanjun, the Undead Martial Artist';
    for (const [name, karte, fluch] of [[GH, 'Surefire Shot', 0], ['Gon, the Frostbringer', 'Surefire Shot', 0], [GH, 'Heavy Hit', 1], [GH, 'Quick Attack', 1], [GH, 'Critical Strike', 1], ['Gon, the Frostbringer', 'Quick Attack', 1], ['Gon, the Frostbringer', 'Heavy Hit', 1]]) {
      const g = await game({ hand: [karte], heroes: [{ name, atk: 70, abil: [KF] }, {}, {}] }, { heroes: [{ hp: fluch ? 400 : 50, maxHp: 400 }, {}, {}] }, { phase: 3 });
      const h = g.ps[0].heroes[0]; if (fluch) { h.statuses.cursed = { source: 'Curse' }; h._cursedAtkSuppressed = h.atk; h.atk = 0; }
      g.on(/./, 'hero-1-0', { kind: 'target', always: true }); g.on(/combo/i, 'no', { kind: 'confirm', always: true }); await g.play(0, karte, { hero: 0 }); r.push([name.slice(0, 4), karte, fluch, g.hp(1, 0)]);
    }
    return r;
  },
  // Dangerous Knowledge trifft genau 1 Ziel (The White Eye fragt), Disarm und Barrel Home treffen nichts (Firework Cannon fragt)
  augeKanone: async () => {
    const r = [];
    for (const karte of ['Dangerous Knowledge', 'Disarm', 'Barrel Home']) for (const sup of ['The White Eye', 'Firework Cannon']) {
      const g = await game({ hand: [karte], heroes: [{ abil: [DE, MA, SU], sup: [sup, '', ''] }, {}, {}] }, { hand: [BIRD, BIRD], heroes: [{ name: 'Santa Klaus', sup: ['Cavalry', 'Vampiric Sword', 'Cute Dog'] }, {}, {}] }, { phase: 3 });
      g.on(new RegExp('^' + sup), 'no', { always: true }); g.on(/^Disarm \| Choose any/, 'equip-1-0-1', { kind: 'target' }); g.on(/^(Disarm|Dangerous)/, 'hero-1-0', { kind: 'target', always: true });
      r.push([karte, sup, await g.play(0, karte, { hero: 0 }), zahl(g, new RegExp('^' + sup))]);
    }
    return r;
  },
  // Firewall, Booby Trap, Tharxian Horse und Aquatic Spear treffen den Angreifer, ohne ihn zu wählen: Flooding, Frost Rune & Co. sind nicht aktivierbar, „hit"-Antworten (Magic Mirror) schon
  getroffenNichtGewaehlt: async () => {
    const r = [];
    for (const y of ['Firewall', 'Booby Trap', 'Tharxian Horse']) for (const x of ['Flooding', 'Frost Rune', 'Jumpscare', 'Magic Mirror']) {
      const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [['Fighting'], DE, MA], sur: x }, {}, {}] }, { heroes: [{ abil: [MA, DM, DE], sur: y }, {}, {}] }, { phase: 3 });
      g.on(/^Quick/, 'hero-1-0', { kind: 'target' }); g.on(new RegExp('^' + x), 'no', { always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([y, x, zahl(g, new RegExp('^' + x)), g.hp(0, 0)]);
    }
    const g = await game({ heroes: [{ abil: [MA], sur: 'Flooding' }, {}, {}] }, { hand: ['Quick Attack'], heroes: [{ abil: [DM], sur: 'Aquatic Spear' }, { atk: 20, abil: [['Fighting']] }, {}] }, { active: 1, phase: 3 });
    g.on(/^Quick/, 'hero-0-0', { kind: 'target' }); g.on(/^Flooding/, 'no', { always: true }); await g.play(1, 'Quick Attack', { hero: 1 }); return [...r, ['Aquatic Spear', zahl(g, /^Flooding/), g.hp(0, 0)]];
  },
  // Dark Ocean: True Damage (Acid Vial) kommt an Creatures durch, Schaden an Brachion/Test Dummy („cannot be reduced or negated") auch, sonstiger Creature-Schaden nicht
  ozean: async () => {
    const r = [];
    for (const k of ['Cavalry', 'Gigantisaur Brachion', 'Test Dummy']) for (const art of ['vial', 'creature']) {
      const g = await game({ hand: ['Acid Vial'], area: 'Dark Ocean' }, { heroes: [{ sup: [k, '', ''] }, {}, {}] }, { phase: 2 }), i = g.inst(1, 0, 0); i.counters.maxHp = i.counters.currentHp = 500; g.on(/Acid/, 'equip-1-0-0', { kind: 'target' });
      if (art === 'vial') await g.play(0, 'Acid Vial'); else await g.run(g.e.actionDealCreatureDamage({ name: 'Archer', owner: 0, controller: 0, heroIdx: 0 }, i, 50, 'creature', { sourceOwner: 0, canBeNegated: true })); r.push([k, art, 500 - i.counters.currentHp]);
    }
    return r;
  },
  // Wavilion: +100 ATK je besiegtem Ziel (Whirlwind Strike auf drei Creatures und einen Hero, Midnight Assault auf eins)
  wavilion: async () => {
    const r = [];
    for (const [karte, hp] of [['Whirlwind Strike', 400], ['Whirlwind Strike', 50], ['Midnight Assault', 50]]) {
      const g = await game({ hand: [karte], heroes: [{ atk: 100, abil: [KF], sup: ['Wavilion', '', ''] }, {}, {}] }, { heroes: [{ hp, maxHp: 400, sup: ['Cute Dog', 'Cute Cat', 'Archer'] }, {}, {}] }, { phase: 3 });
      for (const s of [0, 1, 2]) g.inst(1, 0, s).counters.currentHp = 50;
      g.on(new RegExp('^' + karte.slice(0, 8)), karte[0] === 'M' ? 'equip-1-0-0' : 'hero-1-0', { kind: 'target' }); await g.play(0, karte, { hero: 0 }); r.push([karte, hp, g.ps[0].heroes[0].atk, zahl(g, /^Whirl/)]);
    }
    return r;
  },
  // Cavalry: alle Ziele nehmen gleichzeitig Schaden; Man-Eater Birds schützt den Hero, die übrigen Creatures trifft der Ansturm vor dem Fressen, die Vögel (und eine Jumper Spider) landen unversehrt; ebenso Zhuques Burn
  ansturm: async () => {
    const r = [];
    for (const a of ['Cavalry', 'Cardinal Beast Zhuque']) for (const sur of ['Man-Eater Birds', 'Jumper Spider']) {
      const g = await game({ heroes: [{ sup: [a, '', ''] }, {}, {}] }, { deck: Array(4).fill(BIRD), heroes: [{ sur, abil: [SM], sup: ['Cute Dog', '', 'Archer'] }, {}, {}] }, { phase: 2 });
      for (const s of [0, 2]) { const i = g.inst(1, 0, s); i.counters.currentHp = i.counters.maxHp = 300; } g.events[0].length = 0; g.on(new RegExp('^' + a), 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0);
      const n = g.inst(1, 0, 1), bild = g.events[0].filter(([e, d]) => /cavalry_charge|man_eater_swarm|flame_strike/.test(d?.type) || e === 'summon_effect').map(([e, d]) => d.type || 'landet');
      r.push([a, sur, 400 - g.hp(1, 0), [0, 2].map(s => 300 - g.inst(1, 0, s).counters.currentHp + (g.inst(1, 0, s).counters.burned ? 'B' : '')), n ? n.name + ':' + (n.counters.currentHp ?? 'voll') + (n.counters.burned ? 'B' : '') : 'weg', g.sup(0)[0][0], bild.join(' ')]);
    }
    return r;
  },
  // „damage this Attack deals" zählt auch den umgeleiteten Teil: Transdimensional Stab gegen Johanna, Bubbles und Prophecy of Tempeste, Ferocious Tiger Kick, Blood-Soaked Coin, Fruit Bat; die Prüfung auf eine leere Hand rechnet mit dem ganzen Schaden
  umgeleitetZaehlt: async () => {
    const r = [], JO = 'Johanna, Crusader of Light';
    for (const [wer, hand, ziel] of [[JO, 5, 'hero-1-0'], [JO, 4, 'hero-1-0'], [JO, 5, 'equip-1-0-0'], ['Bubbles, the Bouncy Bunny', 5, 'hero-1-0'], ['Prophecy of Tempeste', 5, 'equip-1-0-0']]) {
      const g = await game({ hand: ['Transdimensional Stab'], heroes: [{ atk: 200, abil: [KF] }, {}, {}] }, { hand: Array(hand).fill(BIRD), heroes: [{ sup: ['Cavalry', wer[0] === 'P' ? wer : '', ''] }, { name: wer === JO ? JO : 'Gon, the Frostbringer', sup: [wer[0] === 'B' ? wer : '', '', ''] }, {}] }, { phase: 3 });
      const c = g.inst(1, 0, 0); c.counters.currentHp = c.counters.maxHp = 600; g.on(/^Trans/, ziel, { kind: 'target', p: 0 }); await g.play(0, 'Transdimensional Stab', { hero: 0 });
      r.push([wer.slice(0, 8), hand, ziel, 400 - g.hp(1, 0), g.ps[1].heroes[1].maxHp - g.hp(1, 1), 600 - c.counters.currentHp, g.ps[1].hand.length]);
    }
    let g = await game({ hand: ['Ferocious Tiger Kick'], heroes: [{ atk: 100, hp: 100, maxHp: 400, abil: [KF] }, {}, {}] }, { heroes: [{ hp: 900, maxHp: 900 }, { name: JO }, {}] }, { phase: 3 });
    g.ps[0].attacksPlayedThisTurn = 1; g.on(/Kick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Ferocious Tiger Kick', { hero: 0 }); r.push(['Kick', g.hp(0, 0), g.hp(1, 0), g.hp(1, 1)]);
    g = await game({ hand: ['Blood-Soaked Coin'], gold: 0, heroes: [{ hp: 900, maxHp: 900 }, { name: JO }, {}] }, {}, { phase: 2 }); g.on(/Coin/, 'hero-0-0', { kind: 'target' }); g.on(/Coin/, () => ({ optionId: 'dmg-200' }), { kind: 'optionPicker' }); const vor = g.ps[0].gold; await g.play(0, 'Blood-Soaked Coin'); r.push(['Coin', g.ps[0].gold - vor, g.hp(0, 0), g.hp(0, 1)]);
    g = await game({ heroes: [{ sup: ['Fruit Bat, Nosferapple', '', ''] }, {}, {}] }, { heroes: [{}, { name: JO }, {}] }, { phase: 2 }); const b = g.inst(0, 0, 0); b.counters.maxHp = 200; b.counters.currentHp = 10; g.on(/Nosfer/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); return [...r, ['Bat', b.counters.currentHp]];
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
