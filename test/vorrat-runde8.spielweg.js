'use strict';
// Hilfsprozess zu `vorrat-runde8.test.js` (kein eigener Test): Crestinas Vorrat gegen die Hand, Luck und Liquid Luck (Testrunde 8, 2.1.2027).
const { game, out, errs, H } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const DB = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
const CR = 'True Fairy Crestina, the Primordial Goddess', Z = (o = {}) => ({ hp: 900, maxHp: 900, ...o });
/** Karten in den Vorrat von Spieler 0 legen (für `after`). */
const lege = (g, karten) => { g.ps[0].creationZone = [...karten]; karten.forEach((n, i) => g.e._trackCard(n, 0, 'creationZone', -1, i)); g.c0 = g.count(); };
/** Karte `n` von der Hand (v = 0) oder aus dem Vorrat (v = 1) ausspielen. */
const spiel = (g, n, v, o = {}) => g.play(0, n, { hero: 0, slot: 0, ...o, handIndex: (v ? g.ps[0].creationZone : g.ps[0].hand).indexOf(n), ...(v ? { fromCreation: true } : {}) });
const wo = (g, n) => { const ps = g.ps[0]; return ps.creationZone.includes(n) ? 'Vorrat' : ps.hand.includes(n) ? 'Hand' : ps.heroes.some(h => h.name === n) ? 'Hero' : g.ps.some(p => p.supportZones.flat(2).includes(n)) ? 'Zone' : ps.heroes.some(h => h.heldKreatur?.name === n) ? 'auf dem Hero' : '?'; };

