'use strict';
// Hilfsprozess zu `schutz-je-quelle.test.js` (kein eigener Test): mittlere Funde der Testrunde 4 (1.1.2027).
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const H = (...abil) => ({ hp: 400, maxHp: 400, atk: 80, abil });
const M = (h, o) => ({ ...h, ...o });
const hp = (g, p) => [0, 1, 2].map(i => g.hp(p, i));
const ziel = (g, re, ids, p = 0) => g.on(re, ids, { p, kind: 'target', always: true });
const status = (h) => Object.keys(h.statuses || {}).join();
/** Reaktionen in dieser Reihenfolge; alles andere wird abgelehnt. `g.rest` = was nie angeboten wurde, `g.gefragt` = jede Ja/Nein-Frage. */
function folge(g, liste, sonst) {
  g.rest = liste.slice(); g.gefragt = [];
  g.rules.unshift({ kind: 'confirm', always: true, a: ep => {
    const t = ep.title || '', p = ep.ownerIdx; g.gefragt.push(`${p}:${t}`);
    if (g.rest[0] && g.rest[0][0] === p && t.startsWith(g.rest[0][1])) { g.rest.shift(); return { confirmed: true }; }
    return sonst?.(ep) || { cancelled: true };
  } });
}
const wo = (g, name) => [0, 1].flatMap(p => ['hand', 'mainDeck', 'discardPile', 'deletedPile'].filter(z => g.ps[p][z].includes(name)).map(z => `${p}:${z}`)).join();
const DOOM = (g) => { for (const i of g.e.cardInstances) if (i.name === 'Doom Clock') i.counters.doom = 9; };

