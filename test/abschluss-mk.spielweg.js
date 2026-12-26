'use strict';
// Hilfsprozess zu `abschluss-mk.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Grundbegriff „Target" (Entscheidung 91), kleiner Durchlauf über die Wege, auf denen Karten Ziele anbieten: je Karte die angebotenen Nicht-Targets (Abilities, Surprises, Ausrüstung, Anhängsel, Areas, Permanents, Pollution Tokens) und die fehlenden Targets (Creatures, Tokens, durch Moana erweckte Ausrüstung, Artifact Creatures) — beides leer
  zielAngebot: async () => {
    const DB = require('./partie.spielweg.js').DB, { alsCreature } = require('../cards/effects/_moana-shared'), EW = 'Glass Sword', r = [], SOLL = ['Cannon Tower', 'Invader Token', EW, 'Robird'], KRANK = ['Exorcism', 'Divine Zeal', 'Beer', 'Tea'];
    const schulen = (n) => [DB[n].spellSchool1, DB[n].spellSchool2, 'Summoning Magic', 'Fighting'].filter(Boolean).slice(0, 3).map(x3);
    const istZiel = (g, t) => { if (t.type === 'hero') return true; const i = t.cardInstance || t._cardInstance || g.inst(t.owner, t.heroIdx, t.slotIdx); if (t.type !== 'equip' || !i || i.zone !== 'support' || i.faceDown) return false; const c = i.counters._cardDataOverride || DB[i.name]; return !!c.hp && /Creature/.test(c.cardType + c.subtype); };
    const brett = (k, sup, hand) => game({ hand: hand ? [hand] : [], gold: 60, deck: ['Cannon Tower'], discard: ['Fireball', 'Icebolt', 'Boiling Oil', 'Heal'], heroes: [{ hp: 600, maxHp: 900, abil: schulen(k), sup: ['Cannon Tower', 'Warhorse', sup || ''], sur: 'Booby Trap' }, { hp: 600, maxHp: 900, abil: schulen(k), sup: ['Pollution Token', EW, 'Forbidden Curse of Aging'] }, { hp: 600, maxHp: 900, abil: schulen(k) }] },
      { hand: ['Quick Attack', 'Cannon Tower'], area: 'The Rebelliokai Trail', heroes: [{ hp: 600, maxHp: 900, abil: [KF], sup: ['Cannon Tower', 'Warhorse', 'Forbidden Curse of Aging'], sur: 'Jumpscare' }, { hp: 600, maxHp: 900, abil: [DE], sup: ['Pollution Token', 'Invader Token', EW], sur: 'Booby Trap' }, { name: 'Tempeste Moana, the Rain Singer', hp: 600, maxHp: 900, sup: ['Robird'] }] },
      { phase: 2, def: 'yes', mut: (g) => { for (const i of g.e.cardInstances) { if (i.zone === 'support' && i.name === EW) alsCreature(g.e, i); if (i.zone === 'surprise' && i.owner === 1 && i.heroIdx === 0) i.faceDown = false; if (KRANK.includes(k) && i.zone === 'support') i.counters.burned = 1; if (k === 'Heal' && i.zone === 'support') i.counters.currentHp = 5; } if (KRANK.includes(k)) for (const p of g.ps) for (const h of p.heroes) h.statuses.burned = {}; g.ps[1].permanents.push({ name: 'Divine Gift of The Light', id: 'p1' }); g.e._trackCard('Divine Gift of The Light', 1, 'permanent', -1, -1).counters.permId = 'p1'; } });
    const mitHand = ['Fireball', 'Magic Arrows', 'Pyroblast', 'Heal', 'Voodoo Curse', 'Exorcism', 'Cold Coffin', 'Disruption Ray', 'Petrifier', 'Divine Zeal', 'Heavy Hit', 'Surefire Shot', 'Life Serum', 'Poison Vial', 'Acid Vial', 'Book of Doom', 'Snow Cannon', 'Arcane Lamp', 'Beer', 'Tea', 'Blood-Soaked Coin', 'The White Army'];
    const vomBrett = ['Cannon Tower', 'Guardian Beast Hou', 'Guardian Beast Gou', 'Guardian Beast She', 'Guardian Beast Long', 'Land Sharks', 'Cute Hydra', 'Cardinal Beast Baihu', 'Cardinal Beast Zhuque', 'Embodiment of Biseria', 'Future Tech Laser Cannon'];
    for (const k of [...mitHand, ...vomBrett, 'Tearing Mountain']) {
      const hand = mitHand.includes(k), g = await brett(k, hand || k[0] === 'T' ? '' : k, hand ? k : null); let wahl = null;
      g.on(/./, (pt) => { if (!wahl) wahl = pt.validTargets.filter(t => !t.ineligible); return 'yes'; }, { kind: 'target', always: true });
      if (k[0] === 'T' && !hand) { g.e.gs.areaZones[0] = [k]; const i = g.e._trackCard(k, 0, 'area', -1, -1); await g.run(g.e.runHooks('onTurnStart', { _onlyCard: i, activePlayer: 0, playerIdx: 0 })); }
      else if (hand) { if (/Attack|Spell/.test(DB[k].cardType)) await g.phase(3); await g.play(0, k, { hero: 0 }); } else if (DB[k].subtype === 'Equipment') await g.equip(0, 0, 2); else { const i = g.inst(0, 0, 2); if (/Hydra/.test(k)) i.counters.headCounter = i.counters.head = i.counters.heads = 3; await g.creature(0, 0, 2); }
      if (!wahl) { r.push([k, 'keine Zielwahl']); continue; }
      const da = wahl.map(t => t.cardName + t.owner), falsch = wahl.filter(t => !istZiel(g, t)).map(t => t.cardName), nur0 = !wahl.some(t => t.owner === 1), nur1 = !wahl.some(t => t.owner === 0);
      const fehlt = [0, 1].flatMap(s => (s ? nur0 : nur1) ? [] : SOLL.filter(n => g.e.cardInstances.some(i => i.zone === 'support' && i.name === n && g.e.physicalSide(i) === s) && !da.includes(n + s)));
      if (falsch.length || fehlt.length) r.push([k, falsch, fehlt]);
    }
    return r;
  },
  // `engine.istTarget`: Heroes, Creatures, Creature-Tokens, Puppets, Artifact Creatures und durch Moana erweckte Karten sind Targets; Pollution Tokens, Ausrüstung, Anhängsel, verdeckte Creatures, Abilities, Surprises, Areas und Handkarten nicht
  istTarget: async () => {
    const g = await game({ hand: [BIRD], area: 'The Rebelliokai Trail', heroes: [{ abil: [KF], sup: ['Cannon Tower', 'Warhorse', 'Curse'], sur: 'Booby Trap' }, { sup: ['Pollution Token', 'Mummy Token', 'Robird'] }, { sup: ['Lucky Puppet Laki', 'Glass Sword', 'Cactus Creature'] }] }, { heroes: [{ name: 'Tempeste Moana, the Rain Singer' }] }, { phase: 2 });
    const v = (n) => g.e.cardInstances.find(i => i.name === n); require('../cards/effects/_moana-shared').alsCreature(g.e, v('Glass Sword')); v('Cactus Creature').faceDown = true;
    const ja = [], nein = []; for (const n of ['Cannon Tower', 'Warhorse', 'Curse', 'Pollution Token', 'Mummy Token', 'Robird', 'Lucky Puppet Laki', 'Glass Sword', 'Cactus Creature', 'Fighting', 'Booby Trap', 'The Rebelliokai Trail', BIRD]) (g.e.istTarget(v(n)) ? ja : nein).push(n);
    return [ja, nein, g.e.istTarget({ type: 'hero', owner: 1, heroIdx: 0 }), g.e.istTarget({ type: 'ability', owner: 0, heroIdx: 0, slotIdx: 0 }), g.e.istTarget({ type: 'equip', owner: 0, heroIdx: 0, slotIdx: 1 }), g.e.istTarget({ type: 'creature', owner: 0, heroIdx: 0, slotIdx: 0 })];
  },
  // Wählt der Gegner eine Ausrüstung, ein Anhängsel, eine Ability, eine Surprise, eine Area oder einen Pollution Token (Sun Beam), reagiert keine Karte, die von „target" spricht (Martyry, Challenge, Anti-Magnet, MOE Shield, Divine Gift of Rain, Invisibility Cloak); wählt er eine Creature, schon
  keineTargetReaktion: async () => {
    const r = [], KARTEN = ['Martyry', 'Challenge', 'Anti-Magnet', 'MOE Shield', 'Divine Gift of Rain', 'Invisibility Cloak'];
    for (const ziel of ['Warhorse', 'Curse', 'Pollution Token', 'Luck', 'Booby Trap', 'The Rebelliokai Trail', 'Cannon Tower']) {
      const g = await game({ hand: ['Sun Beam'], heroes: [{ abil: [DM, DE, SU] }] }, { hand: KARTEN, gold: 30, area: 'The Rebelliokai Trail', heroes: [{ abil: [MA, SU, KF], sup: ['Cannon Tower', 'Warhorse', 'Curse'], sur: 'Booby Trap' }, { abil: [['Luck']], sup: ['Pollution Token', 'Elven Archer'] }] }, { phase: 3, def: 'no' });
      g.on(null, (pt) => { const t = pt.validTargets.find(t => t.owner === 1 && t.cardName === ziel); return [t.id]; }, { p: 0, kind: 'target' }); await g.play(0, 'Sun Beam', { hero: 0 });
      r.push([ziel, g.prompts.filter(p => p.pi === 1).map(p => p.title).filter(t => KARTEN.includes(t))]);
    }
    return r;
  },
  // Rain of Death, Divine Gift of Forgetting und Disarm treffen nur Abilities bzw. Ausrüstung: kein Hero ist betroffen — Divine Gift of Rain, MOE Shield, Barrier of Faith, Castling, Stellan und Charm of Balance melden sich nicht; bei Memory Wipe und Magic Amethyst (wählen den Hero) schon
  heldNichtBetroffen: async () => {
    const r = [], KARTEN = ['Divine Gift of Rain', 'MOE Shield', 'Barrier of Faith'];
    for (const k of ['Rain of Death', 'Divine Gift of Forgetting', 'Memory Wipe', 'Magic Amethyst', 'Disarm']) {
      const g = await game({ hand: [k], gold: 30, heroes: [{ abil: [DE, DM, MA] }] }, { hand: [...KARTEN, BIRD], heroes: [{ name: 'Stellan, the Calm Cat', abil: [['Luck'], MA, SU], sup: ['Charm of Balance'] }] }, { phase: k[0] === 'M' && k[1] === 'a' ? 2 : 3, def: 'no' });
      g.on(null, (pt) => { const h = pt.validTargets.find(t => t.id === 'hero-1-0' && !t.ineligible); return [h ? h.id : pt.validTargets.find(t => !t.ineligible).id]; }, { p: 0, kind: 'target', always: true });
      await g.play(0, k, { hero: 0 }); r.push([k, g.prompts.filter(p => p.pi === 1).map(p => (p.title || '').replace(/, the.*/, '')).filter(t => /Rain|Shield|Faith/.test(t)), zahl(g, /Stellan.*to summon/), g.inst(1, 0, 0)?.counters.balance || 0]);
    }
    return r;
  },
  // Firework Cannon: eine zerstörte Ausrüstung ist kein getroffenes Target (Sun Beam auf Warhorse: der Stun wird angeboten), eine zerstörte Creature schon
  feuerwerk: async () => {
    const r = [];
    for (const ziel of ['Warhorse', 'Cannon Tower']) {
      const g = await game({ hand: ['Sun Beam'], heroes: [{ abil: [DM, DE, SU], sup: ['Firework Cannon'] }] }, { heroes: [{ sup: ['Warhorse', 'Cannon Tower'] }] }, { phase: 3 });
      g.on(/Sun Beam/, (pt) => [pt.validTargets.find(t => t.owner === 1 && t.cardName === ziel).id], { p: 0, kind: 'target' }); await g.play(0, 'Sun Beam', { hero: 0 }); r.push([ziel, zahl(g, /Firework Cannon/) > 0, !!g.ps[1].heroes[0].statuses?.stunned]);
    }
    return r;
  },
  // Puppets sind Targets („all targets you control" auf Laki): Tears of Creation zählt sie, Medusa's Curse und Poisoned Well treffen sie, Laser Volley und Forbidden Zone schaden dem gemeinsamen HP-Vorrat je Ziel wie Boiling Oil; ein Pollution Token zählt nie
  puppets: async () => {
    const T = ['Destructive Puppet Shishi', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'], H = { name: 'Tri Fecta, the Puppet Master', sup: T }, r = [];
    let g = await game({ hand: ['Tears of Creation'], gold: 0, heroes: [H, { sup: ['Pollution Token', 'Warhorse'] }] }, {}, { phase: 2 }); let v = g.ps[0].gold; await g.play(0, 'Tears of Creation'); r.push(g.ps[0].gold - v);
    for (const [k, s] of [["Medusa's Curse", 'stunned'], ['Poisoned Well', 'poisoned']]) { g = await game({ hand: [k], heroes: [{ abil: [DE, MA, DM] }] }, { heroes: [H, { sup: ['Pollution Token'] }] }, { phase: 3 }); await g.play(0, k, { hero: 0 }); r.push([k, T.map((_, i) => !!g.inst(1, 0, i)?.counters[s]), !!g.inst(1, 1, 0)?.counters[s]]); }
    for (const k of ['Boiling Oil', 'Laser Volley', 'Forbidden Zone']) { g = await game({ hand: [k], heroes: [{ abil: [DE, MA, DM] }] }, { heroes: [{ ...H, hp: 2000, maxHp: 2000 }] }, { phase: 3 }); await g.play(0, k, { hero: 0 }); r.push([k, 2000 - g.hp(1, 0)]); }
    return r;
  },
  // Preserving Puppet Vinny schützt Targets: eine durch Moana erweckte Ausrüstung mit Preserve Counter ja, dieselbe Karte als gewöhnliche Ausrüstung (Moana weg) nicht
  vinny: async () => {
    const r = [];
    for (const moana of [true, false]) {
      const g = await game({ hand: ['Sun Beam'], heroes: [{ abil: [DM, DE, SU] }] }, { heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: ['Preserving Puppet Vinny'] }, { sup: ['Glass Sword', 'Cannon Tower'] }, ...(moana ? [{ name: 'Tempeste Moana, the Rain Singer' }] : [])] }, { phase: 3, def: 'no', mut: (g) => { const i = g.e.cardInstances.find(c => c.name === 'Glass Sword'); if (moana) require('../cards/effects/_moana-shared').alsCreature(g.e, i); i.counters.preserve = 1; g.e.cardInstances.find(c => c.name === 'Cannon Tower').counters.preserve = 1; } });
      g.on(/Sun Beam/, (pt) => [pt.validTargets.find(t => t.cardName === 'Glass Sword').id], { p: 0, kind: 'target' }); await g.play(0, 'Sun Beam', { hero: 0 }); r.push([moana, zahl(g, /Vinny/) > 0]);
    }
    return r;
  },
  // Mine! Mine! Mine! wählt ein Artifact, keinen Hero: Divine Gift of Rain, Barrier of Faith und Future Tech Escape Device melden sich nicht
  mine: async () => {
    const g = await game({ hand: ['Mine! Mine! Mine!'], heroes: [{ abil: [['Charme'], x3('Thieving'), DE] }] }, { hand: ['Divine Gift of Rain', 'Barrier of Faith', 'Future Tech Escape Device'], gold: 20, discard: x3('Future Tech Escape Device'), heroes: [{ abil: [MA, SU], sup: ['Warhorse'] }] }, { phase: 3, def: 'no' });
    g.on(/Mine/, 'yes', { p: 0, always: true }); await g.play(0, 'Mine! Mine! Mine!', { hero: 0 }); return [g.prompts.filter(p => p.pi === 1).map(p => p.title), g.sup(1)[0][0], g.ps[0].hand.includes('Warhorse')];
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
