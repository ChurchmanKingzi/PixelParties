'use strict';
// Hilfsprozess zu `abschluss-q2.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Blackport Soldier #55: Umleiter ganzer Effekte (Martyry, Challenge, Anti-Magnet, Alleria, Monia Bot, Laki, Winged Haressassin, Shield of Wisdom) werden für eine unberührte eigene Creature nicht angeboten, Vinny schützt sie nicht; Rolling Boulder negiert den Effekt selbst und bleibt
  umleiterUnberuehrt: async () => {
    const r = {}, H0 = 'Zamorin, the Spice Rajah';
    const lauf = async (k, o = {}) => {
      const e = r[k] = [];
      for (const s of ['Blackport Soldier #55', 'Archer']) {
        const g = await game({ gold: 30, hand: o.hand || [], heroes: [{ abil: [SU, KF, DM], sur: o.sur, ...(o.held || {}) }, { name: H0, abil: [DM], sup: [BIRD, s, o.brett || ''], sur: o.sur1 }, {}] },
          { hand: o.fx ? [] : ['Burning Finger'], heroes: [{ abil: [DM], sup: o.fx ? [o.fx] : [] }] }, { active: 1, phase: 3, mut: (g) => { if (o.tu) o.tu(g); } });
        if (o.zaehler) for (const i of g.e.cardInstances) if (i.zone === 'support' && i.owner === 0) i.counters[o.zaehler] = 1;
        if (o.zaehler === 'luck') g.ps[0].heroes[0]._luckCounter = 1;
        const re = new RegExp((o.titel || k).split(' ')[0]); let vorher = null;
        g.on(/Burning|Black-Thorn|Glasowt|Archer/, 'equip-0-1-0', { p: 1, kind: 'target' });
        if (o.fx) { await g.phase(4); await g.creature(1, 0, 0); } else await g.play(1, 'Burning Finger', { hero: 0 });
        e.push(g.prompts.some(p => p.pi === 0 && re.test(p.title || '')), g.sup(0)[1][0] === BIRD, g.warn.length);
      }
    };
    await lauf('Martyry', { hand: ['Martyry'] }); await lauf('Challenge', { hand: ['Challenge'] }); await lauf('Anti-Magnet', { hand: ['Anti-Magnet'] });
    await lauf('Alleria, the Queen of Spiders', { held: { name: 'Alleria, the Queen of Spiders', sur: 'Booby Trap' } });
    await lauf('Monia Bot, the Foretold Rescuer of Coolness', { held: { name: 'Monia Bot, the Foretold Rescuer of Coolness' } });
    await lauf('Lucky Puppet Laki', { held: { name: 'Tri Fecta, the Puppet Master', sup: ['Creative Puppet Brammi'] }, zaehler: 'luck', titel: 'Lucky' });
    await lauf('Preserving Puppet Vinny', { held: { name: 'Tri Fecta, the Puppet Master', sup: ['Creative Puppet Brammi'] }, zaehler: 'preserve', titel: 'Preserving' });
    await lauf('Winged Haressassin', { brett: 'Winged Haressassin', hand: ['Fireball'] });
    await lauf('Shield of Wisdom', { sur1: 'Shield of Wisdom', fx: 'Black-Thorn Dragon' });
    await lauf('Rolling Boulder', { sur1: 'Rolling Boulder', fx: 'Black-Thorn Dragon' });
    return r;
  },
  // Call of the Deepsea holt auch Creatures, die im selben Schlag fallen, egal in welcher Reihenfolge oder unter welchem Hero; je Zug weiter nur eine, die gefallene geht in den Gelöscht-Stapel
  rufSchlag: async () => {
    const r = [], P = 'Deepsea Pirate', C = 'Call of the Deepsea', A = 'Archer';
    for (const heroes of [[{ abil: [SM], sup: [A, P, C] }], [{ abil: [SM], sup: [P, A, C] }], [{ abil: [SM], sup: [A, C] }, { sup: [P] }], [{ abil: [SM], sup: [A] }, { sup: [P, C] }], [{ abil: [SM], sup: [A, A, C] }]]) {
      const g = await game({ heroes }, { hand: ['Butterfly Cloud'], heroes: [{ abil: [MA, SU, DM, DE] }] }, { active: 1, phase: 3 }), k = [];
      g.on(/Call of/, (ep) => { k.push([/^(\w+)/.exec(ep.description)[1], ...ep.cards.map(c => c.name)]); return { cardName: ep.cards[0].name, source: 'discard' }; }, { kind: 'cardGallery', always: true });
      await g.play(1, 'Butterfly Cloud', { hero: 0 }); r.push([k, g.sup(0).flat().filter(Boolean), g.ps[0].discardPile.filter(n => n !== 'Quick Attack'), g.ps[0].deletedPile]);
    }
    return r;
  },
  // Teleportation Powder darf White Sacrificial Bull wählen: er geht allein vom Brett, sein Spieler verliert so lange nicht, und er kehrt mit seinem Zustand zurück (auf den nächsten freien Platz, wenn seiner belegt ist)
  pulverBull: async () => {
    const r = [], B = 'White Sacrificial Bull', T = 'Teleportation Powder';
    for (const voll of [false, true]) {
      const g = await game({ potions: [], hand: [T] }, { heroes: [{ sup: [B] }, { hp: 10 }, null], hand: ['Archer'] }, { phase: 2 });
      g.inst(1, 0, 0).counters.currentHp = 70; const id = g.inst(1, 0, 0).id, held = g.ps[1].heroes[0].name;
      let da; g.on(/Teleportation/, (pt) => { da = pt.validTargets.map(t => t.id); return da.includes('equip-1-0-0') ? ['equip-1-0-0'] : null; }, { kind: 'target' });
      const ok = await g.play(0, T); r.push(ok, da, g.sup(1)[0], g.ps[1]._teleportedAway || 0, g.ps[1].heroes[0].name === held);
      if (g.ps[1]._teleportedAway) { for (const h of [0, 1]) await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[h], 999, 'other')); await g.settle(); r.push(!!g.gs.result, g.over || null); }
      if (voll) g.put(1, 0, 0, 'Bird');
      await g.end(); r.push(g.sup(1)[0]); await g.end(); r.push(g.sup(1)[0], g.hp(1, 0, voll ? 1 : 0), g.inst(1, 0, voll ? 1 : 0)?.id === id, g.ps[1]._teleportedAway || 0, !!g.gs.result);
      if (!voll && ok) { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0 }, g.inst(1, 0, 0), { fireCreatureDeath: true, sourceOwner: 0 })); await g.settle(); r.push(g.sup(1)[0][0], !!g.over, g.warn.length); }
    }
    return r;
  },
  // Hook-Up Haunting: White Sacrificial Bull ist wählbar und wird Soulmate; fällt er, fällt der andere Hero mit, und umgekehrt; verlässt er das Brett anders, passiert nichts
  seelenBull: async () => {
    const r = [], B = 'White Sacrificial Bull', K = 'Hook-Up Haunting';
    for (const wie of ['Bull fällt', 'Hero fällt', 'Bull auf die Hand', 'Schaden', 'zwei Bullen']) {
      const g = await game({ hand: [K], heroes: [{ abil: [SM] }, { sup: [B] }] }, { heroes: [{}, { sup: wie === 'zwei Bullen' ? [B] : [] }] }, { phase: 3 });
      let da; g.on(/Hook-Up/, (pt) => { da = pt.validTargets.map(t => t.id); return da.includes('equip-0-1-0') ? ['equip-0-1-0'] : [da[0]]; }, { p: 0, kind: 'target' });
      g.on(/Hook-Up/, wie === 'zwei Bullen' ? 'equip-1-1-0' : 'hero-1-1', { p: 1, kind: 'target' });
      await g.play(0, K, { hero: 0, slot: 0 }); const bull = g.inst(0, 1, 0);
      r.push([wie, da, bull.counters._soulmate?.partnerName || null, g.ps[1].heroes[1]._soulmate?.partnerName || null]);
      const tot = (i, o) => g.run(g.e.actionDestroyCard({ name: 'x', owner: o }, i, { fireCreatureDeath: true, sourceOwner: o }));
      if (wie === 'Bull fällt') await tot(bull, 1);
      if (wie === 'Schaden') await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 1, heroIdx: 0 }, bull, 500, 'other', { sourceOwner: 1 }));
      if (wie === 'Hero fällt') await g.run(g.e.actionDealDamage({ name: 'x', owner: 0, heroIdx: 0 }, g.ps[1].heroes[1], 999, 'other'));
      if (wie === 'Bull auf die Hand') await g.run(g.e.actionMoveCard(bull, 'hand', -1, -1, { source: { name: 'x', owner: 0 }, sourceOwner: 0 }));
      if (wie === 'zwei Bullen') await tot(g.inst(1, 1, 0), 0);
      await g.settle(); r[r.length - 1].push(g.sup(0)[1][0], g.hp(1, 1) > 0, g.sup(1)[1][0], g.warn.length);
    }
    return r;
  },
  // Cute Spider bietet genau die Surprises an, bei denen dann etwas geschieht: Aquatic Shield, Mut-Ant Royal Guard, Water Golem nicht mehr, unter Ziehsperre auch keine reinen Zieh-Surprises, Assault for Teocuilatl neu (Gegner wirft 2 ab oder seine Creature fällt)
  spinneWirkung: async () => {
    const r = { angeboten: [], nicht: [], zugesperrt: [] }, DB = require('../data/cards.json');
    const lauf = async (n, mut) => {
      const g = await game({ hand: [n, BIRD, BIRD], gold: 30, discard: [BIRD], deck: ['Magic Amethyst', 'Excavator Bucket', 'Golden Ankh'], heroes: [{ abil: [SM, DE, DM], sup: ['Cute Spider'] }, { abil: [KF, MA, SU], sup: ['Archer'], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }, { hp: 0 }] },
        { hand: [BIRD, BIRD, BIRD], heroes: [{ abil: [['Fighting'], ['Charme']], sup: [BIRD, 'Archer'] }, {}, {}] }, { phase: 2 });
      if (mut) mut(g); g.on(/^Cute Spider/, 'no', { kind: 'confirm' }); g.on(/iscard/, n, { p: 0, kind: 'forceDiscard' });
      await g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Discard', source: 'x', selfInflicted: true })); return zahl(g, /^Cute Spider \|/);
    };
    for (const c of DB.filter(c => c.subtype === 'Surprise').map(c => c.name).sort()) (await lauf(c) ? r.angeboten : r.nicht).push(c);
    for (const n of ['Bluff', 'Jumper Spider', 'Pure Advantage Camel', 'Spider Silk Bridge', 'Booby Trap']) r.zugesperrt.push(await lauf(n, g => { g.ps[0].drawLocked = true; }));
    r.angeboten = [r.angeboten.length, ...['Assault for Teocuilatl', 'Crimson Web', 'Gold Trap'].map(n => r.angeboten.includes(n))];
    return r;
  },
  // Assault for Teocuilatl über Cute Spider, Telekinesis, Baby Spider und Sabrina: Creature des Gegners wählen, er wirft 2 Karten ab oder sie wird besiegt; Aquatic Shield bieten auch Telekinesis und Baby Spider nicht an
  assaultFrei: async () => {
    const r = {}, A = 'Assault for Teocuilatl';
    const lauf = async (k, held, a, tu, hand = [BIRD, BIRD, BIRD]) => {
      const g = await game({ ...a, heroes: [held, { abil: [KF] }] }, { hand, heroes: [{ sup: ['Cute Dog'] }] }, { phase: a.phase || 2 });
      g.on(/^Assault/, 'equip-1-0-0', { p: 0, kind: 'target' }); g.on(/^Assault/, k === 'Baby Spider' ? 'fall' : 'discard', { p: 1, kind: 'optionPicker' });
      await tu(g); r[k] = [zahl(g, /^Assault/), g.ps[1].hand.length, g.sup(1)[0][0], g.ps[0].discardPile.includes(A), g.ps[0].deletedPile.includes(A), g.warn.length];
    };
    const ab = (g) => { g.on(/iscard/, A, { p: 0, kind: 'forceDiscard' }); return g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Discard', source: 'x', selfInflicted: true })).then(() => g.settle()); };
    await lauf('Cute Spider', { abil: [SM, KF], sup: ['Cute Spider'] }, { hand: [A] }, ab);
    await lauf('Cute Spider, leere Hand', { abil: [SM, KF], sup: ['Cute Spider'] }, { hand: [A] }, ab, [BIRD]);
    await lauf('Telekinesis', { abil: [MA, KF], sur: A }, { hand: ['Telekinesis'] }, g => { g.on(/Telekinesis/, 'surprise-0-0', { kind: 'target' }); return g.play(0, 'Telekinesis', { hero: 0 }); });
    await lauf('Baby Spider', { abil: [KF], sup: ['Baby Spider'], sur: A }, {}, g => g.creature(0, 0, 0));
    await lauf('Sabrina', { name: 'Sabrina, the Psychic Witch', abil: [KF, SM], sup: [BIRD, 'Black-Thorn Dragon'] }, { deck: [A] }, g => { g.on(/Sabrina/, 'equip-0-0-1', { kind: 'target' }); g.on(/Sabrina/, A, { kind: 'cardGallery' }); return g.heroFx(0, 0); });
    for (const q of ['Fireball', 'Black-Thorn Dragon']) for (const k of [A, 'Aquatic Shield']) {   // Create Secret Room: der Effekt der Creature ist negiert bzw. (Fireball) freie Wahl
      const g = await game({ deck: [k], heroes: [{ abil: [KF, ['Trapping'], MA] }, { sup: [BIRD, BIRD] }] }, { hand: ['Fireball', BIRD, BIRD], heroes: [{ abil: [DM], sup: ['Black-Thorn Dragon'] }] }, { phase: 3, active: 1 });
      await g.run(require('../cards/effects/_secret-room-shared.js').place(g.e, { pi: 0, seite: 0, heroIdx: 0, cardName: k })); let opt = null;
      g.on(/Secret Room/, (ep) => { opt = ep.options.map(o => o.id).join(); return { optionId: /activate/.test(opt) ? 'activate' : 'no' }; }, { kind: 'optionPicker', always: true }); g.on(/Fireball|Black-Thorn/, 'hero-0-0', { p: 1, kind: 'target' });
      if (q === 'Fireball') await g.play(1, 'Fireball', { hero: 0 }); else { await g.phase(4); await g.creature(1, 0, 0); }
      r['Secret Room ' + k + ' ' + q] = [opt, g.hp(0, 0), g.ps[1].hand.length, g.warn.length];
    }
    for (const k of ['Aquatic Shield', 'Booby Trap']) {
      const g = await game({ hand: ['Telekinesis'], heroes: [{ abil: [MA, SU, DM], sup: ['Baby Spider'], sur: k }] }, {}, { phase: 2 }); await g.settle();
      r[k] = [!(g.state[0].blockedSpells || []).includes('Telekinesis'), (g.state[0].activatableCreatures || []).filter(c => c.canActivate !== false).length, await g.play(0, 'Telekinesis', { hero: 0 })];
    }
    return r;
  },
  // Divine Gift of Creation mit zwei Karten sperrt für den Rest des Zuges auch Effekte gleichnamiger, schon liegender Karten (Creature, Ability, Ausrüstung, Area, Surprise) und Handkarten-Effekte; mit einer Karte nicht; Cool Cheese sperrt ebenso eine verdeckte Attack-Surprise
  schoepfung: async () => {
    const r = [], K = 'Divine Gift of Creation';
    for (const [paar, n] of [[['Skeleton Archer', 'Leadership'], 2], [['Pocket Catapult', 'Deepsea Castle'], 2], [['Booby Trap', 'Luna Kiai'], 2], [['Skeleton Archer', 'Leadership'], 1]]) {
      const g = await game({ hand: [K, 'Luna Kiai', 'Deepsea Werewolf', 'Telekinesis'], deck: paar, area: 'Deepsea Castle', heroes: [{ abil: [['Leadership'], SU, MA], sup: ['Skeleton Archer', 'Pocket Catapult'] }, { hp: 100, abil: [DM], sup: ['Deepsea Bats'], sur: 'Booby Trap' }] }, {}, { phase: 2 });
      const an = () => [g.e.getActivatableCreatures(0).find(e => e.cardName === 'Skeleton Archer')?.canActivate, g.e.getFreeActivatableAbilities(0).some(e => e.abilityName === 'Leadership' && e.canActivate !== false), g.e.getActivatableAreas(0)[0]?.canActivate, g.e.getActivatableEquips(0).find(e => e.cardName === 'Pocket Catapult')?.canActivate,
        g.e.getHandActivatableCards(0).some(e => (e.cardName || e.name) === 'Luna Kiai'), !(g.state[0].blockedSpells || []).includes('Telekinesis')];
      const vor = an(); g.on(/Divine Gift/, paar.slice(0, n), { kind: 'cardGalleryMulti' }); const a = await g.play(0, K, { hero: 0 }), nach = an();
      const klick = n === 1 ? null : paar[0] === 'Skeleton Archer' ? [await g.creature(0, 0, 0), await g.freeAbility(0, 0, 0)] : paar[0] === 'Pocket Catapult' ? [await g.equip(0, 0, 1), await g.area(0, 0, 'Deepsea Castle')] : [await g.handFx(0, 'Luna Kiai')];
      await g.end(); await g.end(); await g.phase(2); r.push([a, paar, n, vor, nach, klick, an(), g.warn.length]);
    }
    for (const zahlt of ['no', 'yes']) { const g = await game({ hand: ['Cool Cheese', 'Telekinesis'], gold: 40, deck: ['Bluff'], heroes: [{ abil: [MA, KF], sur: 'Bluff' }] }, {}, { phase: 2 });
      g.on(/Cool Cheese/, zahlt, { kind: 'confirm' }); const a = await g.play(0, 'Cool Cheese'); r.push([a, zahlt, g.ps[0].hand.includes('Bluff'), !(g.state[0].blockedSpells || []).includes('Telekinesis'), await g.play(0, 'Telekinesis', { hero: 0 })]); }
    return r;
  },
  // Boomerang und Blood-Soaked Coin: ein eigenes, schon angelegtes Artifact umzuhängen bleibt erlaubt (Inheritance Ceremony, Arms Trade, auch von einem übernommenen Hero); Shapeshifter, Fern, Stehlen und Neuanlegen aus der Ablage bleiben gesperrt
  umhaengen: async () => {
    const r = [], PC = 'Pocket Catapult', { DB } = require('./partie.spielweg.js');
    const eq = (g) => g.ps.map(p => p.supportZones.map(h => h.flat().filter(c => DB[c].cardType !== 'Creature').join('+')).join()).join('|');
    for (const k of ['Boomerang', 'Blood-Soaked Coin', null]) {
      const lauf = async (name, p0, p1, tun) => { const g = await game({ gold: 30, ...p0, hand: [...(k ? [k] : []), ...(p0.hand || [])], discard: ['Juice', ...(p0.discard || [])] }, p1, { phase: 2 });
        g.on(/Boomerang/, 'Juice', { kind: 'cardGallery' }); g.on(/Inheritance/, 'hero-0-1', { kind: 'target' }); if (k) await g.play(0, k); r.push([k, name, await tun(g), eq(g), g.warn.length]); };
      const voll = { abil: [MA, KF, SU] };
      await lauf('Arms Trade', { hand: ['Arms Trade'], heroes: [voll, { sup: [PC] }] }, {}, g => g.play(0, 'Arms Trade'));
      await lauf('Inheritance Ceremony', { hand: ['Inheritance Ceremony'], heroes: [{ abil: [SU], sup: [PC] }, { hp: 100, maxHp: 400 }] }, {}, g => g.play(0, 'Inheritance Ceremony'));
      await lauf('Shapeshifter', { hand: ['Nomu, Wanderer of Worlds'], heroes: [{ name: '???, the Shapeshifter' }] }, {}, g => g.heroFx(0, 0));
      if (k !== 'Boomerang') continue;
      await lauf('Arms Trade, übernommener Hero', { hand: ['Arms Trade'], heroes: [voll] }, { heroes: [{ sup: [PC] }] }, async g => { await klau(g, 0, 1, 0); return g.play(0, 'Arms Trade'); });
      await lauf('Treasure Theft', { hand: ['Treasure Theft'], heroes: [{ abil: [DE] }] }, { heroes: [{ sup: [PC] }] }, g => g.play(0, 'Treasure Theft'));
      await lauf('Fern', { heroes: [{ name: 'Fern, the Liberated Fairy' }, {}] }, {}, g => g.heroFx(0, 0));
      await lauf('Wight', { discard: [PC], heroes: [{ sup: ['Weapon Collecting Wight'] }] }, {}, g => g.creature(0, 0, 0));
    }
    return r;
  },
  // Hatusbal zählt zurückgemischte Potions mit (2 Potions, 1 Potion + 1 Karte), seine Extra-Karte kommt immer vom Main Deck; eine einzelne Potion bringt nichts
  hatusbal: async () => {
    const r = [], HB = 'Hatusbal, the Leader of Tusca', PD = Array(8).fill('Acid Vial');
    for (const h of [HB, null]) {
      const lauf = async (name, wahl, a, tun, phase = 2) => {
        const g = await game({ hand: [...(a.hand || []), ...wahl], potions: PD, rawDeck: Array(12).fill('Archer'), gold: 30, heroes: [h ? { name: h, abil: a.abil } : { abil: a.abil, name: a.name }, a.neben || {}] }, {}, { phase });
        g.ps[0].hand.splice(0, 99, ...(a.hand || []), ...wahl); for (const i of [...g.e.cardInstances]) if (i.zone === 'hand' && i.owner === 0) g.e._untrackCard(i.id); for (const n of g.ps[0].hand) g.e._trackCard(n, 0, 'hand', -1, -1);
        g.on(/Horn|Leadership|Teleporter|Crescent|Orphy/, wahl, { kind: 'handPick' }); await tun(g);
        const c = (n) => g.ps[0].hand.filter(x => x === n).length; r.push([h ? 'mit' : 'ohne', name, wahl.join('+'), 'Main', c('Archer'), 'Potion', c('Acid Vial')]);
      };
      for (const w of [['Acid Vial', 'Acid Vial'], ['Acid Vial', 'Archer'], ['Acid Vial'], ['Acid Vial', 'Acid Vial', 'Archer']]) await lauf('Horn in a Bottle', w, { hand: ['Horn in a Bottle'] }, g => g.play(0, 'Horn in a Bottle'));
      await lauf('Leadership 3', ['Acid Vial', 'Acid Vial', 'Acid Vial', 'Acid Vial'], { abil: [[], [], x3('Leadership')] }, g => g.freeAbility(0, 0, 2));
      await lauf('Staff of the Teleporter', ['Acid Vial', 'Acid Vial'], { hand: ['Staff of the Teleporter', 'Fireball'] }, g => g.play(0, 'Staff of the Teleporter'));
      await lauf('Elana', ['Acid Vial', 'Acid Vial'], { neben: { name: 'Elana, the Rocky Rebel' } }, g => g.heroFx(0, 1));
    }
    return r;
  },
  // Santa Klaus wirkt Reincarnation, Reunion oder Guardian's Appearance: er zahlt genau einmal 2 Karten (für den Spell, nicht für die gelegten Creatures), auch wenn sie bei ihm landen; Hat of Madness fragt nur für den Spell, Summoning Circle verdoppelt nichts
  klausEinmal: async () => {
    const r = [], EQ = ['Hat of Madness', 'Summoning Circle'], A = 'Archer';
    for (const [k, x, karte] of [['Reincarnation', { discard: ['Bird'] }, 'Bird'], ['Reunion', { discard: ['Bird', 'Cute Dog', 'Deepsea Bats'] }, null], ["Guardian's Appearance", { hand: ['Guardian Beast Hu'] }, 'Guardian Beast Hu'], ['Fireball', {}, null], ['Bird', {}, null]]) for (const wo of [0, 1]) {
      if (wo && k === 'Fireball' || wo && k === 'Bird') continue;
      const g = await game({ discard: x.discard || [], hand: [k, ...(x.hand || []), ...Array(8).fill(A)], heroes: [{ name: 'Santa Klaus', abil: [SU, MA, k === 'Fireball' ? DM : SM], sup: k === 'Bird' || k === 'Fireball' ? [] : EQ }, { name: 'Gon, the Frostbringer' }] }, {}, { phase: 3 });
      let hut = 0; g.on(/Hat of Madness|Summoning Circle/, () => { hut++; return { cancelled: true }; }, { always: true }); g.on(/Reincarnation/, 'place', { kind: 'optionPicker' });
      g.on(/Reincarnation|Reunion|Guardian/, (ep) => { const z = ep.zones.find(z => z.heroIdx === wo) || ep.zones[0]; return { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner }; }, { kind: 'zonePick', always: true });
      g.on(/Reunion/, x.discard || [], { kind: 'cardGalleryMulti' });
      const ok = await g.play(0, k, { hero: 0, slot: 0 }), an = g.sup(0).map(h => h.filter(n => n && !EQ.includes(n) && n !== 'Pollution Token').join('+'));
      r.push([k, wo, ok, an, 'gezahlt', g.ps[1].hand.filter(n => n === A).length, 'Hut', hut, 'maxHP', g.inst(0, 0, k === 'Bird' ? 0 : 2)?.counters.maxHp || null, g.warn.length]);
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
