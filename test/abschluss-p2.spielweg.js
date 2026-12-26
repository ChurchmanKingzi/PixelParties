'use strict';
// Hilfsprozess zu `abschluss-p2.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Firework Cannon löst auch bei einer Reaction ohne getroffenes Ziel aus: Martyry → Stun auf den Angreifer, dessen Attack bzw. Spell fizzelt (Ablage, Action verbraucht)
  martyry: async () => {
    const r = [];
    for (const [k, st] of [['Burning Finger', 'an'], ['Fireball', 'an'], ['Burning Finger', 'aus'], ['Burning Finger', 'anderer']]) {
      const g = await game({ hand: [k], heroes: [{ abil: [['Fighting', 'Fighting'], ['Destruction Magic', 'Destruction Magic'], ['Magic Arts']] }, {}] },
        { hand: ['Martyry'], heroes: [{}, { abil: [['Support Magic']], sup: ['Firework Cannon'] }] }, { phase: 3 });
      g.on(new RegExp(k + ' \\|'), ['hero-1-0'], { kind: 'target', p: 0 });
      g.on(/Firework Cannon/, st === 'aus' ? null : [st === 'an' ? 'hero-0-0' : 'hero-0-1'], { kind: 'target' });
      r.push([await g.play(0, k, { hero: 0 }), g.find(/Firework Cannon/).length, g.hp(1, 0), g.hp(1, 1), !!g.ps[0].heroes[0].statuses.stunned, g.ps[0].discardPile, g.ps[0].hand.length, g.ps[1].discardPile, g.gs.currentPhase, g.inv, g.warn]);
    }
    return r;
  },
  // Fällt der beschwörende Hero in der Kette aus (Stun nach dem negierten Off Duty), fizzelt die Beschwörung: Creature in die Ablage, Action verbraucht
  beschwoerung: async () => {
    const r = [];
    for (const ziel of ['hero-0-0', 'hero-0-1']) {
      const g = await game({ hand: ['Skeleton Archer', 'Unguarded Gate'], heroes: [{ abil: [['Summoning Magic']] }, { abil: [['Magic Arts']] }] },
        { hand: ['Off Duty'], heroes: [{ abil: [['Decay Magic', 'Decay Magic']], sup: ['Firework Cannon'] }] }, { phase: 3 });
      g.on(/Firework Cannon/, [ziel], { kind: 'target' });
      r.push([await g.play(0, 'Skeleton Archer', { hero: 0 }), g.find(/Firework Cannon/).length, g.sup(0)[0], g.ps[0].discardPile, g.ps[0]._creaturesSummonedThisTurn, g.ps[1].discardPile, g.gs.currentPhase, g.inv, g.warn]);
    }
    return r;
  },
  // Fällt die Creature zwischen Aktivierung und Wirkung ihres Effekts aus (Stun nach Martyry, Frost von Gigantisaur Skull), fizzelt der Effekt und ist für diesen Zug verbraucht
  creatureEffekt: async () => {
    const r = [];
    for (const k of ['Martyry', 'Gigantisaur Skull']) {
      const g = await game({ heroes: [{ sup: ['Skeleton Archer'] }] }, { hand: [k], heroes: [{}, { abil: [['Support Magic']], sup: ['Firework Cannon'] }] }, { phase: 2 });
      g.on(/Skeleton Archer \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['equip-0-0-0'], { kind: 'target' });
      const a = await g.creature(0, 0, 0), c = g.inst(0, 0, 0).counters;
      r.push([a, g.find(/Firework Cannon/).length, g.hp(1, 0), g.hp(1, 1), !!c.stunned, !!c.frozen, Object.keys(g.gs.hoptUsed || {}).some(x => x.startsWith('creature-effect')), g.ps[1].discardPile, g.warn]);
    }
    return r;
  },
  // Auch eine Reaction fizzelt, deren Anwender im Gegenfenster ausfällt: Shamanic Curse trifft Martyry nicht, die Kanone betäubt den Martyry-Hero, der Fireball trifft sein altes Ziel
  reactionFizzelt: async () => {
    const r = [];
    for (const mit of [1, 0]) {
      const g = await game({ hand: ['Fireball', 'Shamanic Curse'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, { abil: [['Decay Magic', 'Decay Magic', 'Decay Magic'], ['Magic Arts', 'Magic Arts', 'Magic Arts']], sup: mit ? ['Firework Cannon'] : [] }] },
        { hand: ['Martyry'], heroes: [{}, { abil: [['Support Magic', 'Support Magic', 'Support Magic']] }] }, { phase: 3 });
      g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['hero-1-1'], { kind: 'target' });
      r.push([await g.play(0, 'Fireball', { hero: 0 }), g.find(/Shamanic/).length, g.find(/Firework Cannon/).length, g.hp(1, 0), g.hp(1, 1), !!g.ps[1].heroes[1].statuses.stunned, g.ps[1].discardPile, g.inv, g.warn]);
    }
    return r;
  },
  // Ein übernommener Hero und eine geschenkte Zusatzaktion fizzeln genauso
  geschenkt: async () => {
    const r = [], B = { hand: ['Martyry'], heroes: [{}, { abil: [['Support Magic']], sup: ['Firework Cannon'] }, { abil: [['Destruction Magic', 'Destruction Magic']] }] };
    let g = await game({ hand: ['Fireball'] }, B, { phase: 3 });
    await klau(g, 0, 1, 2); g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['hero-1-2'], { kind: 'target' });
    r.push([await g.play(0, 'Fireball', { hero: 2, heroOwner: 1, charmedOwner: 1 }), g.find(/Firework Cannon/).length, g.hp(1, 0), g.hp(1, 1), !!g.ps[1].heroes[2].statuses.stunned, g.ps[0].discardPile, g.warn]);
    g = await game({ hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }] }, B, { phase: 2 });
    g.on(/./, { cardName: 'Fireball', handIndex: 0, heroIdx: 0 }, { kind: 'heroAction' }); g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
    const v = await g.run(g.e.performImmediateAction(0, 0, { title: 'Test', allowedCardTypes: ['Spell'] }));
    r.push([!!v?.played, g.find(/Firework Cannon/).length, g.hp(1, 0), g.hp(1, 1), !!g.ps[0].heroes[0].statuses.stunned, g.ps[0].discardPile, g.warn]);
    g = await game({ hand: ['Skeleton Archer', 'Unguarded Gate'], heroes: [{ abil: [SM] }, { abil: [MA] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE], sup: ['Firework Cannon'] }] }, { phase: 2 });
    g.on(/./, { cardName: 'Skeleton Archer', handIndex: 0, heroIdx: 0, zoneSlot: 0 }, { kind: 'heroAction' }); g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
    await g.run(g.e.performImmediateAction(0, 0, { title: 'T', allowedCardTypes: ['Creature'] })); await g.settle(); r.push([g.sup(0)[0], g.ps[0].discardPile, g.ps[1].discardPile, g.warn]);
    return r;
  },
  // Auch aktivierte Surprises ohne getroffenes Ziel lösen die Kanone aus (Bluff zieht nur, Flooding negiert nur), Booby Trap und Jumpscare treffen selbst ein Ziel
  surprises: async () => {
    const r = [];
    for (const s of ['Bluff', 'Flooding', 'Booby Trap', 'Jumpscare']) {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { heroes: [{ sur: s, abil: [KF, s === 'Flooding' || s === 'Bluff' ? MA : SU, s === 'Jumpscare' ? DE : DM], sup: ['Firework Cannon'] }, {}] }, { phase: 3 });
      g.on(/Fireball \|/, ['hero-1-0', 'hero-1-1'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' }); g.on(/Jumpscare/, ['hero-0-1'], { kind: 'target' });
      r.push([s, await g.play(0, 'Fireball', { hero: 0 }), zahl(g, new RegExp(s)), zahl(g, /Firework Cannon/), g.hp(1, 0), g.hp(1, 1), !!g.ps[0].heroes[0].statuses.stunned, g.ps[0].discardPile, g.warn]);
    }
    return r;
  },
  // Reactions, die ein Ziel treffen (Nasty Prank, Golden Wings, Barrier of Undying), lösen die Kanone nicht aus; Dive Down (nur der Anwender) schon
  reactionTrifft: async () => {
    const r = [];
    let g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Nasty Prank'], heroes: [{ abil: [DE, MA, SU], sup: ['Firework Cannon'] }] }, { phase: 3 });
    g.on(/Fireball \|/, ['hero-1-1'], { kind: 'target', p: 0 }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Nasty Prank/), zahl(g, /Firework Cannon/)]);
    for (const k of ['Barrier of Undying', 'Golden Wings']) {
      g = await game({ hand: ['Burning Finger'], heroes: [{ abil: [DM] }] }, { hand: [k], heroes: [{ abil: [DE, MA, SU], sup: ['Firework Cannon', 'Cute Dog'] }] }, { phase: 3 });
      g.on(/Burning Finger \|/, ['equip-1-0-1'], { kind: 'target', p: 0 }); await g.play(0, 'Burning Finger', { hero: 0 }); r.push([k, zahl(g, new RegExp(k)), zahl(g, /Firework Cannon/), g.sup(1)[0]]);
    }
    g = await game({}, { hand: ['Dive Down'], area: 'Gloomy Village', heroes: [{ abil: [DE, MA, SU], sup: ['Firework Cannon'] }] }, { phase: 2, start: false });
    g.on(/Firework Cannon/, ['hero-0-0'], { kind: 'target' });
    await g.run(g.e.startTurn()); r.push([zahl(g, /Dive Down/) > 0, zahl(g, /Firework Cannon/), !!g.ps[0].heroes[0].statuses.stunned, g.warn]);
    return r;
  },
  // Wird der Ausführende im Zielfenster besiegt, fizzelt sein Spell; auch eine Surprise fizzelt, wenn ihr Anwender im Gegenfenster ausfällt; „is hit by" (Firewall) hält den Treffer nicht auf
  tod: async () => {
    const r = [];
    let g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: ['Martyry'], heroes: [{}, { abil: [SU] }] }, { phase: 3 });
    g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Martyry/, (ep, g) => { g.ps[0].heroes[0].hp = 0; return { confirmed: true }; }, { p: 1 });
    await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Martyry/), g.hp(1, 0), g.hp(1, 1), g.ps[0].discardPile]);
    g = await game({ hand: ['Fireball', 'Shamanic Curse'], heroes: [{ abil: [DM] }, { abil: [DE, MA], sup: ['Firework Cannon'] }] }, { heroes: [{ sur: 'Flooding', abil: [SU, MA, SM] }, {}] }, { phase: 3 });
    g.on(/Fireball \|/, ['hero-1-0', 'hero-1-1'], { kind: 'target', p: 0 }); g.on(/Firework Cannon/, ['hero-1-0'], { kind: 'target' });
    await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Flooding/), zahl(g, /Shamanic/), zahl(g, /Firework Cannon/), g.hp(1, 0), g.hp(1, 1), g.ps[1].discardPile, g.warn]);
    g = await game({ hand: ['Fireball'], heroes: [{ hp: 100, maxHp: 400, abil: [DM] }] }, { heroes: [{ sur: 'Firewall', abil: [DM] }] }, { phase: 3 });
    g.on(/Fireball \|/, ['hero-1-0'], { kind: 'target', p: 0 }); await g.play(0, 'Fireball', { hero: 0 }); r.push([zahl(g, /Firewall/), g.hp(0, 0), g.hp(1, 0)]);
    return r;
  },
  // Rook of Kings [B]: hat eine Quelle schon ein Ziel getroffen, sind die anderen Ziele dieses Spielers für sie nicht mehr wählbar (Bartas, Andras, Skeleton Reaper, Shattering Strike); wer gleich mehrere wählt, prallt weiter ganz ab
  turm: async () => {
    const r = [], N = 'Bishop of Kings [W]';
    for (const an of [1, 0]) {
      const G = (x = {}) => ({ area: an ? 'Board of Kings' : undefined, heroes: [{ sup: [N, 'Rook of Kings [B]'] }, { sup: ['Cute Dog', 'Cute Dog'] }, {}], ...x });
      for (const [h, k, ab] of [['Bomb Berserker Bartas', 'Burning Finger', [DM]], ['Andras, the Human Weapon', 'Quick Attack', [KF]]]) {
        const g = await game({ hand: [k], heroes: [{ name: h, abil: ab }, {}, {}] }, G(), { phase: 3 }), z = [];
        g.on(new RegExp(k + ' \\||second target', 'i'), (pt) => { const ok = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); z.push(ok.filter(x => /-1-/.test(x)).length); return [ok.includes('hero-1-0') && z.length === 1 ? 'hero-1-0' : ok.includes('hero-1-2') ? 'hero-1-2' : ok[0]]; }, { kind: 'target', always: true });
        g.on(/Bartas|Andras/, 'yes', { kind: 'confirm', always: true });
        await g.play(0, k, { hero: 0 }); r.push([an, h.slice(0, 6), z, [0, 1, 2].map(i => g.hp(1, i)), g.warn]);
      }
      const g = await game({ heroes: [{ sup: ['Skeleton Reaper'] }] }, G(), { phase: 2 }), z = [];
      g.on(/Skeleton Reaper \|/, (pt) => { const ok = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); z.push(ok.length); return ok.length ? ['equip-1-1-' + (z.length - 1)] : null; }, { kind: 'target', always: true });
      await g.creature(0, 0, 0); r.push([an, 'Reaper', z, g.sup(1)[1], g.warn]);
      const s = await game({ hand: ['Shattering Strike', 'Fireball'], heroes: [{ atk: 60, abil: [KF, DM] }] }, G(), { phase: 3 }), y = [];
      s.on(/Shattering Strike \|/, (pt) => { const ok = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); y.push(ok.length); return ok.length ? ['equip-1-1-' + (y.length - 1)] : null; }, { kind: 'target', always: true });
      await s.play(0, 'Shattering Strike', { hero: 0 }); r.push([an, 'Strike', y, s.sup(1)[1], s.warn]);
      const f = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, G(), { phase: 3 });
      f.on(/Fireball \|/, ['hero-1-0', 'hero-1-2'], { kind: 'target', p: 0 }); await f.play(0, 'Fireball', { hero: 0 }); r.push([an, 'Fireball', f.hp(1, 0), f.hp(1, 2)]);
    }
    return r;
  },
  // Shield of Wisdom leitet auch Effekte um, die nur „targets your opponent controls" wählen (Mr. Jiggles): nur der eine Hit geht auf ein Ziel des Angreifers, das zweite gewählte Ziel wird normal getroffen
  schild: async () => {
    const r = [];
    for (const z of [['hero-1-0', 'hero-1-1'], ['hero-1-0'], ['equip-1-0-0', 'hero-1-2']]) {
      const g = await game({ heroes: [{ sup: ['Mr. Jiggles', BIRD] }, {}, {}] }, { heroes: [{ sur: 'Shield of Wisdom', sup: [BIRD] }, {}, {}] }, { phase: 2 }); let w;
      g.on(/Mr\. Jiggles \|/, z, { kind: 'target', p: 0 }); g.on(/Shield of Wisdom/, (pt) => { w = pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return ['hero-0-1']; }, { kind: 'target', p: 1 });
      r.push([await g.creature(0, 0, 0), w, [0, 1, 2].map(i => g.hp(0, i)), [0, 1, 2].map(i => g.hp(1, i)), g.hp(1, 0, 0), g.ps[1].discardPile, g.warn]);
    }
    { const g = await game({ heroes: [{ sup: ['Cavalry', BIRD] }, { sup: [BIRD] }] }, { heroes: [{ sur: 'Shield of Wisdom' }] }, { phase: 2 }); g.on(/Cavalry \|/, ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Shield of Wisdom/, ['hero-0-1'], { kind: 'target', p: 1 }); await g.creature(0, 0, 0); r.push([g.hp(0, 1), g.hp(0, 1, 0), g.hp(1, 0)]); }
    const g = await game({ heroes: [{ sup: ['Skeleton Reaper', BIRD] }] }, { heroes: [{ sur: 'Shield of Wisdom', sup: [BIRD] }] }, { phase: 2 }); let w;
    g.on(/Skeleton Reaper \|/, ['equip-1-0-0'], { kind: 'target', p: 0 }); g.on(/Shield of Wisdom/, (pt) => { w = pt.validTargets.map(t => t.id); return ['equip-0-0-1']; }, { kind: 'target', p: 1 });
    await g.creature(0, 0, 0); r.push([w, g.hp(0, 0, 1), g.hp(1, 0, 0), g.ps[1].discardPile]);
    return r;
  },
  // Cosmic Malfunction sperrt für den Rest des Zuges auch die Effekte gleichnamiger, schon liegender Karten des Gegners (Creature, Ability, Hero, Area, Ausrüstung): Anzeige und Aktivierung
  malfunction: async () => {
    const r = [], A = 'Analyzer from the Cosmic Depths';
    for (const k of ['Skeleton Archer', 'Leadership', 'Patty, the Ninja of Revenge', 'Deepsea Castle', 'Pocket Catapult', 'Fireball']) {
      const g = await game({ hand: ['Cute Dog', 'Deepsea Werewolf'], area: 'Deepsea Castle', heroes: [{ name: 'Patty, the Ninja of Revenge', abil: [['Leadership'], SM], sup: ['Skeleton Archer', 'Pocket Catapult'] }, { sup: ['Deepsea Bats'] }] }, { hand: ['Cosmic Malfunction'], heroes: [{ abil: [SM], sup: [A] }] }, { phase: 2 });
      const an = () => [g.e.getActivatableCreatures(0).find(e => e.cardName === 'Skeleton Archer')?.canActivate, g.e.getFreeActivatableAbilities(0).concat(g.e.getActivatableAbilities(0)).filter(e => e.abilityName === 'Leadership' && e.canActivate !== false).length, g.e.getActiveHeroEffects(0).length, g.e.getActivatableAreas(0)[0]?.canActivate, g.e.getActivatableEquips(0).find(e => e.cardName === 'Pocket Catapult')?.canActivate];
      const vor = an(); await g.run(g.e.actionMoveCard(g.inst(1, 0, 0), 'discard', -1, -1, { source: { name: k, owner: 0, controller: 0 }, sourceOwner: 0 })); await g.settle();
      const nach = an(); const klick = k === 'Skeleton Archer' ? await g.creature(0, 0, 0) : k.startsWith('Patty') ? await g.heroFx(0, 0) : k === 'Pocket Catapult' ? await g.equip(0, 0, 1) : null;
      await g.end(); await g.end(); await g.phase(2); r.push([k, g.sup(1)[0][0] === A, vor.map((v, i) => v === nach[i] ? '' : `${v}>${nach[i]}`), klick, an().map((v, i) => v === vor[i])]);
    }
    return r;
  },
  // Jungle Wall sperrt auch „When this Creature leaves the board", wenn die Creature dabei besiegt wird (Pollution Piranha, Aquanian Orkallion), nicht beim Weg auf die Hand
  dschungel: async () => {
    const r = [], P = 'Pollution Piranha', O = 'Aquanian Orkallion';
    for (const wand of [1, 0]) for (const k of [P, O, 'Shroomasaur', 'Chaorc Rider Warg']) for (const art of ['Schaden', 'Opfer', 'Hand']) {
      const g = await game({ hand: ['Fireball', BIRD], area: 'Gloomy Village', heroes: [{ sup: [k, wand ? 'Jungle Wall' : ''] }] }, {}, { phase: 2 }), i = g.inst(0, 0, 0), q = { name: 'X', owner: 0, controller: 0 };
      const n = g.ps[0].hand.length;
      await g.run(art === 'Schaden' ? g.e.actionDealCreatureDamage(q, i, 900, 'other', { sourceOwner: 0 }) : art === 'Opfer' ? g.e.actionDestroyCard(q, i) : g.e.actionMoveCard(i, 'hand', -1, -1, { source: q, sourceOwner: 0 })); await g.settle();
      r.push([wand, k.slice(0, 9), art, g.ps[0].hand.length - n, !!g.gs.areaZones[0]?.length, zahl(g, /Rider Warg/)]);
    }
    return r;
  },
  // Blessing of the Sun wird gegen Uncool Malfunction angeboten, wenn der Gegner die genannte Ability auf dem Brett hat: die Ability bleibt in seinem Zug aktivierbar
  segen: async () => {
    const r = [];
    for (const [genannt, ja] of [['Leadership', 'yes'], ['Leadership', 'no'], ['Alchemy', 'yes']]) {
      const g = await game({ hand: ['Uncool Malfunction'], heroes: [{ abil: [['Alchemy']] }] }, { hand: ['Blessing of the Sun', BIRD], heroes: [{ abil: [['Leadership'], SU] }] }, { phase: 2 });
      g.on(/Uncool Malfunction/, genannt, { kind: 'cardNamePicker' }); g.on(/Blessing/, ja, { kind: 'confirm' });
      const a = await g.play(0, 'Uncool Malfunction'), n = zahl(g, /Blessing of the Sun/); await g.end();
      r.push([genannt, ja, a, n, g.e.getFreeActivatableAbilities(1).filter(e => e.abilityName === 'Leadership').length, g.ps[0].discardPile, g.ps[1].discardPile.length, g.warn]);
    }
    return r;
  },
  // Dieselbe Lage: Blessing of the Sun bewahrt die Abilities auch gegen Forbidden Curse of Aging (Charme) und Piggyfication, der Rest der Karte wirkt
  segenFluch: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) for (const [k, h] of [['Forbidden Curse of Aging', []], ['Piggyfication', ['Piggyfied Hero']]]) {
      const g = await game({ hand: [k, ...h], heroes: [{ abil: [MA, DE, SM] }] }, { hand: ['Blessing of the Sun'], heroes: [{ abil: [x3('Charme'), ['Leadership']] }, { abil: [SU] }] }, { phase: 3 });
      g.on(new RegExp(k), ['hero-1-0'], { kind: 'target' }); g.on(/Blessing/, ja, { kind: 'confirm' });
      r.push([ja, k, await g.play(0, k, { hero: 0 }), g.sup(1)[0], zahl(g, /Blessing/), g.e.heroSchoolLevel('Charme', 1, 0), g.e._isHeroPiggyfied(1, 0), g.warn]);
    }
    return r;
  },
  // Enhanced Guard Dog reagiert auf Gloomy Village des Gegners, wenn genau 1 Creature geopfert werden müsste: die Village ist für den Rest des Zuges negiert, nichts wird geopfert
  wachhund: async () => {
    const r = [], D = 'Enhanced Guard Dog';
    for (const [n, seite, ja] of [[3, 1, 'yes'], [3, 1, 'no'], [4, 1, 'yes'], [3, 0, 'yes']]) {
      const g = await game({ hand: [D], area: seite ? undefined : 'Gloomy Village', heroes: [{ abil: [SM], sup: [BIRD, BIRD] }, { sup: Array(n - 2).fill(BIRD) }] }, { hand: ['Fireball'], area: seite ? 'Gloomy Village' : undefined, heroes: [{ abil: [DM] }] }, { phase: 2 });
      g.on(/Guard Dog/, ja, { kind: 'confirm' }); await g.end(); const k = () => g.sup(0).flat().filter(Boolean).length;
      const a = k(), m = zahl(g, /Guard Dog \|/); await g.phase(3); g.on(/Fireball \|/, ['hero-0-2'], { kind: 'target', p: 1 }); await g.play(1, 'Fireball', { hero: 0 });
      r.push([n, seite, ja, m, a, g.ps[0].hand.includes(D), g.ps[0].discardPile, g.hp(0, 2), g.warn, g.inv]);
    }
    return r;
  },
  // Cute Spider bietet auch eine abgeworfene Crimson Web an: die Aktivierung zählt, das Netz wird danach gelöscht und bleibt nicht hängen
  spinne: async () => {
    const r = [];
    for (const k of ['Crimson Web', 'Flooding']) {
      const g = await game({ hand: [k, BIRD], heroes: [{ abil: [DE, MA], sup: ['Cute Spider'] }] }, { heroes: [{ sup: [BIRD, BIRD, BIRD] }, {}] }, { phase: 2 });
      g.on(/Cute Spider/, 'yes', { kind: 'confirm' }); g.on(/Crimson Web/, ['hero-1-1'], { kind: 'target' });
      await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'X', source: 'X', eligibleIndices: [0] })); await g.settle();
      r.push([k, zahl(g, /Cute Spider/), zahl(g, /Crimson Web \|/), g.ps[0].deletedPile, g.ps[0].discardPile, g.sup(1)[1], !!g.ps[1].heroes[1].statuses.webbed, g.warn, g.inv]);
    }
    return r;
  },
  // Idej Projector antwortet auch auf „When you summon this Creature …": nach der Zielwahl (Deepsea Werewolf: die angelegte Projection fängt den Schaden ab, Icy Slime), ohne Zielwahl vor der Wirkung; nicht auf eine Creature ohne Einsatz-Effekt
  projektor: async () => {
    const r = [], P = 'Idej Projection';
    for (const [k, was] of [['Deepsea Werewolf', 'yes'], ['Deepsea Werewolf', 'no'], ['Icy Slime', 'yes'], ['Bird', 'yes'], ['Skeleton Archer', 'yes'], ['Gravedigger', 'yes'], ['Deepsea Spider', 'yes']]) {
      if (k === 'Deepsea Spider') continue;
      const g = await game({ hand: [k], heroes: [{ abil: [SM] }] }, { hand: ['Idej Projector', P], gold: 20, heroes: [{ name: 'Idej Lord Shoguwana' }] }, { phase: 3 });
      g.on(new RegExp(k + ' \\|'), ['hero-1-0'], { kind: 'target', p: 0 }); g.on(/Idej Projector/, was, { kind: 'confirm' }); g.on(/Projection/, 'yes', { kind: 'confirm', p: 1 });
      const vor = g.hp(1, 0);
      await g.play(0, k, { hero: 0 }); const T = g.prompts.map(p => p.title + ':' + p.pi);
      r.push([k, was, T.findIndex(t => /Projector/.test(t)) > T.findIndex(t => t === k + ':0'), g.find(/Idej Projector/).slice(0, 1).map(p => p.msg), vor - g.hp(1, 0), !!g.ps[1].heroes[0].statuses.frozen, g.sup(1)[0][0], g.sup(0)[0][0], g.warn, g.inv]);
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
