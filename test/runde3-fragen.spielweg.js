'use strict';
// Die Regelentscheidungen der dritten Fehlersuche (Spielgestalter 1.1.2027) als kleine Partien. NUR=<regex> spielt einzelne.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const H = (o = {}) => ({ hp: 400, maxHp: 400, ...o });
const DM = x3('Destruction Magic'), DC = x3('Decay Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), SM = x3('Summoning Magic'), FI = x3('Fighting');
const gefragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title || '') && (pi === undefined || p.pi === pi));
const sz = {
  // Beide Decks leer, eine Karte lässt beide ziehen: der Karten-Wirker gewinnt; nur das eigene Deck leer: er verliert
  gleichstand: async () => {
    const r = {};
    for (const [n, h] of [['The Sacred Jewel', {}], ['Draw', { abil: [MA, DC, SU] }]]) {
      r[n] = [];
      for (const gegner of [0, 20]) {
        const g = await game({ hand: [n, 'Bird'], rawDeck: ['Fireball'], heroes: [H({ ...h }), H(), H()] }, { hand: ['Bird'], rawDeck: Array(gegner).fill('Fireball'), heroes: [H(), H(), H()] }, { phase: n === 'The Sacred Jewel' ? 2 : 3 });
        await g.play(0, n, { hero: 0 }); r[n].push([g.gs.result?.winnerIdx, g.gs.result?.reason]);
      }
    }
    return r;
  },
  // Paraseed Zombie ersetzt die Niederlage auch gegen „cannot be reduced or negated"
  paraseed: async () => {
    const r = {};
    for (const n of ['Acid Vial', 'Fireball']) {
      const g = await game({ hand: [n], heroes: [H({ abil: [DM] }), H(), H()] }, { hand: ['Paraseed Zombie', 'Paraseed'], heroes: [H({ hp: 50, abil: [DC] }), H(), H()] }, { phase: n === 'Fireball' ? 3 : 2 });
      g.on(new RegExp(n), 'hero-1-0', { p: 0, kind: 'target' }); g.on(/Paraseed/, 'yes', { p: 1, kind: 'confirm', always: true }); await g.play(0, n, { hero: 0 });
      const f = gefragt(g, /Paraseed Zombie/, 1)[0]; r[n] = [g.hp(1, 0), g.sup(1)[0][0], /cannot be (reduced|negated)/i.test(f?.msg || '')];
    }
    return r;
  },
  // Tempeste (und Prophecy of Tempeste) unter Storm Piano nimmt Schaden; versteinert ruht ihr Effekt [Schaden]
  tempeste: async () => {
    const r = {};
    for (const [k, name, st, sup] of [['andere+Piano', undefined, { damage_proof: { appliedTurn: 3, appliedBy: 1 } }], ['Tempeste+Piano', 'Tempeste, the Weather Fairy', { damage_proof: { appliedTurn: 3, appliedBy: 1 } }], ['Prophecy+Piano', undefined, { damage_proof: { appliedTurn: 3, appliedBy: 1 } }, ['Prophecy of Tempeste']]]) {
      const g = await game({ hand: ['Quick Attack'], heroes: [H({ abil: [FI] }), H(), H()] }, { heroes: [H({ ...(name ? { name } : {}), st, sup: sup || [] }), H(), H()] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r[k] = 400 - g.hp(1, 0) > 0;
    }
    const g = await game({ hand: ['Quick Attack'], heroes: [H({ abil: [FI] }), H(), H()] }, { hand: ['Petrifying Potion'], heroes: [H({ name: 'Tempeste, the Weather Fairy' }), H(), H()] }, { phase: 2, active: 1 });
    g.on(/Petrif/, 'hero-1-0', { kind: 'target', p: 1 }); await g.play(1, 'Petrifying Potion'); await g.end(); await g.phase(3);
    g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r['Tempeste versteinert'] = 400 - g.hp(1, 0) > 0;
    return r;
  },
  // Overheat wählt das Artifact, nicht den Hero: „is chosen"-Surprises bleiben zu, „would be hit"-Surprises gehen auf [angeboten]
  overheat: async () => {
    const r = {};
    for (const s of ['Jumpscare', 'Spike Trap', 'Booby Trap', 'Firewall']) {
      const g = await game({ hand: ['Overheat'], heroes: [H({ abil: [DC, DM] }), H(), H()] }, { heroes: [H({ sup: ['Glass Sword'], sur: s, abil: [DM, DC, MA] }), H(), H()] }, { phase: 3 });
      g.on(/Overheat/, 'equip-1-0-0', { p: 0, kind: 'target' }); await g.play(0, 'Overheat', { hero: 0 }); r[s] = gefragt(g, new RegExp(s), 1).length;
    }
    return r;
  },
  // Gerrymander beim „you may" im Ausspielen [Golem Smash Ja, Nein: gelöschte Karten; The Eye of Ren Ja, Nein: Ablage gesperrt] und wer gefragt wird
  gerrymander: async () => {
    const r = {};
    for (const n of ['Golem Smash', 'The Eye of Ren']) for (const a of ['yes', 'no']) {
      const g = await game({ hand: [n], gold: 50, deck: Array(12).fill('Fireball'), heroes: [H({ abil: [FI] }), H(), H()] }, { heroes: [H({ sup: ['Gerrymander'] }), H(), H()] }, { phase: n === 'Golem Smash' ? 3 : 2 });
      for (const i of g.e.cardInstances) if (i.zone === 'support') i.turnPlayed = 1;
      g.on(/Gerrymander/, a, { p: 1 }); g.on(/Golem Smash$/, 'hero-1-0', { p: 0, kind: 'target' }); await g.play(0, n, { hero: 0 });
      r[`${n} ${a}`] = [gefragt(g, /Gerrymander/, 1).length, n === 'Golem Smash' ? g.ps[0].deletedPile.filter(c => c === 'Fireball').length : !!g.e.isDiscardOutHardLocked(0)];
    }
    return r;
  },
  // Nach abgelehntem Reaktionsfenster ist die Wahl eines aktiven Effekts Pflicht; ohne mögliche Reaction bleibt sie abbrechbar [Gegner gefragt, abbrechbar, Effekt benutzt]
  aktivPflicht: async () => {
    const r = {};
    for (const [t, h, p1, fn, re, mut] of [
      ['Creature', { sup: ['Cannon Tower'] }, { heroes: [H({ sup: ['Spearman'] }), H(), H()] }, g => g.creature(0, 0, 0), /Spearman/],
      ['Hero', { name: 'Patty, the Ninja of Revenge', abil: [FI] }, { hand: ['Divine Punishment'], heroes: [H({ abil: [MA, DC, DM] }), H(), H()] }, g => g.heroFx(0, 0), /Punish/],
      ['Ability', { abil: [x3('Charme')] }, { hand: ['Ragnarock'], heroes: [H({ abil: [MA, DC, DM] }), H(), H()] }, g => g.freeAbility(0, 0, 0), /Ragna/],
      ['Creature ohne Reaction', { sup: ['Cannon Tower'] }, { heroes: [H(), H(), H()] }, g => g.creature(0, 0, 0), /Spearman/],
      ['Ability ohne Reaction', { abil: [x3('Charme')] }, { heroes: [H(), H(), H()] }, g => g.freeAbility(0, 0, 0), /Ragna/],
    ]) {
      const g = await game({ gold: 50, heroes: [H(h), H(), H()] }, p1, { phase: 2, mut: g => { g.ps[1].coolnessStack = ['Bird']; } });
      for (const i of g.e.cardInstances) i.turnPlayed = 1;
      g.on(re, 'no', { p: 1, always: true, kind: 'confirm' }); let nr = 0; g.on(/./, () => (++nr <= 1 ? 'cancel' : undefined), { p: 0, always: true });
      const ok = await fn(g); const f = g.prompts.find(p => p.pi === 0); r[t] = [gefragt(g, re, 1).length, f?.forced ? false : f?.cancellable !== false, ok];
    }
    return r;
  },
  // „chooses exactly one target": Fireball auf EIN Ziel gilt [ein Ziel, zwei Ziele: Winged Haressassin gefragt]
  einZiel: async () => {
    const r = [];
    for (const ziele of [['hero-1-0'], ['hero-1-0', 'hero-1-1']]) {
      const g = await game({ hand: ['Fireball'], heroes: [H({ abil: [DM] }), H(), H()] }, { hand: ['Bird'], heroes: [H(), H(), H({ sup: ['Winged Haressassin'] })] }, { phase: 3 });
      g.on(/Fireball/, ziele, { p: 0, kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(gefragt(g, /Haressassin/, 1).length > 0);
    }
    return r;
  },
  // Reaction-Creatures: der Spieler wählt die Zone unter allen freien seiner möglichen Beschwörer [angebotene Plätze, gelandet]
  beschwoerer: async () => {
    const r = {}; const S = H({ abil: [SM] });
    { // Kirin: wer die Kosten zahlt, wählt ebenfalls die Zone
      const n = 'Rebelliokai Courtly Kirin', andere = require('../data/cards.json').find(c => /^Rebelliokai/.test(c.name) && c.cardType === 'Creature' && c.name !== n).name;
      const g = await game({ heroes: [H({ name: 'Patty, the Ninja of Revenge', abil: [FI] }), H(), H()] }, { hand: [n, andere], heroes: [H({ abil: [SM] }), H({ abil: [SM] }), H({ hp: 0 })] }, { phase: 2 });
      let z = null; g.on(/Kirin/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Kirin/, (ep) => { z = ep.zones.length; return { heroIdx: 1, slotIdx: 2 }; }, { p: 1, kind: 'zonePick' });
      await g.heroFx(0, 0); const i = g.e.cardInstances.find(c => c.name === n && c.zone === 'support'); r[n] = [z, i && `${i.heroIdx}/${i.zoneSlot}`];
    }
    for (const [n, hand, p0, akt] of [
      ['Front Soldier', ['Fireball'], { abil: [DM] }, async g => { await g.play(0, 'Fireball', { hero: 0 }); }],
      ['Chaorc Rider Warg', ['Acid Vial'], {}, async g => { await g.play(0, 'Acid Vial', {}); }],
      ['Doomed Town Guard', ['Acid Vial'], {}, async g => { await g.play(0, 'Acid Vial', {}); }],
      ['Explosive Drone', ['Acid Vial'], {}, async g => { await g.play(0, 'Acid Vial', {}); }],
    ]) {
      const g = await game({ hand: [...hand, ...(n === 'Front Soldier' ? ['Silence'] : [])], heroes: [H({ ...p0, ...(n === 'Front Soldier' ? { abil: [DM, DC] } : {}) }), H(), H()] },
        { hand: [n, ...(n === 'Front Soldier' ? ["The Master's Plan"] : [])], heroes: [{ ...S, sup: ['Bird'] }, { ...S, abil: [SM, DC] }, H({ hp: 0 })] }, { phase: n === 'Front Soldier' ? 3 : 2 });
      g.on(/Silence/, n === 'Front Soldier' ? 'yes' : 'no', { p: 0 }); g.on(/Master/, 'yes', { p: 1 }); g.on(/Acid/, 'equip-1-0-0', { p: 0, kind: 'target' }); g.on(/Fireball/, 'hero-1-0', { p: 0, kind: 'target' });
      g.on(new RegExp(n), 'yes', { p: 1, kind: 'confirm' }); let z = null; g.on(new RegExp(n), (ep) => { z = (ep.zones || [])
        .map(q => `${q.heroIdx}/${q.slotIdx}`); return { heroIdx: 1, slotIdx: 2 }; }, { p: 1, kind: 'zonePick' });
      await akt(g); const i = g.e.cardInstances.find(c => c.name === n && c.zone === 'support'); r[n] = [z, i && `${i.heroIdx}/${i.zoneSlot}`];
    }
    return r;
  },
};
(async () => {
  const nur = process.env.NUR && new RegExp(process.env.NUR), erg = {};
  for (const k of Object.keys(sz)) {
    if (nur && !nur.test(k)) continue; errs.length = 0;
    try { erg[k] = await sz[k](); if (errs.length) erg[k] = { fehler: errs.slice(0, 3).join(' | ').slice(0, 600) }; } catch (e) { erg[k] = { fehler: String(e && e.stack).slice(0, 600) }; }
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
