'use strict';
// Hilfsprozess zu `community-set-2.test.js` (kein eigener Test): die Regelentscheidungen des Spielgestalters zum Community-Set (22.12.2026), gespielt als kleine Partien (`partie.spielweg.js`).
// Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
const fragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title || '') && (pi == null || p.pi === pi)).length;
const hand = (g, pi) => g.ps[pi].hand.filter(c => c !== 'Quick Attack');
const HEINZ = 'Future Tech Mecha Pilot Heinz';

const SZENEN = {
  // 13: die Grenze „1 pro Zug" steht nur auf Queen of Kings [W].
  queens: async () => {
    const lauf = async (q) => { const g = await game({ hand: [q, q], heroes: [{ abil: [SM] }, { abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, q, { hero: 0 }); g.ps[0]._bonusMainActions = 1; return !!g.e.isCreatureSummonable(q, 0, 1); };
    return { b: await lauf('Queen of Kings [B]'), w: await lauf('Queen of Kings [W]') };
  },
  // 15 + 24: Shields — Pflicht, nur der erste Treffer; bei Flächenschaden erst nach dem ganzen Schlag.
  shields: async () => {
    const g = await game({ heroes: [{ sup: ['Shield of Death'] }, { sup: ['Shield of Life'] }] }, { hand: ['Boiling Oil'], heroes: [{ abil: [DM] }] }, { phase: 3, active: 1 });
    g.on(/Shield of Death/, 'hero-1-0').on(/Shield of Life/, 'hero-0-2'); await g.play(1, 'Boiling Oil', { hero: 0 });
    return { eigene: [0, 1, 2].map(i => g.hp(0, i)), gegner: g.hp(1, 0), abbrechbar: g.find(/Shield of/).map(p => !!p.cancellable) };
  },
  // 16: von selbst auslösende Ausrüstungen laufen an Mecha Pilot Heinz ein zweites Mal.
  heinz: async () => {
    const lauf = async (name, karte) => {
      const g = await game({ hand: ['Rocket Fist'], potions: x3('Acid Vial'), heroes: [{ name, abil: [FI], sup: [karte] }] }, {}, { phase: 3 });
      const v = g.hp(1, 1); g.on(/Rocket/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Rocket Fist', { hero: 0 });
      return karte === 'Whale Race Boat' ? v - g.hp(1, 1) : hand(g, 0).filter(c => c === 'Acid Vial').length;
    };
    const N = 'Visionary Genius Heinz';
    return { whale: [await lauf(N, 'Whale Race Boat'), await lauf(HEINZ, 'Whale Race Boat')], brewer: [await lauf(N, "The Brewer's Blade"), await lauf(HEINZ, "The Brewer's Blade")] };
  },
  // 16: Lifeforce Howitzer, Hands of Big Gwen und Gravedigger's Shovel an Heinz.
  heinz2: async () => {
    const g = await game({ hand: ['Rocket Fist'], discard: ['Bird', 'Heal', 'Wheels'], heroes: [{ name: HEINZ, hp: 300, abil: [FI], sup: ["Gravedigger's Shovel", 'The Hands of Big Gwen', 'Lifeforce Howitzer'] }] }, { heroes: [{ hp: 10 }] }, { phase: 3 });
    g.on(/Rocket/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Rocket Fist', { hero: 0 });
    const abl = g.ps[1].discardPile.length; const v = g.hp(1, 1);
    g.on(/Howitzer/, 'hero-1-1', { kind: 'target', always: true }); await g.run(g.e.actionHealHero({ name: 'Heal', owner: 0 }, g.ps[0].heroes[0], 50)); await g.settle();
    return { muehle: abl, hand: hand(g, 0).length, kanone: v - g.hp(1, 1) };
  },
  // 17: Cloak of Edge zählt auf dem Brett nur als Ability: kein HP-Zuschlag, kein zweiter Lauf.
  cloak: async () => {
    const g = await game({ heroes: [{ name: HEINZ, sup: ['Cloak of Edge'] }] }, {}, { phase: 2 });
    const a = g.ps[0].heroes[0].atk; await g.equip(0, 0, 0); return g.ps[0].heroes[0].atk - a;
  },
  // 25: stirbt der Träger am Treffer, wirkt Heirloom Flower Rose noch.
  rose: async () => {
    const g = await game({ heroes: [{ hp: 10, sup: ['Heirloom Flower Rose'] }] }, { hand: ['Rocket Fist'], heroes: [{ abil: [FI] }] }, { phase: 3, active: 1, after: (g) => { g.inst(0, 0, 0).counters.bloomCounter = 1; } });
    g.on(/Rocket/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Rocket Fist', { hero: 0 });
    return { angreifer: g.hp(1, 0), traeger: g.hp(0, 0), inv: g.inv };
  },
  // 14: jeder Seventh Circle, der das Brett verlässt, verursacht seinen Schaden.
  circles: async () => {
    const S = 'The Seventh Circle of Hell';
    const g = await game({ area: S }, { area: S }, { phase: 2 }); g.on(/Seventh/, 'hero-1-0', { kind: 'target', always: true });
    for (const i of g.e.cardInstances.filter(c => c.zone === 'area')) await g.run(g.e.actionMoveCard(i, 'discard')); await g.settle();
    return { hp: g.hp(1, 0), fragen: fragt(g, /Seventh/) };
  },
  // 14: in der End Phase löst jeder Circle genau einmal aus.
  circlesEnde: async () => {
    const S = 'The Seventh Circle of Hell';
    const g = await game({ area: S }, { area: S }, { phase: 2 }); g.on(/Seventh/, 'hero-0-0', { kind: 'target', always: true }); await g.end(); return g.hp(0, 0);
  },
  // 44: Crimson Web auch gegen den eigenen Angriff.
  webEigen: async () => {
    const g = await game({ hand: ['Rocket Fist'], heroes: [{ abil: [FI] }, { abil: [DE], sur: 'Crimson Web' }] }, {}, { phase: 3 });
    g.on(/Rocket/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Rocket Fist', { hero: 0 });
    return { netz: sup(g, 0, 0)[0], webbed: !!g.ps[0].heroes[0].statuses.webbed, hp: g.hp(0, 1), inv: g.inv };
  },
  // 45: Crimson Web lässt sich jederzeit lösen, auch im Zug des Gegners.
  webLoesen: async () => {
    const g = await game({ hand: ['Rocket Fist'], heroes: [{ abil: [FI] }] }, { heroes: [{ abil: [DE], sur: 'Crimson Web' }] }, { phase: 3 });
    g.on(/Rocket/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Rocket Fist', { hero: 0 }); g.give(0, 'Bird');
    await g.end(); const zug = g.gs.activePlayer; const an = (g.state[0].activatableEquips || []).filter(e => e.canActivate).length;
    const r = await g.equip(0, 0, 0); return { zug, an, r, webbed: !!g.ps[0].heroes[0].statuses.webbed, ablage: g.ps[1].discardPile.includes('Crimson Web'), inv: g.inv };
  },
  // 45: Sett darf seine Necromancy-Creatures auch in der Action Phase ablegen.
  sett: async () => {
    const g = await game({ discard: ['Burning Skeleton'], heroes: [{ name: 'Sett, the Adept of Necromancy', abil: [SM, x3('Necromancy')] }] }, {}, { phase: 2 });
    await g.freeAbility(0, 0, 1); const da = sup(g, 0, 0).filter(Boolean).length; await g.phase(3);
    const an = (g.state[0].activeHeroEffects || []).length; const r = await g.heroFx(0, 0); return { da, an, r, danach: sup(g, 0, 0).filter(Boolean).length, phase: g.gs.currentPhase };
  },
  // 35: The Warlord's Bite braucht ein nicht vergiftetes Ziel.
  bite: async () => {
    const lauf = async (n) => { const st = { poisoned: { stacks: 1 } }; const h = (i) => ({ abil: i ? [] : [DE], st: i < n ? st : undefined });
      const g = await game({ hand: ["The Warlord's Bite"], heroes: [0, 1, 2].map(h) }, { heroes: [0, 1, 2].map(() => ({ st })) }, { phase: 3 }); return await g.play(0, "The Warlord's Bite", { hero: 0 }) !== false; };
    return { alle: await lauf(3), einer: await lauf(2) };
  },
  // 38: Horn in a Bottle unter Zieh-Sperre nicht spielbar; Tuscan Artist negiert NUR das Ziehen von genau 2 oder 3 Karten, das Zurückmischen läuft (mit Warnung).
  horn: async () => {
    const g = await game({ hand: ['Horn in a Bottle', 'Bird'] }, {}, { phase: 2 }); g.ps[0].drawLocked = true; const r = await g.play(0, 'Horn in a Bottle');
    const lauf = async (n) => {
      const t = await game({ hand: ['Horn in a Bottle', 'Bird', 'Bird', 'Bird'] }, { heroes: [{ sup: ['Tuscan Artist'] }] }, { phase: 2 }); const deck = t.ps[0].mainDeck.length, vor = t.ps[0].hand.length - 1;
      t.on(/Horn/, (ep) => ({ selectedCards: ep.eligibleIndices.slice(0, n).map(i => ({ handIndex: i, cardName: 'Bird' })) }), { kind: 'handPick' }).on(/Horn/, 'yes', { kind: 'confirm' });
      await t.play(0, 'Horn in a Bottle'); return [t.ps[0].hand.length - vor, t.ps[0].mainDeck.length - deck, t.find(/Horn/).filter(p => p.kind === 'confirm').length];
    };
    return { gesperrt: r === true, eins: await lauf(1), zwei: await lauf(2), drei: await lauf(3) };
  },
  // 39: Alchemic Journal unter Zieh-Sperre: nur die Suche.
  journal: async () => {
    const lauf = async (gold) => { const g = await game({ hand: ['Alchemic Journal'], gold, potions: ['Acid Vial', 'Bottled Flame'] }, {}, { phase: 2 }); g.ps[0].drawLocked = true; g.on(/Journal/, 'Acid Vial', { kind: 'cardGallery' });
      const r = await g.play(0, 'Alchemic Journal'); return [r === true, hand(g, 0)]; };
    return { arm: await lauf(8), reich: await lauf(20) };
  },
  // 41: Spider Dance unter Such-Sperre: spielbar, wenn ein Spider beschworen werden kann.
  dance: async () => {
    const lauf = async (h) => { const g = await game({ hand: ['Spider Dance', ...h], deck: x3('Brain Spider'), heroes: [{ abil: [SM, MA] }] }, {}, { phase: 3 }); g.ps[0].searchLocked = true;
      const r = await g.play(0, 'Spider Dance', { hero: 0 }); return [r === true, fragt(g, /Spider Dance/)]; };
    return { ohne: (await lauf([]))[0], mit: (await lauf(['Brain Spider']))[0] };
  },
  // 47: mit Brain Spider darf auch ein anderer eigener Hero die von Baby Spider aktivierte Surprise benutzen.
  baby: async () => {
    const lauf = async (brain) => { const g = await game({ heroes: [{ abil: [DM], sup: ['Baby Spider', ...(brain ? ['Brain Spider'] : [])] }, { sur: 'Booby Trap' }] }, {}, { phase: 2 });
      g.on(/Booby/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); return g.hp(1, 0); };
    return { ohne: await lauf(false), mit: await lauf(true) };
  },
  // 56: Skullmael wirkt fortlaufend — auch auf früher beschworene Skeletons, und endet mit seinem Abgang.
  skullmael: async () => {
    const SK = 'Skeleton King Skullmael';
    const g = await game({ hand: ['Raise the Minions!'], discard: [SK, 'Burning Skeleton'], heroes: [{ abil: [SM] }, { abil: [SM, x3('Necromancy')] }] }, {}, { phase: 2 });
    g.on(/Necromancy/, 'Burning Skeleton', { kind: 'cardGallery' }); await g.freeAbility(0, 1, 1); const s = g.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Burning Skeleton');
    const st = () => [!!s.counters.negated, !!s.counters._hasHaste]; const vor = st(); await g.phase(3);
    g.on(/Raise/, [SK], { kind: 'cardGalleryMulti' }); await g.play(0, 'Raise the Minions!', { hero: 0 }); const mit = st();
    await g.run(g.e.actionMoveCard(g.e.cardInstances.find(c => c.zone === 'support' && c.name === SK), 'discard')); await g.settle(); return { vor, mit, nach: st() };
  },
  // 57: Inconspicuous Lawn Gnome nimmt die in der Hand gesetzte Stufe mit aufs Brett.
  gnome: async () => {
    const N = 'Inconspicuous Lawn Gnome'; const g = await game({ hand: [N], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
    g.on(/Gnome/, (ep) => ({ optionId: (ep.options || []).find(o => /3/.test(o.label || o.id))?.id }), { kind: 'optionPicker' }); await g.handFx(0, N); await g.phase(3); await g.play(0, N, { hero: 0 });
    return { stufe: g.e.getEffectiveCardData(g.inst(0, 0, 0))?.level, fragen: g.prompts.map(p => p.kind) };
  },
  // 46: Baby Spider erzwingt auch Jumper Spider und Spider Silk Bridge.
  babyErzwingt: async () => {
    const lauf = async (n) => { const g = await game({ heroes: [{ abil: [DE, SM, x3('Support Magic')], sup: ['Baby Spider'], sur: n }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); return !sup(g, 0, 0).includes('Baby Spider'); };
    return [await lauf('Jumper Spider'), await lauf('Spider Silk Bridge')];
  },
  // Aufgestiegen zu Rescued Damsel Cecilia: das Crusader's-Artefakt fällt am Zugende ersatzlos ab (4).
  damsel: async () => {
    const g = await game({ deck: ["Crusader's Cutlass"], heroes: [{ name: 'Rescued Damsel Cecilia', sup: ["Crusader's Flintlock"] }] }, {}, { phase: 2 }); await g.end();
    return { zonen: sup(g, 0, 0).filter(Boolean), ablage: g.ps[0].discardPile.filter(c => /Crusader/.test(c)), inv: g.inv };
  },
  // 20: „revive" (Damsel) = war besiegt; „instead" (Guardian Angel, Smug Coin) = war es nicht.
  wiederbelebt: async () => {
    const lauf = async (h) => {
      const g = await game({ hand: ['Rocket Fist'], heroes: [{ abil: [FI], sup: ['Wanted Poster'] }] }, { heroes: [{ hp: 10, ...h }] }, { phase: 3 }); g.on(/Rocket/, 'hero-1-0', { kind: 'target' });
      const d = g.ps[0].mainDeck.length; await g.play(0, 'Rocket Fist', { hero: 0 }); return [g.hp(1, 0) > 0, g.ps[0].hand.includes('Rocket Fist'), d - g.ps[0].mainDeck.length];
    };
    return { damsel: await lauf({ name: 'Rescued Damsel Cecilia' }), engel: await lauf({ sup: ['Guardian Angel'] }), coin: await lauf({ sup: ['Smug Coin'] }) };
  },
  // 58 (Spielgestalter 31.12.2026): beide haben einen Circus Director — zuerst fragt der Kontrolleur der besiegten Creature; nimmt er sie, wird der andere nicht gefragt.
  director: async () => {
    const D = 'Fun-Fun Circus Director', C = 'Fun-Fun Circus Clown'; const lauf = async (nein) => {
      const g = await game({ hand: ['Fireball', 'Bird', 'Bird'], heroes: [{ abil: [DM], sup: [D] }] }, { hand: ['Bird', 'Bird', 'Bird'], heroes: [{ sup: [C, D] }] }, { phase: 3 });
      g.inst(1, 0, 0).counters.applause = 5; g.on(/Fireball/, ['equip-1-0-0'], { kind: 'target' }); if (nein) g.on(/Director/, 'no'); await g.play(0, 'Fireball', { hero: 0 });
      return { gefragt: [...new Set(g.find(/Director/).map(p => p.pi))], hand: [0, 1].map(i => g.ps[i].hand.includes(C)), besitzer: g.e.cardInstances.find(c => c.name === C && c.zone === 'hand')?.originalOwner ?? null };
    };
    return { ja: await lauf(false), nein: await lauf(true) };
  },
  // 29: Charm of Balance — je Karte/Effekt genau ein Counter, auch bei Übernahme (Golden Apple).
  charm: async () => {
    const feld = { heroes: [{ sup: ['Charm of Balance'] }] }; const c = (g) => g.inst(0, 0, 0).counters.balance || 0;
    const a = await game(feld, { hand: ['Golden Apple'] }, { phase: 2, active: 1 }); a.on(/./, 'hero-0-0', { kind: 'target' }); await a.play(1, 'Golden Apple', { hero: 0 }); await a.settle();
    const b = await game(feld, {}, { phase: 2, active: 1 }); const h = b.ps[0].heroes[0]; const tr = (n) => b.run(b.e.actionDealDamage({ name: n, owner: 1, heroIdx: 0 }, h, 20, 'x'));
    await tr('Fireball'); await tr('Fireball'); await tr('Spear'); const zwei = c(b); await b.phase(3); await tr('Spear'); return { apfel: c(a), zwei, neu: c(b) };
  },
  // Very Special Prisoner sieht auch vorübergehende Übernahmen.
  prisoner: async () => {
    const g = await game({}, { hand: ['Golden Apple', 'Very Special Prisoner'], deck: ['Divinity'], heroes: [{ abil: [MA] }] }, { phase: 2, active: 1 });
    g.on(/Apple/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Golden Apple', { hero: 0 }); await g.settle(); return fragt(g, /Prisoner/) > 0;
  },
  // 27: Gift und Burn eines übernommenen Heroes ticken im Zug des Spielers, der ihn kontrolliert.
  gift: async () => {
    const g = await game({}, { heroes: [{ hp: 400, st: { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 0 }, burned: { appliedTurn: 4, appliedBy: 0 } } }] }, { phase: 4 });
    await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x' })); await g.settle(); await g.end(); const a = g.hp(1, 0); await g.phase(4); await g.end(); return { besitzer: a, kontrolleur: g.hp(1, 0) };
  },
  // 23: stirbt Bloom im eigenen Zug am Gift, steigt er auf; im Zug des Gegners greift Paraseed Control.
  bloom: async () => {
    const mk = async (phase, ja = 'yes') => {
      const g = await game({ hand: ['Paraseed Control'], heroes: [{ abil: [['Decay Magic']] }] }, { hand: ['"Bloom", the Continent Corruptor'], heroes: [{ name: 'Bloom, the Maniacal Botanist', hp: 20, st: { poisoned: { stacks: 1, appliedTurn: 4, appliedBy: 0 } }, sup: ['Paraseed'] }] }, { phase });
      g.on(/Control/, ja, { always: true, kind: 'confirm' }).on(/Control/, 'hero-0', { always: true, kind: 'optionPicker' }); return g;
    };
    const eigen = await mk(4); await eigen.end(); const imGegnerzug = async (ja) => { const g = await mk(3, ja); await g.run(g.e.actionDealDamage({ name: 'Poison' }, g.ps[1].heroes[0], 50, 'poison')); await g.settle(); return g; };
    return [eigen, await imGegnerzug('yes'), await imGegnerzug('no')].map(g => [g.ps[1].heroes[0].name.startsWith('"'), g.ps[0].hand.includes('Paraseed Control')]);
  },
  // 49: Trap Sabotage läuft ganz durch (Kopien aus Hand und Deck), erst dann der Abwurf-Effekt der Aquatic-Surprise.
  sabotage: async () => {
    const S = 'Aquatic Spear'; const g = await game({ hand: ['Trap Sabotage'], heroes: [{ abil: [DM] }] }, { deck: [S, 'Aquatic Shield'], hand: [S], heroes: [{ sur: S }] }, { phase: 3 }); let vor = null;
    g.on(/Aquatic/, (ep, x) => { vor = vor ?? x.ps[1].discardPile.filter(c => c === S).length; return undefined; }, { always: true }); await g.play(0, 'Trap Sabotage', { hero: 0 }); return vor;
  },
  // 50: eine offene Surprise-Creature in einer Support Zone ist eine Surprise — Water Golem reagiert auf ihren Abwurf.
  golem: async () => {
    const lauf = async (n) => { const g = await game({ heroes: [{ sup: [n] }, { abil: [SM], sur: 'Water Golem' }] }, {}, { phase: 2 }); await g.run(g.e.actionDestroyCard({ name: 'Test', owner: 1, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle(); return fragt(g, /Water Golem/) > 0; };
    return { surprise: await lauf('Jumper Spider'), normal: await lauf('Bird') };
  },
  // 37: wirft der Gegner per Dark Deal ab? Nein: der Harpyformer-Spieler zahlt, der Deal-Spieler wählt nur das Ziel.
  darkDeal: async () => {
    const g = await game({ hand: ['Fighting'], heroes: [{ sup: ['Metal Harpyformer'] }] }, { hand: ['Dark Deal', 'Fighting'], heroes: [{ abil: [['Decay Magic']] }] }, { phase: 2 });
    g.on(null, 'hero-0-1', { p: 1, kind: 'target' }); await g.creature(0, 0, 0); return { hand0: g.ps[0].hand.includes('Fighting'), hand1: g.ps[1].hand.includes('Fighting'), hp: g.hp(0, 1) };
  },
  // 54: Performance durch einen Effekt — der Spieler wählt den Stapel.
  performance: async () => {
    const g = await game({ hand: ['Pressed Skill'], deck: ['Performance'], heroes: [{ abil: [['Wealth'], ['Fighting']] }] }, {}, { phase: 2 });
    g.on(/Performance/, { optionId: 'ability-1' }, { kind: 'optionPicker' }); await g.play(0, 'Pressed Skill'); return g.ps[0].abilityZones[0].map(z => z.join('+'));
  },
  // 32/33: Terror zählt auch Surprises und Reactions; wird Terror bei schon erreichter Schwelle angelegt, endet der Zug.
  terror: async () => {
    const g = await game({ hand: ['Terror'], heroes: [{}] }, {}, { phase: 2 }); for (let i = 0; i < 5; i++) g.e._trackTerrorResolvedEffect(0, 'Karte' + i); const vor = g.gs.activePlayer;
    await g.play(0, 'Terror', { hero: 0, slot: 0 }); await g.settle(); const eins = g.gs.activePlayer;
    const h = await game({ hand: ['Terror'], heroes: [{}] }, {}, { phase: 2 }); for (let i = 0; i < 7; i++) h.e._trackTerrorResolvedEffect(0, 'Karte' + i); await h.play(0, 'Terror', { hero: 0, slot: 0 }); await h.settle();
    return { vor, unter: eins, erreicht: h.gs.activePlayer };
  },
  // Punkt 3: eine Karte auf der gegnerischen Seite landet im Stapel ihres echten Besitzers.
  besitzer: async () => {
    const g = await game({}, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 }); const i = g.inst(1, 0, 0); i.originalOwner = 0; await g.run(g.e.actionDestroyCard({ name: 'Test', owner: 0, heroIdx: 0 }, i)); await g.settle();
    return [0, 1].map(p => g.ps[p].discardPile.includes('Bird'));
  },
  // The Stormblade: die eigene Aktion löst den Zyklus aus (die Treffer-Hooks dürfen sie nicht überschreiben).
  stormblade: async () => {
    const g = await game({ hand: ['Rocket Fist', 'Heal', 'Bird'], heroes: [{ abil: [FI], sup: ['The Stormblade'] }] }, {}, { phase: 3 }); g.on(/Rocket/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Rocket Fist', { hero: 0 }); return fragt(g, /Stormblade/) > 0;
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
