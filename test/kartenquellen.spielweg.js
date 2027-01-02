'use strict';
// Hilfsprozess zu `kartenquellen.test.js` (kein eigener Test): Funde aus Testrunde 7 (2.1.2027) — Karten aus Hand, Vorrat, Deck und Stapeln: Besitzer, Stufe, Sperren, Ausgrauen.
const { game, out, errs, H: SRV } = require('./partie.spielweg.js');
const x3 = n => Array(3).fill(n), [DE, MA, SU, DC, SM, FI] = ['Destruction Magic', 'Magic Arts', 'Support Magic', 'Decay Magic', 'Summoning Magic', 'Fighting'].map(x3);
const H = (o = {}) => ({ hp: 900, maxHp: 900, ...o }), CREST = H({ name: 'True Fairy Crestina, the Primordial Goddess' }), CHOSEN = 'You are the Chosen One!!!', TAIO = "Taio, Absorber of the Mountain's Heart", GRIM = 'Forbidden Grimoire of a Forgotten Sorceress';
/** Die Karte `n` auf P0s Hand gehört P1 (letzte Kopie). */
const M = (h, o) => ({ ...h, ...o });
const gestohlen = (g, n) => g.e._tagHandCardOrigin(0, n, 1, g.ps[0].hand.lastIndexOf(n));
const vorrat = (g, ...n) => { g.ps[0].creationZone = n; n.forEach((x, i) => g.e._trackCard(x, 0, 'creationZone', -1, i)); };
/** Wo liegen die Kopien von `n`? 'A0' = Ablage von P0, 'L1' = Löschstapel von P1, 'H' Hand, 'V' Vorrat, 'B' Brett */
const wo = (g, n) => g.ps.flatMap((p, i) => [...p.discardPile.map(x => [x, 'A' + i]), ...(p.deletedPile || []).map(x => [x, 'L' + i]), ...p.hand.map(x => [x, 'H' + i]), ...(p.creationZone || []).map(x => [x, 'V' + i]),
  ...p.supportZones.flat(2).map(x => [x, 'B' + i]), ...(g.gs.areaZones[i] || []).map(x => [x, 'B' + i])]).filter(([x]) => x === n).map(([, o]) => o).sort().join();
/** Jede Frage so beantworten, dass `X` benutzt wird; Ziel `ziel`. `idx`: gewählter Handplatz. */
function nimm(g, X, ziel = 'hero-1-0', idx = () => g.ps[0].hand.indexOf(X)) {
  const o = { p: 0, always: true };
  g.on(/./, ep => (ep.eligibleCards?.includes(X) ? { cardName: X, heroIdx: 0, zoneSlot: 0, handIndex: idx() } : { cancelled: true }), { ...o, kind: 'heroAction' });
  g.on(/./, ep => { const c = (ep.cards || []).find(k => (k.name || k.cardName) === X); return c ? { cardName: X, source: c.source } : { cancelled: true }; }, { ...o, kind: 'cardGallery' });
  for (const kind of ['forceDiscard', 'forceDiscardCancellable', 'pickHandCard', 'handPick']) g.on(/./, () => (kind === 'handPick' ? { selectedCards: [{ handIndex: idx(), cardName: X }] } : { handIndex: idx(), cardName: X }), { ...o, kind });
  g.on(/./, pt => { const t = pt.validTargets.filter(z => !z.ineligible); return [(t.find(z => z.id === ziel) || t[0])?.id]; }, { ...o, kind: 'target' });
}
const zerstoeren = async (g, n) => { for (const i of g.e.cardInstances.filter(c => c.name === n && ['support', 'area'].includes(c.zone))) { await g.run(g.e.actionDestroyCard({ name: 'Siege', owner: 1, heroIdx: 0 }, i)); await g.settle(); } };