const SZENEN = {
  // Nr. 57: eine ungesenkte Kopie erbt den Rabatt der gesenkten nicht [der Client zeigt sie spielbar, gespielt] je Kopie, erst die Hand
  stufeJeKopie: async () => {
    const r = {};
    for (const n of ['Explosion', 'Haressassin']) for (const [lage, hand, vorrat, senke] of [['Hand gesenkt', [n], [n], g => { (g.ps[0]._handLevelOffsets ||= {})[0] = -1; }], ['Vorrat gesenkt', [n], [n], g => { g.e._findHandInstanceAt(0, 0, true).counters._vorratStufe = -1; }],
      ['zweite im Vorrat gesenkt', [], [n, n], g => { g.e._findHandInstanceAt(0, 1, true).counters._vorratStufe = -1; }]]) {
      const neu = () => game({ hand: [...hand, 'Juice'], heroes: [Z({ name: CR, abil: [[DB[n].spellSchool1]] }), Z(), Z()] }, { heroes: [Z(), {}, {}] }, { phase: 3, after: g => { lege(g, vorrat); senke(g); } });
      const g = await neu(); H.sendGameState(g.room, 0); const k = g.state[0].heroPlayableCards.kopien;
      const plaetze = [...hand.map((_, i) => ({ i, liste: k.own[i] })), ...vorrat.map((_, i) => ({ i, v: 1, liste: k.vorrat.own[i] }))], w = [];
      for (const p of plaetze) { const q = await neu(); w.push([(p.liste || []).includes(0), !!await q.play(0, n, { hero: 0, slot: 0, handIndex: p.i, ...(p.v ? { fromCreation: true } : {}) })]); }
      r[`${n}, ${lage}`] = w;
    }
    return r;
  },
  // Dasselbe in der Zusatzaktion aus einer Frage (Guardian Beast Hu, Coffee …) [Vorratskopie neben gesenkter Handkopie, allein gesenkte]
  stufeZusatz: async () => {
    const r = [];
    for (const eigen of [0, 1]) {
      const g = await game({ hand: ['Haressassin', 'Juice'], heroes: [Z({ name: CR, abil: [['Summoning Magic']] }), Z(), Z()] }, {}, { phase: 3, after: q => { lege(q, ['Haressassin']); (q.ps[0]._handLevelOffsets ||= {})[0] = -1; if (eigen) q.e._findHandInstanceAt(0, 0, true).counters._vorratStufe = -1; } });
      let n = 0; g.on(/Zusatz/, () => (n++ ? { cancelled: true } : { cardName: 'Haressassin', handIndex: 0, fromCreation: true, heroIdx: 0, zoneSlot: 0 }), { kind: 'heroAction', p: 0, always: true });
      await g.run(g.e.performImmediateActionAnyHero(0, { title: 'Zusatz', description: '', cancellable: true })); await g.settle(); r.push([g.sup(0)[0][0].includes('Haressassin'), g.ps[0].creationZone.length]);
    }
    return r;
  },
  // Nr. 16: „This card's level in your hand is reduced …" [Hand, Vorrat]
  koenige: async () => {
    const r = {};
    for (const n of ['Queen of Kings [W]', 'Castling', 'Board of Kings']) { r[n] = []; for (const v of [0, 1]) {
      const g = await game({ hand: ['Juice', ...(v ? [] : [n])], heroes: [Z({ name: CR, abil: [[DB[n].spellSchool1]], sup: ['', 'Pawn of Kings [W]', 'Pawn of Kings [W]'] }), Z(), Z()] }, {}, { phase: 3, after: q => lege(q, v ? [n] : []) });
      r[n].push([g.e.effectiveCardLevel(DB[n], 0, g.e.kopieOrt(v ? 0 : 1, v)), !!await spiel(g, n, v)]); } }
    return r;
  },
  // Nr. 15: Wolflesia nennt auch die Spells im Vorrat; Nr. 61: zwei Cute Crown stehen auch für eine Vorratskarte zur Wahl [Karten der Liste]
  listen: async () => {
    const r = [];
    for (const v of [0, 1]) {
      const g = await game({ hand: ['Rafflesia, the Poison Princess', ...(v ? [] : ['Icebolt'])], heroes: [Z({ name: CR, sup: ['Wolflesia, the Canine Flower'] }), Z(), Z()] }, {}, { phase: 2, after: q => lege(q, v ? ['Icebolt'] : []) });
      g.on(null, ep => { const c = (ep.cards || []).find(k => /Rafflesia/.test(k.name)); return c ? { cardName: c.name, source: c.source } : { confirmed: true }; }, { p: 0, always: true, kind: 'cardGallery' }); await g.creature(0, 0, 0); H.sendGameState(g.room, 0);
      const c = await game({ hand: ['Juice', ...(v ? [] : ['Cute Cat'])], heroes: [Z({ name: CR, abil: [SM], sup: ['Cute Crown', 'Cute Crown'] }), {}, {}] }, {}, { phase: 2, after: q => lege(q, v ? ['Cute Cat'] : []) });
      H.sendGameState(c.room, 0); r.push([g.state[0].creatureSpellCasters.map(w => w.eligibleHandCards.join()), c.state[0].additionalActions.map(a => [a.eligibleHandCards.join(), a.providers.length])]);
    }
    return r;
  },
  // Nr. 58: der Vorrat wird umsortiert, während Crestinas Frage offen ist (Liste ersetzt bzw. an Ort und Stelle) [HP, Vorrat, gelöscht, Karten dazu]
  umsortiert: async () => {
    const r = {};
    for (const wann of ['confirm', 'creationDiscard']) for (const art of ['ersetzt', 'umgestellt']) {
      const g = await game({ hand: ['Juice'], heroes: [{ name: CR, hp: 400, maxHp: 500 }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [DE] }, {}, {}] }, { phase: 3, active: 1, after: q => lege(q, ['Bird', 'Heal', 'Warhorse']) });
      const um = k => { if (k !== wann) return; const ps = g.ps[0], neu = [...ps.creationZone].reverse(); if (art === 'ersetzt') ps.creationZone = neu; else ps.creationZone.splice(0, 3, ...neu); };
      g.on(/True Fairy/, () => { um('confirm'); return { confirmed: true }; }, { p: 0, kind: 'confirm' }); g.on(/True Fairy/, () => { um('creationDiscard'); return { creationIndex: 0 }; }, { p: 0, kind: 'creationDiscard' }); g.on(/Fireball/, ['hero-0-0'], { kind: 'target', p: 1 });
      const c = g.count(); await g.play(1, 'Fireball', { hero: 0 }); r[`${wann} ${art}`] = [g.hp(0, 0), [...g.ps[0].creationZone].sort().join(), g.ps[0].deletedPile.join(), g.count() - c];
    }
    return r;
  },
  // Nr. 62: liegt nur noch die auflösende Karte im Vorrat, fragt Crestina nicht [gefragt, HP]
  leereFrage: async () => {
    const r = [];
    for (const cz of [['Cataclysm'], ['Cataclysm', 'Bird']]) { const g = await game({ hand: ['Juice'], heroes: [{ name: CR, hp: 400, maxHp: 500, abil: [DE] }, {}, {}] }, {}, { phase: 3, after: q => lege(q, cz) }); g.on(/True Fairy/, { confirmed: true }, { p: 0, kind: 'confirm', always: true }); await spiel(g, 'Cataclysm', 1); r.push([g.prompts.some(p => /True Fairy/.test(p.title)), g.hp(0, 0)]); }
    return r;
  },
  // Nr. 59: Lolek wirft keine Vorratskarte ab [aktiviert, Hand] — Hand, Vorrat, Vorrat und Hand
  lolek: async () => {
    const r = [];
    for (const [hand, cz] of [[['Warhorse'], []], [[], ['Warhorse']], [['Warhorse'], ['Possessed Blade of Sinister Vengeance']]]) { const g = await game({ hand, rawDeck: Array(10).fill('Quick Attack'), discard: [], heroes: [{ name: 'Lolek, the Shard Knight' }, { name: CR }, {}] }, {}, { phase: 2, after: q => lege(q, cz) });
      const ok = await g.heroFx(0, 0), p = g.prompts.find(q => q.kind === 'cardGallery'); r.push([!!ok, g.ps[0].hand.join(), (p?.ep?.cards || []).filter(c => c.source === 'hand').map(c => c.name).join()]); }
    return r;
  },
  // Nr. 56: Effekte, die eine Karte aus der Hand BENUTZEN, nehmen sie auch aus dem Vorrat [wohin: Hand, Vorrat]
  benutzen: async () => {
    const RI = 'Riffel, Master of the Ultimate Gun', F = {
      Piggyfication: ['Piggyfied Hero', { hand: ['Piggyfication'], h: { abil: [DC] } }, g => g.play(0, 'Piggyfication', { hero: 0 })],
      'Throne Robber': [RI, { h: { name: '???, the Throne Robber' }, ph: 2 }, g => g.heroFx(0, 0)],
      'Hammer Absorbed': [RI, { h: { name: 'Future Tech Gunslinger Riffel', sup: ['Trident Spirit - Hammer Absorbed'] }, ph: 2 }, g => g.creature(0, 0, 0)],
      Hulijing: ['Haressassin', { h: { name: 'Hulijing, the Foxdemon', abil: [MA] }, ph: 2 }, g => g.heroFx(0, 0)],
      'Creepy Clown': ['Haressassin', { act: 1, h: { sur: 'Creepy Clown in the Box', abil: [MA, DC, DE] } }, g => g.play(1, 'Icebolt', { hero: 0 })],
      'Paraseed Zombie': ['Paraseed', { hand: ['Paraseed Zombie'], act: 1, h: { hp: 10, abil: [DC] } }, g => g.play(1, 'Icebolt', { hero: 0 })],
    }, r = {};
    for (const [k, [n, o, go]] of Object.entries(F)) { r[k] = []; for (const v of [0, 1]) {
      const g = await game({ hand: ['Juice', ...(o.hand || []), ...(v ? [] : [n])], gold: 60, heroes: [Z(o.h), Z({ name: 'Zamorin, the Spice Rajah' }), Z({ name: CR })] }, { hand: ['Icebolt'], heroes: [Z({ abil: [DE, DC], sup: ['Cannon Tower'] }), Z(), Z()] }, { phase: o.ph || 3, active: o.act || 0, after: q => lege(q, v ? [n] : []) });
      g.on(null, ep => { const c = (ep.cards || []).find(q => q.name === n); return c ? { cardName: n, source: c.source } : { cancelled: true }; }, { p: 0, kind: 'cardGallery', always: true }); if (o.act) g.on(null, ['hero-0-0'], { kind: 'target', p: 1, always: true });
      await go(g); await g.settle(); r[k].push(wo(g, n)); } }
    return r;
  },
  // Nr. 64: eine sich selbst beschwörende Reaction zählt als „card you play from your hand"
  ahnen: async () => {
    const r = [];
    for (const v of [0, 1]) { const g = await game({ hand: ['Burned Contract', 'Juice', ...(v ? [] : ['Elven Rider'])], gold: 60, deck: ['Elven Archer'], heroes: [Z({ name: 'Gon, the Frostbringer', abil: [SM], sup: ['Elven Leader'] }), Z({ name: CR }), {}] }, { heroes: [Z({ sup: ['Cannon Tower'] }), {}, {}] }, { phase: 2, after: q => lege(q, v ? ['Elven Rider'] : []) });
      g.on(/Burned/, ['equip-0-0-0'], { kind: 'target', p: 0 }); await g.play(0, 'Burned Contract'); await g.settle(); r.push([g.sup(0).flat(2).includes('Elven Rider'), g.ps[0]._ausHandZug.n]); }
    return r;
  },
  // Nr. 65: Rusting Crystal aus dem Vorrat ist für den auf der Hand ein anderes Artifact [bezahlt: Vorrat allein, mit Handkopie, Hand + Hand]
  rost: async () => {
    const r = [], R = 'Rusting Crystal';
    for (const [hand, cz] of [[[], [R]], [[R], [R]], [[R, R], []]]) { const g = await game({ hand: ['Juice', ...hand], gold: 60, heroes: [{ name: CR }, {}, {}] }, { heroes: [{ sup: ['Warhorse'] }, {}, {}] }, { phase: 2, after: q => lege(q, cz) }); const vor = g.ps[0].gold; await spiel(g, R, cz.length ? 1 : 0); r.push(vor - g.ps[0].gold); }
    return r;
  },
  // Nr. 66: Cheat Chair, wenn Crestina mit den letzten Heroes fällt [Hero lebt] — Hand, Vorrat; Crestina zuletzt bzw. zuerst im selben Schlag besiegt
  cheatChair: async () => {
    const r = [];
    for (const v of [0, 1]) for (const erste of [0, 1]) { const h = [{ name: 'Gon, the Frostbringer', hp: 10 }, { name: 'Zamorin, the Spice Rajah', hp: 10 }, { name: CR, hp: 10 }]; const g = await game({ hand: ['Juice', ...(v ? [] : ['Cheat Chair'])], heroes: erste ? h.reverse() : h }, { hand: ['Flame Avalanche'], heroes: [Z({ abil: [DE] }), Z(), Z()] }, { phase: 3, active: 1, turn: 3, after: q => lege(q, v ? ['Bird', 'Cheat Chair'] : ['Bird']) });
      g.on(/True Fairy/, { cancelled: true }, { p: 0, kind: 'confirm', always: true }); g.on(/Cheat Chair/, { confirmed: true }, { p: 0, kind: 'confirm', always: true }); await g.play(1, 'Flame Avalanche', { hero: 0 }); await g.settle(); r.push([g.ps[0].heroes.filter(q => q.hp > 0).length, g.gs.result ?? null]); }
    return r;
  },
  // Nr. 55, 63: Luck 3 sagt eine Artifact-Reaction an [gezogen: Hand, Vorrat]
  luck: async () => {
    const r = {};
    for (const [n, mein, karte, ziel] of [['Flame Arrow', 1, 'Quick Attack', 'hero-1-0'], ["Rainbow's Arrow", 1, 'Quick Attack', 'hero-1-0'], ['Spiky Armor', 0, 'Quick Attack', 'hero-0-0'], ['Tool Freezer', 0, 'Warhorse'], ['Deepsea Idol', 0, 'Flame Avalanche'], ['Invisibility Cloak', 0, 'Quick Attack', 'hero-0-0']]) { r[n] = []; for (const v of [0, 1]) {
      const g = await game({ hand: ['Heal', ...(mein ? [karte] : []), ...(v ? [] : [n])], gold: 90, heroes: [Z({ name: 'Gon, the Frostbringer', abil: [FI, MA, SU], sup: ['Bird', 'Skeleton Archer'] }), Z(), Z({ name: CR })] },
        { hand: mein ? [] : [karte], gold: 60, rawDeck: Array(20).fill('Fire Bolts'), heroes: [Z({ abil: [x3('Luck'), DE, FI] }), Z(), Z()] }, { phase: DB[karte].cardType === 'Artifact' ? 2 : 3, active: mein ? 0 : 1, after: q => lege(q, v ? ['Cute Dog', n] : ['Cute Dog']) });
      Object.assign(g.e.cardInstances.find(c => c.name === 'Luck').counters, { luckTarget: n, luckLevel: 3, luckOwner: 1, luckZug: g.gs.turn, luckSchluessel: '0' }); g.ps[1].heroes[0]._luckDeclared = { 0: { target: n, level: 3, heroIdx: 0 } };
      let k = 0; const dran = ep => JSON.stringify([ep.title, ep.source, ep.message, ep.showCard]).includes(n) && !k++; g.on(/True Fairy/, { cancelled: true }, { p: 0, kind: 'confirm', always: true }); g.on(null, ep => (dran(ep) ? { confirmed: true } : { cancelled: true }), { p: 0, kind: 'confirm', always: true });
      g.on(/Chain a Reaction/, ep => { const c = ep.cards.find(q => q.name === n); return c && !k++ ? { cardName: n, source: c.source } : { cancelled: true }; }, { p: 0, always: true }); if (ziel) g.on(null, [ziel], { kind: 'target', p: mein ? 0 : 1, always: true });
      const d = g.ps[1].mainDeck.length; await g.play(mein ? 0 : 1, karte, { hero: 0, slot: 0 }); await g.settle(); r[n].push([k > 0, d - g.ps[1].mainDeck.length]); } }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
