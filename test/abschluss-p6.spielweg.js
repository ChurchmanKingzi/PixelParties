'use strict';
// Hilfsprozess zu `abschluss-p6.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Boomerang sperrt danach auch schon liegende Artifacts: Ausrüstung, Area, Artifact Creature, Hand- und Ablage-Effekt; Blood-Soaked Coin sperrt nur das Spielen und Anlegen
  boomerangAktivieren: async () => {
    const r = [];
    for (const k of ['Boomerang', 'Blood-Soaked Coin']) {
      const g = await game({ hand: [k, 'Mana Absorbing Crystal'], discard: ['Juice', 'Future Tech Prototypes', 'Future Tech Potion Launcher'], potions: ['Acid Vial'], area: "Smuggler's Pier", gold: 20,
        heroes: [{ sup: ['Future Tech Potion Launcher', 'Pocket Catapult', 'Cloak of Edge'] }, { sup: ['Debt-O-Tron Model Loan Shredder', 'Bird'] }] }, {}, { phase: 2 });
      const s = () => { const st = g.state[0]; return [(st.activatableEquips || []).filter(x => x.canActivate).map(x => x.cardName).join(), (st.activatableAreas || []).filter(x => x.canActivate).length, (st.activatableCreatures || []).filter(x => x.canActivate).map(x => x.cardName).join(),
        g.e.getHandActivatableCards(0).map(x => x.cardName).join(), g.e.getActivatableDiscardCards(0).map(x => x.cardName).join()]; };
      await g.settle(); r.push(s()); g.on(/Boomerang/, 'Juice', { kind: 'cardGallery' }); await g.play(0, k); r.push(s());
      r.push([await g.equip(0, 0, 1), await g.area(0, 0, "Smuggler's Pier"), await g.creature(0, 1, 0), await g.equip(0, 0, 2)]);
    }
    return r;
  },
  // Nach Boomerang legt auch kein Effekt mehr ein Artifact an (Wight, Riffel, Lolek, Treasure Theft, Loot the Princess, Overcharge, Gate to the Armory, Fern, Shapeshifter, Criminal Monkee …), das Angebot ist grau; eigene umhängen (Arms Trade, Inheritance Ceremony) bleibt erlaubt
  boomerangAnlegen: async () => {
    const r = [], SPERRE = (g) => { g.ps[0]._artifactLockTurn = g.ps[0]._artifactAktivLockTurn = g.gs.turn; }, voll = { abil: [MA, KF, SU] };
    const { DB } = require('./partie.spielweg.js'), eq = (g) => g.ps.map(p => p.supportZones.map(h => h.flat().filter(c => DB[c].cardType !== 'Creature').join('+')).join()).join('|');
    const lauf = async (name, p0, p1, tun, regeln = [], phase = 2) => { const g = await game(p0, p1, { phase }); SPERRE(g); for (const q of regeln) g.on(...q); await g.settle(); r.push([name, await tun(g), eq(g)]); return g; };
    await lauf('Wight', { discard: ['Juice', 'Pocket Catapult'], heroes: [{ sup: ['Weapon Collecting Wight'] }] }, {}, g => g.creature(0, 0, 0));
    await lauf('Riffel', { deck: ['Pocket Catapult'], discard: ['Pocket Catapult'], heroes: [{ name: 'Future Tech Gunslinger Riffel' }] }, {}, g => g.heroFx(0, 0));
    await lauf('Lolek', { deck: ['Pocket Catapult'], heroes: [{ name: 'Lolek, Mender of the Shattered Trident' }] }, {}, g => g.heroFx(0, 0));
    await lauf('Arms Trade', { hand: ['Arms Trade'], heroes: [voll, { sup: ['Pocket Catapult'] }] }, {}, g => g.play(0, 'Arms Trade'));
    await lauf('Treasure Theft', { hand: ['Treasure Theft'], heroes: [{ abil: [DE] }] }, { heroes: [{ sup: ['Pocket Catapult'] }] }, g => g.play(0, 'Treasure Theft'));
    await lauf('Loot', { hand: ['Loot the Princess'], heroes: [voll] }, { heroes: [{ sup: ['Pocket Catapult'] }] }, g => g.play(0, 'Loot the Princess'), [], 3);
    await lauf('Overcharge', { hand: ['Overcharge'], deck: ['Glass Sword', 'Pocket Catapult', 'Snake Race Boat'], heroes: [{ ...voll, sup: ['Cloak of Edge', 'Pocket Catapult'] }] }, {}, g => g.play(0, 'Overcharge'));
    const a = await lauf('Gate', { hand: ['Gate to the Armory'], deck: ['Pocket Catapult'], heroes: [{ abil: [MA, SM, DM] }] }, {}, g => g.play(0, 'Gate to the Armory'), [[/Equip/, 'yes', { kind: 'confirm' }], [/Gate/, 'no', { kind: 'confirm' }]]); r.push(a.ps[0].hand.includes('Pocket Catapult'));
    await lauf('Fern', { heroes: [{ name: 'Fern, the Liberated Fairy' }, {}] }, {}, g => g.heroFx(0, 0));
    await lauf('Shapeshifter', { hand: ['Nomu, Wanderer of Worlds'], heroes: [{ name: '???, the Shapeshifter' }] }, {}, g => g.heroFx(0, 0));
    await lauf('Criminal Monkee', { deck: ['Non-Fungible Monkee'], heroes: [{ sup: ['Criminal Monkee'] }] }, {}, async g => { g.ps[0].heroes[0]._investCounters = 4; return g.creature(0, 0, 0); });
    await lauf('Mine', { hand: ['Mine! Mine! Mine!'], heroes: [{ abil: [['Charme'], KF] }] }, { heroes: [{ sup: ['Pocket Catapult'] }] }, g => g.play(0, 'Mine! Mine! Mine!'));
    await lauf('Crusader', { deck: ["Crusader's Cutlass"], heroes: [{ name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Hookshot"] }] }, {}, g => g.end());
    await lauf('Darion', { hand: ['Quick Attack', 'Pocket Catapult'], heroes: [{ name: 'Darion, the Blood-Crazy Groundskeeper', abil: [KF] }] }, { heroes: [{ hp: 10 }] }, g => g.play(0, 'Quick Attack'), [], 3);
    await lauf('Deepsea Treasure', { hand: ['Deepsea Treasure'], deck: ['Pocket Catapult', 'Pocket Catapult', 'Pocket Catapult'], heroes: [{ abil: [SU] }] }, {}, async g => { const v = await g.play(0, 'Deepsea Treasure'); return [v, g.find(/right now/).length]; }, [], 3);
    await lauf('Ceremony', { hand: ['Inheritance Ceremony'], heroes: [{ abil: [SU], sup: ['Pocket Catapult'] }, { hp: 100, maxHp: 400 }] }, {}, g => g.play(0, 'Inheritance Ceremony'), [[/Inheritance/, 'hero-0-1', { kind: 'target' }]]);
    return r;
  },
  // Gerrymander entscheidet nicht, OB der Gegner eine Reaction oder Surprise spielt (Kettenfenster, Umleitung, Schadens- und Todesfenster, Boots of Hermes, Front Soldier, Doomed Town Guard); sein „may" bleibt dabei unverbraucht
  gerryReaktion: async () => {
    const r = [], G = { heroes: [{ sup: ['Gerrymander'], abil: [DM, MA, KF] }] };
    const lauf = async (name, p0, p1, tun, re = new RegExp(name), o = {}) => { const g = await game({ ...G, ...p0, heroes: p0.heroes || G.heroes }, p1, { phase: 3, ...o }); g.on(/./, (ep) => (/Boots/.test(name) && /Frost Rune/.test(ep.title)) || re.test(ep.title) ? 'yes' : 'no', { kind: 'confirm', always: true }); await tun(g);
      const f = g.prompts.filter(p => p.kind === 'confirm' && re.test(p.title)); r.push([name, f.map(p => [p.pi, /Gerrymander/.test(p.title)]).join(), Object.keys(g.gs.gerryUsed || {}).length]); return g; };
    const P = (hand, x = {}) => ({ hand, heroes: [{ abil: [MA, DE, SU], ...x }, { abil: [SM, DM, KF] }] });
    await lauf("The Master's Plan", { hand: ['Fireball', BIRD] }, P(["The Master's Plan"]), g => g.play(0, 'Fireball'));
    await lauf('Martyry', { hand: ['Icebolt'] }, P(['Martyry']), g => { g.on(/Icebolt/, 'hero-1-1', { kind: 'target' }); return g.play(0, 'Icebolt'); });
    await lauf('Doomed Town Guard', { hand: ['Icebolt'] }, P(['Doomed Town Guard'], { sup: [BIRD] }), g => { g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' }); return g.play(0, 'Icebolt'); });
    await lauf('Frost Rune', { hand: ['Icebolt'] }, P([], { sur: 'Frost Rune' }), g => { g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); return g.play(0, 'Icebolt'); });
    await lauf('Emergency Spell Armor', { hand: ['Fireball'] }, { hand: ['Emergency Spell Armor'], heroes: [{ hp: 50, maxHp: 400, abil: [SU, MA, DE] }] }, g => { g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); return g.play(0, 'Fireball'); });
    await lauf('Loyal Bone Dog', { hand: ['Icebolt'] }, P(['Loyal Bone Dog'], { sup: ['Loyal Terrier'] }), g => { g.on(/Icebolt/, 'equip-1-0-0', { kind: 'target' }); return g.play(0, 'Icebolt'); });
    await lauf('Boots of Hermes', { hand: [] , heroes: [{ sup: ['Gerrymander'], sur: 'Frost Rune', abil: [DM, DE, SM] }] }, P(['Boots of Hermes', 'Icebolt'], { abil: [DM, DE, SM] }), g => { g.on(/Icebolt/, 'hero-0-0', { kind: 'target' }); return g.play(1, 'Icebolt'); }, undefined, { active: 1 });
    return r;
  },
  // Gerrymander wählt bei Yolomungandr (Einsatz und Zugende) Heroes oder Creatures, bei der Harpthenean War Counselor und bei Dante den Weg — aber nicht, mit welcher Art Action der Blue-Ice Dragon kommt
  gerryWaehlt: async () => {
    const r = [], G = { heroes: [{ sup: ['Gerrymander'] }] }, wer = (g, re) => g.prompts.filter(p => p.kind !== 'target' && re.test(p.title + p.msg)).map(p => [p.pi, p.kind, /Gerrymander/.test(p.title)].join());
    for (const gerry of [true, false]) {
      const Y = 'Yolomungandr, Ender of Coolness', B = gerry ? G : { heroes: [{ sup: [BIRD] }] };
      const g = await game({ area: WOW, hand: [Y], heroes: [{ abil: [SM] }] }, B, { phase: 3, mut: g => { for (const c of [BIRD]) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
      g.on(/Yolo/, { optionId: 'creatures' }, { kind: 'optionPicker', always: true }); await g.play(0, Y); r.push([wer(g, /Yolo/), g.hp(1, 0), g.hp(1, 0, 0)]); await g.end(); r.push([wer(g, /Yolo/), g.hp(1, 0), g.hp(1, 0, 0)]);
    }
    const h = await game({ gold: 20, heroes: [{ sup: ['Harpthenean War Counselor'] }] }, G, { phase: 2 }); h.on(/War Couns/, { optionId: 'gold' }, { kind: 'optionPicker' }); await h.creature(0, 0, 0); r.push([wer(h, /War Couns/), h.ps[0].gold]);
    for (const weg of ['spell', 'area']) { const d = await game({ hand: ['Fireball'], deleted: ['Slippery Ice'], heroes: [{ name: 'Dante, the Wanderer of Hell' }] }, G, { phase: 2 }); d.on(/Dante/, { optionId: weg }, { kind: 'optionPicker' }); d.on(/Dante/, 'Fireball', { kind: 'forceDiscardCancellable' }); await d.heroFx(0, 0); r.push([wer(d, /Dante/), d.gs.areaZones[0], d.ps[0].deletedPile.includes('Fireball')]); }
    const b = await game({ hand: ['Blue-Ice Dragon'], heroes: [{ abil: [SM, DM], sup: [BIRD, BIRD] }] }, G, { phase: 3 }); b.on(/Blue-Ice/, 'yes', { kind: 'confirm' }); await b.play(0, 'Blue-Ice Dragon', { slot: 2 }); r.push([wer(b, /How do you want/), Object.keys(b.gs.gerryUsed || {}).length, b.sup(0)[0]]);
    return r;
  },
  // Horror Clown und Hardy Slime: könnte der Spell oder Creature-Effekt sie wählen, muss er es, auch statt eines eigenen Ziels (Heal, Cure, Icebolt, Skeleton Healer); wo genau 2 nötig sind, muss er dabei sein (Voodoo Curse, Enemy of my Enemy)
  clownStattEigener: async () => {
    const r = [], CL = 'Deepsea Horror Clown';
    for (const spott of [CL, 'Hardy Slime']) for (const [n, wund] of [['Heal', true], ['Cure', true], ['Icebolt', false], ['Skeleton Healer', true], ['Voodoo Curse', false], ['Enemy of my Enemy', false]]) {
      const kreatur = n === 'Skeleton Healer';
      const g = await game({ hand: kreatur ? [] : [n], heroes: [{ hp: 100, maxHp: 400, abil: [SU, DM, n === 'Enemy of my Enemy' ? MA : DE], st: { burned: { appliedTurn: 1, appliedBy: 1 } }, sup: ['', '', kreatur ? n : 'Dragolfin'] }, { hp: 100, maxHp: 400, abil: [['Singing', 'Singing', 'Singing']] }] }, { hand: [], heroes: [{ hp: 300, sup: [spott, BIRD] }] }, { phase: kreatur ? 2 : 3 });
      const c = g.inst(1, 0, 0); Object.assign(c.counters, { forcesTargeting: true, forcesTargeting_pi: 0, forcesTargeting_untilTurn: g.gs.turn, forcesTargeting_nurAttackSpellKreatur: true, ...(spott === CL ? {} : { forcesTargeting_nurDabei: true }) });
      if (wund) { c.counters.currentHp = 10; c.counters.burned = 1; }
      let ids, wund0 = null; g.on(/./, (pt) => { ids ||= pt.validTargets.filter(t => !t.ineligible).map(t => t.id + (t.pflichtZiel ? '!' : '')); return null; }, { kind: 'target', always: true });
      if (kreatur) await g.creature(0, 0, 2); else { await g.settle(); wund0 = g.state[0].heroPlayableCards.own[0].includes(n) && !g.state[0].blockedSpells.includes(n); await g.play(0, n, { hero: 0 }); } r.push([spott.slice(0, 5), n, wund0, ids?.join()]);
    }
    return r;
  },
  // Jack nach einem Hero-Kill ist auch für seinen eigenen Spieler unwählbar: keine Ability, kein Equip (Hand, Effekt, Gegner), kein „Attach to a Hero"; „Attach this card to the user", Beschwören und Kämpfen gehen weiter
  jackUnwaehlbar: async () => {
    const r = [], JACK = 'Jack, the Crooked Killer';
    const lauf = async (name, p0, tun, regeln = [], o = {}, p1 = {}) => { const g = await game({ ...p0, heroes: [{ name: JACK, abil: [KF, MA, SU], ...(p0.jack || {}) }, ...(p0.rest || [null, null])] }, p1, { phase: 2, ...o });
      g.e.addHeroTargetBlocker(0, 0, JACK, { untilTurn: g.gs.turn + 1, appliedBy: 0, alle: true }).alle = true; for (const q of regeln) g.on(...q); await g.settle();
      const grau = (g.state[0].unactivatableArtifacts || []).join(); const v = await tun(g); r.push([name, v, g.ps[0].hand.join(), grau, g.sup(0).map(z => z.join()).join('|'), g.ps[0].abilityZones[0].map(z => z.length).join()]); return g; };
    await lauf('Ability', { hand: ['Fighting', 'Leadership'], jack: { abil: [KF] } }, g => g.play(0, 'Leadership', { hero: 0 }));
    await lauf('Equip', { hand: ['Pocket Catapult'] }, g => g.play(0, 'Pocket Catapult', { hero: 0 }));
    await lauf('Equip anderer', { hand: ['Pocket Catapult'], rest: [{}, null] }, g => g.play(0, 'Pocket Catapult', { hero: 1 }));
    await lauf('Wight', { discard: ['Pocket Catapult'], jack: { sup: ['Weapon Collecting Wight'] } }, g => g.creature(0, 0, 0));
    await lauf('Pressed Skill', { hand: ['Pressed Skill', 'Leadership'], jack: { abil: [KF] } }, g => g.play(0, 'Pressed Skill'));
    await lauf('Greatmaw Shark', { jack: { sup: ['Greatmaw Shark', BIRD] } }, g => g.creature(0, 0, 0));
    await lauf('Siege', { hand: ['Siege'], jack: { abil: [['Magic Arts', 'Magic Arts', 'Magic Arts'], DE, SU] } }, g => g.play(0, 'Siege', { slot: 1 }), [], { phase: 3 });
    await lauf('Prayer (user)', { hand: ['Prayer'], jack: { abil: [SU, MA, DE] } }, g => g.play(0, 'Prayer', { slot: 1 }), [], { phase: 3 });
    await lauf('Beschwören', { hand: ['Archer'], jack: { abil: [SM] } }, g => g.play(0, 'Archer', { slot: 2 }), [], { phase: 3 });
    await lauf('Gegner', {}, g => g.play(1, 'Jungle Wall', { hero: 0, targetOwner: 0 }), [], { active: 1 }, { hand: ['Jungle Wall'] });
    return r;
  },
  // True Form: Güldefaber bekommt 10 Gold, wenn ER sie nutzt, nicht wenn ein anderer Hero durch sie zu Güldefaber wird; ebenso Arthor (Abwurf), Santa Klaus (2 Karten), Inya (Fantasy Buddy)
  trueFormNutzer: async () => {
    const r = [];
    for (const [n, mess] of [['Güldefaber, the King of Dwarfs', g => g.ps[0].gold], ['Arthor, the King of Blackport', g => g.ps[1].hand.length], ['Santa Klaus', g => g.ps[1].hand.length], ['Card Game Player Inya', g => g.sup(0)[0].filter(Boolean).length]]) for (const [von, nach] of [[n, 'Gon, the Frostbringer'], ['Gon, the Frostbringer', n]]) {
      const g = await game({ hand: ['True Form', nach, BIRD, BIRD, BIRD, BIRD], heroes: [{ name: von, abil: [MA, SM] }] }, { hand: [BIRD, BIRD, BIRD] }, { phase: 3 }); const vor = mess(g);
      g.on(/True Form/, (ep) => ({ cardName: nach, handIndex: g.ps[0].hand.indexOf(nach) }), { kind: 'pickHandCard' }); await g.play(0, 'True Form'); r.push([von.slice(0, 5), g.ps[0].heroes[0].name.slice(0, 5), mess(g) - vor]);
    }
    return r;
  },
  // Zugende: Wowhalla legt erst ihre Karte auf den Stack, dann rechnet Yolomungandr mit ihr (auch wenn die Schlange länger liegt)
  wowhallaZuerst: async () => {
    const g = await mitStapel([BIRD, BIRD], { heroes: [{ sup: ['Yolomungandr, Ender of Coolness'] }] }, {}, { phase: 2 }); g.on(/Yolo/, 'yes', { kind: 'confirm' }); g.on(/Yolo/, { optionId: 'heroes' }, { kind: 'optionPicker' });
    await g.settle(); const vor = g.hp(1, 0), i = g.e.cardInstances.findIndex(c => c.name === WOW); g.e.cardInstances.push(...g.e.cardInstances.splice(i, 1)); await g.end(); return [g.ps[0].coolnessStack.length, vor - g.hp(1, 0)];
  },
  // Butterfly Cloud: in derselben Runde mehrfach, in der eigenen nächsten nicht, in der übernächsten wieder; auch eine Wolke im Gegnerzug sperrt die eigene nächste Runde
  wolkeSperre: async () => {
    const r = [], W = 'Butterfly Cloud', offen = (g) => g.e.getHeroPlayableCards(0).own?.[0]?.includes(W) ?? null;
    for (const gegnerzug of [false, true]) { const g = await game({ hand: [W, W, W], heroes: [{ abil: [MA] }] }, {}, { phase: gegnerzug ? 2 : 3, active: gegnerzug ? 1 : 0 }), z = [];
      if (gegnerzug) g.ps[0]._butterflyCloudUsedThisTurn = true; else { z.push(await g.play(0, W)); await g.end(); }
      await g.end(); for (let k = 0; k < 2; k++) { if (g.gs.activePlayer !== 0) await g.end(); await g.phase(3); z.push([g.gs.turn, await g.play(0, W)]); await g.end(); } r.push(z); }
    return r;
  },
  // Kent: Damage Fees sperrt die Actions auch aus 0 oder mehr Gold nicht (nach dem Loan Shredder darf gehandelt werden), solange das Gold negativ ist, schon; Kents eigener Kredit sperrt weiter
  kentFees: async () => {
    const r = [];
    for (const [gold, karte] of [[0, 'Debt-O-Tron Damage Fees'], [6, 'Debt-O-Tron Damage Fees'], [6, 'Wheels']]) {
      const g = await game({ hand: [karte, 'Quick Attack', 'Quick Attack'], deck: [BIRD, BIRD, BIRD], gold: 0, heroes: [{ name: 'Kent, the Indebted Apprentice', sup: ['Debt-O-Tron Model Loan Shredder'] }, { abil: [KF] }] }, {}, { phase: 2 });
      g.ps[0].gold = gold; await g.play(0, karte); const imMinus = [g.ps[0].gold, g.e.areActionsBlocked(0)]; await g.creature(0, 0, 0); r.push([...imMinus, g.ps[0].gold, g.e.areActionsBlocked(0), await g.play(0, 'Quick Attack', { hero: 1 })]);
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
