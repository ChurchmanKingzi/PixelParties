'use strict';
// Hilfsprozess zu `trials-3a.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Wendy, the Shy Girl: ein abgebrochener Spell lässt die Senkung um 3 stehen; ein Spell als Zusatzaktion (Ellie) oder als Reaction verbraucht sie
  wendyRabatt: async () => {
    const W = 'Wendy, the Shy Girl', r = [], wer = { abil: [SM, ['Decay Magic'], ['Destruction Magic']] };
    const mk = async (hand, sup = [], o) => { const g = await game({ hand, heroes: [{ ...wer, sup: [W, ...sup] }] }, {}, o); await g.creature(0, 0, 0); return g; };
    const stand = (g, n) => r.push([n, (g.ps[0]._naechsterSpellRabatt || []).length, g.e.effectiveCardLevel(g.e._getCardDB().Fireball, 0, { heroIdx: 0, handIdx: g.ps[0].hand.indexOf('Fireball') }), g.ps[0].discardPile]);
    const a = await mk(['Fireball', 'Icebolt'], [], { def: 'no' }); await a.phase(3); await a.play(0, 'Icebolt', { hero: 0 }); stand(a, 'Abbruch');
    const b = await mk(['Iceage', 'Fireball'], ['Ellie, the Class President']); b.on(/Ellie/, { cardName: 'Iceage', handIndex: 0, cardType: 'Spell', heroIdx: 0 }, { kind: 'heroAction' }); await b.creature(0, 0, 1); stand(b, 'Ellie');
    const c = await mk(['Spectral Armor', 'Fireball']); await c.run(c.e.actionDealDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, c.ps[0].heroes[0], 100, 'destruction_spell', {})); await c.settle(); stand(c, 'Reaction');
    return r;
  },
  // Wendy, the Shy Girl: schickt der Gegner meine Karte vom Brett auf die Hand zurück, gibt es kein Angebot
  wendyGegner: async () => {
    const g = await game({ hand: ['Wendy, the Shy Girl'], heroes: [{ abil: [SM], sup: [BIRD, BIRD] }] }, { hand: ['Racket Arrow', 'Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
    await g.play(1, 'Quick Attack', { hero: 0 }); return [zahl(g, /Racket Arrow/) > 0, zahl(g, /Wendy/), g.ps[0].hand.includes(BIRD), g.ps[0].hand.includes('Wendy, the Shy Girl')];
  },
  // Ellie, Albrecht und Golden Ladybug zeigen ihr Angebot auch, wenn nur ein übernommener Hero sie beschwören kann
  nurUebernommen: async () => {
    const r = [], voll = [BIRD, BIRD, BIRD];
    { const g = await game({ hand: ['Ellie, the Class President', 'Icebolt'], heroes: [{ abil: [SM, DE, DM], sup: voll }, null, null] }, { heroes: [{ abil: [SM] }, {}, null] }); await klau(g, 0, 1, 0); await g.phase(3); await g.play(0, 'Icebolt', { hero: 0 }); r.push([zahl(g, /Ellie/) > 0, g.sup(1)[0][0]]); }
    { const A = 'Albrecht, the Nerd', g = await game({ hand: [A], rawDeck: ['Icebolt', 'Quick Attack', 'Quick Attack', 'Quick Attack'], heroes: [{ abil: [SM, DE, DM], sup: voll }, null, null] }, { heroes: [{ abil: [SM, DE] }, {}, null] }, { start: false }); await klau(g, 0, 1, 0); await g.run(g.e.startTurn()); await g.settle(); r.push([zahl(g, /Albrecht/) > 0, g.sup(1)[0][0]]); }
    return r;
  },
  // Ethan, the Prodigy: ein übernommener Hero unter Berserk beschwört ihn nicht
  ethanBerserk: async () => {
    const r = [], C = 'Ethan, the Prodigy', M = 'Mission of the Light Brigade';
    for (const st of [null, 'berserked']) { const g = await game({ hand: [C, M], heroes: [{ abil: [SU, SU, MA], sup: [BIRD, BIRD, BIRD] }, null, null] }, { heroes: [{ abil: [SM] }, {}, {}] }); await klau(g, 0, 1, 0); await g.phase(3); if (st) g.ps[1].heroes[0].statuses[st] = { appliedTurn: 5 };
      await g.play(0, M, { hero: 0 }); r.push([zahl(g, /Ethan/) > 0, g.sup(1)[0][0]]); }
    return r;
  },
  // Maho, the Cute Magical Girl: eine Creature, die von sich aus eine Zusatzaktion ist, verbraucht ihre Gratis-Beschwörung nicht — eine von Maho geschenkte schon
  mahoGratis: async () => {
    const r = [], M = 'Maho, the Cute Magical Girl', C = 'Crum, the Class Pet';
    for (const [erste, sup] of [['Shimmering Dragonegg', []], ['White Dragoneer', ['Shimmering Dragonegg']], [C, []]]) { const g = await game({ hand: [erste, C], deck: [], heroes: [{ name: M, abil: [SM, DM, DE], sup }, null, null] });
      r.push([await g.play(0, erste, { hero: 0, slot: 1 }), await g.play(0, C, { hero: 0, slot: 2 }), g.gs.currentPhase]); }
    return r;
  },
  // Cute Familiar: eine gestohlene Kopie, die am Zugende zurückkehrt, kommt aus der Ablage ihres Besitzers — nicht eine andere Kopie aus meiner
  familiarGestohlen: async () => {
    const r = [], F = 'Cute Familiar';
    for (const ablage of [[], [F]]) { const g = await game({ heroes: [{ abil: [SM, x3('Charme')] }, null, null], discard: ablage }, { heroes: [{ sup: [F] }] });
      await g.run(g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'x', source: 'x', permanent: true })); await g.settle(); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.e.cardInstances.find(c => c.name === F && c.zone === 'support'))); await g.settle();
      const vor = g.ps.map(p => p.discardPile.length); await g.end(); r.push([vor, g.ps.map(p => p.discardPile), g.sup(0)[0], g.e.cardInstances.find(c => c.name === F && c.zone === 'support')?.originalOwner]); }
    return r;
  },
  // Cute Familiar: ein Hero unter Berserk oder mit gesperrter Aktion beschwört ihn beim Abwerfen nicht
  familiarSperre: async () => {
    const r = [], F = 'Cute Familiar';
    for (const s of ['frei', 'berserked', 'gesperrt']) { const g = await game({ hand: [F], heroes: [{ abil: [SM, MA] }, null, null] }), h = g.ps[0].heroes[0]; if (s === 'berserked') h.statuses.berserked = { appliedTurn: 5, appliedBy: 1 }; if (s === 'gesperrt') h._actionLockedTurn = 5;
      g.on(/discard/i, F); await g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x' })); await g.settle(); r.push([s, zahl(g, /Cute Familiar/) > 0, g.sup(0)[0].includes(F)]); }
    return r;
  },
  // Dangerous Knowledge: auch ein Hero mit rein passivem Effekt (Lord Mithuru) ist wählbar; eine gelernte Alice teilt die Support Zones
  wissenPassiv: async () => {
    const r = [], D = 'Dangerous Knowledge';
    for (const n of ['Lord Mithuru, the Rotten Mastermind', 'Alice, the Transfer Student']) { const g = await game({ hand: [D, BIRD], heroes: [{ abil: [SM, ['Decay Magic']], sup: [BIRD, BIRD, BIRD] }, null, null] }, { heroes: [{ name: n }, null, null] });
      r.push([await g.play(0, D, { hero: 0 }), g.ps[0].heroes[0].gainedEffectNames]); await g.phase(3); r.push([await g.play(0, BIRD, { hero: 0, slot: 0 }), g.ps[0].supportZones[0][0]]); }
    return r;
  },
  // Dangerous Knowledge: wer Beato, the Butterfly Witch nur gelernt hat, sammelt keine Orbs und steigt nicht zu Eternal Butterfly auf — Beato selbst schon
  wissenBeato: async () => {
    const r = [], W = 'Beato, the Butterfly Witch', E = 'Beato, the Eternal Butterfly';
    for (const echt of [false, true]) { const g = await game({ hand: ['Dangerous Knowledge', E, 'Burning Finger'], deck: ['Icebolt', BIRD], heroes: [{ ...(echt ? { name: W } : {}), abil: [['Decay Magic']] }, null, null] }, { heroes: [{ name: echt ? 'Maho, the Cute Magical Girl' : W }, null, null] });
      await g.play(0, 'Dangerous Knowledge', { hero: 0 }); const h = g.ps[0].heroes[0], orbs = !!h.ascensionOrbs; if (orbs || echt) { (h.ascensionOrbs || []).forEach(o => { o.collected = true; }); h.ascensionReady = true; } await g.settle();
      r.push([h.gainedEffectNames, orbs, await g.play(0, E, { hero: 0 }), g.ps[0].heroes[0].name]); }
    return r;
  },
  // Giant Exploding Skull: Puppets und Pollution Tokens zählen nicht als Creature und bleiben liegen
  schaedel: async () => {
    const g = await game({ heroes: [{ sup: ['Giant Exploding Skull', BIRD], abil: [DM] }] }, { heroes: [{ sup: ['Destructive Puppet Shishi', 'Pollution Token', 'Mummy Token'] }, { sup: [BIRD] }] });
    await g.creature(0, 0, 0); return [g.sup(0)[0], g.sup(1)[0], g.sup(1)[1]];
  },
  // Atta, Speaker of Desires: auch Reaction- und Surprise-Spells, die Atta benutzt, sind gelöscht
  attaReaktion: async () => {
    const r = [], A = 'Atta, Speaker of Desires';
    for (const name of [A, 'Zamorin, the Spice Rajah']) for (const [karte, sur] of [['Barrier of Faith', false], ['Divine Gift of Rain', false], ['Booby Trap', true]]) { const g = await game({ hand: sur ? [] : [karte], heroes: [{ name, abil: [DM, MA, SU], sur: sur ? karte : undefined }, {}, null] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
      g.on(/Quick Attack/, 'hero-0-0', { p: 1, kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([karte, g.ps[0].discardPile.includes(karte), g.ps[0].deletedPile.includes(karte)]); }
    return r;
  },
  // Atta, Speaker of Desires: wechselt sie mit Teleport den Platz, wirkt sie ihren gelöschten Spell am Ende des Gegnerzugs trotzdem
  attaTeleport: async () => {
    const r = [];
    for (const ziel of [null, ['hero-0-1', 'hero-0-2']]) { const g = await game({ gold: 60, hand: ['Magnetic Glove', 'Teleport'], rawDeck: Array(12).fill('Fireball'), heroes: [{ sup: ['Super Fan'] }, { name: 'Atta, Speaker of Desires', abil: [SU, DM, MA] }, {}] });
      g.on(/[\s\S]*/, 'Fireball', { always: true, kind: 'cardGallery' }); await g.play(0, 'Magnetic Glove'); const weg = g.ps[0].deletedPile.includes('Fireball'); await g.phase(3); if (ziel) { g.on(/Teleport/, ziel); await g.play(0, 'Teleport', { hero: 1 }); }
      await g.end(); await g.end(); r.push([weg, g.ps[0].heroes.map(h => h.name.split(',')[0]), g.log(/delayed/).map(l => l.type), g.ps[1].heroes.reduce((n, h) => n + h.maxHp - h.hp, 0)]); }
    return r;
  },
  // Nasty Prank: das Fenster öffnet auch, wenn der gegnerische Hero eine Reaction oder Surprise einsetzt
  streich: async () => {
    const r = [];
    for (const [karte, sur] of [['Spectral Armor', false], ['Barrier of Faith', false], ['Booby Trap', true]]) { const g = await game({ hand: sur ? [] : [karte], heroes: [{ abil: [SU, MA, DM], sur: sur ? karte : undefined }, {}, {}] }, { gold: 60, hand: ['Nasty Prank', 'Fireball'], heroes: [{ abil: [DM, MA] }] }, { active: 1, phase: 3 });
      g.on(/Fireball/, ['hero-0-0', 'hero-0-1'], { kind: 'target', p: 1, always: true }); await g.play(1, 'Fireball', { hero: 0 });
      r.push([karte, [...g.ps[0].discardPile, ...g.ps[0].deletedPile].includes(karte), zahl(g, /Nasty Prank/) > 0, Object.keys(g.ps[0].heroes[0].statuses.pranked?.names || {})]); }
    return r;
  },
  // Darion, the Blood-Crazy Groundskeeper: der halbe Preis von Future Tech Laser Cannon rechnet mit ihrem Preis am Ort — auf der Hand 20 billiger je Kopie in der Ablage, aus dem Deck nicht
  darionKanone: async () => {
    const r = [], L = 'Future Tech Laser Cannon';
    for (const [ort, n] of [['hand', 0], ['hand', 1], ['hand', 2], ['deck', 2]]) { const g = await game({ gold: 70, rawDeck: [BIRD, ...(ort === 'deck' ? [L] : [])], hand: ['Quick Attack', ...(ort === 'hand' ? [L] : [])], discard: Array(n).fill(L), heroes: [{ name: 'Darion, the Blood-Crazy Groundskeeper', abil: [KF, DM, MA] }] }, { heroes: [{ hp: 50 }] }, { phase: 3 });
      g.on(/Quick/, 'hero-1-0'); const vor = g.ps[0].gold; await g.play(0, 'Quick Attack', { hero: 0 }); r.push([ort, n, vor - g.ps[0].gold, g.sup(0)[0].includes(L)]); }
    return r;
  },
  // Resuscitation Potion und Elixir of Immortality: auch eine negierte Kopie verbraucht das „1 pro Spiel"
  wiederbelebt: async () => {
    const r = [];
    for (const karte of ['Resuscitation Potion', 'Elixir of Immortality']) { const g = await game({ hand: ['Healing Potion', karte, karte], heroes: [{ hp: 300 }, {}, { hp: 0, maxHp: 400 }] }, { gold: 40, hand: ['Local Idol'], heroes: [{ abil: [MA, DE, SU] }] });
      g.on(/Healing/, ['hero-0-0'], { kind: 'target' }); g.on(/Resus/, ['hero-0-2'], { kind: 'target', always: true });
      await g.play(0, 'Healing Potion'); const a = await g.play(0, karte), b = await g.play(0, karte); await g.end(); await g.end(); r.push([zahl(g, /Local Idol/) > 0, a, b, await g.play(0, karte), g.hp(0, 2)]); }
    return r;
  },
  // Difficulty Lever: auch eine Zusatzaktion war schon eine Aktion — danach ist er nicht mehr spielbar
  hebel: async () => {
    const r = [];
    for (const vorher of [null, 'Quick Attack', 'Queen of Kings [W]']) { const g = await game({ gold: 60, hand: ['Difficulty Lever', 'Fireball', ...(vorher ? [vorher] : [])], heroes: [{ abil: [KF, SM], sup: ['Pawn of Kings [B]'] }, { sup: ['Pawn of Kings [B]', 'Pawn of Kings [B]', 'Pawn of Kings [B]'] }] });
      g.on(/Quick Attack/, ['hero-1-1'], { kind: 'target' }); g.on(/Difficulty/, { cardName: 'Fireball', source: 'hand' }, { always: true });
      const a = vorher ? await g.play(0, vorher, { slot: 1 }) : null; r.push([a, await g.play(0, 'Difficulty Lever')]); }
    return r;
  },
  // Exorcism auf den Träger von Castling: nimmt Castling dem Hero das letzte Entfernbare, ist Exorcism trotzdem gespielt und die Aktion verbraucht
  rochade: async () => {
    const PB = 'Pawn of Kings [B]', g = await game({ gold: 60, hand: ['Castling', PB], heroes: [{ abil: [SU, SM, MA] }, { abil: [DM, DE, KF] }] }, { gold: 60, hand: ['Exorcism'], heroes: [{ abil: [MA, SU] }] }, { phase: 3 });
    g.on(/^Castling/, 'equip-0-0-0', { kind: 'target' }); await g.play(0, 'Castling', { hero: 0 }); await g.end(); await g.phase(3); g.on(/Exor/, 'hero-0-0', { p: 1 }); g.on(/Exor/, 'equip-0-0-0', { p: 1 });
    await g.play(1, 'Exorcism', { hero: 0 }); return [g.ps[1].discardPile, g.ps[1].hand.includes('Exorcism'), g.gs.currentPhase, g.ps[0].discardPile];
  },
  // Flesh-Eating Swarm Trap: die ersetzte Karte ist gespielt, nicht negiert — Artifact-Kosten sind bezahlt, eine Potion ist gelöscht (auch eine negierte)
  schwarm: async () => {
    const r = [];
    for (const karte of ['Cloud Pillow', 'The Sun Sword', 'Healing Potion']) for (const falle of ['Flesh-Eating Swarm Trap', "The Master's Plan"]) { const g = await game({ hand: [karte], heroes: karte[0] === 'H' ? [{ hp: 300 }] : [] }, { hand: [falle], heroes: [{ abil: [DE] }] });
      g.on(/./, 'hero-0-0', { kind: 'target', p: 0 }); await g.play(0, karte); r.push([g.ps[0].gold, g.hp(0, 0), g.ps[0].discardPile, g.ps[0].deletedPile]); }
    return r;
  },
  // Poison Pollen: der Treffer öffnet das „hit by"-Fenster (Booby Trap, Toxic Trap, Accidental Dodge) — wie Poisoned Well
  pollen: async () => {
    const r = [], gift = { poisoned: { stacks: 1, appliedBy: 0, appliedTurn: 4 } };
    for (const k of ['Booby Trap', 'Toxic Trap', 'Accidental Dodge']) { const hand = k === 'Accidental Dodge', g = await game({ hand: ['Poison Pollen'], heroes: [{ abil: [DE] }] }, { hand: hand ? [k] : [], heroes: [{ abil: [x3(hand ? 'Luck' : 'Thieving'), DE, DM], st: gift, sur: hand ? undefined : k }] }, { phase: 3 });
      await g.play(0, 'Poison Pollen'); r.push([zahl(g, new RegExp(k)) > 0, Object.keys(g.ps[1].heroes[0].statuses), g.ps[1].discardPile, g.hp(0, 0)]); }
    return r;
  },
  // Cyclson: die Explosion trifft Creatures und Puppets, aber keine Pollution Tokens
  zyklon: async () => {
    const g = await game({ heroes: [{ sup: ['Mummy Token', 'Pollution Token', 'Lucky Puppet Laki'] }] }, { heroes: [{ sup: ['Cyclson', 'Bird', 'Pollution Token'] }] });
    g.on(/Cyclson/, { optionId: 'defeat' }, { p: 0 }); await g.end(); await g.end(); return [g.sup(0)[0], g.sup(1)[0], g.hp(0, 1), g.hp(1, 1)];
  },
  // Bulwark Snake: Accidental Dodge, Barrier of Faith und Test Flight negieren die ganze Karte auf dem Hero, auch die 80 Schaden (Nr. 92)
  bollwerk: async () => {
    const r = [];
    for (const [karte, schutz, abil] of [['Quick Attack', 'Accidental Dodge', 'Luck'], ['Quick Attack', 'Barrier of Faith', 'Support Magic'], ['Fireball', 'Test Flight', 'Magic Arts'], ['Burning Finger', 'Barrier of Faith', 'Support Magic']]) { const z = [];
      for (const sup of [['Bulwark Snake'], []]) { const g = await game({ hand: [karte], heroes: [{ abil: [KF, DM] }] }, { hand: [schutz], heroes: [{ abil: [x3(abil)], sup }] }, { phase: 3 }); g.on(new RegExp(karte), ['hero-1-0'], { p: 0, kind: 'target', always: true });
        await g.play(0, karte); z.push(zahl(g, new RegExp(schutz)) > 0, g.hp(1, 0), Object.keys(g.ps[1].heroes[0].statuses)); } r.push(z); }
    return r;
  },
  // 500 Piranhas in a Monster Suit: auch diese platzierte Creature bringt mit The Golden Gate 2 Gold
  piranhas: async () => {
    const P = '500 Piranhas in a Monster Suit', g = await game({ area: 'The Golden Gate', hand: [P], heroes: [{ abil: [SM, DM, KF] }] }, { heroes: [{ sup: ['Longclaw'] }] }), v = g.ps[1].gold;
    await g.play(0, P); return [g.sup(1)[0], g.ps[1].gold - v, g.gs._beschworenDiesenZug?.n];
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