const SZENEN = {
  // Nr. 18: dieselben Namenslisten für Hand und Vorrat
  grau: async () => {
    const K = ['Disarm', 'Glass of Marbles', 'Divinity', 'Gigantisaur Skull', 'Beer', 'Debt-O-Tron Damage Fees', 'Debt-O-Tron Model Money Printer', 'Blueprints', 'Backstab'];
    const r = [];
    for (const v of [0, 1]) {
      const g = await game({ hand: v ? ['Juice'] : ['Juice', ...K], gold: 9, heroes: [CREST, H({ abil: [MA] }), H()] }, { heroes: [H(), H(), H()] }, { phase: 2, after: g => { if (v) vorrat(g, ...K); g.ps[0].handLocked = true; } });
      SRV.sendGameState(g.room, 0); const s = g.state[0], m = s.players[0], nur = l => (l || []).filter(n => K.includes(n)).sort();
      r.push({ blocked: nur(s.blockedSpells), nie: nur(m.neverPlayableCards), tor: nur(m.cardGateBlockedCards), hand: nur(m.handLockBlockedCards), preis: nur(m.selfPricedArtifacts), kredit: nur(m.goldSelfOverdraftCards), reaktion: nur(s.proactiveReactionArtifacts), ohneHero: nur(m.herolessHandCards) });
    }
    return [JSON.stringify(r[0]) === JSON.stringify(r[1]), r[1]];
  },
  // Nr. 19: Hand-Spielsperre (Knight of Kings [W]): Beschwörungen von anderswo gehen, die Hand bleibt zu
  sperre: async () => {
    const r = {}, sm = H({ abil: [SM] }), sperre = g => { g.ps[0]._handPlayLock = { turn: g.gs.turn, allow: 'of-kings' }; };
    const F = {
      'Pyramid of Schemers': ['Bird', { discard: ['Bird'], area: 'Pyramid of Schemers' }, g => g.area(0, 0, 'Pyramid of Schemers')],
      'Slave Trader': ['Bird', { rawDeck: ['Quick Attack', ...Array(9).fill('Bird')], heroes: [H({ abil: [SM], sup: ['Slave Trader'] }), sm, sm] }, g => g.creature(0, 0, 0)],
      Pinta: ['Bird', { potions: ['Bird', 'Bird', 'Bird'], heroes: [H({ name: 'Pinta, the Singing Ship', abil: [SM] }), sm, sm] }, g => g.heroFx(0, 0)],
      'Ash Worms': ['Ash Worms', { discard: ['Ash Worms'] }, async g => { await g.run(g.e.deleteFromPile(0, 'discard', 'Ash Worms', { source: 'Test' })); }],
      Hipdall: ['Hipdall, Protector of Coolness', {}, g => g.run(g.e.actionPlayTopOfCoolnessStack(0)), ['Juice', 'Hipdall, Protector of Coolness']],
      Hand: ['Bird', { hand: ['Bird'] }, async g => { await g.phase(3); await g.play(0, 'Bird', { hero: 0, slot: 0 }); }],
    };
    for (const [k, [n, p, go, stapel]] of Object.entries(F)) {
      const g = await game({ hand: ['Juice'], gold: 60, heroes: [sm, sm, sm], ...p }, { hand: ['Juice'], heroes: [H(), H(), H()] }, { phase: 2, mut: g => { g.ps[0].heroes[0]._startingHeroOf = 0; }, after: g => { if (stapel) { g.ps[0].coolnessStack = [...stapel]; stapel.forEach(x => g.e._trackCard(x, 0, 'coolnessStack')); } sperre(g); } });
      await go(g); await g.settle(); r[k] = g.sup(0).flat().includes(n);
    }
    return r;
  },
  // Nr. 20: eine gesenkte Handkopie macht die Karte im Deck nicht billiger; Mana Absorbing Crystal verteuert Taios Deckkarten nicht
  stufe: async () => {
    const r = {}, X = 'Explosion';
    const bau = async (name, dm, { gesenkt = false, kristall = false, h = [] } = {}) => {
      const g = await game({ hand: [...h, 'Juice', ...(gesenkt ? [X] : []), ...(kristall ? ['Mana Absorbing Crystal'] : [])], deck: ['Bird', X], heroes: [H({ name, abil: [...(name === TAIO ? [FI] : []), Array(dm).fill('Destruction Magic')] }), H(), H()] }, { hand: ['Juice'], heroes: [H(), H(), H()] },
        { phase: 3, after: g => { if (gesenkt) (g.ps[0]._handLevelOffsets ||= {})[g.ps[0].hand.indexOf(X)] = -1; } });
      let angebot = []; g.on(/./, ep => { angebot = (ep.cards || []).filter(c => c.name === X).map(c => c.source); return { cancelled: true }; }, { kind: 'cardGallery', p: 0, always: true });
      if (name === TAIO) await g.play(0, 'Quick Attack', { hero: 0 }); else await g.heroFx(0, 0);
      return angebot.join();
    };
    r.Friedhelm = [await bau('Friedhelm, the Misled Avenger', 1, { gesenkt: true }), await bau('Friedhelm, the Misled Avenger', 2)];
    r.Taio = [await bau(TAIO, 1, { gesenkt: true, h: ['Quick Attack'] }), await bau(TAIO, 2, { h: ['Quick Attack'] }), await bau(TAIO, 2, { kristall: true, h: ['Quick Attack'] })];
    for (const [k, sm] of [['Elven Druid', 1], ['Elven Druid', 2]]) {
      const g = await game({ hand: ['Elven Leader'], deck: ['Elven Leader'], heroes: [H({ abil: [Array(sm).fill('Summoning Magic')], sup: ['Elven Druid'] }), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 2, after: g => { (g.ps[0]._handLevelOffsets ||= {})[0] = -1; } });
      nimm(g, 'Elven Leader'); await g.creature(0, 0, 0); (r[k] ||= []).push(wo(g, 'Elven Leader'));
    }
    return r;
  },
  // Nr. 21: gegnerische Area auf meiner Hand, direkt ins Spiel gebracht, dann zerstört
  area: async () => {
    const r = {}, X = 'Dark Ocean';
    for (const S of ['Planet in a Bottle', 'Reality Crack', 'Love Shot']) {
      const g = await game({ hand: [S, X], gold: 60, heroes: [H({ abil: S === 'Love Shot' ? [['Charme'], MA] : [MA, DC] }), H(), H()] }, { heroes: [H({ abil: [MA, DC, SU] }), H(), H()] }, { phase: S === 'Planet in a Bottle' ? 2 : 3, after: g => gestohlen(g, X) });
      nimm(g, X); await g.play(0, S, { hero: 0 }); await g.settle(); const lag = wo(g, X); await zerstoeren(g, X); r[S] = [lag, wo(g, X)];
    }
    return r;
  },
  // Nr. 22: gestohlenes Attachment über eine Sofort-Aktion; neben einer eigenen Kopie tauschen die Besitzer nicht
  anhang: async () => {
    const r = {}, X = 'Curse';
    for (const ziel of ['hero-1-0', 'hero-0-1']) for (const wahl of ['gestohlen', 'eigen']) {
      const g = await game({ hand: [CHOSEN, X, X], heroes: [H({ abil: [MA, DC] }), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 3, after: g => gestohlen(g, X) });
      nimm(g, X, ziel, () => (wahl === 'eigen' ? g.ps[0].hand.indexOf(X) : g.ps[0].hand.lastIndexOf(X)));
      await g.play(0, CHOSEN, { hero: 0 }); await g.settle(); await zerstoeren(g, X); r[`${wahl} ${ziel}`] = [wo(g, X), g.e._handOriginAt(g.ps[0], g.ps[0].hand.indexOf(X)) ?? 0];
    }
    return r;
  },
  // Nr. 23: Explosion (Level 2) nur dank Forbidden Grimoire bzw. mit eigener Stufe: liegt das Grimoire danach noch?
  grimoire: async () => {
    const r = {}, X = 'Explosion', F = {
      Learning: [{ hand: ['Butterfly Cloud', X] }, { abil: [x3('Learning'), MA] }, g => g.play(0, 'Butterfly Cloud', { hero: 0 })],
      Aurora: [{ hand: ['Aurora Borealis'], rawDeck: ['Bird', X, 'Heal', 'Icebolt', ...Array(8).fill('Bird')] }, { abil: [MA] }, g => g.play(0, 'Aurora Borealis', { hero: 0 })],
      Friedhelm: [{ deck: [X] }, { name: 'Friedhelm, the Misled Avenger' }, g => g.heroFx(0, 0)],
      Taio: [{ hand: ['Quick Attack'], deck: [X] }, { name: TAIO, abil: [FI] }, g => g.play(0, 'Quick Attack', { hero: 0 })],
      Archibald: [{ hand: [X] }, { name: 'Archibald, the Archmage' }, g => g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Wahl' }))],
    };
    for (const [k, [p, h, go]] of Object.entries(F)) for (const eigen of [false, true]) {
      const g = await game({ hand: [], ...p, heroes: [H({ ...h, abil: [...(h.abil || []), ...(eigen ? [DE] : k === 'Archibald' ? [['Destruction Magic']] : [])], sup: [GRIM] }), H(), H()] }, { hand: ['Juice'], heroes: [H(), H(), H()] }, { phase: 3 });
      nimm(g, X); g.on(/./, ep => ({ selectedCards: [X, 'Heal', 'Icebolt'].filter(n => ep.cards.some(c => c.name === n)) }), { kind: 'cardGalleryMulti', p: 0, always: true });
      await go(g); await g.settle(); (r[k] ||= []).push(`${wo(g, X)} ${g.sup(0)[0].includes(GRIM) ? 'bleibt' : 'weg'}`);
    }
    return r;
  },
  // Nr. 24: erzwungener Abwurf/Löschen der gestohlenen Kopie: die eigene bleibt meine
  abwurf: async () => {
    const r = {}, X = 'Warhorse';
    for (const deleteMode of [false, true]) {
      const g = await game({ hand: [X, X], gold: 60, heroes: [H(), H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 2, after: g => gestohlen(g, X) });
      nimm(g, X, 'hero-1-0', () => 1); await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Wahl', deleteMode })); await g.play(0, X, { hero: 0, slot: 0 }); await zerstoeren(g, X); r[deleteMode ? 'löschen' : 'abwerfen'] = wo(g, X);
    }
    return r;
  },
  // Nr. 25: Divine Gift of Rain negiert Unwanted Audience im Trefferfenster [Ablage, Kartenzahl bleibt, offene Rahmen]
  regen: async () => {
    const g = await game({ hand: ['Unwanted Audience'], heroes: [H({ abil: [DC] }), H(), H()] }, { hand: ['Divine Gift of Rain', 'Juice'], gold: 60, heroes: [H({ abil: [SU, SM, MA], sup: ['Cannon Tower'] }), H(), H()] }, { phase: 4 });
    const n = g.count(); g.on(/./, { confirmed: true }, { kind: 'confirm', always: true }); await g.end();
    return [wo(g, 'Unwanted Audience'), g.count() === n, g.e._rxLauf?.length || 0, !!g.inst(1, 0, 0).counters.active_locked, errs.length];
  },
  // Nr. 26: gestohlene Spells, die sich früh ablegen
  frueh: async () => {
    const r = {};
    for (const X of ['Cell Escape', 'Gather Intel', 'Live Show', 'Forbidden Zone']) for (const ueber of [CHOSEN, 'Butterfly Cloud']) {
      const g = await game({ hand: [ueber, X], gold: 60, heroes: [H({ abil: [MA, DC, ueber === CHOSEN ? SU : x3('Learning')] }), H(), H()] }, { hand: ['Juice', 'Icebolt'], rawDeck: Array(12).fill('Fire Bolts'), heroes: [H(), H(), H()] }, { phase: 3, after: g => gestohlen(g, X) });
      g.on(/./, ep => (ep.eligibleCards?.includes(X) ? { cardName: X, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf(X) } : { cancelled: true }), { kind: 'heroAction', always: true });
      for (const kind of ['forceDiscardCancellable', 'pickHandCard']) g.on(/Learning/, () => ({ handIndex: g.ps[0].hand.indexOf(X), cardName: X }), { kind, always: true });
      await g.play(0, ueber, { hero: 0 }); await g.settle(); (r[X] ||= []).push(wo(g, X));
    }
    return r;
  },
  // Nr. 27: Effekte „from your hand" nehmen auch aus Crestinas Vorrat [Ort, verwaiste Instanz im Vorrat]
  vorrat: async () => {
    const r = {}, spiel = S => g => g.play(0, S, { hero: 0 });
    const F = {
      'Monster in a Bottle': ['Cute Dog', ['Monster in a Bottle'], { abil: [SM] }, 2], 'Planet in a Bottle': ['Dark Ocean', ['Planet in a Bottle'], {}, 2], 'Reality Crack': ['Dark Ocean', ['Reality Crack'], { abil: [MA] }, 3],
      'Metamorphosis of Serket': ['Cute Dog', ['Metamorphosis of Serket'], { abil: [MA, SM] }, 3], 'Difficulty Lever': ['Fireball', ['Difficulty Lever'], { abil: [['Fighting']] }, 2],
      'Call for Help': ['Dark Ocean', ['Call for Help'], { abil: [MA] }, 3, async g => { g.ps[0]._lastCreatureDefeatedTurn = g.gs.turn; return g.play(0, 'Call for Help', { hero: 0 }); }],
      'Victory Phoenix Cannon': ['Meteor Crash', ['Victory Phoenix Cannon'], { abil: [DE] }, 3],
      Nieht: ['Tail Slap', ['Quick Attack'], { name: 'Nieht, the Blitz Blade', abil: [FI] }, 3, spiel('Quick Attack')], Taio: ['Fireball', ['Quick Attack'], { name: TAIO, abil: [DE, FI] }, 3, spiel('Quick Attack')],
      Shapeshifter: ['Barker, the Monster Tamer', [], { name: '???, the Shapeshifter' }, 2, g => g.heroFx(0, 0)],
    };
    for (const [k, [X, hand, h, ph, go]] of Object.entries(F)) {
      const g = await game({ hand, gold: 60, rawDeck: Array(12).fill('Quick Attack'), heroes: [H(h), CREST, H({ abil: [['Luck']] })] }, { hand: ['Juice'], heroes: [H(), H(), H()] }, { phase: ph, after: g => vorrat(g, X) });
      nimm(g, X); await (go || spiel(k))(g); await g.settle(); r[k] = [wo(g, X), g.e.cardInstances.filter(c => c.zone === 'creationZone' && c.name === X).length];
    }
    return r;
  },
  // Nr. 55: Hammer Throw: mit einer Handkarte geht ein Artifact aus dem Vorrat [gespielt, gelöscht]; ohne Handkarte nicht
  hammer: async () => {
    const r = [];
    for (const hand of [['Juice'], []]) {
      const g = await game({ hand, gold: 60, heroes: [CREST, H(), H()] }, { heroes: [H(), H(), H()] }, { phase: 2, after: g => { g.ps[0].hand.length = hand.length; g.ps[0].itemLocked = true; vorrat(g, 'Warhorse'); } });
      await g.play(0, 'Warhorse', { hero: 0, slot: 0, handIndex: 0, fromCreation: true }); r.push([wo(g, 'Warhorse'), wo(g, 'Juice')]);
    }
    return r;
  },
  // Nr. 56: Bad Birthday Girl Cecilia nimmt die oberste Karte des gegnerischen Coolness Stacks: Karte des Gegners bzw. meine, dann abgeworfen
  cecilia: async () => {
    const r = [], X = 'Modnir, Hammer of Coolness';
    for (const meine of [false, true]) {
      const g = await game({ hand: ['Juice'], gold: 60, heroes: [H({ name: 'Bad Birthday Girl Cecilia' }), H(), H()] }, { gold: 5, heroes: [H(), H(), H()] }, { phase: 2, after: g => { g.ps[1].coolnessStack = ['Bird', X]; for (const n of g.ps[1].coolnessStack) g.e._trackCard(n, 1, 'coolnessStack'); if (meine) g.e.cardInstances.find(c => c.name === X).originalOwner = 0; } });
      g.on(/./, pt => [pt.validTargets.find(t => (t.cardName || t.name) === X)?.id], { kind: 'target', p: 0, always: true }); g.on(/./, 'take', { kind: 'optionPicker', p: 0, always: true });
      await g.heroFx(0, 0); await g.run(g.e.actionDiscardHandCard(0, X, g.ps[0].hand.indexOf(X), {})); r.push(wo(g, X));
    }
    return r;
  },
  // Nr. 57: eine Creature wirkt einen Spell aus der Hand: er zählt als Karte, die du von der Hand spielst
  zaehlen: async () => {
    const r = {};
    for (const [k, X, sup] of [["Demon's Gate", 'Fireball', ["Demon's Gate"]], ['Chaorc Friendly Fireballer', 'Fireball', ['Chaorc Friendly Fireballer', 'Bird']], ['Skeleton Wizard', 'Divine Gift of Skill', ['Skeleton Wizard']]]) {
      const g = await game({ hand: [X, 'Juice'], gold: 60, heroes: [H({ sup, abil: [SM, DE, MA] }), H(), H()] }, { hand: ['Juice'], heroes: [H(), H(), H()] }, { phase: 2 });
      nimm(g, X); await g.creature(0, 0, 0); await g.settle(); r[k] = [g.ps[0].hand.includes(X), g.ps[0]._ausHandZug?.n ?? 0];
    }
    return r;
  },
  // Nebenfunde: auch die Listen für Plätze, Ziele und Beschwörungssperren nennen Vorratskarten wie Handkarten
  listen: async () => {
    const K = ['Anti-Magnetic Armor', "Crusader's Cutlass", 'Frog Race Boat', 'Future Tech Control Device', 'Pollution Spewer', 'Elusive Hind', 'Gigantisaur King Trex', 'Castling', 'Warrior of Teocuilatl', 'Aggressive Town Guard', CHOSEN], r = [];
    const F = ['freeSideEquipArtifacts', 'equipEligibleHeroes', 'equipEligibleOppHeroes', 'crossSidePlayableArtifacts', 'ownSideSummonArtifacts', 'crossSidePlayableCards', 'summonBlocked', 'attachmentHostTargets', 'bouncePlacementTargets', 'inherentFreiPlaetze', 'heroStrictLevelCards'];
    for (const v of [0, 1]) {
      const g = await game({ hand: v ? ['Juice'] : ['Juice', ...K], gold: 60, heroes: [M(CREST, { abil: [MA, SM], sup: ['Haressassin'] }), H({ abil: [DE, DC] }), H({ abil: [SU, FI] })] }, { heroes: [H({ sup: ['Cute Hydra'] }), H(), H()] }, { phase: 2, after: g => { if (v) vorrat(g, ...K); } });
      SRV.sendGameState(g.room, 0); const s = g.state[0]; r.push(F.map(f => JSON.stringify(s[f]))); r.stufen = s.heroPlayableCards.stufen; if (v) r.leer = F.filter(f => /^(\[\]|\{\})$/.test(JSON.stringify(s[f])));
    }
    return [F.filter((_, i) => r[0][i] !== r[1][i]), r.leer, !!r.stufen?.[CHOSEN]];
  },
  // Die Beschwörungssperren von Greatmaw Remora und Grinning Cat gelten auch für Creatures aus dem Vorrat
  vorratSperre: async () => {
    const r = [];
    for (const [hand, sperre] of [[[], 0], [[], 1], [['Grinning Cat'], 0]]) {
      const g = await game({ hand: ['Juice', ...hand], heroes: [M(CREST, { abil: [SM] }), H(), H()] }, {}, { phase: 3, after: g => { vorrat(g, 'Bird'); if (sperre) g.ps[0].summonLockExceptGreatmaw = true; } });
      r.push(await g.play(0, 'Bird', { hero: 0, slot: 0, handIndex: 0, fromCreation: true }));
    }
    return r;
  },
  // Rabatte hängen am Handplatz: eine Vorratskarte mit derselben Platznummer bekommt sie nicht [bezahlt aus der Hand, aus dem Vorrat; Cool Presents darf Handkarte 0 verschenken]
  vorratPreis: async () => {
    const r = {};
    for (const n of ['Warhorse', 'Wheels', 'Cool Presents']) {
      r[n] = [];
      for (const v of [0, 1]) {
        const g = await game({ hand: v ? ['Bird', 'Cute Dog'] : [n, 'Cute Dog'], gold: 60, heroes: [CREST, H(), H()] }, {}, { phase: 2, after: g => { g.ps[0].creationZone = []; if (v) vorrat(g, n); g.ps[0]._handCostReductions = { 0: 3 }; } }); const vor = g.ps[0].gold; let z = null;
        g.on(null, pt => { z = pt.validTargets.map(t => t.id).join(); return [pt.validTargets[0].id]; }, { kind: 'target', p: 0 }); await g.play(0, n, { hero: 1, slot: 0, handIndex: 0, fromCreation: !!v }); r[n].push(vor - g.ps[0].gold, ...(z ? [z] : []));
      }
    }
    return r;
  },
  // Possessed Blade: gratis an einen gegnerischen Hero ohne Abilities, auch aus dem Vorrat [Nachlass je Hero, angelegt bei 0 Gold]
  klinge: async () => {
    const n = 'Possessed Blade of Sinister Vengeance', g = await game({ hand: ['Juice'], gold: 0, heroes: [M(CREST, { abil: [FI] }), H({ abil: [FI] }), H({ abil: [FI] })] }, { heroes: [H({ abil: [FI] }), H(), H({ abil: [FI] })] }, { phase: 2, after: g => { vorrat(g, n); g.ps[0].gold = 0; } });
    SRV.sendGameState(g.room, 0); const m = g.state[0].players[0].creationEquipHeroReductions[0]; return [m, await g.play(0, n, { hero: 1, slot: 0, targetOwner: 1, handIndex: 0, fromCreation: true }), g.sup(1)[1][0] === n];
  },
};

(async () => {
  const nur = (process.argv[2] || '').split(',').filter(Boolean), E = {};
  for (const [k, f] of Object.entries(SZENEN)) { if (nur.length && !nur.includes(k)) continue; errs.length = 0; try { E[k] = await f(); } catch (e) { E[k] = { fehler: e.stack.slice(0, 600) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
