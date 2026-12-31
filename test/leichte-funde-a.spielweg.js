'use strict';
// Hilfsprozess zu `leichte-funde.test.js` (kein eigener Test): leichte Fehler der Pool-Prüfung vom 31.12.2026, Teil A (Heroes, Creatures). Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const uebernehmen = async (g, neu, seite, hero) => { await g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })); await g.settle(); };
const fragen = (g, re) => g.prompts.filter(p => re.test(p.title)).length;
const LYTA = 'Little Lyta, the Amazon Princess';

const SZENEN = {
  // Calm Diatribe: das Abzeichen verschwindet auch ohne Action Phase
  calm: async () => {
    const g = await game({ hand: ['Calm Diatribe', 'Quick Attack'], heroes: [{ abil: [MA] }, { abil: [FI] }, {}] }, {}, { phase: 2 });
    g.on(/Calm/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Calm Diatribe', { hero: 0 }); const vorher = Object.keys(g.ps[0].heroes[1].buffs || {}).length > 0; g.def = 'no';
    for (let i = 0; i < 4; i++) await g.end();
    return [vorher, Object.keys(g.ps[0].heroes[1].buffs || {})];
  },
  // Definitely not Andras: „other Heroes you control" nach Kontrolle
  andras: async () => {
    const r = [], D = 'Definitely not Andras, the Human Weapon', A = { name: 'Andras, the Human Weapon', sup: ['Wanted Poster'] };
    let g = await game({ hand: [D], heroes: [A, { hp: 0 }, {}] }, {}, { phase: 2 }); await uebernehmen(g, 1, 0, 2); r.push(!!(await g.play(0, D, { hero: 0 }))?.success);
    g = await game({ hand: [D], heroes: [A, { hp: 0 }, { hp: 0 }] }, {}, { phase: 2 }); await uebernehmen(g, 0, 1, 2); r.push(!!(await g.play(0, D, { hero: 0 }))?.success);
    return r;
  },
  // Jenny nimmt auch die Ability in Xals Support Zone eines dauerhaft übernommenen Heroes
  jenny: async () => {
    const g = await game({ heroes: [{ name: 'Jenny, the Class Fairy' }, {}, {}] }, { heroes: [{}, { name: 'Xal, the Animated Armor', sup: ['Fighting'] }, {}] }, { phase: 2 });
    await uebernehmen(g, 0, 1, 1); const ok = await g.heroFx(0, 0); return [ok, g.ps[0].hand, g.sup(1)[1][0]];
  },
  // Bakhm auf der Gegenseite: Surprise-Creatures in SEINE Support Zones
  bakhm: async () => {
    const g = await game({ hand: ['Jumper Spider', 'Bird'], heroes: [{}, {}, {}] }, { heroes: [{ name: 'Bakhm, the Desert Digger' }, {}, {}] }, { phase: 2 }); await uebernehmen(g, 0, 1, 0);
    return [g.state[0].bakhmSurpriseSlots.length > 0, await g.play(0, 'Jumper Spider', { set: true, hero: 0, heroOwner: 1, charmedOwner: 1, bakhmSlot: 1, zoneSlot: 1, supportSlot: 1 }), g.sup(1)[0][1]];
  },
  // Rick mit Lyta geliehen: das Opfer kehrt zu Beginn des nächsten EIGENEN Zuges des Anwenders zurück
  rick: async () => {
    const g = await game({ heroes: [{ name: 'Rick, the Trigger Happy Undertaker' }, {}, {}] }, { heroes: [{ name: LYTA }, { hp: 222 }, {}] }, { active: 1, start: false, mut: g => { g.ps[1].heroes[0]._lytaZiel = { owner: 0, heroIdx: 0 }; } });
    g.on(/Lyta/, 'hero-0-0', { kind: 'target', always: true, p: 1 }); await g.run(g.e.startTurn()); g.on(/Rick/, 'hero-1-1', { kind: 'target', always: true, p: 1 }); const r = [await g.heroFx(1, 0, { charmedOwner: 0 }), g.hp(1, 1)];
    g.rules.length = 0; await g.end(); r.push(g.hp(1, 1)); await g.end(); r.push(g.hp(1, 1) > 0); return r;
  },
  // Pharaoh unter Lyta: der geliehene Hero kann nicht fallen, also auch nicht sein eigenes Opfer sein
  pharaoh: async () => {
    const g = await game({ heroes: [{ name: 'Pharaoh, the Lone Living Being' }, {}, {}] }, { heroes: [{ name: LYTA }, {}, {}] }, { active: 1, start: false, mut: g => { g.ps[1].heroes[0]._lytaZiel = { owner: 0, heroIdx: 0 }; g.ps[0].heroes[0]._divinityCounters = 1; } });
    g.on(/Lyta/, 'hero-0-0', { kind: 'target', always: true, p: 1 }); await g.run(g.e.startTurn()); await g.phase(2);
    let wahl = null; g.on(/Pharaoh/, pt => { wahl = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return ['hero-1-1']; }, { kind: 'target', p: 1 }); await g.end(); return [wahl, g.hp(1, 1)];
  },
  // Guillotine + Zwei: die geliehene Ability kehrt am Zugende zurück und geht danach an ihren Besitzer
  guillotineZwei: async () => {
    const T = 'Tharx, the Never-Losing General';
    const g = await game({ heroes: [{ name: 'Zwei, the Lucky Thief', abil: [['Luck']] }, { abil: [['Fighting']] }, { name: T, sup: ['Bird'] }] },
      { heroes: [{ name: T, abil: [['Leadership', 'Leadership'], ['Wealth']] }, { name: 'Madame Guillotine, the Great Equalizer', abil: [MA, DC, DM] }, {}] }, { phase: 2 });
    g.on(/Choose an Ability attached to a Hero your opponent/, 'ability-1-0-0', { kind: 'target' }); g.on(/Choose one of your Abilities/, 'ability-0-1-0', { kind: 'target' }); await g.heroFx(0, 0);
    const zahl = (pi) => g.ps[pi].abilityZones.flat(2).filter(n => n === 'Leadership').length, r = [[zahl(0), zahl(1)]];
    g.rules.length = 0; g.on(/Guillotine/, 'ability-0-1-0', { kind: 'target', always: true }); await g.heroFx(0, 2);
    for (let i = 0; i < 2; i++) { await g.end(); r.push([zahl(0), zahl(1)]); }
    return r;
  },
  // Dajan spielt Cool Cheese für 0: keine Frage nach dem Aufpreis
  cheese: async () => {
    const g = await game({ gold: 26, hand: [], deck: ['Cool Cheese', 'Fireball', 'Quick Attack'], heroes: [{ name: 'Legendary Explorer Dajan' }, {}, {}] }, {}, { phase: 3 });
    g.on(/Dajan/, 'Cool Cheese', { kind: 'cardGallery' }); await g.heroFx(0, 0); return [g.ps[0].hand.includes('Quick Attack'), g.prompts.some(p => /more Gold/i.test(p.msg || ''))];
  },
  // Cloudy Slime fragt nur, wenn die Creature irgendwo liegen darf
  cloudy: async () => {
    const r = [];
    for (const c of ['Great Immortal Hydra', 'Guardian Beast Hou', 'Bird']) {
      const g = await game({ hand: ['Cloudy Slime', c], discard: ['Fireball'], heroes: [{ abil: [SU] }, { sup: /Hydra/.test(c) ? [c] : [] }, {}] }, {}, { phase: 3 });
      await g.play(0, 'Cloudy Slime', { hero: 0, slot: 0 }); r.push([c, fragen(g, /Cloudy/) > 0]);
    }
    return r;
  },
  // Cute Cat: „from anywhere" — auch aus dem Gelöscht-Stapel (Yang) und im Tausch (Crum), beim Beschwören genau einmal
  cuteCat: async () => {
    const r = [], K = 'Cute Cat';
    let g = await game({ heroes: [{ abil: [SU], sup: ['Guardian Beast Yang'] }, {}, {}] }, { deleted: [K] }, { phase: 2 }); g.on(/Yang/, { selectedIndices: [0], selectedCards: [K] }, { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0); await g.settle(); r.push(g.ps[1].discardPile.length);
    g = await game({ hand: [K], discard: ['Aligning Goals'], heroes: [{ abil: [SU], sup: ['Crum, the Class Pet'] }, {}, {}] }, {}, { phase: 2 }); g.on(/Crum/, [K], { kind: 'handPick' }); await g.creature(0, 0, 0); await g.settle(); r.push(g.ps[0].discardPile.length);
    g = await game({ hand: [K], heroes: [{ abil: [SU] }, {}, {}] }, {}, { phase: 3 }); await g.play(0, K, { hero: 0 }); await g.settle(); r.push(g.ps[0].discardPile.length);
    return r;
  },
  // Lawn Gnome nennt die wirksame Stufe (Rocky Slime −1)
  gnom: async () => {
    const G = 'Inconspicuous Lawn Gnome', g = await game({ hand: ['Rocky Slime'], heroes: [{ abil: [SU], sup: [G] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Gnome/, 'lvl3', { always: true }); await g.creature(0, 0, 0); await g.phase(3); g.on(/Rocky/, G, { kind: 'cardGallery' }); g.on(/Rocky/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Rocky Slime', { hero: 0, slot: 1 });
    await g.end(); await g.end(); g.prompts.length = 0; const stufe = g.e.kreaturLevelJetzt(g.inst(0, 0, 0)); await g.creature(0, 0, 0); return [stufe, /currently 2/.test(g.prompts[0]?.msg || '')];
  },
  // Slippery Polar und Pavi beschwören auch Reaction-Creatures aus der Hand
  reaktionsCreature: async () => {
    const W = 'Wendy, the Shy Girl', r = [];
    let g = await game({ hand: [W], heroes: [{ abil: [SU], sup: ['Loving Puppet Pavi'] }, {}, {}] }, {}, { phase: 2 }); g.on(/Pavi/, { heroIdx: 0, cardName: W, handIndex: 0, zoneSlot: 1 }, { kind: 'heroAction' }); r.push(await g.creature(0, 0, 0), g.sup(0)[0][1]);
    g = await game({ hand: [W], heroes: [{ abil: [SU] }, { abil: [SU], sup: ['Slippery Polar'] }, {}] }, {}, { start: false }); await g.run(g.e.startTurn()); await g.settle(); r.push(g.prompts.find(p => p.kind === 'heroAction')?.ep?.eligibleCards || null);
    return r;
  },
  // Shroomasaurs Zusatzname zählt beim Opfer für Rook of Kings [W] und Trident Spirit
  zusatzname: async () => {
    const r = [], S = 'Shroomasaur', TS = 'Trident Spirit - Hammer Absorbed';
    let g = await game({ area: 'Board of Kings', deck: ['Bishop of Kings [B]', 'Queen of Kings [B]'], heroes: [{ sup: ['Rook of Kings [W]'] }, { sup: [S] }, { sup: ['Knight of Kings [B]'] }] }, {}, { phase: 2 });
    g.on(/Shroom/, 'Pawn of Kings [W]', { kind: 'cardNamePicker' }); await g.creature(0, 1, 0); await g.run(g.e.resolveSacrificeCost({ _engine: g.e, cardOwner: 0, card: g.inst(0, 0, 0) }, { minCount: 1, maxCount: 1, requiredInstIds: [g.inst(0, 1, 0).id] })); await g.settle(); r.push(fragen(g, /Rook of Kings/) > 0);
    g = await game({ hand: [TS], heroes: [{ abil: [SU], sup: ['Spirit of the Shattered Trident', S] }, {}, {}] }, {}, { phase: 2 }); r.push(await g.play(0, TS, { hero: 0, slot: 2 }));
    g.on(/Shroom/, 'Spirit of the Relic Hammer', { kind: 'cardNamePicker' }); await g.creature(0, 0, 1); r.push(await g.play(0, TS, { hero: 0, slot: 2 })); return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
