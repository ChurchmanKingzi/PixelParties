'use strict';
// Hilfsprozess zu `abschluss-n24.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Divine Gift of The Light: heilt während eines Support Spells eine andere Karte (Mana-Consuming Blade), zählt der Spell weiter als nicht heilend
  lichtUndKlinge: async () => {
    const r = [], L = 'Divine Gift of The Light';
    for (const [sp, klinge] of [['Stoneskin', ''], ['Stoneskin', 'Mana-Consuming Blade'], ['Heal', '']]) { const g = await game({ hand: [L, sp], heroes: [{ hp: 200, maxHp: 400, abil: [SU], sup: [klinge] }, { hp: 200, maxHp: 400 }] }, {}, { phase: 2 });
      await g.play(0, L, { hero: 0 }); await g.phase(3); g.on(/^Divine Gift/, 'hero-0-1', { kind: 'target' }); g.on(/^(Stoneskin|Heal) \|/, 'hero-0-0', { kind: 'target' }); await g.play(0, sp, { hero: 0 }); r.push([zahl(g, /^Divine Gift.*\| .*played/), g.hp(0, 0), g.hp(0, 1)]); }
    return r;
  },
  // Holy Cheese und Regeneration heilen als Karte dessen, der sie spielt: Holy Cheese des Gegners löst Stellan aus, eine per Transmission erhaltene eigene Regeneration nicht
  heilquelle: async () => {
    const r = [], S = 'Stellan, the Calm Cat';
    const g = await game({ hand: ['Holy Cheese'], deck: ['Heal'] }, { hand: [BIRD], heroes: [{ name: S, hp: 200, maxHp: 400 }] }, { phase: 2 });
    g.on(/^Holy Cheese/, 'hero-1-0', { kind: 'target', p: 1 }); await g.play(0, 'Holy Cheese'); r.push([g.hp(1, 0), g.sup(1)[0][0]]);
    for (const eigen of [false, true]) { const h = await game({ hand: ['Transmission'], discard: eigen ? [BIRD] : ['Regeneration'], heroes: [{ abil: [SU] }] }, { hand: [BIRD, ...(eigen ? ['Regeneration'] : [])], heroes: [{ name: S, hp: 200, maxHp: 400, abil: [SU] }] }, { phase: 2 });
      await h.play(0, 'Transmission', { hero: 0 }); await h.end(); await h.phase(3); h.on(/^Regeneration/, 'hero-1-0', { kind: 'target' }); await h.play(1, 'Regeneration', { hero: 0 }); await h.end(); await h.end(); r.push([h.hp(1, 0), zahl(h, /^Stellan/)]); }
    return r;
  },
  // Call for Help mischt das Deck, wenn der Spell aus dem Deck kommt (mit einem Spell aus der Hand nicht)
  hilferufMischt: async () => {
    const r = [], deck = [BIRD, 'Archer', 'Terror', 'Beer', 'Haste', 'Leadership', 'Trade', 'Charme', 'Diver Helmet', 'Smug Coin'];
    for (const aus of ['deck', 'hand']) { const g = await game({ hand: ['Call for Help', ...(aus === 'hand' ? ['Heal'] : [])], deck: aus === 'deck' ? ['Heal', ...deck] : deck, heroes: [{ hp: 300, abil: [SU] }] }, {}, { phase: 3 });
      g.ps[0]._lastCreatureDefeatedTurn = g.gs.turn; const vor = g.ps[0].mainDeck.filter(n => n !== 'Heal'); g.on(/^Call for Help/, () => ({ cardName: 'Heal', source: aus })); await g.play(0, 'Call for Help', { hero: 0 });
      const nach = g.ps[0].mainDeck; r.push([JSON.stringify(vor) === JSON.stringify(nach), JSON.stringify([...vor].sort()) === JSON.stringify([...nach].sort()), g.ps[0].discardPile]); }
    return r;
  },
  // Light Brigade Conference bewegt keine HP an Heroes, die gegen Spells oder Effekte immun sind (Anti Magic, Resistance 3); Energy Aura fängt sie ab und ist verbraucht (2 Karten)
  konferenz: async () => {
    const r = [], C = 'Light Brigade Conference';
    for (const art of ['', 'Anti Magic', 'Resistance', 'Energy Aura']) { const g = await game({ area: C, deck: ['Heal', 'Beer'], heroes: [{ hp: 400, maxHp: 400, abil: art === 'Resistance' ? [x3(art)] : [], sup: [art === 'Resistance' ? '' : art] }, { hp: 100, maxHp: 400 }] }, {}, { phase: 2 });
      if (art === 'Anti Magic') { g.inst(0, 0, 0).counters.antiMagicLevel = 1; g.ps[0].heroes[0].buffs = { magic_immune: { level: 1, source: art } }; }
      let z; g.on(/to take HP FROM/, (ep) => { z = ep.validTargets.map(t => t.id); return z.includes('hero-0-0') ? ['hero-0-0'] : null; }, { kind: 'target' }); g.on(/receives HP/, 'hero-0-1', { kind: 'target' }); g.on(/^Light/, '300', { kind: 'optionPicker' }); g.on(/next Hero/, null, { kind: 'target' });
      r.push([await g.area(0, 0, C), z, g.hp(0, 0), g.hp(0, 1), g.sup(0)[0][0], g.ps[0].hand.length, await g.area(0, 0, C)]); }
    return r;
  },
  // Blessing of the Sun antwortet auf Compulsory Body Swap des Gegners: der Tausch bleibt aus; lehnt der Spieler ab, wird getauscht
  segenGegenTausch: async () => {
    const r = [], B = 'Compulsory Body Swap';
    for (const ja of ['yes', 'no']) { const g = await game({ hand: [B], heroes: [{ abil: [MA] }] }, { hand: ['Blessing of the Sun'], heroes: [{ abil: [SU, ['Leadership']] }] }, { phase: 3 });
      g.on(/^Blessing/, ja, { kind: 'confirm' }); g.on(/^Compulsory/, ['hero-0-0', 'hero-1-0'], { kind: 'target' }); await g.play(0, B, { hero: 0 }); r.push([zahl(g, /^Blessing.*would affect/), g.ps.map(p => p.abilityZones[0].map(z => z[0] || '')), g.ps[1].discardPile, g.ps[0].discardPile]); }
    return r;
  },
  // Stellan löst auch aus, wenn der Gegner ihn ohne Schaden besiegt (Off with His Head!) oder seine max HP erhöht (Life Serum, Chaorc Pyre Grill Master); Charm of Balance zählt solche Erhöhungen
  stellanBetroffen: async () => {
    const r = [], S = { hand: [BIRD], heroes: [{ name: 'Stellan, the Calm Cat', hp: 300, maxHp: 400 }] };
    let g = await game({ hand: ['Off with His Head!'], heroes: [{ abil: [KF] }, {}, null] }, S, { phase: 3 }); g.on(/^Off/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Off with His Head!', { hero: 0 }); r.push([g.hp(1, 0), g.sup(1)[0][0]]);
    g = await game({ hand: ['Life Serum'] }, S, { phase: 2 }); g.on(/^Life Serum/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Life Serum'); r.push([g.hp(1, 0), g.sup(1)[0][0]]);
    for (const P of [S, { heroes: [{ hp: 300, maxHp: 400, sup: ['Charm of Balance'] }] }]) { g = await game({ heroes: [{ sup: ['Chaorc Pyre Grill Master', BIRD] }] }, P, { phase: 2 }); g.on(/^Chaorc/, 'equip-0-0-1', { kind: 'target' }); g.on(/^Chaorc/, 'hp', { kind: 'optionPicker' }); await g.creature(0, 0, 0); r.push([g.hp(1, 0), g.sup(1)[0][0], g.inst(1, 0, 0)?.counters.balance ?? null]); }
    return r;
  },
  // Inverted Levitation: nutzt Nao sie, geht die Heilung über das Maximum hinaus
  naoLevitation: async () => {
    const r = [];
    for (const name of ['Nao, the Barrier Priestess', 'Gon, the Frostbringer']) { const g = await game({ hand: ['Inverted Levitation'], heroes: [{ name, hp: 350, maxHp: 400, abil: [MA] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3, mut: (g) => { if (/^Nao/.test(name)) g.gs.heroFlags = { '0-0': { overhealPassive: true } }; } });
      g.on(/^Fireball/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push(g.hp(0, 0)); }
    return r;
  },
  // Schaden einer erhaltenen oder gestohlenen Karte kommt von dem, der sie gespielt hat (500 Piranhas) bzw. kontrolliert (Man-Eater Birds), nicht von ihrem Deckbesitzer: Charm of Balance zählt nur Karten des Gegners
  wirkerStattBesitzer: async () => {
    const r = [], P = '500 Piranhas in a Monster Suit', C = 'Charm of Balance';
    let g = await game({ hand: ['Transmission'], discard: [P], heroes: [{ abil: [SU], sup: [BIRD, C] }] }, { heroes: [{ abil: [SM] }] }, { phase: 2 });
    await g.play(0, 'Transmission', { hero: 0 }); await g.end(); g.on(/^500/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, P, { hero: 0, slot: 0 }); await g.end(); await g.end(); r.push([g.hp(0, 0), g.inst(0, 0, 1).counters.balance ?? 0]);
    for (const besitzer of [0, 1]) { g = await game({ heroes: [{ sup: ['Man-Eater Birds', C] }] }, {}, { phase: 2 }); g.inst(0, 0, 0).originalOwner = besitzer; await g.end(); r.push([g.hp(0, 0), g.inst(0, 0, 1).counters.balance ?? 0]); }
    return r;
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
