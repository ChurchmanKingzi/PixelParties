'use strict';
// Hilfsprozess zu `around-world-1-4.test.js` (kein eigener Test): leichte Fehler aus „Around the World 1" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts');
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const opfer = async (g, seite, hero, slot) => { await g.run(g.e.opfereKreatur(g.inst(seite, hero, slot), { name: 'x', owner: seite, heroIdx: 0 }, {})); await g.settle(); };
const ziele = (g, re) => g.prompts.filter(p => p.kind === 'target' && re.test(p.title || '')).map(p => [...p.ids].sort());
const slots = (g, pi) => (g.state[pi].bakhmSurpriseSlots || []).length;
const KOK = { heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }], area: 'Board of Kings' };

const SZENEN = {
  // ── Surprises ──
  vermin: async () => {
    const V = 'Afflicted Vermin';
    const g = await game({ heroes: [{ sur: V, abil: [SM], sup: ['Bird'] }, { sur: V, abil: [SM] }] }, { hand: ['Bird'], heroes: [{ abil: [SM] }] }, { active: 1, phase: 3, def: 'no' });
    g.on(/Activate Afflicted Vermin on Gon/, 'yes'); await g.play(1, 'Bird');
    return g.find(/Activate Afflicted Vermin/).map(p => p.msg.replace(/!.*/, ''));
  },
  bakhmStill: async () => {
    const r = [];
    for (const st of [null, 'negated']) {
      const g = await game({ heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SM], sup: ['Afflicted Vermin'], st: st ? { [st]: { appliedTurn: 5, duration: 3 } } : {} }] }, {});
      await g.settle(); await g.creature(0, 0, 0); r.push([g.e.cardInstances.filter(c => c.name === 'Afflicted Vermin').map(c => c.zone + (c.faceDown ? ' verdeckt' : '')), slots(g, 0) > 0]);
    }
    return r;
  },
  bakhmGeklaut: async () => {
    const g = await game({ hand: ['Afflicted Vermin'], heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SM] }] }, {}); await g.settle();
    const vor = slots(g, 0); await klau(g, 1, 0, 0); return [vor > 0, slots(g, 0)];
  },
  bounce: async () => {
    const g = await game({ hand: ['Cannon Tower'] }, { heroes: [{ sur: 'Bounce Trap', abil: [DE] }, { abil: [SM] }] }, { phase: 3 });
    await klau(g, 0, 1, 1); await g.play(0, 'Cannon Tower', { hero: 1, slot: 0, heroOwner: 1, charmedOwner: 1 });
    return [zahl(g, /Bounce Trap/) > 0, g.ps[0].hand.includes('Cannon Tower'), g.ps[1].discardPile];
  },
  cactus: async () => {
    const g = await game({}, { heroes: [{ sup: ['Bird'], sur: 'Cactus Creature' }] });
    const i = g.inst(1, 0, 0), texte = [];
    for (const von of [1, 0]) texte.push(g.e._statusQuellText('Snowstorm Mischief', { appliedBy: von }, g.e.kontrolleurVon(i)));
    return texte;
  },
  voegel: async () => {
    const lauf = async (hero) => {
      const g = await game({ heroes: [{ abil: [SM], sur: 'Man-Eater Birds', sup: hero === 0 ? ['3-Headed Giant'] : [] }, { sup: hero === 1 ? ['3-Headed Giant'] : [] }] }, {}, { phase: 2 });
      g.on(/3-Headed/, 'hero-0-0'); await g.creature(0, hero, 0); return zahl(g, /Man-Eater Birds/);
    };
    return [await lauf(0), await lauf(1)];
  },

  // ── Zonen ──
  helmFass: async () => {
    const g = await game({ hand: ['Barrel Home'], heroes: [{ abil: [DE, DM, SM], sup: ['Diver Helmet', 'Bird', 'Bird'] }] }, {}, { phase: 3 });
    await g.play(0, 'Barrel Home'); const vor = g.ps[0].supportZones[0].map(z => z[0] || '');
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: 0 }, g.inst(0, 0, 0))); await g.settle();
    return [vor, g.ps[0].supportZones[0].map(z => z[0] || '')];
  },
  helmGiga: async () => {
    const g = await game({ hand: ['Diver Helmet', 'Bird'], area: 'Gigalopolis, the Mega-City', heroes: [{ sup: ['', 'Bird', 'Bird'], abil: [SM] }] }, {}, { phase: 2 });
    await g.phase(3); await g.play(0, 'Bird', { hero: 0, slot: 3 }); await g.play(0, 'Diver Helmet', { hero: 0, slot: 0 });
    return [...new Set(g.prompts.filter(p => /more cards in its Support Zones/.test(p.msg || '')).map(p => p.title))];
  },

  // ── Preise, Limits, Spielbarkeit ──
  netz: async () => {
    const r = [];
    for (const stufe of [0, 1]) {
      const g = await game({ hand: ['Capture Net'], gold: 40 }, { heroes: [{ sup: ['Slimy Slime'] }] }, { phase: 2 });
      if (stufe) g.inst(1, 0, 0).counters.level = stufe;
      const gold = g.ps[0].gold; g.on(/Capture Net/, 'equip-1-0-0'); await g.play(0, 'Capture Net'); r.push(gold - g.ps[0].gold);
    }
    return r;
  },
  pseudoniaFern: async () => {
    const kosten = async (gewonnen) => {
      const g = await game({ hand: ['Phalanx Pike'], gold: 30, heroes: [{}, { name: 'Pseudonia, the Skill Devourer' }] }, {}, { phase: 2 });
      if (gewonnen) g.ps[0].heroes[1].gainedEffectNames = ['Fern, the Ship Slave'];
      await g.settle(); const gold = g.ps[0].gold; await g.play(0, 'Phalanx Pike', { hero: 1, slot: 0 }); return gold - g.ps[0].gold;
    };
    return [await kosten(false), await kosten(true)];
  },
  adler: async () => {
    const E = 'Swift Eagle Warrior', r = [];
    for (const off of ['yes', 'no']) {
      const g = await game({ hand: [E, E], area: 'Doom Clock', heroes: [{ abil: [SM] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE, SM] }] }, { phase: 2 });
      const uhr = g.e.cardInstances.find(c => c.zone === 'area'); uhr.counters.doom = 3; await g.settle();
      g.on(/Off Duty/, off, { p: 1, always: true }); g.on(/Off Duty/, null, { p: 0 }); await g.play(0, E, { hero: 0, slot: 0 }); r.push([uhr.counters.doom, !!g.inst(0, 0, 0), await g.play(0, E, { hero: 0, slot: 1 })]);
    }
    return r;
  },
  masse: async () => {
    const M = 'Mass Multiplication';
    const g = await game({ hand: [M, M], deck: [M], heroes: [{ abil: [DE, MA] }] }, {}, { phase: 3 }); await g.settle();
    const zeigt = (g.state[0].heroPlayableCards?.own?.[0] || []).includes(M); await g.play(0, M);
    const k = g.prompts.find(p => p.kind === 'cardGallery' && p.title === M); return [zeigt, (k?.ep?.cards || []).map(c => c.name)];
  },
  hilfe: async () => {
    const K = 'You! Help!';
    const g = await game({ hand: [K, K], heroes: [{ abil: [KF] }, {}, null] }, {}, { phase: 2 }); await g.settle();
    const kann = () => (g.state[0].heroPlayableCards?.own?.[0] || []).includes(K), vor = kann(); await g.play(0, K, { hero: 0 }); return [vor, kann()];
  },
  gesperrteHand: async () => {
    const g = await game({ hand: ['Pressed Skill'], deck: ['Alchemy'], potions: [] }, {}, { phase: 2 });
    g.ps[0].handLocked = true; g.on(/Pressed Skill/, { heroIdx: 0, zoneSlot: 0 }, { kind: 'abilityAttachTarget' }); await g.settle();
    return [(g.state[0].players?.[0]?.handLockBlockedCards || []).includes('Pressed Skill'), !!await g.play(0, 'Pressed Skill'), g.ps[0].abilityZones.flat(2)];
  },
  goldsperre: async () => {
    const r = [];
    for (const name of ['Güldefaber, the King of Dwarfs', 'Teocuilatl, the Embodiment of Gods']) for (const ari of [true, false]) {
      const g = await game({ heroes: [{ name, abil: [SM] }, { sup: ['Bird'] }] }, { heroes: [{ sup: ari ? ['Tuscan Aristocrat'] : ['Bird'] }] }, { phase: name[0] === 'G' ? 3 : 2 });
      await g.settle(); r.push([(g.state[0].activeHeroEffects || []).some(h => h.heroIdx === 0), !!await g.heroFx(0, 0), g.ps[0].gold > 24]);
    }
    return r;
  },
  schreiber: async () => {
    const r = [];
    for (const p1 of [KOK, {}]) {
      const g = await game({ discard: ['Soul Shard Ib'], heroes: ['Thep, the Court Scribe', { abil: [['Necromancy'], SM] }] }, p1, { phase: 2 }); await g.settle();
      r.push([!!await g.heroFx(0, 0), !!(g.state[0].freeActivatableAbilities || []).find(a => a.abilityName === 'Necromancy')?.canActivate]);
    }
    return r;
  },
  affe: async () => {
    const r = [];
    for (const katze of [true, false]) {
      const g = await game({ hand: katze ? ['Grinning Cat'] : [], discard: ['Resilient Monkee'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 });
      await g.run(g.e.actionGainGold(0, 5, { source: 'x' })); await g.settle(); r.push([zahl(g, /Resilient Monkee/), g.ps[0].discardPile.includes('Resilient Monkee')]);
    }
    return r;
  },

  // ── Je Hero einmal ──
  lernen: async () => {
    const h = { abil: [x3('Learning'), DM] };
    const g = await game({ hand: ['Icebolt', 'Fireball', 'Icebolt', 'Fireball'], heroes: [h] }, { heroes: [h] }, { phase: 3 });
    await klau(g, 0, 1, 0); g.ps[0]._bonusMainActions = 1; g.on(/Learning/, { cancelled: true }, { always: true }); g.on(/Icebolt/, 'hero-1-1', { always: true });
    await g.play(0, 'Icebolt', { hero: 0, charmedOwner: 1 }); await g.play(0, 'Icebolt', { hero: 0 }); return zahl(g, /^Learning/);
  },
  mumie: async () => {
    const h = { name: 'Elana, the Rocky Rebel', sup: ['Mummy Token'] };
    const g = await game({ heroes: [h] }, { heroes: [h] }, { active: 1 }); await klau(g, 1, 0, 0);
    g.on(/Mummy Token/, 'hero-0-1'); const a = await g.heroFx(1, 0); g.on(/Mummy Token/, 'hero-0-2'); const b = await g.heroFx(1, 0, { charmedOwner: 0 });
    g.on(/Mummy Token/, 'hero-0-2'); return [!!a, !!b, !!await g.heroFx(1, 0)];
  },

  // ── Verpufft, negiert ──
  bucket: async () => {
    const g = await game({ heroes: [{ sup: ['Excavator Bucket'] }] }, { area: 'Dark Ocean' }, { phase: 2, first: true });
    await g.equip(0, 0, 0); const benutzt = g.inst(0, 0, 0)?.counters.excavatorUsedTurn; await g.end(); return [benutzt, !!g.inst(0, 0, 0)];
  },
  vergessen: async () => {
    const r = [];
    for (const segen of [['Blessing of the Sun'], []]) {
      const g = await game({ hand: ['Memory Wipe'], heroes: [{ abil: [MA, DE] }] }, { hand: segen, heroes: [{ abil: [['Fighting', 'Fighting'], x3('Support Magic')] }] }, { phase: 3 });
      g.on(/Memory Wipe/, 'hero-1-0', { p: 0 }); await g.play(0, 'Memory Wipe'); r.push([g.prompts.filter(p => p.pi === 1 && p.title === 'Memory Wipe').length, g.ps[1].abilityZones[0].flat().length]);
    }
    return r;
  },
  stein: async () => {
    const g = await game({ hand: ['Deepsea Stein'], discard: ['Bird', 'Cute Bird', 'Fireball', 'Loyal Beagle', 'Slimy Slime', 'Icy Slime', 'Rocky Slime'], heroes: [{ abil: [SM], sup: ['Deepsea Skeleton'] }] }, { hand: ['No Retreat!'], heroes: [{ abil: [DE] }] }, { phase: 2 });
    g.on(/No Retreat!/, 'yes'); await g.play(0, 'Deepsea Stein', { hero: 0, slot: 0 });
    return [zahl(g, /No Retreat!/) > 0, g.ps[0].hand.includes('Deepsea Stein'), g.ps[0].discardPile.includes('Deepsea Stein'), g.ps[0].hand.includes('Deepsea Skeleton')];
  },
  kopfAb: async () => {
    const K = 'Off with His Head!';
    const g = await game({ hand: [K, 'Bird'], heroes: [{ abil: [KF, MA, SM] }, {}, null] }, {}, { phase: 3, first: true });
    await g.play(0, K); return [g.gs.activePlayer, g.ps[0].discardPile.includes(K)];
  },

  // ── Kampf und Schaden ──
  quisto: async () => {
    const g = await game({ hand: ['Whirlwind Strike'], gold: 40, heroes: [{ name: 'Don Quisto, the Gold Seeker', abil: [KF] }] }, {}, { phase: 3 });
    g.on(/Whirlwind Strike/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Whirlwind Strike'); return [zahl(g, /Don Quisto/), g.hp(1, 1)];
  },
  katze: async () => {
    const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { heroes: [{ sup: ['3-Headed Giant'] }, { sup: ['Mean Cute Cat'] }] }, { phase: 3 });
    delete g.inst(1, 0, 0).counters.currentHp; g.on(/Quick/, 'hero-1-0'); await g.play(0, 'Quick Attack');
    const p = g.find(/Mean Cute Cat/)[0]; return [/\(150 HP\)/.test(p?.msg || ''), /defeated/.test(p?.msg || '')];
  },
  rat: async () => {
    const g = await game({ heroes: [{ sup: ['Minocrete War Counselor'] }] }, {}, { phase: 2 }); await g.settle();
    const kann = () => (g.state[0].activatableCreatures || []).some(c => c.heroIdx === 0 && c.zoneSlot === 0 && c.canActivate !== false), vor = kann();
    await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[1], 50, 'other')); await g.settle(); const danach = kann();
    await g.creature(0, 0, 0); return [vor, danach, ziele(g, /Minocrete/)];
  },
  siren: async () => {
    const S = 'Deepsea Siren';
    const g = await game({ hand: [S, S], heroes: [{ abil: [SM] }] }, {}, { phase: 3 });
    g.on(/Deepsea Siren/, 'hero-1-1'); await g.play(0, S, { slot: 0 }); const a = g.inst(0, 0, 0);
    await g.end(); await g.end(); await g.phase(3); g.on(/Deepsea Siren/, 'equip-0-0-0'); await g.play(0, S, { slot: 1 });
    const b = g.inst(0, 0, 1); await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, b, 30, 'other')); await g.settle();
    return [b.counters.currentHp, a.counters.currentHp, g.hp(1, 1)];
  },

  // ── Opfer ──
  dolch: async () => {
    const D = 'Sacrificial Dagger', G = "Skullmael's Greatsword";
    const g = await game({ discard: ['Slimy Slime'], heroes: [{ atk: 60, abil: [SM], sup: [D, G, 'Bird'] }] }, { heroes: [{}, { hp: 30 }] }, { phase: 2 });
    g.on(/Sacrificial Dagger/, 'hero-1-1', { kind: 'target' }); await opfer(g, 0, 0, 2);
    return [zahl(g, /^Skullmael/), g.sup(0)[0][2]];
  },
  dolchGerettet: async () => {
    const g = await game({ hand: ['Barrier of Undying'], heroes: [{ sup: ['Sacrificial Dagger', 'Bird'], abil: [DM, MA, DE] }] }, {}, { phase: 2 });
    g.on(/Barrier of Undying/, 'yes'); await opfer(g, 0, 0, 1);
    const lebt = !!g.inst(0, 0, 1); return [lebt, zahl(g, /^Sacrificial Dagger/) === (lebt ? 0 : 1), (g.e._nachOpferListe || []).length];
  },
  ei: async () => {
    const g = await game({ rawDeck: Array(9).fill('Bird'), heroes: [{ sup: ['The Egg of God'] }] }, {}, { phase: 2, active: 1 });
    await klau(g, 1, 0, 0); await g.end(); return g.sup(0)[0][0];
  },

  // ── Soul Shards ──
  ib: async () => {
    const r = [];
    for (const a of ['yes', 'no']) {
      const g = await game({ discard: ['Soul Shard Ib', 'Bird'], heroes: [{ hp: 100, abil: [['Necromancy'], SM] }] }, {}, { phase: 2 });
      g.on(/Necromancy/, 'Soul Shard Ib'); g.on(/Soul Shard Ib/, a, { kind: 'confirm' }); await g.freeAbility(0, 0, 0);
      r.push([g.prompts.filter(p => p.title === 'Soul Shard Ib' && p.kind === 'confirm').length, g.ps[0].heroes.some((h, i) => i === 0 && h.hp > 100)]);
    }
    return r;
  },
  sahKhet: async () => {
    const g = await game({ discard: ['Soul Shard Sah', 'Soul Shard Khet', 'Soul Shard Ka'], heroes: [{ abil: [x3('Necromancy'), SM] }] }, {}, { phase: 2 });
    g.on(/Necromancy/, 'Soul Shard Sah'); g.on(/Soul Shard Sah/, ['Soul Shard Khet']); await g.freeAbility(0, 0, 0);
    const k = g.prompts.find(p => p.title === 'Soul Shard Khet' && p.kind === 'cardGallery'); return (k?.ep?.cards || []).map(c => c.name).sort();
  },

  // ── Kontrolle, Formen, Dauer ──
  rettung: async () => {
    const g = await game({ hand: ['Rescue Mission', 'Very Special Prisoner'], deck: ['Divinity'], heroes: [{ abil: [KF, MA, ['Divinity']] }] }, {}, { phase: 3 });
    const i = g.put(0, 0, 0, 'Bird'); await g.run(g.e.actionStealCreature(1, i, { sourceName: 'x', permanent: true })); await g.settle(); const vor = g.e.kontrolleurVon(i);
    g.on(/Rescue Mission/, { confirmed: true }, { kind: 'zonePick' }); await g.play(0, 'Rescue Mission'); return [vor, g.e.kontrolleurVon(i), zahl(g, /^Very Special Prisoner \| A target was taken/)];
  },
  form: async () => {
    const K = 'Kazena, the Storming Rebel', r = [];
    const g = await game({ hand: ['True Form', K], heroes: [{ abil: [MA] }] }, {}, { phase: 2 });
    g.on(/True Form/, (p) => ({ handIndex: g.ps[0].hand.indexOf(K), cardName: K })); await g.play(0, 'True Form'); await g.settle();
    for (const ph of [2, 3]) { if (ph === 3) await g.phase(3); r.push((g.state[0].activeHeroEffects || []).filter(h => h.heroIdx === 0).map(h => h.effectName).sort()); }
    const n = g.prompts.length; await g.heroFx(0, 0); return [...r, g.prompts.slice(n).filter(p => p.kind === 'optionPicker').length, g.ps[0].heroes[0].name === K];
  },
  fuchs: async () => {
    const H = 'Hulijing, the Foxdemon', r = [];
    const g = await game({ hand: ['True Form', H, 'Bird'], heroes: [{ abil: [MA] }] }, {}, { phase: 2 });
    g.on(/True Form/, () => ({ handIndex: g.ps[0].hand.indexOf(H), cardName: H })); await g.play(0, 'True Form'); g.on(/Hero Effect/, 'effect-0'); await g.heroFx(0, 0); r.push(g.ps[0].heroes[0].maxHp);
    await g.heroFx(0, 0); r.push([g.ps[0].heroes[0].name === H, g.ps[0].heroes[0].maxHp, g.ps[0].heroes[0].hp]); return r;
  },
  zuschauer: async () => {
    const U = 'Unwanted Audience', r = [];
    for (const weg of [false, true]) {
      const g = await game({ hand: [U], heroes: [{ abil: [DE, MA] }] }, { hand: ['Cannon Tower'], heroes: [{ abil: [SM], sup: ['Cannon Tower'] }] }, { phase: 4 });
      await g.end(); const lag = g.ps[0].discardPile.includes(U);
      if (weg) { await g.run(g.e.takeFromPile(g.ps[0], 'discard', U, { source: 'x', last: true })); const i = g.e.cardInstances.find(c => c.name === U); if (i) g.e._untrackCard(i.id); g.ps[0].deletedPile.push(U); }
      await g.phase(3); await g.play(1, 'Cannon Tower', { hero: 0, slot: 1 }); const s = (k) => !!g.inst(1, 0, k)?.counters.unwantedAudienceLocked || JSON.stringify(g.inst(1, 0, k)?.counters || {});
      r.push([lag, s(0) === s(1)]);
    }
    return r;
  },
  kristall: async () => {
    const g = await game({ hand: ['Weakening Crystal'], heroes: [{}, { hp: 0 }] }, {}, { phase: 2 }); await g.settle();
    await g.run(g.e.actionReviveHero(0, 1, 100, { source: 'x' })); await g.settle(); return [!!g.ps[0].heroes[0].statuses?.negated, !!g.ps[0].heroes[1].statuses?.negated, g.ps[0].heroes[1].hp > 0];
  },
  riss: async () => {
    const P = 'Pyramid of Schemers';
    const g = await game({ hand: ['Reality Crack', P], heroes: [{ abil: [MA, DE, DM] }] }, {}, { phase: 2 });
    g.on(/Reality Crack/, P); g.on(/Pyramid of Schemers/, '3'); const gold = g.ps[0].gold; await g.play(0, 'Reality Crack');
    return [zahl(g, /^Pyramid of Schemers/), gold - g.ps[0].gold, g.gs.areaZones[0]];
  },
  untod: async () => {
    const g = await game({ hand: ['Dark Gear', 'Barrier of Undying'], gold: 40, heroes: [{ abil: [DM, MA, DE] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM], sup: ['Bird'] }] }, { phase: 2 });
    g.on(/^Dark Gear$/, 'equip-1-0-0'); g.on(/Placement/, { heroIdx: 0, slotIdx: 0 }); await g.play(0, 'Dark Gear'); await g.end(); await g.phase(3);
    g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target', p: 1 }); g.on(/Barrier of Undying/, 'yes'); await g.play(1, 'Fireball');
    const r = [g.gs.turn]; for (let k = 0; k < 4 && g.sup(0)[0][0]; k++) { r.push(g.gs.turn); await g.end(); } return [r[r.length - 1] - r[0], g.ps[1].deletedPile];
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
