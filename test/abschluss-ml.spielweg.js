'use strict';
// Hilfsprozess zu `abschluss-ml.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Terror zählt jede aufgelöste Karte des Zugspielers, auch über einen Effekt gespielte (Learning, Taio, You are the Chosen One!!!, Friedhelm, Legendary Sword, Training)
  terrorWege: async () => {
    const r = [], t = (g) => (g.gs._terrorTracking?.[0] || []).slice().sort(), x2 = (s) => [s, s];
    const lauf = async (karten, held, x, tu) => { const g = await game({ hand: karten, deck: x.deck, heroes: [held] }, {}, { phase: x.phase ?? 3 }); g.on(/Learning|Training/, (ep) => { const i = (ep.eligibleIndices || []).find(k => g.ps[0].hand[k] === x.wahl) ?? 0; return { handIndex: i, cardName: x.wahl }; }, { always: true, p: 0 });
      if (x.wahl) sofort(g, x.wahl); await tu(g); r.push(t(g)); };
    await lauf(['Butterfly Cloud', 'Fireball'], { abil: [x3('Learning'), x2('Magic Arts'), x2('Destruction Magic')] }, { wahl: 'Fireball' }, g => g.play(0, 'Butterfly Cloud', { hero: 0 }));
    await lauf(['Fireball', 'Trunk Sand'], { name: "Taio, Absorber of the Mountain's Heart", abil: [KF, DM] }, {}, g => g.play(0, 'Fireball', { hero: 0 }));
    await lauf(['You are the Chosen One!!!', 'Fireball'], { abil: [MA, DM, KF] }, { wahl: 'Fireball' }, g => g.play(0, 'You are the Chosen One!!!', { hero: 0 }));
    await lauf([], { name: 'Friedhelm, the Misled Avenger', abil: [DM] }, { deck: ['Fireball'] }, g => g.heroFx(0, 0));
    await lauf(['Trunk Sand', BIRD], { abil: [KF], sup: ['Legendary Sword of a Barbarian King'] }, {}, g => { g.on(/Summon Bird/, () => ({ cardName: BIRD, handIndex: g.ps[0].hand.indexOf(BIRD), heroIdx: 0, zoneSlot: 1 })); return g.play(0, 'Trunk Sand', { hero: 0 }); });
    await lauf(['Fighting'], { abil: [['Training']] }, { wahl: 'Fighting', phase: 2 }, g => g.freeAbility(0, 0, 0));
    return r;
  },
  // Luck und Liquid Luck: „your opponent plays a card" fragt, wer sie gespielt hat, nicht, bei wem sie landet (Plant Golem, Powder Keg …)
  luckWer: async () => {
    const r = [], LU = [['Luck']];
    for (const c of ['Plant Golem', 'Elusive Hind', 'Hot Skull Potato', '500 Piranhas in a Monster Suit', 'Powder Keg', 'Future Tech Control Device']) {
      const g = await game({ hand: [], heroes: [{ sup: [BIRD] }, {}, { abil: LU }] }, { gold: 100, hand: [c, 'Heal'], heroes: [{ abil: [DM, DE, MA], sup: [BIRD] }, { abil: [SU, SM, KF], sup: [BIRD] }, {}] }, { phase: 2 });
      g.on(/Luck/, c, { kind: 'cardNamePicker' }); await g.freeAbility(0, 2, 0); await g.end(); if (!/Keg|Device/.test(c)) await g.phase(3); let ok; for (const x of [{ hero: 1, slot: 1 }, { hero: 0, slot: 1 }, { hero: 0, slot: 0, targetOwner: 0 }]) if (!ok) ok = await g.play(1, c, x).catch(() => 0);
      r.push([!!ok, g.log(/luck_trigger/).length]);
    }
    const g = await game({ hand: ['Plant Golem'], heroes: [{ abil: [['Summoning Magic']] }, {}, { abil: LU }] }, {}, { phase: 2 }); g.on(/Luck/, 'Plant Golem', { kind: 'cardNamePicker' }); await g.freeAbility(0, 2, 0); await g.phase(3); await g.play(0, 'Plant Golem', { hero: 0, slot: 1 }); r.push(g.log(/luck_trigger/).length);
    return r;
  },
  // Plant Golem beim Gegner: beschworen hat ihn der Spielende — Epic Entrance bekommt der Gegner angeboten, Layns Bonus gibt der Layn des Beschwörers
  beschwoererFenster: async () => {
    const r = [], n = (g, pi, re) => g.find(re).filter(p => p.pi === pi).length;
    for (const [a, b] of [[0, 1], [1, 0]]) { const L = 'Layn, Defender of Deri', g = await game({ hand: ['Plant Golem', 'Epic Entrance'], heroes: [{ ...(a ? {} : { name: L }), abil: [SM, KF] }] }, { hand: ['Epic Entrance'], heroes: [{ ...(b ? {} : { name: L }), abil: [KF, SM] }, { abil: [KF] }] }, { phase: 3, def: 'no' });   // der Hero unter dem Golem darf keine Action ausführen, also auch keine Reaction
      await g.play(0, 'Plant Golem', { hero: 0, slot: 1 }); const i = g.e.cardInstances.find(c => c.name === 'Plant Golem' && c.zone === 'support'); r.push([g.e.physicalSide(i), i.counters.maxHp ?? 0, n(g, 0, /Epic Entrance/), n(g, 1, /Epic Entrance/)]); }
    return r;
  },
  // Learning: ein Nein gilt nur für diesen Spell, das Einmal-Limit ist erst mit der Wahl verbraucht
  learningNein: async () => {
    const r = [], FR = x3('Friendship');
    for (const ja of [0, 1]) { const g = await game({ hand: ['Heal', 'Burning Finger', 'Love Shot', 'Poison Pollen'], heroes: [{ name: 'Beato, the Butterfly Witch', hp: 200, abil: [x3('Learning'), FR] }] }, {}, { phase: 3 });
      await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.on(/Learning/, 'no'); if (ja) g.on(/Learning/, (ep) => { r.gew = g.ps[0].hand[ep.eligibleIndices[0]]; return { handIndex: ep.eligibleIndices[0], cardName: r.gew }; }); g.on(/Learning/, 'no', { always: true });
      await g.play(0, 'Heal', { hero: 0 }); const a = zahl(g, /Learning/); await g.play(0, 'Burning Finger', { hero: 0 }); r.push([a, zahl(g, /Learning/) - a, !!r.gew && g.ps[0].discardPile.includes(r.gew), Object.keys(g.gs.hoptUsed || {}).some(k => k.startsWith('learning:'))]); }
    return r;
  },
  // Dajan: Possessed Blade hat keinen festen Preis und ist während des Gratis-Effekts gesperrt; ein Nullpreis (Misfire) macht sie wirklich gratis
  dajanSchwert: async () => {
    const c = 'Possessed Blade of Sinister Vengeance', g = await game({ gold: 96, hand: [c, 'Glass Sword'], heroes: [{ name: 'Dajan, Conqueror of the Treasure Cave' }, { abil: [KF, ['Trade', 'Trade']] }] }, {}, { phase: 2 });
    await g.heroFx(0, 0); const r = [g.state[0].players[0].manualCostArtifactsInHand, !!(await g.play(0, c, { hero: 1, slot: 0 })), g.ps[0].gold, !!(await g.play(0, 'Glass Sword', { hero: 1, slot: 0 })), g.ps[0].gold];
    const h = await game({ gold: 96, hand: [c], heroes: [{ abil: [KF, ['Trade', 'Trade']] }] }, {}, { phase: 2 }); h.e.gewaehreNullpreis(0, c, { nurEinmal: true }); return [...r, !!(await h.play(0, c, { hero: 0, slot: 0 })), h.ps[0].gold];
  },
  // Cool Repair: „half the equipped Artifact's Cost" ist die Hälfte dessen, was der Träger zahlen müsste (Fern halbiert, Tsu'Ki −10)
  coolRepair: async () => {
    const r = [];
    for (const [held, karte] of [['Gon, the Frostbringer', 'Vampiric Sword'], ['Fern, the Ship Slave', 'Vampiric Sword'], ["Tsu'Ki, the Lunatic Princess", 'Lunatic Cycle - New Moon']]) {
      const g = await game({ gold: 80, hand: ['Cool Repair'], discard: [karte], heroes: [{ name: held }, null, null] }, {}, { phase: 2 }); const k = require('../data/cards.json').find(c => c.name === karte).cost; await g.play(0, 'Cool Repair'); r.push([k, 80 - g.ps[0].gold, g.sup(0)[0][0] === karte]); }
    return r;
  },
  // Frog Race Boat und Shield of Death: „the first … each turn" zählt am Hero, auch was vor dem Anlegen geschah
  ersterSchaden: async () => {
    const r = [];
    for (const vorher of [0, 1]) { const g = await game({ gold: 60, hand: ['Frog Race Boat'], heroes: [{ sup: [BIRD, 'Cavalry'] }] }, {}, { phase: 2 }), q = () => ({ name: 'Gon, the Frostbringer', owner: 0, heroIdx: 0 }), hieb = () => g.run(g.e.actionDealDamage(q(), g.ps[1].heroes[0], 50, 'hero'));
      if (vorher) await hieb(); await g.play(0, 'Frog Race Boat', { hero: 0, slot: 2 }); await hieb(); const a = g.hp(1, 0); await hieb(); r.push([a, g.hp(1, 0)]); }
    for (const vorher of [0, 1]) { const g = await game({ gold: 60, hand: ['Shield of Death'], heroes: [{}] }, {}, { phase: 2 }), hieb = () => g.run(g.e.actionDealDamage({ name: 'x', owner: 1, controller: 1 }, g.ps[0].heroes[0], 50, 'other'));
      if (vorher) await hieb(); await g.play(0, 'Shield of Death', { hero: 0, slot: 0 }); await hieb(); await g.settle(); r.push(zahl(g, /Shield of Death/)); }
    return r;
  },
  // ???, the Throne Robber als Fern, the Liberated Fairy: der Pflicht-Abstieg am Ende des Gegnerzugs holt die angelegte Fern zurück
  thronFern: async () => {
    const g = await game({ hand: ['Fern, the Liberated Fairy'], heroes: [{ name: '???, the Throne Robber', hp: 900 }, {}, {}] }, {}, { phase: 2 });
    g.on(/Throne Robber/, 'Fern, the Liberated Fairy'); await g.heroFx(0, 0); g.on(/Fern/, 'hero-0-1', { kind: 'target' }); await g.heroFx(0, 0); const a = [g.ps[0].heroes[0].name, g.sup(0)[1][0]]; await g.end(); const b = g.sup(0)[1][0]; await g.end();
    return [...a, b, g.ps[0].heroes[0].name, g.sup(0)[1][0], g.ps[0].discardPile.includes('Fern, the Liberated Fairy')];
  },
  // ???, the Throne Robber nach dem Abstieg von Stormkissed Waflav: kein Aufstiegsziel für Waflav-Formen mehr
  thronWaflav: async () => {
    const g = await game({ hand: ['Stormkissed Waflav', 'Swampborne Waflav'], heroes: [{ name: '???, the Throne Robber', hp: 900 }] }, {}, { phase: 2 }); g.on(/Throne Robber/, 'Stormkissed Waflav'); await g.heroFx(0, 0); await g.end(); await g.end();
    const h = g.state[0].players[0].heroes[0]; return [h.name, !!h.ascensionReady, h.ascensionTargets || null, !!(await g.play(0, 'Swampborne Waflav', { hero: 0 })).success];
  },
  // Interference: Ultimate Destroyer Punch und Explosion Toss treffen zwei Ziele (Creature und Hero), der Hero ist also geschützt
  zweiZiele: async () => {
    const r = [];
    for (const n of [0, 1, 2]) { const g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ abil: [KF] }] }, { heroes: [{ sup: ['Cavalry'], abil: [Array(n).fill('Interference')] }] }, { phase: 3 }); g.on(/Destroyer/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([g.sup(1)[0][0], g.hp(1, 0)]); }
    for (const n of [0, 1, 2]) { const g = await game({ hand: ['Explosion Toss'], heroes: [{ sup: ['Cavalry'], abil: [DM] }] }, { hand: ['Betrayal'], heroes: [{ abil: [MA, DE, Array(n).fill('Interference')] }, {}, {}] }, { active: 1, phase: 3 }); g.on(/Betrayal/, ['equip-0-0-0'], { kind: 'target' }); await g.play(1, 'Betrayal', { hero: 0 }); r.push([zahl(g, /Explosion Toss/), g.hp(1, 0)]); }
    return r;
  },
  // Golden Wings: auch gegen Karten, die eine Creature nur wählen; Golden Wings und Reverse Prism fragen nach einem Nein nicht noch einmal
  fluegel: async () => {
    const r = [], n = (g, re) => g.find(re).filter(p => p.pi === 1 && p.kind === 'confirm').length;
    for (const [k, p, a] of [['Kidnapping', 3, 1], ['Capture Net', 2], ['Snow Cannon', 2], ['Poison Vial', 2], ['Book of Doom', 2], ['Magic Hammer', 3], ['Attack', 3]]) { const g = await game({ gold: 60, hand: [k], heroes: [{ abil: [DM, KF, MA] }, { abil: [DE, SU] }] }, { hand: ['Golden Wings'], heroes: [{ sup: [BIRD, 'Cavalry'] }] }, { phase: p });
      g.on(/Golden Wings/, 'no', { p: 1, always: true }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, k, { hero: a ?? 0 }); r.push([k, n(g, /Golden Wings/)]); }
    const g = await game({ hand: ['Flame Avalanche'], heroes: [{ abil: [DM] }] }, { hand: ['Reverse Prism'], heroes: [{ abil: [SU], sup: ['Cannon Tower', 'Cavalry'] }] }, { phase: 3 }); g.on(/Reverse Prism/, 'no', { always: true }); await g.play(0, 'Flame Avalanche', { hero: 0 }); r.push(n(g, /Reverse Prism/));
    return r;
  },
  // Cosmic Malfunction: auch gegen Kidnapping, Capture Net, Missing People, Sculpture Theft und Gold Trap
  kosmisch: async () => {
    const r = [], A = 'Analyzer from the Cosmic Depths', CM = { hand: ['Cosmic Malfunction'], heroes: [{ abil: [SM, SU], sup: [A] }] }, fertig = (g) => r.push([zahl(g, /Cosmic Malfunction/), g.e.cardInstances.some(c => c.name === A && c.zone === 'support' && (c.controller ?? c.owner) === 1)]);
    for (const [k, p] of [['Kidnapping', 3], ['Capture Net', 2], ['Missing People', 3]]) { const g = await game({ gold: 60, hand: [k], heroes: [{ abil: [MA, DE, SU] }] }, CM, { phase: p }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0 }); await g.play(0, k, { hero: 0 }); fertig(g); }
    { const g = await game({ gold: 60, hand: ['Snow Cannon', 'Sculpture Theft'], heroes: [{ abil: [MA] }] }, CM, { phase: 2 }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.play(0, 'Snow Cannon'); fertig(g); }
    { const g = await game({ heroes: [{ sur: 'Gold Trap', abil: [MA, DE, KF] }] }, { ...CM, heroes: [{ ...CM.heroes[0], abil: [SM, ['Trade']] }] }, { phase: 2, active: 1 }); g.on(/./, ['equip-1-0-0'], { kind: 'target', p: 0, always: true }); await g.run(g.e.actionGainGold(1, 5)); await g.settle(); fertig(g); }
    return r;
  },
  // „when your opponent chooses a target you control": nicht gegen Flächen und nicht, wenn man selbst gewählt hat (Big Oopsie, Chain Lightning, Cardinal Beast Qinglong)
  ohneWahl: async () => {
    const r = [], ch = { gold: 40, hand: ['Chaorc Interception', 'Invisibility Cloak', 'Deepsea Encounter', BIRD], heroes: [{ abil: [DM, MA, SU], sup: ['Chaorc Cannon Fodder', 'Chaorc Ruin Mourner'] }, { abil: [SM] }] }, n = (g) => ['Chaorc Interception', 'Invisibility Cloak', 'Deepsea Encounter'].map(k => g.find(new RegExp('^' + k)).filter(p => p.pi === 1).length);
    for (const k of ['Fireball', 'Howling in the Night', 'Blind Destruction', 'Big Oopsie', 'Chain Lightning']) { const g = await game({ hand: [k], heroes: [{ abil: [DM, DE, MA], sup: ['Glass Sword'] }] }, ch, { phase: 3, def: 'no' }); g.on(/./, ['hero-1-1'], { kind: 'target', p: 0 }); await g.play(0, k, { hero: 0, slot: 1 }); r.push([k, ...n(g)]); }
    { const g = await game({ heroes: [{ sup: ['Cardinal Beast Qinglong'] }] }, { ...ch, heroes: [...ch.heroes, { sur: 'Rolling Boulder', abil: [DM] }] }, { phase: 2, def: 'no' }); const ok = await g.creature(0, 0, 0); r.push(['Qinglong', ok, ...n(g), zahl(g, /Rolling Boulder/)]); }
    return r;
  },
  // Spectral Armor, Bamboo Shield: kommt der Treffer nicht an (Accidental Dodge), gilt die Marke nicht dem nächsten Schaden
  marken: async () => {
    const r = [];
    for (const k of [null, 'Spectral Armor', 'Bamboo Shield']) { const g = await game({ hand: ['Attack'], heroes: [{ atk: 80, abil: [DM], sup: ['Suspicious Monster'] }] }, { gold: 60, hand: [...(k ? [k] : []), 'Accidental Dodge'], heroes: [{ abil: [MA, x3('Luck'), SU] }] }, { phase: 3 });
      g.on(/Attack/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Accidental/, 'yes', { p: 1 }); if (k) g.on(new RegExp(k), 'yes', { p: 1 }); await g.play(0, 'Attack', { hero: 0 }); const a = g.hp(1, 0), h = g.ps[1].hand.length; g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); await g.creature(0, 0, 0); r.push([a, h, g.ps[1].hand.length, g.hp(1, 0)]); }
    return r;
  },
  // Surprise Party und Legendary Explorer Dajan: die Creature kommt direkt aus dem Deck (Cosmic Manipulation; ohne Level brächte sie nichts und fragt nicht)
  ausDemDeck: async () => {
    const g = await game({ hand: ['Surprise Party', 'Cosmic Manipulation'], deck: ['Cavalry', 'Heal', 'Heal'], heroes: [{ abil: [SU, SM] }] }, {}, { phase: 3, def: 'no' }); await g.play(0, 'Surprise Party', { hero: 0 });
    const cm = require('../cards/effects/_loader.js').loadCardEffect('Cosmic Manipulation'), alt = cm.postSummonReactionCondition; let ausDeck = false;   // Pollution Spewer hat kein Level: Manipulation fragt nicht, das Fenster nennt aber die Herkunft
    cm.postSummonReactionCondition = (gs, pi, e, inst, hc) => { ausDeck ||= !!hc?._summonedFromDeck; return alt(gs, pi, e, inst, hc); };
    const k = 'Legendary Explorer Dajan', h = await game({ gold: 80, hand: ['Cosmic Manipulation'], deck: ['Pollution Spewer'], heroes: [{ name: k, abil: [SU, SM] }] }, {}, { phase: 3 }); h.on(/^Cosmic Manipulation/, 'no', { always: true }); h.on(/Dajan/, 'Pollution Spewer', { kind: 'cardGallery' }); await h.heroFx(0, 0); cm.postSummonReactionCondition = alt;
    return [[g.sup(0)[0][0], zahl(g, /Cosmic Manipulation/)], [h.sup(0)[0][0], zahl(h, /Cosmic Manipulation/), ausDeck]];
  },
  // Divine Gift of Coolness ist eine Attack: Pfeile lassen sich nach der Wahl des Heroes anketten wie an Alliance
  coolPfeile: async () => {
    const r = [];
    for (const k of ['Alliance', 'Divine Gift of Coolness']) { const g = await game({ gold: 80, hand: [k, 'Racket Arrow'], heroes: [{ abil: [MA, KF, SU] }, {}] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); g.on(/Racket Arrow/, ['equip-1-0-0'], { kind: 'target' });
      await g.play(0, k, { hero: 0, slot: 1 }); r.push([k, zahl(g, /Racket Arrow/) > 0, g.sup(1)[0][0], g.sup(0)[0][1] === k || g.sup(0)[0][0] === k]); }
    return r;
  },
  // Clash of Champions verbietet nur Negieren, Umleiten und Senken: Punch in the Box antwortet auf den genommenen Schaden, Bamboo Shield bleibt zu
  clashPunch: async () => {
    const g = await game({ hand: ['Clash of Champions'], heroes: [{ hp: 900, maxHp: 900, atk: 80, abil: [KF], sup: ['Glass Sword'] }] }, { gold: 80, hand: ['Punch in the Box', 'Bamboo Shield', 'Spectral Armor'], heroes: [{ hp: 900, maxHp: 900, atk: 80, sup: ['Glass Sword'] }] }, { phase: 3 });
    g.on(/Punch in the Box/, ['hero-0-1'], { kind: 'target', p: 1 }); await g.play(0, 'Clash of Champions', { hero: 0 }); return [zahl(g, /Bamboo|Spectral/), g.ps[1].hand, g.hp(0, 1) < 400];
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
