'use strict';
// Hilfsprozess zu `abschluss-u.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Eine zweite Kopie im selben Zug wirkt normal, wenn nur die erste nach der Zielwahl negiert wurde (Whirlwind Strike, Duel, Chain Lightning)
  zweiteKopie: async () => {
    const r = [], gift = { poisoned: { appliedTurn: 4, appliedBy: 0, stacks: 1 } };
    for (const [k, schule] of [['Whirlwind Strike', KF], ['Duel', KF], ['Chain Lightning', DM]]) {
      const g = await game({ hand: [k, k], heroes: [{ name: 'Reiza, the Chief Tormentor', hp: 900, maxHp: 900, abil: [schule] }] }, { hand: ['Divine Gift of Rain'], heroes: [{ hp: 1200, maxHp: 1200, st: gift, abil: [DE, MA, DM] }, { hp: 1200, maxHp: 1200, st: gift }, { hp: 1200, maxHp: 1200, st: gift }] }, { phase: 3 });
      g.on(/different Action|additional Action/, { cancelled: true }, { kind: 'heroAction', always: true });
      const hp = () => [0, 1, 2].reduce((s, i) => s + g.hp(1, i), 0), a = hp(); await g.play(0, k, { hero: 0 }); const b = hp(); const ok = await g.play(0, k, { hero: 0 }); r.push([k, a - b, ok, b - hp()]);
    }
    return r;
  },
  // Wer die Zielwahl abbricht, behält Karte, Action und „1 per turn", auch wenn vorher ein eigener Creature-Effekt negiert wurde (Trap Sabotage, Treasure Theft, Vengeful Attack)
  abbruchNachNegation: async () => {
    const r = [];
    for (const [k, schule] of [['Trap Sabotage', DM], ['Treasure Theft', DE]]) {
      const g = await game({ hand: [k, BIRD], heroes: [{ abil: [schule], sup: ['Cannon Tower', '', ''] }] }, { heroes: [{ abil: [DM, MA, DE], sur: 'Rolling Boulder', sup: ['', 'Vampiric Sword', ''] }, { sur: 'Booby Trap' }] }, { phase: 2 });
      g.on(/Rolling Boulder/, 'yes', { p: 1 }); g.on(/./, null, { p: 1, always: true }); g.on(/Cannon Tower/, 'hero-1-0', { p: 0, kind: 'target' }); await g.creature(0, 0, 0);
      await g.phase(3); g.on(/./, null, { p: 0, always: true }); await g.play(0, k, { hero: 0 }); r.push([k, g.ps[1].discardPile.includes('Rolling Boulder'), g.ps[0].hand.includes(k), g.gs.currentPhase]);
    }
    const g = await game({ hand: ['Vengeful Attack'], heroes: [{ abil: [KF], sup: ['Cannon Tower', 'Pet Snake', ''] }] }, { heroes: [{ abil: [DM, MA, DE], sur: 'Rolling Boulder', sup: ['Cannon Tower', '', ''] }] }, { phase: 2 });
    g.on(/Rolling Boulder/, 'yes', { p: 1 }); g.on(/Cannon Tower/, 'hero-1-0', { p: 0, kind: 'target' }); await g.creature(0, 0, 0); await g.end();
    g.on(/Cannon Tower/, 'equip-0-0-1', { p: 1, kind: 'target' }); await g.creature(1, 0, 0); await g.end(); await g.phase(3);
    g.on(/Vengeful/, null, { p: 0 }); await g.play(0, 'Vengeful Attack', { hero: 0 }); r.push(['Vengeful Attack', g.ps[0].hand.includes('Vengeful Attack'), g.state[0].blockedSpells.includes('Vengeful Attack')]);
    return r;
  },
  // Ein negierter Creature-Effekt lässt den nächsten Kettenblitz (Bottled Lightning, Qinglong) nicht nach dem ersten Ziel abreißen, und ein danach ausgelöster Jumpscare wirkt
  kettenblitz: async () => {
    const r = [];
    for (const wer of ['Bottled Lightning', 'Cardinal Beast Qinglong']) {
      const g = await game({ hand: ['Bottled Lightning'], heroes: [{ sup: ['Elven Archer', 'Cardinal Beast Qinglong', ''] }] }, { heroes: [{ hp: 900, maxHp: 900, abil: [DM, MA, DE], sur: 'Frost Rune' }, {}, {}] }, { phase: 2 });
      g.on(/Frost Rune/, 'yes', { p: 1, always: true }); g.on(/Elven Archer/, 'hero-1-0', { p: 0, kind: 'target' }); await g.creature(0, 0, 0); const h = [0, 1, 2].map(i => g.hp(1, i));
      g.on(/./, ['hero-1-0', 'hero-1-1', 'hero-1-2'], { p: 0, kind: 'target', always: true });
      if (wer === 'Bottled Lightning') await g.play(0, wer); else await g.creature(0, 0, 1);
      r.push([wer, g.ps[1].discardPile.includes('Frost Rune'), h.map((x, i) => x - g.hp(1, i))]);
    }
    const g = await game({ heroes: [{ sup: ['Cannon Tower', 'Elven Archer', ''] }] }, { heroes: [{ abil: [DM, MA, DE], sur: 'Frost Rune' }, { abil: [DM, MA, DE], sur: 'Jumpscare' }] }, { phase: 2 });
    g.on(/Frost Rune|Jumpscare/, 'yes', { p: 1, kind: 'confirm', always: true }); let n = 0; g.on(/./, (ep) => ep.ownerIdx === 0 ? (n++ ? ['hero-1-1'] : ['hero-1-0']) : ['hero-0-1'], { kind: 'target', always: true });
    await g.creature(0, 0, 0); await g.creature(0, 0, 1); r.push(['Jumpscare', g.ps[1].discardPile.includes('Jumpscare'), !!g.ps[0].heroes[1].statuses.stunned]);
    return r;
  },
  // Party Crasher: hat die negierte Karte die Hauptaktion genommen, gibt es die zusätzliche Action auch bei Karten, die sonst „as an additional Action" zählen; wird die Ersatzaktion wieder negiert, kommt die nächste sofort
  partyCrasher: async () => {
    const r = [];
    for (const k of ['Calm Diatribe', 'Divine Gift of Skill']) {
      const g = await game({ hand: [k, BIRD, 'Quick Attack'], heroes: [{ abil: [DE, MA, DM] }, { sup: ['Vampiric Sword', '', ''] }] }, { hand: ['Party Crasher'], heroes: [{ abil: [KF, DE] }] }, { phase: 3 });
      g.on(/Party Crasher/, 'yes', { p: 1, kind: 'confirm' }); g.on(/./, (ep) => ep.eligibleCards ? { cancelled: true } : [(ep.validTargets.find(t => t.owner === 0 && !t.ineligible) || ep.validTargets[0]).id], { p: 0, always: true });
      await g.play(0, k, { hero: 0 }); r.push([k, g.gs.currentPhase, zahl(g, /You may immediately perform/)]);
    }
    const g = await game({ hand: ['Fireball', 'Heal', BIRD], heroes: [{ hp: 300, abil: [DM, SU, SM] }] }, { hand: ["The Master's Plan", 'Party Crasher'], heroes: [{ abil: [KF, DE] }] }, { phase: 3 });
    g.on(/Party Crasher|Master/, 'yes', { p: 1, kind: 'confirm', always: true }); g.on(/different Action/, { cardName: 'Heal', heroIdx: 0, handIndex: 0 }, { kind: 'heroAction' }); g.on(/additional Action/, { cancelled: true }, { kind: 'heroAction' }); g.on(/Heal/, 'hero-0-0', { p: 0, kind: 'target' });
    await g.play(0, 'Fireball', { hero: 0 }); r.push([g.ps[1].discardPile.slice(), g.prompts.filter(p => p.kind === 'heroAction').length]);
    return r;
  },
  // Ein negiertes ANLEGEN einer Ability gibt keine Ersatzaktion (es hat keine Action gekostet), auch bei Abilities, deren Effekt eine Action kostet
  abilityAnlegen: async () => {
    const g = await game({ hand: ['Adventurousness', BIRD], heroes: [{ abil: [SM] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }] }, { phase: 2 });
    g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); await g.play(0, 'Adventurousness', { hero: 0, slot: 1 });
    return [g.ps[1].discardPile.includes("The Master's Plan"), g.prompts.filter(p => p.kind === 'heroAction').length];
  },
  // Eine negierte Beschwörung verbraucht „1 per turn" (500 Piranhas, Queen of Kings [W]) und zählt für „not summoned yet this turn" (Knight of Kings [W], Coreling) und Baby Spiders eine Zusatzaktion
  beschwoerungsLimits: async () => {
    const r = [];
    for (const [k, x, extra] of [['500 Piranhas in a Monster Suit', 2], ['Queen of Kings [W]', 2], ['Knight of Kings [W]', 3], ['Coreling', 2], ['Baby Spider', 2, 'Cute Spider']]) {
      const g = await game({ hand: [k, k], heroes: [{ abil: [SM], sup: ['', extra || '', ''] }, { abil: [SM] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE, MA, DM], sup: [BIRD, BIRD, ''] }] }, { phase: x });
      g.ps[0]._defeatedOppTargetTurn = g.gs.turn; g.on(/Knight/, { optionId: 'normal' }, { p: 0, kind: 'optionPicker', always: true }); g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true });
      const a = await g.play(0, k, { hero: 0, slot: 0 }); if (x === 3) g.gs.currentPhase = 4; r.push([k, a, g.ps[1].discardPile.includes('Off Duty'), await g.play(0, k, { hero: 1, slot: 0 })]);
    }
    return r;
  },
  // Eraser Beam ist nach einem negierten Spell nicht mehr spielbar, und nach einem negierten Eraser Beam kein weiterer Spell
  eraserBeam: async () => {
    const r = [];
    for (const [a, b] of [['Fireball', 'Eraser Beam'], ['Eraser Beam', 'Fireball']]) {
      const g = await game({ hand: [a, b, BIRD], heroes: [{ abil: [DM, SM] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [DE] }] }, { phase: 3 });
      let da = null; g.on(/different Action/, (ep) => { da = ep.eligibleCards.slice(); return { cancelled: true }; }, { kind: 'heroAction', always: true });
      await g.play(0, a, { hero: 0 }); g.gs.currentPhase = 3; g.ps[0].heroesActedThisTurn = []; g.ps[0]._actionsPlayedThisPhase = 0; r.push([a, da, b, await g.play(0, b, { hero: 0 })]);
    }
    return r;
  },
  // „discard/remove … to choose a target": wird der Effekt nach der Zielwahl negiert, bleibt der Preis bezahlt (Spinor, Invader, Cheeky Monkee, Siphem, Deep-Drowned Waflav); ein Abbruch der Zielwahl kostet nichts
  preisBezahlt: async () => {
    const r = [];
    for (const [k, held] of [['Gigantisaur Spinor'], ['Invader from the Cosmic Depths'], ['Cheeky Monkee'], ['Siphem, the Deepsea Demon', 1], ['Deep-Drowned Waflav', 1]]) for (const abbruch of [0, 1]) {
      const g = await game({ hand: ['Fireball', 'Heal', BIRD], heroes: [held ? { name: k } : { sup: [k, '', ''] }] }, { hand: abbruch ? [] : ['Dream Dust'], heroes: [{ abil: [DE, MA, KF], sup: ['Dragsparov, the King of Dragons', '', ''] }] }, { phase: 2 });
      const h = g.ps[0].heroes[0]; h.deepseaCounters = 4; for (const i of g.e.cardInstances) if (i.name.startsWith('Dragsparov')) i.counters.attachedHero = 'Gon, the Frostbringer';
      h._investCounters = 4; const { getEvo, setEvo } = require('../cards/effects/_waflav-shared'); if (held) setEvo(h, 4);
      const stand = () => [g.ps[0].hand.length, h.deepseaCounters || 0, getEvo(h), h._investCounters].join('/'), v = stand();
      g.on(/different|additional Action/, { cancelled: true }, { kind: 'heroAction', always: true }); g.on(/./, abbruch ? null : 'equip-1-0-0', { p: 0, kind: 'target', always: true }); g.on(/./, (ep) => ({ optionId: ep.options.find(o => !o.disabled).id }), { p: 0, kind: 'optionPicker', always: true });
      if (held) await g.heroFx(0, 0); else await g.creature(0, 0, 0); r.push([k, abbruch ? 'abgebrochen' : g.ps[1].discardPile.includes('Dream Dust'), v, stand()]);
    }
    return r;
  },
  // „You may spend your Action …": wird die Aktivierung von Plant Golem, The Creepy Clown of Heaven oder The Spawn Mother negiert, ist die Action verbraucht
  aktionAlsPreis: async () => {
    const r = [];
    for (const k of ['Plant Golem', 'The Creepy Clown of Heaven', 'The Spawn Mother']) {
      const g = await game({ hand: [BIRD, 'Heal', 'Quick Attack'], heroes: [{}, { sup: [k, '', ''] }] }, { heroes: [{ abil: [KF], sur: 'Assault for Teocuilatl', sup: [BIRD, BIRD, BIRD] }, { sup: [BIRD, BIRD, BIRD] }] }, { phase: 3 });
      g.on(/Assault/, 'yes', { p: 1, always: true }); await g.creature(0, 1, 0); r.push([k, g.ps[1].discardPile.includes('Assault for Teocuilatl'), g.gs.currentPhase, g.ps[0].heroesActedThisTurn.slice()]);
    }
    return r;
  },
  // Mission of the Light Brigade: eine negierte Attack, Creature oder Quick Attack verbraucht ihre Ladung wie eine aufgelöste
  missionLadung: async () => {
    const r = [];
    for (const k of ['Trunk Sand', BIRD, 'Quick Attack', 'Aggressive Town Guard']) {
      const g = await game({ hand: ['Mission of the Light Brigade', k, k], heroes: [{ abil: [KF, SM] }, { abil: [SU, ['Support Magic']] }] }, { heroes: [{ abil: [DE] }] }, { phase: 3 });
      g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); await g.play(0, 'Mission of the Light Brigade', { hero: 1 }); g.give(1, "The Master's Plan"); const v = g.ps[0]._missionCharges;
      await g.play(0, k, { hero: 0, slot: 0 }); r.push([k, g.ps[1].discardPile.includes("The Master's Plan"), v, g.ps[0]._missionCharges]);
    }
    return r;
  },
  // Wird die zweite Action einer Action Phase (Attack/Spell) in der Kette negiert, endet die Action Phase
  zweiteAktionNegiert: async () => {
    const r = [], gift = { poisoned: { appliedTurn: 4, appliedBy: 0, stacks: 1 } };
    for (const [a, b] of [['Trunk Sand', 'Trunk Sand'], ['Trunk Sand', BIRD]]) {
      const g = await game({ hand: [a, b, BIRD], heroes: [{ name: 'Reiza, the Chief Tormentor', abil: [KF, SM] }] }, { heroes: [{ abil: [DE], st: gift }, { st: gift }, { st: gift }] }, { phase: 3 });
      g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); g.on(/Trunk Sand/, 'hero-1-1', { kind: 'target', always: true }); await g.play(0, a, { hero: 0 }); const v = g.gs.currentPhase; g.give(1, "The Master's Plan"); await g.play(0, b, { hero: 0, slot: 0 });
      r.push([b, g.ps[1].discardPile.includes("The Master's Plan"), v, g.gs.currentPhase]);
    }
    return r;
  },
  // Party Crasher negiert die Wahl eines eigenen Heroes: You! Help! merkt sich den gewählten Helfer, Greatmaw Shark hat sein Opfer gebracht, Luna Kiai bleibt aufgedeckt, Stormkissed Waflav ist abgeworfen
  heldGewaehlt: async () => {
    const PC = { hand: ['Party Crasher'], heroes: [{ abil: [KF] }] }, r = [];
    let g = await game({ hand: ['You! Help!', 'You! Help!'], heroes: [{ abil: [KF, MA] }, { name: null }, {}] }, PC, { phase: 2 });
    g.on(/Party Crasher/, 'yes', { p: 1, always: true }); await g.play(0, 'You! Help!', { hero: 0 }); r.push([g.ps[1].discardPile.includes('Party Crasher'), await g.play(0, 'You! Help!', { hero: 0 })]);
    g = await game({ heroes: [{ sup: ['Greatmaw Shark', BIRD, ''] }, {}] }, PC, { phase: 2 });
    g.on(/Party Crasher/, 'yes', { p: 1, always: true }); g.on(/Greatmaw Shark(?! . Sacrifice)/, 'hero-0-1', { kind: 'target' }); g.on(/Sacrifice/, 'equip-0-0-1', { kind: 'target' }); await g.creature(0, 0, 0); r.push([g.ps[1].discardPile.includes('Party Crasher'), g.sup(0)[0]]);
    g = await game({ hand: ['Luna Kiai'], heroes: [{}, {}] }, PC, { phase: 2 });
    g.on(/Party Crasher/, 'yes', { p: 1, always: true }); g.on(/Luna/, 'hero-0-1', { kind: 'target' }); await g.handFx(0, 'Luna Kiai'); r.push([g.ps[1].discardPile.includes('Party Crasher'), g.e.cardInstances.some(c => c.name === 'Luna Kiai' && c.counters._revealedThisTurn), !!g.ps[0].heroes[1].statuses.burned]);
    g = await game({ hand: ['Stormkissed Waflav'], heroes: [{ name: 'Waflav, the Metamorphing Monstrosity' }] }, PC, { phase: 2 });
    g.on(/Party Crasher/, 'yes', { p: 1, always: true }); g.on(/Stormkissed/, 'hero-0-0', { kind: 'target' }); await g.handFx(0, 'Stormkissed Waflav'); r.push([g.ps[1].discardPile.includes('Party Crasher'), g.ps[0].hand.includes('Stormkissed Waflav')]);
    return r;
  },
  // Auch ausgelöste Effekte zahlen mit der Zielwahl: Smug Mastermind Antonia (Abwurf) und Priest of Luna (zurückgemischt, „once per turn" verbraucht) nach einer Negation durch Dream Dust
  ausgeloesterPreis: async () => {
    const r = [], P = (n) => ({ hand: Array(n).fill('Dream Dust'), heroes: [{ abil: [DE, MA, KF], sup: ['Dragsparov, the King of Dragons', '', ''] }] });
    for (const k of ['Smug Mastermind Antonia', 'Priest of Luna']) {
      const g = await game({ hand: ['Heal', 'Fireball'], discard: [BIRD, 'Cute Bird', 'Archer', 'Cute Dog'], heroes: [{ sup: [k, BIRD, ''] }] }, P(1), { phase: 2 });
      for (const i of g.e.cardInstances) if (i.name.startsWith('Dragsparov')) i.counters.attachedHero = 'Gon, the Frostbringer'; else if (i.name === k && k.startsWith('Smug')) Object.assign(i.counters, { attachedHero: 'Cool Rescuer Monia', currentHp: 250, maxHp: 250 });
      const v = [g.ps[0].hand.length, g.ps[0].discardPile.length]; g.on(/Dream Dust/, 'yes', { p: 1, always: true }); g.on(/./, 'equip-1-0-0', { p: 0, kind: 'target', always: true }); g.on(/Priest/, 'yes', { p: 0, kind: 'confirm', always: true });
      const treffer = () => g.run(g.e.actionDealCreatureDamage({ name: 'X', owner: 1 }, g.e.cardInstances.find(c => c.name === BIRD && c.zone === 'support'), 10, 'other', { sourceOwner: 1 }));
      await treffer(); r.push([k, g.ps[1].discardPile.includes('Dream Dust'), v, [g.ps[0].hand.length, g.ps[0].discardPile.length], g.sup(1)[0][0]]);
    }
    return r;
  },
  // Ein Effekt, der einen Hero nur wählt und keinen Schaden macht (Surprise abgelehnt), verbraucht das Surprise-Fenster des nächsten Effekts nicht: Booby Trap wird beim folgenden Treffer wieder angeboten
  surpriseFenster: async () => {
    const r = [];
    for (const vorher of [0, 1]) {
      const g = await game({ heroes: [{ sup: ['Skeleton Death Knight', 'Archer', ''] }] }, { heroes: [{ hp: 900, maxHp: 900, sur: 'Booby Trap', abil: [DE, MA, DM] }] }, { phase: 2 });
      let n = 0; g.on(/Booby Trap/, () => { n++; return { cancelled: true }; }, { p: 1, always: true }); g.on(/Death Knight/, 'hero-1-0', { kind: 'target' });
      if (vorher) await g.creature(0, 0, 0); const a = n; await g.run(g.e.actionDealDamage(g.e.cardInstances.find(c => c.name === 'Archer'), g.ps[1].heroes[0], 50, 'creature')); r.push([vorher, a, n - a]);
    }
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