const SZENEN = {
  // Nr. 9: der Schutz gilt der Karte, auf die geantwortet wurde — die Explosion der Bomb Mite mitten darin trifft trotzdem
  bombMite: async () => {
    const r = {};
    for (const c of ['-', 'Test Flight', 'Barrier of Faith', 'Accidental Dodge', 'Castling', 'Reverse Prism']) {
      const sup = c === 'Castling';
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: [...(sup || c === '-' ? [] : [c]), 'Bird'], gold: 50, heroes: [M(H(SU, MA, x3('Luck')), { sup: ['Bomb Mite', sup ? c : null] }), H(FI, MA), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['equip-1-0-0', 'hero-1-0']); if (!/^-|Barrier/.test(c)) ziel(g, new RegExp(c), ['hero-1-0'], 1); folge(g, c === '-' ? [] : [[1, c]]);
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[c] = [g.rest.length, hp(g, 1)];
    }
    return r;
  },
  // Nr. 9: der Reiter einer Pfeilkarte gehört zur Attack und bleibt abgewehrt
  pfeil: async () => {
    const r = {};
    for (const c of ['-', 'Test Flight', 'Barrier of Faith']) {
      const g = await game({ hand: ['Quick Attack', 'Flame Arrow', 'Bird'], heroes: [H(FI), H(), H()] }, { hand: [...(c === '-' ? [] : [c]), 'Bird'], gold: 50, heroes: [H(SU, MA, FI), H(FI, MA), H()] }, { phase: 3 });
      ziel(g, /^Quick Attack/, ['hero-1-0']); folge(g, [[0, 'Flame Arrow'], ...(c === '-' ? [] : [[1, c]])]);
      await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); r[c] = [g.rest.length, g.hp(1, 0), status(g.ps[1].heroes[0])];
    }
    return r;
  },
  // Nr. 10: Punch in the Box trifft das geschützte Ziel vor dem Fireball — der Schutz bleibt für den Fireball
  marke: async () => {
    const r = {};
    for (const c of ['Bamboo Shield', 'Spectral Armor', 'Sculpture Guards']) for (const punch of [false, true]) {
      const g = await game({ hand: ['Fireball', 'Punch in the Box'], heroes: [H(DE), H(FI), H()] }, { hand: [c, 'Fireshield'], gold: 50, heroes: [H(DE, MA), M(H(DE, MA), c === 'Sculpture Guards' ? { st: { frozen: { duration: 2, appliedTurn: 4, appliedBy: 0 } } } : {}), H(SU)] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0', 'hero-1-1']); ziel(g, /^Punch/, ['hero-1-1']); ziel(g, new RegExp('^' + c), ['hero-1-1'], 1);
      folge(g, [[1, c], [1, 'Fireshield'], ...(punch ? [[0, 'Punch in the Box']] : [])]);
      await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[`${c} ${punch}`] = [g.rest.length, hp(g, 1).slice(0, 2)];
    }
    return r;
  },
  // Nr. 11: ein Nein gegen den Fireball sperrt das Angebot gegen die Explosion der Bomb Mite nicht
  nein: async () => {
    const r = {};
    for (const c of ['Bamboo Shield', 'Sculpture Guards']) {
      const eis = c === 'Sculpture Guards' ? { st: { frozen: { duration: 2, appliedTurn: 4, appliedBy: 0 } } } : {};
      const g = await game({ hand: ['Fireball'], heroes: [H(DE), H(), H()] }, { hand: [c, 'Bird'], gold: 50, heroes: [M(H(), { ...eis, sup: ['Bomb Mite'] }), M(H(), eis), H(SU, MA)] }, { phase: 3 });
      ziel(g, /^Fireball/, ['equip-1-0-0', 'hero-1-1']); folge(g, []); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[c] = g.gefragt.filter(x => x === `1:${c}`).length;
    }
    return r;
  },
  // Nr. 12: ja gegen Cataclysm schützt nicht vor dem Exploding Skull, der dabei stirbt; nein gegen Cataclysm verbietet das Ja dagegen nicht [HP des Root, gefragt]
  tor: async () => {
    const r = {}, TAR = 'The Root of all Evil';
    for (const w of ['Cool Birthday Girl Monia', 'Defending the Gate']) for (const antworten of ['ja,nein', 'nein,ja', 'nein,nein']) {
      const g = await game({ hand: ['Cataclysm', 'Heal'], heroes: [H(DE), M(H(), { sup: ['Exploding Skull'] }), H()] }, { deck: [TAR, TAR], hand: ['Bird', 'Heal', 'Beer'], gold: 60, heroes: [M(H(SU, SM, MA), { sup: [TAR], sur: w === 'Defending the Gate' ? w : undefined }), H(), M(H(), w === 'Defending the Gate' ? {} : { name: w })] }, { phase: 3 });
      const a = antworten.split(','); let n = 0;
      const f = ep => (w.includes((ep.title || '§').replace(/^Cool /, '')) || (ep.title || '').includes(w) ? (a[Math.min(n++, 1)] === 'ja' ? (ep.type === 'optionPicker' ? { optionId: ep.options[0].id } : { confirmed: true }) : { cancelled: true }) : null);
      folge(g, [], f); g.rules.unshift({ p: 1, kind: 'optionPicker', always: true, a: ep => f(ep) || { cancelled: true } });
      await g.play(0, 'Cataclysm', { hero: 0 }); await g.settle(); r[`${w} ${antworten}`] = [g.hp(1, 0, 0) ?? 0, n];
    }
    return r;
  },
  // Nr. 13: ein Artifact, das in einer Kette stand, öffnet beim Ziehen trotzdem Ambush the Scout
  ambush: async () => {
    const r = {};
    for (const kette of [[], [[0, "The Core's Awakening"]]]) {
      const g = await game({ hand: ['Birthday Present', "The Core's Awakening", 'Bird'], gold: 50, deck: ['Birthday Present', 'Birthday Present', ...Array(8).fill('Quick Attack')], heroes: [H(DE, MA), H(DC, MA), H(SM, SU)] }, { hand: ['Ambush the Scout', 'Bird'], gold: 50, heroes: [H(DE, MA), H(DC, MA), H(SM, SU)] }, { phase: 2 });
      folge(g, kette); await g.play(0, 'Birthday Present', {}); await g.settle(); r[kette.length] = [g.rest.length, g.gefragt.includes('1:Ambush the Scout')];
    }
    return r;
  },
  // Nr. 16: The Master's Plan antwortet nur auf Karten von der Hand — eine ausgelöste Lunar Eclipse kommt aus der Surprise Zone
  masterPlan: async () => {
    const g = await game({ hand: ['Fireball', "The Master's Plan"], heroes: [H(DE), H(MA), H(DC)] }, { heroes: [M(H(DC, MA), { sur: 'Lunar Eclipse' }), H(), M(H(), { sup: ['Lunatic Cycle - Full Moon'] })] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Lunar Eclipse'], [0, "The Master's Plan"]]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.map(x => x[1]), g.hp(1, 0)];
  },
  // Nr. 17: Racket Arrow schickt die Creature auf die Hand — Defending the Gate wird gefragt
  racket: async () => {
    const g = await game({ hand: ['Quick Attack', 'Racket Arrow', 'Bird'], heroes: [H(FI, MA), H(), H()] }, { heroes: [M(H(MA), { sur: 'Defending the Gate' }), M(H(), { sup: ['Cannon Tower'] }), H()] }, { phase: 3 });
    ziel(g, /^Quick Attack/, ['hero-1-0']); ziel(g, /^Racket/, ['equip-1-1-0']); folge(g, [[0, 'Racket Arrow'], [1, 'Defending the Gate']]);
    await g.play(0, 'Quick Attack', { hero: 0 }); await g.settle(); return [g.rest.length, g.sup(1)[1][0] || '-'];
  },
  // Nr. 25: Queen of Kings [B] — der Effekt der Creature daneben lässt sich nicht negieren
  queen: async () => {
    const r = {};
    for (const q of [false, true]) {
      const g = await game({ hand: ['Heal'], heroes: [M(H(), { sup: ['Cannon Tower', q ? 'Queen of Kings [B]' : null] }), H(), H()] }, { hand: ['Bird'], heroes: [M(H(MA, DC, DE), { sur: 'Frost Rune' }), H(), H()] }, { phase: 2 });
      ziel(g, /Cannon Tower/, ['hero-1-0']); folge(g, [[1, 'Frost Rune']]); await g.creature(0, 0, 0); await g.settle(); r[q] = [g.rest.length, g.hp(1, 0) < 400];
    }
    return r;
  },
  // Nr. 26: Preserving Puppet Vinny schützt bei einem Flächen-Status jede Creature, deren Counter bezahlt ist
  vinny: async () => {
    const r = {};
    for (const s of ['Iceage', 'Mass Routing']) {
      const g = await game({ hand: [s, 'Heal'], gold: 60, heroes: [H(DC, DE, MA), H(MA), H()] }, { area: 'Doom Clock', hand: ['Bird'], heroes: [M(H(), { sup: ['Skeleton Reaper'] }), M(H(), { sup: ['Cute Dog'] }), M(H(), { sup: ['Preserving Puppet Vinny'] })] },
        { phase: 3, mut: q => { DOOM(q); for (const i of q.e.cardInstances) if (i.owner === 1 && i.zone === 'support') i.counters.preserve = 1; } });
      g.rules.push({ kind: 'playerPicker', always: true, a: { playerIdx: 1 } }); folge(g, [], ep => /Vinny/.test(ep.title || '') && { confirmed: true });
      await g.play(0, s, { hero: 0 }); await g.settle(); r[s] = [0, 1, 2].map(h => { const i = g.inst(1, h, 0); return i ? `${i.name}${i.counters.frozen ? ' frozen' : ''}` : '-'; });
    }
    return r;
  },
  // Nr. 20: eine gestohlene Bamboo Shield, mit Key negiert, landet bei Key auf der Hand
  key: async () => {
    const r = {};
    for (const gestohlen of [false, true]) {
      const g = await game({ hand: ['Fireball', 'Bird'], gold: 200, heroes: [H(DE), M(H(), { name: 'Key, the Cursed Thief' }), H()] }, { hand: ['Bamboo Shield', 'Bird'], gold: 200, heroes: [H(SU), H(), H()] }, { phase: 3, mut: q => { if (gestohlen) q.e._tagHandCardOrigin(1, 'Bamboo Shield', 0); } });
      ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Bamboo Shield'], [0, 'Key, the Cursed Thief']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[gestohlen] = [g.rest.length, wo(g, 'Bamboo Shield'), g.hp(1, 0)];
    }
    return r;
  },
  // Nr. 22: Spider Silk Bridge, deren Träger Bakhm beim Aktivieren besiegt, liegt genau einmal in der Ablage
  bruecke: async () => {
    const SB = 'Spider Silk Bridge', g = await game({ hand: [], heroes: [H(), H(), M(H(), { name: 'Bakhm, the Desert Digger' })] }, { hand: ['Bird'], heroes: [M(H(SU), { hp: 90, sur: SB }), H(), H()] }, { phase: 2 });
    ziel(g, /Bakhm/, ['hero-1-0']); folge(g, [[1, SB]]); await g.end(); await g.settle();
    return [g.rest.map(x => x[1]), g.ps[1].discardPile.filter(x => x === SB).length, g.ps[1].surpriseZones.flat().filter(x => x === SB).length, g.hp(1, 0) > 0];
  },
  // Nr. 15: der Status einer Surprise trifft eine angreifende Creature — ihr Controller darf MOE Shield antworten
  toxicTrap: async () => {
    const g = await game({ hand: ['MOE Shield'], heroes: [M(H(SU, MA), { sup: ['Cannon Tower'] }), H(), H()] }, { hand: ['Bird'], heroes: [M(H(MA, DC), { sur: 'Toxic Trap' }), H(), H()] }, { phase: 2 });
    ziel(g, /Cannon Tower/, ['hero-1-0']); folge(g, [[1, 'Toxic Trap'], [0, 'MOE Shield']]); await g.creature(0, 0, 0); await g.settle(); return [g.rest.length, !!g.inst(0, 0, 0)?.counters.poisoned];
  },
  // Nr. 18: ein Front Soldier als Antwort im eigenen Zug ist eine additional Action; die „second Action" von Zhigao bleibt offen
  zweite: async () => {
    const r = {};
    for (const fs of [false, true]) {
      const g = await game({ hand: ['Fireball', 'Front Soldier', 'Bird', 'Fireball'], heroes: [M(H(DE, DC, MA), { name: 'Zhigao, the Heavenly Emperor' }), H(SM), H()] }, { heroes: [M(H(DC, MA, DE), { sur: 'Booby Trap' }), H(), H()] }, { phase: 3 });
      ziel(g, /^Fireball/, ['hero-1-0']); folge(g, [[1, 'Booby Trap'], ...(fs ? [[0, 'Front Soldier']] : [])]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); r[fs] = [g.rest.length, !!g.e.zweiteAktionOffen(0)];
    }
    return r;
  },
  // Nr. 23: Off Duty mischt einen im Handfenster gespielten Front Soldier ins Deck
  offDuty: async () => {
    const g = await game({ hand: ['Fireball', 'Front Soldier'], heroes: [H(DE), H(SM), H()] }, { hand: ['Challenge', 'Off Duty'], heroes: [H(DC, FI, MA), H(FI), H()] }, { phase: 3 });
    ziel(g, /^Fireball/, ['hero-1-0']); ziel(g, /Challenge/, ['hero-1-1'], 1); folge(g, [[1, 'Challenge'], [0, 'Front Soldier'], [1, 'Off Duty']]); await g.play(0, 'Fireball', { hero: 0 }); await g.settle(); return [g.rest.length, wo(g, 'Front Soldier')];
  },
  // Nr. 24: Nasty Prank — der angebotene Schutz wirkt
  prank: async () => {
    const r = {};
    for (const c of ['-', 'Test Flight', 'Barrier of Faith']) {
      const g = await game({ hand: ['Flame Avalanche', ...(c === '-' ? [] : [c]), 'Bird'], gold: 50, heroes: [H(DE, SU, MA), H(), H()] }, { hand: ['Nasty Prank', 'Bird'], heroes: [H(DC, MA), H(), H()] }, { phase: 3 });
      folge(g, [[1, 'Nasty Prank'], ...(c === '-' ? [] : [[0, c]])]); await g.play(0, 'Flame Avalanche', { hero: 0 }); await g.settle(); r[c] = [g.rest.length, status(g.ps[0].heroes[0])];
    }
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 400), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
