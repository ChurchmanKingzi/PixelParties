'use strict';
// Hilfsprozess zu `abschluss-mq.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Unter „You can only control 1" bietet Necromancy keine zweite Kopie an, die zweite Handkopie ist grau und wird vom Server abgelehnt (Albrecht, Ellie, Celia, Crum, Ethan, Tobi)
  nurEine: async () => {
    const r = [], anzahl = (g, c) => g.sup(0).flat().filter(x => x === c).length;
    for (const c of ['Albrecht, the Nerd', 'Ellie, the Class President', 'Celia, the Class Clown', 'Crum, the Class Pet', 'Ethan, the Prodigy', 'Tobi, the Average Student']) {
      const g = await game({ discard: [c], heroes: [{ abil: [['Necromancy'], SM], sup: [c] }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0);
      const h = await game({ hand: [c], heroes: [{ abil: [SM, MA, DE] }, { abil: [SU, DM, SM], sup: [c] }] }, {}, { phase: 3 });
      r.push([c, anzahl(g, c), JSON.stringify(h.state[0].heroPlayableCards).includes(c), await h.play(0, c, { hero: 0, slot: 1 })]); }
    return r;
  },
  // Beschwörungsort und Beschwörungsregel gelten auch unter The Creepy Clown of Heaven und seiner Nachwirkung: Plant Golem, Stowaway, Elusive Hind, Hot Skull Potato landen beim Gegner, Gigantisaur Chimera beendet den Zug, Cardinal Beasts sind unberührbar; Necromancy bietet Plant Golem nicht an
  clownOrt: async () => {
    const r = [];
    for (const c of ['Plant Golem', 'Stowaway', 'Elusive Hind', 'Hot Skull Potato']) for (const m of [0, 1]) { const g = await game({ hand: [c], heroes: [{ abil: [SM, DE, DM] }, { sup: [m ? 'The Creepy Clown of Heaven' : ''] }] }, {}, { phase: 3 });
      if (!m) g.gs._creatureEffectsNegated = { turn: g.gs.turn, source: 0 };
      const ziel = { owner: 1, heroIdx: 0, slotIdx: 1 }; g.on(new RegExp(c), ziel, { kind: 'zonePick' }); g.gs._chillyWizardHint = { 0: { ownerIdx: 1, heroIdx: 0, slotIdx: 1 } };
      await g.play(0, c, { hero: 0, slot: 1 }); r.push([c, m, g.sup(1)[0][1], g.sup(0)[0][1], !!g.ps[1].heroes[0].statuses.negated]); }
    for (const c of ['Gigantisaur Chimera', 'Cardinal Beast Baihu']) { const g = await game({ heroes: [{}, { sup: ['The Creepy Clown of Heaven'] }] }, {}, { phase: 2 });
      const p = await g.run(g.e.summonCreatureWithHooks(c, 0, 0, 0, { source: 'x', skipBeforeSummon: true, isPlacement: true, wiederbelebung: true })); await g.settle(); g.e.sync(); await g.settle(); r.push([c, g.gs.activePlayer, !!p.inst.counters._cardinalImmune]); }
    const n = await game({ discard: ['Plant Golem'], heroes: [{ abil: [['Necromancy'], SM] }] }, {}, { phase: 2 }); await n.freeAbility(0, 0, 0); r.push(['Necromancy', n.sup(0)[0][0]]);
    return r;
  },
  // Dauerhafte Eigenschaften überstehen eine negierte Beschwörung: Royal Corgi (Necromancy) erhöht das Handlimit, sobald die Negation endet; SnowItAll und Thaw Blader dürfen wirken, wenn der Clown im selben Zug geht; Sentient Bomb Golems zählt auch unter dem Clown als beschworen
  clownStempel: async () => {
    const r = [];
    const g = await game({ hand: Array(9).fill(BIRD), discard: ['Royal Corgi'], heroes: [{ abil: [['Necromancy', 'Necromancy', 'Necromancy'], SM] }] }, {}, { phase: 2 }); await g.freeAbility(0, 0, 0); await g.end(); const a = g.ps[0].hand.length; await g.end(); await g.end(); r.push([a, g.ps[0].hand.length]);
    for (const c of ['Mischief Militia - SnowItAll', 'Mischief Militia - Thaw Blader']) { const h = await game({ hand: [c, BIRD], heroes: [{ abil: [SM, DM, DE] }, { sup: ['The Creepy Clown of Heaven'] }] }, { heroes: [{ st: { frozen: { duration: 2 } } }] }, { phase: 3 }); await h.play(0, c, { hero: 0, slot: 0 });
      const inst = h.inst(0, 1, 0); h.e.zoneEntnehmen(h.ps[0], 1, 0, 'The Creepy Clown of Heaven'); h.e._untrackCard(inst.id); h.e.sync(); await h.phase(4); r.push([c, h.e.beschwoerungsSchlaf(h.inst(0, 0, 0))]); }
    const k = await game({ hand: ['Sentient Bomb Golems', 'Sentient Bomb Golems'], heroes: [{ abil: [SM] }, { sup: ['The Creepy Clown of Heaven'] }] }, {}, { phase: 3 }); await k.play(0, 'Sentient Bomb Golems', { hero: 0, slot: 0 }); r.push(k.ps[0]._golemSummonTurn === k.gs.turn);
    return r;
  },
  // Golden Ladybug gibt ihren Bonus in jeder Resource Phase, auch in jeder Wiederholung durch Fun-Fun Circus Director
  ladybug: async () => {
    const r = [];
    for (const n of [0, 15, 30]) { const g = await game({ heroes: [{ sup: ['Golden Ladybug', 'Fun-Fun Circus Director'] }] }, {}, { start: false }); g.inst(0, 0, 1).counters.applause = n; g.on(/Golden Ladybug/, { optionId: 'gold' }, { p: 0, always: true }); await g.run(g.e.startTurn()); await g.settle(); r.push([zahl(g, /Golden Ladybug/), g.ps[0].gold]); }
    return r;
  },
  // Super Fan legt die aufgedeckte Ability auch an einen übernommenen Hero an; stehen eigene und übernommene zur Wahl, wird der Hero angeklickt
  fan: async () => {
    const r = [], voll = [['Charme'], ['Decay Magic'], ['Navigation']];
    for (const m of [0, 1]) { const g = await game({ deck: ['Fighting'], heroes: [{ abil: voll, sup: ['Super Fan'] }, { abil: m ? [] : voll }, { abil: voll }] }, {}, { phase: 2 }); await klau(g, 0, 1, 0);
      g.on(/Super Fan \|/, ['hero-1-0'], { kind: 'target' }); await g.creature(0, 0, 0); r.push([g.ps[1].abilityZones[0][0], g.ps[0].abilityZones[1][0], zahl(g, /Super Fan/), g.inv.length]); }
    return r;
  },
  // Slave Trader deckt eine Creature mit eigenem Ort auf: zur Wahl stehen ihre Zonen (jeder Hero bzw. Heroes des Gegners), mit einer einzigen Frage; unter Knight of Kings [B] fragt er gar nicht nach einer Zone
  trader: async () => {
    const r = [];
    for (const c of ['Stowaway', 'Mischief Militia - Chilly Wizard', 'Plant Golem', BIRD]) { const g = await game({ deck: [c], heroes: [{ abil: [SM, DE], sup: ['Slave Trader'] }] }, {}, { phase: 2 }); let z = null;
      g.on(/./, (ep) => { z = (z || 0) + ep.zones.length; return ep.zones.find(x => x.owner === 1 && x.heroIdx === 1) || ep.zones[0]; }, { kind: 'zonePick', always: true }); await g.creature(0, 0, 0); r.push([c, z, g.sup(1)[1], g.sup(0)[0], zahl(g, /./), g.inv.length]); }
    const k = await game({ deck: [BIRD], heroes: [{ abil: [SM], sup: ['Slave Trader'] }] }, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, { phase: 2 }); await k.creature(0, 0, 0); r.push([k.prompts.filter(p => p.kind === 'zonePick').length, zahl(k, /top or/i) || k.prompts.length, k.sup(0)[0]]);
    return r;
  },
  // Auch jeder andere Effekt, der Stowaway oder Chilly Wizard beschwört (geschenkte Action, Beschwörung aus der Ablage), lässt die Zone jedes Heroes wählen; „place" nicht, und Necromancy bietet sie gar nicht an
  ortBeiEffekt: async () => {
    const r = [];
    for (const c of ['Stowaway', 'Mischief Militia - Chilly Wizard']) for (const art of ['summon', 'place', 'Coffee', 'Necromancy']) { const g = await game({ hand: art === 'Coffee' ? ['Coffee', c] : [], discard: art === 'Coffee' ? [] : [c], heroes: [{ abil: art === 'Necromancy' ? [['Necromancy', 'Necromancy'], SM, DE] : [SM, DE], st: art === 'Coffee' ? { burned: { appliedTurn: 1, appliedBy: 1 } } : null }] }, {}, { phase: 2 });
      g.on(/./, (ep) => ep.zones.find(x => x.owner === 1) || ep.zones[0], { kind: 'zonePick', always: true }); if (art === 'Coffee') { sofort(g, c); g.on(/Coffee \|/, ['hero-0-0'], { kind: 'target' }); await g.play(0, 'Coffee'); }
      else if (art === 'Necromancy') await g.freeAbility(0, 0, 0); else await g.run(g.e.summonFromDiscard(0, 0, c, 0, 0, { mode: art, source: 'x' }));
      await g.settle(); r.push([c, art, g.sup(1)[0][0], g.sup(0)[0][0], !!g.ps[1].heroes[0].statuses.negated, g.inv.length]); }
    return r;
  },
  // Mountain Boars aus der Ablage kosten auch in der Action Phase nie die Hauptaktion: der Preis ist die Area; ebenso die gelöschte Fourth Circle of Hell
  eber: async () => {
    const r = [];
    for (const a of ['Blood Rock', 'The Fourth Circle of Hell']) { const g = await game({ hand: [BIRD], discard: ['Mountain Boars'], area: a, heroes: [{ abil: [SM, DM, DE] }] }, {}, { phase: 3 });
      g.on(/Boars \|/, ['area-0-0'], { kind: 'target' }); g.on(/Boars/, { owner: 0, heroIdx: 0, slotIdx: 0 }, { kind: 'zonePick' }); await g.discardFx(0, { instId: g.e.getActivatableDiscardCards(0)[0].instId }); await g.settle(); r.push([a, g.sup(0)[0], g.gs.currentPhase, g.gs.areaZones[0], await g.play(0, BIRD, { hero: 0, slot: 1 }), g.gs.currentPhase]); }
    return r;
  },
  // Knight of Kings [B] sperrt das Potion Deck nicht („their deck" ist nur das Main Deck, Entscheidung 182): Potion Juggler, Future Tech Potion Launcher, Tuscan Mystic, Colored Snow, Pinta und Chaos-Diamond arbeiten wie ohne ihn
  trankdeck: async () => {
    const r = [], P = ['Healing Potion', 'Acid Vial', 'Healing Potion', 'Acid Vial'];
    for (const x of [{}, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }]) { const z = [];
      let g = await game({ potions: P, heroes: [{ sup: ['Potion Juggler'] }] }, x, { phase: 2 }); await g.creature(0, 0, 0); z.push(g.ps[0].potionDeck.length);
      g = await game({ potions: P, discard: ['Future Tech Potion Launcher'], heroes: [{ sup: ['Future Tech Potion Launcher'] }] }, x, { phase: 2 }); await g.equip(0, 0, 0); z.push(g.ps[0].potionDeck.length);
      g = await game({ potions: P, heroes: [{ sup: ['Tuscan Mystic'] }] }, x, { phase: 2, def: 'no' }); await g.run(g.e.actionDrawFromPotionDeck(0, 1)); z.push(zahl(g, /Tuscan Mystic/), g.ps[0].potionDeck.length);
      g = await game({ potions: P, heroes: [{ sup: ['Mischief Militia - Colored Snow'] }] }, x, { phase: 2, def: 'no' }); await g.run(g.e.addHeroStatus(1, 0, 'frozen', { duration: 1, appliedBy: 0 })); await g.settle(); z.push(zahl(g, /Colored Snow/));
      for (const [h, p] of [['Pinta, the Singing Ship', BIRD], ['Chaos-Diamond, the Cracked Keeper', 'Fireball']]) { g = await game({ potions: [p, p], heroes: [{ name: h, abil: [SM] }] }, x, { phase: h[0] === 'P' ? 2 : 3 }); g.ps[0].heroes[0]._startingHeroOf = 0; z.push([!!(await g.heroFx(0, 0)), g.ps[0].potionDeck.length]); }
      r.push(z); }
    return r;
  },
  // Mana Beacon: den Pollution-Spell danach darf jeder eigene Hero wirken, der ihn benutzen kann
  beacon: async () => {
    const r = [];
    for (const hand of [[], [BIRD]]) { const g = await game({ hand: ['Mana Beacon', 'Acid Rain', ...hand], heroes: [{ abil: [SU] }, { abil: [DE, DM, MA] }] }, {}, { phase: 3 });
      g.on(/./, (ep, g) => ({ cardName: 'Acid Rain', heroIdx: 1, handIndex: g.ps[0].hand.indexOf('Acid Rain') }), { kind: 'heroAction', always: true }); r.push([JSON.stringify(g.state[0].heroPlayableCards.own[0]), await g.play(0, 'Mana Beacon', { hero: 0 }), g.gs.areaZones[0], g.ps[0].hand, g.inv.length]); }
    return r;
  },
  // Unter Knight of Kings [B] fragen die Harpyformer nicht mehr nach einer Suche, die nichts finden darf
  harpyien: async () => {
    const r = [];
    for (const [c, a] of [['Metal Harpyformer', 'Fighting'], ['Ska Harpyformer', 'Performance'], ['Shanty Harpyformer', 'Navigation'], ['Harpyformer Choir', 'Summoning Magic']]) for (const x of [{}, { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }]) { const g = await game({ hand: [c], deck: [a], heroes: [{ abil: [SM] }] }, x, { phase: 2 }); await g.play(0, c, { hero: 0, slot: 0 }); r.push([c, zahl(g, /./), g.ps[0].hand.includes(a), g.hp(0, 0)]); }
    return r;
  },
  // Secret Spell Book: eigene Ausrüstung und Anhängsel dürfen auch an einen übernommenen Hero
  zauberbuch: async () => {
    const r = [];
    for (const [c, h] of [['Diver Helmet', 1], ['Overheal Shock', 1]]) { const g = await game({ hand: ['Secret Spell Book'] }, { heroes: [{}, { sup: [c] }] }, { phase: 2 }); await klau(g, 0, 1, 0); g.inst(1, 1, 0).originalOwner = 0; let z;
      g.on(/Secret Spell Book/, (ep) => { z = [...new Set(ep.zones.map(x => x.owner + '-' + x.heroIdx))]; return { owner: 1, heroIdx: 0, slotIdx: 1 }; }, { kind: 'zonePick' }); await g.play(0, 'Secret Spell Book'); const i = g.e.cardInstances.find(k => k.name === c); r.push([c, z, g.sup(1), i && [i.owner, i.controller, i.heroIdx], g.inv.length]); }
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
