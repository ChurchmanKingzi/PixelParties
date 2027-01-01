'use strict';
// Hilfsprozess zu `regeln-runde6.test.js` (kein eigener Test): Funde aus Testrunde 6 (1.1.2027) im Duell.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const H = (...abil) => ({ hp: 900, maxHp: 900, atk: 80, abil }), M = (h, o) => ({ ...h, ...o });
const ziel = (g, re, ids, p = 0) => g.on(re, ids, { p, kind: 'target', always: true });
const krea = (g, p, h, s, hp) => Object.assign(g.inst(p, h, s).counters, { currentHp: hp, maxHp: hp });
const spielstart = async (g) => { await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); await g.run(g.e.startTurn()); };
/** Antworten der Reihe nach annehmen (einzeln oder in der Galerie), alles andere ablehnen; `g.rest` = nie angeboten, `g.angebote` = alles Gefragte. `immer`: bei jeder Frage ja. */
function folge(g, liste, immer = []) {
  g.rest = liste.slice(); g.angebote = [];
  const dran = (p, t) => g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1]);
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => { const t = ep.title || ''; g.angebote.push(`${ep.ownerIdx}:${t}`); if (immer.some(n => t.startsWith(n))) return { confirmed: true }; if (!dran(ep.ownerIdx, t)) return { cancelled: true }; g.rest.shift(); g.angebote.push('ja:' + t); return { confirmed: true }; } });
  g.rules.unshift({ kind: 'cardGallery', t: /Chain a Reaction/, always: true, a: ep => { for (const c of ep.cards) g.angebote.push(`${ep.ownerIdx}:${c.name}`); const c = ep.cards.find(k => dran(ep.ownerIdx, k.name)); if (!c) return { cancelled: true }; g.rest.shift(); g.angebote.push('ja:' + c.name); return { cardName: c.name, source: c.source }; } });
}
const gefragt = (g, n) => g.angebote.filter(x => x.includes(n)).length;
const werte = (h) => [h.hp, h.maxHp, h.atk];

