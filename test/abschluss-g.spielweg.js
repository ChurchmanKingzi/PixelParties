'use strict';
// Hilfsprozess zu `abschluss-g.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Summoning Instructions: X wählt, wer die Karte anlegt — auch an einem übernommenen Hero
  instruktionen: async () => {
    const r = [];
    for (const s of [0, 1]) { const g = await game({ hand: ['Summoning Instructions'], gold: 60 }, {}, { phase: 2 }); if (s) await klau(g, 0, 1, 0); g.on(/Choose X/, (ep) => ({ optionId: '3' }), { always: true });
      await g.play(0, 'Summoning Instructions', { hero: 0, slot: 1, ...(s ? { targetOwner: 1 } : {}) }); r.push([g.find(/Choose X/).map(p => p.pi), g.inst(s, 0, 1)?.counters.levelGapCoverage]); }
    return r;
  },
  // Übernommener Hero während seiner eigenen Aktivierung: Heragas zieht für die besiegte Creature, auch wenn der eigene Hero am selben Platz besiegt ist oder dem Gegner gehört; Fragen und Gold gehen an den Beherrscher
  aktivierung: async () => {
    const r = [], H = { name: 'Heragas, the Monster Slayer', abil: [KF, x3('Adventurousness'), x3('Diplomacy')] }, V = { sup: [BIRD] };
    for (const art of ['eigen', 'besiegt', 'getauscht']) { const s = art === 'eigen' ? 0 : 1, x = s ? fremd(1) : { hero: 0 }, g = await game({ gold: 40, heroes: [s ? { hp: art === 'besiegt' ? 0 : 400, maxHp: 400 } : H] }, { gold: 0, heroes: [s ? H : {}, V, V] }, { phase: 2 });
      if (s) await klau(g, 0, 1, 0); if (art === 'getauscht') await klau(g, 1, 0, 0); const n = g.ps[0].hand.length;
      g.on(/Heragas/, 'equip-1-1-0', { kind: 'target' }); await g.heroFx(0, 0, x); const a = [g.find(/Heragas/)[0]?.pi, !!g.inst(1, 1, 0), g.ps[0].hand.length - n];
      await g.freeAbility(0, 0, 2, x); const b = [g.find(/Diplomacy/)[0]?.pi, g.sup(1)[2][0]]; await g.phase(3); const gold = g.ps.map(p => p.gold); await g.ability(0, 0, 1, x); r.push([art, ...a, ...b, g.ps.map((p, i) => p.gold - gold[i])]); }
    return r;
  },
  // Madame Guillotine: „any Ability attached to any Hero they control" zählt nach Kontrolle — mein dem Gegner überlassener Hero ja, sein von mir übernommener nein
  guillotine: async () => {
    const g = await game({ heroes: ['Madame Guillotine, the Great Equalizer', {}, { abil: [['Wisdom']] }] }, { heroes: [{ abil: [['Charme']] }, { abil: [KF] }], hand: ['Quick Attack'] }, { active: 1, phase: 2 });
    await klau(g, 0, 1, 0); await klau(g, 1, 0, 2); await g.phase(3); g.on(/Guillotine/, 'ability-0-2-0', { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 1 });
    return [g.find(/Guillotine/)[0]?.ids, g.ps[0].abilityZones[2][0]];
  },
  // Zweite Aktion der Action Phase (Zhigao, Reiza, Duigno): die Phase bleibt nach einer Creature oder Ability offen, auch wenn der Geber auf der Brettseite des Gegners steht
  zweiteAktion: async () => {
    const r = [], VOGEL = [BIRD, BIRD];
    for (const s of [0, 1]) { const x = s ? fremd(1) : { hero: 0 }, bau = async (H, rest = []) => { const g = await game({ hand: VOGEL, heroes: s ? [] : [H] }, { heroes: s ? [H, ...rest] : [{}, ...rest] }, { phase: 2 }); if (s) await klau(g, 0, 1, 0); await g.phase(3); return g; };
      let g = await bau({ name: 'Zhigao, the Heavenly Emperor', abil: [SM, x3('Adventurousness')] }); r.push(['Zhigao', s, await g.play(0, BIRD, { slot: 0, ...x }), g.gs.currentPhase, await g.play(0, BIRD, { slot: 1, ...x }), g.gs.currentPhase]);
      g = await bau({ name: 'Zhigao, the Heavenly Emperor', abil: [SM, x3('Adventurousness')] }); r.push(['Ability', s, await g.ability(0, 0, 1, x), g.gs.currentPhase]);
      const P = { st: { poisoned: { appliedTurn: 4, appliedBy: 0, stacks: 1 } } }; g = await game({ hand: VOGEL, heroes: s ? [] : [{ name: 'Reiza, the Chief Tormentor', abil: [SM] }] }, { heroes: s ? [{ name: 'Reiza, the Chief Tormentor', abil: [SM] }, P, P] : [P, P, P] }, { phase: 2 });
      if (s) await klau(g, 0, 1, 0); await g.phase(3); r.push(['Reiza', s, await g.play(0, BIRD, { slot: 0, ...x }), g.gs.currentPhase]); }
    const g = await game({ hand: VOGEL, heroes: [{ abil: [SM] }] }, { heroes: [{ sup: ['Duigno, the Flaming Phoenix'] }] }, { phase: 2 }); g.e.actionStealCreature(0, g.inst(1, 0, 0), { sourceName: 'Deepsea Succubus' }); await g.settle(); await g.phase(3);
    r.push(['Duigno', await g.play(0, BIRD, { hero: 0 }), g.gs.currentPhase, await g.play(0, BIRD, { hero: 0, slot: 1 }), g.gs.currentPhase]); return r;
  },
  // Mind Control mit Loot the Princess umgehängt: überschreitet der freigegebene Hero die Obergrenze, geht genau eine Karte in die Ablage; an einen anderen Hero gehängt nimmt sie den Hero mit
  gedankenkontrolle: async () => {
    const g = await game({ hand: ['Mind Control'], heroes: [{ abil: [MA] }, { hp: 0, maxHp: 400 }, { hp: 0, maxHp: 400 }] }, { heroes: [{ abil: [KF] }, { abil: [KF] }], hand: ['Loot the Princess'] }, { phase: 3 });
    g.on(/Mind Control/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Mind Control', { hero: 0 }); await g.end(); await g.phase(3); g.on(/Loot/, 'hero-0-0', { kind: 'target' }); g.on(/Loot/, 'equip-1-0-0', { kind: 'target' });
    await g.play(1, 'Loot the Princess', { hero: 1 }); const r = [gesamt(g, 'Mind Control'), g.ps[0].discardPile.filter(n => n === 'Mind Control').length, g.ps[1].heroes[0].permaControlBy ?? null];
    const k = await game({ heroes: [{}, { hp: 0, maxHp: 400 }, { hp: 0, maxHp: 400 }] }, { heroes: [{}, { hp: 0, maxHp: 400 }] }, { phase: 2 }); k.ps[1].supportZones[0][0].push('Mind Control'); const i = k.e._trackCard('Mind Control', 1, 'support', 0, 0); i.originalOwner = 0;
    await k.run(k.e.runHooks('onCardEnterZone', { enteringCard: i, toZone: 'support', toHeroIdx: 0 })); const vor = k.ps[1].heroes.map(h => h.permaControlBy ?? null); await k.run(k.e.actionTransferAttachment(i, 1, 2, 0, { sourceName: 'Tea' })); r.push(vor, k.ps[1].heroes.map(h => h.permaControlBy ?? null), gesamt(k, 'Mind Control')); return r;
  },
  // Träger mitten im Zug mit Golden Apple übernommen: Swellpnir gibt ihm in der Action Phase die zweite Attack, Cute Crown, Muras und Marianne ihre Zusatzaktion — höchstens einmal je Zug
  mittenImZug: async () => {
    const r = [], bau = async (H, hand) => { const g = await game({ hand: ['Golden Apple', ...hand], gold: 30 }, { heroes: [H] }, { phase: 2 }); g.on(/Golden Apple/, 'hero-1-0', { kind: 'target' }); g.on(/Heavy Hit/, 'hero-1-1', { kind: 'target', always: true }); return g; };
    let g = await bau({ abil: [KF], sup: ['Swellpnir, Mount of Coolness'] }, ['Heavy Hit', 'Heavy Hit']); g.inst(1, 0, 0).counters.vomCoolnessStack = 1; await g.play(0, 'Golden Apple'); await g.phase(3); r.push([await g.play(0, 'Heavy Hit', fremd(1)), g.gs.currentPhase, await g.play(0, 'Heavy Hit', fremd(1)), g.gs.currentPhase]);
    for (const [H, k] of [[{ abil: [SM], sup: ['Cute Crown'] }, 'Cute Bird'], [{ name: 'Marianne, the Cocky Caretaker', abil: [SM] }, BIRD], [{ name: 'Idej Lord Nobunakin', abil: [KF], sup: ['Idej Sword - Muras'] }, 'Heavy Hit']]) { g = await bau(H, [k, k]); await g.play(0, 'Golden Apple'); r.push([k, await g.play(0, k, { slot: 1, ...fremd(1) }), await g.play(0, k, { slot: 2, ...fremd(1) })]); }
    return r;
  },
  // Eine per Deepsea Succubus geliehene Creature („cannot be defeated") ist kein Opfer: Garius, Sacrifice to Divinity, Ladder to the Sky und Temple of Sacrifice (als Zusatzaktion) sind ohne anderes Opfer gesperrt
  geliehenesOpfer: async () => {
    const r = [];
    for (const l of [0, 1]) { const bau = async (o) => { const g = await game({ gold: 60, deck: [BIRD, 'Cute Bird', 'Divinity'], ...o }, { heroes: [{ sup: ['Mimic'] }] }, { phase: 2 }); g.e.actionStealCreature(0, g.inst(1, 0, 0), { damageImmune: !!l, sourceName: 'Deepsea Succubus' }); await g.settle(); return g; };
      let g = await bau({ heroes: ['Garius, the Great Reformer'] }); const z = [g.state[0].activeHeroEffects.length, await g.heroFx(0, 0), g.prompts.length > 0];
      for (const k of ['Sacrifice to Divinity', 'Ladder to the Sky', 'Temple of Sacrifice']) { g = await bau({ hand: [k], heroes: [{ abil: [SM, MA] }] }); z.push(await g.play(0, k, { hero: 0 }), g.ps[0].hand.includes(k)); } r.push(z); }
    return r;
  },
  // Destructive Puppet Shishi: die übrigen Puppets sind danach gesperrt, auch wenn der Gegner Shishi selbst wählt
  shishi: async () => {
    const r = [], P = ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'];
    for (const z of ['equip-0-0-0', 'equip-0-1-0']) { const g = await game({ hand: [BIRD, BIRD], deck: [BIRD], heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: P }, { sup: [BIRD] }] }, {}, { phase: 2 });
      g.on(/Shishi/, ['equip-0-0-0', 'equip-0-0-1', 'equip-0-1-0'], { kind: 'target', p: 0 }); g.on(/Shishi/, z, { kind: 'target', p: 1 }); r.push([await g.creature(0, 0, 0), g.sup(0)[0], await g.creature(0, 0, 1), await g.creature(0, 0, 2)]); }
    return r;
  },
  // Mit Secret Spell Book zurückgeholt und am gegnerischen Hero liegen gelassen: Heart of Ice friert den Angreifer DIESES Heroes ein; The Stormblade und Charm of Balance lösen nicht mehr aus, wenn der Gegner den eigenen Hero am selben Platz trifft; Dichotomy sperrt Schadenssenkungen, auch wenn der eigene Hero am selben Platz besiegt ist
  liegenGelassen: async () => {
    const r = [];
    for (const [k, wer, ziel] of [['Heart of Ice', 0, 'hero-1-0'], ['The Stormblade', 1, 'hero-0-0'], ['Charm of Balance', 1, 'hero-0-0']]) { const g = await game({ hand: ['Secret Spell Book', 'Quick Attack', BIRD], heroes: [{}, { abil: [KF] }] }, { hand: ['Quick Attack', BIRD, BIRD], heroes: [{ sup: [k] }, { abil: [KF] }] }, { phase: 2 });
      g.inst(1, 0, 0).originalOwner = 0; g.on(/Secret Spell/, null, { kind: 'zonePick' }); await g.play(0, 'Secret Spell Book'); if (wer) await g.end(); await g.phase(3); g.on(/Quick/, ziel, { kind: 'target', p: wer }); await g.play(wer, 'Quick Attack', { hero: 1 });
      r.push([k, !!g.inst(1, 0, 0), !!g.ps[wer].heroes[1].statuses?.frozen, g.log(/stormblade_cycle/).length, g.inst(1, 0, 0)?.counters.balance || 0]); }
    const D = 'Dichotomy of Luna and Tempeste', g = await game({ hand: ['Secret Spell Book'], heroes: [{ hp: 0, maxHp: 400 }, { st: { burned: { permanent: true, appliedTurn: 4, appliedBy: 1 } } }] }, { heroes: [{ sup: [D] }] }, { phase: 2 }); g.inst(1, 0, 0).originalOwner = 0; g.on(/Secret Spell/, null, { kind: 'zonePick' }); await g.play(0, 'Secret Spell Book');
    r.push([D, g.e._surpriseReduktionGesperrt({ kind: 'hero', owner: 0, heroIdx: 1, hero: g.ps[0].heroes[1] }, { name: 'Fireball', owner: 1 })]);
    return r;
  },
  // Bonded Companion: von der Hand auch an einen dauerhaft übernommenen Hero mit der verlangten Ability, nicht an einen ohne sie; der Beherrscher bekommt den Effekt
  begleiter: async () => {
    const r = [];
    for (const [k, ab] of [['Humby', 'Adventurousness'], ['Mellvy', 'Alchemy'], ['Orphy', 'Creativity'], ['Thuly', 'Occultism']]) for (const hat of [1, 0]) { const n = 'Bonded Companion ' + k, g = await game({ hand: [n], heroes: [{ hp: 0, maxHp: 400, abil: [[ab]] }] }, { heroes: [{ abil: [hat ? [ab] : ['Fighting'], SM, MA] }] }, { phase: 2 });
      await klau(g, 0, 1, 0); await g.phase(3); const l = (g.state[0].heroPlayableCards.charmed?.[0] || []).includes(n); r.push([k, hat, l, await g.play(0, n, { ...fremd(1), slot: 1 }), g.sup(1)[0][1]]);
      if (k === 'Humby' && hat) { const gold = g.ps.map(p => p.gold); await g.run(g.e.actionGainGold(0, 5, { source: 'x' })); r.push(g.ps.map((p, i) => p.gold - gold[i])); } }
    return r;
  },
  // Spreading Rumor mit übernommenem Hero: Zusatzaktion unabhängig vom eigenen Hero am selben Platz (besiegt, Frozen); ein handlungsunfähiger übernommener Hero kann nicht
  geruecht: async () => {
    const r = [], fr = { frozen: { duration: 3 } };
    for (const [e, f] of [[{}, {}], [{ hp: 0, maxHp: 400 }, {}], [{ st: fr }, {}], [{}, { st: fr }]]) { const g = await game({ hand: ['Spreading Rumor'], heroes: [e] }, { hand: [BIRD], heroes: [{ abil: [DE], ...f }] }, { phase: 2 }); await klau(g, 0, 1, 0);
      g.on(/Spreading Rumor/, { cardName: BIRD }, { kind: 'cardNamePicker' }); r.push([await g.play(0, 'Spreading Rumor', fremd(1)), g.gs.currentPhase, g.ps[1].hand.length]); }
    return r;
  },
  // Artifact Creatures (Robird, Pollution Spewer, Debt-O-Trons) dürfen in die Zonen eines übernommenen Heroes, nicht in die eines abgegebenen; nie still an den eigenen Hero am selben Platz
  artefaktKreatur: async () => {
    const r = [], VOLL = { sup: [BIRD, BIRD, BIRD] };
    for (const k of ['Robird', 'Pollution Spewer', 'Debt-O-Tron Model Loan Shredder']) for (const own of [VOLL, {}]) { const g = await game({ hand: [k, BIRD, BIRD, BIRD], gold: k[0] === 'D' ? -5 : 90, heroes: [own, VOLL, VOLL] }, {}, { phase: 2 }); await klau(g, 0, 1, 0);
      const z = g.state[0].kontrollAusruestZiele[k], a = await g.play(0, k, { slot: 1, ...fremd(1), targetOwner: 1 }), i = g.inst(1, 0, 1); r.push([k, z, a, g.sup(1)[0][1], i?.controller, i?.originalOwner, g.sup(0)[0][1]]); }
    for (const x of [{ hero: 0 }, { hero: 1, targetOwner: 1 }, { hero: 1 }]) { const g = await game({ hand: ['Robird'], gold: 60 }, {}, { phase: 2 }); await klau(g, 1, 0, 0); r.push([await g.play(0, 'Robird', { slot: 0, ...x }), g.sup(0).map(h => h[0])]); } return r;
  },
  // Mischief Militia - Banner Bearer reagiert, wenn der Gegner einen Hero angreift, den ich ihm weggenommen habe — nicht, wenn ich selbst ihn treffe
  bannertraeger: async () => {
    const r = [], B = 'Mischief Militia - Banner Bearer';
    for (const wer of [1, 0]) { const g = await game({ hand: [B, 'Quick Attack'], heroes: [{ abil: [DE] }, { abil: [KF] }] }, { heroes: [{}, { abil: [KF] }], hand: ['Quick Attack'] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.play(0, B, { hero: 0, set: true });
      await g.end(); if (!wer) await g.end(); await g.phase(3); g.on(/Quick/, 'hero-1-0', { p: wer, kind: 'target' }); await g.play(wer, 'Quick Attack', { hero: 1 }); r.push([wer, zahl(g, /Banner Bearer/), g.hp(1, 0), !!g.ps[1].heroes[0].statuses.frozen]); }
    return r;
  },
  // Dark Gear, Diplomacy, Von Pixmarck, Jumper Spider und Liberation legen die übernommene Creature nach Kontrolle ab: nie zu meinem abgegebenen Hero, auch zu meinem übernommenen — selbst wenn nur dort Platz ist
  uebernahmeZonen: async () => {
    const r = [], V = [BIRD, BIRD, BIRD], zs = (g) => g.prompts.filter(p => p.ep?.zones).map(p => [...new Set(p.ep.zones.map(z => (z.owner ?? p.pi) + ':' + z.heroIdx))])[0];
    for (const voll of [0, 1]) for (const [n, o, tu] of [['Dark Gear', { hand: ['Dark Gear'] }, (g) => g.play(1, 'Dark Gear')], ['Diplomacy', { heroes: [{}, { abil: [x3('Diplomacy')] }] }, (g) => g.freeAbility(1, 1, 0)], ['Pixmarck', { heroes: [{}, { name: 'Von Pixmarck, the Iron Chancellor' }] }, (g) => g.end()], ['Liberation', { hand: ['Liberation'], heroes: [{}, { abil: [SU] }] }, (g) => g.play(1, 'Liberation', { hero: 1 })]]) {
      const g = await game({ heroes: [{ sup: ['Mimic'] }, {}, {}] }, { gold: 60, ...o, heroes: [0, 1, 2].map(i => ({ ...(o.heroes?.[i] || {}), sup: voll && i ? V : undefined })) }, { active: 1, phase: 2 }); await klau(g, 0, 1, 0); await klau(g, 1, 0, 2); if (n === 'Liberation') { g.inst(0, 0, 0).originalOwner = 1; await g.phase(3); }
      g.on(/Mimic|Placement/, (ep) => ep.zones && { owner: 0, heroIdx: 2, slotIdx: 1 }, { kind: 'zonePick' }); const a = await tu(g), i = g.inst(0, 2, voll ? 0 : 1); r.push([n, voll, a, zs(g), i?.name, i?.controller]); }
    const g = await game({ heroes: [{ sup: ['Jumper Spider'] }] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); await klau(g, 1, 0, 2); await g.end(); r.push(['Jumper', zs(g)]); return r;
  },
  // Creepy Clown in the Box: „any Hero your opponent controls" — auch mein Hero, den der Gegner dauerhaft übernommen hat; Piggyfication: das Schwein führt, wer den Hero beherrscht
  clown: async () => {
    const r = [], V = ['Mimic', 'Mimic', 'Mimic'];
    for (const p of [0, 1]) { const g = await game({ hand: ['Burning Finger'], heroes: [{ abil: [DM], sup: p ? V : ['Mimic', 'Mimic'] }, { sup: V }, { sup: V }] }, { hand: ['Cute Bird'], heroes: [{}, { abil: [SM], sur: 'Creepy Clown in the Box' }] }, { phase: 2 }); if (p) await klau(g, 0, 1, 0);
      await g.phase(3); g.on(/Burning/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Burning Finger', { hero: 0 }); const s = p ? g.inst(1, 0, 0) : g.inst(0, 0, 2); r.push([p, zahl(g, /Creepy Clown/) > 0, s?.name, s?.controller, g.hp(1, 1)]); }
    for (const [neu, seite] of [[0, 1], [1, 0]]) { const g = await game({ hand: ['Piggyfication', 'Piggyfied Hero'], heroes: [{}, { abil: [DE] }] }, {}, { phase: 2 }); await klau(g, neu, seite, 0); await g.phase(3); g.on(/Piggyfication/, `hero-${seite}-0`, { kind: 'target' }); r.push([await g.play(0, 'Piggyfication', { hero: 1 }), g.sup(seite)[0], g.inst(seite, 0, 1)?.controller, g.inst(seite, 0, 1)?.originalOwner]); }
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
