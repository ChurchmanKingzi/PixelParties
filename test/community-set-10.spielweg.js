'use strict';
// Hilfsprozess zu `community-set-10.test.js` (kein eigener Test): Rulings vom 23.12.2026 zum Community-Set, „as an additional Action“-Beschwörungen und Karten, die gestohlene
// Heroes nach KONTROLLE zählen müssen — gespielt als kleine Partien (`partie.spielweg.js`). Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), DE = x3('Decay Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting'), SU = x3('Support Magic');
const sup = (g, pi, hi) => g.ps[pi].supportZones[hi].map(z => z.join('+'));
// Dauerhaft gestohlen: P1 führt den Hero 0 von P0, P0 den Hero 2 von P1.
const tausch = async (p0, p1 = {}, o = { phase: 2 }) => {
  const g = await game(p0, p1, o);
  await g.run(g.e.actionTakeHeroPermanently(1, 0, 0, { sourceName: 'Test' })); await g.run(g.e.actionTakeHeroPermanently(0, 1, 2, { sourceName: 'Test' }));
  g.e.sync(); g.prompts.length = 0; return g;
};
const ziele = (g, re) => (g.find(re)[0]?.ids || []).filter(x => /^hero-/.test(x)).sort();
const seiten = (i) => i && [i.owner, i.controller, i.originalOwner];
const fuehrt = (g) => { const h = g.ps[0].heroes[0]; return h.charmedBy ?? h.permaControlBy ?? 0; };   // wer führt P0s Hero 0