const SZENEN = {
  // Nr. 12: die zweite Performance auf eine andere Ability desselben Heroes [ATK, max HP, Zonen]; negiert geht genau sie
  performance: async () => {
    const r = {};
    for (const neg of [false, true]) {
      const g = await game({ hand: ['Performance'], heroes: [{ hp: 1000, maxHp: 1000, atk: 50, abil: [['Fighting', 'Performance'], ['Toughness']] }, {}, {}] }, { hand: neg ? ["The Master's Plan"] : [], heroes: [H(MA, DC, DE), {}, {}] }, { phase: 2, start: false });
      await spielstart(g); while (g.gs.activePlayer !== 0) await g.end(); await g.phase(2); const vor = werte(g.ps[0].heroes[0]);
      folge(g, neg ? [[1, "The Master's Plan"]] : []); await g.play(0, 'Performance', { hero: 0, slot: 1 }); await g.settle(); const h = werte(g.ps[0].heroes[0]);
      r[neg ? 'negiert' : 'liegt'] = [h[2] - vor[2], h[1] - vor[1], g.ps[0].abilityZones[0].map(z => z.length)];
    }
    return r;
  },
  // Nr. 13, 14: per Opfer als Zusatzaktion beschworen, dann negiert bzw. die Zone verloren: die Hauptaktion bleibt frei [Phase, Fireball danach spielbar, in der Ablage]
  opfer: async () => {
    const r = {}, voll = ['Warhorse', 'Warhorse', 'Warhorse'], A = [SM, DC, DE];
    for (const c of ['Archer of Teocuilatl', 'Suspicious Monster']) for (const f of [[[1, "The Master's Plan"]], [[1, "The Master's Plan"], [0, 'Front Soldier']]]) {
      const g = await game({ hand: [c, 'Front Soldier', 'Fireball'], heroes: [M(H(...A), { sup: ['Bird', 'Cute Dog', 'Deepsea Primordium'] }), M(H(...A), { sup: voll }), M(H(...A), { sup: voll })] }, { hand: ["The Master's Plan"], heroes: [H(DC, MA, SU), H(DC, MA, SU), H()] }, { phase: 3 });
      ziel(g, /^(?!Fireball)/, ['equip-0-0-2']); ziel(g, /Fireball/, ['hero-1-0']); folge(g, f); await g.play(0, c, { hero: 0, slot: 2 }); await g.settle(); const ph = g.gs.currentPhase, rest = g.rest.length; folge(g, []);
      r[`${c}+${f.length}`] = [rest, ph, !!(await g.play(0, 'Fireball', { hero: 0 })), g.ps[0].discardPile.includes(c)];
    }
    return r;
  },
  // Nr. 15: Sculpture Guards hat den Schaden an der Creature schon negiert — keine Umleitung mehr
  umleiter: async () => {
    const r = {};
    for (const [n, v1] of Object.entries({ Bubbles: { name: 'Bubbles, the Bouncy Bunny' }, Johanna: { name: 'Johanna, Crusader of Light' }, Prophecy: { sup: ['', 'Prophecy of Tempeste'] } })) {
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Sculpture Guards', 'Beer', 'Beer', 'Beer'], gold: 90, discard: ['Skeleton Reaper', 'Cannon Tower', 'Bird', 'Cute Dog'], heroes: [M(H(SU, MA, DC), { sup: ['Bird'] }), M(H(SU, MA, DC), v1), H(SU, MA, DC)] }, { phase: 3 });
      krea(g, 1, 0, 0, 900); Object.assign(g.inst(1, 0, 0).counters, { frozen: 1, frozenDuration: 3 }); ziel(g, /Fireball/, ['equip-1-0-0']);
      folge(g, [[1, 'Sculpture Guards']], ['Bubbles', 'Johanna', 'Prophecy']); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[n] = [g.rest.length, gefragt(g, n), g.ps[1].heroes.map(h => h.hp)];
    }
    return r;
  },
  // Nr. 17: Bomb Arrow hat das Ziel schon besiegt — „if that damage defeats …" löst nicht aus
  pfeilKill: async () => {
    const r = {};
    for (const a of ['Shattering Strike', 'Pusher']) {
      const g = await game({ hand: [a, 'Bomb Arrow'], gold: 60, heroes: [H(FI, SU, DC), H(), H()] }, { hand: ['Bird'], heroes: [M(H(), { sup: ['Bird'] }), M(H(), { sup: ['Cute Dog'] }), H()] }, { phase: 3 });
      krea(g, 1, 0, 0, 40); krea(g, 1, 1, 0, 900); ziel(g, /./, ['equip-1-0-0', 'equip-1-1-0']); folge(g, [[0, 'Bomb Arrow']]); await g.play(0, a, { hero: 0 }); await g.settle();
      r[a] = [g.rest.length, !!g.inst(1, 0, 0), g.inst(1, 1, 0)?.counters.currentHp, g.ps[1].hand.includes('Bird')];
    }
    return r;
  },
  // Nr. 18, 46: der Deckel von Definitely not Andras gilt schon für Rettungen und das Gift von Hydra Blood Arrow
  andras: async () => {
    const A = 'Definitely not Andras, the Human Weapon', r = {};
    for (const [n, hp] of [['Smug Coin', 150], ['Paraseed Zombie', 150], ['Hydra Blood Arrow', 900]]) {
      const arrow = n === 'Hydra Blood Arrow';
      const g = await game({ hand: ['Attack', ...(arrow ? [n] : [])], gold: 60, heroes: [M(H(FI), { name: A, atk: 200 }), H(), H()] }, { hand: n === 'Paraseed Zombie' ? [n, 'Paraseed'] : [], heroes: [M(H(SU, DC, SM), { hp, sup: n === 'Smug Coin' ? [n] : [] }), H(), H()] }, { phase: 3 });
      ziel(g, /./, ['hero-1-0']); folge(g, arrow ? [[0, n]] : [], ['Paraseed Zombie']); await g.play(0, 'Attack', { hero: 0 }); await g.settle();
      r[n] = [g.hp(1, 0), arrow ? g.ps[1].heroes[0].statuses.poisoned?.stacks : g.ps[1].supportZones[0][0].length, gefragt(g, 'Paraseed Zombie')];
    }
    return r;
  },
  // Nr. 19: Fighting von einem betäubten Hero entfernt: der Bonus geht mit
  stumm: async () => {
    const g = await game({ hand: [], heroes: [{ hp: 400, maxHp: 400, atk: 50, abil: [['Fighting'], ['Toughness', 'Performance']] }, {}, {}] }, { hand: ['Rain of Death'], heroes: [H(DC, DE, MA), H(), H()] }, { phase: 2, start: false });
    await spielstart(g); while (g.gs.activePlayer !== 1) await g.end(); const h = g.ps[0].heroes[0], vor = werte(h).slice(1); await g.run(g.e.addHeroStatus(0, 0, 'stunned', { duration: 3, appliedBy: 1 })); await g.phase(3);
    await g.play(1, 'Rain of Death', { hero: 0 }); await g.settle(); return [vor, werte(h).slice(1), g.ps[0].abilityZones[0].map(z => z.length)];
  },
  // Nr. 20: Quest of the Chosen One × Leafagami Snake: die geschützten Abilities bleiben liegen
  schlange: async () => {
    const g = await game({ hand: ['Quest of the Chosen One'], heroes: [{ name: 'Sparrow, the Buffoon of the Treasure Cave', abil: [x3('Fighting'), ['Toughness']], sup: ['Leafagami Snake'] }, {}, {}] }, {}, { phase: 2, start: false });
    await spielstart(g); const vor = werte(g.ps[0].heroes[0]); g.on(/Quest/, 'yes', { always: true }); await g.play(0, 'Quest of the Chosen One', { hero: 0 }); await g.settle(); const h = g.ps[0].heroes[0];
    return [g.ps[0].abilityZones[0].map(z => z.length), g.ps[0].discardPile.filter(c => /Fighting|Toughness/.test(c)).length, werte(h)[1] === vor[1] && werte(h)[2] === vor[2]];
  },
  // Nr. 21, 22: Gwen's Altar und Shared Blood Tanks lassen geschützte Heroes in Ruhe [HP nach 50 Bleed]
  blut: async () => {
    const r = {};
    for (const A of ["Gwen's Altar", 'Shared Blood Tanks']) for (const s of ['Anti Magic', 'Energy Aura', 'Diver Helmet', '']) {
      const g = await game({ hand: ['Quick Attack', ...(s && s !== 'Diver Helmet' ? [s] : [])], heroes: [{ hp: 400, maxHp: 400, abil: [SU, SM, FI], sup: s === 'Diver Helmet' ? ['', s] : [] }, { hp: 400, maxHp: 400, abil: [FI] }, {}] }, { area: A }, { phase: 3 });
      if (s && s !== 'Diver Helmet') await g.play(0, s, { hero: 0, slot: 0 });
      await g.end(); await g.end(); await g.phase(3); for (const k of [0, 1]) { g.ps[0].heroes[k].hp = 400; g.ps[0].heroes[k].statuses = { bleeding: {} }; }
      ziel(g, /./, ['hero-1-0']); await g.play(0, 'Quick Attack', { hero: A === "Gwen's Altar" ? 0 : 1 }); await g.settle(); r[`${A}/${s || '-'}`] = g.hp(0, 0);
    }
    return r;
  },
  // Nr. 23, 51: Crown of The Emperor gegen eine Area fragt Wowhalla; eine negierte Doom Clock hält die andere nicht an
  krone: async () => {
    const g = await game({ hand: Array(3).fill('Quick Attack'), heroes: [{ sup: ['Crown of The Emperor'] }, {}, {}] }, { area: 'Wowhalla, the Hall of the Cool' }, { phase: 2 }); g.ps[1].coolnessStack = ['Quick Attack', 'Quick Attack'];
    g.on(/Crown/, pt => [pt.validTargets.find(t => /area/i.test(t.id)).id], { kind: 'target' }); folge(g, [[1, 'Wowhalla']]); await g.equip(0, 0, 0); await g.settle(); const r = [g.rest.length, !!g.e.cardInstances.find(c => c.zone === 'area')?.counters._kroneNegiert];
    for (const wer of [0, 1]) {
      const d = await game({ hand: Array(3).fill('Quick Attack'), area: 'Doom Clock', heroes: [{ sup: wer ? [] : ['Crown of The Emperor'] }, {}, {}] }, { hand: Array(3).fill('Quick Attack'), area: 'Doom Clock', heroes: [{ sup: wer ? ['Crown of The Emperor'] : [] }, {}, {}] }, { phase: 2, active: wer });
      d.on(/Crown/, pt => [pt.validTargets.find(t => /area/i.test(t.id)).id], { kind: 'target' }); await d.equip(wer, 0, 0); await d.end(); r.push([0, 1].map(p => d.e.cardInstances.find(c => c.name === 'Doom Clock' && c.owner === p).counters.doom || 0));
    }
    return r;
  },
  // Nr. 25: True Form auf Formikael (keine gedruckten Werte) [vorher, aufgelegt, abgelegt]
  trueForm: async () => {
    const K = 'Kazena, the Storming Rebel', F = 'Formikael, the Mut-Ant King', g = await game({ hand: [F, 'True Form', K], heroes: [{ sup: ["Mut-Ant King's Egg"] }, { abil: [['Magic Arts'], [], []] }, {}] }, {}, { phase: 2, mut: q => { q.e.cardInstances.find(c => /Egg/.test(c.name)).counters.incubationCounter = 4; } });
    await g.run(g.e.performAscension(0, 1, F, 0, {})); const h = g.ps[0].heroes[1], r = [werte(h)]; await g.phase(3); await g.play(0, 'True Form', { hero: 1 }); await g.settle(); r.push(werte(h)); await g.run(g.e.performTrueFormRevert(0, 0, 1)); r.push(werte(h)); return r;
  },
  // Nr. 47, 48: Hydra Blood Arrow zählt für Darge auch bei unsenkbarem Schaden; Stubborn Getaway antwortet auf sie, auch wenn darunter ein eigener Pfeil liegt
  hydra: async () => {
    const g = await game({ hand: ['Attack', 'Hydra Blood Arrow'], gold: 60, heroes: [M(H(FI), { name: 'Bow Sniper Darge', sup: ['Club of Gobbo'] }), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 3 }); g.ps[0].heroes[0].atk = 80;
    ziel(g, /./, ['hero-1-0']); folge(g, [[0, 'Hydra Blood Arrow']]); await g.play(0, 'Attack', { hero: 0 }); await g.settle(); const r = [g.rest.length, 900 - g.hp(1, 0)];
    const q = await game({ hand: ['Attack', 'Angelfeather Arrow', 'Stubborn Getaway'], gold: 60, heroes: [H(FI, DE, MA), H(DC, SU, DE), H()] }, { hand: ['Hydra Blood Arrow'], gold: 60, heroes: [H(DC, SU, DE), H(DC, SU, DE), H()] }, { phase: 3 });
    ziel(q, /./, ['hero-1-0']); folge(q, [[0, 'Angelfeather Arrow'], [1, 'Hydra Blood Arrow'], [0, 'Stubborn Getaway']]); await q.play(0, 'Attack', { hero: 0 }); await q.settle(); return [...r, q.rest.length, 900 - q.hp(1, 0)];
  },
  // Nr. 49: nach Bamboo Shield wird Spectral Armor nicht mehr angeboten
  bambus: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Bamboo Shield', 'Spectral Armor'], gold: 90, heroes: [H(SU, MA, DC), H(SU, MA, DC), H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Bamboo Shield']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); const nach = g.angebote.slice(g.angebote.findIndex(x => x.startsWith('ja:Bamboo Shield')) + 1); return [g.rest.length, g.hp(1, 0), nach.filter(x => /Spectral/.test(x)).length];
  },
  // Nr. 55: eine Bonuskarte verlässt Ferns Spalte, während sie angelegt ist: der Bonus kommt nicht zurück
  fern: async () => {
    const g = await game({ heroes: [{ name: 'Fern, the Liberated Fairy', abil: [['Fighting'], x3('Toughness')] }, {}, {}] }, { hand: ['The Yeeting'], gold: 60, heroes: [H(DC, SM, MA), H(), H()] }, { phase: 2, start: false });
    await spielstart(g); const vor = werte(g.ps[0].heroes[0]); await g.heroFx(0, 0); await g.end(); await g.settle(); g.on(/./, ep => { const t = (ep.validTargets || []).find(x => x.cardName === 'Toughness' && x.owner === 0); return t ? [t.id] : undefined; }, { always: true });
    if (!(await g.play(1, 'The Yeeting', { hero: 0 }))) { await g.phase(3); await g.play(1, 'The Yeeting', { hero: 0 }); } while (g.gs.activePlayer !== 0) await g.end(); await g.heroFx(0, 1); const nach = werte(g.ps[0].heroes[0]);
    return [g.ps[0].abilityZones[0].map(z => z.length), vor[1] - nach[1], vor[2] - nach[2]];
  },
  // Nr. 58, 59: leuchten dürfen nur Hero-Effekte, die der Server auch annimmt (Dajans Gratis-Artifact steht bereit; ein übernommener Hero mit Piggyfied Hero)
  leuchten: async () => {
    const wer = g => g.e.getActiveHeroEffects(0).filter(x => x.canActivate !== false).map(x => x.heroName.split(',')[0]);
    const g = await game({ gold: 40, hand: ['Warhorse'], heroes: [{ name: 'Dajan, Conqueror of the Treasure Cave' }, { name: 'Zwei, the Lucky Thief', abil: [['Luck']] }, {}] }, { heroes: [{ abil: [['Wealth']] }, {}, {}] }, { phase: 2 });
    const r = [wer(g)]; await g.heroFx(0, 0); r.push(wer(g));
    for (const pig of [0, 1]) { const q = await game({ heroes: [{ abil: [['Wealth']] }, {}, {}] }, { heroes: [{ abil: [['Thieving']] }, { name: 'Zwei, the Lucky Thief', abil: [['Luck']], sup: pig ? ['', '', 'Piggyfied Hero'] : [] }, {}] }, { phase: 2 }); await q.run(q.e.actionTakeHeroPermanently(0, 1, 1, { sourceName: 'x', ohneSchutz: true })); r.push(wer(q)); }
    return r;
  },
  // Nr. 53: Night hat Little Lytas Wahl geerbt — „at the beginning of the game" kommt nicht zweimal
  lyta: async () => {
    const r = [];
    for (const geerbt of [false, true]) { const g = await game({ heroes: ['Little Lyta, the Amazon Princess', {}, {}] }, {}, { phase: 2, start: false }); if (geerbt) require('../cards/effects/little-lyta-the-amazon-princess.js').startTeilErben(g.e, { alt: { _lytaZiel: { owner: 1, heroIdx: 2 } }, neu: g.ps[0].heroes[0] }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); r.push([g.prompts.filter(p => /Lyta/.test(p.title)).length, g.ps[0].heroes[0]._lytaZiel.heroIdx]); }
    return r;
  },
  // ── Regelentscheidungen vom 1.1.2027 ──
  // ATK und Zahl der Creatures zählen erst beim Schaden: Racket Arrow nimmt im Pfeilfenster eine Creature vom Brett (Massacre: 80 + 50 statt 100); mit Ancient Tech Infinite Energy Core
  // bringt jeder Pfeil in der Ablage 10 ATK [nicht gespielt, Schaden ohne Pfeil, Schaden mit Golden Arrow samt dessen eigenem Bonus]
  zaehlzeit: async () => {
    const r = {};
    { const g = await game({ hand: ['Massacre', 'Racket Arrow'], gold: 60, heroes: [M(H(FI, SU, DC), { sup: ['Bird'] }), H(), H()] }, { heroes: [M(H(), { sup: ['Bird'] }), H(), H()] }, { phase: 3 });
      ziel(g, /Racket/, ['equip-1-0-0']); ziel(g, /^(?!Racket)/, ['hero-1-1']); folge(g, [[0, 'Racket Arrow']]); await g.play(0, 'Massacre', { hero: 0 }); await g.settle(); r.Massacre = [g.rest.length, 900 - g.hp(1, 1)]; }
    for (const a of ['Attack', 'Critical Strike', 'Rocket Fist']) { const e = []; for (const f of [[], [[0, 'Golden Arrow']]]) {
      const g = await game({ hand: [a, 'Golden Arrow'], gold: 60, heroes: [M(H(FI, SU, DC), { sup: ['Ancient Tech Infinite Energy Core'] }), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 3 });
      await g.settle(); ziel(g, /./, ['hero-1-0']); folge(g, f); await g.play(0, a, { hero: 0 }); await g.settle(); e.push(g.rest.length, 900 - g.hp(1, 0)); } r[a] = e; }
    return r;
  },
  // Besiegt ein Pfeil das Ziel vorher, verpufft die Attack auch bei einem Hero [gefragte Ziele der Attack, HP der anderen]
  verpufft: async () => {
    const g = await game({ hand: ['Attack', 'Golden Arrow'], gold: 60, heroes: [H(FI, SU, DC), M(H(), { sup: ['Archer'] }), H()] }, { heroes: [M(H(), { hp: 30 }), H(), H()] }, { phase: 3 });
    ziel(g, /./, ['hero-1-0']); folge(g, [[0, 'Golden Arrow']], ['Archer']); await g.play(0, 'Attack', { hero: 0 }); await g.settle();
    return [g.rest.length, g.prompts.filter(p => p.kind === 'target' && /^Attack/.test(p.title)).length, g.ps[1].heroes.map(h => h.hp)];
  },
  // Senkungen wirken in der Reihenfolge ihrer Aktivierung: Aquatic Shield, dann Cloud in a Bottle: (150 − 100) / 2 = 25; umgekehrt 0
  wolke: async () => {
    const r = [];
    for (const f of [['Aquatic Shield', 'Cloud in a Bottle'], ['Cloud in a Bottle', 'Aquatic Shield']]) {
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: ['Cloud in a Bottle'], gold: 60, heroes: [M(H(SU, MA, DC), { sur: 'Aquatic Shield' }), H(), H()] }, { phase: 3 });
      ziel(g, /./, ['hero-1-0']); folge(g, f.map(n => [1, n])); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r.push([g.rest.length, 900 - g.hp(1, 0)]);
    }
    return r;
  },
  // Monia Bot: Smug Coin und Elixir of Rage retten sie auch vor umgeleitetem Schaden
  moniaBot: async () => {
    const B = 'Monia Bot, the Foretold Rescuer of Coolness', r = {};
    for (const n of ['Smug Coin', 'Elixir of Rage', '']) {
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: n === 'Elixir of Rage' ? [n] : [], gold: 60, heroes: [H(), M(H(), { name: B, hp: 60, sup: n === 'Smug Coin' ? ['', n] : [] }), H()] }, { phase: 3 });
      ziel(g, /./, ['hero-1-0']); folge(g, [[1, 'Monia Bot'], ...(n === 'Elixir of Rage' ? [[1, n]] : [])]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[n || '-'] = [g.rest.length, g.hp(1, 1), g.hp(1, 0)];
    }
    return r;
  },
  // Night links von Barker holt sein „At the start of your first turn" nach, unter seinem wie unter ihrem eigenen Namen; stand er links, kommt es nicht doppelt
  barker: async () => {
    const N = 'Night, the Herald of Chess', K = 'Barker, the Monster Tamer', r = [];
    for (const [heroes, name] of [[[N, K, {}], true], [[N, K, {}], false], [[K, N, {}], true]]) {
      const g = await game({ deck: Array(6).fill('Bird'), heroes }, {}, { phase: 2, start: false, turn: 1, active: 0 }); await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
      g.on(/Night/, () => name ? { cardName: K } : { cancelled: true }, { kind: 'cardGallery', always: true }); await g.run(g.e.startTurn());
      r.push([g.ps[0].heroes.map(h => (h?.name || '').split(',')[0]).slice(0, 2), g.ps[0].supportZones.map(z => z.flat().filter(c => c === 'Bird').length).slice(0, 2), g.prompts.filter(p => p.kind === 'cardGallery' && /Barker/.test(p.title)).length]);
    }
    return r;
  },
  // Garland of Strength: erst +1, dann senken (Burning Finger 1 + 1 − 2 mit Forbidden Grimoire = 0)
  girlande: async () => {
    const g = await game({ hand: ['Burning Finger', ...Array(7).fill('Bird')], heroes: [M(H(DE), { sup: ['Forbidden Grimoire of a Forgotten Sorceress'] }), M(H(), { sup: ['Garland of Strength'] }), H()] }, {}, { phase: 3 });
    g.ps[0].hand.length = 8; const cd = g.e._getCardDB()['Burning Finger'], L = (heroIdx) => g.e.effectiveCardLevel(cd, 0, { heroIdx, handIdx: 0 });
    return [g.ps[0].hand.length, L(0), L(1), g.e.heroMeetsLevelReq(0, 2, cd, { handIdx: 0 })];
  },
  // Rain of Death löscht auch die Abilities, die Fern in ihrer leeren Spalte zurückgelassen hat [Abilities, max HP und ATK nach der Rückkehr gegenüber vorher]
  fernRegen: async () => {
    const g = await game({ heroes: [{ name: 'Fern, the Liberated Fairy', abil: [['Fighting'], x3('Toughness')] }, {}, {}] }, { hand: ['Rain of Death'], heroes: [H(DC, DE, MA), H(), H()] }, { phase: 2, start: false });
    await spielstart(g); const vor = werte(g.ps[0].heroes[0]); await g.heroFx(0, 0); await g.end(); await g.settle(); await g.phase(3); await g.play(1, 'Rain of Death', { hero: 0 }); await g.settle(); const z = g.ps[0].abilityZones[0].map(q => q.length);
    while (g.gs.activePlayer !== 0) await g.end(); await g.heroFx(0, 1); const nach = werte(g.ps[0].heroes[0]); return [z, vor[1] - nach[1], vor[2] - nach[2]];
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
