'use strict';
// Hilfsprozess zu `ketten-feinheiten.test.js` (kein eigener Test): leichte Funde der Testrunde 4 und die Regel „besiegte Creature" (1.1.2027).
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const H = (...abil) => ({ hp: 400, maxHp: 400, atk: 80, abil });
const M = (h, o) => ({ ...h, ...o });
const hp = (g, p) => [0, 1, 2].map(i => g.hp(p, i));
const ziel = (g, re, ids, p = 0) => g.on(re, ids, { p, kind: 'target', always: true });
/** Reaktionen in dieser Reihenfolge (einzeln oder in der Galerie); alles andere wird abgelehnt. `g.rest` = nie angeboten, `g.gefragt` = jede Ja/Nein-Frage. */
function folge(g, liste, sonst) {
  g.rest = liste.slice(); g.gefragt = [];
  const dran = (p, t) => g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1]);
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => {
    const t = ep.title || '', p = ep.ownerIdx; g.gefragt.push(`${p}:${t}`);
    if (dran(p, t)) { g.rest.shift(); return { confirmed: true }; }
    return sonst?.(ep) || { cancelled: true };
  } });
  g.rules.unshift({ kind: 'cardGallery', t: /Chain a Reaction/, always: true, a: ep => { const c = ep.cards.find(k => dran(ep.ownerIdx, k.name)); if (!c) return { cancelled: true }; g.rest.shift(); return { cardName: c.name, source: c.source }; } });
}
const wo = (g, name) => [0, 1].flatMap(p => ['hand', 'mainDeck', 'discardPile', 'deletedPile'].flatMap(z => g.ps[p][z].filter(n => n === name).map(() => `${p}:${z}`))).join();
const MOND = { sup: ['Lunatic Cycle - Full Moon'] };