const SZENEN = {
  // Cool Birthday Girl Monia an Gigantisaur Brachion: der Schaden kommt durch, der Freeze nicht — und die Frage sagt es.
  brachion: async () => {
    const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { deck: ['Gigantisaur Brachion'], heroes: ['Cool Birthday Girl Monia', { sup: ['Gigantisaur Brachion'] }] }, { phase: 3 });
    g.on(/Icebolt/, 'equip-1-1-0', { p: 0 }); const vor = g.hp(1, 1, 0); await g.play(0, 'Icebolt'); const i = g.inst(1, 1, 0);
    return { schaden: vor - g.hp(1, 1, 0) > 0, frozen: !!i?.counters?.frozen, hinweis: g.prompts.some(p => p.pi === 1 && /damage/i.test(p.msg || '') && /cannot|can't|still/i.test(p.msg || '')) };
  },
  // Negierte Potions zählen für „After you have played your second Potion“ (Nicolas).
  nicolas: async () => {
    const g = await game({ gold: 40, hand: x3('Healing Potion'), heroes: [{ name: 'Nicolas, the Hidden Alchemist' }, { hp: 100 }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [MA] }] }, { phase: 2 });
    let k = 0; g.on(/Master/, () => (++k === 2 ? 'yes' : 'no'), { always: true }); const e = []; for (let i = 0; i < 3; i++) e.push(!!(await g.play(0, 'Healing Potion'))); return e;   // die zweite wird negiert
  },
  // Sorin schränkt nur die Zielwahl ein: Midnight Assault bleibt damit nur an blutenden Zielen.
  sorin: async () => {
    const g = await game({ hand: ['Midnight Assault'], heroes: [{ name: 'Sorin, the Warden of Blood Rock', abil: [FI] }] }, { heroes: [{ hp: 100, sup: ['Bird'] }, { hp: 90, st: { bleeding: { appliedTurn: 4, appliedBy: 0 } } }] }, { phase: 3 });
    await g.play(0, 'Midnight Assault'); return [0, 1].map(h => g.hp(1, h) <= 0);
  },
  // Divine Gift of Forgetting: es mischt der Gegner des Spielers — nur der EIGENE Hatusbal sperrt.
  vergessen: async () => {
    const H = 'Hatusbal, the Leader of Tusca', e = [];
    for (const [a, b] of [[1, 0], [0, 1]]) {
      const g = await game({ hand: ['Divine Gift of Forgetting'], heroes: [{ abil: [DE] }, a ? H : {}] }, { heroes: [{ abil: [MA, ['Wisdom']] }, b ? H : {}] }, { phase: 3 });
      e.push(!!(await g.play(0, 'Divine Gift of Forgetting')), g.ps[1].abilityZones[0][1].length);
    }
    return e;
  },
  // Mecha Pilot Heinz: die gewonnenen HP bleiben, solange er negiert ist; neue kommen erst danach dazu.
  heinz: async () => {
    const g = await game({ hand: ['Cute Wings', 'Cute Crown'], gold: 50, heroes: ['Future Tech Mecha Pilot Heinz'] }, {}, { phase: 2 }), e = [], h = () => e.push(g.ps[0].heroes[0].maxHp);
    await g.play(0, 'Cute Wings'); h(); await g.run(g.e.addHeroStatus(0, 0, 'negated', { duration: 2, appliedBy: 1 })); await g.settle(); h(); await g.play(0, 'Cute Crown', { slot: 1 }); h(); return e;
  },
  // Treasure Theft: ein Hero, der ausdrücklich als Equip zählt (Initiation Ritual), ist stehlbar.
  diebstahl: async () => {
    const g = await game({ gold: 40, hand: ['Initiation Ritual'], heroes: [{ abil: [SU, SM] }, { name: 'Luna, the Flame Fairy', hp: 0 }] }, { gold: 40, hand: ['Treasure Theft'], heroes: [{ abil: [DE, x3('Charme'), FI] }] }, { phase: 2 });
    g.on(/Initiation|Ritual/, 'hero-0-0'); await g.play(0, 'Initiation Ritual', { ids: ['hero-0-1'] }); await g.end(); await g.phase(3); await g.play(1, 'Treasure Theft', { hero: 0 });
    return { opfer: sup(g, 0, 0).includes('Luna, the Flame Fairy'), dieb: g.sup(1).flat().includes('Luna, the Flame Fairy') };
  },
  // „summon … as an additional Action“: das Angebot meldet eine Zusatzaktion und entfällt, wenn Zusatzaktionen gesperrt sind.
  zusatz: async () => {
    const F = (a, b = MA) => [SM, a, b], e = {};
    const S = {
      'Old Couple': async (L) => { const g = await game({ hand: ['Old Couple', 'Bird'], deck: ['Archer', 'Baby Spider'], heroes: [{ abil: F(SU) }] }, {}, { phase: 3 }); L(g); await g.play(0, 'Bird', { slot: 0 }); },
      'Chaorc Rider Warg': async (L) => { const g = await game({ hand: ['Chaorc Rider Warg'], heroes: [{ abil: F(DE), sup: ['Bird'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); L(g); g.on(/Fireball/, 'equip-0-0-0'); await g.play(1, 'Fireball'); },
      'Enhanced Guard Dog': async (L) => { const g = await game({ hand: ['Enhanced Guard Dog'], heroes: [{ abil: F(DE), sup: ['Shield of Life'] }] }, { gold: 20, hand: ['Fire Bomb'] }, { active: 1, phase: 2 }); L(g); g.on(/Fire Bomb/, 'equip-0-0-0-Shield of Life'); await g.play(1, 'Fire Bomb'); },
      'Chaorc Corpse Cannibal': async (L) => { const g = await game({ hand: ['Chaorc Corpse Cannibal', 'Sacrifice to Divinity'], deck: ['Divinity'], heroes: [{ abil: [['Summoning Magic'], MA], sup: ['Bird'] }] }, {}, { phase: 3 }); L(g); await g.play(0, 'Sacrifice to Divinity'); },
      'Ethan, the Prodigy': async (L) => { const g = await game({ hand: ['Hymn of Rebirth', 'Quick Attack', 'Quick Attack', 'Quick Attack', 'Quick Attack', 'Ethan, the Prodigy'], heroes: [{ abil: [SM, MA, x3('Wisdom')] }, { hp: 0 }] }, {}, { phase: 3 }); L(g); await g.play(0, 'Hymn of Rebirth'); },
    };
    for (const [k, f] of Object.entries(S)) {
      const n = k === 'Old Couple' ? 'Archer' : k; e[k] = [];   // Old Couple holt den Archer aus dem Deck
      for (const zu of [false, true]) {
        let g; const z = [];
        await f((x) => { g = x; const o = g.e.runHooks.bind(g.e); g.e.runHooks = (h, c) => { if (h === 'onAnyActionResolved' && c.isAdditional && c.cardName === n) z.push(1); return o(h, c); }; if (zu) g.e.zusatzaktionGesperrt = () => true; });
        e[k].push(z.length, g.sup(0).flat().includes(n));
      }
    }
    return e;
  },
  // ── Gestohlene Heroes ────────────────────────────────────────────────
  // „a Hero/target your opponent controls“: der eigene, gestohlene Hero ist dabei, der selbst übernommene nicht.
  gegnerziele: async () => {
    const e = {}, H = [{}, { abil: [DM, MA, DE] }], K = { phase: 3 };
    { const g = await tausch({ heroes: [{}, { sup: ['Cavalry'] }] }); await g.creature(0, 1, 0); e.Cavalry = ziele(g, /^Cavalry/); }
    { const g = await tausch({ hand: ['Ricochet'], heroes: [{}, { abil: [FI] }] }, {}, K); await g.play(0, 'Ricochet', { hero: 1 }); e.Ricochet = ziele(g, /^Ricochet/); }
    { const g = await tausch({ hand: ['Teleportation Powder'] }); await g.play(0, 'Teleportation Powder'); e['Teleportation Powder'] = ziele(g, /^Teleportation/); }
    { const g = await tausch({ hand: ['Overheal Shock'], heroes: [{}, { abil: [DE, SU] }] }, {}, K); g.on(/Overheal/, 'hero-0-0'); await g.play(0, 'Overheal Shock', { hero: 1 }); e['Overheal Shock'] = ziele(g, /^Overheal/); }
    { const g = await tausch({ hand: ["The Master's Orders"], heroes: H }, {}, K); g.on(/Master/, 'hero-0-0', { always: true }); await g.play(0, "The Master's Orders", { hero: 1 }); e["The Master's Orders"] = ziele(g, /Master/); }
    return e;
  },
  // Zeitweise Übernahme des eigenen, gestohlenen Heroes: zurück für diesen Zug, danach wieder beim Dieb.
  rueckleihe: async () => {
    const e = {};
    { const g = await tausch({ hand: ['Golden Apple'] }); g.on(/Golden Apple/, 'hero-0-0'); await g.play(0, 'Golden Apple'); const a = fuehrt(g); await g.end(); e['Golden Apple'] = [a, fuehrt(g)]; }
    { const g = await tausch({ heroes: [{}, { abil: [x3('Charme')] }] }); g.on(/Charme/, 'hero-0-0', { kind: 'target' }); await g.freeAbility(0, 1, 0); const a = fuehrt(g); await g.end(); e.Charme = [a, fuehrt(g)]; }
    return e;
  },
  // Kreaturen in der Spalte des gestohlenen Heroes gehören dem, der ihn führt.
  platziert: async () => {
    const e = {}, inst = (g, n) => seiten(g.e.cardInstances.filter(c => c.zone === 'support' && c.name === n && c.heroIdx === 0).pop());
    { const g = await tausch({ hand: ['Boulder in a Bottle'] }); g.on(/Boulder/, 'hero-0-0'); await g.play(0, 'Boulder in a Bottle'); e.Boulder = inst(g, 'Boulder in a Bottle'); }
    { const g = await tausch({ heroes: [{}, { sup: ['Mummy Token'] }] }); g.on(/Mummy/, 'hero-0-0'); await g.heroFx(0, 1); e.Mummy = inst(g, 'Mummy Token')?.slice(0, 2); }
    { const g = await tausch({ hand: ['Powder Keg'], gold: 40 }); await g.play(0, 'Powder Keg', { hero: 0, targetOwner: 0 }); e.Keg = inst(g, 'Powder Keg'); }
    return e;
  },
  // Future Tech Control Device: an den eigenen, gestohlenen Hero (jeden Zug zurückholen), nie an einen selbst übernommenen.
  control: async () => {
    const N = 'Future Tech Control Device', g = await tausch({ hand: [N, N], gold: 50, discard: [N] });
    const fremd = !!(await g.play(0, N, { hero: 2, targetOwner: 1 })), eigen = !!(await g.play(0, N, { hero: 0, targetOwner: 0 })), l = (g.state[0].activatableEquips || []).filter(x => x.canActivate).map(x => [x.owner, x.heroIdx]);
    await g.equip(0, 0, 0, { heroOwner: 0 }); const a = fuehrt(g); await g.end(); return { fremd, eigen, l, fuehrt: [a, fuehrt(g)], unterhalt: g.ps[0].deletedPile.length };
  },
  // Slippery Fridge und Fern über die Brettseiten hinweg.
  umhaengen: async () => {
    const g = await tausch({ hand: ['Slippery Fridge'], heroes: [{}, { sup: ['Cute Wings'] }] }, { heroes: [{ sup: ['Legendary Sword of a Barbarian King'] }] });
    g.on(/Fridge$|Fridge \|/, ['equip-0-1-0', 'equip-1-0-0']); g.on(/Move Cute/, 'hero-1-2'); g.on(/Move Leg/, 'hero-0-0'); await g.play(0, 'Slippery Fridge');
    const f = await tausch({ heroes: [{}, 'Fern, the Liberated Fairy', { hp: 0 }] }); f.on(/Fern/, 'hero-1-2'); await f.heroFx(0, 1); const an = sup(f, 1, 2)[0]; await f.end(); await f.end(); await f.heroFx(0, 2, { charmedOwner: 1 });
    return { fridge: [sup(g, 1, 2)[0], sup(g, 0, 0)[0]], fern: [an, sup(f, 1, 2)[0], f.ps[0].heroes[1].name] };
  },
  // Divine Gift of Skill: bis zu 4 zusätzliche Abilities auch an einen übernommenen Hero.
  gabe: async () => {
    const A = ['Fighting', 'Fighting', 'Fighting', 'Magic Arts', 'Wisdom', 'Wisdom'], g = await tausch({ hand: ['Divine Gift of Skill', ...A], heroes: [{}, { abil: [['Magic Arts']] }] }, {}, { phase: 3 });
    g.on(/Skill/, 'hero-1-2'); await g.play(0, 'Divine Gift of Skill', { hero: 1 }); const e = []; for (const a of A) e.push(!!(await g.play(0, a, { hero: 2, heroOwner: 1, charmedOwner: 1 }))); return e;
  },
  // „the opponent's Hero in the same position“: führe ich ihn selbst, steht mir dort kein Gegner gegenüber.
  gegenueber: async () => {
    const e = [];
    for (const b of [0, 1]) {
      const g = await game({ heroes: [{ sup: ['Slippery Whoolmoth'] }] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 }); if (b) await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'Test' }));
      await g.end(); await g.end(); e.push(g.hp(1, 0));
    }
    return e;
  },
  // Pollution Tokens: die Zonen eines dauerhaft abgegebenen Heroes sind keine „your free Support Zones“.
  verschmutzung: async () => { const g = await tausch({ hand: ["Medusa's Curse"], heroes: [{}, { abil: [DE] }] }, {}, { phase: 3 }); await g.play(0, "Medusa's Curse", { hero: 1 }); return [sup(g, 0, 0).filter(Boolean).length, g.sup(0).flat().filter(x => x === 'Pollution Token').length, !!g.ps[0].heroes[0].statuses.stunned]; },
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