const SZENEN = {
  // Der Effekt einer besiegten Creature entfällt nur, wenn er auch negiert ist: mit Queen of Kings [B] daneben wirkt er trotz Rolling Boulder / Booby Trap
  besiegt: async () => {
    const r = {};
    for (const q of [false, true]) for (const c of ['Rolling Boulder', 'Booby Trap']) {
      const g = await game({ hand: ['Bird'], heroes: [M(H(), { sup: ['Cannon Tower', q ? 'Queen of Kings [B]' : null] }), H(), H()] }, { hand: ['Bird'], heroes: [M(H(DE, DC, MA), { sur: c }), H(), H()] }, { phase: 2 });
      g.inst(0, 0, 0).counters.currentHp = 40; ziel(g, /Cannon Tower/, ['hero-1-0']); folge(g, [[1, c]]);
      await g.creature(0, 0, 0); await g.settle(); r[`${c} ${q}`] = [g.rest.length, g.sup(0)[0][0] || '-', g.hp(1, 0)];
    }
    return r;
  },
  // Nr. 29: der gespielte Front Soldier behält seine Zone, solange das Gegenfenster läuft; der zweite bekommt sie nicht angeboten
  zone: async () => {
    const r = {};
    for (const frei of [1, 3]) {
      const g = await game({ hand: ['Fireball', 'Front Soldier', 'Front Soldier'], heroes: [M(H(DE, SM), { sup: frei === 1 ? ['Warhorse', 'Warhorse'] : [] }), M(H(), { sup: ['Warhorse', 'Warhorse', 'Warhorse'] }), M(H(), { sup: ['Warhorse', 'Warhorse', 'Warhorse'] })] },
        { hand: ["The Master's Plan"], heroes: [M(H(SM, DC, MA), { sur: 'Jumper Spider' }), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Jumper Spider'], [0, 'Front Soldier'], [1, "The Master's Plan"], [0, 'Front Soldier']]);
      const wahl = []; g.rules.unshift({ p: 0, kind: 'zonePick', always: true, a: ep => { wahl.push(ep.zones.map(z => z.slotIdx).join('')); const z = ep.zones[ep.zones.length - 1]; return { owner: z.owner ?? 0, heroIdx: z.heroIdx, slotIdx: z.slotIdx }; } });
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[frei] = [g.rest.length, wahl, g.ps[0].hand.includes('Front Soldier')];
    }
    return r;
  },
  // Nr. 30: Sol Rym (1 Action je Zug): sein Front Soldier in der Kette zählt schon, das Gate wird nicht mehr angeboten
  eineAction: async () => {
    const r = {};
    for (const hero of [undefined, 'Sol Rym, the Thunder Djinn']) {
      const g = await game({ hand: ['Quick Attack', 'Angelfeather Arrow', 'Off Duty'], heroes: [H(FI, MA, DC), H(), H()] }, { hand: ['Front Soldier', 'Unguarded Gate'], heroes: [M(H(SM, MA, DC), { name: hero }), null, null] }, { phase: 3 });
      if (hero) g.ps[1].heroes[0]._maxActionsPerTurn ??= 1;
      ziel(g, /^Quick Attack/, ['hero-1-0']); folge(g, [[0, 'Angelfeather Arrow'], [1, 'Front Soldier'], [0, 'Off Duty'], [1, 'Unguarded Gate']]);
      await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); r[hero || '-'] = g.rest.map(x => x[1]);
    }
    return r;
  },
  // Nr. 31: das einzige Ziel verschwindet in der Kette (als Kosten von Lunar Eclipse) → die Karte ist gespielt und fizzelt
  ohneZiel: async () => {
    const r = {};
    for (const [k, phase] of [['Disarm', 3], ['Fake Legendary Sword', 2]]) {
      const g = await game({ hand: [k, 'See through the Ruse'], gold: 50, heroes: [H(FI, DE, MA), H(MA, DC), H()] }, { heroes: [M(H(DC, MA), { sur: 'Lunar Eclipse' }), M(H(), MOND), H()] }, { phase });
      ziel(g, new RegExp(k), ['equip-1-1-0']); folge(g, [[1, 'Lunar Eclipse'], [0, 'See through the Ruse']]); await g.play(0, k, { hero: 0 }); await g.settle(); r[k] = [g.rest.length, wo(g, k)];
    }
    return r;
  },
  // Nr. 32: Elixir of Rage und eine zweite Karte ergeben in jeder Reihenfolge dasselbe [HP, ATK]
  rage: async () => {
    const r = {};
    for (const l of [['Elixir of Rage', 'Spectral Armor'], ['Spectral Armor', 'Elixir of Rage'], ['Elixir of Rage', 'Inverted Levitation'], ['Elixir of Rage', 'Escape'], ['Elixir of Rage']]) {
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: l, gold: 50, heroes: [M(H(FI, SU, MA), { hp: 100, atk: 50 }), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); folge(g, l.map(c => [1, c])); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[l.join(' > ')] = [g.rest.map(x => x[1]).join(), g.hp(1, 0), g.ps[1].heroes[0].atk];
    }
    return r;
  },
  // Nr. 33/34: der reine Status einer Surprise öffnet „when the user is hit by a Spell" genau einmal; Weathercock hält nichts von der eigenen Karte auf
  status: async () => {
    const r = {};
    for (const s of ['Toxic Trap', 'Frost Rune', 'Crimson Web']) {
      const g = await game({ hand: ['Flame Avalanche', 'Fireball'], heroes: [M(H(DE, DC, MA), { sur: 'Firewall', sup: ['Future Tech Weathercock'] }), H(), H()] }, { heroes: [M(H(DC, MA), { sur: s }), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, s]]); await g.play(0, s === 'Toxic Trap' ? 'Flame Avalanche' : 'Fireball', { hero: 0 }); await g.settle();
      r[s] = [g.gefragt.filter(x => x === '0:Firewall').length, g.gefragt.filter(x => /Weathercock/.test(x)).length];
    }
    return r;
  },
  // Nr. 35: eine negierte Potion löscht keine gleichnamige Karte aus der Ablage mit
  potion: async () => {
    const g = await game({ hand: ['Fireball', "The Master's Plan"], heroes: [H(DE), H(DC, MA), H()] }, { hand: ['Cloud in a Bottle'], discard: ['Cloud in a Bottle'], heroes: [H(SU), H(), H()] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Cloud in a Bottle'], [0, "The Master's Plan"]]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, wo(g, 'Cloud in a Bottle')];
  },
  // Nr. 39: REVENGE!!! und Crash Landing fragen jede Antwortkarte einmal
  doppelt: async () => {
    const r = {};
    let g = await game({ hand: ['Fireball', 'Front Soldier'], heroes: [H(DE, MA), H(DC, MA), H(SM)] }, { hand: ['REVENGE!!!'], gold: 50, heroes: [M(H(FI, MA, DC), { sup: ['Cute Dog', 'Skeleton Reaper'] }), H(FI), H()] }, { phase: 3 });
    for (const h of [0, 1]) g.inst(1, 0, h).counters.currentHp = 50;
    ziel(g, /^Fireball/, ['equip-1-0-0', 'equip-1-0-1']); folge(g, [[1, 'REVENGE!!!']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle();
    r['REVENGE!!!'] = [g.rest.length, g.gefragt.filter(x => x === '0:Front Soldier').length];
    g = await game({ hand: ['Warhorse', 'Front Soldier'], gold: 50, heroes: [H(DE, MA), H(DC, MA), H(SM)] }, { hand: ['Crash Landing'], gold: 50, heroes: [H(FI, MA, DC), H(FI), H()] }, { phase: 2 });
    folge(g, [[1, 'Crash Landing']]); await g.play(0, 'Warhorse', { hero: 0, slot: 1 }); await g.settle(); r['Crash Landing'] = [g.rest.length, g.gefragt.filter(x => x === '0:Front Soldier').length];
    return r;
  },
  // Nr. 41: Monia Bots „cannot be reduced" gilt der umgeleiteten Attack, nicht dem Punch in the Box dazwischen
  stempel: async () => {
    const bot = 'Monia Bot, the Foretold Rescuer of Coolness', r = {};
    for (const punch of [false, true]) {
      const g = await game({ hand: ['Quick Attack', 'Punch in the Box'], gold: 50, heroes: [M(H(FI), { atk: 130 }), H(), H()] }, { heroes: [H(), M(H(DE), { name: bot, hp: 900, maxHp: 900, sup: ['Crying Seagulls', 'Bird', 'Bird'], sur: 'Spider Avalanche' }), M(H(), { sup: ['Bird'] })] }, { phase: 3 });
      ziel(g, /^Quick Attack/, ['hero-1-0']); ziel(g, /^Punch/, ['hero-1-1']); folge(g, [[1, 'Monia Bot'], ...(punch ? [[1, 'Spider Avalanche'], [0, 'Punch in the Box']] : [])]);
      await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); r[punch] = [g.rest.length, 900 - g.hp(1, 1)];
    }
    return r;
  },
  // Nr. 42: die Wahl des Gegners für Reverse Prism lässt sich umlenken (Regelentscheidung 1.1.2027)
  prisma: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Reverse Prism', 'Anti-Magnet', 'Challenge'], gold: 50, heroes: [H(SU, FI, MA), H(FI, MA), H()] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0', 'hero-1-1']); ziel(g, /Reverse Prism/, ['hero-1-0']); folge(g, [[1, 'Reverse Prism'], [1, 'Anti-Magnet']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle();
    return [g.rest.map(x => x[1]), g.gefragt.filter(x => /Challenge/.test(x)).length, hp(g, 1)];
  },
  // Nr. 43: der Chaorc Ruin Mourner verpufft am geschützten Hero; Sacrifice to Divinity darum herum hat trotzdem aufgelöst
  mourner: async () => {
    const g = await game({ hand: ['Sacrifice to Divinity', 'Divinity'], deck: x3('Divinity'), heroes: [M(H(MA, SU, SM), { sup: ['Chaorc Ruin Mourner', 'Bird'] }), H(['Magic Arts', 'Magic Arts']), H(['Fighting'])] }, { heroes: [H(), H(), H()] }, { first: true, phase: 3 });
    let n = 0; const rh = g.e.runHooks; g.e.runHooks = function (h, c) { if (h === 'afterSpellResolved' && c.spellName === 'Sacrifice to Divinity') n++; return rh.apply(this, arguments); };
    ziel(g, /Mourner/, ['hero-1-0']); ziel(g, /Sacrifice/, ['equip-0-0-1']); const ok = await g.play(0, 'Sacrifice to Divinity', { hero: 0 }); await g.settle(); return [ok, n, g.hp(1, 0)];
  },
  // Nr. 46: Local Idol zählt eine Potion, die mitten in einer anderen gespielt wird
  idol: async () => {
    const r = {};
    for (const l of [['Punch in the Box', 'Elixir of Rage'], ['Cloud in a Bottle', 'Punch in the Box', 'Elixir of Rage'], ['Elixir of Rage']]) {
      const g = await game({ hand: ['Fireball', 'Local Idol'], gold: 50, heroes: [H(DE), H(), H()] }, { hand: l, heroes: [H(SU), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); ziel(g, /^Punch/, ['hero-0-0'], 1); folge(g, l.map(c => [1, c])); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[l.join(' > ')] = [g.rest.length, g.gefragt.filter(x => x === '0:Local Idol').length];
    }
    return r;
  },
  // Nr. 47: nimmt Hunting die besiegte Paraseed, wird ihr Besitzer nicht nach einer Zone gefragt
  hunting: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE, x3('Hunting')), H(), H()] }, { heroes: [M(H(), { sup: ['Paraseed'] }), H(), H()] }, { phase: 3 });
    for (const c of g.e.cardInstances) c.turnPlayed = 1;
    g.rules.push({ kind: 'zonePick', always: true, a: ep => { const z = ep.zones[0]; return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx }; } });
    ziel(g, /^Fireball/, ['equip-1-0-0']); folge(g, [[0, 'Hunting']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, g.prompts.filter(p => p.pi === 1 && p.kind === 'zonePick').length, g.sup(0)[0].includes('Paraseed')];
  },
  // Nr. 50: Cute Camera schließt ihren Rahmen
  kamera: async () => {
    const g = await game({ hand: ['Fireball', 'Cute Camera'], gold: 50, heroes: [H(DE), H(), H()] }, { hand: ['Spectral Armor'], heroes: [H(MA), H(), H()] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Spectral Armor'], [0, 'Cute Camera']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, g.hp(1, 0), (g.e._rxLauf || []).length];
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
